import { createAuthClient } from '@neon/neon-js/auth';
export type NeonAuthUser={id:string;email:string;name?:string|null;image?:string|null};
export type NeonAuthSession={id?:string;token?:string;expiresAt?:string;[key:string]:any};
const authUrl=(import.meta as any).env?.VITE_NEON_AUTH_URL as string|undefined;
if(!authUrl)console.warn('VITE_NEON_AUTH_URL is not configured.');
const authClient=createAuthClient(authUrl||'https://invalid.local/auth');
export const NeonAuthClient={
 async getSession(){const result=await authClient.getSession();return{user:(result as any).data?.user??null,session:(result as any).data?.session??null};},
 signIn(email:string,password:string){return authClient.signIn.email({email,password});},
 signUp(name:string,email:string,password:string){return authClient.signUp.email({name,email,password});},
 verifyEmail(email:string,otp:string){return authClient.emailOtp.verifyEmail({email,otp});},
 signOut(){return authClient.signOut();},
};
