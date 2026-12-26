import { neon } from './neon-data';
export type NeonAuthUser={id:string;email:string;name?:string|null;image?:string|null;[key:string]:any};
export type NeonAuthSession={id?:string;token?:string;expiresAt?:string;[key:string]:any};
export const NeonAuthClient={
 async getSession(){const r=await neon.auth.getSession() as any;return{user:r?.data?.user??null,session:r?.data?.session??null};},
 signIn(email:string,password:string){return neon.auth.signIn.email({email,password});},
 signUp(name:string,email:string,password:string){return neon.auth.signUp.email({name,email,password});},
 verifyEmail(email:string,otp:string){return neon.auth.emailOtp.verifyEmail({email,otp});},
 signOut(){return neon.auth.signOut();},
};
