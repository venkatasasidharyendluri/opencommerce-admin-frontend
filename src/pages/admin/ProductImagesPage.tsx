import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  Image as ImageIcon,
  ImagePlus,
  Link as LinkIcon,
  RefreshCw,
  Star,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import {
  deleteProductImage,
  getProductImages,
  uploadProductImage,
  type ProductImage,
} from "../../api/productImageApi";
import { MetricCard } from "../../components/admin/MetricCard";
import { StatusBadge } from "../../components/admin/StatusBadge";
import { useAuth } from "../../hooks/useAuth";
import { formatNumber } from "../../utils/formatters";

function ProductImagesPage() {
  const { uuid } = useParams();
  const navigate = useNavigate();
  const auth = useAuth();
  const [images, setImages] = useState<ProductImage[]>([]);
  const [imageUrl, setImageUrl] = useState("");
  const [isPrimary, setIsPrimary] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingUuid, setDeletingUuid] = useState("");
  const [error, setError] = useState("");

  const loadImages = useCallback(async () => {
    if (!uuid) {
      setError("Product id is missing.");
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError("");

      const data = await getProductImages(uuid);

      setImages(data);
    } catch (caughtError) {
      console.error(caughtError);
      setError("Product images could not be loaded.");
    } finally {
      setIsLoading(false);
    }
  }, [uuid]);

  useEffect(() => {
    void Promise.resolve().then(loadImages);
  }, [loadImages]);

  const handleUpload = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!uuid || !imageUrl.trim()) {
      setError("Image URL is required.");
      return;
    }

    try {
      setIsSaving(true);
      setError("");

      await uploadProductImage(
        uuid,
        imageUrl.trim(),
        isPrimary,
        auth.accessToken!,
      );

      setImageUrl("");
      setIsPrimary(false);

      await loadImages();
    } catch (caughtError) {
      console.error(caughtError);
      setError("Product image could not be uploaded.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (imageUuid: string) => {
    try {
      setDeletingUuid(imageUuid);
      setError("");

      await deleteProductImage(imageUuid, auth.accessToken!);
      await loadImages();
    } catch (caughtError) {
      console.error(caughtError);
      setError("Product image could not be deleted.");
    } finally {
      setDeletingUuid("");
    }
  };

  const primaryImages = images.filter((image) => image.isPrimary);
  const secondaryImages = images.length - primaryImages.length;

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <button
            type="button"
            onClick={() => navigate("/products")}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 text-sm font-bold text-zinc-700 shadow-sm shadow-zinc-200/60 transition hover:border-zinc-300 hover:text-zinc-950 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:shadow-black/20 dark:hover:border-zinc-700 dark:hover:text-white dark:focus:ring-offset-zinc-950"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Products
          </button>
          <p className="mt-5 text-sm font-bold text-emerald-700 dark:text-emerald-300">
            Product media
          </p>
          <h2 className="mt-2 text-3xl font-black text-zinc-950 dark:text-white">
            Images
          </h2>
          <p className="mt-2 max-w-2xl text-sm font-medium leading-6 text-zinc-600 dark:text-zinc-400">
            Manage product image URLs and primary image state.
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadImages()}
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

      <section className="grid gap-4 sm:grid-cols-3">
        <MetricCard
          accent="cyan"
          caption="Images attached"
          icon={ImageIcon}
          title="Total"
          value={isLoading ? "Loading" : formatNumber(images.length)}
        />
        <MetricCard
          accent="violet"
          caption="Marked as primary"
          icon={Star}
          title="Primary"
          value={isLoading ? "Loading" : formatNumber(primaryImages.length)}
        />
        <MetricCard
          accent="zinc"
          caption="Supporting gallery"
          icon={ImagePlus}
          title="Secondary"
          value={isLoading ? "Loading" : formatNumber(secondaryImages)}
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[380px_1fr]">
        <form
          onSubmit={handleUpload}
          className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm shadow-zinc-200/60 dark:border-zinc-800 dark:bg-zinc-950 dark:shadow-black/20"
        >
          <div>
            <h3 className="text-lg font-black text-zinc-950 dark:text-white">
              Add image
            </h3>
            <p className="mt-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">
              Attach a hosted image URL
            </p>
          </div>

          <label className="mt-5 block text-sm font-bold text-zinc-700 dark:text-zinc-300">
            Image URL
            <span className="relative mt-2 block">
              <LinkIcon
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
                aria-hidden="true"
              />
              <input
                value={imageUrl}
                onChange={(event) => setImageUrl(event.target.value)}
                className="min-h-11 w-full rounded-lg border border-zinc-200 bg-white pl-10 pr-3 text-sm font-semibold text-zinc-950 outline-none transition placeholder:text-zinc-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white dark:focus:border-emerald-400 dark:focus:ring-emerald-950"
                placeholder="https://..."
              />
            </span>
          </label>

          <label className="mt-4 flex min-h-11 items-center justify-between gap-4 rounded-lg border border-zinc-200 px-3 text-sm font-bold text-zinc-700 dark:border-zinc-800 dark:text-zinc-300">
            Primary image
            <input
              type="checkbox"
              checked={isPrimary}
              onChange={(event) => setIsPrimary(event.target.checked)}
              className="h-4 w-4 accent-emerald-600"
            />
          </label>

          {imageUrl && (
            <div className="mt-5 overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800">
              <img
                src={imageUrl}
                alt="Product preview"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={isSaving}
            className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-zinc-950 px-4 text-sm font-bold text-white transition hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:opacity-60 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 dark:focus:ring-offset-zinc-950"
          >
            <UploadCloud className="h-4 w-4" aria-hidden="true" />
            {isSaving ? "Uploading" : "Upload image"}
          </button>
        </form>

        <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm shadow-zinc-200/60 dark:border-zinc-800 dark:bg-zinc-950 dark:shadow-black/20">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-black text-zinc-950 dark:text-white">
                Gallery
              </h3>
              <p className="mt-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">
                Images linked to this product
              </p>
            </div>
            <ImageIcon
              className="h-5 w-5 text-cyan-600 dark:text-cyan-300"
              aria-hidden="true"
            />
          </div>

          {isLoading && (
            <p className="mt-8 rounded-lg border border-zinc-200 px-4 py-10 text-center text-sm font-semibold text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
              Loading images...
            </p>
          )}

          {!isLoading && images.length === 0 && (
            <p className="mt-8 rounded-lg border border-zinc-200 px-4 py-10 text-center text-sm font-semibold text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
              No images attached yet.
            </p>
          )}

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {images.map((image) => (
              <article
                key={image.uuid}
                className="overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/70"
              >
                <img
                  src={image.imageUrl}
                  alt="Product"
                  className="aspect-[4/3] w-full object-cover"
                />

                <div className="space-y-4 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <StatusBadge
                      status={image.isPrimary ? "Primary" : "Secondary"}
                    />
                    <button
                      type="button"
                      onClick={() => handleDelete(image.uuid)}
                      disabled={Boolean(deletingUuid)}
                      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 text-sm font-bold text-rose-700 transition hover:bg-rose-100 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 disabled:opacity-60 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-300 dark:hover:bg-rose-900 dark:focus:ring-offset-zinc-950"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      {deletingUuid === image.uuid ? "Deleting" : "Delete"}
                    </button>
                  </div>
                  <p className="break-all text-xs font-semibold leading-5 text-zinc-500 dark:text-zinc-400">
                    {image.imageUrl}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export default ProductImagesPage;
