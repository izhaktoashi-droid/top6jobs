ALTER TABLE public.jobs ADD COLUMN is_hybrid boolean NOT NULL DEFAULT false, ADD COLUMN is_remote boolean NOT NULL DEFAULT false;
GRANT SELECT (description,is_hybrid,is_remote) ON public.jobs TO anon, authenticated;
CREATE OR REPLACE FUNCTION public.create_job_v3(p_city text,p_title text,p_min_experience int,p_salary text,p_company text,p_education text,p_email text,p_description text,p_is_hybrid boolean,p_is_remote boolean)
RETURNS TABLE(id uuid,manage_token uuid) LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
IF coalesce(length(trim(p_city)),0)=0 OR coalesce(length(trim(p_title)),0)=0 OR coalesce(length(trim(p_company)),0)=0 OR coalesce(p_email,'') !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN RAISE EXCEPTION 'invalid input'; END IF;
RETURN QUERY INSERT INTO public.jobs(city,title,min_experience,salary,company,education,email,description,is_hybrid,is_remote) VALUES(left(p_city,80),left(p_title,120),greatest(0,least(p_min_experience,50)),left(p_salary,80),left(p_company,120),left(p_education,120),left(p_email,200),nullif(left(trim(coalesce(p_description,'')),3000),''),coalesce(p_is_hybrid,false),coalesce(p_is_remote,false)) RETURNING jobs.id,jobs.manage_token;
END $$;
GRANT EXECUTE ON FUNCTION public.create_job_v3(text,text,int,text,text,text,text,text,boolean,boolean) TO anon,authenticated;