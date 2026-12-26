import Constants from 'expo-constants';
import { createClient } from '@neon/neon-js';
const authUrl=Constants.expoConfig?.extra?.neonAuthUrl||'';
const apiOrigin=Constants.expoConfig?.extra?.apiUrl||'';
if(!authUrl||!apiOrigin)console.warn('Neon Auth/API configuration is missing from Expo app config.');
export const neon=createClient<any>({auth:{url:authUrl},dataApi:{url:`${apiOrigin.replace(/\/$/,'')}/rest/v1`}});
