import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

export async function isAdministrator(client: SupabaseClient<Database>, userId: string) {
  const { data, error } = await client.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (error) throw new Error("לא ניתן לבדוק הרשאות כרגע.");
  return data === true;
}

export async function requireAdministrator(client: SupabaseClient<Database>, userId: string) {
  if (!(await isAdministrator(client, userId))) throw new Error("אין הרשאת מנהל להסרת משרות.");
}