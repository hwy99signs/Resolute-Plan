import { useEffect, useState } from 'react';
import Constants from 'expo-constants';
import { NotificationService } from '../services/notification.service';
import { useAuth } from '../contexts/AuthContext';
const isExpoGo=Constants.executionEnvironment==='storeClient';
export function useNotifications(){
 const {user}=useAuth();const [unreadCount,setUnreadCount]=useState(0);
 useEffect(()=>{if(!user||isExpoGo)return;let active=true;
  const refresh=async()=>{try{const count=await NotificationService.getUnreadCount(user.id);if(active)setUnreadCount(count);}catch(error){console.error('Error polling notifications:',error);}};
  void refresh();const interval=setInterval(refresh,30000);
  return()=>{active=false;clearInterval(interval);};
 },[user]);
 return {unreadCount};
}
