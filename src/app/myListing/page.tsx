"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, Pencil, PlusCircle, Trash2 } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import {
  API_BASE_URL,
  getAccessToken,
  getApiErrorMessage,
  readApiJson,
} from "@/app/lib/api";
import type { Studio } from "@/data/studios";
import { categories } from "@/data/categories";
import { toast } from "sonner";
import PageSkeleton from "@/components/page-skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

const amenitiesList = [
  "Wi-Fi",
  "Air Conditioning",
  "Parking",
  "Lighting Equipment",
  "Soundproofing",
  "Camera Equipment",
  "Furniture",
  "Restroom",
];

export default function MyListingsPage() {
  const [studios, setStudios] = useState<Studio[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Studio | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    location: "",
    price: "",
    securityDeposit: "",
    maxCapacity: "",
    image: "",
    overview: "",
    amenities: [] as string[],
    galleryText: "",
  });

  const [loading, setLoading] = useState(true);

  const fetchStudios = useCallback(async () => {
    try {
      const token = await getAccessToken();

      const response = await fetch(`${API_BASE_URL}/api/my-studios`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await readApiJson<Studio[]>(response);

      if (!response.ok) {
        throw new Error(getApiErrorMessage(data) || "Failed to load studios");
      }

      setStudios(Array.isArray(data) ? data : []);
      setError("");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Something went wrong";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(fetchStudios);
  }, [fetchStudios]);

  const handleEdit = (studio: Studio) => {
    setEditingId(studio.id);
    const galleryExtra = (studio.gallery ?? []).filter(
      (url) => url && url !== studio.image
    );

    setFormData({
      name: studio.name,
      category: studio.category,
      location: studio.location,
      price: String(studio.price),
      securityDeposit: String(studio.securityDeposit ?? 0),
      maxCapacity: String(studio.maxCapacity ?? 1),
      image: studio.image,
      overview: studio.overview || "",
      amenities: Array.isArray(studio.amenities) ? studio.amenities : [],
      galleryText: galleryExtra.join("\n"),
    });
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleAmenityToggle = (amenity: string) => {
    setFormData((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((item) => item !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const body = new FormData();
      body.append("image", file);
      const response = await fetch("/api/upload", { method: "POST", body });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to upload image");
      }
      setFormData((prev) => ({ ...prev, image: data.url }));
      toast.success("Image uploaded!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Image upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingId) return;

    if (formData.amenities.length === 0) {
      toast.error("Please select at least one amenity");
      return;
    }

    try {
      setSaving(true);
      const token = await getAccessToken();
      const extraGallery = formData.galleryText
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean);

      const response = await fetch(`${API_BASE_URL}/api/studios/${editingId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: formData.name,
          category: formData.category,
          location: formData.location,
          price: Number(formData.price),
          securityDeposit: Number(formData.securityDeposit),
          maxCapacity: Number(formData.maxCapacity),
          image: formData.image,
          gallery: [formData.image, ...extraGallery],
          amenities: formData.amenities,
          overview: formData.overview,
        }),
      });

      const data = await readApiJson<unknown>(response);

      if (!response.ok) {
        throw new Error(getApiErrorMessage(data) || "Update failed");
      }

      toast.success("Studio updated successfully!");
      setEditingId(null);
      await fetchStudios();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      const token = await getAccessToken();
      const response = await fetch(
        `${API_BASE_URL}/api/studios/${deleteTarget.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await readApiJson<unknown>(response);

      if (!response.ok) {
        throw new Error(getApiErrorMessage(data) || "Delete failed");
      }

      setStudios((prev) =>
        prev.filter((studio) => studio.id !== deleteTarget.id)
      );
      if (editingId === deleteTarget.id) {
        setEditingId(null);
      }
      setDeleteTarget(null);
      toast.success("Studio deleted successfully!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return <PageSkeleton />;
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 font-sans text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Navbar />

      <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Host Workspace
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
              My Studio Listings
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Manage your published studios, pricing, amenities, and gallery.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/dashboard/host-bookings"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-emerald-500 hover:text-emerald-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            >
              Incoming Requests
            </Link>
            <Link
              href="/addStudio"
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              <PlusCircle size={17} />
              Add New Studio
            </Link>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300">
            {error}
          </div>
        )}

        {studios.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              You haven&apos;t added any studios yet
            </h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              List your creative workspace and start receiving booking requests.
            </p>
            <Link
              href="/addStudio"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <PlusCircle size={17} />
              Add Your First Studio
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {studios.map((studio) => (
              <article
                key={studio.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={studio.image}
                  alt={studio.name}
                  className="aspect-[16/10] w-full object-cover"
                />

                <div className="flex flex-1 flex-col p-5">
                  <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    {studio.category}
                  </span>
                  <h2 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                    {studio.name}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    {studio.location}
                  </p>
                  <p className="mt-2 text-base font-bold text-slate-900 dark:text-white">
                    ${studio.price}{" "}
                    <span className="text-xs font-normal text-slate-500">
                      / hour
                    </span>
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2 pt-3">
                    <Link
                      href={`/studios/${studio.id}`}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <ExternalLink size={14} />
                      View
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleEdit(studio)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      <Pencil size={14} />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(studio)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700"
                    >
                      <Trash2 size={14} />
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {editingId && (
          <form
            onSubmit={handleUpdate}
            className="mt-10 space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                Edit Studio
              </h2>
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="text-sm font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400"
              >
                Close
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Studio Name
                </label>
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Studio name"
                  required
                  className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Category
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                >
                  <option value="">Select category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                  {formData.category &&
                    !categories.some((c) => c.name === formData.category) && (
                      <option value={formData.category}>
                        {formData.category}
                      </option>
                    )}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
              <div className="sm:col-span-1">
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Location
                </label>
                <input
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="Location"
                  required
                  className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Price ($/hr)
                </label>
                <input
                  name="price"
                  type="number"
                  min="1"
                  value={formData.price}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Deposit ($)
                </label>
                <input
                  name="securityDeposit"
                  type="number"
                  min="0"
                  value={formData.securityDeposit}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Max Capacity
                </label>
                <input
                  name="maxCapacity"
                  type="number"
                  min="1"
                  value={formData.maxCapacity}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Primary Image URL
                </label>
                <input
                  name="image"
                  type="url"
                  value={formData.image}
                  onChange={handleChange}
                  placeholder="Image URL"
                  required
                  className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Upload Replacement Image
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploading}
                  className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Additional Gallery URLs (one per line)
              </label>
              <textarea
                name="galleryText"
                value={formData.galleryText}
                onChange={handleChange}
                rows={3}
                placeholder="https://example.com/photo-2.jpg"
                className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Amenities
              </label>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {amenitiesList.map((amenity) => (
                  <label
                    key={amenity}
                    className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 p-2.5 text-xs text-slate-700 dark:border-slate-800 dark:text-slate-200"
                  >
                    <input
                      type="checkbox"
                      checked={formData.amenities.includes(amenity)}
                      onChange={() => handleAmenityToggle(amenity)}
                      className="h-4 w-4 accent-emerald-500"
                    />
                    {amenity}
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Detailed Overview
              </label>
              <textarea
                name="overview"
                value={formData.overview}
                onChange={handleChange}
                rows={4}
                required
                className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={saving || uploading}
                className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                {saving ? "Saving..." : "Update Studio"}
              </button>

              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </main>

      <Footer />

      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Studio Listing?</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete &ldquo;{deleteTarget?.name}
              &rdquo;? Active bookings for this studio will be cancelled.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteTarget(null)}
            >
              Keep Listing
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={deleting}
              onClick={() => void confirmDelete()}
            >
              {deleting ? "Deleting..." : "Delete Studio"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
