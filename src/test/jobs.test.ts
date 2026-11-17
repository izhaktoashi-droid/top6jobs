import { describe, it, expect } from "vitest";
import { daysLeft } from "@/lib/jobs";
describe("job expiry", () => {
  it("expires 90 days (3 months) after last refresh", () => {
    const now = Date.parse("2026-01-01T00:00:00Z");
    expect(daysLeft("2026-01-01T00:00:00Z", now)).toBe(90);
    expect(daysLeft("2025-10-01T00:00:00Z", now)).toBe(0);
  });
});
