import { neon } from './neon-data';
export type NeonAuthUser={id:string;email:string;name?:string|null;image?:string|null;[key:string]:any};
export type NeonAuthSession={id?:string;token?:string;expiresAt?:string;[key:string]:any};
function unwrap(result:any){if(result?.error)throw result.error;return result?.data??result;}
export const NeonAuthClient={
 async getSession(){const r=unwrap(await neon.auth.getSession());return{user:r?.user??null,session:r?.session??null};},
 async signIn(email:string,password:string){return unwrap(await neon.auth.signIn.email({email,password}));},
 async signUp(name:string,email:string,password:string){return unwrap(await neon.auth.signUp.email({name,email,password}));},
 async verifyEmail(email:string,otp:string){return unwrap(await neon.auth.emailOtp.verifyEmail({email,otp}));},
 async signOut(){return unwrap(await neon.auth.signOut());},
};
