import { apiCall } from '../lib/neon-api';
export type NotificationType = 
  | 'password_changed'
  | 'resolve_created'
  | 'milestone_achieved'
  | 'milestone_missed'
  | 'milestone_upcoming'
  | 'resolve_completed'
  | 'achievement'
  | 'reminder'
  | 'streak_milestone'
  | 'welcome'
  | 'daily_habit_reminder'
  | 'daily_habit_completed'
  | 'daily_habit_missed';

export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  metadata?: any;
  created_at: string;
  updated_at: string;
}

export interface CreateNotificationData {
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  metadata?: any;
}

export class NotificationService {
 static async createNotification(...args:any[]):Promise<any>{return apiCall('/api/v1/notifications/createNotification',{method:'POST',body:{args}});}
 static async getUserNotifications(...args:any[]):Promise<any>{return apiCall('/api/v1/notifications/getUserNotifications',{method:'POST',body:{args}});}
 static async markAsRead(...args:any[]):Promise<any>{return apiCall('/api/v1/notifications/markAsRead',{method:'POST',body:{args}});}
 static async markAllAsRead(...args:any[]):Promise<any>{return apiCall('/api/v1/notifications/markAllAsRead',{method:'POST',body:{args}});}
 static async getUnreadCount(...args:any[]):Promise<any>{return apiCall('/api/v1/notifications/getUnreadCount',{method:'POST',body:{args}});}
 static async deleteNotification(...args:any[]):Promise<any>{return apiCall('/api/v1/notifications/deleteNotification',{method:'POST',body:{args}});}
 static async notifyWelcome(...args:any[]):Promise<any>{return apiCall('/api/v1/notifications/notifyWelcome',{method:'POST',body:{args}});}
 static async notifyPasswordChanged(...args:any[]):Promise<any>{return apiCall('/api/v1/notifications/notifyPasswordChanged',{method:'POST',body:{args}});}
 static async notifyResolveCreated(...args:any[]):Promise<any>{return apiCall('/api/v1/notifications/notifyResolveCreated',{method:'POST',body:{args}});}
 static async notifyMilestoneAchieved(...args:any[]):Promise<any>{return apiCall('/api/v1/notifications/notifyMilestoneAchieved',{method:'POST',body:{args}});}
 static async notifyMilestoneMissed(...args:any[]):Promise<any>{return apiCall('/api/v1/notifications/notifyMilestoneMissed',{method:'POST',body:{args}});}
 static async notifyMilestoneUpcoming(...args:any[]):Promise<any>{return apiCall('/api/v1/notifications/notifyMilestoneUpcoming',{method:'POST',body:{args}});}
 static async notifyResolveCompleted(...args:any[]):Promise<any>{return apiCall('/api/v1/notifications/notifyResolveCompleted',{method:'POST',body:{args}});}
 static async notifyAchievementEarned(...args:any[]):Promise<any>{return apiCall('/api/v1/notifications/notifyAchievementEarned',{method:'POST',body:{args}});}
 static async notifyReminder(...args:any[]):Promise<any>{return apiCall('/api/v1/notifications/notifyReminder',{method:'POST',body:{args}});}
 static async notifyStreakMilestone(...args:any[]):Promise<any>{return apiCall('/api/v1/notifications/notifyStreakMilestone',{method:'POST',body:{args}});}
 static async processAllNotifications(...args:any[]):Promise<any>{return apiCall('/api/v1/notifications/processAllNotifications',{method:'POST',body:{args}});}
 static async processReminderNotifications(...args:any[]):Promise<any>{return apiCall('/api/v1/notifications/processReminderNotifications',{method:'POST',body:{args}});}
 static async processDailyMotivation(...args:any[]):Promise<any>{return apiCall('/api/v1/notifications/processDailyMotivation',{method:'POST',body:{args}});}
 static async notifyDailyHabitReminder(...args:any[]):Promise<any>{return apiCall('/api/v1/notifications/notifyDailyHabitReminder',{method:'POST',body:{args}});}
 static async notifyDailyHabitCompleted(...args:any[]):Promise<any>{return apiCall('/api/v1/notifications/notifyDailyHabitCompleted',{method:'POST',body:{args}});}
 static async notifyDailyHabitMissed(...args:any[]):Promise<any>{return apiCall('/api/v1/notifications/notifyDailyHabitMissed',{method:'POST',body:{args}});}
}
