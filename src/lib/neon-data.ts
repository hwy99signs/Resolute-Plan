import Constants from 'expo-constants';
import { createClient } from '@neon/neon-js';
import type { Database } from '../types/database';
const env=(import.meta as any)?.env||{};
const authUrl=(env.VITE_NEON_AUTH_URL||Constants.expoConfig?.extra?.neonAuthUrl||'') as string;
const apiOrigin=(env.VITE_RESOLUTE_API_URL||Constants.expoConfig?.extra?.apiUrl||'') as string;
if(!authUrl||!apiOrigin)console.warn('Neon Auth/API configuration is missing.');
export const neon=createClient<Database>({auth:{url:authUrl},dataApi:{url:`${apiOrigin.replace(/\/$/,'')}/rest/v1`}});
