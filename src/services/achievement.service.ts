import { apiCall } from '../lib/neon-api';


export class AchievementService {
 static async getUserAchievements(...args:any[]):Promise<any>{return apiCall('/api/v1/achievements/getUserAchievements',{method:'POST',body:{args}});}
 static async getRecentAchievements(...args:any[]):Promise<any>{return apiCall('/api/v1/achievements/getRecentAchievements',{method:'POST',body:{args}});}
 static async awardAchievement(...args:any[]):Promise<any>{return apiCall('/api/v1/achievements/awardAchievement',{method:'POST',body:{args}});}
 static async hasAchievement(...args:any[]):Promise<any>{return apiCall('/api/v1/achievements/hasAchievement',{method:'POST',body:{args}});}
 static async getAchievementCount(...args:any[]):Promise<any>{return apiCall('/api/v1/achievements/getAchievementCount',{method:'POST',body:{args}});}
 static async checkMilestoneAchievements(...args:any[]):Promise<any>{return apiCall('/api/v1/achievements/checkMilestoneAchievements',{method:'POST',body:{args}});}
 static async checkPaktAchievements(...args:any[]):Promise<any>{return apiCall('/api/v1/achievements/checkPaktAchievements',{method:'POST',body:{args}});}
}
