import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Boxes,
  PackageCheck,
  ShoppingBag,
  Tags,
  TrendingUp,
} from "lucide-react";
import { Link } from "react-router-dom";

import { getCategories } from "../../api/categoryApi";
import { getOrders } from "../../api/orderApi";
import { getProducts } from "../../api/productApi";
import { MetricCard } from "../../components/admin/MetricCard";
import { useAuth } from "../../hooks/useAuth";
import type { Category } from "../../types/category";
import type { Order } from "../../types/order";
import type { Product } from "../../types/product";
import { formatCurrency, formatDate, formatNumber } from "../../utils/formatters";

const orderStatusClasses: Record<string, string> = {
  CANCELLED: "text-rose-600 dark:text-rose-300",
  CONFIRMED: "text-sky-600 dark:text-sky-300",
  DELIVERED: "text-emerald-600 dark:text-emerald-300",
  PENDING: "text-amber-600 dark:text-amber-300",
  SHIPPED: "text-cyan-600 dark:text-cyan-300",
};

const formatStatusLabel = (status: string) =>
  status
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

function DashboardPage() {
  const auth = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setIsLoading(true);
        setError("");

        const [ordersResult, productsResult, categoriesResult] =
          await Promise.allSettled([
            getOrders(auth.accessToken!),
            getProducts(),
            getCategories(),
          ]);

        if (ordersResult.status === "fulfilled") {
          setOrders(ordersResult.value);
        }

        if (productsResult.status === "fulfilled") {
          setProducts(productsResult.value);
        }

        if (categoriesResult.status === "fulfilled") {
          setCategories(categoriesResult.value);
        }

        if (
          ordersResult.status === "rejected" ||
          productsResult.status === "rejected" ||
          categoriesResult.status === "rejected"
        ) {
          setError("Some dashboard data could not be loaded.");
        }
      } catch (caughtError) {
        console.error(caughtError);
        setError("Dashboard data could not be loaded.");
      } finally {
        setIsLoading(false);
      }
    };

    loadDashboard();
  }, [auth.accessToken]);

  const stats = useMemo(() => {
    const revenueOrders = orders.filter(
      (order) => order.status.toUpperCase() !== "CANCELLED",
    );
    const totalRevenue = revenueOrders.reduce(
      (total, order) => total + order.totalAmount,
      0,
    );
    const openOrders = orders.filter(
      (order) =>
        !["CANCELLED", "DELIVERED"].includes(order.status.toUpperCase()),
    );
    const activeProducts = products.filter((product) => product.active);
    const lowStockProducts = products.filter(
      (product) => product.active && product.stock <= 5,
    );
    const activeCategories = categories.filter((category) => category.active);

    return {
      activeCategories,
      activeProducts,
      lowStockProducts,
      openOrders,
      revenueOrders,
      totalRevenue,
    };
  }, [categories, orders, products]);

  const recentOrders = orders.slice(0, 5);
  const lowStockPreview = stats.lowStockProducts.slice(0, 4);

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
            Commerce operations
          </p>
          <h2 className="mt-2 text-3xl font-black text-zinc-950 dark:text-white">
            Dashboard
          </h2>
          <p className="mt-2 max-w-2xl text-sm font-medium leading-6 text-zinc-600 dark:text-zinc-400">
            Live store health across orders, catalog, stock, and revenue.
          </p>
        </div>
        <Link
          to="/orders"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-zinc-950 px-4 text-sm font-bold text-white transition hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 dark:focus:ring-offset-zinc-950"
        >
          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          View orders
        </Link>
      </section>

      {error && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200">
          {error}
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          accent="emerald"
          caption={`${formatNumber(stats.revenueOrders.length)} revenue orders`}
          icon={TrendingUp}
          title="Revenue"
          value={isLoading ? "Loading" : formatCurrency(stats.totalRevenue)}
        />
        <MetricCard
          accent="cyan"
          caption={`${formatNumber(stats.openOrders.length)} need progress`}
          icon={ShoppingBag}
          title="Open Orders"
          value={isLoading ? "Loading" : formatNumber(stats.openOrders.length)}
        />
        <MetricCard
          accent="violet"
          caption={`${formatNumber(products.length)} catalog items`}
          icon={Boxes}
          title="Active Products"
          value={
            isLoading ? "Loading" : formatNumber(stats.activeProducts.length)
          }
        />
        <MetricCard
          accent={stats.lowStockProducts.length > 0 ? "rose" : "emerald"}
          caption={`${formatNumber(stats.lowStockProducts.length)} below threshold`}
          icon={AlertTriangle}
          title="Stock Risk"
          value={
            isLoading ? "Loading" : formatNumber(stats.lowStockProducts.length)
          }
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px] 2xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="rounded-lg border border-zinc-200 bg-white shadow-sm shadow-zinc-200/60 dark:border-zinc-800 dark:bg-zinc-950 dark:shadow-black/20">
          <div className="flex items-center justify-between gap-4 border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
            <div>
              <h3 className="text-lg font-black text-zinc-950 dark:text-white">
                Recent orders
              </h3>
              <p className="mt-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">
                Latest customer activity
              </p>
            </div>
            <PackageCheck
              className="h-5 w-5 text-emerald-600 dark:text-emerald-300"
              aria-hidden="true"
            />
          </div>

          <div className="overflow-hidden">
            <table className="w-full table-fixed text-left text-[13px]">
              <colgroup>
                <col className="w-[34%]" />
                <col className="w-[17%]" />
                <col className="w-[18%]" />
                <col className="w-[17%]" />
                <col className="w-[14%]" />
              </colgroup>
              <thead className="bg-zinc-50 text-[11px] font-bold uppercase text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400">
                <tr>
                  <th className="px-3 py-3 sm:px-4">Order</th>
                  <th className="px-3 py-3 sm:px-4">Customer</th>
                  <th className="px-3 py-3 sm:px-4">Delivery</th>
                  <th className="px-3 py-3 sm:px-4">Status</th>
                  <th className="px-3 py-3 text-right sm:px-4">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {recentOrders.map((order) => (
                  <tr
                    key={order.uuid}
                    className="transition hover:bg-zinc-50 dark:hover:bg-zinc-900/70"
                  >
                    <td className="px-3 py-4 sm:px-4">
                      <Link
                        to={`/orders/${order.uuid}`}
                        className="block whitespace-nowrap font-extrabold text-zinc-950 hover:text-emerald-700 dark:text-white dark:hover:text-emerald-300"
                      >
                        {order.orderNumber}
                      </Link>
                    </td>
                    <td className="truncate px-3 py-4 font-semibold text-zinc-700 dark:text-zinc-300 sm:px-4">
                      {order.fullName}
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-zinc-600 dark:text-zinc-400 sm:px-4">
                      {formatDate(order.estimatedDeliveryDate)}
                    </td>
                    <td className="px-3 py-4 sm:px-4">
                      <span
                        className={`inline-flex max-w-full items-center gap-2 whitespace-nowrap text-xs font-black ${
                          orderStatusClasses[order.status.toUpperCase()] ??
                          "text-zinc-600 dark:text-zinc-300"
                        }`}
                      >
                        <span
                          className="h-2 w-2 shrink-0 rounded-full bg-current"
                          aria-hidden="true"
                        />
                        {formatStatusLabel(order.status)}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-right font-black text-zinc-950 dark:text-white sm:px-4">
                      {formatCurrency(order.totalAmount)}
                    </td>
                  </tr>
                ))}

                {!isLoading && recentOrders.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-5 py-10 text-center text-sm font-semibold text-zinc-500 dark:text-zinc-400"
                    >
                      No orders yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm shadow-zinc-200/60 dark:border-zinc-800 dark:bg-zinc-950 dark:shadow-black/20">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-black text-zinc-950 dark:text-white">
                  Catalog health
                </h3>
                <p className="mt-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">
                  Active categories and products
                </p>
              </div>
              <Tags
                className="h-5 w-5 text-cyan-600 dark:text-cyan-300"
                aria-hidden="true"
              />
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <Link
                to="/categories"
                className="min-w-0 rounded-lg border border-zinc-200 p-4 transition hover:border-cyan-300 hover:bg-cyan-50 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 dark:border-zinc-800 dark:hover:border-cyan-800 dark:hover:bg-cyan-950 dark:focus:ring-offset-zinc-950"
              >
                <p className="break-words text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                  Categories
                </p>
                <p className="mt-2 text-2xl font-black text-zinc-950 dark:text-white">
                  {formatNumber(stats.activeCategories.length)}
                </p>
              </Link>
              <Link
                to="/products"
                className="min-w-0 rounded-lg border border-zinc-200 p-4 transition hover:border-cyan-300 hover:bg-cyan-50 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 dark:border-zinc-800 dark:hover:border-cyan-800 dark:hover:bg-cyan-950 dark:focus:ring-offset-zinc-950"
              >
                <p className="break-words text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                  Products
                </p>
                <p className="mt-2 text-2xl font-black text-zinc-950 dark:text-white">
                  {formatNumber(stats.activeProducts.length)}
                </p>
              </Link>
            </div>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm shadow-zinc-200/60 dark:border-zinc-800 dark:bg-zinc-950 dark:shadow-black/20">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-black text-zinc-950 dark:text-white">
                  Low stock
                </h3>
                <p className="mt-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">
                  Products at five units or fewer
                </p>
              </div>
              <AlertTriangle
                className="h-5 w-5 text-rose-600 dark:text-rose-300"
                aria-hidden="true"
              />
            </div>

            <div className="mt-5 space-y-3">
              {lowStockPreview.map((product) => (
                <div
                  key={product.uuid}
                  className="flex items-center justify-between gap-4 rounded-lg border border-zinc-200 px-4 py-3 dark:border-zinc-800"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-black text-zinc-950 dark:text-white">
                      {product.name}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                      {product.sku}
                    </p>
                  </div>
                  <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-black text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                    {formatNumber(product.stock)}
                  </span>
                </div>
              ))}

              {!isLoading && lowStockPreview.length === 0 && (
                <p className="rounded-lg border border-zinc-200 px-4 py-5 text-sm font-semibold text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                  Stock levels look healthy.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default DashboardPage;
