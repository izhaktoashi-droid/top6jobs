import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { JOB_COLUMNS, daysLeft, type Job } from "@/lib/jobs";

export const Route = createFileRoute("/manage/$id")({
  validateSearch: (s: Record<string, unknown>) => ({ token: typeof s["token"] === "string" ? s["token"] : "" }),
  head: () => ({
    meta: [
      { title: "ניהול משרה – TOP6 פרסום משרות" },
      { name: "description", content: "רענון או מחיקה של מודעת דרושים ב-TOP 6." },
      { property: "og:title", content: "ניהול משרה – TOP6 פרסום משרות" },
      { property: "og:description", content: "רענון או מחיקה של מודעת דרושים." },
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
            <div className="mt-5 flex gap-2">
              <button onClick={refresh} className="flex-1 rounded-lg bg-primary py-2.5 font-bold text-primary-foreground">רענון המודעה</button>
              <button onClick={remove} className="rounded-lg border px-4 text-destructive">מחיקה</button>
            </div>
          </>
        )}
        {msg && <p className="mt-4 text-sm">{msg}</p>}
      </div>
    </div>
  );
}
