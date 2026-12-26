import { neon } from '../lib/neon-data';

export type NotificationType = 
  | 'password_changed'
  | 'resolve_created'
  | 'milestone_achieved'
  | 'milestone_missed'
  | 'milestone_upcoming'
  | 'resolve_completed'
  | 'achievement'
  | 'reminder'
  | 'streak_milestone'
  | 'welcome'
  | 'daily_habit_reminder'
  | 'daily_habit_completed'
  | 'daily_habit_missed'
  | 'daily_motivation';

export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  metadata?: any;
  dedupe_key?: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateNotificationData {
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  metadata?: any;
}

const activeNotificationRuns = new Set<string>();
export class NotificationService {
  /**
   * Create a new notification
   */
  static async createNotification(data: CreateNotificationData): Promise<Notification> {
    const { data: notification, error } = await neon
      .from('notifications')
      .insert({
        user_id: data.user_id,
        type: data.type,
        title: data.title,
        message: data.message,
        metadata: data.metadata || null,
        dedupe_key: data.metadata?.dedupe_key || null,
        read: false,
      })
      .select()
      .single();

    if (error) throw error;
    try { const { PushNotificationSenderService } = await import('./push-notification-sender.service'); await PushNotificationSenderService.sendPushForDatabaseNotification(notification); } catch (pushError) { console.warn('Push delivery skipped:', pushError); }
    return notification;
  }

  /**
   * Get user's notifications
   */
  static async getUserNotifications(userId: string, limit: number = 50): Promise<Notification[]> {
    const { data, error } = await neon
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data || [];
  }

  /**
   * Mark notification as read
   */
  static async markAsRead(notificationId: string, userId: string): Promise<void> {
    const { error } = await neon
      .from('notifications')
      .update({ read: true })
      .eq('id', notificationId)
      .eq('user_id', userId);

    if (error) throw error;
  }

  /**
   * Mark all notifications as read
   */
  static async markAllAsRead(userId: string): Promise<void> {
    const { error } = await neon
      .from('notifications')
      .update({ read: true })
      .eq('user_id', userId)
      .eq('read', false);

    if (error) throw error;
  }

  /**
   * Get unread notification count
   */
  static async getUnreadCount(userId: string): Promise<number> {
    const { count, error } = await neon
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('read', false);

    if (error) throw error;
    return count || 0;
  }

  /**
   * Delete notification
   */
  static async deleteNotification(notificationId: string, userId: string): Promise<void> {
    const { error } = await neon
      .from('notifications')
      .delete()
      .eq('id', notificationId)
      .eq('user_id', userId);

    if (error) throw error;
  }

  /**
   * Helper: Create welcome notification for new users
   */
  static async notifyWelcome(userId: string, userName?: string): Promise<void> {
    const name = userName || 'there';
    await this.createNotification({
      user_id: userId,
      type: 'welcome',
      title: '🎉 Welcome to resolviq!',
      message: `Hi ${name}! Welcome to resolviq. We're excited to help you achieve your goals. Start by creating your first Resolve and breaking it down into milestones. Let's make this year your best one yet! 💪`,
      metadata: { welcome: true, created_at: new Date().toISOString() },
    });
  }

  /**
   * Helper: Create password changed notification
   */
  static async notifyPasswordChanged(userId: string): Promise<void> {
    await this.createNotification({
      user_id: userId,
      type: 'password_changed',
      title: 'Password Changed',
      message: 'Your password has been successfully changed.',
    });
  }

  /**
   * Helper: Create Resolve created notification with congratulations and milestone info
   */
  static async notifyResolveCreated(
    userId: string, 
    resolveName: string, 
    resolveId: string,
    milestoneCount?: number
  ): Promise<void> {
    let message = `🎉 Congratulations! You've created a new Resolve: "${resolveName}"`;
    
    if (milestoneCount && milestoneCount > 0) {
      message += `\n\nYou've set up ${milestoneCount} milestone${milestoneCount > 1 ? 's' : ''} to help you achieve this goal. Keep up the momentum! 💪`;
    } else {
      message += `\n\nStart adding milestones to break down your goal into achievable steps! 🎯`;
    }
    
    await this.createNotification({
      user_id: userId,
      type: 'resolve_created',
      title: '🎊 New Resolve Created!',
      message: message,
      metadata: { resolve_id: resolveId, milestone_count: milestoneCount || 0 },
    });
  }

  /**
   * Helper: Create milestone achieved notification
   */
  static async notifyMilestoneAchieved(
    userId: string,
    milestoneName: string,
    resolveName: string,
    milestoneId: string,
    resolveId: string
  ): Promise<void> {
    await this.createNotification({
      user_id: userId,
      type: 'milestone_achieved',
      title: 'Milestone Achieved! 🎉',
      message: `You've completed "${milestoneName}" in "${resolveName}"`,
      metadata: { milestone_id: milestoneId, resolve_id: resolveId },
    });
  }

