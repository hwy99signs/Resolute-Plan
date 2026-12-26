import { apiCall } from '../lib/neon-api';
export interface NotificationPreferences { enabled:boolean;push_enabled:boolean;email_enabled:boolean;pakt_reminders:boolean;milestone_deadlines:boolean;streak_protection:boolean;daily_motivation:boolean;weekly_progress:boolean;achievement_alerts:boolean;daily_habit_reminders:boolean;quiet_hours_start:string;quiet_hours_end:string; }
const defaults:NotificationPreferences={enabled:true,push_enabled:true,email_enabled:false,pakt_reminders:true,milestone_deadlines:true,streak_protection:true,daily_motivation:false,weekly_progress:true,achievement_alerts:true,daily_habit_reminders:true,quiet_hours_start:'22:00',quiet_hours_end:'08:00'};
export class SettingsService {
 static async toggleDarkMode(userId:string,enabled:boolean):Promise<void>{await apiCall('/api/v1/settings/'+userId,{method:'PATCH',body:{dark_mode:enabled}});}
 static async getDarkMode(userId:string):Promise<boolean>{const d=await apiCall<any>('/api/v1/settings/'+userId);return d?.dark_mode??false;}
 static async updateNotificationPreferences(userId:string,p:Partial<NotificationPreferences>):Promise<void>{await apiCall('/api/v1/settings/'+userId+'/notifications',{method:'PATCH',body:p});}
 static async getNotificationPreferences(userId:string):Promise<NotificationPreferences>{const d=await apiCall<any>('/api/v1/settings/'+userId+'/notifications');return {...defaults,...d};}
 static async updateQuietHours(userId:string,start:string,end:string):Promise<void>{await this.updateNotificationPreferences(userId,{quiet_hours_start:start,quiet_hours_end:end});}
 static async getAllSettings(userId:string){const d=await apiCall<any>('/api/v1/settings/'+userId);return {darkMode:d?.dark_mode??false,notificationPreferences:d?.notification_preferences||{},premium:d?.premium??false,onboardingCompleted:d?.onboarding_completed??false};}
}
