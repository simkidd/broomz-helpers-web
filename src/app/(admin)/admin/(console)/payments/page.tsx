"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { AdminTitle } from "@/components/admin/shell";
import { SearchBox, TableWrap, Td, Th } from "@/components/admin/search-box";
import { useAdminList } from "@/components/admin/use-list";
import {
  Button,
  Dialog,
  EmptyState,
  ErrorState,
  Field,
  Input,
  Pagination,
  Select,
  Skeleton,
  StatusBadge,
} from "@/components/ui";
import { ApiError } from "@/lib/api/client";
import { paymentsApi } from "@/lib/api/modules/payments.api";
import { useUser } from "@/hooks/use-user";
import { ADMIN_ROLES, type AdminPayment } from "@/lib/api/types";
import {
  fmtDateTime,
  formatKobo,
  formatNairaInput,
  nairaToKobo,
  titleCase,
} from "@/lib/format";

export default function PaymentsPage() {
  const { user } = useUser();
  const canRefund = !!user && ADMIN_ROLES.includes(user.role);
  const [status, setStatus] = useState("");
  const list = useAdminList<AdminPayment>("payments", "/admin/payments", {
    status: status || undefined,
  });
  const provider = useQuery({
    queryKey: ["paystack-status"],
    queryFn: () => paymentsApi.providerStatus(),
  });
  const [refund, setRefund] = useState<AdminPayment | null>(null);

  return (
    <>
      <AdminTitle title="Payments">
        {provider.data && (
          <span
            className={`self-start rounded-full px-3 py-1 text-xs font-semibold text-nowrap sm:self-auto ${!provider.data.configured ? "bg-red-100 text-red-900" : provider.data.mode === "live" ? "bg-emerald-100 text-emerald-900" : "bg-amber-100 text-amber-900"}`}
          >
            Paystack:{" "}
            {provider.data.configured
              ? `${provider.data.mode} mode`
              : "not configured"}
          </span>
        )}
        <SearchBox
          value={list.search}
          onChange={list.setSearch}
          placeholder="Reference, customer…"
        />
        <Select
          aria-label="Filter by status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            list.resetPage();
          }}
          className="w-full sm:w-44"
        >
          <option value="">All statuses</option>
          {[
            "SUCCESS",
            "PENDING",
            "FAILED",
            "PARTIALLY_REFUNDED",
            "REFUNDED",
          ].map((s) => (
            <option key={s} value={s}>
              {titleCase(s)}
            </option>
          ))}
        </Select>
      </AdminTitle>
      {list.isError ? (
        <ErrorState
          title="Couldn’t load payments"
          onRetry={() => list.refetch()}
        />
      ) : list.isLoading ? (
        <Skeleton className="h-64" />
      ) : list.data!.data.length === 0 ? (
        <EmptyState title="No payments found" />
      ) : (
        <>
          <TableWrap>
            <thead>
              <tr>
                <Th>Reference</Th>
                <Th>Order</Th>
                <Th>Type</Th>
                <Th className="text-right">Amount</Th>
                <Th>Status</Th>
                <Th>Date</Th>
                <Th className="text-right">Balance</Th>
                <Th />
              </tr>
            </thead>
            <tbody>
              {list.data!.data.map((p) => {
                const order = p.booking ?? p.productOrder;
                return (
                  <tr key={p.id}>
                    <Td className="font-mono text-xs">{p.reference}</Td>
                    <Td>
                      <span className="font-mono text-xs font-bold">
                        {order?.reference ?? "—"}
                      </span>
                      <span className="block text-xs text-muted">
                        {order?.contactName ?? "—"}
                      </span>
                    </Td>
                    <Td>{titleCase(p.type)}</Td>
                    <Td className="text-right tabular-nums">
                      {formatKobo(p.amountKobo)}
                      {p.amountRefundedKobo > 0 && (
                        <span className="block text-xs text-violet-700">
                          refunded {formatKobo(p.amountRefundedKobo)}
                        </span>
                      )}
                    </Td>
                    <Td>
                      <StatusBadge status={p.status} />
                    </Td>
                    <Td>{fmtDateTime(p.paidAt ?? p.createdAt)}</Td>
                    <Td className="text-right tabular-nums">
                      {p.booking && p.booking.quotedAmountKobo !== null
                        ? formatKobo(
                            Math.max(
                              0,
                              p.booking.quotedAmountKobo -
                                p.booking.amountPaidKobo,
                            ),
                          )
                        : "—"}
                    </Td>
                    <Td className="text-right">
                      {canRefund &&
                        (p.status === "SUCCESS" ||
                          p.status === "PARTIALLY_REFUNDED") && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setRefund(p)}
                          >
                            Refund
                          </Button>
                        )}
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </TableWrap>
          <div className="mt-4">
            <Pagination meta={list.data!.meta} onPage={list.setPage} />
          </div>
        </>
      )}
      <Dialog
        open={!!refund}
        onClose={() => setRefund(null)}
        title="Refund payment"
      >
        {refund && (
          <RefundForm
            p={refund}
            onDone={() => {
              setRefund(null);
              void list.refetch();
            }}
          />
        )}
      </Dialog>
    </>
  );
}

function RefundForm({ p, onDone }: { p: AdminPayment; onDone: () => void }) {
  const qc = useQueryClient();
  const remaining = p.amountKobo - p.amountRefundedKobo;
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const k = amount ? nairaToKobo(amount) : remaining;
  const err =
    k === null
      ? "Invalid amount"
      : k > remaining
        ? `Maximum ${formatKobo(remaining)}`
        : k <= 0
          ? "Enter an amount"
          : null;
  const m = useMutation({
    mutationFn: () =>
      paymentsApi.refund(p.id, {
        ...(amount ? { amountKobo: k } : {}),
        reason,
      }),
    onSuccess: () => {
      toast.success(
        "Refund submitted to Paystack. It completes when Paystack confirms.",
      );
      void qc.invalidateQueries({ queryKey: ["payments"] });
      onDone();
    },
    onError: (e: ApiError) => toast.error(e.message),
  });
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">
        Payment {p.reference} · {formatKobo(p.amountKobo)} · refundable{" "}
        {formatKobo(remaining)}
      </p>
      <Field
        label="Amount (₦)"
        help="Leave empty to refund the full remaining amount."
        error={err && amount ? err : undefined}
      >
        {(f) => (
          <Input
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(formatNairaInput(e.target.value))}
            {...f}
          />
        )}
      </Field>
      <Field label="Reason" required>
        {(f) => (
          <Input
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            {...f}
          />
        )}
      </Field>
      <div className="flex justify-end gap-3">
        <Button variant="ghost" onClick={onDone}>
          Cancel
        </Button>
        <Button
          variant="danger"
          disabled={!!err || reason.trim().length < 3}
          loading={m.isPending}
          onClick={() => m.mutate()}
        >
          Refund {k ? formatKobo(k) : ""}
        </Button>
      </div>
    </div>
  );
}