  /**
   * Helper: Create milestone missed notification
   */
  static async notifyMilestoneMissed(
    userId: string,
    milestoneName: string,
    resolveName: string,
    milestoneId: string,
    resolveId: string
  ): Promise<void> {
    await this.createNotification({
      user_id: userId,
      type: 'milestone_missed',
      title: 'Milestone Missed',
      message: `The deadline for "${milestoneName}" in "${resolveName}" has passed.`,
      metadata: { milestone_id: milestoneId, resolve_id: resolveId },
    });
  }

  /**
   * Helper: Create milestone upcoming notification
   */
  static async notifyMilestoneUpcoming(
    userId: string,
    milestoneName: string,
    resolveName: string,
    daysUntil: number,
    milestoneId: string,
    resolveId: string
  ): Promise<void> {
    const message = daysUntil === 0
      ? `"${milestoneName}" in "${resolveName}" is due today!`
      : `"${milestoneName}" in "${resolveName}" is due in ${daysUntil} day${daysUntil > 1 ? 's' : ''}.`;

    await this.createNotification({
      user_id: userId,
      type: 'milestone_upcoming',
      title: 'Milestone Deadline Approaching',
      message,
      metadata: { milestone_id: milestoneId, resolve_id: resolveId, days_until: daysUntil },
    });
  }

  /**
   * Helper: Create Resolve completed notification
   */
  static async notifyResolveCompleted(userId: string, resolveName: string, resolveId: string): Promise<void> {
    await this.createNotification({
      user_id: userId,
      type: 'resolve_completed',
      title: 'Resolve Completed! 🎊',
      message: `Congratulations! You've completed "${resolveName}"`,
      metadata: { resolve_id: resolveId },
    });
  }

  /**
   * Helper: Create achievement earned notification
   */
  static async notifyAchievementEarned(
    userId: string,
    achievementTitle: string,
    achievementDescription: string,
    achievementIcon: string,
    achievementId: string
  ): Promise<void> {
    await this.createNotification({
      user_id: userId,
      type: 'achievement',
      title: `${achievementIcon} Achievement Unlocked!`,
      message: `${achievementTitle}: ${achievementDescription}`,
      metadata: { achievement_id: achievementId, icon: achievementIcon },
    });
  }

  /**
   * Helper: Create reminder notification
   */
  static async notifyReminder(
    userId: string,
    resolveName: string,
    message: string,
    resolveId: string
  ): Promise<void> {
    await this.createNotification({
      user_id: userId,
      type: 'reminder',
      title: `Reminder: ${resolveName}`,
      message: message,
      metadata: { resolve_id: resolveId },
    });
  }

  /**
   * Helper: Create streak milestone notification
   */
  static async notifyStreakMilestone(
    userId: string,
    streakDays: number,
    message: string
  ): Promise<void> {
    await this.createNotification({
      user_id: userId,
      type: 'streak_milestone',
      title: `🔥 ${streakDays} Day Streak!`,
      message: message,
      metadata: { streak_days: streakDays },
    });
  }

