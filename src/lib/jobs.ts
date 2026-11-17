export type Job = {
  id: string; city: string; title: string; min_experience: number;
  salary: string; company: string; education: string; email: string;
  created_at: string; refreshed_at: string; description: string | null;
};
export const JOB_COLUMNS = "id,city,title,min_experience,salary,company,education,email,created_at,refreshed_at,description";
export const EXPIRY_DAYS = 90;
export function daysLeft(refreshedAt: string, now = Date.now()) {
  const exp = new Date(refreshedAt).getTime() + EXPIRY_DAYS * 86400000;
  return Math.max(0, Math.ceil((exp - now) / 86400000));
}
export function expLabel(n: number) {
  return n === 0 ? "ללא ניסיון" : n === 1 ? "שנה אחת" : `${n} שנים`;
}
