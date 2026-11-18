import { describe, it, expect } from "vitest";
import { daysLeft, expLabel, salaryLabel, displaySalary, SALARY_OPTIONS } from "@/lib/jobs";
import { ISRAEL_LOCALITIES } from "@/lib/israel-localities";
describe("job expiry", () => {
  it("expires 90 days (3 months) after last refresh", () => {
    const now = Date.parse("2026-01-01T00:00:00Z");
    expect(daysLeft("2026-01-01T00:00:00Z", now)).toBe(90);
    expect(daysLeft("2025-10-01T00:00:00Z", now)).toBe(0);
  });
});
describe("job posting values", () => {
  it("offers actual Israeli localities instead of free text", () => {
    expect(ISRAEL_LOCALITIES).toContain("ירושלים");
    expect(ISRAEL_LOCALITIES).toContain("חיפה");
    expect(ISRAEL_LOCALITIES.length).toBeGreaterThan(1000);
  });
  it("adds years to the selected experience number", () => {
    expect(expLabel(3)).toBe("3 שנים");
    expect(expLabel(0)).toBe("0 שנים");
  });
  it("offers salary in thousands with commas and shekels", () => {
    expect(SALARY_OPTIONS).toContain(15000);
    expect(SALARY_OPTIONS.every((n) => n > 0 && n % 1000 === 0)).toBe(true);
    expect(salaryLabel(15000)).toBe('15,000 ש"ח');
    expect(displaySalary("15000 ₪")).toBe('15,000 ש"ח');
  });
});
