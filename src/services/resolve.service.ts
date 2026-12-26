import { apiCall } from '../lib/neon-api';


export class ResolveService {
 static async getUserResolves(...args:any[]):Promise<any>{return apiCall('/api/v1/resolves/getUserResolves',{method:'POST',body:{args}});}
 static async getResolve(...args:any[]):Promise<any>{return apiCall('/api/v1/resolves/getResolve',{method:'POST',body:{args}});}
 static async getResolvesByStatus(...args:any[]):Promise<any>{return apiCall('/api/v1/resolves/getResolvesByStatus',{method:'POST',body:{args}});}
 static async getPaktsByCategory(...args:any[]):Promise<any>{return apiCall('/api/v1/resolves/getPaktsByCategory',{method:'POST',body:{args}});}
 static async createResolve(...args:any[]):Promise<any>{return apiCall('/api/v1/resolves/createResolve',{method:'POST',body:{args}});}
 static async updateResolve(...args:any[]):Promise<any>{return apiCall('/api/v1/resolves/updateResolve',{method:'POST',body:{args}});}
 static async deleteResolve(...args:any[]):Promise<any>{return apiCall('/api/v1/resolves/deleteResolve',{method:'POST',body:{args}});}
 static async completeResolve(...args:any[]):Promise<any>{return apiCall('/api/v1/resolves/completeResolve',{method:'POST',body:{args}});}
 static async archiveResolve(...args:any[]):Promise<any>{return apiCall('/api/v1/resolves/archiveResolve',{method:'POST',body:{args}});}
 static async getUserStats(...args:any[]):Promise<any>{return apiCall('/api/v1/resolves/getUserStats',{method:'POST',body:{args}});}
}
