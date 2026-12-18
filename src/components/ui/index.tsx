"use client";

import Link from "next/link";
import { AlertTriangle, Inbox, Loader2, X } from "lucide-react";
import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { cn } from "@/lib/format";
import type { BookingStatus, PaymentStatus } from "@/lib/api/types";

// ───────────── Button ─────────────
type Variant = "primary" | "gold" | "outline" | "ghost" | "danger" | "light";
const variants: Record<Variant, string> = {
  primary:
    "border-2 border-navy bg-navy text-white brutal-shadow-sm hover:-translate-x-px hover:-translate-y-px",
  gold: "border-2 border-navy bg-gold text-navy brutal-shadow-sm hover:-translate-x-px hover:-translate-y-px",
  outline:
    "border-2 border-navy bg-white text-navy brutal-shadow-sm hover:bg-[#dfe9ff]",
  light:
    "border-2 border-white bg-transparent text-white brutal-shadow-sm hover:bg-white hover:text-navy",
  ghost:
    "border-2 border-transparent text-navy hover:border-navy hover:bg-white",
  danger:
    "border-2 border-navy bg-red-600 text-white brutal-shadow-sm hover:bg-red-700",
};
const sizes = {
  sm: "h-9 px-3 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-13 px-7 text-base",
};

interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: keyof typeof sizes;
  loading?: boolean;
  href?: string;
}