  /**
   * Process due reminders and milestone deadlines for this signed-in user.
   * Dedupe keys make repeated app launches safe.
   */
  static async processAllNotifications(userId: string): Promise<void> {
    if (!userId) throw new Error('A signed-in user is required.');
    if (activeNotificationRuns.has(userId)) return;
    activeNotificationRuns.add(userId);
    try {
    await this.processReminderNotifications(userId);
    await this.processDailyMotivation(userId);
    const { data: userSettings, error: userSettingsError } = await neon.from('user_settings').select('timezone').eq('user_id', userId).maybeSingle();
    if (userSettingsError) throw userSettingsError;
    const timezone = userSettings?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    const today = new Intl.DateTimeFormat('en-CA', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    const horizonDate = new Date(today + 'T00:00:00Z');
    horizonDate.setUTCDate(horizonDate.getUTCDate() + 3);
    const horizon = horizonDate.toISOString().slice(0, 10);
    const [{ data: milestones, error: milestoneError }, { data: resolves, error: resolveError }, { data: existing, error: existingError }] = await Promise.all([
      neon.from('milestones').select('id,name,resolve_id,due_date,completed').eq('user_id', userId).eq('completed', false).not('due_date', 'is', null).lte('due_date', horizon).limit(250),
      neon.from('resolves').select('id,name').eq('user_id', userId).limit(250),
      neon.from('notifications').select('type,metadata,dedupe_key').eq('user_id', userId).order('created_at', { ascending: false }).limit(500),
    ]);
    if (milestoneError) throw milestoneError;
    if (resolveError) throw resolveError;
    if (existingError) throw existingError;
    const resolveNames = new Map((resolves || []).map((r: any) => [r.id, r.name]));
    const seen = new Set((existing || []).map((row: any) => (row.dedupe_key || row.metadata?.dedupe_key)).filter(Boolean));
    for (const milestone of milestones || []) {
      const due = String(milestone.due_date).slice(0, 10);
      const daysUntil = Math.round((Date.parse(due + 'T00:00:00Z') - Date.parse(today + 'T00:00:00Z')) / 86400000);
      const type = daysUntil < 0 ? 'milestone_missed' : 'milestone_upcoming';
      const dedupe = type + ':' + milestone.id + ':' + due;
      if (seen.has(dedupe)) continue;
      const resolveName = resolveNames.get(milestone.resolve_id) || 'your Resolve';
      if (daysUntil < 0) {
        await this.createNotification({ user_id: userId, type: 'milestone_missed', title: 'Milestone Missed', message: 'The deadline for "' + milestone.name + '" in "' + resolveName + '" has passed.', metadata: { milestone_id: milestone.id, resolve_id: milestone.resolve_id, dedupe_key: dedupe } });
      } else if (daysUntil <= 3) {
        await this.createNotification({ user_id: userId, type: 'milestone_upcoming', title: 'Milestone Deadline Approaching', message: daysUntil === 0 ? '"' + milestone.name + '" in "' + resolveName + '" is due today!' : '"' + milestone.name + '" in "' + resolveName + '" is due in ' + daysUntil + ' day' + (daysUntil === 1 ? '' : 's') + '.', metadata: { milestone_id: milestone.id, resolve_id: milestone.resolve_id, days_until: daysUntil, dedupe_key: dedupe } });
      }
      seen.add(dedupe);
    }
    } finally { activeNotificationRuns.delete(userId); }
  }

  /** Process the current user's reminders and scheduled habit prompts. */
  static async processReminderNotifications(userId: string): Promise<void> {
    if (!userId) throw new Error('A signed-in user is required.');
    const [{ data: settings, error: settingsError }, { data: reminders, error: remindersError }, { data: schedules, error: schedulesError }, { data: habits, error: habitsError }, { data: resolves, error: resolvesError }, { data: existing, error: existingError }] = await Promise.all([
      neon.from('user_settings').select('timezone').eq('user_id', userId).maybeSingle(),
      neon.from('reminders').select('*').eq('user_id', userId).eq('enabled', true).limit(250),
      neon.from('habit_schedules').select('id,habit_id,day_of_week,time,enabled').eq('enabled', true).limit(500),
      neon.from('habits').select('id,name,active,enabled').eq('user_id', userId).eq('active', true).eq('enabled', true).limit(250),
      neon.from('resolves').select('id,name').eq('user_id', userId).limit(250),
      neon.from('notifications').select('type,metadata').eq('user_id', userId).order('created_at', { ascending: false }).limit(500),
    ]);
    for (const error of [settingsError, remindersError, schedulesError, habitsError, resolvesError, existingError]) if (error) throw error;
    const timezone = settings?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    const now = new Date();
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now);
    const part = (key: string) => parts.find(p => p.type === key)?.value || '';
    const localDate = part('year') + '-' + part('month') + '-' + part('day');
    const localWeekday = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(part('weekday'));
    const localMinutes = Number(part('hour')) * 60 + Number(part('minute'));
    const seen = new Set((existing || []).map((row: any) => row.metadata?.dedupe_key).filter(Boolean));
    const resolveNames = new Map((resolves || []).map((r: any) => [r.id, r.name]));
    for (const reminder of reminders || []) {
      const frequency = String(reminder.frequency || 'daily').toLowerCase();
      const days = Array.isArray(reminder.days) ? reminder.days.map(Number) : [];
      const scheduledDay = frequency === 'daily' || (frequency === 'weekly' && (days.length === 0 || days.includes(localWeekday))) || (frequency === 'custom' && days.includes(localWeekday));
      const timeParts = String(reminder.time || '23:59').slice(0,5).split(':').map(Number);
      const dueMinutes = timeParts[0] * 60 + timeParts[1];
      if (!scheduledDay || localMinutes < dueMinutes) continue;
      const dedupe = 'resolve-reminder:' + reminder.id + ':' + localDate;
      if (seen.has(dedupe)) continue;
      const resolveName = resolveNames.get(reminder.resolve_id) || 'your Resolve';
      await this.createNotification({ user_id: userId, type: 'reminder', title: 'Reminder: ' + resolveName, message: 'It is time to make progress on "' + resolveName + '".', metadata: { resolve_id: reminder.resolve_id, reminder_id: reminder.id, dedupe_key: dedupe } });
      seen.add(dedupe);
    }
    const habitIds = new Set((habits || []).map((h: any) => h.id));
    const habitNames = new Map((habits || []).map((h: any) => [h.id, h.name]));
    for (const schedule of schedules || []) {
      if (!habitIds.has(schedule.habit_id) || Number(schedule.day_of_week) !== localWeekday) continue;
      const timeParts = String(schedule.time || '23:59').slice(0,5).split(':').map(Number);
      if (localMinutes < timeParts[0] * 60 + timeParts[1]) continue;
      const dedupe = 'habit-reminder:' + schedule.habit_id + ':' + localDate;
      if (seen.has(dedupe)) continue;
      const { data: completion, error: completionError } = await neon.from('habit_completions').select('id').eq('habit_id', schedule.habit_id).eq('user_id', userId).eq('completion_date', localDate).eq('status', 'completed').limit(1);
      if (completionError) throw completionError;
      if ((completion || []).length) continue;
      const habitName = habitNames.get(schedule.habit_id) || 'your habit';
      await this.createNotification({ user_id: userId, type: 'daily_habit_reminder', title: 'Time for "' + habitName + '"', message: 'Your scheduled habit is ready when you are.', metadata: { habit_id: schedule.habit_id, schedule_id: schedule.id, scheduled_time: schedule.time, dedupe_key: dedupe } });
      seen.add(dedupe);
    }
  }

