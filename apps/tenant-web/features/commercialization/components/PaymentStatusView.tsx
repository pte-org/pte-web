"use client";

import { useState, type ReactElement } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Alert, Button, CheckCircleIcon, ConfirmDialog } from "@pte/ui";
import { useOrderQuery, useTenantPlansQuery, useCancelOrder } from "../api";
import { BILLING_TEXT as T, PAYMENT_STATE_MESSAGES } from "../constants";
import { BillingPanel } from "./BillingPanel";
import { BillingStatusBadge } from "./BillingStatusBadge";

export const PaymentStatusView = (): ReactElement => {
  const searchParams = useSearchParams();
  const selectedOrderId = searchParams.get("orderId");
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const exactOrderQuery = useOrderQuery(selectedOrderId, Boolean(selectedOrderId));
  const { data: plans = [] } = useTenantPlansQuery();
  const { mutate: cancelOrderMutate, isPending: isCancelling, error: cancelError } = useCancelOrder();
  const order = exactOrderQuery.data;
  const isLoading = exactOrderQuery.isLoading;
  const isError = exactOrderQuery.isError;
  const planName = order
    ? (plans.find((plan) => plan.publicId === order.planId)?.name ?? T.EXAM_PACKAGES)
    : T.EXAM_PACKAGES;

  const handleCancelClick = (): void => {
    setShowCancelConfirm(true);
  };

  const handleConfirmCancel = (): void => {
    if (!order?.publicId) return;
    cancelOrderMutate(order.publicId, {
      onSuccess: () => {
        setShowCancelConfirm(false);
      },
    });
  };

  return (
    <div className="flex flex-col gap-5">
      {isError && <Alert tone="error">{T.PAYMENT_STATUS_ERROR}</Alert>}
      {isLoading && <p className="text-sm text-slate-500">{T.LOADING_PAYMENT_STATUS}</p>}
      {!isLoading && !order && (
        <Alert tone="info">{selectedOrderId ? T.ORDER_UNAVAILABLE : T.NO_ORDER_SELECTED}</Alert>
      )}
      {order && (
        <BillingPanel
          title={T.ORDER(order.orderCode)}
          subtitle={T.ORDER_PLAN_SUBTITLE(
            planName,
            Number(order.amount).toLocaleString(),
            order.currency,
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">
            <div className="flex items-center gap-3">
              <BillingStatusBadge status={order.status} />
              {order.status === "PENDING" && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleCancelClick}
                  disabled={isCancelling}
                  isLoading={isCancelling}
                  loadingText={T.CANCELLING_ORDER}
                >
                  {T.CANCEL_ORDER}
                </Button>
              )}
            </div>
            <span className="text-sm text-slate-500">
              {T.CREATED(new Date(order.createdAt).toLocaleString())}
            </span>
          </div>
          <div className="mt-6 flex items-start gap-3">
            <CheckCircleIcon
              className={`mt-0.5 h-5 w-5 shrink-0 ${
                order.status === "CANCELLED" || order.status === "EXPIRED"
                  ? "text-rose-600"
                  : "text-emerald-600"
              }`}
            />
            <p className="text-sm leading-6 text-slate-600">
              {PAYMENT_STATE_MESSAGES[order.status] ?? T.PAYMENT_PROCESSING}
            </p>
          </div>
          {cancelError ? <Alert className="mt-5" tone="error">{T.ORDER_ERROR}</Alert> : null}
          {order.status === "PENDING" && (
            <Alert className="mt-5" tone="info">
              {T.PENDING_STATUS_NOTICE}
            </Alert>
          )}
          {order.status === "PAID" && (
            <Alert className="mt-5" tone="success">
              {T.PAYMENT_CONFIRMED}
            </Alert>
          )}
          {(order.status === "CANCELLED" || order.status === "EXPIRED") && (
            <Link
              href={`/host/checkout?planId=${encodeURIComponent(order.planId)}`}
              className="mt-5 inline-flex text-sm font-semibold text-action hover:underline"
            >
              {T.TRY_CHECKOUT_AGAIN}
            </Link>
          )}
          <ConfirmDialog
            open={showCancelConfirm}
            title={T.CANCEL_ORDER}
            description={T.CANCEL_ORDER_CONFIRM_DESC}
            confirmLabel={T.CANCEL_ORDER}
            cancelLabel={T.CANCEL}
            isConfirming={isCancelling}
            onConfirm={handleConfirmCancel}
            onClose={() => setShowCancelConfirm(false)}
            tone="danger"
          />
        </BillingPanel>
      )}
    </div>
  );
};
