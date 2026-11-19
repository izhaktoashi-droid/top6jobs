import { z } from "zod";
import { ISRAEL_LOCALITIES } from "./israel-localities";
import { SALARY_OPTIONS } from "./jobs";

export const jobDraftSchema = z.object({
  city: z.string().nullable(), title: z.string().nullable(),
  min_experience: z.number().nullable(), salary: z.number().nullable(),
  company: z.string().nullable(), education: z.string().nullable(),
  email: z.string().nullable(), description: z.string().nullable(),
  is_hybrid: z.boolean(), is_remote: z.boolean(),
});
export function normalizeJobDraft(input: z.infer<typeof jobDraftSchema>) {
  const city = ISRAEL_LOCALITIES.find((name) => name === input.city) ||
    (input.city === "תל אביב" ? ISRAEL_LOCALITIES.find((name) => name.startsWith("תל אביב")) : "") || "";
  return {
    city, title: (input.title || "").slice(0,120), company: (input.company || "").slice(0,120),
    education: (input.education || "").slice(0,120), email: (input.email || "").slice(0,200),
    description: (input.description || "").slice(0,3000),
    min_experience: input.min_experience === null ? "" : String(Math.min(50,Math.max(0,Math.floor(input.min_experience)))),
    salary: input.salary !== null && SALARY_OPTIONS.includes(input.salary) ? String(input.salary) : "",
    is_hybrid: input.is_hybrid, is_remote: input.is_remote,
  };
}