"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { SlotPicker } from "@/components/booking/slot-picker";
import {
  Button,
  Dialog,
  ErrorState,
  Field,
  Input,
  Select,
  Spinner,
  StatusBadge,
  Textarea,
} from "@/components/ui";
import { ApiError } from "@/lib/api/client";
import { bookingsApi } from "@/lib/api/modules/bookings.api";
import { availabilityApi } from "@/lib/api/modules/availability.api";
import { useUser } from "@/hooks/use-user";
import {
  MANAGEMENT_ROLES,
  type AdminBooking,
  type BookingStatus,
} from "@/lib/api/types";
import {
  fmtDate,
  fmtDateTime,
  fmtTime,
  formatKobo,
  formatNairaInput,
  koboToNairaInput,
  nairaToKobo,
  titleCase,
} from "@/lib/format";

type Mode = null | "approve" | "reject" | "cancel" | "reschedule" | "assign";
const key = (id: string) => ["admin-booking", id];

export function BookingDetailDialog({
  id,
  onClose,
}: {
  id: string | null;
  onClose: () => void;
}) {
  return (
    <Dialog open={!!id} onClose={onClose} title="Booking" wide>
      {id && <Body id={id} onClose={onClose} />}
    </Dialog>
  );
}

function Body({ id, onClose }: { id: string; onClose: () => void }) {
  const { user } = useUser();
  const qc = useQueryClient();
  const manage = !!user && MANAGEMENT_ROLES.includes(user.role);
  const [mode, setMode] = useState<Mode>(null);
  const q = useQuery({
    queryKey: key(id),
    queryFn: () => bookingsApi.adminGet(id),
  });

  const refresh = (b?: AdminBooking) => {
    if (b) qc.setQueryData(key(id), b);
    for (const k of ["admin-bookings", "calendar", "dashboard", "payments"])
      void qc.invalidateQueries({ queryKey: [k] });
    setMode(null);
  };
  const act = useMutation({
    mutationFn: ({ path, body }: { path: string; body?: object }) =>
      bookingsApi.adminAction(id, path, body),
    onSuccess: (b) => {
      toast.success("Booking updated");
      refresh(b);
    },
    onError: (e: ApiError) => toast.error(e.message),
  });

  if (q.isLoading) return <Spinner label="Loading booking" />;
  if (q.isError || !q.data)
    return (
      <ErrorState
        title="Couldn’t load this booking"
        message={(q.error as ApiError)?.message}
        onRetry={() => q.refetch()}
      />
    );
  const b = q.data;
  const can = (s: BookingStatus) => b.allowedTransitions?.includes(s);
  const addr = [b.addressLine, b.city, b.state].filter(Boolean).join(", ");

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-2xl font-bold text-navy">
            {b.reference}
          </p>
          <p className="text-muted">
            {b.service.name} · created {fmtDateTime(b.createdAt)}
          </p>
        </div>
        <StatusBadge status={b.status} />
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        <dl className="space-y-1 text-sm">
          <Pair k="Customer" v={b.contactName} />
          <Pair
            k="Phone"
            v={
              <a className="underline" href={`tel:${b.contactPhone}`}>
                {b.contactPhone}
              </a>
            }
          />
          {b.contactEmail && <Pair k="Email" v={b.contactEmail} />}
          <Pair
            k="When"
            v={
              b.scheduledStart
                ? `${fmtDate(b.scheduledStart)}, ${fmtTime(b.scheduledStart)}–${fmtTime(b.scheduledEnd)}`
                : "No slot"
            }
          />
          {addr && <Pair k="Location" v={addr} />}
          {b.locationNotes && <Pair k="Directions" v={b.locationNotes} />}
          <Pair
            k="Staff"
            v={
              b.assignments.length
                ? b.assignments
                    .map(
                      (a) =>
                        `${a.staffProfile.user.firstName} ${a.staffProfile.user.lastName}`,
                    )
                    .join(", ")
                : "Unassigned"
            }
          />
        </dl>
        <dl className="space-y-1 text-sm">
          <Pair k="Quotation" v={formatKobo(b.quotedAmountKobo)} />
          <Pair k="Deposit required" v={formatKobo(b.depositRequiredKobo)} />
          <Pair k="Paid" v={formatKobo(b.amountPaidKobo)} />
          <Pair k="Refunded" v={formatKobo(b.amountRefundedKobo)} />
          <Pair k="Balance" v={formatKobo(b.balanceKobo)} strong />
        </dl>
      </div>

      {(Object.keys(b.details).length > 0 ||
        b.items.length > 0 ||
        b.customerNotes) && (
        <section>
          <h3 className="mb-2 text-lg">Request</h3>
          <dl className="space-y-1 border-y border-line py-3 text-sm">
            {Object.entries(b.details).map(([k, v]) => (
              <Pair
                key={k}
                k={titleCase(
                  k
                    .replace(/([A-Z])/g, " $1")
                    .trim()
                    .replace(/ /g, "_"),
                )}
                v={Array.isArray(v) ? v.join(", ") : String(v)}
              />
            ))}
            {b.items.map((i) => (
              <Pair
                key={i.id}
                k={`${i.description} × ${i.quantity}`}
                v={formatKobo(i.totalKobo)}
              />
            ))}
            {b.customerNotes && <Pair k="Customer notes" v={b.customerNotes} />}
          </dl>
        </section>
      )}
      {(b.rejectionReason || b.cancellationReason) && (
        <p className="border-l-4 border-red-500 bg-red-50 p-3 text-sm">
          {b.rejectionReason ?? b.cancellationReason}
        </p>
      )}

      {/* Actions */}
      <section
        className="flex flex-wrap gap-2 border-y border-line py-4"
        aria-label="Actions"
      >
        {manage && can("UNDER_REVIEW") && (
          <Button
            size="sm"
            variant="outline"
            loading={act.isPending}
            onClick={() =>
              act.mutate({ path: "status", body: { status: "UNDER_REVIEW" } })
            }
          >
            Mark under review
          </Button>
        )}
        {manage && can("AWAITING_QUOTE") && (
          <Button
            size="sm"
            variant="outline"
            loading={act.isPending}
            onClick={() =>
              act.mutate({ path: "status", body: { status: "AWAITING_QUOTE" } })
            }
          >
            Awaiting quote
          </Button>
        )}
        {manage &&
          ["PENDING", "UNDER_REVIEW", "AWAITING_QUOTE"].includes(b.status) && (
            <Button size="sm" variant="gold" onClick={() => setMode("approve")}>
              Approve / quote
            </Button>
          )}
        {manage &&
          [
            "PENDING",
            "UNDER_REVIEW",
            "AWAITING_QUOTE",
            "AWAITING_PAYMENT",
          ].includes(b.status) && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setMode("reject")}
            >
              Reject
            </Button>
          )}
        {manage &&
          b.scheduledStart &&
          ["CONFIRMED", "ASSIGNED", "IN_PROGRESS"].includes(b.status) && (
            <Button
              size="sm"
              variant="primary"
              onClick={() => setMode("assign")}
            >
              Assign staff
            </Button>
          )}
        {manage &&
          b.scheduledStart &&
          !["IN_PROGRESS", "COMPLETED", "CANCELLED", "REJECTED"].includes(
            b.status,
          ) && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setMode("reschedule")}
            >
              Reschedule
            </Button>
          )}
        {can("IN_PROGRESS") && ["CONFIRMED", "ASSIGNED"].includes(b.status) && (
          <Button
            size="sm"
            variant="primary"
            loading={act.isPending}
            onClick={() =>
              act.mutate({ path: "status", body: { status: "IN_PROGRESS" } })
            }
          >
            Start job
          </Button>
        )}
        {can("COMPLETED") && (
          <Button
            size="sm"
            variant="primary"
            loading={act.isPending}
            onClick={() =>
              act.mutate({ path: "status", body: { status: "COMPLETED" } })
            }
          >
            Mark completed
          </Button>
        )}
        {manage && can("CANCELLED") && (
          <Button
            size="sm"
            variant="ghost"
            surfaceClassName="text-red-700"
            onClick={() => setMode("cancel")}
          >
            Cancel booking
          </Button>
        )}
        {!manage && !can("IN_PROGRESS") && !can("COMPLETED") && (
          <p className="text-sm text-muted">
            No actions available for this status.
          </p>
        )}
      </section>

      {mode === "approve" && (
        <ApproveForm
          b={b}
          pending={act.isPending}
          onSubmit={(body) => act.mutate({ path: "approve", body })}
          onCancel={() => setMode(null)}
        />
      )}
      {mode === "reject" && (
        <ReasonForm
          title="Reject booking"
          label="Reason (shown to the customer)"
          cta="Reject"
          min={3}
          pending={act.isPending}
          onSubmit={(reason) =>
            act.mutate({ path: "reject", body: { reason } })
          }
          onCancel={() => setMode(null)}
        />
      )}
      {mode === "cancel" && (
        <ReasonForm
          title="Cancel booking"
          label="Reason"
          cta="Cancel booking"
          pending={act.isPending}
          onSubmit={(reason) =>
            act.mutate({
              path: "cancel",
              body: { reason: reason || undefined },
            })
          }
          onCancel={() => setMode(null)}
        />
      )}
      {mode === "reschedule" && (
        <RescheduleForm
          b={b}
          pending={act.isPending}
          onSubmit={(start, reason) =>
            act.mutate({
              path: "reschedule",
              body: { scheduledStart: start, reason: reason || undefined },
            })
          }
          onCancel={() => setMode(null)}
        />
      )}
      {mode === "assign" && (
        <AssignForm b={b} onDone={refresh} onCancel={() => setMode(null)} />
      )}

      {manage && <Notes b={b} onAdded={() => void q.refetch()} />}

      <section>
        <h3 className="mb-2 text-lg">History</h3>
        <ol className="space-y-2 text-sm">
          {b.history?.map((h) => (
            <li key={h.id} className="flex flex-wrap gap-x-3">
              <span className="text-muted">{fmtDateTime(h.createdAt)}</span>
              <span className="font-medium">{titleCase(h.toStatus)}</span>
              <span className="text-muted">
                by {h.actorLabel}
                {h.note ? ` — ${h.note}` : ""}
              </span>
            </li>
          ))}
        </ol>
      </section>
      {b.payments && b.payments.length > 0 && (
        <section>
          <h3 className="mb-2 text-lg">Payments</h3>
          <ul className="divide-y divide-line border-y border-line text-sm">
            {b.payments.map((p) => (
              <li
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2"
              >
                <span>
                  <span className="font-mono text-xs">{p.reference}</span> ·{" "}
                  {titleCase(p.type)} · {formatKobo(p.amountKobo)}
                </span>
                <StatusBadge status={p.status} />
              </li>
            ))}
          </ul>
        </section>
      )}
      <div className="flex justify-end">
        <Button variant="ghost" onClick={onClose}>
          Close
        </Button>
      </div>
    </div>
  );
}

