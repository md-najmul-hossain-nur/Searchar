// Replace with your machine's local IP when testing on a physical device
// For emulator: use http://10.0.2.2 (Android) or http://localhost (iOS simulator)
export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL ??
  'http://192.168.1.100/Searchar/Website/Php';

export const APP_NAME = 'Searchar';
export const APP_VERSION = '1.0.0';

export const TOKEN_STORAGE_KEY = 'searchar_auth_token';
export const USER_STORAGE_KEY  = 'searchar_auth_user';

export const REQUEST_TIMEOUT_MS = 15_000;
