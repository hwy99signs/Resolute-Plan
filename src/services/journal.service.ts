import { apiCall } from '../lib/neon-api';
export interface JournalEntry {
  id: string;
  user_id: string;
  pakt_id?: string;
  date: string;
  mood?: string;
  thoughts: string;
  created_at: string;
  updated_at: string;
}

export interface JournalEntryInsert {
  user_id: string;
  pakt_id?: string;
  date: string;
  mood?: string;
  thoughts: string;
}

export class JournalService {
 static async createEntry(...args:any[]):Promise<any>{return apiCall('/api/v1/journal/createEntry',{method:'POST',body:{args}});}
 static async getUserEntries(...args:any[]):Promise<any>{return apiCall('/api/v1/journal/getUserEntries',{method:'POST',body:{args}});}
 static async getPaktEntries(...args:any[]):Promise<any>{return apiCall('/api/v1/journal/getPaktEntries',{method:'POST',body:{args}});}
 static async getEntry(...args:any[]):Promise<any>{return apiCall('/api/v1/journal/getEntry',{method:'POST',body:{args}});}
 static async updateEntry(...args:any[]):Promise<any>{return apiCall('/api/v1/journal/updateEntry',{method:'POST',body:{args}});}
 static async deleteEntry(...args:any[]):Promise<any>{return apiCall('/api/v1/journal/deleteEntry',{method:'POST',body:{args}});}
 static async getEntriesByDateRange(...args:any[]):Promise<any>{return apiCall('/api/v1/journal/getEntriesByDateRange',{method:'POST',body:{args}});}
}
