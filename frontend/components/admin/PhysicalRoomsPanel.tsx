"use client";

import { useCallback, useEffect, useState } from "react";
import { useAdminApi } from "@/lib/useAdminApi";

interface PhysicalRoom {
  id: string;
  number: string;
  floor?: string | null;
  active: boolean;
}

export default function PhysicalRoomsPanel({ roomId }: { roomId: string }) {
  const adminFetch = useAdminApi();
  const [doors, setDoors] = useState<PhysicalRoom[] | null>(null);
  const [number, setNumber] = useState("");
  const [floor, setFloor] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const res = await adminFetch(`/physical-rooms/by-room?roomId=${roomId}`);
    if (!res) return;
    setDoors(res.ok ? await res.json() : []);
  }, [adminFetch, roomId]);

  useEffect(() => {
    load();
  }, [load]);

  async function addDoor(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!number.trim()) return;
    const res = await adminFetch("/physical-rooms", {
      method: "POST",
      body: JSON.stringify({ roomId, number: number.trim(), floor: floor.trim() || undefined }),
    });
    if (!res) return;
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      setError(data?.message || "Couldn't add that door — is the number already used for this room type?");
      return;
    }
    setNumber("");
    setFloor("");
    load();
  }

  const siteUrl = typeof window !== "undefined" ? window.location.origin : "";

  return (
    <div className="mt-10 rounded-2xl border border-white/10 bg-surface p-6">
      <h2 className="font-display text-xl text-ivory">Physical rooms (doors)</h2>
      <p className="mt-1 text-xs text-ivory/40">
        Each door below gets one permanent QR code — print it once and stick it in that room. It never needs
        replacing, even as different guests check in and out.
      </p>

      <form onSubmit={addDoor} className="mt-4 flex flex-wrap gap-2">
        <input
          value={number}
          onChange={(e) => setNumber(e.target.value)}
          placeholder="Room number, e.g. 101"
          className="rounded-lg border border-white/10 bg-ink px-3 py-2 text-sm text-ivory outline-none focus:border-brass"
        />
        <input
          value={floor}
          onChange={(e) => setFloor(e.target.value)}
          placeholder="Floor (optional)"
          className="rounded-lg border border-white/10 bg-ink px-3 py-2 text-sm text-ivory outline-none focus:border-brass"
        />
        <button
          type="submit"
          className="rounded-full bg-brass px-4 py-2 text-sm font-medium text-ink hover:bg-brass-light"
        >
          Add door
        </button>
      </form>
      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {doors?.map((door) => {
          const url = `${siteUrl}/room/${door.id}`;
          const qrImage = `https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${encodeURIComponent(url)}`;
          return (
            <div key={door.id} className="flex items-center gap-3 rounded-xl border border-white/10 bg-ink p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qrImage} alt={`QR for room ${door.number}`} className="h-20 w-20 rounded bg-white p-1" />
              <div>
                <p className="text-sm text-ivory">Room {door.number}</p>
                {door.floor && <p className="text-xs text-ivory/40">Floor {door.floor}</p>}
                <a href={url} target="_blank" rel="noreferrer" className="text-xs text-brass-light underline underline-offset-2">
                  Preview
                </a>
              </div>
            </div>
          );
        })}
        {doors && doors.length === 0 && (
          <p className="text-sm text-ivory/40">No doors added yet for this room type.</p>
        )}
      </div>
    </div>
  );
}
