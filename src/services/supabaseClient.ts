import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState } from 'react-native';
import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL = 'https://jibvtyvkectjsleqakri.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_cw-rkAf6-HOUxQMVXVpcGw_SH78iwcv';
export const SUPABASE_FUNCTION_URL =
  'https://jibvtyvkectjsleqakri.supabase.co/functions/v1/weather-advice';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

AppState.addEventListener('change', (state) => {
  if (state === 'active') {
    void supabase.auth.startAutoRefresh();
    return;
  }

  void supabase.auth.stopAutoRefresh();
});
