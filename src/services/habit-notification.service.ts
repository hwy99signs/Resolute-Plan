import { apiCall } from '../lib/neon-api';


export class HabitNotificationService {
 static async scheduleHabitNotifications(...args:any[]):Promise<any>{return apiCall('/api/v1/notifications/scheduleHabitNotifications',{method:'POST',body:{args}});}
 static async cancelHabitNotifications(...args:any[]):Promise<any>{return apiCall('/api/v1/notifications/cancelHabitNotifications',{method:'POST',body:{args}});}
 static async scheduleAllHabitNotifications(...args:any[]):Promise<any>{return apiCall('/api/v1/notifications/scheduleAllHabitNotifications',{method:'POST',body:{args}});}
 static async notifyHabitCompleted(...args:any[]):Promise<any>{return apiCall('/api/v1/notifications/notifyHabitCompleted',{method:'POST',body:{args}});}
 static async notifyHabitMissed(...args:any[]):Promise<any>{return apiCall('/api/v1/notifications/notifyHabitMissed',{method:'POST',body:{args}});}
 static async setupNotificationChannels(...args:any[]):Promise<any>{return apiCall('/api/v1/notifications/setupNotificationChannels',{method:'POST',body:{args}});}
}
