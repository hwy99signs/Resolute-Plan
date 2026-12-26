-- Resolute Plan official goal progress engine.
-- Apply to the prelaunch Neon branch before connecting the UI data layer.
-- Progress is derived from completed milestone weights; it is never user-entered directly.

ALTER TABLE public.milestones
  ADD COLUMN IF NOT EXISTS weight numeric(8,3) NOT NULL DEFAULT 1
  CHECK (weight > 0);

CREATE OR REPLACE FUNCTION public.calculate_resolve_progress(p_resolve_id uuid)
RETURNS integer
LANGUAGE sql
STABLE
SET search_path = public
AS $$
  SELECT COALESCE(
    ROUND(
      100.0 * SUM(CASE WHEN completed THEN weight ELSE 0 END)
      / NULLIF(SUM(weight), 0)
    )::integer,
    0
  )
  FROM public.milestones
  WHERE resolve_id = p_resolve_id
$$;

CREATE OR REPLACE FUNCTION public.enforce_resolve_progress()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $
DECLARE
  v_result numeric;
  v_evidence_progress integer;
BEGIN
  IF NEW.progress_mode = 'numeric' THEN
    IF NEW.start_value IS NULL OR NEW.target_value IS NULL OR NEW.target_value = NEW.start_value THEN
      NEW.progress := 0;
    ELSE
      v_result := 100.0 * (COALESCE(NEW.current_value, NEW.start_value) - NEW.start_value) / (NEW.target_value - NEW.start_value);
      NEW.progress := GREATEST(0, LEAST(100, ROUND(v_result)::integer));
    END IF;
  ELSIF NEW.progress_mode = 'manual' THEN
    SELECT progress INTO v_evidence_progress
    FROM public.resolve_progress_evidence
    WHERE resolve_id = NEW.id
    ORDER BY created_at DESC, id DESC
    LIMIT 1;
    NEW.progress := COALESCE(v_evidence_progress, 0);
  ELSE
    NEW.progress := (
      SELECT COALESCE(ROUND(100.0 * SUM(CASE WHEN completed THEN weight ELSE 0 END) / NULLIF(SUM(weight), 0))::integer, 0)
      FROM public.milestones WHERE resolve_id = NEW.id
    );
  END IF;
  RETURN NEW;
END;
$;

DROP TRIGGER IF EXISTS resolves_progress_is_derived ON public.resolves;
CREATE TRIGGER resolves_progress_is_derived
BEFORE INSERT OR UPDATE OF progress ON public.resolves
FOR EACH ROW
EXECUTE FUNCTION public.enforce_resolve_progress();

CREATE OR REPLACE FUNCTION public.sync_resolve_progress_from_milestones()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  old_resolve_id uuid;
  new_resolve_id uuid;
BEGIN
  IF TG_OP <> 'INSERT' THEN
    old_resolve_id := OLD.resolve_id;
  END IF;
  IF TG_OP <> 'DELETE' THEN
    new_resolve_id := NEW.resolve_id;
  END IF;

  IF old_resolve_id IS NOT NULL THEN
    UPDATE public.resolves
    SET progress = public.calculate_resolve_progress(old_resolve_id),
        updated_at = now()
    WHERE id = old_resolve_id;
  END IF;

  IF new_resolve_id IS NOT NULL THEN
    UPDATE public.resolves
    SET progress = public.calculate_resolve_progress(new_resolve_id),
        updated_at = now()
    WHERE id = new_resolve_id;
  END IF;

  IF TG_OP = 'UPDATE' AND NEW.completed IS DISTINCT FROM OLD.completed THEN
    INSERT INTO public.activity_log
      (user_id, resolve_id, milestone_id, action_type, description, metadata)
    VALUES
      (
        NEW.user_id,
        NEW.resolve_id,
        NEW.id,
        CASE WHEN NEW.completed THEN 'milestone_completed' ELSE 'milestone_reopened' END,
        CASE WHEN NEW.completed THEN 'Milestone completed' ELSE 'Milestone reopened' END,
        jsonb_build_object('milestone_name', NEW.name, 'weight', NEW.weight)
      );
  ELSIF TG_OP = 'INSERT' AND NEW.completed THEN
    INSERT INTO public.activity_log
      (user_id, resolve_id, milestone_id, action_type, description, metadata)
    VALUES
      (
        NEW.user_id,
        NEW.resolve_id,
        NEW.id,
        'milestone_completed',
        'Milestone created as completed',
        jsonb_build_object('milestone_name', NEW.name, 'weight', NEW.weight)
      );
  END IF;

  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS milestones_sync_resolve_progress ON public.milestones;
CREATE TRIGGER milestones_sync_resolve_progress
AFTER INSERT OR DELETE OR UPDATE OF completed, weight, resolve_id ON public.milestones
FOR EACH ROW
EXECUTE FUNCTION public.sync_resolve_progress_from_milestones();