const Pair = ({
  k,
  v,
  strong,
}: {
  k: string;
  v: React.ReactNode;
  strong?: boolean;
}) => (
  <div className="flex justify-between gap-4">
    <dt className="text-muted">{k}</dt>
    <dd className={`text-right ${strong ? "font-semibold text-navy" : ""}`}>
      {v}
    </dd>
  </div>
);

function ApproveForm({
  b,
  pending,
  onSubmit,
  onCancel,
}: {
  b: AdminBooking;
  pending: boolean;
  onSubmit: (body: object) => void;
  onCancel: () => void;
}) {
  const [quote, setQuote] = useState(koboToNairaInput(b.quotedAmountKobo));
  const [deposit, setDeposit] = useState("");
  const [payment, setPayment] = useState(true);
  const [note, setNote] = useState("");
  const qk = nairaToKobo(quote);
  const dk = deposit ? nairaToKobo(deposit) : undefined;
  const err =
    payment && qk === null
      ? "Enter the quotation in naira, e.g. 25000"
      : deposit && dk === null
        ? "Invalid deposit amount"
        : dk && qk && dk > qk
          ? "Deposit cannot exceed the quotation"
          : null;
  return (
    <form
      className="space-y-4 border border-gold bg-gold/5 p-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (err) return;
        onSubmit({
          paymentRequired: payment,
          ...(qk ? { quotedAmountKobo: qk } : {}),
          ...(dk ? { depositRequiredKobo: dk } : {}),
          note: note || undefined,
        });
      }}
    >
      <h3 className="text-lg">Approve booking</h3>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={payment}
          onChange={(e) => setPayment(e.target.checked)}
          className="accent-[#071B3B]"
        />
        Request online payment from the customer
      </label>
      {payment && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Quotation total (₦)" required error={err ?? undefined}>
            {(p) => (
              <Input
                inputMode="decimal"
                value={quote}
                onChange={(e) => setQuote(formatNairaInput(e.target.value))}
                {...p}
              />
            )}
          </Field>
          <Field
            label="Deposit due now (₦)"
            help="Leave empty to use the service’s deposit rule, or full payment if none."
          >
            {(p) => (
              <Input
                inputMode="decimal"
                value={deposit}
                onChange={(e) => setDeposit(formatNairaInput(e.target.value))}
                {...p}
              />
            )}
          </Field>
        </div>
      )}
      {!payment && (
        <p className="text-sm text-muted">
          The booking will be confirmed without an online payment request.
        </p>
      )}
      <Field label="Note (optional)">
        {(p) => (
          <Input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            {...p}
          />
        )}
      </Field>
      <div className="flex gap-2">
        <Button type="submit" variant="gold" loading={pending} disabled={!!err}>
          Approve
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Back
        </Button>
      </div>
    </form>
  );
}

