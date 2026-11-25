import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { isAdministrator, requireAdministrator } from "@/lib/admin-access";
import { JOB_COLUMNS } from "@/lib/jobs";

export const getPersonalArea = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const isAdmin = await isAdministrator(context.supabase, context.userId);
    if (!isAdmin) return { isAdmin, jobs: [] };
    const { data, error } = await context.supabase.from("jobs").select(JOB_COLUMNS).order("refreshed_at", { ascending: false });
    if (error) throw new Error("לא ניתן לטעון את המשרות כרגע.");
    return { isAdmin, jobs: data ?? [] };
  });

export const removeJobAsAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid() }))
  .handler(async ({ context, data }) => {
    await requireAdministrator(context.supabase, context.userId);
    const { data: deleted, error } = await context.supabase.from("jobs").delete().eq("id", data.id).select("id").maybeSingle();
    if (error || !deleted) throw new Error("המשרה לא הוסרה. ייתכן שכבר נמחקה.");
    return { id: deleted.id };
  });