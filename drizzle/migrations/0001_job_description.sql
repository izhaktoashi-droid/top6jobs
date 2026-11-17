ALTER TABLE public.jobs ADD COLUMN description text;
CREATE OR REPLACE FUNCTION public.create_job_v2(p_city text, p_title text, p_min_experience int, p_salary text, p_company text, p_education text, p_email text, p_description text)
RETURNS TABLE(id uuid, manage_token uuid) LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF length(trim(p_city))=0 OR length(trim(p_title))=0 OR length(trim(p_company))=0 OR p_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN
    RAISE EXCEPTION 'invalid input';
  END IF;
  RETURN QUERY INSERT INTO public.jobs(city,title,min_experience,salary,company,education,email,description)
    VALUES (left(p_city,80),left(p_title,120),greatest(0,least(p_min_experience,50)),left(p_salary,80),left(p_company,120),left(p_education,120),left(p_email,200),nullif(left(trim(coalesce(p_description,'')),3000),''))
    RETURNING jobs.id, jobs.manage_token;
END $$;
GRANT EXECUTE ON FUNCTION public.create_job_v2(text,text,int,text,text,text,text,text) TO anon, authenticated;