import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.4';

const DAILY_AI_LIMIT = 50;
const IP_RATE_LIMIT = 30;
const IP_RATE_LIMIT_WINDOW_SECONDS = 10 * 60;
const MAX_BODY_SIZE_BYTES = 8 * 1024;
const OPENROUTER_MODEL = 'google/gemini-2.5-flash';
const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';

type WeatherPayload = {
  cityName: string;
  temperature: number;
  condition: string;
  windSpeed: number;
  humidity: number;
  rainProbability?: number;
};

type UpstashCommandResult = {
  result?: unknown;
  error?: unknown;
};

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
    },
  });
}

function getClientIp(request: Request): string | null {
  const forwardedFor = request.headers.get('x-forwarded-for');
  const firstForwardedIp = forwardedFor?.split(',')[0]?.trim();

  return firstForwardedIp && firstForwardedIp.length > 0 ? firstForwardedIp : null;
}

async function sha256Hex(value: string): Promise<string> {
  const encodedValue = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', encodedValue);

  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

function buildUpstashPipelineUrl(restUrl: string): string {
  return `${restUrl.replace(/\/+$/, '')}/pipeline`;
}

async function isIpRateLimitAllowed(request: Request): Promise<boolean> {
  const restUrl = Deno.env.get('UPSTASH_REDIS_REST_URL');
  const restToken = Deno.env.get('UPSTASH_REDIS_REST_TOKEN');
  const clientIp = getClientIp(request);

  if (!restUrl || !restToken || !clientIp) {
    return true;
  }

  try {
    const ipHash = await sha256Hex(clientIp);
    const windowId = Math.floor(Date.now() / (IP_RATE_LIMIT_WINDOW_SECONDS * 1000));
    const redisKey = `weather-advice:ip:${ipHash}:${windowId}`;

    const response = await fetch(buildUpstashPipelineUrl(restUrl), {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${restToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify([
        ['INCR', redisKey],
        ['EXPIRE', redisKey, IP_RATE_LIMIT_WINDOW_SECONDS + 60],
      ]),
    });

    if (!response.ok) {
      return true;
    }

    const results = await response.json();

    if (!Array.isArray(results)) {
      return true;
    }

    const requestCount = Number((results[0] as UpstashCommandResult | undefined)?.result);

    if (!Number.isFinite(requestCount)) {
      return true;
    }

    return requestCount <= IP_RATE_LIMIT;
  } catch {
    return true;
  }
}

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  const numberValue = typeof value === 'number' && Number.isFinite(value) ? value : fallback;
  return Math.min(Math.max(numberValue, min), max);
}

function sanitizeText(value: unknown, maxLength: number, fallback: string): string {
  if (typeof value !== 'string') {
    return fallback;
  }

  const trimmedValue = value.trim().replace(/\s+/g, ' ');
  return trimmedValue.length > 0 ? trimmedValue.slice(0, maxLength) : fallback;
}

function sanitizeWeather(value: unknown): WeatherPayload | null {
  if (!value || typeof value !== 'object') {
    return null;
  }

  const weather = value as Record<string, unknown>;

  return {
    cityName: sanitizeText(weather.cityName, 80, 'избраната локация'),
    temperature: clampNumber(weather.temperature, -60, 60, 15),
    condition: sanitizeText(weather.condition, 80, 'неуточнено време'),
    windSpeed: clampNumber(weather.windSpeed, 0, 250, 0),
    humidity: clampNumber(weather.humidity, 0, 100, 50),
    rainProbability:
      typeof weather.rainProbability === 'number'
        ? clampNumber(weather.rainProbability, 0, 100, 0)
        : undefined,
  };
}

function buildPrompt(weather: WeatherPayload): string {
  const rainText =
    typeof weather.rainProbability === 'number'
      ? `Вероятност за валеж: ${Math.round(weather.rainProbability)}%.`
      : 'Вероятност за валеж: няма данни.';

  return [
    'Напиши един кратък и практичен съвет за облекло на български език.',
    `Локация: ${weather.cityName}.`,
    `Температура: ${Math.round(weather.temperature)}°C.`,
    `Условия: ${weather.condition}.`,
    `Вятър: ${Math.round(weather.windSpeed)} км/ч.`,
    `Влажност: ${Math.round(weather.humidity)}%.`,
    rainText,
  ].join(' ');
}

async function callOpenRouter(weather: WeatherPayload): Promise<string | null> {
  const openRouterKey = Deno.env.get('OPENROUTER_API_KEY');

  if (!openRouterKey) {
    return null;
  }

  try {
    const response = await fetch(OPENROUTER_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${openRouterKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: OPENROUTER_MODEL,
        messages: [
          {
            role: 'system',
            content:
              'Ти помагаш с кратки, реалистични съвети за облекло според времето.',
          },
          {
            role: 'user',
            content: buildPrompt(weather),
          },
        ],
        max_tokens: 80,
        temperature: 0.4,
      }),
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    const advice = data?.choices?.[0]?.message?.content;

    return typeof advice === 'string' && advice.trim().length > 0
      ? advice.trim().slice(0, 260)
      : null;
  } catch {
    return null;
  }
}

Deno.serve(async (request) => {
  if (request.method !== 'POST') {
    return jsonResponse({ advice: null }, 405);
  }

  const authorization = request.headers.get('Authorization');

  if (!authorization?.startsWith('Bearer ')) {
    return jsonResponse({ advice: null }, 401);
  }

  const rawBody = await request.text();

  if (new TextEncoder().encode(rawBody).length > MAX_BODY_SIZE_BYTES) {
    return jsonResponse({ advice: null }, 413);
  }

  let payload: Record<string, unknown>;

  try {
    payload = JSON.parse(rawBody) as Record<string, unknown>;
  } catch {
    return jsonResponse({ advice: null }, 400);
  }

  const weather = sanitizeWeather(payload.weather);

  if (!weather) {
    return jsonResponse({ advice: null }, 400);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const supabaseAnonKey =
    Deno.env.get('SUPABASE_PUBLISHABLE_KEY') ?? Deno.env.get('SUPABASE_ANON_KEY');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

  if (!supabaseUrl || !supabaseAnonKey || !serviceRoleKey) {
    return jsonResponse({ advice: null }, 500);
  }

  const userClient = createClient(supabaseUrl, supabaseAnonKey, {
    global: {
      headers: {
        Authorization: authorization,
      },
    },
  });

  const userResult = await userClient.auth.getUser();
  const userId = userResult.data.user?.id;

  if (!userId) {
    return jsonResponse({ advice: null }, 401);
  }

  const isAllowedByIpLimit = await isIpRateLimitAllowed(request);

  if (!isAllowedByIpLimit) {
    return jsonResponse({ advice: null, limitReached: true }, 200);
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey);
  const quotaResult = await adminClient.rpc('increment_ai_usage', {
    p_user_id: userId,
    p_limit: DAILY_AI_LIMIT,
  });

  if (quotaResult.error) {
    return jsonResponse({ advice: null }, 500);
  }

  if (quotaResult.data !== true) {
    return jsonResponse({ advice: null, limitReached: true }, 200);
  }

  const advice = await callOpenRouter(weather);

  return jsonResponse({ advice });
});
