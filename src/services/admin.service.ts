import { apiCall } from '../lib/neon-api';
export interface AdminUser {
  id: string;
  user_id: string;
  role: 'super_admin' | 'admin' | 'moderator';
  permissions: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export class AdminService {
 static async isAdmin(...args:any[]):Promise<any>{return apiCall('/api/v1/admin/isAdmin',{method:'POST',body:{args}});}
 static async getAdminUser(...args:any[]):Promise<any>{return apiCall('/api/v1/admin/getAdminUser',{method:'POST',body:{args}});}
 static async getAllUsers(...args:any[]):Promise<any>{return apiCall('/api/v1/admin/getAllUsers',{method:'POST',body:{args}});}
 static async getAllPakts(...args:any[]):Promise<any>{return apiCall('/api/v1/admin/getAllPakts',{method:'POST',body:{args}});}
 static async getAppStats(...args:any[]):Promise<any>{return apiCall('/api/v1/admin/getAppStats',{method:'POST',body:{args}});}
}
