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
AS $$
BEGIN
  NEW.progress := public.calculate_resolve_progress(NEW.id);
  RETURN NEW;
END;
$$;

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
