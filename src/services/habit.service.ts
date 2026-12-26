import { apiCall } from '../lib/neon-api';
export interface Habit {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  category?: string;
  enabled: boolean;
  duration_weeks?: number | null;
  start_date?: string | null;
  status?: 'active' | 'completed';
  completion_rate?: number;
  created_at: string;
  updated_at: string;
}

export interface HabitSchedule {
  id: string;
  habit_id: string;
  day_of_week: number; // 0 = Sunday, 1 = Monday, etc.
  time: string; // HH:MM format
  enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface HabitCompletion {
  id: string;
  habit_id: string;
  user_id: string;
  completion_date: string; // YYYY-MM-DD format
  completed_at: string;
  status: 'completed' | 'missed';
  notes?: string;
  created_at: string;
}

export interface CreateHabitData {
  name: string;
  description?: string;
  category?: string;
  duration_weeks?: number;
  schedules: {
    day_of_week: number;
    time: string;
  }[];
}

export class ReminderService {
 static async createHabit(...args:any[]):Promise<any>{return apiCall('/api/v1/reminders/createHabit',{method:'POST',body:{args}});}
 static async getHabits(...args:any[]):Promise<any>{return apiCall('/api/v1/reminders/getHabits',{method:'POST',body:{args}});}
 static async getCompletedHabits(...args:any[]):Promise<any>{return apiCall('/api/v1/reminders/getCompletedHabits',{method:'POST',body:{args}});}
 static async calculateCompletionRate(...args:any[]):Promise<any>{return apiCall('/api/v1/reminders/calculateCompletionRate',{method:'POST',body:{args}});}
 static async isHabitActive(...args:any[]):Promise<any>{return apiCall('/api/v1/reminders/isHabitActive',{method:'POST',body:{args}});}
 static async getCurrentWeek(...args:any[]):Promise<any>{return apiCall('/api/v1/reminders/getCurrentWeek',{method:'POST',body:{args}});}
 static async getHabit(...args:any[]):Promise<any>{return apiCall('/api/v1/reminders/getHabit',{method:'POST',body:{args}});}
 static async getHabitSchedules(...args:any[]):Promise<any>{return apiCall('/api/v1/reminders/getHabitSchedules',{method:'POST',body:{args}});}
 static async updateHabit(...args:any[]):Promise<any>{return apiCall('/api/v1/reminders/updateHabit',{method:'POST',body:{args}});}
 static async deleteHabit(...args:any[]):Promise<any>{return apiCall('/api/v1/reminders/deleteHabit',{method:'POST',body:{args}});}
 static async completeHabit(...args:any[]):Promise<any>{return apiCall('/api/v1/reminders/completeHabit',{method:'POST',body:{args}});}
 static async markHabitMissed(...args:any[]):Promise<any>{return apiCall('/api/v1/reminders/markHabitMissed',{method:'POST',body:{args}});}
 static async updateHabitStatus(...args:any[]):Promise<any>{return apiCall('/api/v1/reminders/updateHabitStatus',{method:'POST',body:{args}});}
 static async uncompleteHabit(...args:any[]):Promise<any>{return apiCall('/api/v1/reminders/uncompleteHabit',{method:'POST',body:{args}});}
 static async getHabitCompletions(...args:any[]):Promise<any>{return apiCall('/api/v1/reminders/getHabitCompletions',{method:'POST',body:{args}});}
 static async autoMarkMissedHabits(...args:any[]):Promise<any>{return apiCall('/api/v1/reminders/autoMarkMissedHabits',{method:'POST',body:{args}});}
 static async getHabitStreak(...args:any[]):Promise<any>{return apiCall('/api/v1/reminders/getHabitStreak',{method:'POST',body:{args}});}
}
