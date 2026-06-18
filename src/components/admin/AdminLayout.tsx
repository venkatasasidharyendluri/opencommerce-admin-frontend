import { useState } from "react";
import {
  BarChart3,
  Boxes,
  LayoutDashboard,
  LogOut,
  Menu,
  ShoppingBag,
  Tags,
  X,
} from "lucide-react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";
import { ThemeToggle } from "./ThemeToggle";

const navigationItems = [
  {
    to: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    to: "/orders",
    label: "Orders",
    icon: ShoppingBag,
  },
  {
    to: "/products",
    label: "Products",
    icon: Boxes,
  },
  {
    to: "/categories",
    label: "Categories",
    icon: Tags,
  },
];

function AdminLayout() {
  const auth = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  const activeItem =
    navigationItems.find((item) =>
      item.to === "/products"
        ? location.pathname.startsWith("/products")
        : location.pathname.startsWith(item.to),
    ) ?? navigationItems[0];

  const handleLogout = () => {
    auth.logout();
    navigate("/login");
  };

  const closeMobileNav = () => {
    setIsMobileNavOpen(false);
  };

  const sidebar = (
    <aside className="flex h-full flex-col border-r border-zinc-200 bg-white px-4 py-5 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex items-center gap-3 px-2">
        <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-zinc-950 text-white dark:bg-white dark:text-zinc-950">
          <BarChart3 className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-zinc-500 dark:text-zinc-400">
            OpenCommerce
          </p>
          <h1 className="truncate text-lg font-black text-zinc-950 dark:text-white">
            Admin Console
          </h1>
        </div>
      </div>

      <nav className="mt-8 flex flex-col gap-1">
        {navigationItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={`${item.label}-${item.to}`}
              to={item.to}
              onClick={closeMobileNav}
              className={({ isActive }) =>
                `flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-bold transition ${
                  isActive ||
                  (item.to === "/products" &&
                    location.pathname.startsWith("/products"))
                    ? "bg-zinc-950 text-white shadow-sm dark:bg-white dark:text-zinc-950"
                    : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-white"
                }`
              }
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-4 rounded-lg border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-900/70">
        <p className="text-xs font-bold uppercase text-zinc-500 dark:text-zinc-400">
          Session
        </p>
        <p className="mt-1 text-sm font-semibold text-zinc-950 dark:text-white">
          Administrator
        </p>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-3 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 text-sm font-bold text-zinc-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-rose-900 dark:hover:bg-rose-950 dark:hover:text-rose-300 dark:focus:ring-offset-zinc-950"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Logout
        </button>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-zinc-50 text-zinc-950 dark:bg-zinc-950 dark:text-white">
      <div className="w-full lg:grid lg:min-h-screen lg:grid-cols-[250px_minmax(0,1fr)] xl:grid-cols-[280px_minmax(0,1fr)]">
        <div className="hidden lg:block">{sidebar}</div>

        {isMobileNavOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button
              type="button"
              aria-label="Close navigation"
              className="absolute inset-0 bg-zinc-950/60"
              onClick={closeMobileNav}
            />
            <div className="relative h-full w-[min(320px,82vw)] shadow-2xl">
              {sidebar}
            </div>
          </div>
        )}

        <div className="min-w-0 overflow-x-hidden">
          <header className="sticky top-0 z-40 border-b border-zinc-200 bg-zinc-50/90 px-4 py-3 backdrop-blur md:px-6 lg:px-8 dark:border-zinc-800 dark:bg-zinc-950/90">
            <div className="flex items-center justify-between gap-4">
              <div className="flex min-w-0 items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsMobileNavOpen((isOpen) => !isOpen)}
                  aria-label={isMobileNavOpen ? "Close menu" : "Open menu"}
                  title={isMobileNavOpen ? "Close menu" : "Open menu"}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 shadow-sm shadow-zinc-200/60 transition hover:border-zinc-300 hover:text-zinc-950 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 lg:hidden dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:shadow-black/20 dark:hover:border-zinc-700 dark:hover:text-white dark:focus:ring-offset-zinc-950"
                >
                  {isMobileNavOpen ? (
                    <X className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <Menu className="h-5 w-5" aria-hidden="true" />
                  )}
                </button>
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase text-zinc-500 dark:text-zinc-400">
                    Workspace
                  </p>
                  <p className="truncate text-lg font-black text-zinc-950 dark:text-white">
                    {activeItem.label}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <ThemeToggle />
              </div>
            </div>
          </header>

          <main className="mx-auto w-full max-w-7xl min-w-0 overflow-x-hidden px-4 py-6 md:px-6 lg:px-8 lg:py-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}

export default AdminLayout;
