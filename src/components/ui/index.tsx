"use client";

import Link from "next/link";
import Image from "next/image";
import { AlertTriangle, Eye, EyeOff, Inbox, Loader2, X } from "lucide-react";
import {
  forwardRef,
  useEffect,
  useId,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/format";
import type { BookingStatus, PaymentStatus } from "@/lib/api/types";

// ───────────── Button ─────────────
type Variant = "primary" | "gold" | "outline" | "ghost" | "danger" | "light";
const variants: Record<Variant, string> = {
  primary:
    "border-2 border-navy bg-navy text-white group-hover:translate-x-[3px] group-hover:translate-y-[3px]",
  gold: "border-2 border-navy bg-gold text-navy group-hover:translate-x-[3px] group-hover:translate-y-[3px]",
  outline: "border-2 border-navy bg-white text-navy hover:bg-[#dfe9ff]",
  light:
    "border-2 border-white bg-transparent text-white hover:bg-white hover:text-navy",
  ghost:
    "border-2 border-transparent text-navy hover:border-navy hover:bg-white",
  danger: "border-2 border-navy bg-red-600 text-white hover:bg-red-700",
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
  surfaceClassName?: string;
}

export function Button({
  variant = "primary",
  size = "md",
  loading,
  href,
  className,
  surfaceClassName,
  children,
  disabled,
  ...rest
}: BtnProps) {
  const shellClassName = cn(
    "group relative inline-grid rounded-none font-extrabold disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap",
    className,
  );
  const faceClassName = cn(
    "relative z-10 col-start-1 row-start-1 inline-flex items-center justify-center gap-2 rounded-none transition-[translate,background-color] duration-150 whitespace-nowrap",
    variants[variant],
    sizes[size],
    surfaceClassName,
  );
  const shadow =
    variant === "ghost" ? null : (
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 translate-x-[3px] translate-y-[3px] bg-navy"
      />
    );
  if (href)
    return (
      <Link href={href} className={shellClassName}>
        {shadow}
        <span className={faceClassName}>{children}</span>
      </Link>
    );
  return (
    <button className={shellClassName} disabled={disabled || loading} {...rest}>
      {shadow}
      <span className={faceClassName}>
        {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
        {children}
      </span>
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

export function PasswordInput({
  className,
  id,
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type">) {
  const generatedId = useId();
  const [visible, setVisible] = useState(false);
  const inputId = id ?? generatedId;

  return (
    <div className="relative">
      <Input
        {...props}
        id={inputId}
        type={visible ? "text" : "password"}
        className={cn("pr-11", className)}
      />
      <button
        type="button"
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        aria-controls={inputId}
        onClick={() => setVisible((value) => !value)}
        className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted hover:text-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
      >
        {visible ? (
          <EyeOff className="size-4" aria-hidden />
        ) : (
          <Eye className="size-4" aria-hidden />
        )}
      </button>
    </div>
  );
}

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
  label,
}: {
  status: BookingStatus | PaymentStatus | string;
  label?: string;
}) {
  return (
    <span
      className={cn(
        "inline-block border border-navy rounded-none px-2.5 py-1 text-xs font-extrabold whitespace-nowrap",
        statusTone[status] ?? "bg-white text-navy",
      )}
    >
      {label ??
        status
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

// ───────────── Dialog (portal overlay so toasts stay above the modal) ─────────────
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
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cn(
          "max-h-[90vh] w-full overflow-hidden rounded-sm border-2 border-navy bg-white p-0 brutal-shadow",
          wide ? "max-w-3xl" : "max-w-lg",
        )}
      >
        <div className="flex items-center justify-between border-b border-line bg-white px-5 py-3">
          <h2 id={titleId} className="text-lg">
            {title}
          </h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded p-1 hover:bg-navy/5"
          >
            <X className="size-5" />
          </button>
        </div>
        <div className="max-h-[calc(90vh-4rem)] overflow-y-auto overscroll-contain p-5">
          {children}
        </div>
      </div>
    </div>,
    document.body,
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
          <Button variant="danger" loading={loading} onClick={onConfirm}>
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
  sizes = "100vw",
  fit = "cover",
}: {
  src?: string | null;
  alt: string;
  className?: string;
  icon?: ReactNode;
  sizes?: string;
  fit?: "cover" | "contain";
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
  return (
    <div className={cn("relative", className)}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        unoptimized
        loading="lazy"
        onError={() => setFailed(true)}
        className={fit === "contain" ? "object-contain" : "object-cover"}
      />
    </div>
  );
}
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
