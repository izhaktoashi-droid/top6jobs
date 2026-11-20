ALTER TABLE public.site_stats ADD COLUMN cv_contact_clicks bigint NOT NULL DEFAULT 0;
CREATE OR REPLACE FUNCTION public.increment_cv_contact_click(p_job_id uuid)
RETURNS bigint
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE v bigint;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.jobs WHERE id = p_job_id AND refreshed_at > now() - interval '3 months') THEN
    RAISE EXCEPTION 'Active job not found';
  END IF;
  UPDATE public.site_stats SET cv_contact_clicks = cv_contact_clicks + 1 WHERE id = 1 RETURNING cv_contact_clicks INTO v;
  RETURN v;
END;
$$;
REVOKE ALL ON FUNCTION public.increment_cv_contact_click(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.increment_cv_contact_click(uuid) TO anon, authenticated;