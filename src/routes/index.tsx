import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { JOB_COLUMNS, expLabel, displaySalary, salaryLabel, EXPERIENCE_OPTIONS, SALARY_OPTIONS, type Job } from "@/lib/jobs";

import { Button } from "@/components/ui/button";
import { CityCombobox } from "@/components/city-combobox";
import { ArrowLeft, BriefcaseBusiness, ChevronDown, Mail, Plus, Search, X } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TOP6 פרסום משרות – ישירות מהמעסיקים" },
      { name: "description", content: "לוח דרושים שבו רק חברות מגייסות מפרסמות. 6 פרטים חשובים בכל משרה ושולחים קו״ח ישירות." },
      { property: "og:title", content: "TOP6 – משרות ישירות מהמעסיקים" },
      { property: "og:description", content: "רק חברות מגייסות, בלי חברות השמה. 6 פרטים – והחלטה." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const field = "w-full rounded-lg border border-input bg-card px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring";

function Index() {
  const { data: jobs = [], isLoading } = useQuery({
    queryKey: ["jobs"],
    queryFn: async () => {
      const { data, error } = await supabase.from("jobs").select(JOB_COLUMNS).order("refreshed_at", { ascending: false });
      if (error) throw error;
      return data as Job[];
    },
  });
  const [q, setQ] = useState(""); const [city, setCity] = useState(""); const [maxExp, setMaxExp] = useState("");
  const [showForm, setShowForm] = useState(false);
  const filtered = jobs.filter((j) =>
    (!q || `${j.title} ${j.company} ${j.education}`.includes(q)) &&
    (!city || j.city === city) &&
    (maxExp === "" || j.min_experience <= Number(maxExp)));

  return (
    <div className="min-h-screen">
      <header className="masthead relative isolate overflow-hidden border-b">
        <div aria-hidden="true" className="motion-art"><div className="shape shape-one" /><div className="shape shape-two" /><div className="shape shape-three" /><span className="art-six">6</span></div>
        <div className="relative mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-5">
          <span className="flex items-center gap-2 font-display text-xl"><BriefcaseBusiness className="text-primary" /> TOP6</span>
          <Button onClick={() => setShowForm(true)} className="h-11 font-bold"><Plus />פרסום משרה בחינם</Button>
        </div>
        <div className="relative mx-auto max-w-6xl px-5 pb-8 pt-5 md:pt-7">
          <p className="mb-3 text-sm font-bold text-primary">רק חברות מגייסות · פרסום בחינם</p>
          <h1 className="brand-title font-display"><span dir="ltr">TOP<span className="text-primary">6</span></span><span className="brand-subtitle">פרסום משרות</span></h1>
          <h2 className="mt-4 font-display text-2xl md:text-3xl">6 נתונים בסיסיים ולא יותר</h2>
          <p className="mt-2 text-base text-muted-foreground md:text-lg">שולחים קו"ח ישירות למעסיק בלי מתווכים באמצע.</p>
          <div className="mt-7 grid items-center gap-3 border-t border-border pt-5 md:grid-cols-[2fr_1fr_1fr]">
            <div className="relative"><Search className="absolute right-3 top-3 h-5 w-5 text-primary" /><input aria-label="חיפוש משרות" className={`${field} h-11 pr-10`} placeholder="חיפוש תפקיד, חברה או לימודים" value={q} onChange={(e) => setQ(e.target.value)} /></div>
            <CityCombobox value={city} onChange={setCity} all />
            <select aria-label="סינון לפי ניסיון" className={`${field} h-11`} value={maxExp} onChange={(e) => setMaxExp(e.target.value)}>
              <option value="">כל רמות הניסיון</option>
              <option value="0">ללא ניסיון</option><option value="1">עד שנה</option><option value="2">עד שנתיים</option>
              <option value="3">עד 3 שנים</option><option value="5">עד 5 שנים</option>
            </select>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8">
        <div className="mb-5 flex items-baseline justify-between">
          <h2 className="font-display text-2xl"><span className="text-primary">/</span> משרות פעילות</h2>
          <span className="text-sm text-muted-foreground">{filtered.length} משרות</span>
        </div>
        {isLoading ? <p className="text-muted-foreground">טוען…</p> : filtered.length === 0 ? (
          <p className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">לא נמצאו משרות מתאימות</p>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{filtered.map((j) => <JobCard key={j.id} job={j} />)}</div>
        )}
      </main>
      <footer className="border-t py-6 text-center text-xs text-muted-foreground">TOP6 · מודעה יורדת אוטומטית אחרי 3 חודשים ללא רענון</footer>
      {showForm && <PostForm onClose={() => setShowForm(false)} />}
    </div>
  );
}

function JobCard({ job }: { job: Job }) {
  const [open, setOpen] = useState(false);
  const rows: [string, string][] = [
    ["עיר", job.city], ["תפקיד", job.title], ["ניסיון מינימלי", expLabel(job.min_experience)],
    ["שכר מוצע", displaySalary(job.salary)], ["חברה", job.company], ["לימודים", job.education],
  ];
  return (
    <article className="job-card flex flex-col rounded-lg border bg-card p-5 shadow-card">
      <ol className="space-y-2.5">
        {rows.map(([k, v], i) => (
          <li key={k} className="flex items-start gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-bold text-secondary-foreground">{i + 1}</span>
            <div className="min-w-0"><div className="text-xs text-muted-foreground">{k}</div><div className={i === 1 ? "font-bold" : "font-medium"}>{v}</div></div>
          </li>
        ))}
      </ol>
      <Button asChild variant="secondary" className="mt-5 h-auto min-h-11 whitespace-normal bg-ink py-2.5 text-ink-foreground hover:bg-ink/90"><a href={`mailto:${job.email}?subject=${encodeURIComponent("קורות חיים – " + job.title)}`}
        className="flex flex-wrap justify-center break-all text-center">
        <Mail />
        שליחת קו״ח: <span dir="ltr">{job.email}</span>
      </a></Button>
      <Button variant="outline" aria-expanded={open} onClick={() => setOpen(!open)} className="mt-2 h-11 text-primary">
        {open ? "הסתרת פרטים" : "פרטים נוספים על המשרה"}<ChevronDown className={open ? "rotate-180" : ""} />
      </Button>
      {open && <p className="mt-3 whitespace-pre-line rounded-lg bg-muted p-3 text-sm">{job.description || "המפרסם לא הוסיף פרטים נוספים למשרה זו."}</p>}
    </article>
  );
}

function PostForm({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient();
  const [f, setF] = useState({ city: "", title: "", min_experience: "0", salary: "", company: "", education: "", email: "", description: "" });
  const [agree, setAgree] = useState(false); const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  const [done, setDone] = useState<{ id: string; token: string } | null>(null);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    if (!f.city) return setErr("יש לבחור עיר או יישוב מהרשימה.");
    setBusy(true);
    const { data, error } = await supabase.rpc("create_job_v2", {
      p_city: f.city, p_title: f.title, p_min_experience: Number(f.min_experience) || 0,
      p_salary: salaryLabel(Number(f.salary)), p_company: f.company, p_education: f.education, p_email: f.email, p_description: f.description,
    });
    setBusy(false);
    if (error || !data?.[0]) return setErr("לא הצלחנו לפרסם. בדקו שכל השדות מלאים והאימייל תקין.");
    setDone({ id: data[0].id, token: data[0].manage_token });
    qc.invalidateQueries({ queryKey: ["jobs"] });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="פרסום משרה" className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg bg-card p-6" onClick={(e) => e.stopPropagation()}>
        {done ? (
          <div className="space-y-4">
            <h3 className="font-display text-2xl">המשרה פורסמה!</h3>
            <p className="text-sm">שמרו את הקישור הזה – דרכו מרעננים את המודעה (אחרת תרד אחרי 3 חודשים) או מוחקים אותה:</p>
            <Link to="/manage/$id" params={{ id: done.id }} search={{ token: done.token }} className="block break-all rounded-lg bg-muted p-3 text-sm font-medium text-primary underline" dir="ltr">
              {typeof window !== "undefined" ? `${window.location.origin}/manage/${done.id}?token=${done.token}` : ""}
            </Link>
            <Button onClick={onClose} className="w-full">סגירה</Button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <div className="flex items-center justify-between"><h3 className="font-display text-2xl">פרסום משרה</h3><Button type="button" variant="ghost" size="icon" aria-label="סגירה" onClick={onClose}><X /></Button></div>
            <label className="block text-xs text-muted-foreground">1. עיר המשרה</label><CityCombobox value={f.city} onChange={(city) => setF({ ...f, city })} />
            <input required className={field} placeholder="2. תפקיד" value={f.title} onChange={set("title")} />
            <label className="block text-xs text-muted-foreground">3. שנות ניסיון מינימליות
              <select aria-label="שנות ניסיון מינימליות" required className={field} value={f.min_experience} onChange={set("min_experience")}>{EXPERIENCE_OPTIONS.map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
            <label className="block text-xs text-muted-foreground">4. שכר מוצע<select aria-label="שכר מוצע" required className={field} value={f.salary} onChange={set("salary")}><option value="" disabled>בחירת שכר</option>{SALARY_OPTIONS.map((n) => <option key={n} value={n}>{salaryLabel(n)}</option>)}</select></label>
            <input required className={field} placeholder="5. שם החברה" value={f.company} onChange={set("company")} />
            <input required className={field} placeholder="6. לימודים נדרשים" value={f.education} onChange={set("education")} />
            <input required type="email" dir="ltr" className={field} placeholder="אימייל לקבלת קו״ח" value={f.email} onChange={set("email")} />
            <textarea rows={4} className={field} placeholder="פרטים נוספים על המשרה (לא חובה)" value={f.description} onChange={set("description")} />
            <label className="flex items-start gap-2 text-sm"><input type="checkbox" required checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1" />
              אני מאשר/ת שאני מפרסם/ת מטעם החברה המגייסת עצמה, ולא כחברת השמה או מתווך.</label>
            {err && <p className="text-sm text-destructive">{err}</p>}
            <div className="flex gap-2 pt-2">
              <Button type="submit" disabled={busy} className="h-11 flex-1 font-bold">{busy ? "מפרסם…" : "פרסום"}<ArrowLeft /></Button>
              <Button type="button" variant="outline" onClick={onClose} className="h-11">ביטול</Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
