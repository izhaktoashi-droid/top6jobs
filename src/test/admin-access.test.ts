import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { requireAdministrator } from "@/lib/admin-access";

function client(data: boolean | null, error: object | null = null) {
  const rpc = vi.fn().mockResolvedValue({ data, error });
  return { rpc, supabase: { rpc } as unknown as SupabaseClient<Database> };
}
describe("administrator job removal", () => {
  it("allows removal authorization for an administrator", async () => {
    const mock = client(true);
    await expect(requireAdministrator(mock.supabase, "owner-id")).resolves.toBeUndefined();
    expect(mock.rpc).toHaveBeenCalledWith("has_role", { _user_id: "owner-id", _role: "admin" });
  });
  it("denies removal authorization to a regular account", async () => {
    await expect(requireAdministrator(client(false).supabase, "visitor-id")).rejects.toThrow("אין הרשאת מנהל");
  });
  it("denies removal when the role check fails", async () => {
    await expect(requireAdministrator(client(null, { message: "offline" }).supabase, "owner-id")).rejects.toThrow("לא ניתן לבדוק הרשאות");
  });
});