-- Numerical and evidence-backed manual goal tracking.
ALTER TABLE public.resolves
  ADD COLUMN IF NOT EXISTS progress_mode text NOT NULL DEFAULT 'milestones'
    CHECK (progress_mode IN ('milestones', 'numeric', 'manual')),
  ADD COLUMN IF NOT EXISTS start_value numeric,
  ADD COLUMN IF NOT EXISTS current_value numeric,
  ADD COLUMN IF NOT EXISTS target_value numeric,
  ADD COLUMN IF NOT EXISTS unit text;

CREATE TABLE IF NOT EXISTS public.resolve_progress_evidence (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  resolve_id uuid NOT NULL,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  progress integer NOT NULL CHECK (progress >= 0 AND progress <= 100),
  evidence_note text NOT NULL CHECK (length(trim(evidence_note)) >= 5),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS resolves_id_user_id_uidx ON public.resolves(id, user_id);
ALTER TABLE public.resolve_progress_evidence
  DROP CONSTRAINT IF EXISTS resolve_progress_evidence_resolve_id_fkey;
ALTER TABLE public.resolve_progress_evidence
  DROP CONSTRAINT IF EXISTS resolve_progress_evidence_resolve_owner_fkey;
ALTER TABLE public.resolve_progress_evidence
  ADD CONSTRAINT resolve_progress_evidence_resolve_owner_fkey
  FOREIGN KEY (resolve_id, user_id) REFERENCES public.resolves(id, user_id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS resolve_progress_evidence_resolve_created_idx
  ON public.resolve_progress_evidence(resolve_id, created_at DESC);
ALTER TABLE public.resolve_progress_evidence ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS resolve_progress_evidence_owner_all ON public.resolve_progress_evidence;
CREATE POLICY resolve_progress_evidence_owner_all ON public.resolve_progress_evidence
  FOR ALL USING (user_id::text = auth.user_id())
  WITH CHECK (user_id::text = auth.user_id());

CREATE OR REPLACE FUNCTION public.calculate_resolve_progress(p_resolve_id uuid)
RETURNS integer
LANGUAGE plpgsql
STABLE
SET search_path = public
AS $$
DECLARE
  v_mode text;
  v_start numeric;
  v_current numeric;
  v_target numeric;
  v_evidence_progress integer;
  v_result numeric;
BEGIN
  SELECT progress_mode, start_value, current_value, target_value
    INTO v_mode, v_start, v_current, v_target
  FROM public.resolves WHERE id = p_resolve_id;
  IF NOT FOUND THEN RETURN 0; END IF;

  IF v_mode = 'numeric' THEN
    IF v_start IS NULL OR v_target IS NULL OR v_target = v_start THEN RETURN 0; END IF;
    v_result := 100.0 * (COALESCE(v_current, v_start) - v_start) / (v_target - v_start);
    RETURN GREATEST(0, LEAST(100, ROUND(v_result)::integer));
  ELSIF v_mode = 'manual' THEN
    SELECT progress INTO v_evidence_progress
    FROM public.resolve_progress_evidence
    WHERE resolve_id = p_resolve_id
    ORDER BY created_at DESC, id DESC
    LIMIT 1;
    RETURN COALESCE(v_evidence_progress, 0);
  END IF;

  SELECT COALESCE(
    ROUND(100.0 * SUM(CASE WHEN completed THEN weight ELSE 0 END) / NULLIF(SUM(weight), 0))::integer,
    0
  ) INTO v_evidence_progress
  FROM public.milestones WHERE resolve_id = p_resolve_id;
  RETURN COALESCE(v_evidence_progress, 0);
END;
$$;

DROP TRIGGER IF EXISTS resolves_progress_is_derived ON public.resolves;
CREATE TRIGGER resolves_progress_is_derived
BEFORE INSERT OR UPDATE OF progress, progress_mode, start_value, current_value, target_value
ON public.resolves FOR EACH ROW
EXECUTE FUNCTION public.enforce_resolve_progress();

CREATE OR REPLACE FUNCTION public.sync_resolve_progress_from_evidence()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  affected_resolve_id uuid;
BEGIN
  affected_resolve_id := CASE WHEN TG_OP = 'DELETE' THEN OLD.resolve_id ELSE NEW.resolve_id END;
  UPDATE public.resolves
    SET progress = public.calculate_resolve_progress(affected_resolve_id), updated_at = now()
    WHERE id = affected_resolve_id;
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.activity_log(user_id, resolve_id, action_type, description, metadata)
    VALUES (NEW.user_id, NEW.resolve_id, 'progress_evidence_added', 'Supporting evidence added to goal progress',
      jsonb_build_object('progress', NEW.progress, 'evidence_note', NEW.evidence_note));
  END IF;
  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS resolve_progress_evidence_sync ON public.resolve_progress_evidence;
CREATE TRIGGER resolve_progress_evidence_sync
AFTER INSERT OR UPDATE OR DELETE ON public.resolve_progress_evidence
FOR EACH ROW EXECUTE FUNCTION public.sync_resolve_progress_from_evidence();