export function Button({
  variant = "primary",
  size = "md",
  loading,
  href,
  className,
  children,
  disabled,
  ...rest
}: BtnProps) {
  const cls = cn(
    "inline-flex items-center justify-center gap-2 rounded-none font-extrabold transition-[transform,background-color] duration-150 disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap",
    variants[variant],
    sizes[size],
    className,
  );
  if (href)
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  return (
    <button className={cls} disabled={disabled || loading} {...rest}>
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

// ───────────── Form controls ─────────────
interface FieldProps {
  label: string;
  error?: string;
  help?: string;
  required?: boolean;
  className?: string;
  children: (p: {
    id: string;
    "aria-invalid": boolean;
    "aria-describedby"?: string;
  }) => ReactNode;
}

export function Field({
  label,
  error,
  help,
  required,
  className,
  children,
}: FieldProps) {
  const id = useId();
  const descId = error || help ? `${id}-desc` : undefined;
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={id} className="block text-sm font-medium text-navy">
        {label}
        {required && (
          <span className="text-red-700" aria-hidden>
            {" "}
            *
          </span>
        )}
      </label>
      {children({ id, "aria-invalid": !!error, "aria-describedby": descId })}
      {error ? (
        <p id={descId} role="alert" className="text-sm text-red-700">
          {error}
        </p>
      ) : help ? (
        <p id={descId} className="text-sm text-muted">
          {help}
        </p>
      ) : null}
    </div>
  );
}

const control =
  "w-full rounded-none border-2 border-line bg-white px-3 text-sm text-ink placeholder:text-muted/70 focus:border-corporate aria-[invalid=true]:border-red-600 disabled:bg-paper disabled:text-muted";
export const Input = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement>
>(function Input({ className, ...p }, ref) {
  return <input ref={ref} className={cn(control, "h-10", className)} {...p} />;
});
export const Textarea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement>
>(function Textarea({ className, ...p }, ref) {
  return (
    <textarea
      ref={ref}
      className={cn(control, "py-2 min-h-24", className)}
      {...p}
    />
  );
});
export const Select = forwardRef<
  HTMLSelectElement,
  SelectHTMLAttributes<HTMLSelectElement>
>(function Select({ className, children, ...p }, ref) {
  return (
    <select ref={ref} className={cn(control, "h-10 pr-8", className)} {...p}>
      {children}
    </select>
  );
});

// ───────────── Badges ─────────────
const statusTone: Record<string, string> = {
  PENDING: "border border-navy bg-amber-300 text-navy",
  UNDER_REVIEW: "border border-navy bg-sky-300 text-navy",
  AWAITING_QUOTE: "border border-navy bg-violet-300 text-navy",
  AWAITING_CUSTOMER: "border border-navy bg-violet-300 text-navy",
  AWAITING_PAYMENT: "bg-orange-100 text-orange-900",
  CONFIRMED: "bg-emerald-100 text-emerald-900",
  ASSIGNED: "bg-teal-100 text-teal-900",
  IN_PROGRESS: "bg-blue-100 text-blue-900",
  COMPLETED: "bg-green-200 text-green-950",
  FULFILLED: "bg-green-200 text-green-950",
  CANCELLED: "bg-zinc-200 text-zinc-700",
  REJECTED: "bg-red-100 text-red-900",
  SUCCESS: "bg-emerald-100 text-emerald-900",
  FAILED: "bg-red-100 text-red-900",
  ABANDONED: "bg-zinc-200 text-zinc-700",
  REFUNDED: "bg-violet-100 text-violet-900",
  PARTIALLY_REFUNDED: "bg-violet-100 text-violet-900",
  NEW: "bg-amber-100 text-amber-900",
  IN_PROGRESS_ENQ: "bg-blue-100 text-blue-900",
  RESOLVED: "bg-green-200 text-green-950",
  CLOSED: "bg-zinc-200 text-zinc-700",
};
export function StatusBadge({
  status,
}: {
  status: BookingStatus | PaymentStatus | string;
}) {
  return (
    <span
      className={cn(
        "inline-block border border-navy rounded-none px-2.5 py-1 text-xs font-extrabold whitespace-nowrap",
        statusTone[status] ?? "bg-white text-navy",
      )}
    >
      {status
        .replace(/_/g, " ")
        .toLowerCase()
        .replace(/^\w/, (c) => c.toUpperCase())}
    </span>
  );
}

// ───────────── States ─────────────
export function Spinner({ label = "Loading" }: { label?: string }) {
  return (
    <div role="status" className="flex items-center gap-2 text-muted text-sm">
      <Loader2 className="size-4 animate-spin" aria-hidden />
      {label}…
    </div>
  );
}
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn("animate-pulse rounded bg-navy/10", className)}
    />
  );
}
export function ErrorState({
  title = "Something went wrong",
  message,
  onRetry,
}: {
  title?: string;
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="border border-red-200 bg-red-50 p-6 text-center rounded-[3px]"
    >
      <AlertTriangle className="mx-auto size-6 text-red-700" aria-hidden />
      <p className="mt-2 font-semibold text-red-900">{title}</p>
      {message && <p className="mt-1 text-sm text-red-800">{message}</p>}
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
export function EmptyState({
  title,
  message,
  action,
}: {
  title: string;
  message?: string;
  action?: ReactNode;
}) {
  return (
    <div className="border border-dashed border-line bg-white p-10 text-center rounded-[3px]">
      <Inbox className="mx-auto size-6 text-muted" aria-hidden />
      <p className="mt-2 font-semibold text-navy">{title}</p>
      {message && <p className="mt-1 text-sm text-muted">{message}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

// ───────────── Dialog (native <dialog>: focus trap + Esc for free) ─────────────
export function Dialog({
  open,
  onClose,
  title,
  children,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className={cn(
        "m-auto w-[calc(100%-2rem)] rounded-sm border-2 border-navy p-0 brutal-shadow backdrop:bg-navy/60",
        wide ? "max-w-3xl" : "max-w-lg",
      )}
    >
      {open && (
        <div className="max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-white px-5 py-3">
            <h2 className="text-lg">{title}</h2>
            <button
              onClick={onClose}
              aria-label="Close"
              className="rounded p-1 hover:bg-navy/5"
            >
              <X className="size-5" />
            </button>
          </div>
          <div className="p-5">{children}</div>
        </div>
      )}
    </dialog>
  );
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = "Delete",
  loading = false,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  loading?: boolean;
}) {
  return (
    <Dialog open={open} onClose={onClose} title={title}>
      <div className="space-y-5">
        <p className="text-sm text-muted">{message}</p>
        <div className="flex justify-end gap-3">
          <Button variant="ghost" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            variant="danger"
            loading={loading}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

// ───────────── Pagination ─────────────
export function Pagination({
  meta,
  onPage,
}: {
  meta: { page: number; totalPages: number; total: number };
  onPage: (p: number) => void;
}) {
  if (meta.totalPages <= 1)
    return (
      <p className="text-sm text-muted">
        {meta.total} result{meta.total === 1 ? "" : "s"}
      </p>
    );
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="text-muted">
        {meta.total} results · page {meta.page} of {meta.totalPages}
      </span>
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={meta.page <= 1}
          onClick={() => onPage(meta.page - 1)}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={meta.page >= meta.totalPages}
          onClick={() => onPage(meta.page + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}

// ───────────── Photo with branded fallback ─────────────
/**
 * Shows a real photograph when one exists (uploaded through the admin, or placed in /public/images).
 * When none exists yet it shows a quiet branded panel — we never substitute stock photos or fake content.
 */
export function Photo({
  src,
  alt,
  className,
  icon,
}: {
  src?: string | null;
  alt: string;
  className?: string;
  icon?: ReactNode;
}) {
  const [failed, setFailed] = useFailed(src);
  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          "hatch relative flex items-center justify-center overflow-hidden text-gold/80",
          className,
        )}
      >
        {icon}
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={cn("object-cover", className)}
    />
  );
}
import { useState } from "react";
function useFailed(src?: string | null) {
  const [state, setState] = useState<{ src?: string | null; failed: boolean }>({
    src,
    failed: false,
  });
  if (state.src !== src) setState({ src, failed: false });
  return [state.failed, (v: boolean) => setState({ src, failed: v })] as const;
}

export function PageHeading({
  eyebrow,
  title,
  children,
}: {
  eyebrow?: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="max-w-3xl">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h1 className="mt-2 text-3xl sm:text-4xl lg:text-5xl leading-tight">
        {title}
      </h1>
      {children && (
        <div className="mt-4 text-lg text-muted leading-relaxed">
          {children}
        </div>
      )}
    </div>
  );
}
