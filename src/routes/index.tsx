import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { fillJobWithAI } from "@/lib/job-ai.functions";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { JOB_COLUMNS, expLabel, displaySalary, salaryLabel, EXPERIENCE_OPTIONS, SALARY_OPTIONS, SALARY_RANGES, matchesSalaryRange, normalizeIsraeliMobile, type Job } from "@/lib/jobs";
import { matchesLocation } from "@/lib/israel-regions";

import { Button } from "@/components/ui/button";
import { CityCombobox } from "@/components/city-combobox";
import { JobContact } from "@/components/job-contact";
import { BackgroundArt } from "@/components/background-art";
import { AccountLink } from "@/components/account-session";
import { WHATSAPP_CONTACT_URL } from "@/lib/contact";
import { ArrowLeft, BriefcaseBusiness, ChevronDown, Mail, Plus, Search, X, Sparkles, Check, House, Laptop } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TOP6 פרסום משרות – ישירות מהמעסיקים" },
      { name: "description", content: "פרסום מודעות עבודה לכולם ובחינם. 6 קריטריונים, הגשה קלה ומהירה וקשר ישיר עם המשרה." },
      { property: "og:title", content: "TOP6 – משרות ישירות מהמעסיקים" },
      { property: "og:description", content: "6 קריטריונים מספיקים בשביל להגיש למשרה. מפרסמים בחינם ומגישים בקלות." },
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
  const [q, setQ] = useState(""); const [city, setCity] = useState(""); const [salaryRange, setSalaryRange] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [startAI, setStartAI] = useState(false);
  const qc = useQueryClient();
  const { data: contactClicks = 0 } = useQuery({
    queryKey: ["cv-contact-clicks"],
    queryFn: async () => {
      const { data, error } = await supabase.from("site_stats").select("cv_contact_clicks").eq("id", 1).single();
      if (error) throw error;
      return data.cv_contact_clicks;
    },
  });
  const { data: visits = 0 } = useQuery({
    queryKey: ["site-stats"],
    queryFn: async () => {
      const { data, error } = await supabase.from("site_stats").select("site_visits").eq("id", 1).single();
      if (error) throw error;
      return data.site_visits;
    },
  });
  useEffect(() => {
    if (sessionStorage.getItem("top6_visit_counted")) return;
    sessionStorage.setItem("top6_visit_counted", "1");
    supabase.rpc("increment_site_visit").then(({ data }) => {
      if (typeof data === "number") qc.setQueryData(["site-stats"], data);
    });
  }, [qc]);
  const filtered = jobs.filter((j) =>
    (!q || `${j.title} ${j.company} ${j.education}`.includes(q)) &&
    matchesLocation(j.city, city) &&
    matchesSalaryRange(j.salary, salaryRange));

  return (
    <div className="site-canvas relative isolate min-h-screen">
      <BackgroundArt />
      <header className="masthead relative isolate overflow-hidden border-b">
        <div className="relative mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-5">
          <span className="flex items-center gap-2 font-display text-xl"><BriefcaseBusiness className="text-primary" /> TOP6</span>
          <div className="flex flex-wrap items-center gap-2">
          <AccountLink />
          <Button asChild variant="outline" className="h-11 border-primary/30 bg-card/70 font-bold text-primary">
            <a href={WHATSAPP_CONTACT_URL} target="_blank" rel="noopener noreferrer" aria-label="צור קשר בוואטסאפ">
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.52 3.48A11.9 11.9 0 0 0 12.05 0C5.47 0 .12 5.35.12 11.93c0 2.1.55 4.15 1.6 5.95L0 24l6.28-1.65a11.96 11.96 0 0 0 5.77 1.47h.01C18.64 23.82 24 18.47 24 11.89c0-3.18-1.24-6.17-3.48-8.41ZM12.05 21.8a9.88 9.88 0 0 1-5.04-1.38l-.36-.21-3.73.98 1-3.64-.24-.37a9.9 9.9 0 0 1-1.51-5.25c0-5.47 4.44-9.91 9.91-9.91a9.84 9.84 0 0 1 7.01 2.9 9.85 9.85 0 0 1 2.9 7c0 5.46-4.44 9.88-9.94 9.88Zm5.44-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.76-1.66-2.06-.18-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.01-1.04 2.47s1.07 2.87 1.22 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.5 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.18-1.42-.08-.12-.27-.2-.57-.34Z" /></svg>
              צור קשר
            </a>
          </Button>
          <Button variant="secondary" onClick={() => { setStartAI(true); setShowForm(true); }} className="h-11 font-bold"><Sparkles />פרסום עם AI</Button>
          <Button onClick={() => { setStartAI(false); setShowForm(true); }} className="h-11 font-bold"><Plus />פרסום משרה בחינם</Button>
          </div>
        </div>
        <div className="relative mx-auto max-w-6xl px-5 pb-8 pt-5 md:pt-7">
          <p className="mb-3 text-sm font-bold text-primary">פרסום מודעות עבודה לכולם ובחינם</p>
          <h1 className="brand-title font-display"><span dir="ltr">TOP<span className="text-primary">6</span></span><span className="brand-subtitle">פרסום משרות</span></h1>
          <h2 className="mt-4 max-w-3xl font-display text-2xl leading-snug md:text-3xl">6 קריטריונים מספיקים בשביל להגיש למשרה</h2>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">מגישים במהירות ובקלות, בלי להתעייף ממודעות ארוכות ומתישות.<br className="hidden md:block" /> מגיעים ישירות למשרה — בלי להיות תלויים באתרי דרושים.</p>
          <div className="mt-7 grid items-center gap-3 border-t border-border pt-5 md:grid-cols-[2fr_1fr_1fr]">
            <div className="relative"><Search className="absolute right-3 top-3 h-5 w-5 text-primary" /><input aria-label="חיפוש משרות" className={`${field} h-11 pr-10`} placeholder="חיפוש תפקיד, חברה או לימודים" value={q} onChange={(e) => setQ(e.target.value)} /></div>
            <CityCombobox value={city} onChange={setCity} all />
            <select aria-label="סינון לפי טווח שכר" className={`${field} h-11`} value={salaryRange} onChange={(e) => setSalaryRange(e.target.value)}>
              <option value="">כל טווחי השכר</option>
              {SALARY_RANGES.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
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
      <footer className="border-t py-6 text-center text-xs text-muted-foreground">
        <p>TOP6 · מודעה יורדת אוטומטית אחרי 3 חודשים ללא רענון</p>
        <p className="mt-2 flex flex-wrap items-center justify-center gap-3 px-5 text-sm font-medium text-foreground">
          <span><span className="font-bold text-primary">{jobs.length}</span> משרות באתר</span>
          <span aria-hidden="true">·</span>
          <span><span className="font-bold text-primary">{visits.toLocaleString("he-IL")}</span> כניסות לאתר מאז ההקמה</span>
          <span aria-hidden="true">·</span>
          <span><span className="font-bold text-primary">{contactClicks.toLocaleString("he-IL")}</span> לחיצות על שליחת קו״ח</span>
        </p>
      </footer>
      {showForm && <PostForm startAI={startAI} onClose={() => setShowForm(false)} />}
    </div>
  );
}

