export type Job = {
  id: string; city: string; title: string; min_experience: number;
  salary: string; company: string; education: string; email: string;
  created_at: string; refreshed_at: string; description: string | null;
  is_hybrid: boolean; is_remote: boolean;
};
export const JOB_COLUMNS = "id,city,title,min_experience,salary,company,education,email,created_at,refreshed_at,description,is_hybrid,is_remote";
export const EXPIRY_DAYS = 90;
export function daysLeft(refreshedAt: string, now = Date.now()) {
  const exp = new Date(refreshedAt).getTime() + EXPIRY_DAYS * 86400000;
  return Math.max(0, Math.ceil((exp - now) / 86400000));
}
export function expLabel(n: number) {
  return `${n} שנים`;
}
export const EXPERIENCE_OPTIONS = Array.from({ length: 51 }, (_, n) => n);
export const SALARY_OPTIONS = Array.from({ length: 100 }, (_, n) => (n + 1) * 1000);
export function salaryLabel(value: number) {
  return `${value.toLocaleString("en-US")} ש"ח`;
}
export function displaySalary(value: string) {
  const numeric = salaryValue(value);
  return Number.isFinite(numeric) && numeric > 0 ? salaryLabel(numeric) : value;
}
export function salaryValue(value: string) {
  return Number(value.replace(/[,₪\s]/g, "").replace(/ש["״]ח/g, ""));
}
export const SALARY_RANGES = [
  { id: "under-10000", label: 'פחות מ־10,000 ש״ח', min: 0, max: 10000 },
  { id: "10000-15000", label: '10,000–14,999 ש״ח', min: 10000, max: 15000 },
  { id: "15000-20000", label: '15,000–19,999 ש״ח', min: 15000, max: 20000 },
  { id: "20000-30000", label: '20,000–29,999 ש״ח', min: 20000, max: 30000 },
  { id: "30000-plus", label: '30,000 ש״ח ומעלה', min: 30000, max: Infinity },
];
export function matchesSalaryRange(salary: string, rangeId: string) {
  if (!rangeId) return true;
  const range = SALARY_RANGES.find((r) => r.id === rangeId);
  const value = salaryValue(salary);
  return !!range && Number.isFinite(value) && value > 0 && value >= range.min && value < range.max;
}
/** Normalizes an Israeli mobile number (05X-XXXXXXX or +9725X...) to 9725XXXXXXXX; returns "" if invalid. */
export function normalizeIsraeliMobile(input: string) {
  const d = input.replace(/\D/g, "");
  const n = d.startsWith("972") ? d : d.startsWith("05") ? `972${d.slice(1)}` : d;
  return /^9725\d{8}$/.test(n) ? n : "";
}
