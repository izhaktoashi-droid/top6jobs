ALTER TABLE public.jobs ADD COLUMN poster_phone text;
CREATE OR REPLACE FUNCTION public.create_job_v4(p_city text,p_title text,p_min_experience int,p_salary text,p_company text,p_education text,p_email text,p_description text,p_is_hybrid boolean,p_is_remote boolean,p_phone text)
RETURNS TABLE(id uuid,manage_token uuid) LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
IF coalesce(length(trim(p_city)),0)=0 OR coalesce(length(trim(p_title)),0)=0 OR coalesce(length(trim(p_company)),0)=0 OR coalesce(p_email,'') !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' OR coalesce(p_phone,'') !~ '^9725[0-9]{8}$' THEN RAISE EXCEPTION 'invalid input'; END IF;
RETURN QUERY INSERT INTO public.jobs(city,title,min_experience,salary,company,education,email,description,is_hybrid,is_remote,poster_phone) VALUES(left(p_city,80),left(p_title,120),greatest(0,least(p_min_experience,50)),left(p_salary,80),left(p_company,120),left(p_education,120),left(p_email,200),nullif(left(trim(coalesce(p_description,'')),3000),''),coalesce(p_is_hybrid,false),coalesce(p_is_remote,false),p_phone) RETURNING jobs.id,jobs.manage_token;
END $$;
GRANT EXECUTE ON FUNCTION public.create_job_v4(text,text,int,text,text,text,text,text,boolean,boolean,text) TO anon,authenticated;
CREATE OR REPLACE FUNCTION public.update_job(p_id uuid,p_token uuid,p_city text,p_title text,p_min_experience int,p_salary text,p_company text,p_education text,p_email text,p_description text,p_is_hybrid boolean,p_is_remote boolean)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
IF coalesce(length(trim(p_city)),0)=0 OR coalesce(length(trim(p_title)),0)=0 OR coalesce(length(trim(p_company)),0)=0 OR coalesce(p_email,'') !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN RAISE EXCEPTION 'invalid input'; END IF;
UPDATE public.jobs SET city=left(p_city,80),title=left(p_title,120),min_experience=greatest(0,least(p_min_experience,50)),salary=left(p_salary,80),company=left(p_company,120),education=left(p_education,120),email=left(p_email,200),description=nullif(left(trim(coalesce(p_description,'')),3000),''),is_hybrid=coalesce(p_is_hybrid,false),is_remote=coalesce(p_is_remote,false)
WHERE jobs.id=p_id AND jobs.manage_token=p_token AND jobs.refreshed_at > now()-interval '3 months';
RETURN FOUND;
END $$;
GRANT EXECUTE ON FUNCTION public.update_job(uuid,uuid,text,text,int,text,text,text,text,text,boolean,boolean) TO anon,authenticated;