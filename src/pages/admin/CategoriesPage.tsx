import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Edit3,
  FolderPlus,
  RefreshCw,
  Save,
  Search,
  Tags,
  ToggleLeft,
  ToggleRight,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import { getCategories, updateCategory } from "../../api/categoryApi";
import { MetricCard } from "../../components/admin/MetricCard";
import { StatusBadge } from "../../components/admin/StatusBadge";
import { useAuth } from "../../hooks/useAuth";
import type { Category } from "../../types/category";
import { formatNumber } from "../../utils/formatters";

const inputClass =
  "mt-2 min-h-11 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm font-semibold text-zinc-950 outline-none transition placeholder:text-zinc-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white dark:focus:border-emerald-400 dark:focus:ring-emerald-950";

const labelClass = "text-sm font-bold text-zinc-700 dark:text-zinc-300";

function CategoriesPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [active, setActive] = useState(true);
  const [editingUuid, setEditingUuid] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const resetForm = () => {
    setName("");
    setDescription("");
    setActive(true);
    setEditingUuid(null);
    setError("");
  };

  const loadCategories = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");

      const data = await getCategories();

      setCategories(data);
    } catch (caughtError) {
      console.error(caughtError);
      setError("Categories could not be loaded.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(loadCategories);
  }, [loadCategories]);

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!name.trim() || !description.trim()) {
      setError("Name and description are required.");
      return;
    }

    try {
      setIsSaving(true);
      setError("");

      if (!editingUuid) return;

      await updateCategory(
        editingUuid,
        {
          name,
          description,
          active,
        },
        auth.accessToken!,
      );

      resetForm();
      await loadCategories();
    } catch (caughtError) {
      console.error(caughtError);
      setError("Category could not be saved.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (category: Category) => {
    setEditingUuid(category.uuid);
    setName(category.name);
    setDescription(category.description);
    setActive(category.active);
    setError("");

    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const toggleCategoryStatus = async (category: Category) => {
    try {
      setError("");

      await updateCategory(
        category.uuid,
        {
          name: category.name,
          description: category.description,
          active: !category.active,
        },
        auth.accessToken!,
      );

      await loadCategories();
    } catch (caughtError) {
      console.error(caughtError);
      setError("Category status could not be changed.");
    }
  };

  const filteredCategories = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) {
      return categories;
    }

    return categories.filter(
      (category) =>
        category.name.toLowerCase().includes(normalizedQuery) ||
        category.description.toLowerCase().includes(normalizedQuery),
    );
  }, [categories, query]);

  const activeCategories = categories.filter((category) => category.active);
  const inactiveCategories = categories.length - activeCategories.length;
  const isEditing = editingUuid !== null;

  return (
    <div className="min-w-0 space-y-6">
      <section className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
            Catalog taxonomy
          </p>
          <h2 className="mt-2 text-3xl font-black text-zinc-950 dark:text-white">
            Categories
          </h2>
          <p className="mt-2 max-w-2xl text-sm font-medium leading-6 text-zinc-600 dark:text-zinc-400">
            Organize products with clean category records and active states.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={() => navigate("/categories/new")}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-zinc-950 px-4 text-sm font-bold text-white shadow-sm shadow-zinc-200/60 transition hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:bg-white dark:text-zinc-950 dark:shadow-black/20 dark:hover:bg-zinc-200 dark:focus:ring-offset-zinc-950"
          >
            <FolderPlus className="h-4 w-4" aria-hidden="true" />
            Add category
          </button>

          <button
            type="button"
            onClick={() => loadCategories()}
            disabled={isLoading}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 text-sm font-bold text-zinc-700 shadow-sm shadow-zinc-200/60 transition hover:border-zinc-300 hover:text-zinc-950 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:opacity-60 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:shadow-black/20 dark:hover:border-zinc-700 dark:hover:text-white dark:focus:ring-offset-zinc-950"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Refresh
          </button>
        </div>
      </section>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-200">
          {error}
        </div>
      )}

      <section className="grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          accent="cyan"
          caption={`${formatNumber(categories.length)} categories total`}
          icon={Tags}
          title="Active"
          value={isLoading ? "Loading" : formatNumber(activeCategories.length)}
        />
        <MetricCard
          accent={inactiveCategories > 0 ? "rose" : "emerald"}
          caption="Hidden from active catalog"
          icon={ToggleLeft}
          title="Inactive"
          value={isLoading ? "Loading" : formatNumber(inactiveCategories)}
        />
        <MetricCard
          accent="emerald"
          caption="Current editable records"
          icon={FolderPlus}
          title="Total"
          value={isLoading ? "Loading" : formatNumber(categories.length)}
        />
        <MetricCard
          accent="zinc"
          caption="After category search"
          icon={Search}
          title="Visible"
          value={
            isLoading ? "Loading" : formatNumber(filteredCategories.length)
          }
        />
      </section>

      <section
        className={`grid min-w-0 gap-6 ${
          isEditing ? "2xl:grid-cols-[380px_minmax(0,1fr)]" : ""
        }`}
      >
        {isEditing && (
          <form
            onSubmit={handleSave}
            className="min-w-0 rounded-lg border border-zinc-200 bg-white p-5 shadow-sm shadow-zinc-200/60 dark:border-zinc-800 dark:bg-zinc-950 dark:shadow-black/20"
          >
            <div>
              <h3 className="text-lg font-black text-zinc-950 dark:text-white">
                Edit category
              </h3>
              <p className="mt-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">
                Category naming and visibility
              </p>
            </div>

          <div className="mt-5 space-y-4">
            <label className={labelClass}>
              Name
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                className={inputClass}
                placeholder="Category name"
              />
            </label>

            <label className={labelClass}>
              Description
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                className={`${inputClass} min-h-28 py-3`}
                placeholder="Category description"
              />
            </label>

            <label className="flex min-h-11 items-center justify-between gap-4 rounded-lg border border-zinc-200 px-3 text-sm font-bold text-zinc-700 dark:border-zinc-800 dark:text-zinc-300">
              Active category
              <input
                type="checkbox"
                checked={active}
                onChange={(event) => setActive(event.target.checked)}
                className="h-4 w-4 accent-emerald-600"
              />
            </label>
          </div>

          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-zinc-950 px-4 text-sm font-bold text-white transition hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:opacity-60 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 dark:focus:ring-offset-zinc-950"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              {isSaving ? "Saving" : "Update"}
            </button>

            <button
              type="button"
              onClick={resetForm}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 text-sm font-bold text-zinc-700 transition hover:border-zinc-300 hover:text-zinc-950 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-white dark:focus:ring-offset-zinc-950"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              Cancel
            </button>
          </div>
          </form>
        )}

        <div className="min-w-0 overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-sm shadow-zinc-200/60 dark:border-zinc-800 dark:bg-zinc-950 dark:shadow-black/20">
          <div className="border-b border-zinc-200 p-4 dark:border-zinc-800">
            <label className="relative block">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
                aria-hidden="true"
              />
              <span className="sr-only">Search categories</span>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search categories"
                className="min-h-11 w-full rounded-lg border border-zinc-200 bg-white pl-10 pr-3 text-sm font-semibold text-zinc-950 outline-none transition placeholder:text-zinc-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white dark:focus:border-emerald-400 dark:focus:ring-emerald-950"
              />
            </label>
          </div>

          <div className="max-w-full overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="bg-zinc-50 text-xs font-bold uppercase text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400">
                <tr>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Description</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {filteredCategories.map((category) => (
                  <tr
                    key={category.uuid}
                    className="transition hover:bg-zinc-50 dark:hover:bg-zinc-900/70"
                  >
                    <td className="px-5 py-4">
                      <p className="font-black text-zinc-950 dark:text-white">
                        {category.name}
                      </p>
                      <p className="mt-1 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                        {category.uuid}
                      </p>
                    </td>
                    <td className="max-w-[360px] px-5 py-4 font-semibold leading-6 text-zinc-600 dark:text-zinc-400">
                      {category.description}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge
                        status={category.active ? "Active" : "Inactive"}
                      />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => toggleCategoryStatus(category)}
                          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 text-sm font-bold text-zinc-700 transition hover:border-zinc-300 hover:text-zinc-950 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-white dark:focus:ring-offset-zinc-950"
                        >
                          {category.active ? (
                            <ToggleLeft
                              className="h-4 w-4"
                              aria-hidden="true"
                            />
                          ) : (
                            <ToggleRight
                              className="h-4 w-4"
                              aria-hidden="true"
                            />
                          )}
                          {category.active ? "Deactivate" : "Activate"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleEdit(category)}
                          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-zinc-950 px-3 text-sm font-bold text-white transition hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 dark:focus:ring-offset-zinc-950"
                        >
                          <Edit3 className="h-4 w-4" aria-hidden="true" />
                          Edit
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {!isLoading && filteredCategories.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-5 py-12 text-center text-sm font-semibold text-zinc-500 dark:text-zinc-400"
                    >
                      No categories match the current view.
                    </td>
                  </tr>
                )}

                {isLoading && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-5 py-12 text-center text-sm font-semibold text-zinc-500 dark:text-zinc-400"
                    >
                      Loading categories...
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}

export default CategoriesPage;
