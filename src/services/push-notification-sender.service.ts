import { apiCall } from '../lib/neon-api';


export class PushNotificationSenderService {
 static async sendPushNotification(...args:any[]):Promise<any>{return apiCall('/api/v1/notifications/sendPushNotification',{method:'POST',body:{args}});}
 static async sendPushNotificationToUser(...args:any[]):Promise<any>{return apiCall('/api/v1/notifications/sendPushNotificationToUser',{method:'POST',body:{args}});}
 static async sendPushForDatabaseNotification(...args:any[]):Promise<any>{return apiCall('/api/v1/notifications/sendPushForDatabaseNotification',{method:'POST',body:{args}});}
}
