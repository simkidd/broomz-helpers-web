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

/** Format a Naira amount input string with thousand-separator commas while typing (e.g. "10100" -> "10,100"). */
export function formatNairaInput(raw: string): string {
  const cleaned = raw.replace(/[^\d.]/g, "");
  if (!cleaned) return "";
  const dot = cleaned.indexOf(".");
  const wholeRaw = dot === -1 ? cleaned : cleaned.slice(0, dot);
  const fracRaw =
    dot === -1 ? "" : cleaned.slice(dot + 1).replace(/\./g, "").slice(0, 2);
  const wholeTrimmed = wholeRaw.replace(/^0+(?=\d)/, "");
  const wholeFormatted = (wholeTrimmed || (dot !== -1 ? "0" : "")).replace(
    /\B(?=(\d{3})+(?!\d))/g,
    ",",
  );
  return dot === -1 ? wholeFormatted : `${wholeFormatted}.${fracRaw}`;
}

export function koboToNairaInput(kobo: number | null | undefined): string {
  if (kobo === null || kobo === undefined) return "";
  const f = kobo % 100;
  const plain =
    f === 0
      ? String(kobo / 100)
      : `${Math.floor(kobo / 100)}.${String(f).padStart(2, "0")}`;
  return formatNairaInput(plain);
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
