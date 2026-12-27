-- Resolute Plan prelaunch application schema extensions.
-- Apply after the base user/goal tables exist on the Neon prelaunch branch.

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS dark_mode boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS notification_preferences jsonb NOT NULL DEFAULT '{"enabled":true,"push_enabled":true,"email_enabled":false,"pakt_reminders":true,"milestone_deadlines":true,"streak_protection":true,"daily_motivation":false,"weekly_progress":true,"achievement_alerts":true,"daily_habit_reminders":true,"quiet_hours_start":"22:00","quiet_hours_end":"08:00"}'::jsonb,
  ADD COLUMN IF NOT EXISTS push_token text,
  ADD COLUMN IF NOT EXISTS role text NOT NULL DEFAULT 'user';

ALTER TABLE public.habits
  ADD COLUMN IF NOT EXISTS category text,
  ADD COLUMN IF NOT EXISTS enabled boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS duration_weeks integer,
  ADD COLUMN IF NOT EXISTS start_date date,
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'active',
  ADD COLUMN IF NOT EXISTS completion_rate numeric(5,2);

CREATE TABLE IF NOT EXISTS public.habit_schedules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  habit_id uuid NOT NULL REFERENCES public.habits(id) ON DELETE CASCADE,
  day_of_week integer NOT NULL CHECK(day_of_week BETWEEN 0 AND 6),
  time time NOT NULL,
  enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(habit_id,day_of_week)
);

CREATE TABLE IF NOT EXISTS public.habit_completions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  habit_id uuid NOT NULL REFERENCES public.habits(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  completion_date date NOT NULL,
  completed_at timestamptz NOT NULL DEFAULT now(),
  status text NOT NULL DEFAULT 'completed',
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(habit_id,completion_date)
);

CREATE TABLE IF NOT EXISTS public.analytics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  date date NOT NULL DEFAULT current_date,
  milestones_completed_today integer NOT NULL DEFAULT 0,
  pakts_worked_on_today integer NOT NULL DEFAULT 0,
  time_spent_minutes integer NOT NULL DEFAULT 0,
  current_streak integer NOT NULL DEFAULT 0,
  longest_streak integer NOT NULL DEFAULT 0,
  streak_active boolean NOT NULL DEFAULT false,
  completion_rate numeric(5,2) NOT NULL DEFAULT 0,
  total_milestones_completed integer NOT NULL DEFAULT 0,
  total_pakts_completed integer NOT NULL DEFAULT 0,
  badges_earned_total integer NOT NULL DEFAULT 0,
  badges_earned_today integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id,date)
);

CREATE TABLE IF NOT EXISTS public.journal_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  pakt_id uuid REFERENCES public.resolves(id) ON DELETE SET NULL,
  date date NOT NULL DEFAULT current_date,
  mood text,
  thoughts text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.admin_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'admin' CHECK(role IN ('super_admin','admin','moderator')),
  permissions jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  category text NOT NULL,
  icon text,
  color text,
  milestones jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_public boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_habit_schedules_habit_id ON public.habit_schedules(habit_id);
CREATE INDEX IF NOT EXISTS idx_habit_completions_user_date ON public.habit_completions(user_id,completion_date);
CREATE INDEX IF NOT EXISTS idx_analytics_user_date ON public.analytics(user_id,date);
CREATE INDEX IF NOT EXISTS idx_journal_entries_user_date ON public.journal_entries(user_id,date);
CREATE INDEX IF NOT EXISTS idx_templates_user_public ON public.templates(user_id,is_public);

-- Owner-only RLS for user-owned rows.
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['achievements','activity_log','bucket_list_items','habit_logs','habits','milestones','notifications','reminders','resolves','ronzae_conversations','ronzae_messages','user_settings','weekly_reviews'] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY',t);
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I',t||'_owner_all',t);
    EXECUTE format('CREATE POLICY %I ON public.%I FOR ALL TO authenticated USING (user_id::text = auth.user_id()) WITH CHECK (user_id::text = auth.user_id())',t||'_owner_all',t);
    EXECUTE format('GRANT SELECT,INSERT,UPDATE,DELETE ON public.%I TO authenticated',t);
  END LOOP;
