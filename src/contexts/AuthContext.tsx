import React,{createContext,useContext,useEffect,useState}from'react';
import type{AuthUser,AuthSession}from'../services/auth.service';
import{AuthService,ProfileService,NotificationService}from'../services';
import{PushNotificationService}from'../services/push-notification.service';
import type{Profile,ProfileUpdate}from'../types';
interface Ctx{user:AuthUser|null;profile:Profile|null;session:AuthSession;loading:boolean;signIn:(email:string,password:string)=>Promise<void>;signUp:(email:string,password:string,name?:string)=>Promise<void>;verifyEmail:(email:string,otp:string,password:string)=>Promise<void>;signOut:()=>Promise<void>;updateProfile:(updates:ProfileUpdate)=>Promise<void>;refreshProfile:()=>Promise<void>}
const C=createContext<Ctx|undefined>(undefined);
export function AuthProvider({children}:{children:React.ReactNode}){
 const[user,setUser]=useState<AuthUser|null>(null),[profile,setProfile]=useState<Profile|null>(null),[session,setSession]=useState<AuthSession>(null),[loading,setLoading]=useState(true);
 const load=async(id:string)=>{try{setProfile(await ProfileService.getProfile(id));}catch(e){console.error('Profile load failed',e);}};
 const establish=async(u:AuthUser|null,s:AuthSession)=>{setUser(u);setSession(s);if(u){await ProfileService.ensureProfile(u);await load(u.id);void NotificationService.processAllNotifications(u.id).catch(e=>console.warn('Notification processing failed',e));await PushNotificationService.registerForPushNotifications(u.id);}else setProfile(null);};
 useEffect(()=>{let alive=true;const init=async()=>{try{const s=await AuthService.getSession();if(alive){setUser(s?.user||null);setSession(s);if(s?.user){await ProfileService.ensureProfile(s.user);await load(s.user.id);}}}catch(e){console.error('Neon Auth session restore failed',e);}finally{if(alive)setLoading(false);}};void init();const{data:{subscription}}=AuthService.onAuthStateChange(async(_event,s)=>{if(alive)await establish(s?.user||null,s);});return()=>{alive=false;subscription.unsubscribe();};},[]);
 const signIn=async(email:string,password:string)=>{setLoading(true);try{const r=await AuthService.signIn({email,password});await establish(r.user,r.session);}finally{setLoading(false);}};
 const signUp=async(email:string,password:string,name?:string)=>{setLoading(true);try{await AuthService.signUp({email,password,fullName:name});}finally{setLoading(false);}};
 const verifyEmail=async(email:string,otp:string,password:string)=>{setLoading(true);try{const r=await AuthService.verifyEmail(email,otp,password);await establish(r.user,r.session);}finally{setLoading(false);}};
 const signOut=async()=>{setLoading(true);try{await AuthService.signOut();await establish(null,null);}finally{setLoading(false);}};
 const updateProfile=async(updates:ProfileUpdate)=>{if(!user)throw new Error('No authenticated user');setProfile(await ProfileService.updateProfile(user.id,updates));};
 const refreshProfile=async()=>{if(user)await load(user.id);};
 return <C.Provider value={{user,profile,session,loading,signIn,signUp,verifyEmail,signOut,updateProfile,refreshProfile}}>{children}</C.Provider>;
}
export function useAuth(){const c=useContext(C);if(!c)throw new Error('useAuth must be used within an AuthProvider');return c;}