function JobCard({ job }: { job: Job }) {
  const [open, setOpen] = useState(false);
  const rows: [string, string][] = [
    ["עיר", job.city], ["תפקיד", job.title], ["ניסיון מינימלי", expLabel(job.min_experience)],
    ["יעד שכר חודשי", displaySalary(job.salary)], ["חברה", job.company], ["לימודים", job.education],
  ];
  return (
    <article className="job-card flex flex-col rounded-lg border bg-card p-5 shadow-card">
      {(job.is_hybrid || job.is_remote) && <div className="mb-4 flex flex-wrap gap-2">{job.is_hybrid && <span className="flex items-center gap-1 rounded-md bg-secondary px-2 py-1 text-xs font-bold text-primary"><Check className="size-3" />עבודה היברידית</span>}{job.is_remote && <span className="flex items-center gap-1 rounded-md bg-accent px-2 py-1 text-xs font-bold text-accent-foreground"><Check className="size-3" />עבודה מהבית</span>}</div>}
      <ol className="space-y-2.5">
        {rows.map(([k, v], i) => (
          <li key={k} className="flex items-start gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-bold text-secondary-foreground">{i + 1}</span>
            <div className="min-w-0"><div className="text-xs text-muted-foreground">{k}</div><div className={i === 1 ? "font-bold" : "font-medium"}>{v}</div></div>
          </li>
        ))}
      </ol>
      <JobContact job={job} />
      <Button variant="outline" aria-expanded={open} onClick={() => setOpen(!open)} className="mt-2 h-11 text-primary">
        {open ? "הסתרת פרטים" : "פרטים נוספים על המשרה"}<ChevronDown className={open ? "rotate-180" : ""} />
      </Button>
      {open && <p className="mt-3 whitespace-pre-line rounded-lg bg-muted p-3 text-sm">{job.description || "המפרסם לא הוסיף פרטים נוספים למשרה זו."}</p>}
    </article>
  );
}

