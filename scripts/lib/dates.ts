export interface WeekMeta {
  isoYear: number;
  isoWeek: number;
}

export function getIsoWeek(date: Date): WeekMeta {
  const tmp = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = tmp.getUTCDay() || 7;
  tmp.setUTCDate(tmp.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((+tmp - +yearStart) / 86400000 + 1) / 7);
  return { isoYear: tmp.getUTCFullYear(), isoWeek: weekNo };
}

export function formatClusterId(date: Date, topicSlug: string): string {
  const { isoYear, isoWeek } = getIsoWeek(date);
  const week = isoWeek.toString().padStart(2, "0");
  const topic = topicSlug || "general";
  return `${isoYear}w${week}-${topic}`;
}

export function toISODateString(value: Date): string {
  return value.toISOString().slice(0, 10);
}
