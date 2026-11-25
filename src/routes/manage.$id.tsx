import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { JOB_COLUMNS, daysLeft, salaryValue, salaryLabel, EXPERIENCE_OPTIONS, SALARY_OPTIONS, type Job } from "@/lib/jobs";
import { CityCombobox } from "@/components/city-combobox";

export const Route = createFileRoute("/manage/$id")({
  validateSearch: (s: Record<string, unknown>) => ({ token: typeof s["token"] === "string" ? s["token"] : "" }),
  head: () => ({
    meta: [
      { title: "ניהול משרה – TOP6 פרסום משרות" },
      { name: "description", content: "עריכה, רענון או מחיקה של מודעת דרושים ב-TOP6." },
      { property: "og:title", content: "ניהול משרה – TOP6 פרסום משרות" },
      { property: "og:description", content: "עריכה, רענון או מחיקה של מודעת דרושים." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Manage,
});

function Manage() {
  const { id } = Route.useParams(); const { token } = Route.useSearch();
  const [msg, setMsg] = useState(""); const [deleted, setDeleted] = useState(false);
  const { data: job, refetch } = useQuery({
    queryKey: ["job", id],
    queryFn: async () => (await supabase.from("jobs").select(JOB_COLUMNS).eq("id", id).maybeSingle()).data as Job | null,
  });

  const [edit, setEdit] = useState<null | { city: string; title: string; min_experience: string; salary: string; company: string; education: string; email: string; description: string; is_hybrid: boolean; is_remote: boolean }>(null);
  function startEdit(j: Job) {
    const sv = salaryValue(j.salary);
    setEdit({ city: j.city, title: j.title, min_experience: String(j.min_experience), salary: SALARY_OPTIONS.includes(sv) ? String(sv) : "", company: j.company, education: j.education, email: j.email, description: j.description ?? "", is_hybrid: j.is_hybrid, is_remote: j.is_remote });
  }
  async function save(e: React.FormEvent) {
    e.preventDefault(); if (!edit) return;
    const { data, error } = await supabase.rpc("update_job", { p_id: id, p_token: token, p_city: edit.city, p_title: edit.title, p_min_experience: Number(edit.min_experience) || 0, p_salary: salaryLabel(Number(edit.salary)), p_company: edit.company, p_education: edit.education, p_email: edit.email, p_description: edit.description, p_is_hybrid: edit.is_hybrid, p_is_remote: edit.is_remote });
    if (error || !data) return setMsg("השמירה נכשלה. בדקו שהשדות מלאים, שהאימייל תקין ושהקישור נכון.");
    setEdit(null); setMsg("השינויים נשמרו."); refetch();
  }
  async function refresh() {
    const { error } = await supabase.rpc("refresh_job", { p_id: id, p_token: token });
    setMsg(error ? "הקישור אינו תקין או שהמודעה כבר ירדה." : "המודעה רועננה – פעילה ל-3 חודשים נוספים.");
    refetch();
  }
  async function remove() {
    if (!confirm("למחוק את המודעה?")) return;
    const { data } = await supabase.rpc("delete_job", { p_id: id, p_token: token });
    if (data) setDeleted(true); else setMsg("הקישור אינו תקין.");
  }

  return (
    <div className="mx-auto max-w-lg px-5 py-16">
      <Link to="/" className="font-display text-2xl">TOP<span className="text-primary">6</span></Link>
      <div className="mt-8 rounded-2xl bg-card p-6 shadow-card">
        {deleted ? <p>המודעה נמחקה.</p> : !job ? <p className="text-muted-foreground">המודעה לא נמצאה או שכבר ירדה (עברו 3 חודשים ללא רענון).</p> : (
          <>
            <h1 className="font-display text-2xl">{job.title}</h1>
            <p className="text-muted-foreground">{job.company} · {job.city}</p>
            <p className="mt-4 text-sm">המודעה תרד אוטומטית בעוד <b>{daysLeft(job.refreshed_at)}</b> ימים.</p>
{edit ? (
              <form onSubmit={save} className="mt-5 space-y-3">
                <label className="block text-xs text-muted-foreground">1. עיר המשרה</label><CityCombobox value={edit.city} onChange={(city) => setEdit({ ...edit, city })} />
                <input required aria-label="תפקיד" className="w-full rounded-lg border border-input bg-card px-3 py-2.5 text-sm" placeholder="2. תפקיד" value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} />
                <label className="block text-xs text-muted-foreground">3. שנות ניסיון מינימליות<select className="w-full rounded-lg border border-input bg-card px-3 py-2.5 text-sm" value={edit.min_experience} onChange={(e) => setEdit({ ...edit, min_experience: e.target.value })}>{EXPERIENCE_OPTIONS.map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
                <label className="block text-xs text-muted-foreground">4. יעד שכר חודשי<select required className="w-full rounded-lg border border-input bg-card px-3 py-2.5 text-sm" value={edit.salary} onChange={(e) => setEdit({ ...edit, salary: e.target.value })}><option value="" disabled>בחירת שכר</option>{SALARY_OPTIONS.map((n) => <option key={n} value={n}>{salaryLabel(n)}</option>)}</select></label>
                <input required aria-label="שם החברה" className="w-full rounded-lg border border-input bg-card px-3 py-2.5 text-sm" placeholder="5. שם החברה" value={edit.company} onChange={(e) => setEdit({ ...edit, company: e.target.value })} />
                <input required aria-label="לימודים" className="w-full rounded-lg border border-input bg-card px-3 py-2.5 text-sm" placeholder="6. לימודים נדרשים" value={edit.education} onChange={(e) => setEdit({ ...edit, education: e.target.value })} />
                <input required type="email" dir="ltr" aria-label="אימייל" className="w-full rounded-lg border border-input bg-card px-3 py-2.5 text-sm" value={edit.email} onChange={(e) => setEdit({ ...edit, email: e.target.value })} />
                <textarea rows={4} aria-label="פרטים נוספים" className="w-full rounded-lg border border-input bg-card px-3 py-2.5 text-sm" placeholder="פרטים נוספים (לא חובה)" value={edit.description} onChange={(e) => setEdit({ ...edit, description: e.target.value })} />
                <div className="flex gap-3 text-sm"><label className="flex items-center gap-2"><input type="checkbox" checked={edit.is_hybrid} onChange={(e) => setEdit({ ...edit, is_hybrid: e.target.checked })} />עבודה היברידית</label><label className="flex items-center gap-2"><input type="checkbox" checked={edit.is_remote} onChange={(e) => setEdit({ ...edit, is_remote: e.target.checked })} />עבודה מהבית</label></div>
                <div className="flex gap-2"><button type="submit" className="flex-1 rounded-lg bg-primary py-2.5 font-bold text-primary-foreground">שמירת שינויים</button><button type="button" onClick={() => setEdit(null)} className="rounded-lg border px-4">ביטול</button></div>
              </form>
            ) : (
            <div className="mt-5 flex gap-2">
              <button onClick={() => startEdit(job)} className="flex-1 rounded-lg border border-primary py-2.5 font-bold text-primary">עריכה</button>
              <button onClick={refresh} className="flex-1 rounded-lg bg-primary py-2.5 font-bold text-primary-foreground">רענון המודעה</button>
              <button onClick={remove} className="rounded-lg border px-4 text-destructive">מחיקה</button>
            </div>
            )}
          </>
        )}
        {msg && <p className="mt-4 text-sm">{msg}</p>}
      </div>
    </div>
  );
}
