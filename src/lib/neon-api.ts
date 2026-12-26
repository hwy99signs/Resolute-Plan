import Constants from 'expo-constants';

const apiBase = (
  (import.meta as any)?.env?.VITE_RESOLUTE_API_URL ||
  Constants.expoConfig?.extra?.apiUrl ||
  (typeof process !== 'undefined' ? process.env?.EXPO_PUBLIC_RESOLUTE_API_URL : undefined) ||
  ''
).replace(/\/$/, '');

export async function apiCall<T = any>(path: string, options: { method?: string; body?: unknown; token?: string } = {}): Promise<T> {
  if (!apiBase) throw new Error('Resolute Plan API is not configured for this environment.');
  const headers: Record<string,string> = { Accept: 'application/json' };
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  if (options.token) headers.Authorization = `Bearer ${options.token}`;
  const response = await fetch(`${apiBase}${path.startsWith('/') ? path : `/${path}`}`, {
    method: options.method || 'GET',
    headers,
    credentials: 'include',
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) throw Object.assign(new Error(payload?.error || payload?.message || `API request failed (${response.status})`), { status: response.status, code: payload?.code });
  return payload as T;
}
