import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { JOB_COLUMNS, expLabel, type Job } from "@/lib/jobs";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TOP6 פרסום משרות – ישירות מהמעסיקים" },
      { name: "description", content: "לוח דרושים שבו רק חברות מגייסות מפרסמות. 6 פרטים חשובים בכל משרה ושולחים קו״ח ישירות." },
      { property: "og:title", content: "TOP 6 – משרות ישירות מהמעסיקים" },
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
  const cities = useMemo(() => [...new Set(jobs.map((j) => j.city))].sort(), [jobs]);
  const filtered = jobs.filter((j) =>
    (!q || `${j.title} ${j.company} ${j.education}`.includes(q)) &&
    (!city || j.city === city) &&
    (maxExp === "" || j.min_experience <= Number(maxExp)));

  return (
    <div className="min-h-screen">
      <header className="bg-ink text-ink-foreground">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <span className="font-display text-2xl">TOP<span className="text-primary">6</span> <span className="text-base font-sans font-medium opacity-80">פרסום משרות</span></span>
          <button onClick={() => setShowForm(true)} className="rounded-full bg-primary px-5 py-2 text-sm font-bold text-primary-foreground hover:opacity-90">פרסום משרה בחינם</button>
        </div>
        <div className="mx-auto max-w-6xl px-5 pb-14 pt-10">
          <p className="mb-3 inline-block rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">רק מעסיקים ישירים · בלי חברות השמה</p>
          <h1 className="font-display text-4xl leading-tight md:text-6xl">6 פרטים. החלטה אחת.<br /><span className="text-primary">שולחים קו״ח ישירות.</span></h1>
          <p className="mt-4 max-w-xl text-ink-foreground/75">כל משרה ב-TOP 6 מגיעה מהחברה שמגייסת בעצמה – עיר, תפקיד, ניסיון, שכר, חברה ולימודים. בלי עמלות, בלי מתווכים.</p>
          <div className="mt-8 grid gap-3 rounded-2xl bg-card p-3 text-card-foreground md:grid-cols-[2fr_1fr_1fr]">
            <input className={field} placeholder="חיפוש תפקיד, חברה או לימודים" value={q} onChange={(e) => setQ(e.target.value)} />
            <select className={field} value={city} onChange={(e) => setCity(e.target.value)}>
              <option value="">כל הערים</option>{cities.map((c) => <option key={c}>{c}</option>)}
            </select>
            <select className={field} value={maxExp} onChange={(e) => setMaxExp(e.target.value)}>
              <option value="">כל רמות הניסיון</option>
              <option value="0">ללא ניסיון</option><option value="1">עד שנה</option><option value="2">עד שנתיים</option>
              <option value="3">עד 3 שנים</option><option value="5">עד 5 שנים</option>
            </select>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10">
        <div className="mb-5 flex items-baseline justify-between">
          <h2 className="font-display text-2xl">משרות פעילות</h2>
          <span className="text-sm text-muted-foreground">{filtered.length} משרות</span>
        </div>
        {isLoading ? <p className="text-muted-foreground">טוען…</p> : filtered.length === 0 ? (
          <p className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">לא נמצאו משרות מתאימות</p>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{filtered.map((j) => <JobCard key={j.id} job={j} />)}</div>
        )}
      </main>
      <footer className="border-t py-6 text-center text-xs text-muted-foreground">TOP 6 · מודעה יורדת אוטומטית אחרי 3 חודשים ללא רענון</footer>
      {showForm && <PostForm onClose={() => setShowForm(false)} />}
    </div>
  );
}

