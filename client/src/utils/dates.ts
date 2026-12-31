export function toDateInputValue(value: string | null | undefined): string {
  if (!value) {
    return "";
  }
  return value.slice(0, 10);
}

export function daysUntil(targetDate: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${toDateInputValue(targetDate)}T00:00:00`);
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

export function countdownLabel(targetDate: string): string {
  const days = daysUntil(targetDate);
  if (days === 0) {
    return "É hoje";
  }
  if (days > 0) {
    return days === 1 ? "Falta 1 dia" : `Faltam ${days} dias`;
  }
  const past = Math.abs(days);
  return past === 1 ? "Foi há 1 dia" : `Foi há ${past} dias`;
}

export function countdownDaysColor(days: number): string {
  if (days < 0) {
    return "error.main";
  }
  if (days === 0) {
    return "warning.main";
  }
  if (days <= 7) {
    return "secondary.dark";
  }
  if (days <= 30) {
    return "warning.dark";
  }
  return "primary.dark";
}

export function formatDate(value: string | null | undefined): string {
  if (!value) {
    return "";
  }
  const date = new Date(`${toDateInputValue(value)}T00:00:00`);
  return date.toLocaleDateString("pt-BR");
}

export function formatDateRange(startDate: string, endDate: string): string {
  return `${formatDate(startDate)} → ${formatDate(endDate)}`;
}

export function inclusiveDayCount(startDate: string, endDate: string): number {
  const start = new Date(`${toDateInputValue(startDate)}T00:00:00`);
  const end = new Date(`${toDateInputValue(endDate)}T00:00:00`);
  return Math.round((end.getTime() - start.getTime()) / 86_400_000) + 1;
}

export function todayIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatWeekdayDate(isoDate: string): string {
  const date = new Date(`${toDateInputValue(isoDate)}T00:00:00`);
  return date.toLocaleDateString("pt-BR", {
    weekday: "short",
    day: "2-digit",
    month: "short",
  });
}
