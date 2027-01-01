/** $185 for whole dollars, $60.50 otherwise. */
export function formatPrice(price: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: Number.isInteger(price) ? 0 : 2,
  }).format(price);
}

export function formatDuration(minutes: number) {
  return `${minutes} min`;
}

type MonthStyle = "long" | "short";

/** "2027-01-14" becomes "Thu 14 January 2027", or "Thu 14 Jan 2027" in tables. */
export function formatDate(date: string, month: MonthStyle = "long") {
  return new Intl.DateTimeFormat("en-GB", {
    // The text holds a date without a time, so read and write it in the same zone.
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month,
    year: "numeric",
  })
    .format(new Date(`${date}T00:00:00Z`))
    .replace(",", "");
}

/** When something was saved, in the reader's own time zone: "1 January 2027". */
export function formatMoment(moment: string, month: MonthStyle = "long") {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month, year: "numeric" }).format(
    new Date(moment),
  );
}

export function nextDay(date: string) {
  const day = new Date(`${date}T00:00:00Z`);
  day.setUTCDate(day.getUTCDate() + 1);
  return day.toISOString().slice(0, 10);
}