function JobCard({ job }: { job: Job }) {
  const [open, setOpen] = useState(false);
  const rows: [string, string][] = [
    ["עיר", job.city], ["תפקיד", job.title], ["ניסיון מינימלי", expLabel(job.min_experience)],
    ["שכר מוצע", job.salary], ["חברה", job.company], ["לימודים", job.education],
  ];
  return (
    <article className="flex flex-col rounded-2xl bg-card p-5 shadow-card">
      <ol className="space-y-2.5">
        {rows.map(([k, v], i) => (
          <li key={k} className="flex items-start gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-bold text-secondary-foreground">{i + 1}</span>
            <div className="min-w-0"><div className="text-xs text-muted-foreground">{k}</div><div className={i === 1 ? "font-bold" : "font-medium"}>{v}</div></div>
          </li>
        ))}
      </ol>
      <a href={`mailto:${job.email}?subject=${encodeURIComponent("קורות חיים – " + job.title)}`}
        className="mt-5 block rounded-lg bg-ink px-4 py-2.5 text-center text-sm font-bold text-ink-foreground hover:opacity-90">
        שליחת קו״ח: <span dir="ltr">{job.email}</span>
      </a>
      <button onClick={() => setOpen(!open)} className="mt-2 rounded-lg border border-primary/40 px-4 py-2 text-sm font-bold text-primary hover:bg-secondary">
        {open ? "הסתרת פרטים" : "פרטים נוספים על המשרה"}
      </button>
      {open && <p className="mt-3 whitespace-pre-line rounded-lg bg-muted p-3 text-sm">{job.description || "המפרסם לא הוסיף פרטים נוספים למשרה זו."}</p>}
    </article>
  );
}

function PostForm({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient();
  const [f, setF] = useState({ city: "", title: "", min_experience: "0", salary: "", company: "", education: "", email: "", description: "" });
  const [agree, setAgree] = useState(false); const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  const [done, setDone] = useState<{ id: string; token: string } | null>(null);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr("");
    const { data, error } = await supabase.rpc("create_job_v2", {
      p_city: f.city, p_title: f.title, p_min_experience: Number(f.min_experience) || 0,
      p_salary: f.salary, p_company: f.company, p_education: f.education, p_email: f.email, p_description: f.description,
    });
    setBusy(false);
    if (error || !data?.[0]) return setErr("לא הצלחנו לפרסם. בדקו שכל השדות מלאים והאימייל תקין.");
    setDone({ id: data[0].id, token: data[0].manage_token });
    qc.invalidateQueries({ queryKey: ["jobs"] });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4" onClick={onClose}>
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-card p-6" onClick={(e) => e.stopPropagation()}>
        {done ? (
          <div className="space-y-4">
            <h3 className="font-display text-2xl">המשרה פורסמה!</h3>
            <p className="text-sm">שמרו את הקישור הזה – דרכו מרעננים את המודעה (אחרת תרד אחרי 3 חודשים) או מוחקים אותה:</p>
            <Link to="/manage/$id" params={{ id: done.id }} search={{ token: done.token }} className="block break-all rounded-lg bg-muted p-3 text-sm font-medium text-primary underline" dir="ltr">
              {typeof window !== "undefined" ? `${window.location.origin}/manage/${done.id}?token=${done.token}` : ""}
            </Link>
            <button onClick={onClose} className="w-full rounded-lg bg-ink py-2.5 font-bold text-ink-foreground">סגירה</button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <h3 className="font-display text-2xl">פרסום משרה</h3>
            <input required className={field} placeholder="1. עיר המשרה" value={f.city} onChange={set("city")} />
            <input required className={field} placeholder="2. תפקיד" value={f.title} onChange={set("title")} />
            <label className="block text-xs text-muted-foreground">3. שנות ניסיון מינימליות
              <input required type="number" min={0} max={50} className={field} value={f.min_experience} onChange={set("min_experience")} /></label>
            <input required className={field} placeholder="4. שכר מוצע (למשל 15,000 ₪)" value={f.salary} onChange={set("salary")} />
            <input required className={field} placeholder="5. שם החברה" value={f.company} onChange={set("company")} />
            <input required className={field} placeholder="6. לימודים נדרשים" value={f.education} onChange={set("education")} />
            <input required type="email" dir="ltr" className={field} placeholder="אימייל לקבלת קו״ח" value={f.email} onChange={set("email")} />
            <textarea rows={4} className={field} placeholder="פרטים נוספים על המשרה (לא חובה)" value={f.description} onChange={set("description")} />
            <label className="flex items-start gap-2 text-sm"><input type="checkbox" required checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1" />
              אני מאשר/ת שאני מפרסם/ת מטעם החברה המגייסת עצמה, ולא כחברת השמה או מתווך.</label>
            {err && <p className="text-sm text-destructive">{err}</p>}
            <div className="flex gap-2 pt-2">
              <button disabled={busy} className="flex-1 rounded-lg bg-primary py-2.5 font-bold text-primary-foreground disabled:opacity-50">{busy ? "מפרסם…" : "פרסום"}</button>
              <button type="button" onClick={onClose} className="rounded-lg border px-4">ביטול</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
