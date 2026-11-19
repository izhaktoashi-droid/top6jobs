import { describe, expect, it } from "vitest";
import { normalizeJobDraft } from "@/lib/job-draft";

const empty = { city: null, title: null, min_experience: null, salary: null, company: null, education: null, email: null, description: null, is_hybrid: false, is_remote: false };
describe("AI job drafts", () => {
  it("leaves missing salary and experience blank rather than inventing facts", () => {
    const draft = normalizeJobDraft(empty);
    expect(draft.salary).toBe("");
    expect(draft.min_experience).toBe("");
  });
  it("preserves hybrid work independently of remote work", () => {
    const draft = normalizeJobDraft({ ...empty, is_hybrid: true });
    expect(draft.is_hybrid).toBe(true);
    expect(draft.is_remote).toBe(false);
  });
  it("preserves fully remote work independently of hybrid work", () => {
    const draft = normalizeJobDraft({ ...empty, is_remote: true });
    expect(draft.is_remote).toBe(true);
    expect(draft.is_hybrid).toBe(false);
  });
  it("fills numeric criteria for the existing selection lists", () => {
    const draft = normalizeJobDraft({ ...empty, city: "חיפה", salary: 15000, min_experience: 3 });
    expect(draft.city).toBe("חיפה");
    expect(draft.salary).toBe("15000");
    expect(draft.min_experience).toBe("3");
  });
});