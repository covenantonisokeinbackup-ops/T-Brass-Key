"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface Booking {
  id: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  status: "PENDING" | "CONFIRMED" | "CHECKED_IN" | "CHECKED_OUT" | "CANCELLED";
  totalNaira: number;
  specialRequest?: string | null;
  room: { id: string; name: string; images: string[] };
  user: { fullName: string; email: string; phone?: string | null };
}

const STATUS_FLOW: Record<Booking["status"], Booking["status"][]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["CHECKED_IN", "CANCELLED"],
  CHECKED_IN: ["CHECKED_OUT"],
  CHECKED_OUT: [],
  CANCELLED: [],
};

const STATUS_COLOR: Record<Booking["status"], string> = {
  PENDING: "text-ivory/50",
  CONFIRMED: "text-brass-light",
  CHECKED_IN: "text-green-400",
  CHECKED_OUT: "text-ivory/40",
  CANCELLED: "text-red-400",
};

export default function AdminDashboard() {
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const authedFetch = useCallback(
    async (path: string, init?: RequestInit) => {
      const token = localStorage.getItem("adminToken");
      if (!token) {
        router.push("/admin/login");
        return null;
      }
      const res = await fetch(`${API_URL}${path}`, {
        ...init,
        headers: {
          ...(init?.headers || {}),
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      if (res.status === 401) {
        localStorage.removeItem("adminToken");
        router.push("/admin/login");
        return null;
      }
      return res;
    },
    [router]
  );

  const load = useCallback(async () => {
    const res = await authedFetch("/bookings");
    if (!res) return;
    if (!res.ok) {
      setError("Couldn't load bookings.");
      return;
    }
    setBookings(await res.json());
  }, [authedFetch]);

  useEffect(() => {
    load();
  }, [load]);

  async function updateStatus(id: string, status: Booking["status"], physicalRoomId?: string) {
    setUpdatingId(id);
    const res = await authedFetch(`/bookings/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status, physicalRoomId }),
    });
    setUpdatingId(null);
    if (res?.ok) load();
    else if (res) {
      const data = await res.json().catch(() => null);
      alert(data?.message || "Couldn't update this booking.");
    }
  }

  function logout() {
    localStorage.removeItem("adminToken");
    router.push("/admin/login");
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:px-6 md:px-10">
      <div>
        <p className="text-xs uppercase tracking-widest2 text-brass-light">Staff</p>
        <h1 className="mt-1 font-display text-3xl text-ivory">Reservations</h1>
      </div>

      {error && <p className="mt-6 text-sm text-red-400">{error}</p>}

      {!bookings && !error && <p className="mt-6 text-sm text-ivory/50">Loading…</p>}

      {bookings && bookings.length === 0 && (
        <p className="mt-6 text-sm text-ivory/50">No bookings yet.</p>
      )}

      {bookings && bookings.length > 0 && (
        <div className="mt-8 overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface text-xs uppercase tracking-widest2 text-ivory/40">
              <tr>
                <th className="px-4 py-3">Guest</th>
                <th className="px-4 py-3">Room</th>
                <th className="px-4 py-3">Dates</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
                <th className="px-4 py-3">Guest portal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td className="px-4 py-3">
                    <div className="text-ivory">{b.user.fullName}</div>
                    <div className="text-xs text-ivory/40">{b.user.email}</div>
                    {b.user.phone && <div className="text-xs text-ivory/40">{b.user.phone}</div>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {b.room.images?.[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={b.room.images[0]} alt={b.room.name} className="h-10 w-14 rounded object-cover" />
                      ) : (
                        <div className="h-10 w-14 rounded bg-surface2" />
                      )}
                      <span className="text-ivory/80">{b.room.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-ivory/60">
                    {new Date(b.checkIn).toLocaleDateString()} → {new Date(b.checkOut).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-brass-light">₦{b.totalNaira.toLocaleString()}</td>
                  <td className={`px-4 py-3 font-medium ${STATUS_COLOR[b.status]}`}>{b.status}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      {STATUS_FLOW[b.status].map((next) =>
                        next === "CHECKED_IN" ? (
                          <CheckInAction
                            key={next}
                            bookingId={b.id}
                            roomId={b.room.id}
                            disabled={updatingId === b.id}
                            onCheckIn={(physicalRoomId) => updateStatus(b.id, next, physicalRoomId)}
                          />
                        ) : (
                          <button
                            key={next}
                            disabled={updatingId === b.id}
                            onClick={() => updateStatus(b.id, next)}
                            className="rounded-full border border-white/10 px-3 py-1 text-xs text-ivory/70 hover:border-brass/40 hover:text-brass-light disabled:opacity-40"
                          >
                            {next.replace("_", " ").toLowerCase()}
                          </button>
                        )
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {b.status === "CHECKED_IN" ? (
                      <GuestPortalLink bookingId={b.id} />
                    ) : (
                      <span className="text-xs text-ivory/30">Available after check-in</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function GuestPortalLink({ bookingId }: { bookingId: string }) {
  const siteUrl = typeof window !== "undefined" ? window.location.origin : "";
  const url = `${siteUrl}/guest/${bookingId}`;
  const qrImage = `https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(url)}`;

  return (
    <div className="flex items-center gap-2">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={qrImage} alt="Guest portal QR code" className="h-12 w-12 rounded border border-white/10 bg-white p-1" />
      <a
        href={`/guest/${bookingId}`}
        target="_blank"
        rel="noreferrer"
        className="text-xs text-brass-light underline underline-offset-2"
      >
        Open
      </a>
    </div>
  );
}

function CheckInAction({
  bookingId,
  roomId,
  disabled,
  onCheckIn,
}: {
  bookingId: string;
  roomId: string;
  disabled: boolean;
  onCheckIn: (physicalRoomId: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [doors, setDoors] = useState<{ id: string; number: string; occupied: boolean }[] | null>(null);
  const [selected, setSelected] = useState("");

  async function openPicker() {
    setOpen(true);
    if (doors) return;
    const token = localStorage.getItem("adminToken");
    const res = await fetch(`${API_URL}/physical-rooms`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const all = res.ok ? await res.json() : [];
    setDoors(all.filter((d: any) => d.roomId === roomId));
  }

  if (!open) {
    return (
      <button
        disabled={disabled}
        onClick={openPicker}
        className="rounded-full border border-white/10 px-3 py-1 text-xs text-ivory/70 hover:border-brass/40 hover:text-brass-light disabled:opacity-40"
      >
        checked in
      </button>
    );
  }

  const availableDoors = doors?.filter((d) => !d.occupied) || [];

  return (
    <div className="flex items-center gap-1">
      <select
        value={selected}
        onChange={(e) => setSelected(e.target.value)}
        className="rounded border border-white/10 bg-ink px-2 py-1 text-xs text-ivory"
      >
        <option value="">
          {doors === null ? "Loading doors…" : availableDoors.length === 0 ? "No free doors" : "Pick a room"}
        </option>
        {availableDoors.map((d) => (
          <option key={d.id} value={d.id}>
            Room {d.number}
          </option>
        ))}
      </select>
      <button
        disabled={!selected || disabled}
        onClick={() => selected && onCheckIn(selected)}
        className="rounded-full bg-brass px-3 py-1 text-xs font-medium text-ink disabled:opacity-40"
      >
        Confirm
      </button>
    </div>
  );
}
