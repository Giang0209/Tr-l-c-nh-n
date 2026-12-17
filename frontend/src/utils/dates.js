export const pad = (n) => String(n).padStart(2, '0');
export const fmt = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const monthStart = (d = new Date()) => new Date(d.getFullYear(), d.getMonth(), 1);
export const monthRange = (d) => [fmt(new Date(d.getFullYear(), d.getMonth(), 1)), fmt(new Date(d.getFullYear(), d.getMonth() + 1, 0))];

export function taskClass(t) {
  if (t.done) return 'done';
  const due = new Date(`${t.date}T${t.time || '23:59'}`);
  if (due < new Date()) return 'late';
  return t.remind_minutes != null ? 'warn' : '';
}
