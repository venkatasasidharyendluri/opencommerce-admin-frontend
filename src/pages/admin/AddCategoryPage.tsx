import { useState, type FormEvent } from "react";
import { ArrowLeft, Save, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { createCategory } from "../../api/categoryApi";
import { useAuth } from "../../hooks/useAuth";

const inputClass =
  "mt-2 min-h-11 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm font-semibold text-zinc-950 outline-none transition placeholder:text-zinc-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white dark:focus:border-emerald-400 dark:focus:ring-emerald-950";

const labelClass = "text-sm font-bold text-zinc-700 dark:text-zinc-300";

function AddCategoryPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [active, setActive] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!name.trim() || !description.trim()) {
      setError("Name and description are required.");
      return;
    }

    try {
      setIsSaving(true);
      setError("");

      await createCategory(
        {
          name,
          description,
          active,
        },
        auth.accessToken!,
      );

      navigate("/categories");
    } catch (caughtError) {
      console.error(caughtError);
      setError("Category could not be saved.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl min-w-0 space-y-6">
      <section className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
            Catalog taxonomy
          </p>
          <h2 className="mt-2 text-3xl font-black text-zinc-950 dark:text-white">
            Add category
          </h2>
          <p className="mt-2 max-w-2xl text-sm font-medium leading-6 text-zinc-600 dark:text-zinc-400">
            Create a category record for organizing products in the catalog.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/categories")}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 text-sm font-bold text-zinc-700 shadow-sm shadow-zinc-200/60 transition hover:border-zinc-300 hover:text-zinc-950 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:shadow-black/20 dark:hover:border-zinc-700 dark:hover:text-white dark:focus:ring-offset-zinc-950"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Categories
        </button>
      </section>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-200">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="min-w-0 rounded-lg border border-zinc-200 bg-white p-5 shadow-sm shadow-zinc-200/60 dark:border-zinc-800 dark:bg-zinc-950 dark:shadow-black/20"
      >
        <div>
          <h3 className="text-lg font-black text-zinc-950 dark:text-white">
            Category details
          </h3>
          <p className="mt-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">
            Active categories are available when adding new products.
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
            {isSaving ? "Saving" : "Create"}
          </button>

          <button
            type="button"
            onClick={() => navigate("/categories")}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 text-sm font-bold text-zinc-700 transition hover:border-zinc-300 hover:text-zinc-950 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-white dark:focus:ring-offset-zinc-950"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddCategoryPage;
