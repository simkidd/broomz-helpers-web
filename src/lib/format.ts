const TZ = "Africa/Lagos";
const wholeNairaFormatter = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});
const nairaAndKoboFormatter = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Amounts from the API are integer kobo. This is display-only formatting. */
export function formatKobo(kobo: number | null | undefined): string {
  if (kobo === null || kobo === undefined) return "—";
  const formatter =
    kobo % 100 === 0 ? wholeNairaFormatter : nairaAndKoboFormatter;
  return formatter.format(kobo / 100);
}

/** Naira text typed by an admin → integer kobo, without floating point. Returns null if invalid. */
export function nairaToKobo(input: string): number | null {
  const s = input.replace(/[,₦\s]/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return null;
  const [w, f = ""] = s.split(".");
  return Number(w) * 100 + Number(f.padEnd(2, "0"));
}

export function koboToNairaInput(kobo: number | null | undefined): string {
  if (kobo === null || kobo === undefined) return "";
  const f = kobo % 100;
  return f === 0
    ? String(kobo / 100)
    : `${Math.floor(kobo / 100)}.${String(f).padStart(2, "0")}`;
}

export const fmtDate = (iso: string | Date | null | undefined) =>
  iso
    ? new Intl.DateTimeFormat("en-NG", {
        timeZone: TZ,
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date(iso))
    : "—";

export const fmtTime = (iso: string | Date | null | undefined) =>
  iso
    ? new Intl.DateTimeFormat("en-NG", {
        timeZone: TZ,
        hour: "numeric",
        minute: "2-digit",
      }).format(new Date(iso))
    : "";

export const fmtDateTime = (iso: string | Date | null | undefined) =>
  iso ? `${fmtDate(iso)}, ${fmtTime(iso)}` : "—";

/** YYYY-MM-DD for an instant, in the business timezone. */
export const toLocalDate = (d: Date) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);

export function titleCase(s: string) {
  return s
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function productOrderStatusLabel(
  status: string,
  paymentStatus?: string | null,
) {
  if (status === "PENDING" && paymentStatus === "PENDING")
    return "Awaiting payment";
  const labels: Record<string, string> = {
    PENDING: "New",
    UNDER_REVIEW: "Reviewing",
    AWAITING_CUSTOMER: "Quote sent",
    CONFIRMED: "Confirmed",
    FULFILLED: "Complete",
    CANCELLED: "Cancelled",
    REJECTED: "Declined",
  };
  return labels[status] ?? titleCase(status);
}

/** "09073158159" → "tel:+2349073158159" */
export function telHref(phone: string) {
  const d = phone.replace(/[^\d+]/g, "");
  return `tel:${d.startsWith("0") ? `+234${d.slice(1)}` : d}`;
}

export function waHref(number: string, text: string) {
  const digits = number.replace(/[^\d]/g, "");
  const intl = digits.startsWith("0") ? `234${digits.slice(1)}` : digits;
  return `https://wa.me/${intl}?text=${encodeURIComponent(text)}`;
}

export const cn = (...parts: (string | false | null | undefined)[]) =>
  parts.filter(Boolean).join(" ");
