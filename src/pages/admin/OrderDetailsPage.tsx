import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  MapPin,
  PackageCheck,
  Phone,
  ShieldCheck,
  Truck,
  XCircle,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import { getOrder, updateOrderStatus } from "../../api/orderApi";
import { MetricCard } from "../../components/admin/MetricCard";
import { StatusBadge } from "../../components/admin/StatusBadge";
import { useAuth } from "../../hooks/useAuth";
import type { Order } from "../../types/order";
import { formatCurrency, formatDate, formatNumber } from "../../utils/formatters";

const fulfillmentSteps = ["CONFIRMED", "SHIPPED", "DELIVERED"];

const statusActions = [
  {
    status: "CONFIRMED",
    label: "Confirm",
    icon: ShieldCheck,
  },
  {
    status: "SHIPPED",
    label: "Ship",
    icon: Truck,
  },
  {
    status: "DELIVERED",
    label: "Deliver",
    icon: CheckCircle2,
  },
  {
    status: "CANCELLED",
    label: "Cancel",
    icon: XCircle,
  },
];

function OrderDetailsPage() {
  const { uuid } = useParams();
  const auth = useAuth();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState("");
  const [error, setError] = useState("");

  const loadOrder = useCallback(async () => {
    if (!uuid) {
      setError("Order id is missing.");
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError("");

      const data = await getOrder(uuid, auth.accessToken!);

      setOrder(data);
    } catch (caughtError) {
      console.error(caughtError);
      setError("Order could not be loaded.");
    } finally {
      setIsLoading(false);
    }
  }, [auth.accessToken, uuid]);

  useEffect(() => {
    void Promise.resolve().then(loadOrder);
  }, [loadOrder]);

  const changeStatus = async (status: string) => {
    if (!uuid) {
      return;
    }

    try {
      setUpdatingStatus(status);
      setError("");

      await updateOrderStatus(uuid, status, auth.accessToken!);
      await loadOrder();
    } catch (caughtError) {
      console.error(caughtError);
      setError("Order status could not be updated.");
    } finally {
      setUpdatingStatus("");
    }
  };

  const itemCount = useMemo(
    () =>
      order?.items.reduce((total, item) => total + item.quantity, 0) ?? 0,
    [order],
  );

  if (isLoading && !order) {
    return (
      <div className="rounded-lg border border-zinc-200 bg-white px-5 py-12 text-center text-sm font-semibold text-zinc-500 shadow-sm shadow-zinc-200/60 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:shadow-black/20">
        Loading order...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => navigate("/orders")}
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 text-sm font-bold text-zinc-700 shadow-sm shadow-zinc-200/60 transition hover:border-zinc-300 hover:text-zinc-950 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:shadow-black/20 dark:hover:border-zinc-700 dark:hover:text-white dark:focus:ring-offset-zinc-950"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to orders
        </button>
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-200">
          {error || "Order was not found."}
        </div>
      </div>
    );
  }

  const normalizedStatus = order.status.toUpperCase();
  const activeStepIndex = fulfillmentSteps.indexOf(normalizedStatus);
  const isCancelled = normalizedStatus === "CANCELLED";

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <button
            type="button"
            onClick={() => navigate("/orders")}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 text-sm font-bold text-zinc-700 shadow-sm shadow-zinc-200/60 transition hover:border-zinc-300 hover:text-zinc-950 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:shadow-black/20 dark:hover:border-zinc-700 dark:hover:text-white dark:focus:ring-offset-zinc-950"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Orders
          </button>
          <p className="mt-5 text-sm font-bold text-emerald-700 dark:text-emerald-300">
            Order detail
          </p>
          <h2 className="mt-2 text-3xl font-black text-zinc-950 dark:text-white">
            {order.orderNumber}
          </h2>
          <p className="mt-2 max-w-2xl text-sm font-medium leading-6 text-zinc-600 dark:text-zinc-400">
            Customer, delivery, product, and fulfillment status in one view.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={order.status} />
          <span className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-bold text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300">
            {formatNumber(itemCount)} items
          </span>
        </div>
      </section>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-200">
          {error}
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          accent="emerald"
          caption="Order value"
          icon={PackageCheck}
          title="Total"
          value={formatCurrency(order.totalAmount)}
        />
        <MetricCard
          accent="cyan"
          caption="Delivery estimate"
          icon={Truck}
          title="Delivery"
          value={formatDate(order.estimatedDeliveryDate)}
        />
        <MetricCard
          accent="violet"
          caption={order.mobileNumber}
          icon={Phone}
          title="Customer"
          value={order.fullName}
        />
        <MetricCard
          accent={isCancelled ? "rose" : "zinc"}
          caption="Current fulfillment state"
          icon={isCancelled ? XCircle : ShieldCheck}
          title="Status"
          value={normalizedStatus}
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
        <div className="space-y-6">
          <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm shadow-zinc-200/60 dark:border-zinc-800 dark:bg-zinc-950 dark:shadow-black/20">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-black text-zinc-950 dark:text-white">
                  Customer
                </h3>
                <p className="mt-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">
                  Contact and delivery details
                </p>
              </div>
              <Phone
                className="h-5 w-5 text-emerald-600 dark:text-emerald-300"
                aria-hidden="true"
              />
            </div>

            <div className="mt-5 space-y-4 text-sm">
              <div>
                <p className="font-bold text-zinc-500 dark:text-zinc-400">
                  Name
                </p>
                <p className="mt-1 font-black text-zinc-950 dark:text-white">
                  {order.fullName}
                </p>
              </div>
              <div>
                <p className="font-bold text-zinc-500 dark:text-zinc-400">
                  Mobile
                </p>
                <p className="mt-1 font-black text-zinc-950 dark:text-white">
                  {order.mobileNumber}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm shadow-zinc-200/60 dark:border-zinc-800 dark:bg-zinc-950 dark:shadow-black/20">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-black text-zinc-950 dark:text-white">
                  Delivery address
                </h3>
                <p className="mt-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">
                  Destination for this order
                </p>
              </div>
              <MapPin
                className="h-5 w-5 text-cyan-600 dark:text-cyan-300"
                aria-hidden="true"
              />
            </div>

            <address className="mt-5 space-y-1 text-sm font-semibold not-italic leading-6 text-zinc-700 dark:text-zinc-300">
              <p>{order.addressLine1}</p>
              {order.addressLine2 && <p>{order.addressLine2}</p>}
              <p>
                {order.city}, {order.state}
              </p>
              <p>
                {order.country} - {order.postalCode}
              </p>
            </address>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm shadow-zinc-200/60 dark:border-zinc-800 dark:bg-zinc-950 dark:shadow-black/20">
            <div>
              <h3 className="text-lg font-black text-zinc-950 dark:text-white">
                Fulfillment
              </h3>
              <p className="mt-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">
                Current order progress
              </p>
            </div>

            <div className="mt-5 space-y-4">
              {fulfillmentSteps.map((step, index) => {
                const isComplete =
                  !isCancelled && activeStepIndex >= 0 && index <= activeStepIndex;
                const Icon = isComplete ? CheckCircle2 : Circle;

                return (
                  <div key={step} className="flex items-center gap-3">
                    <Icon
                      className={`h-5 w-5 ${
                        isComplete
                          ? "text-emerald-600 dark:text-emerald-300"
                          : "text-zinc-300 dark:text-zinc-700"
                      }`}
                      aria-hidden="true"
                    />
                    <span
                      className={`text-sm font-black ${
                        isComplete
                          ? "text-zinc-950 dark:text-white"
                          : "text-zinc-500 dark:text-zinc-400"
                      }`}
                    >
                      {step}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 grid gap-2 sm:grid-cols-2">
              {statusActions.map((action) => {
                const ActionIcon = action.icon;
                const isCurrent = normalizedStatus === action.status;
                const isBusy = updatingStatus === action.status;

                return (
                  <button
                    key={action.status}
                    type="button"
                    onClick={() => changeStatus(action.status)}
                    disabled={Boolean(updatingStatus) || isCurrent}
                    className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-3 text-sm font-bold transition focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-55 dark:focus:ring-offset-zinc-950 ${
                      action.status === "CANCELLED"
                        ? "border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 focus:ring-rose-500 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-300 dark:hover:bg-rose-900"
                        : "bg-zinc-950 text-white hover:bg-zinc-800 focus:ring-emerald-500 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
                    }`}
                  >
                    <ActionIcon className="h-4 w-4" aria-hidden="true" />
                    {isBusy ? "Updating" : action.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-zinc-200 bg-white shadow-sm shadow-zinc-200/60 dark:border-zinc-800 dark:bg-zinc-950 dark:shadow-black/20">
          <div className="border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
            <h3 className="text-lg font-black text-zinc-950 dark:text-white">
              Products
            </h3>
            <p className="mt-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">
              Items included in this order
            </p>
          </div>

          <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {order.items.map((item) => (
              <div
                key={item.productUuid}
                className="grid gap-4 p-5 sm:grid-cols-[88px_1fr_auto]"
              >
                <img
                  src={item.productImage}
                  alt={item.productName}
                  className="h-[88px] w-[88px] rounded-lg border border-zinc-200 object-cover dark:border-zinc-800"
                />
                <div className="min-w-0">
                  <h4 className="text-base font-black text-zinc-950 dark:text-white">
                    {item.productName}
                  </h4>
                  <p className="mt-2 text-sm font-semibold text-zinc-500 dark:text-zinc-400">
                    {formatCurrency(item.productPrice)} x{" "}
                    {formatNumber(item.quantity)}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-zinc-400 dark:text-zinc-500">
                    {item.productUuid}
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <p className="text-xs font-bold uppercase text-zinc-500 dark:text-zinc-400">
                    Subtotal
                  </p>
                  <p className="mt-1 text-lg font-black text-zinc-950 dark:text-white">
                    {formatCurrency(item.subTotal)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-zinc-200 px-5 py-4 dark:border-zinc-800">
            <span className="text-sm font-bold text-zinc-500 dark:text-zinc-400">
              Order total
            </span>
            <span className="text-xl font-black text-zinc-950 dark:text-white">
              {formatCurrency(order.totalAmount)}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}

export default OrderDetailsPage;
