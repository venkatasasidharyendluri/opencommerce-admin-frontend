import { useCallback, useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, Save, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { getCategories } from "../../api/categoryApi";
import { createProduct } from "../../api/productApi";
import { useAuth } from "../../hooks/useAuth";
import type { Category } from "../../types/category";

const inputClass =
  "mt-2 min-h-11 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm font-semibold text-zinc-950 outline-none transition placeholder:text-zinc-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 disabled:bg-zinc-100 disabled:text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white dark:focus:border-emerald-400 dark:focus:ring-emerald-950 dark:disabled:bg-zinc-900";

const labelClass = "text-sm font-bold text-zinc-700 dark:text-zinc-300";

function AddProductPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [brand, setBrand] = useState("");
  const [sku, setSku] = useState("");
  const [categoryUuid, setCategoryUuid] = useState("");
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const loadCategories = useCallback(async () => {
    try {
      setIsLoadingCategories(true);
      setError("");

      const data = await getCategories();

      setCategories(data);
    } catch (caughtError) {
      console.error(caughtError);
      setError("Categories could not be loaded.");
    } finally {
      setIsLoadingCategories(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(loadCategories);
  }, [loadCategories]);

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!name.trim() || !description.trim() || !brand.trim()) {
      setError("Name, description, and brand are required.");
      return;
    }

    if (!sku.trim() || !categoryUuid) {
      setError("SKU and category are required for new products.");
      return;
    }

    try {
      setIsSaving(true);
      setError("");

      await createProduct(
        {
          name,
          description,
          price: Number(price),
          stock: Number(stock),
          brand,
          sku,
          categoryUuid,
        },
        auth.accessToken!,
      );

      navigate("/products");
    } catch (caughtError) {
      console.error(caughtError);
      setError("Product could not be saved.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl min-w-0 space-y-6">
      <section className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
            Catalog
          </p>
          <h2 className="mt-2 text-3xl font-black text-zinc-950 dark:text-white">
            Add product
          </h2>
          <p className="mt-2 max-w-2xl text-sm font-medium leading-6 text-zinc-600 dark:text-zinc-400">
            Create a product record with inventory, pricing, SKU, and category.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/products")}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 text-sm font-bold text-zinc-700 shadow-sm shadow-zinc-200/60 transition hover:border-zinc-300 hover:text-zinc-950 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:shadow-black/20 dark:hover:border-zinc-700 dark:hover:text-white dark:focus:ring-offset-zinc-950"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Products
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
            Product details
          </h3>
          <p className="mt-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">
            Required fields are used to create the catalog listing.
          </p>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <label className={`${labelClass} md:col-span-2`}>
            Name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={inputClass}
              placeholder="Product name"
            />
          </label>

          <label className={`${labelClass} md:col-span-2`}>
            Description
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className={`${inputClass} min-h-28 py-3`}
              placeholder="Short product description"
            />
          </label>

          <label className={labelClass}>
            Price
            <input
              type="number"
              min="0"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              className={inputClass}
              placeholder="0"
            />
          </label>

          <label className={labelClass}>
            Stock
            <input
              type="number"
              min="0"
              value={stock}
              onChange={(event) => setStock(event.target.value)}
              className={inputClass}
              placeholder="0"
            />
          </label>

          <label className={labelClass}>
            Brand
            <input
              value={brand}
              onChange={(event) => setBrand(event.target.value)}
              className={inputClass}
              placeholder="Brand"
            />
          </label>

          <label className={labelClass}>
            SKU
            <input
              value={sku}
              onChange={(event) => setSku(event.target.value)}
              className={inputClass}
              placeholder="SKU"
            />
          </label>

          <label className={`${labelClass} md:col-span-2`}>
            Category
            <select
              value={categoryUuid}
              onChange={(event) => setCategoryUuid(event.target.value)}
              disabled={isLoadingCategories}
              className={inputClass}
            >
              <option value="">
                {isLoadingCategories ? "Loading categories" : "Select category"}
              </option>
              {categories
                .filter((category) => category.active)
                .map((category) => (
                  <option key={category.uuid} value={category.uuid}>
                    {category.name}
                  </option>
                ))}
            </select>
          </label>
        </div>

        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <button
            type="submit"
            disabled={isSaving || isLoadingCategories}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-zinc-950 px-4 text-sm font-bold text-white transition hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:opacity-60 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 dark:focus:ring-offset-zinc-950"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            {isSaving ? "Saving" : "Create"}
          </button>

          <button
            type="button"
            onClick={() => navigate("/products")}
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

export default AddProductPage;
