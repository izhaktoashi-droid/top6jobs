import { describe, expect, it } from "vitest";
import { ISRAEL_LOCALITIES } from "@/lib/israel-localities";
import { LOCALITY_REGIONS, REGIONS, matchesLocation } from "@/lib/israel-regions";

describe("location filtering", () => {
  it("orders regions north, center, south", () => {
    expect(REGIONS.map((r) => r.label)).toEqual(["צפון", "מרכז", "דרום"]);
  });
  it("covers every bundled locality with a known region", () => {
    expect(ISRAEL_LOCALITIES.length).toBe(1281);
    for (const city of ISRAEL_LOCALITIES) expect(["north", "center", "south"]).toContain(LOCALITY_REGIONS[city]);
  });
  it("matches northern cities without including center or south", () => {
    expect(matchesLocation("חיפה", "region:north")).toBe(true);
    expect(matchesLocation("קריית שמונה", "region:north")).toBe(true);
    expect(matchesLocation("תל אביב-יפו", "region:north")).toBe(false);
    expect(matchesLocation("אילת", "region:north")).toBe(false);
  });
  it("includes central cities and Jerusalem", () => {
    expect(matchesLocation("תל אביב-יפו", "region:center")).toBe(true);
    expect(matchesLocation("ירושלים", "region:center")).toBe(true);
    expect(matchesLocation("חיפה", "region:center")).toBe(false);
  });
  it("includes southern cities", () => {
    expect(matchesLocation("באר שבע", "region:south")).toBe(true);
    expect(matchesLocation("אילת", "region:south")).toBe(true);
    expect(matchesLocation("ירושלים", "region:south")).toBe(false);
  });
  it("retains exact city and unrestricted searches", () => {
    expect(matchesLocation("חיפה", "חיפה")).toBe(true);
    expect(matchesLocation("נהרייה", "חיפה")).toBe(false);
    expect(matchesLocation("עיר לא מוכרת", "")).toBe(true);
    expect(matchesLocation("עיר לא מוכרת", "region:north")).toBe(false);
  });
});