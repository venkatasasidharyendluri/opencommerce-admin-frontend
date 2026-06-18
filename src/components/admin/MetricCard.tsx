import type { LucideIcon } from "lucide-react";

type MetricCardProps = {
  accent: "amber" | "cyan" | "emerald" | "rose" | "violet" | "zinc";
  caption: string;
  icon: LucideIcon;
  title: string;
  value: string;
};

const accentClasses: Record<MetricCardProps["accent"], string> = {
  amber: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  cyan: "bg-cyan-100 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-300",
  emerald:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  rose: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
  violet:
    "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
  zinc: "bg-zinc-100 text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300",
};

export function MetricCard({
  accent,
  caption,
  icon: Icon,
  title,
  value,
}: MetricCardProps) {
  return (
    <article className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm shadow-zinc-200/60 dark:border-zinc-800 dark:bg-zinc-950 dark:shadow-black/20">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">
            {title}
          </p>
          <p className="mt-3 break-words text-2xl font-black text-zinc-950 dark:text-white">
            {value}
          </p>
        </div>
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${accentClasses[accent]}`}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-4 text-sm font-medium text-zinc-500 dark:text-zinc-400">
        {caption}
      </p>
    </article>
  );
}