function PostForm({ onClose, startAI }: { onClose: () => void; startAI: boolean }) {
  const fillAI = useServerFn(fillJobWithAI);
  const [aiOpen, setAiOpen] = useState(startAI);
  const [aiText, setAiText] = useState("");
  const [aiBusy, setAiBusy] = useState(false);
  const [aiNotice, setAiNotice] = useState("");
  const qc = useQueryClient();
  const [f, setF] = useState({ city: "", title: "", min_experience: "0", salary: "", company: "", education: "", email: "", description: "", is_hybrid: false, is_remote: false, phone: "" });
  const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  const [done, setDone] = useState<{ id: string; token: string } | null>(null);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  async function generateDraft() {
    setAiBusy(true); setErr(""); setAiNotice("");
    try {
      const result = await fillAI({ data: { text: aiText } });
      if (!result.draft) { setErr(result.error || "לא התקבלו פרטי משרה."); return; }
      setF({ ...result.draft, phone: f.phone }); setAiOpen(false);
      setAiNotice("הפרטים מוכנים לבדיקה. יש להשלים שדות חסרים ולאשר את הפרסום.");
    } catch { setErr("מילוי AI לא הושלם. אפשר לנסות שוב או להמשיך ידנית."); }
    finally { setAiBusy(false); }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    if (!f.city) return setErr("יש לבחור עיר או יישוב מהרשימה.");
    const phone = normalizeIsraeliMobile(f.phone);
    if (!phone) return setErr("יש להזין מספר נייד ישראלי תקין עם וואטסאפ.");
    setBusy(true);
    const { data, error } = await supabase.rpc("create_job_v4", {
      p_city: f.city, p_title: f.title, p_min_experience: Number(f.min_experience) || 0,
      p_salary: salaryLabel(Number(f.salary)), p_company: f.company, p_education: f.education, p_email: f.email, p_description: f.description, p_is_hybrid: f.is_hybrid, p_is_remote: f.is_remote, p_phone: phone,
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
            <p className="text-sm">שמרו את הקישור הזה – דרכו עורכים, מרעננים (אחרת המודעה תרד אחרי 3 חודשים) או מוחקים את המודעה:</p>
            <Link to="/manage/$id" params={{ id: done.id }} search={{ token: done.token }} className="block break-all rounded-lg bg-muted p-3 text-sm font-medium text-primary underline" dir="ltr">
              {typeof window !== "undefined" ? `${window.location.origin}/manage/${done.id}?token=${done.token}` : ""}
            </Link>
            <Button onClick={onClose} className="w-full">סגירה</Button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <div className="flex items-center justify-between"><h3 className="font-display text-2xl">פרסום משרה</h3><Button type="button" variant="ghost" size="icon" aria-label="סגירה" onClick={onClose}><X /></Button></div>
            <Button type="button" variant="secondary" className="h-11 w-full justify-between" onClick={() => setAiOpen(!aiOpen)}><span className="flex items-center gap-2"><Sparkles />מילוי מודעה עם AI</span><ChevronDown /></Button>
            {aiOpen && <div className="space-y-3 border-y py-4"><textarea aria-label="מידע למילוי AI" rows={5} maxLength={12000} className={field} placeholder="הדביקו כאן את פרטי המשרה…" value={aiText} onChange={(e) => setAiText(e.target.value)} /><Button type="button" disabled={aiBusy || aiText.trim().length < 10} onClick={generateDraft} className="w-full"><Sparkles />{aiBusy ? "מסדר את פרטי המשרה…" : "מילוי אוטומטי"}</Button></div>}
            {aiNotice && <p role="status" className="text-sm text-primary">{aiNotice}</p>}
            <label className="block text-xs text-muted-foreground">1. עיר המשרה</label><CityCombobox value={f.city} onChange={(city) => setF({ ...f, city })} />
            <input required className={field} placeholder="2. תפקיד" value={f.title} onChange={set("title")} />
            <label className="block text-xs text-muted-foreground">3. שנות ניסיון מינימליות
              <select aria-label="שנות ניסיון מינימליות" required className={field} value={f.min_experience} onChange={set("min_experience")}><option value="" disabled>בחירת ניסיון</option>{EXPERIENCE_OPTIONS.map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
            <label className="block text-xs text-muted-foreground">4. יעד שכר חודשי<select aria-label="יעד שכר חודשי" required className={field} value={f.salary} onChange={set("salary")}><option value="" disabled>בחירת שכר</option>{SALARY_OPTIONS.map((n) => <option key={n} value={n}>{salaryLabel(n)}</option>)}</select></label>
            <input required className={field} placeholder="5. שם החברה" value={f.company} onChange={set("company")} />
            <input required className={field} placeholder="6. לימודים נדרשים" value={f.education} onChange={set("education")} />
            <input required type="email" dir="ltr" className={field} placeholder="אימייל לקבלת קו״ח" value={f.email} onChange={set("email")} />
            <input required type="tel" dir="ltr" inputMode="tel" aria-label="נייד עם וואטסאפ" className={field} placeholder="נייד עם וואטסאפ (לא מוצג באתר)" value={f.phone} onChange={set("phone")} />
            <textarea rows={4} className={field} placeholder="פרטים נוספים על המשרה (לא חובה)" value={f.description} onChange={set("description")} />
            <div className="flex flex-wrap gap-3 border-t pt-3">
              <label className="flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm"><input type="checkbox" aria-label="עבודה היברידית" checked={f.is_hybrid} onChange={(e) => setF({ ...f, is_hybrid: e.target.checked })} /><Laptop className="size-4 text-primary" />עבודה היברידית</label>
              <label className="flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm"><input type="checkbox" aria-label="עבודה מהבית" checked={f.is_remote} onChange={(e) => setF({ ...f, is_remote: e.target.checked })} /><House className="size-4 text-primary" />עבודה מהבית</label>
            </div>
            {err && <p className="text-sm text-destructive">{err}</p>}
            <div className="flex gap-2 pt-2">
              <Button type="submit" disabled={busy || aiBusy} className="h-11 flex-1 font-bold">{busy ? "מפרסם…" : "פרסום"}<ArrowLeft /></Button>
              <Button type="button" variant="outline" onClick={onClose} className="h-11">ביטול</Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
