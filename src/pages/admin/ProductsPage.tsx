import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Boxes,
  Edit3,
  Image,
  PackagePlus,
  RefreshCw,
  Save,
  Search,
  ToggleLeft,
  ToggleRight,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import { getProducts, updateProduct } from "../../api/productApi";
import { MetricCard } from "../../components/admin/MetricCard";
import { StatusBadge } from "../../components/admin/StatusBadge";
import { useAuth } from "../../hooks/useAuth";
import type { Product } from "../../types/product";
import { formatCurrency, formatNumber } from "../../utils/formatters";

const inputClass =
  "mt-2 min-h-11 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm font-semibold text-zinc-950 outline-none transition placeholder:text-zinc-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 disabled:bg-zinc-100 disabled:text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white dark:focus:border-emerald-400 dark:focus:ring-emerald-950 dark:disabled:bg-zinc-900";

const labelClass = "text-sm font-bold text-zinc-700 dark:text-zinc-300";

function ProductsPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [editingUuid, setEditingUuid] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [brand, setBrand] = useState("");
  const [sku, setSku] = useState("");
  const [categoryName, setCategoryName] = useState("");
  const [active, setActive] = useState(true);
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const loadProducts = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");

      const data = await getProducts();

      setProducts(data);
    } catch (caughtError) {
      console.error(caughtError);
      setError("Products could not be loaded.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(loadProducts);
  }, [loadProducts]);

  const resetForm = () => {
    setName("");
    setDescription("");
    setPrice("");
    setStock("");
    setBrand("");
    setSku("");
    setCategoryName("");
    setActive(true);
    setEditingUuid(null);
    setError("");
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!name.trim() || !description.trim() || !brand.trim()) {
      setError("Name, description, and brand are required.");
      return;
    }

    if (!editingUuid) return;

    try {
      setIsSaving(true);
      setError("");

      await updateProduct(
        editingUuid,
        {
          name,
          description,
          price: Number(price),
          stock: Number(stock),
          brand,
          active,
        },
        auth.accessToken!,
      );

      resetForm();
      await loadProducts();
    } catch (caughtError) {
      console.error(caughtError);
      setError("Product could not be saved.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (product: Product) => {
    setEditingUuid(product.uuid);
    setName(product.name);
    setDescription(product.description);
    setPrice(product.price.toString());
    setStock(product.stock.toString());
    setBrand(product.brand);
    setSku(product.sku);
    setCategoryName(product.category.name);
    setActive(product.active);
    setError("");

    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const toggleProductStatus = async (product: Product) => {
    try {
      setError("");

      await updateProduct(
        product.uuid,
        {
          name: product.name,
          description: product.description,
          price: product.price,
          stock: product.stock,
          brand: product.brand,
          active: !product.active,
        },
        auth.accessToken!,
      );

      await loadProducts();
    } catch (caughtError) {
      console.error(caughtError);
      setError("Product status could not be changed.");
    }
  };

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) {
      return products;
    }

    return products.filter(
      (product) =>
        product.name.toLowerCase().includes(normalizedQuery) ||
        product.brand.toLowerCase().includes(normalizedQuery) ||
        product.sku.toLowerCase().includes(normalizedQuery) ||
        product.category.name.toLowerCase().includes(normalizedQuery),
    );
  }, [products, query]);

  const stats = useMemo(() => {
    const activeProducts = products.filter((product) => product.active);
    const lowStockProducts = products.filter(
      (product) => product.active && product.stock <= 5,
    );
    const inventoryValue = products.reduce(
      (total, product) => total + product.price * product.stock,
      0,
    );

    return {
      activeProducts,
      inventoryValue,
      lowStockProducts,
    };
  }, [products]);

  const isEditing = editingUuid !== null;

  return (
    <div className="min-w-0 space-y-6">
      <section className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
            Catalog
          </p>
          <h2 className="mt-2 text-3xl font-black text-zinc-950 dark:text-white">
            Products
          </h2>
          <p className="mt-2 max-w-2xl text-sm font-medium leading-6 text-zinc-600 dark:text-zinc-400">
            Manage product records, inventory, pricing, categories, and media.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={() => navigate("/products/new")}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-zinc-950 px-4 text-sm font-bold text-white shadow-sm shadow-zinc-200/60 transition hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:bg-white dark:text-zinc-950 dark:shadow-black/20 dark:hover:bg-zinc-200 dark:focus:ring-offset-zinc-950"
          >
            <PackagePlus className="h-4 w-4" aria-hidden="true" />
            Add product
          </button>

          <button
            type="button"
            onClick={() => loadProducts()}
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
          accent="violet"
          caption={`${formatNumber(products.length)} products total`}
          icon={Boxes}
          title="Active Products"
          value={
            isLoading ? "Loading" : formatNumber(stats.activeProducts.length)
          }
        />
        <MetricCard
          accent="emerald"
          caption="Stock multiplied by price"
          icon={PackagePlus}
          title="Inventory Value"
          value={isLoading ? "Loading" : formatCurrency(stats.inventoryValue)}
        />
        <MetricCard
          accent={stats.lowStockProducts.length > 0 ? "rose" : "emerald"}
          caption="Five units or fewer"
          icon={ToggleLeft}
          title="Low Stock"
          value={
            isLoading ? "Loading" : formatNumber(stats.lowStockProducts.length)
          }
        />
        <MetricCard
          accent="cyan"
          caption="After catalog search"
          icon={Search}
          title="Visible"
          value={isLoading ? "Loading" : formatNumber(filteredProducts.length)}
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
                Edit product
              </h3>
              <p className="mt-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">
                Product details and inventory state
              </p>
            </div>

          <div className="mt-5 space-y-4">
            <label className={labelClass}>
              Name
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                className={inputClass}
                placeholder="Product name"
              />
            </label>

            <label className={labelClass}>
              Description
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                className={`${inputClass} min-h-24 py-3`}
                placeholder="Short product description"
              />
            </label>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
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
            </div>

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
                disabled={isEditing}
                className={inputClass}
                placeholder="SKU"
              />
            </label>

            <label className={labelClass}>
              Category
              <input
                value={categoryName}
                readOnly
                disabled
                className={inputClass}
                placeholder="Category"
              />
            </label>

            <label className="flex min-h-11 items-center justify-between gap-4 rounded-lg border border-zinc-200 px-3 text-sm font-bold text-zinc-700 dark:border-zinc-800 dark:text-zinc-300">
              Active product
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
              <span className="sr-only">Search products</span>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search products, SKU, brand, or category"
                className="min-h-11 w-full rounded-lg border border-zinc-200 bg-white pl-10 pr-3 text-sm font-semibold text-zinc-950 outline-none transition placeholder:text-zinc-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white dark:focus:border-emerald-400 dark:focus:ring-emerald-950"
              />
            </label>
          </div>

          <div className="max-w-full overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-zinc-50 text-xs font-bold uppercase text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400">
                <tr>
                  <th className="px-5 py-3">Product</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Price</th>
                  <th className="px-5 py-3">Stock</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {filteredProducts.map((product) => {
                  const productImages = product.images ?? [];
                  const primaryImage =
                    productImages.find((productImage) => productImage.isPrimary)
                      ?.imageUrl ?? productImages[0]?.imageUrl;

                  return (
                    <tr
                      key={product.uuid}
                      className="transition hover:bg-zinc-50 dark:hover:bg-zinc-900/70"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {primaryImage ? (
                            <img
                              src={primaryImage}
                              alt={product.name}
                              className="h-12 w-12 rounded-lg border border-zinc-200 object-cover dark:border-zinc-800"
                            />
                          ) : (
                            <span className="flex h-12 w-12 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                              <Boxes className="h-5 w-5" aria-hidden="true" />
                            </span>
                          )}
                          <div className="min-w-0">
                            <p className="max-w-[260px] truncate font-black text-zinc-950 dark:text-white">
                              {product.name}
                            </p>
                            <p className="mt-1 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                              {product.brand} / {product.sku}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-bold text-zinc-700 dark:text-zinc-300">
                          {product.category.name}
                        </p>
                        <p className="mt-1 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                          {product.category.active ? "Active" : "Inactive"}
                        </p>
                      </td>
                      <td className="px-5 py-4 font-black text-zinc-950 dark:text-white">
                        {formatCurrency(product.price)}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-black ${
                            product.stock <= 5
                              ? "bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300"
                              : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                          }`}
                        >
                          {formatNumber(product.stock)}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge
                          status={product.active ? "Active" : "Inactive"}
                        />
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => toggleProductStatus(product)}
                            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 text-sm font-bold text-zinc-700 transition hover:border-zinc-300 hover:text-zinc-950 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-white dark:focus:ring-offset-zinc-950"
                          >
                            {product.active ? (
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
                            {product.active ? "Deactivate" : "Activate"}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleEdit(product)}
                            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 text-sm font-bold text-zinc-700 transition hover:border-zinc-300 hover:text-zinc-950 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-white dark:focus:ring-offset-zinc-950"
                          >
                            <Edit3 className="h-4 w-4" aria-hidden="true" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              navigate(`/products/${product.uuid}/images`)
                            }
                            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-zinc-950 px-3 text-sm font-bold text-white transition hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 dark:focus:ring-offset-zinc-950"
                          >
                            <Image className="h-4 w-4" aria-hidden="true" />
                            Images
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {!isLoading && filteredProducts.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-12 text-center text-sm font-semibold text-zinc-500 dark:text-zinc-400"
                    >
                      No products match the current view.
                    </td>
                  </tr>
                )}

                {isLoading && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-12 text-center text-sm font-semibold text-zinc-500 dark:text-zinc-400"
                    >
                      Loading products...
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

export default ProductsPage;
