import { supabase } from './supabaseClient';

export async function getOrCreateAnonymousSession(): Promise<string | null> {
  try {
    const sessionResult = await supabase.auth.getSession();
    const existingToken = sessionResult.data.session?.access_token;

    if (existingToken) {
      return existingToken;
    }

    const signInResult = await supabase.auth.signInAnonymously();
    return signInResult.data.session?.access_token ?? null;
  } catch {
    return null;
  }
}
