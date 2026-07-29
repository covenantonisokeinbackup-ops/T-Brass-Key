"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAdminApi } from "@/lib/useAdminApi";

export interface RoomFormValues {
  id?: string;
  name: string;
  slug: string;
  description: string;
  priceNaira: number;
  capacity: number;
  amenities: string;
  images: string;
  videoUrl: string;
  active: boolean;
  available: boolean;
}

const inputClass =
  "w-full rounded-lg border border-white/10 bg-ink px-3 py-2 text-sm text-ivory outline-none focus:border-brass";

export default function RoomForm({ initial }: { initial?: RoomFormValues }) {
  const router = useRouter();
  const adminFetch = useAdminApi();
  const isEdit = Boolean(initial?.id);

  const [values, setValues] = useState<RoomFormValues>(
    initial ?? {
      name: "",
      slug: "",
      description: "",
      priceNaira: 0,
      capacity: 2,
      amenities: "",
      images: "",
      videoUrl: "",
      active: true,
      available: true,
    }
  );
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function update<K extends keyof RoomFormValues>(key: K, value: RoomFormValues[K]) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    const body = {
      name: values.name,
      slug: values.slug,
      description: values.description,
      priceNaira: Number(values.priceNaira),
      capacity: Number(values.capacity),
      amenities: values.amenities
        .split(",")
        .map((a) => a.trim())
        .filter(Boolean),
      images: values.images
        .split(",")
        .map((a) => a.trim())
        .filter(Boolean),
      videoUrl: values.videoUrl.trim() || null,
      active: values.active,
      available: values.available,
    };

    const res = await adminFetch(isEdit ? `/rooms/admin/${initial!.id}` : "/rooms", {
      method: isEdit ? "PATCH" : "POST",
      body: JSON.stringify(body),
    });

    setSubmitting(false);
    if (!res) return;
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      setError(data?.message || "Something went wrong saving this room.");
      return;
    }
    router.push("/admin/rooms");
  }

  return (
    <form onSubmit={onSubmit} className="max-w-lg space-y-4">
      <Field label="Name">
        <input
          type="text"
          required
          value={values.name}
          onChange={(e) => update("name", e.target.value)}
          className={inputClass}
        />
      </Field>

      <Field label="Slug" hint="Used in the URL, e.g. /rooms/executive-suite — lowercase, hyphens only">
        <input
          type="text"
          required
          pattern="[a-z0-9-]+"
          value={values.slug}
          onChange={(e) => update("slug", e.target.value)}
          className={inputClass}
        />
      </Field>

      <Field label="Description">
        <textarea
          required
          rows={3}
          value={values.description}
          onChange={(e) => update("description", e.target.value)}
          className={inputClass}
        />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Price / night (₦)">
          <input
            type="number"
            required
            min={0}
            value={values.priceNaira}
            onChange={(e) => update("priceNaira", Number(e.target.value) as any)}
            className={inputClass}
          />
        </Field>
        <Field label="Capacity">
          <input
            type="number"
            required
            min={1}
            value={values.capacity}
            onChange={(e) => update("capacity", Number(e.target.value) as any)}
            className={inputClass}
          />
        </Field>
      </div>

      <Field label="Amenities" hint="Comma-separated, e.g. King bed, Work desk, Smart TV">
        <input
          type="text"
          value={values.amenities}
          onChange={(e) => update("amenities", e.target.value)}
          className={inputClass}
        />
      </Field>

      <Field
        label="Image URLs"
        hint="Comma-separated links to hosted images (e.g. from Cloudinary, Imgur, or your own storage). First one is used as the main photo."
      >
        <input
          type="text"
          value={values.images}
          onChange={(e) => update("images", e.target.value)}
          placeholder="https://example.com/room1.jpg, https://example.com/room2.jpg"
          className={inputClass}
        />
      </Field>

      <Field label="Video URL (optional)" hint="A direct link to a hosted video file (.mp4)">
        <input
          type="text"
          value={values.videoUrl}
          onChange={(e) => update("videoUrl", e.target.value)}
          placeholder="https://example.com/room-tour.mp4"
          className={inputClass}
        />
      </Field>

      {values.images.split(",").map((u) => u.trim()).filter(Boolean).length > 0 && (
        <div className="flex gap-2 overflow-x-auto">
          {values.images
            .split(",")
            .map((u) => u.trim())
            .filter(Boolean)
            .map((url, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={i}
                src={url}
                alt="Preview"
                className="h-16 w-24 flex-shrink-0 rounded-lg border border-white/10 object-cover"
                onError={(e) => (e.currentTarget.style.opacity = "0.2")}
              />
            ))}
        </div>
      )}

      <div className="space-y-2">
        <label className="flex items-center gap-2 text-sm text-ivory/70">
          <input
            type="checkbox"
            checked={values.active}
            onChange={(e) => update("active", e.target.checked)}
            className="h-4 w-4 rounded border-white/20 bg-ink accent-[#C9A15A]"
          />
          Visible on the public site
        </label>
        <label className="flex items-center gap-2 text-sm text-ivory/70">
          <input
            type="checkbox"
            checked={values.available}
            onChange={(e) => update("available", e.target.checked)}
            className="h-4 w-4 rounded border-white/20 bg-ink accent-[#C9A15A]"
          />
          Currently available for booking (uncheck for maintenance/closure)
        </label>
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-full bg-brass px-6 py-3 text-sm font-medium text-ink transition-colors hover:bg-brass-light disabled:opacity-50"
        >
          {submitting ? "Saving…" : isEdit ? "Save changes" : "Create room"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/rooms")}
          className="rounded-full border border-white/10 px-6 py-3 text-sm text-ivory/60 hover:text-brass-light"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs uppercase tracking-widest2 text-ivory/50">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-ivory/30">{hint}</span>}
    </label>
  );
}
