import React, { createContext, useContext, useEffect, useState } from 'react';
import type { AuthUser, AuthSession } from '../services/auth.service';
import { AuthService, ProfileService } from '../services';
import { NotificationService } from '../services/notification.service';
import { PushNotificationService } from '../services/push-notification.service';
import type { Profile, ProfileUpdate } from '../types';

interface AuthContextType {
 user: AuthUser | null; profile: Profile | null; session: AuthSession; loading: boolean;
 signIn:(email:string,password:string)=>Promise<void>;
 signUp:(email:string,password:string,fullName?:string)=>Promise<void>;
 signOut:()=>Promise<void>;
 updateProfile:(updates:ProfileUpdate)=>Promise<void>;
 refreshProfile:()=>Promise<void>;
}
const AuthContext=createContext<AuthContextType|undefined>(undefined);
export function AuthProvider({children}:{children:React.ReactNode}){
 const [user,setUser]=useState<AuthUser|null>(null);
 const [profile,setProfile]=useState<Profile|null>(null);
 const [session,setSession]=useState<AuthSession>(null);
 const [loading,setLoading]=useState(true);
 const loadProfile=async(id:string)=>{try{setProfile(await ProfileService.getProfile(id));}catch(error){console.error('Error loading profile:',error);}};
 useEffect(()=>{
  let mounted=true;
  const init=async()=>{try{const s=await AuthService.getSession();if(!mounted)return;setSession(s);setUser(s?.user||null);if(s?.user)await loadProfile(s.user.id);}catch(e){console.error('Error initializing Neon Auth:',e);}finally{if(mounted)setLoading(false);}};
  void init();
  const {data:{subscription}}=AuthService.onAuthStateChange(async(_event,s)=>{if(!mounted)return;setSession(s);setUser(s?.user||null);if(s?.user){await loadProfile(s.user.id);await PushNotificationService.registerForPushNotifications(s.user.id);}else setProfile(null);});
  return()=>{mounted=false;subscription.unsubscribe();};
 },[]);
 const signIn=async(email:string,password:string)=>{setLoading(true);try{const result=await AuthService.signIn({email,password});setUser(result.user);setSession(result.session);if(result.user){await loadProfile(result.user.id);await PushNotificationService.registerForPushNotifications(result.user.id);}}finally{setLoading(false);}};
 const signUp=async(email:string,password:string,fullName?:string)=>{setLoading(true);try{const result=await AuthService.signUp({email,password,fullName});if(result.user&&result.session){setUser(result.user);setSession(result.session);await loadProfile(result.user.id);await PushNotificationService.registerForPushNotifications(result.user.id);}else{throw new Error('Account created. Check your email for the verification code, then sign in.');}}finally{setLoading(false);}};
 const signOut=async()=>{setLoading(true);try{await AuthService.signOut();setUser(null);setProfile(null);setSession(null);}finally{setLoading(false);}};
 const updateProfile=async(updates:ProfileUpdate)=>{if(!user)throw new Error('No user logged in');setProfile(await ProfileService.updateProfile(user.id,updates));};
 const refreshProfile=async()=>{if(user)await loadProfile(user.id);};
 return <AuthContext.Provider value={{user,profile,session,loading,signIn,signUp,signOut,updateProfile,refreshProfile}}>{children}</AuthContext.Provider>;
}
export function useAuth(){const context=useContext(AuthContext);if(!context)throw new Error('useAuth must be used within an AuthProvider');return context;}
