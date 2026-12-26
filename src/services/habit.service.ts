import{apiCall}from'../lib/neon-api';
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
export class HabitService{
static async createHabit(...args:any[]):Promise<any>{return apiCall('/api/v1/habits/createHabit',{method:'POST',body:{args}});}
static async getHabits(...args:any[]):Promise<any>{return apiCall('/api/v1/habits/getHabits',{method:'POST',body:{args}});}
static async getCompletedHabits(...args:any[]):Promise<any>{return apiCall('/api/v1/habits/getCompletedHabits',{method:'POST',body:{args}});}
static async calculateCompletionRate(...args:any[]):Promise<any>{return apiCall('/api/v1/habits/calculateCompletionRate',{method:'POST',body:{args}});}
static async isHabitActive(...args:any[]):Promise<any>{return apiCall('/api/v1/habits/isHabitActive',{method:'POST',body:{args}});}
static async getCurrentWeek(...args:any[]):Promise<any>{return apiCall('/api/v1/habits/getCurrentWeek',{method:'POST',body:{args}});}
static async getHabit(...args:any[]):Promise<any>{return apiCall('/api/v1/habits/getHabit',{method:'POST',body:{args}});}
static async getHabitSchedules(...args:any[]):Promise<any>{return apiCall('/api/v1/habits/getHabitSchedules',{method:'POST',body:{args}});}
static async updateHabit(...args:any[]):Promise<any>{return apiCall('/api/v1/habits/updateHabit',{method:'POST',body:{args}});}
static async deleteHabit(...args:any[]):Promise<any>{return apiCall('/api/v1/habits/deleteHabit',{method:'POST',body:{args}});}
static async completeHabit(...args:any[]):Promise<any>{return apiCall('/api/v1/habits/completeHabit',{method:'POST',body:{args}});}
static async markHabitMissed(...args:any[]):Promise<any>{return apiCall('/api/v1/habits/markHabitMissed',{method:'POST',body:{args}});}
static async updateHabitStatus(...args:any[]):Promise<any>{return apiCall('/api/v1/habits/updateHabitStatus',{method:'POST',body:{args}});}
static async uncompleteHabit(...args:any[]):Promise<any>{return apiCall('/api/v1/habits/uncompleteHabit',{method:'POST',body:{args}});}
static async getHabitCompletions(...args:any[]):Promise<any>{return apiCall('/api/v1/habits/getHabitCompletions',{method:'POST',body:{args}});}
static async autoMarkMissedHabits(...args:any[]):Promise<any>{return apiCall('/api/v1/habits/autoMarkMissedHabits',{method:'POST',body:{args}});}
static async getHabitStreak(...args:any[]):Promise<any>{return apiCall('/api/v1/habits/getHabitStreak',{method:'POST',body:{args}});}
}
