"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { AdminTitle } from "@/components/admin/shell";
import { SearchBox, TableWrap, Td, Th } from "@/components/admin/search-box";
import {
  Button,
  ConfirmDialog,
  Dialog,
  EmptyState,
  ErrorState,
  Field,
  Input,
  Pagination,
  Select,
  Skeleton,
  StatusBadge,
  Textarea,
} from "@/components/ui";
import { ApiError } from "@/lib/api/client";
import { productOrdersApi } from "@/lib/api/modules/product-orders.api";
import type { AdminProductOrder, ProductOrderStatus } from "@/lib/api/types";
import {
  formatKobo,
  formatNairaInput,
  fmtDate,
  fmtDateTime,
  koboToNairaInput,
  nairaToKobo,
  productOrderStatusLabel,
  titleCase,
} from "@/lib/format";

const STATUSES: ProductOrderStatus[] = [
  "PENDING",
  "UNDER_REVIEW",
  "AWAITING_CUSTOMER",
  "CONFIRMED",
  "FULFILLED",
  "CANCELLED",
  "REJECTED",
];

export default function ProductOrdersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<ProductOrderStatus | "">("");
  const [open, setOpen] = useState<AdminProductOrder | null>(null);
  const queryClient = useQueryClient();
  const orders = useQuery({
    queryKey: ["admin-product-orders", page, search, status],
    queryFn: () =>
      productOrdersApi.adminList({
        page,
        limit: 15,
        search: search || undefined,
        status: status || undefined,
      }),
    placeholderData: keepPreviousData,
  });

  return (
    <>
      <AdminTitle title="Product orders">
        <SearchBox
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Reference, name, phone…"
        />
      </AdminTitle>
      <div className="mb-4">
        <Select
          aria-label="Filter by status"
          value={status}
          onChange={(event) => {
            const value = event.target.value;
            setStatus(STATUSES.find((candidate) => candidate === value) ?? "");
            setPage(1);
          }}
          className="w-full sm:w-56"
        >
          <option value="">All statuses</option>
          {STATUSES.map((value) => (
            <option key={value} value={value}>
              {titleCase(value.replaceAll("_", " "))}
            </option>
          ))}
        </Select>
      </div>
      {orders.isError ? (
        <ErrorState
          title="Couldn’t load product orders"
          onRetry={() => void orders.refetch()}
        />
      ) : orders.isLoading ? (
        <Skeleton className="h-64" />
      ) : orders.data!.data.length === 0 ? (
        <EmptyState title="No product orders found" />
      ) : (
        <>
          <TableWrap>
            <thead>
              <tr>
                <Th>Reference</Th>
                <Th>Customer</Th>
                <Th>Items</Th>
                <Th>Status</Th>
                <Th>Final quote</Th>
                <Th>Received</Th>
              </tr>
            </thead>
            <tbody>
              {orders.data!.data.map((order) => (
                <tr
                  key={order.id}
                  tabIndex={0}
                  className="cursor-pointer hover:bg-paper focus:bg-paper"
                  onClick={() => setOpen(order)}
                  onKeyDown={(event) => event.key === "Enter" && setOpen(order)}
                >
                  <Td className="font-mono text-xs font-bold">
                    {order.reference}
                  </Td>
                  <Td>
                    {order.contactName}
                    <span className="block text-xs text-muted">
                      {order.contactPhone}
                    </span>
                  </Td>
                  <Td>
                    {order.items.map((item) => item.description).join(", ")}
                  </Td>
                  <Td>
                    <StatusBadge
                      status={order.status}
                      label={productOrderStatusLabel(
                        order.status,
                        order.paymentStatus,
                      )}
                    />
                  </Td>
                  <Td>{formatKobo(order.quotedAmountKobo)}</Td>
                  <Td>{fmtDateTime(order.createdAt)}</Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
          <div className="mt-4">
            <Pagination meta={orders.data!.meta} onPage={setPage} />
          </div>
        </>
      )}
      <Dialog
        open={!!open}
        onClose={() => setOpen(null)}
        title="Product order request"
        wide
      >
        {open && (
          <OrderDetail
            key={open.id}
            order={open}
            onSaved={async () => {
              setOpen(null);
              await queryClient.invalidateQueries({
                queryKey: ["admin-product-orders"],
              });
            }}
          />
        )}
      </Dialog>
    </>
  );
}

function OrderDetail({
  order,
  onSaved,
}: {
  order: AdminProductOrder;
  onSaved: () => void;
}) {
  const [status, setStatus] = useState<ProductOrderStatus>(order.status);
  const [quote, setQuote] = useState(koboToNairaInput(order.quotedAmountKobo));
  const [notes, setNotes] = useState(order.adminNotes ?? "");
  const [formError, setFormError] = useState("");
  const [confirmStatus, setConfirmStatus] = useState(false);
  const queryClient = useQueryClient();
  const update = useMutation({
    mutationFn: (input: {
      status: ProductOrderStatus;
      quotedAmountKobo: number | null;
      adminNotes: string | null;
    }) => productOrdersApi.adminUpdate(order.id, input),
    onSuccess: async () => {
      toast.success("Product order updated");
      await queryClient.invalidateQueries({
        queryKey: ["admin-product-orders"],
      });
      await onSaved();
    },
    onError: (error) => {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Couldn’t update the product order.",
      );
    },
  });

  const submit = async () => {
    const quotedAmountKobo = quote.trim() ? nairaToKobo(quote) : null;
    if (quote.trim() && quotedAmountKobo === null) {
      setFormError("Enter a valid quote in naira.");
      return;
    }
    if (status === "AWAITING_CUSTOMER" && quotedAmountKobo === null) {
      setFormError("Enter the final quote before sending it to the customer.");
      return;
    }
    setFormError("");
    if (
      status !== order.status &&
      (status === "CANCELLED" || status === "REJECTED")
    ) {
      setConfirmStatus(true);
      return;
    }
    save(quotedAmountKobo);
  };

  const save = (quotedAmountKobo: number | null) => {
    update.mutate({
      status,
      quotedAmountKobo,
      adminNotes: notes || null,
    });
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="font-mono text-sm font-bold text-navy">
          {order.reference}
        </p>
        <p className="mt-1 text-sm">
          {order.contactName} · {order.contactPhone}
          {order.contactEmail ? ` · ${order.contactEmail}` : ""}
        </p>
        <p className="mt-1 text-xs text-muted">
          {fmtDateTime(order.createdAt)}
          {order.paymentMethod && (
            <>
              {" "}
              · Method:{" "}
              {order.paymentMethod === "BANK_TRANSFER"
                ? "Bank transfer"
                : "Paystack"}
            </>
          )}
          {order.paymentStatus && (
            <>
              {" "}
              · Payment:{" "}
              {titleCase(order.paymentStatus.replaceAll("_", " "))}
            </>
          )}
          {order.amountRefundedKobo > 0 && (
            <> · Refunded: {formatKobo(order.amountRefundedKobo)}</>
          )}
        </p>
      </div>
      <section>
        <h2 className="font-semibold">Requested items</h2>
        <ul className="mt-2 divide-y divide-line border-y border-line">
          {order.items.map((item, index) => (
            <li
              key={`${item.description}-${index}`}
              className="flex justify-between gap-4 py-3 text-sm"
            >
              <span>
                {item.description} × {item.quantity}
              </span>
              <span>{formatKobo(item.totalKobo)}</span>
            </li>
          ))}
        </ul>
      </section>
      {order.customerNotes && (
        <p className="whitespace-pre-line border-l-4 border-gold bg-paper p-4 text-sm">
          {order.customerNotes}
        </p>
      )}
      <section>
        <h2 className="font-semibold">Delivery details</h2>
        <p className="mt-2 text-sm">
          {[order.deliveryAddress, order.deliveryCity, order.deliveryState]
            .filter(Boolean)
            .join(", ")}
        </p>
        {order.deliveryDate && (
          <p className="mt-1 text-sm text-muted">
            Preferred delivery date: {fmtDate(order.deliveryDate)}
          </p>
        )}
        {order.shippingOption && (
          <p className="mt-1 text-sm text-muted">
            Shipping: {titleCase(order.shippingOption.replaceAll("_", " "))} (
            {order.shippingKobo === 0 ? "Free" : formatKobo(order.shippingKobo)})
          </p>
        )}
        {order.deliveryNotes && (
          <p className="mt-1 whitespace-pre-line text-sm text-muted">
            {order.deliveryNotes}
          </p>
        )}
      </section>
      <Field label="Status">
        {(props) => (
          <Select
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as ProductOrderStatus)
            }
            {...props}
          >
            {STATUSES.map((value) => (
              <option key={value} value={value}>
                {productOrderStatusLabel(value)}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <Field
        label="Final quote (₦)"
        help="The catalog prices are indicative; enter the agreed final total."
      >
        {(props) => (
          <Input
            inputMode="decimal"
            value={quote}
            onChange={(event) => setQuote(formatNairaInput(event.target.value))}
            {...props}
          />
        )}
      </Field>
      <Field label="Internal notes">
        {(props) => (
          <Textarea
            rows={3}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            {...props}
          />
        )}
      </Field>
      {formError && (
        <p role="alert" className="text-sm text-red-700">
          {formError}
        </p>
      )}
      <div className="flex justify-end">
        <Button
          variant="gold"
          loading={update.isPending}
          onClick={() => void submit()}
        >
          Save order
        </Button>
      </div>
      <ConfirmDialog
        open={confirmStatus}
        onClose={() => setConfirmStatus(false)}
        onConfirm={() => {
          setConfirmStatus(false);
          const quotedAmountKobo = quote.trim() ? nairaToKobo(quote) : null;
          save(quotedAmountKobo);
        }}
        title={`${titleCase(status)} this request?`}
        message={`This will mark ${order.reference} as ${titleCase(status).toLowerCase()}.`}
        confirmLabel={`Mark ${titleCase(status)}`}
        loading={update.isPending}
      />
    </div>
  );
}
