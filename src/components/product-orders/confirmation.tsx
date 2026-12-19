"use client";

import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Button, ErrorState, Spinner, StatusBadge } from "@/components/ui";
import { ApiError } from "@/lib/api/client";
import { paymentsApi } from "@/lib/api/modules/payments.api";
import { formatKobo } from "@/lib/format";

export function ProductOrderPaymentConfirmation() {
  const searchParams = useSearchParams();
  const paymentReference =
    searchParams.get("trxref") ?? searchParams.get("reference");
  const orderReference = searchParams.get("order");
  const payment = useQuery({
    queryKey: ["product-order-payment", paymentReference],
    enabled: !!paymentReference,
    retry: 1,
    queryFn: () => paymentsApi.verify(paymentReference!),
  });

  if (!paymentReference)
    return (
      <ErrorState
        title="No payment reference found"
        message="Use the product order link to start checkout."
      />
    );
  if (payment.isLoading)
    return <Spinner label="Confirming your payment with Paystack" />;
  if (payment.isError)
    return (
      <ErrorState
        title="We couldn’t confirm your payment yet"
        message={`${(payment.error as ApiError).message} If you were charged, don’t pay again; contact us with your order reference.`}
        onRetry={() => void payment.refetch()}
      />
    );
  const data = payment.data;
  if (!data)
    return <Spinner label="Confirming your payment with Paystack" />;
  if (!data.productOrder)
    return (
      <ErrorState
        title="Payment is not linked to a product order"
        message="Contact us with your payment reference."
      />
    );

  const paid =
    data.status === "SUCCESS" ||
    data.status === "PARTIALLY_REFUNDED" ||
    data.status === "REFUNDED";
  const pending =
    data.status === "PENDING" ||
    data.status === "ABANDONED";
  const resolvedOrderReference =
    data.productOrder.reference ?? orderReference;
  const orderDetailsUrl = resolvedOrderReference
    ? `/product-orders/track?reference=${encodeURIComponent(resolvedOrderReference)}`
    : "/product-orders/track";

  return (
    <section
      role={paid ? "status" : pending ? "status" : "alert"}
      className={`border p-6 sm:p-8 ${
        paid
          ? "border-emerald-200 bg-emerald-50"
          : pending
            ? "border-amber-200 bg-amber-50"
            : "border-red-200 bg-red-50"
      }`}
    >
      {paid ? (
        <CheckCircle2 className="size-8 text-emerald-700" aria-hidden />
      ) : pending ? (
        <Clock className="size-8 text-amber-700" aria-hidden />
      ) : (
        <XCircle className="size-8 text-red-700" aria-hidden />
      )}
      <h1 className="mt-2 text-3xl">
        {paid
          ? "Payment confirmed"
          : pending
            ? "Payment not confirmed yet"
            : "Payment unsuccessful"}
      </h1>
      <p className="mt-2 text-muted">
        Order reference:{" "}
        <strong>{data.productOrder.reference ?? orderReference}</strong>
      </p>
      {paid ? (
        <p className="mt-2 text-muted">
          We received {formatKobo(data.amountKobo)}. Your order is
          confirmed.
        </p>
      ) : pending ? (
        <p className="mt-2 text-muted">
          If you were charged, don’t pay again. Refresh shortly or contact us
          with your order reference.
        </p>
      ) : (
        <p className="mt-2 text-muted">
          {data.gatewayResponse ?? "No payment was confirmed."}
        </p>
      )}
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <StatusBadge status={data.status} />
        <Button href={orderDetailsUrl} variant="outline">
          View order details
        </Button>
        {pending && (
          <Button
            variant="ghost"
            onClick={() => void payment.refetch()}
            loading={payment.isFetching}
          >
            Check again
          </Button>
        )}
      </div>
    </section>
  );
}