  /** Create one daily motivational notification when the user enabled it. */
  static async processDailyMotivation(userId: string): Promise<void> {
    if (!userId) throw new Error('A signed-in user is required.');
    const [{ data: profile, error: profileError }, { data: settings, error: settingsError }, { data: existing, error: existingError }] = await Promise.all([
      neon.from('profiles').select('full_name,notification_preferences').eq('id', userId).single(),
      neon.from('user_settings').select('timezone').eq('user_id', userId).maybeSingle(),
      neon.from('notifications').select('id,metadata,dedupe_key').eq('user_id', userId).eq('type', 'daily_motivation').order('created_at', { ascending: false }).limit(5),
    ]);
    if (profileError) throw profileError;
    if (settingsError) throw settingsError;
    if (existingError) throw existingError;
    const prefs = profile?.notification_preferences || {};
    if (prefs.enabled === false || prefs.daily_motivation !== true) return;
    const timezone = settings?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    const date = new Intl.DateTimeFormat('en-CA', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    const dedupe = 'daily-motivation:' + date;
    if ((existing || []).some((row: any) => (row.dedupe_key || row.metadata?.dedupe_key) === dedupe)) return;
    const messages = ['Small, consistent steps create extraordinary progress. Choose one meaningful action and complete it today.', 'You do not need a perfect day. You need one intentional step in the direction you chose.', 'Your future is shaped by what you practice today. Keep your promise to yourself.', 'Progress compounds. Give your most important goal a little attention today.'];
    const index = Math.floor((Date.now() / 86400000) % messages.length);
    await this.createNotification({ user_id: userId, type: 'daily_motivation', title: 'A note from Ronzae', message: messages[index], metadata: { dedupe_key: dedupe } });
  }

  /**
   * Helper: Create daily habit reminder notification
   */
  static async notifyDailyHabitReminder(
    userId: string,
    habitName: string,
    habitId: string,
    scheduledTime: string
  ): Promise<void> {
    await this.createNotification({
      user_id: userId,
      type: 'daily_habit_reminder',
      title: `⏰ Time for "${habitName}"`,
      message: `Don't forget to complete your daily habit "${habitName}" scheduled for ${scheduledTime}`,
      metadata: { habit_id: habitId, scheduled_time: scheduledTime },
    });
  }

  /**
   * Helper: Create daily habit completed notification
   */
  static async notifyDailyHabitCompleted(
    userId: string,
    habitName: string,
    habitId: string
  ): Promise<void> {
    await this.createNotification({
      user_id: userId,
      type: 'daily_habit_completed',
      title: `✅ "${habitName}" Completed!`,
      message: `Great job! You've completed your daily habit "${habitName}" today. Keep up the momentum! 💪`,
      metadata: { habit_id: habitId },
    });
  }

  /**
   * Helper: Create daily habit missed notification
   */
  static async notifyDailyHabitMissed(
    userId: string,
    habitName: string,
    habitId: string
  ): Promise<void> {
    await this.createNotification({
      user_id: userId,
      type: 'daily_habit_missed',
      title: `⏰ "${habitName}" Missed`,
      message: `You missed your daily habit "${habitName}" today. Don't worry, you can get back on track tomorrow!`,
      metadata: { habit_id: habitId },
    });
  }
}