function ReasonForm({
  title,
  label,
  cta,
  min = 0,
  pending,
  onSubmit,
  onCancel,
}: {
  title: string;
  label: string;
  cta: string;
  min?: number;
  pending: boolean;
  onSubmit: (r: string) => void;
  onCancel: () => void;
}) {
  const [reason, setReason] = useState("");
  return (
    <form
      className="space-y-4 border border-line bg-paper p-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (reason.trim().length >= min) onSubmit(reason.trim());
      }}
    >
      <h3 className="text-lg">{title}</h3>
      <Field label={label} required={min > 0}>
        {(p) => (
          <Textarea
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            {...p}
          />
        )}
      </Field>
      <div className="flex gap-2">
        <Button
          type="submit"
          variant="danger"
          loading={pending}
          disabled={reason.trim().length < min}
        >
          {cta}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Back
        </Button>
      </div>
    </form>
  );
}

function RescheduleForm({
  b,
  pending,
  onSubmit,
  onCancel,
}: {
  b: AdminBooking;
  pending: boolean;
  onSubmit: (start: string, reason: string) => void;
  onCancel: () => void;
}) {
  const [slot, setSlot] = useState<{ date: string; start: string } | null>(
    null,
  );
  const [reason, setReason] = useState("");
  return (
    <div className="space-y-4 border border-line bg-paper p-4">
      <h3 className="text-lg">Reschedule</h3>
      <p className="text-sm text-muted">
        Any staff assigned will be released and must be re-assigned.
      </p>
      <SlotPicker
        serviceSlug={b.service.slug}
        value={slot}
        onChange={setSlot}
      />
      <Field label="Reason (optional)">
        {(p) => (
          <Input
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            {...p}
          />
        )}
      </Field>
      <div className="flex gap-2">
        <Button
          disabled={!slot}
          loading={pending}
          onClick={() => onSubmit(slot!.start, reason)}
        >
          Reschedule
        </Button>
        <Button variant="ghost" onClick={onCancel}>
          Back
        </Button>
      </div>
    </div>
  );
}

