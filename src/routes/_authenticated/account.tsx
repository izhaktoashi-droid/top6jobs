import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { ArrowRight, LogOut, Search, ShieldCheck, Trash2 } from "lucide-react";
import { getPersonalArea, removeJobAsAdmin } from "@/lib/admin.functions";
import { useAccount } from "@/components/account-session";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import type { Job } from "@/lib/jobs";

const personalAreaOptions = queryOptions({ queryKey: ["personal-area"], queryFn: () => getPersonalArea() });
export const Route = createFileRoute("/_authenticated/account")({
  loader: ({ context }) => context.queryClient.ensureQueryData(personalAreaOptions),
  head: () => ({ meta: [
    { title: "האזור האישי וניהול משרות – TOP6 פרסום משרות" },
    { name: "description", content: "האזור האישי לניהול מודעות ב-TOP6." },
    { property: "og:title", content: "ניהול משרות – TOP6" },
    { property: "og:description", content: "חשבון אישי וניהול משרות למנהל האתר." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }), component: PersonalArea,
});

function PersonalArea() {
  const { data } = useSuspenseQuery(personalAreaOptions);
  const user = useAccount();
  const qc = useQueryClient(); const navigate = useNavigate();
  const remove = useServerFn(removeJobAsAdmin);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Job | null>(null);
  const [busy, setBusy] = useState(false); const [notice, setNotice] = useState("");
  async function signOut() {
    await qc.cancelQueries(); qc.clear(); await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }
  async function confirmRemoval() {
    if (!selected) return;
    setBusy(true); setNotice("");
    try {
      await remove({ data: { id: selected.id } });
      setSelected(null);
      await Promise.all([qc.invalidateQueries({ queryKey: ["personal-area"] }), qc.invalidateQueries({ queryKey: ["jobs"] })]);
      setNotice("המשרה הוסרה מהאתר.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "לא ניתן להסיר את המשרה כרגע."); }
    finally { setBusy(false); }
  }
  const jobs = data.jobs.filter(j => `${j.title} ${j.company} ${j.city}`.includes(search));
  return <main className="min-h-screen bg-background">
    <header className="border-b bg-card"><div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-5">
      <Button asChild variant="ghost"><Link to="/"><ArrowRight />TOP6 · חזרה למשרות</Link></Button>
      <Button variant="outline" onClick={signOut}><LogOut />יציאה מהחשבון</Button>
    </div></header>
    <div className="mx-auto max-w-6xl px-5 py-10">
      <div className="border-b pb-7"><p className="mb-3 flex items-center gap-2 text-sm font-bold text-primary"><ShieldCheck />{data.isAdmin ? "מנהל האתר" : "החשבון שלי"}</p>
        <h1 className="font-display text-3xl">האזור האישי</h1><p dir="ltr" className="mt-3 break-all text-right text-sm text-muted-foreground">{user?.email}</p>
      </div>
      {!data.isAdmin ? <p role="status" className="py-8 text-muted-foreground">החשבון מחובר. טרם הוקצתה לו הרשאת מנהל להסרת משרות.</p> : <>
        <div className="my-7 flex flex-wrap items-center justify-between gap-4"><h2 className="font-display text-2xl">כל המשרות <span className="text-primary">({data.jobs.length})</span></h2>
          <div className="relative w-full sm:w-80"><Search className="absolute right-3 top-3 size-4 text-muted-foreground"/><input aria-label="חיפוש במשרות לניהול" value={search} onChange={e => setSearch(e.target.value)} placeholder="תפקיד, חברה או עיר" className="h-11 w-full rounded-md border bg-card pr-10 pl-3 text-sm"/></div>
        </div>
        {jobs.length === 0 ? <p className="py-10 text-muted-foreground">לא נמצאו משרות.</p> : <div className="divide-y border-y">{jobs.map(job => <article key={job.id} className="flex flex-wrap items-center justify-between gap-4 py-5">
          <div className="min-w-0 flex-1"><h3 className="break-words text-lg font-bold">{job.title}</h3><p className="mt-1 break-words text-sm text-muted-foreground">{job.company} · {job.city}</p><p className="mt-2 text-xs text-muted-foreground">רענון אחרון: {new Date(job.refreshed_at).toLocaleDateString("he-IL")}</p></div>
          <Button variant="outline" className="text-destructive" aria-label={`הסרת משרה: ${job.title}`} onClick={() => { setSelected(job); setNotice(""); }}><Trash2 />הסרה</Button>
        </article>)}</div>}
      </>}
      {notice && <p role="status" className="mt-5 text-sm">{notice}</p>}
    </div>
    <Dialog open={!!selected} onOpenChange={open => { if (!open && !busy) setSelected(null); }}><DialogContent dir="rtl"><DialogHeader><DialogTitle>להסיר את המשרה?</DialogTitle><DialogDescription>המשרה ״{selected?.title}״ של {selected?.company} תימחק לצמיתות מהאתר.</DialogDescription></DialogHeader><DialogFooter><Button variant="outline" disabled={busy} onClick={() => setSelected(null)}>ביטול</Button><Button variant="destructive" disabled={busy} onClick={confirmRemoval}><Trash2 />{busy ? "מסיר…" : "אישור הסרה"}</Button></DialogFooter></DialogContent></Dialog>
  </main>;
}