END $$;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS profiles_owner_all ON public.profiles;
CREATE POLICY profiles_owner_all ON public.profiles FOR ALL TO authenticated
  USING (id::text = auth.user_id()) WITH CHECK (id::text = auth.user_id());
GRANT SELECT,INSERT,UPDATE,DELETE ON public.profiles TO authenticated;

ALTER TABLE public.habit_schedules ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS habit_schedules_owner_all ON public.habit_schedules;
CREATE POLICY habit_schedules_owner_all ON public.habit_schedules FOR ALL TO authenticated
  USING (EXISTS(SELECT 1 FROM public.habits h WHERE h.id=habit_id AND h.user_id::text=auth.user_id()))
  WITH CHECK (EXISTS(SELECT 1 FROM public.habits h WHERE h.id=habit_id AND h.user_id::text=auth.user_id()));

ALTER TABLE public.habit_completions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS habit_completions_owner_all ON public.habit_completions;
CREATE POLICY habit_completions_owner_all ON public.habit_completions FOR ALL TO authenticated
  USING (user_id::text=auth.user_id()) WITH CHECK (user_id::text=auth.user_id());

ALTER TABLE public.analytics ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS analytics_owner_all ON public.analytics;
CREATE POLICY analytics_owner_all ON public.analytics FOR ALL TO authenticated
  USING (user_id::text=auth.user_id()) WITH CHECK (user_id::text=auth.user_id());

ALTER TABLE public.journal_entries ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS journal_entries_owner_all ON public.journal_entries;
CREATE POLICY journal_entries_owner_all ON public.journal_entries FOR ALL TO authenticated
  USING (user_id::text=auth.user_id()) WITH CHECK (user_id::text=auth.user_id());

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS admin_users_owner_read ON public.admin_users;
CREATE POLICY admin_users_owner_read ON public.admin_users FOR SELECT TO authenticated
  USING (user_id::text=auth.user_id());

ALTER TABLE public.templates ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS templates_read_public_or_owner ON public.templates;
DROP POLICY IF EXISTS templates_write_owner ON public.templates;
CREATE POLICY templates_read_public_or_owner ON public.templates FOR SELECT TO authenticated
  USING (is_public=true OR user_id::text=auth.user_id());
CREATE POLICY templates_write_owner ON public.templates FOR ALL TO authenticated
  USING (user_id::text=auth.user_id()) WITH CHECK (user_id::text=auth.user_id());

GRANT SELECT,INSERT,UPDATE,DELETE ON public.habit_schedules,public.habit_completions,public.analytics,public.journal_entries,public.admin_users,public.templates TO authenticated;

CREATE OR REPLACE FUNCTION public.update_user_streak(p_user_id uuid)
RETURNS void LANGUAGE plpgsql AS $$
DECLARE v_yesterday public.analytics%ROWTYPE; v_today public.analytics%ROWTYPE;
BEGIN
  IF p_user_id::text <> auth.user_id() THEN RAISE EXCEPTION 'User scope mismatch'; END IF;
  INSERT INTO public.analytics(user_id,date) VALUES(p_user_id,CURRENT_DATE)
    ON CONFLICT(user_id,date) DO NOTHING;
  SELECT * INTO v_today FROM public.analytics WHERE user_id=p_user_id AND date=CURRENT_DATE;
  SELECT * INTO v_yesterday FROM public.analytics WHERE user_id=p_user_id AND date=CURRENT_DATE-1;
  IF FOUND AND v_yesterday.streak_active THEN
    UPDATE public.analytics SET current_streak=COALESCE(v_yesterday.current_streak,0)+1,
      longest_streak=GREATEST(COALESCE(v_today.longest_streak,0),COALESCE(v_yesterday.current_streak,0)+1),
      streak_active=true,updated_at=now() WHERE id=v_today.id;
  ELSE
    UPDATE public.analytics SET current_streak=1,longest_streak=GREATEST(COALESCE(v_today.longest_streak,0),1),
      streak_active=true,updated_at=now() WHERE id=v_today.id;
  END IF;
END $$;
GRANT EXECUTE ON FUNCTION public.update_user_streak(uuid) TO authenticated;
