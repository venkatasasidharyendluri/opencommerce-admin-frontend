import { useCallback, useEffect, useMemo, useState } from "react";
import { Eye, Filter, RefreshCw, Search, ShoppingBag, Truck } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { getOrders } from "../../api/orderApi";
import { MetricCard } from "../../components/admin/MetricCard";
import { StatusBadge } from "../../components/admin/StatusBadge";
import { useAuth } from "../../hooks/useAuth";
import type { Order } from "../../types/order";
import { formatCurrency, formatDate, formatNumber } from "../../utils/formatters";

const statusOptions = [
  "ALL",
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

function OrdersPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrders = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");

      const data = await getOrders(auth.accessToken!);

      setOrders(data);
    } catch (caughtError) {
      console.error(caughtError);
      setError("Orders could not be loaded.");
    } finally {
      setIsLoading(false);
    }
  }, [auth.accessToken]);

  useEffect(() => {
    void Promise.resolve().then(loadOrders);
  }, [loadOrders]);

  const filteredOrders = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesStatus =
        statusFilter === "ALL" ||
        order.status.toUpperCase() === statusFilter.toUpperCase();

      const matchesQuery =
        normalizedQuery.length === 0 ||
        order.orderNumber.toLowerCase().includes(normalizedQuery) ||
        order.fullName.toLowerCase().includes(normalizedQuery) ||
        order.mobileNumber.toLowerCase().includes(normalizedQuery);

      return matchesStatus && matchesQuery;
    });
  }, [orders, query, statusFilter]);

  const stats = useMemo(() => {
    const totalRevenue = orders.reduce(
      (total, order) => total + order.totalAmount,
      0,
    );
    const openOrders = orders.filter(
      (order) =>
        !["CANCELLED", "DELIVERED"].includes(order.status.toUpperCase()),
    );
    const shippedOrders = orders.filter(
      (order) => order.status.toUpperCase() === "SHIPPED",
    );

    return {
      openOrders,
      shippedOrders,
      totalRevenue,
    };
  }, [orders]);

  return (
    <div className="min-w-0 space-y-6">
      <section className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
            Fulfillment
          </p>
          <h2 className="mt-2 text-3xl font-black text-zinc-950 dark:text-white">
            Orders
          </h2>
          <p className="mt-2 max-w-2xl text-sm font-medium leading-6 text-zinc-600 dark:text-zinc-400">
            Track customer purchases, delivery dates, and fulfillment status.
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadOrders()}
          disabled={isLoading}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 text-sm font-bold text-zinc-700 shadow-sm shadow-zinc-200/60 transition hover:border-zinc-300 hover:text-zinc-950 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:opacity-60 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:shadow-black/20 dark:hover:border-zinc-700 dark:hover:text-white dark:focus:ring-offset-zinc-950"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Refresh
        </button>
      </section>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-200">
          {error}
        </div>
      )}

      <section className="grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          accent="emerald"
          caption={`${formatNumber(orders.length)} orders in total`}
          icon={ShoppingBag}
          title="Order Value"
          value={isLoading ? "Loading" : formatCurrency(stats.totalRevenue)}
        />
        <MetricCard
          accent="cyan"
          caption="Awaiting completion"
          icon={Filter}
          title="Open Orders"
          value={isLoading ? "Loading" : formatNumber(stats.openOrders.length)}
        />
        <MetricCard
          accent="violet"
          caption="Currently in transit"
          icon={Truck}
          title="Shipped"
          value={
            isLoading ? "Loading" : formatNumber(stats.shippedOrders.length)
          }
        />
        <MetricCard
          accent="zinc"
          caption="After search and filters"
          icon={Search}
          title="Visible"
          value={isLoading ? "Loading" : formatNumber(filteredOrders.length)}
        />
      </section>

      <section className="min-w-0 overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm shadow-zinc-200/60 dark:border-zinc-800 dark:bg-zinc-950 dark:shadow-black/20">
        <div className="grid gap-3 border-b border-zinc-200 p-4 md:grid-cols-[1fr_220px] dark:border-zinc-800">
          <label className="relative block">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
              aria-hidden="true"
            />
            <span className="sr-only">Search orders</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by order, customer, or mobile"
              className="min-h-11 w-full rounded-lg border border-zinc-200 bg-white pl-10 pr-3 text-sm font-semibold text-zinc-950 outline-none transition placeholder:text-zinc-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white dark:focus:border-emerald-400 dark:focus:ring-emerald-950"
            />
          </label>

          <label className="relative block">
            <span className="sr-only">Filter by status</span>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="min-h-11 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm font-bold text-zinc-950 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white dark:focus:border-emerald-400 dark:focus:ring-emerald-950"
            >
              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {status === "ALL" ? "All statuses" : status}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="max-w-full overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-zinc-50 text-xs font-bold uppercase text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400">
              <tr>
                <th className="px-5 py-3">Order</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Delivery</th>
                <th className="px-5 py-3">Items</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Total</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {filteredOrders.map((order) => (
                <tr
                  key={order.uuid}
                  className="transition hover:bg-zinc-50 dark:hover:bg-zinc-900/70"
                >
                  <td className="px-5 py-4">
                    <p className="font-black text-zinc-950 dark:text-white">
                      {order.orderNumber}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                      {order.uuid}
                    </p>
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-bold text-zinc-800 dark:text-zinc-200">
                      {order.fullName}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                      {order.mobileNumber}
                    </p>
                  </td>
                  <td className="px-5 py-4 font-semibold text-zinc-600 dark:text-zinc-400">
                    {formatDate(order.estimatedDeliveryDate)}
                  </td>
                  <td className="px-5 py-4 font-bold text-zinc-700 dark:text-zinc-300">
                    {formatNumber(order.items.length)}
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="px-5 py-4 text-right font-black text-zinc-950 dark:text-white">
                    {formatCurrency(order.totalAmount)}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => navigate(`/orders/${order.uuid}`)}
                      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-zinc-950 px-3 text-sm font-bold text-white transition hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 dark:focus:ring-offset-zinc-950"
                    >
                      <Eye className="h-4 w-4" aria-hidden="true" />
                      View
                    </button>
                  </td>
                </tr>
              ))}

              {!isLoading && filteredOrders.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-12 text-center text-sm font-semibold text-zinc-500 dark:text-zinc-400"
                  >
                    No orders match the current view.
                  </td>
                </tr>
              )}

              {isLoading && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-12 text-center text-sm font-semibold text-zinc-500 dark:text-zinc-400"
                  >
                    Loading orders...
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default OrdersPage;
