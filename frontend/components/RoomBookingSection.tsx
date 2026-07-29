"use client";

import { useState } from "react";
import BookingForm from "@/components/BookingForm";

export default function RoomBookingSection({
  roomId,
  nightlyRate,
  available,
}: {
  roomId: string;
  nightlyRate: number;
  available: boolean;
}) {
  const [subscriber, setSubscriber] = useState<{ email: string; phone: string } | null>(null);

  if (!available) {
    return (
      <div className="max-w-md rounded-2xl border border-white/10 bg-surface p-6">
        <p className="text-sm text-ivory/60">
          This room is currently unavailable for booking — it may be under maintenance or temporarily closed.
          Please check back later, or contact us directly for other options.
        </p>
      </div>
    );
  }

  if (!subscriber) {
    return <SubscribeGate onContinue={setSubscriber} />;
  }

  return (
    <BookingForm
      roomId={roomId}
      nightlyRate={nightlyRate}
      prefillEmail={subscriber.email}
      prefillPhone={subscriber.phone}
    />
  );
}

function SubscribeGate({ onContinue }: { onContinue: (v: { email: string; phone: string }) => void }) {
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError("Enter a valid email address.");
      return;
    }
    if (!phone.trim()) {
      setError("Enter a phone number.");
      return;
    }
    onContinue({ email, phone });
  }

  return (
    <form onSubmit={submit} className="max-w-md space-y-4 rounded-2xl border border-white/10 bg-surface p-6">
      <div>
        <p className="text-xs uppercase tracking-widest2 text-brass-light">One quick step</p>
        <h3 className="mt-1 font-display text-xl text-ivory">Register to reserve</h3>
        <p className="mt-2 text-sm text-ivory/50">
          Enter your email and phone number to continue to booking — no password needed.
        </p>
      </div>

      <label className="block">
        <span className="mb-1 block text-xs uppercase tracking-widest2 text-ivory/50">Email</span>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="jane@example.com"
          className="w-full rounded-lg border border-white/10 bg-ink px-3 py-2 text-sm text-ivory outline-none focus:border-brass"
        />
      </label>

      <label className="block">
        <span className="mb-1 block text-xs uppercase tracking-widest2 text-ivory/50">Phone number</span>
        <input
          type="tel"
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="0704 349 4331"
          className="w-full rounded-lg border border-white/10 bg-ink px-3 py-2 text-sm text-ivory outline-none focus:border-brass"
        />
      </label>

      {error && <p className="text-sm text-red-400">{error}</p>}

      <button
        type="submit"
        className="w-full rounded-full bg-brass px-6 py-3 text-sm font-medium text-ink transition-colors hover:bg-brass-light"
      >
        Continue to booking
      </button>
    </form>
  );
}
