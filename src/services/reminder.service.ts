import { apiCall } from '../lib/neon-api';


export class ReminderService {
 static async getPaktReminder(...args:any[]):Promise<any>{return apiCall('/api/v1/reminders/getPaktReminder',{method:'POST',body:{args}});}
 static async getUserReminders(...args:any[]):Promise<any>{return apiCall('/api/v1/reminders/getUserReminders',{method:'POST',body:{args}});}
 static async createReminder(...args:any[]):Promise<any>{return apiCall('/api/v1/reminders/createReminder',{method:'POST',body:{args}});}
 static async updateReminder(...args:any[]):Promise<any>{return apiCall('/api/v1/reminders/updateReminder',{method:'POST',body:{args}});}
 static async toggleReminder(...args:any[]):Promise<any>{return apiCall('/api/v1/reminders/toggleReminder',{method:'POST',body:{args}});}
 static async deleteReminder(...args:any[]):Promise<any>{return apiCall('/api/v1/reminders/deleteReminder',{method:'POST',body:{args}});}
 static async upsertPaktReminder(...args:any[]):Promise<any>{return apiCall('/api/v1/reminders/upsertPaktReminder',{method:'POST',body:{args}});}
}
