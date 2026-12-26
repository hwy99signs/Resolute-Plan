import { NeonAuthClient, type NeonAuthUser, type NeonAuthSession } from '../lib/neon-auth';

export interface SignUpData { email: string; password: string; fullName?: string; }
export interface SignInData { email: string; password: string; }
export type AuthUser = NeonAuthUser;
export type AuthSession = (NeonAuthSession & { user: NeonAuthUser }) | null;

export class AuthService {
  static async signUp({email,password,fullName}:SignUpData) {
    const result = await NeonAuthClient.signUp(fullName || '', email, password) as any;
    return { user: result?.user ?? null, session: null, requiresEmailVerification: true };
  }
  static async signIn({email,password}:SignInData) {
    await NeonAuthClient.signIn(email,password);
    const snapshot=await NeonAuthClient.getSession();
    return { user:snapshot.user, session:snapshot.session ? {...snapshot.session,user:snapshot.user!} : null };
  }
  static async signOut() { await NeonAuthClient.signOut(); }
  static async getCurrentUser():Promise<AuthUser|null> { return (await NeonAuthClient.getSession()).user; }
  static async getSession():Promise<AuthSession> {
    const s=await NeonAuthClient.getSession();
    return s.user && s.session ? {...s.session,user:s.user} : null;
  }
  static async resetPassword(email:string) { return apiCall('/api/v1/auth/request-password-reset',{method:'POST',body:{email}}); }
  static async updatePassword(newPassword:string) { return apiCall('/api/v1/auth/update-password',{method:'POST',body:{newPassword}}); }
  static async updateUserMetadata(metadata:{full_name?:string;avatar_url?:string}) { return apiCall('/api/v1/profile/metadata',{method:'PATCH',body:metadata}); }
  static onAuthStateChange(callback:(event:string,session:AuthSession)=>void) {
    let previous:string|null=null;
    const timer=setInterval(async()=>{try{const session=await this.getSession();const key=session?.id||session?.user?.id||null;if(key!==previous){previous=key;callback(session?'SIGNED_IN':'SIGNED_OUT',session);}}catch{}},5000);
    return {data:{subscription:{unsubscribe:()=>clearInterval(timer)}}};
  }
}
import { apiCall } from '../lib/neon-api';
