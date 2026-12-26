import { apiCall } from '../lib/neon-api';


export class MilestoneService {
 static async getPaktMilestones(...args:any[]):Promise<any>{return apiCall('/api/v1/milestones/getPaktMilestones',{method:'POST',body:{args}});}
 static async getUserMilestones(...args:any[]):Promise<any>{return apiCall('/api/v1/milestones/getUserMilestones',{method:'POST',body:{args}});}
 static async getMilestone(...args:any[]):Promise<any>{return apiCall('/api/v1/milestones/getMilestone',{method:'POST',body:{args}});}
 static async getUpcomingMilestones(...args:any[]):Promise<any>{return apiCall('/api/v1/milestones/getUpcomingMilestones',{method:'POST',body:{args}});}
 static async getOverdueMilestones(...args:any[]):Promise<any>{return apiCall('/api/v1/milestones/getOverdueMilestones',{method:'POST',body:{args}});}
 static async createMilestone(...args:any[]):Promise<any>{return apiCall('/api/v1/milestones/createMilestone',{method:'POST',body:{args}});}
 static async createMilestones(...args:any[]):Promise<any>{return apiCall('/api/v1/milestones/createMilestones',{method:'POST',body:{args}});}
 static async updateMilestone(...args:any[]):Promise<any>{return apiCall('/api/v1/milestones/updateMilestone',{method:'POST',body:{args}});}
 static async toggleMilestone(...args:any[]):Promise<any>{return apiCall('/api/v1/milestones/toggleMilestone',{method:'POST',body:{args}});}
 static async deleteMilestone(...args:any[]):Promise<any>{return apiCall('/api/v1/milestones/deleteMilestone',{method:'POST',body:{args}});}
 static async reorderMilestones(...args:any[]):Promise<any>{return apiCall('/api/v1/milestones/reorderMilestones',{method:'POST',body:{args}});}
 static async getMilestoneStats(...args:any[]):Promise<any>{return apiCall('/api/v1/milestones/getMilestoneStats',{method:'POST',body:{args}});}
}