function AssignForm({
  b,
  onDone,
  onCancel,
}: {
  b: AdminBooking;
  onDone: (b: AdminBooking) => void;
  onCancel: () => void;
}) {
  const [sel, setSel] = useState<string[]>([]);
  const staff = useQuery({
    queryKey: ["available-staff", b.id],
    queryFn: () =>
      availabilityApi.availableStaff(b.id) as Promise<
        {
          staffProfileId: string;
          name: string;
          available: boolean;
          reason?: string;
        }[]
      >,
  });
  const assign = useMutation({
    mutationFn: () => bookingsApi.adminAssign(b.id, sel),
    onSuccess: (r) => {
      toast.success("Staff assigned");
      onDone(r);
    },
    onError: (e: ApiError) => toast.error(e.message),
  });
  const unassign = useMutation({
    mutationFn: (aid: string) => bookingsApi.adminUnassign(b.id, aid),
    onSuccess: (r) => {
      toast.success("Staff unassigned");
      onDone(r);
    },
    onError: (e: ApiError) => toast.error(e.message),
  });
  return (
    <div className="space-y-4 border border-line bg-paper p-4">
      <h3 className="text-lg">Assign staff</h3>
      {b.assignments.length > 0 && (
        <ul className="text-sm">
          {b.assignments.map((a) => (
            <li key={a.id} className="flex items-center justify-between py-1">
              {a.staffProfile.user.firstName} {a.staffProfile.user.lastName}
              <Button
                size="sm"
                variant="ghost"
                surfaceClassName="text-red-700"
                loading={unassign.isPending}
                onClick={() => unassign.mutate(a.id)}
              >
                Remove
              </Button>
            </li>
          ))}
        </ul>
      )}
      {staff.isLoading ? (
        <Spinner />
      ) : staff.isError ? (
        <ErrorState title="Couldn’t load staff" />
      ) : (
        <ul className="space-y-1">
          {staff
            .data!.filter(
              (s) =>
                !b.assignments.some(
                  (a) => a.staffProfileId === s.staffProfileId,
                ),
            )
            .map((s) => (
              <li key={s.staffProfileId}>
                <label
                  className={`flex items-center gap-3 border border-line bg-white px-3 py-2 text-sm ${s.available ? "" : "opacity-60"}`}
                >
                  <input
                    type="checkbox"
                    disabled={!s.available}
                    checked={sel.includes(s.staffProfileId)}
                    onChange={(e) =>
                      setSel(
                        e.target.checked
                          ? [...sel, s.staffProfileId]
                          : sel.filter((x) => x !== s.staffProfileId),
                      )
                    }
                    className="accent-[#071B3B]"
                  />
                  <span className="flex-1">{s.name}</span>
                  {!s.available && (
                    <span className="text-xs text-red-700">{s.reason}</span>
                  )}
                </label>
              </li>
            ))}
          {staff.data!.length === 0 && (
            <li className="text-sm text-muted">
              No bookable staff yet. Add staff under Staff.
            </li>
          )}
        </ul>
      )}
      <div className="flex gap-2">
        <Button
          disabled={sel.length === 0}
          loading={assign.isPending}
          onClick={() => assign.mutate()}
        >
          Assign selected
        </Button>
        <Button variant="ghost" onClick={onCancel}>
          Back
        </Button>
      </div>
    </div>
  );
}

