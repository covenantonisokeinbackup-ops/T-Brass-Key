"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAdminApi } from "@/lib/useAdminApi";

interface Room {
  id: string;
  name: string;
  slug: string;
  priceNaira: number;
  capacity: number;
  active: boolean;
  available: boolean;
  images: string[];
}

export default function AdminRoomsPage() {
  const adminFetch = useAdminApi();
  const [rooms, setRooms] = useState<Room[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      const res = await adminFetch("/rooms/admin/all");
      if (!res) return;
      if (!res.ok) {
        setError("Couldn't load rooms.");
        return;
      }
      setRooms(await res.json());
    })();
  }, [adminFetch]);

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:px-6 md:px-10">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-widest2 text-brass-light">Staff</p>
          <h1 className="mt-1 font-display text-3xl text-ivory">Rooms</h1>
        </div>
        <Link
          href="/admin/rooms/new"
          className="rounded-full bg-brass px-5 py-2 text-sm font-medium text-ink transition-colors hover:bg-brass-light"
        >
          Add room
        </Link>
      </div>

      {error && <p className="mt-6 text-sm text-red-400">{error}</p>}
      {!rooms && !error && <p className="mt-6 text-sm text-ivory/50">Loading…</p>}
      {rooms && rooms.length === 0 && <p className="mt-6 text-sm text-ivory/50">No rooms yet.</p>}

      {rooms && rooms.length > 0 && (
        <div className="mt-8 overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface text-xs uppercase tracking-widest2 text-ivory/40">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Slug</th>
                <th className="px-4 py-3">Price / night</th>
                <th className="px-4 py-3">Capacity</th>
                <th className="px-4 py-3">Photo</th>
                <th className="px-4 py-3">Visible</th>
                <th className="px-4 py-3">Available</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {rooms.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3 text-ivory">{r.name}</td>
                  <td className="px-4 py-3 text-ivory/50">{r.slug}</td>
                  <td className="px-4 py-3 text-brass-light">₦{r.priceNaira.toLocaleString()}</td>
                  <td className="px-4 py-3 text-ivory/70">{r.capacity}</td>
                  <td className="px-4 py-3">
                    {r.images?.[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={r.images[0]} alt={r.name} className="h-10 w-14 rounded object-cover" />
                    ) : (
                      <span className="text-xs text-ivory/30">None</span>
                    )}
                  </td>
                  <td className={`px-4 py-3 ${r.active ? "text-emerald-400" : "text-ivory/40"}`}>
                    {r.active ? "Yes" : "No"}
                  </td>
                  <td className={`px-4 py-3 ${r.available ? "text-emerald-400" : "text-red-400"}`}>
                    {r.available ? "Yes" : "No"}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/rooms/${r.id}`}
                      className="rounded-full border border-white/10 px-3 py-1 text-xs text-ivory/70 hover:border-brass/40 hover:text-brass-light"
                    >
                      Edit
                    </Link>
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
