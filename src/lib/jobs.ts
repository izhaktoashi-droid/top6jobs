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
  const numeric = Number(value.replace(/[,₪\s]/g, "").replace(/ש["״]ח/g, ""));
  return Number.isFinite(numeric) && numeric > 0 ? salaryLabel(numeric) : value;
}
