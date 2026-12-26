import { apiCall } from '../lib/neon-api';
export interface DailyAnalytics {
  id: string;
  user_id: string;
  date: string;
  milestones_completed_today: number;
  pakts_worked_on_today: number;
  time_spent_minutes: number;
  current_streak: number;
  longest_streak: number;
  streak_active: boolean;
  completion_rate: number;
  total_milestones_completed: number;
  total_pakts_completed: number;
  badges_earned_total: number;
  badges_earned_today: number;
  created_at: string;
  updated_at: string;
}

export interface WeeklyActivity {
  user_id: string;
  date: string;
  activity_count: number;
  day_of_week: number;
  day_name: string;
}

export interface UserInsights {
  completionRate: number;
  milestonesDone: number;
  dayStreak: number;
  badgesEarned: number;
  weeklyActivity: number[];
  totalPaktsCompleted: number;
  longestStreak: number;
}

export class AnalyticsService {
 static async getTodayAnalytics(...args:any[]):Promise<any>{return apiCall('/api/v1/analytics/getTodayAnalytics',{method:'POST',body:{args}});}
 static async getWeeklyActivity(...args:any[]):Promise<any>{return apiCall('/api/v1/analytics/getWeeklyActivity',{method:'POST',body:{args}});}
 static async getUserInsights(...args:any[]):Promise<any>{return apiCall('/api/v1/analytics/getUserInsights',{method:'POST',body:{args}});}
 static async recordMilestoneCompletion(...args:any[]):Promise<any>{return apiCall('/api/v1/analytics/recordMilestoneCompletion',{method:'POST',body:{args}});}
 static async updateStreak(...args:any[]):Promise<any>{return apiCall('/api/v1/analytics/updateStreak',{method:'POST',body:{args}});}
 static async recordTimeSpent(...args:any[]):Promise<any>{return apiCall('/api/v1/analytics/recordTimeSpent',{method:'POST',body:{args}});}
 static async getAllTimeStats(...args:any[]):Promise<any>{return apiCall('/api/v1/analytics/getAllTimeStats',{method:'POST',body:{args}});}
}
