"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const schema = z
  .object({
    checkIn: z.string().min(1, "Required"),
    checkOut: z.string().min(1, "Required"),
    guests: z.coerce.number().min(1).max(6),
    guestName: z.string().min(2, "Enter your full name"),
    guestEmail: z.string().email("Enter a valid email"),
    guestPhone: z.string().optional(),
    specialRequest: z.string().optional(),
  })
  .refine((data) => new Date(data.checkOut) > new Date(data.checkIn), {
    message: "Check-out must be after check-in",
    path: ["checkOut"],
  });

type FormValues = z.infer<typeof schema>;

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default function BookingForm({
  roomId,
  nightlyRate,
  prefillEmail,
  prefillPhone,
}: {
  roomId: string;
  nightlyRate: number;
  prefillEmail?: string;
  prefillPhone?: string;
}) {
  const [result, setResult] = useState<
    { status: "success"; bookingId: string; totalNaira: number } | { status: "error"; message: string } | null
  >(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { guests: 1, guestEmail: prefillEmail, guestPhone: prefillPhone },
  });

  const checkIn = watch("checkIn");
  const checkOut = watch("checkOut");
  const nights =
    checkIn && checkOut && new Date(checkOut) > new Date(checkIn)
      ? Math.ceil((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000)
      : 0;

  async function onSubmit(values: FormValues) {
    setSubmitting(true);
    setResult(null);
    try {
      const res = await fetch(`${API_URL}/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, roomId }),
      });
      const data = await res.json();

      if (!res.ok) {
        setResult({ status: "error", message: data.message || "Something went wrong. Try again." });
      } else {
        setResult({ status: "success", bookingId: data.id, totalNaira: data.totalNaira });
      }
    } catch {
      setResult({
        status: "error",
        message: "Couldn't reach the booking server. Make sure the backend is running.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  if (result?.status === "success") {
    return (
      <div className="rounded-2xl border border-brass/30 bg-surface p-6">
        <p className="text-xs uppercase tracking-widest2 text-brass-light">Reservation received</p>
        <h3 className="mt-2 font-display text-2xl text-ivory">You're pencilled in.</h3>
        <p className="mt-3 text-sm text-ivory/60">
          Booking reference <span className="text-ivory">{result.bookingId}</span> — total{" "}
          <span className="text-brass-light">₦{result.totalNaira.toLocaleString()}</span>. This is currently
          pending; payment integration will confirm it automatically once wired up.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 rounded-2xl border border-white/10 bg-surface p-6">
      <div className="grid grid-cols-2 gap-4">
        <Field label="Check-in" error={errors.checkIn?.message}>
          <input type="date" {...register("checkIn")} className={inputClass} />
        </Field>
        <Field label="Check-out" error={errors.checkOut?.message}>
          <input type="date" {...register("checkOut")} className={inputClass} />
        </Field>
      </div>

      <Field label="Guests" error={errors.guests?.message}>
        <input type="number" min={1} max={6} {...register("guests")} className={inputClass} />
      </Field>

      <Field label="Full name" error={errors.guestName?.message}>
        <input type="text" {...register("guestName")} className={inputClass} placeholder="Jane Doe" />
      </Field>

      <Field label="Email" error={errors.guestEmail?.message}>
        <input
          type="email"
          {...register("guestEmail")}
          readOnly={Boolean(prefillEmail)}
          className={`${inputClass} ${prefillEmail ? "opacity-60" : ""}`}
          placeholder="jane@example.com"
        />
      </Field>

      <Field label="Phone" error={errors.guestPhone?.message}>
        <input
          type="tel"
          {...register("guestPhone")}
          readOnly={Boolean(prefillPhone)}
          className={`${inputClass} ${prefillPhone ? "opacity-60" : ""}`}
          placeholder="0704 349 4331"
        />
      </Field>

      <Field label="Special request (optional)">
        <textarea {...register("specialRequest")} rows={2} className={inputClass} />
      </Field>

      {nights > 0 && (
        <p className="text-sm text-ivory/60">
          {nights} night{nights > 1 ? "s" : ""} × ₦{nightlyRate.toLocaleString()} ={" "}
          <span className="text-brass-light">₦{(nights * nightlyRate).toLocaleString()}</span>
        </p>
      )}

      {result?.status === "error" && <p className="text-sm text-red-400">{result.message}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-full bg-brass px-6 py-3 text-sm font-medium text-ink transition-colors hover:bg-brass-light disabled:opacity-50"
      >
        {submitting ? "Checking availability…" : "Reserve now"}
      </button>
    </form>
  );
}

const inputClass =
  "w-full rounded-lg border border-white/10 bg-ink px-3 py-2 text-sm text-ivory outline-none focus:border-brass";

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs uppercase tracking-widest2 text-ivory/50">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-red-400">{error}</span>}
    </label>
  );
}
