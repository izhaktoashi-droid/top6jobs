import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export function JobContact({ job }: { job: { id: string; title: string; email: string } }) {
  const [revealed, setRevealed] = useState(false);
  const qc = useQueryClient();

  async function revealContact() {
    if (revealed) return;
    setRevealed(true);
    try {
      const { error } = await supabase.rpc("increment_cv_contact_click", { p_job_id: job.id });
      if (error) throw error;
      await qc.invalidateQueries({ queryKey: ["cv-contact-clicks"] });
    } catch {
      // Contact remains accessible even when statistics cannot be recorded.
    }
  }

  return (
    <div className="mt-5">
      <Button variant="secondary" onClick={revealContact} aria-expanded={revealed}
        className="h-11 w-full bg-ink text-ink-foreground hover:bg-ink/90">
        <Mail />שליחת קו״ח
      </Button>
      {revealed && <div className="mt-3 text-center">
        <a href={`mailto:${job.email}?subject=${encodeURIComponent("קורות חיים – " + job.title)}`}
          dir="ltr" className="block break-all text-sm font-medium text-primary underline underline-offset-4">
          {job.email}
        </a>
      </div>}
    </div>
  );
}