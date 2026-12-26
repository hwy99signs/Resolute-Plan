import { apiCall } from '../lib/neon-api';


export class PushNotificationService {
 static async requestPermissions(...args:any[]):Promise<any>{return apiCall('/api/v1/notifications/requestPermissions',{method:'POST',body:{args}});}
 static async registerForPushNotifications(...args:any[]):Promise<any>{return apiCall('/api/v1/notifications/registerForPushNotifications',{method:'POST',body:{args}});}
 static async sendLocalNotification(...args:any[]):Promise<any>{return apiCall('/api/v1/notifications/sendLocalNotification',{method:'POST',body:{args}});}
 static async cancelNotification(...args:any[]):Promise<any>{return apiCall('/api/v1/notifications/cancelNotification',{method:'POST',body:{args}});}
 static async cancelAllNotifications(...args:any[]):Promise<any>{return apiCall('/api/v1/notifications/cancelAllNotifications',{method:'POST',body:{args}});}
 static async getBadgeCount(...args:any[]):Promise<any>{return apiCall('/api/v1/notifications/getBadgeCount',{method:'POST',body:{args}});}
 static async setBadgeCount(...args:any[]):Promise<any>{return apiCall('/api/v1/notifications/setBadgeCount',{method:'POST',body:{args}});}
 static async addNotificationReceivedListener(...args:any[]):Promise<any>{return apiCall('/api/v1/notifications/addNotificationReceivedListener',{method:'POST',body:{args}});}
 static async addNotificationResponseReceivedListener(...args:any[]):Promise<any>{return apiCall('/api/v1/notifications/addNotificationResponseReceivedListener',{method:'POST',body:{args}});}
 static async removeNotificationSubscription(...args:any[]):Promise<any>{return apiCall('/api/v1/notifications/removeNotificationSubscription',{method:'POST',body:{args}});}
}
