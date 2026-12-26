import { apiCall } from '../lib/neon-api';


export class ActivityService {
 static async logActivity(...args:any[]):Promise<any>{return apiCall('/api/v1/activity/logActivity',{method:'POST',body:{args}});}
 static async getUserActivity(...args:any[]):Promise<any>{return apiCall('/api/v1/activity/getUserActivity',{method:'POST',body:{args}});}
 static async getPaktActivity(...args:any[]):Promise<any>{return apiCall('/api/v1/activity/getPaktActivity',{method:'POST',body:{args}});}
 static async logPaktCreated(...args:any[]):Promise<any>{return apiCall('/api/v1/activity/logPaktCreated',{method:'POST',body:{args}});}
 static async logPaktCompleted(...args:any[]):Promise<any>{return apiCall('/api/v1/activity/logPaktCompleted',{method:'POST',body:{args}});}
 static async logMilestoneCompleted(...args:any[]):Promise<any>{return apiCall('/api/v1/activity/logMilestoneCompleted',{method:'POST',body:{args}});}
 static async logMilestoneCreated(...args:any[]):Promise<any>{return apiCall('/api/v1/activity/logMilestoneCreated',{method:'POST',body:{args}});}
 static async getActivityStats(...args:any[]):Promise<any>{return apiCall('/api/v1/activity/getActivityStats',{method:'POST',body:{args}});}
}
