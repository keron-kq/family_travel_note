export function formatDate(date: Date | string, style: "full" | "short" | "month" = "short"): string {
  const d = new Date(date);
  if (style === "full") {
    return d.toLocaleDateString("zh-CN", {
      year: "numeric",
      month: "long",
      day: "numeric",
      weekday: "long",
    });
  }
  if (style === "month") {
    return d.toLocaleDateString("zh-CN", {
      year: "numeric",
      month: "long",
    });
  }
  return d.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatDateRange(start: Date | string, end?: Date | string | null): string {
  const s = formatDate(start);
  if (!end) return s;
  return `${s} — ${formatDate(end)}`;
}

export function daysBetween(start: Date | string, end: Date | string): number {
  const s = new Date(start);
  const e = new Date(end);
  return Math.ceil((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24));
}

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(" ");
}
