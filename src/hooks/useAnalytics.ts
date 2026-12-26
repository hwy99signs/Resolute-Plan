import { useState, useEffect } from 'react';
import { AnalyticsService, type UserInsights } from '../services/analytics.service';
import { ProfileService } from '../services/profile.service';
import { useAuth } from '../contexts/AuthContext';
export function useAnalytics(){
 const {user,profile}=useAuth();const [insights,setInsights]=useState<UserInsights|null>(null);const [loading,setLoading]=useState(true);const [error,setError]=useState<Error|null>(null);
 const loadInsights=async()=>{if(!user){setInsights(null);setLoading(false);return;}try{setLoading(true);setError(null);let current=profile;if(!current){current=await ProfileService.getProfile(user.id) as any;}if(!current){setInsights({completionRate:0,milestonesDone:0,dayStreak:0,badgesEarned:0,weeklyActivity:[0,0,0,0,0,0,0],totalPaktsCompleted:0,longestStreak:0});return;}setInsights(await AnalyticsService.getUserInsights(user.id));}catch(err){setError(err as Error);console.error('Error loading analytics:',err);}finally{setLoading(false);}};
 useEffect(()=>{void loadInsights();},[user,profile]);
 const recordMilestoneCompletion=async()=>{if(!user)return;await AnalyticsService.recordMilestoneCompletion(user.id);await loadInsights();};
 const recordTimeSpent=async(minutes:number)=>{if(user)await AnalyticsService.recordTimeSpent(user.id,minutes);};
 return {insights,loading,error,recordMilestoneCompletion,recordTimeSpent,refresh:loadInsights};
}
