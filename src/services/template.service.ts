import { apiCall } from '../lib/neon-api';
export interface PaktTemplate {
  id: string;
  user_id?: string; // null for global templates, user_id for personal templates
  name: string;
  description: string;
  category: string;
  icon?: string;
  color?: string;
  is_public: boolean;
  target_outcome: string;
  estimated_duration_days: number;
  milestones: Array<{
    name: string;
    notes: string;
    importance: number;
    days_offset: number; // Days from Resolve start
  }>;
  created_at?: string;
  updated_at?: string;
}

export class TemplateService {
 static async getPublicTemplates(...args:any[]):Promise<any>{return apiCall('/api/v1/templates/getPublicTemplates',{method:'POST',body:{args}});}
 static async getUserTemplates(...args:any[]):Promise<any>{return apiCall('/api/v1/templates/getUserTemplates',{method:'POST',body:{args}});}
 static async createTemplateFromPakt(...args:any[]):Promise<any>{return apiCall('/api/v1/templates/createTemplateFromPakt',{method:'POST',body:{args}});}
 static async prepareTemplateForPakt(...args:any[]):Promise<any>{return apiCall('/api/v1/templates/prepareTemplateForPakt',{method:'POST',body:{args}});}
}