function Notes({ b, onAdded }: { b: AdminBooking; onAdded: () => void }) {
  const [body, setBody] = useState("");
  const add = useMutation({
    mutationFn: () => bookingsApi.adminAction(b.id, "notes", { body }),
    onSuccess: () => {
      setBody("");
      onAdded();
      toast.success("Note added");
    },
    onError: (e: ApiError) => toast.error(e.message),
  });
  return (
    <section>
      <h3 className="mb-2 text-lg">
        Internal notes{" "}
        <span className="text-sm font-normal text-muted">
          (never shown to customers)
        </span>
      </h3>
      <ul className="mb-3 space-y-2 text-sm">
        {b.notes?.map((n) => (
          <li key={n.id} className="border-l-2 border-gold bg-white p-2">
            <p>{n.body}</p>
            <p className="text-xs text-muted">
              {n.author.firstName} · {fmtDateTime(n.createdAt)}
            </p>
          </li>
        ))}
      </ul>
      <div className="flex gap-2">
        <label className="sr-only" htmlFor="note">
          Add a note
        </label>
        <Input
          id="note"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Add a note…"
        />
        <Button
          variant="outline"
          disabled={!body.trim()}
          loading={add.isPending}
          onClick={() => add.mutate()}
        >
          Add
        </Button>
      </div>
    </section>
  );
}
void Select;
