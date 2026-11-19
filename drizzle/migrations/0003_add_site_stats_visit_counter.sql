CREATE TABLE public.site_stats (
  id smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  site_visits bigint NOT NULL DEFAULT 0
);

INSERT INTO public.site_stats (id, site_visits) VALUES (1, 0);

GRANT SELECT ON public.site_stats TO anon;
GRANT SELECT ON public.site_stats TO authenticated;
GRANT ALL ON public.site_stats TO service_role;

ALTER TABLE public.site_stats ENABLE ROW LEVEL SECURITY;

CREATE POLICY "site stats are public" ON public.site_stats
  FOR SELECT TO anon, authenticated USING (true);

CREATE OR REPLACE FUNCTION public.increment_site_visit()
RETURNS bigint
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE v bigint;
BEGIN
  UPDATE public.site_stats SET site_visits = site_visits + 1 WHERE id = 1 RETURNING site_visits INTO v;
  RETURN v;
END;
$$;

GRANT EXECUTE ON FUNCTION public.increment_site_visit() TO anon, authenticated;