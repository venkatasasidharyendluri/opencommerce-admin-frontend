import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  Boxes,
  Eye,
  EyeOff,
  LockKeyhole,
  LogIn,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

import { login as loginApi } from "../../api/authApi";
import { ThemeToggle } from "../../components/admin/ThemeToggle";
import { useAuth } from "../../hooks/useAuth";

function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const auth = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const returnUrl = location.state?.returnUrl ?? "/dashboard";

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      setIsLoading(true);
      setError("");

      const response = await loginApi({ email, password });

      auth.login(response.accessToken);
      localStorage.setItem("refreshToken", response.refreshToken);
      navigate(returnUrl);
    } catch (caughtError) {
      console.error(caughtError);
      setError("Login failed. Check the email and password.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-zinc-50 text-zinc-950 dark:bg-zinc-950 dark:text-white">
      <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-5 md:px-6 lg:px-8">
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-zinc-950 text-white dark:bg-white dark:text-zinc-950">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-bold text-zinc-500 dark:text-zinc-400">
                OpenCommerce
              </p>
              <h1 className="text-lg font-black text-zinc-950 dark:text-white">
                Admin Console
              </h1>
            </div>
          </div>
          <ThemeToggle />
        </header>

        <section className="grid flex-1 items-center gap-8 py-10 lg:grid-cols-[1fr_420px] lg:py-14">
          <div className="order-2 rounded-lg border border-zinc-200 bg-white p-6 shadow-sm shadow-zinc-200/60 md:p-8 lg:order-1 dark:border-zinc-800 dark:bg-zinc-950 dark:shadow-black/20">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
                  Secure access
                </p>
                <h2 className="mt-2 text-3xl font-black text-zinc-950 dark:text-white">
                  Sign in
                </h2>
                <p className="mt-2 text-sm font-medium leading-6 text-zinc-600 dark:text-zinc-400">
                  Continue to the admin workspace.
                </p>
              </div>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                <LockKeyhole className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>

            {error && (
              <div className="mt-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-200">
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="mt-6 space-y-5">
              <label className="block text-sm font-bold text-zinc-700 dark:text-zinc-300">
                Email
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  className="mt-2 min-h-12 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm font-semibold text-zinc-950 outline-none transition placeholder:text-zinc-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white dark:focus:border-emerald-400 dark:focus:ring-emerald-950"
                />
              </label>

              <label className="block text-sm font-bold text-zinc-700 dark:text-zinc-300">
                Password
                <span className="relative mt-2 block">
                  <input
                    required
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete="current-password"
                    className="min-h-12 w-full rounded-lg border border-zinc-200 bg-white px-3 pr-12 text-sm font-semibold text-zinc-950 outline-none transition placeholder:text-zinc-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white dark:focus:border-emerald-400 dark:focus:ring-emerald-950"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((isVisible) => !isVisible)}
                    title={showPassword ? "Hide password" : "Show password"}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-950 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-white"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </span>
              </label>

              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-zinc-950 px-5 text-sm font-black text-white transition hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:opacity-60 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 dark:focus:ring-offset-zinc-950"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                {isLoading ? "Signing in" : "Sign in"}
              </button>
            </form>

          </div>

          <div className="order-1 lg:order-2">
            <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm shadow-zinc-200/60 dark:border-zinc-800 dark:bg-zinc-950 dark:shadow-black/20">
              <div className="flex items-center justify-between gap-4 border-b border-zinc-200 pb-4 dark:border-zinc-800">
                <div>
                  <p className="text-sm font-bold text-zinc-500 dark:text-zinc-400">
                    Workspace
                  </p>
                  <h2 className="mt-1 text-xl font-black text-zinc-950 dark:text-white">
                    Commerce operations
                  </h2>
                </div>
                <ArrowRight
                  className="h-5 w-5 text-emerald-600 dark:text-emerald-300"
                  aria-hidden="true"
                />
              </div>

              <div className="mt-5 space-y-3">
                {[
                  {
                    label: "Orders",
                    value: "Fulfillment",
                    icon: ShoppingBag,
                    color:
                      "bg-cyan-100 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-300",
                  },
                  {
                    label: "Products",
                    value: "Catalog",
                    icon: Boxes,
                    color:
                      "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
                  },
                  {
                    label: "Access",
                    value: "Admin",
                    icon: ShieldCheck,
                    color:
                      "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
                  },
                ].map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.label}
                      className="flex items-center justify-between gap-4 rounded-lg border border-zinc-200 px-4 py-3 dark:border-zinc-800"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex h-10 w-10 items-center justify-center rounded-lg ${item.color}`}
                        >
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span className="font-black text-zinc-950 dark:text-white">
                          {item.label}
                        </span>
                      </div>
                      <span className="text-sm font-bold text-zinc-500 dark:text-zinc-400">
                        {item.value}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default LoginPage;
