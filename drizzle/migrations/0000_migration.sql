CREATE TABLE public.jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  city text NOT NULL,
  title text NOT NULL,
  min_experience int NOT NULL DEFAULT 0,
  salary text NOT NULL,
  company text NOT NULL,
  education text NOT NULL,
  email text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  refreshed_at timestamptz NOT NULL DEFAULT now(),
  manage_token uuid NOT NULL DEFAULT gen_random_uuid()
);
GRANT SELECT (id, city, title, min_experience, salary, company, education, email, created_at, refreshed_at) ON public.jobs TO anon, authenticated;
GRANT ALL ON public.jobs TO service_role;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "active jobs public" ON public.jobs FOR SELECT TO anon, authenticated
  USING (refreshed_at > now() - interval '3 months');

CREATE OR REPLACE FUNCTION public.create_job(p_city text, p_title text, p_min_experience int, p_salary text, p_company text, p_education text, p_email text)
RETURNS TABLE(id uuid, manage_token uuid) LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF length(trim(p_city))=0 OR length(trim(p_title))=0 OR length(trim(p_company))=0 OR p_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN
    RAISE EXCEPTION 'invalid input';
  END IF;
  RETURN QUERY INSERT INTO public.jobs(city,title,min_experience,salary,company,education,email)
    VALUES (left(p_city,80),left(p_title,120),greatest(0,least(p_min_experience,50)),left(p_salary,80),left(p_company,120),left(p_education,120),left(p_email,200))
    RETURNING jobs.id, jobs.manage_token;
END $$;

CREATE OR REPLACE FUNCTION public.refresh_job(p_id uuid, p_token uuid)
RETURNS timestamptz LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r timestamptz;
BEGIN
  UPDATE public.jobs SET refreshed_at = now() WHERE id = p_id AND manage_token = p_token RETURNING refreshed_at INTO r;
  IF r IS NULL THEN RAISE EXCEPTION 'not found'; END IF;
  RETURN r;
END $$;

CREATE OR REPLACE FUNCTION public.delete_job(p_id uuid, p_token uuid)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  DELETE FROM public.jobs WHERE id = p_id AND manage_token = p_token;
  RETURN FOUND;
END $$;

GRANT EXECUTE ON FUNCTION public.create_job(text,text,int,text,text,text,text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.refresh_job(uuid,uuid) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.delete_job(uuid,uuid) TO anon, authenticated;

INSERT INTO public.jobs(city,title,min_experience,salary,company,education,email) VALUES
('תל אביב','מפתח/ת Full Stack',3,'28,000–34,000 ₪','נובה טכנולוגיות','תואר במדעי המחשב','jobs@nova.co.il'),
('חיפה','מהנדס/ת מכונות',2,'22,000 ₪','אלקטרו-מכ','הנדסאי/מהנדס מכונות','hr@electromech.co.il'),
('ירושלים','מנהל/ת חשבונות',1,'12,000 ₪','גלבוע סחר','קורס הנהלת חשבונות סוג 3','cv@gilboa.co.il'),
('באר שבע','אחראי/ת משמרת',0,'45 ₪ לשעה','לוגיסטיקה דרום','12 שנות לימוד','jobs@logisouth.co.il'),
('פתח תקווה','מנהל/ת מוצר',4,'30,000 ₪','פינטק פלוס','תואר ראשון','talent@fintechplus.co.il'),
('רמת גן','מעצב/ת UX/UI',2,'18,000–22,000 ₪','סטודיו קווים','לימודי עיצוב','hello@kavim.co.il');