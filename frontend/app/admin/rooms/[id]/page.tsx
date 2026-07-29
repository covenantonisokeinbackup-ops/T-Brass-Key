"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useAdminApi } from "@/lib/useAdminApi";
import RoomForm, { RoomFormValues } from "@/components/admin/RoomForm";
import PhysicalRoomsPanel from "@/components/admin/PhysicalRoomsPanel";

export default function EditRoomPage() {
  const { id } = useParams<{ id: string }>();
  const adminFetch = useAdminApi();
  const [initial, setInitial] = useState<RoomFormValues | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      const res = await adminFetch(`/rooms/admin/${id}`);
      if (!res) return;
      if (!res.ok) {
        setError("Couldn't load this room.");
        return;
      }
      const room = await res.json();
      setInitial({
        id: room.id,
        name: room.name,
        slug: room.slug,
        description: room.description,
        priceNaira: room.priceNaira,
        capacity: room.capacity,
        amenities: (room.amenities || []).join(", "),
        images: (room.images || []).join(", "),
        videoUrl: room.videoUrl || "",
        active: room.active,
        available: room.available,
      });
    })();
  }, [adminFetch, id]);

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:px-6 md:px-10">
      <p className="text-xs uppercase tracking-widest2 text-brass-light">Staff</p>
      <h1 className="mt-1 font-display text-3xl text-ivory">Edit room</h1>
      <div className="mt-8">
        {error && <p className="text-sm text-red-400">{error}</p>}
        {!initial && !error && <p className="text-sm text-ivory/50">Loading…</p>}
        {initial && <RoomForm initial={initial} />}
      </div>
      {initial && <PhysicalRoomsPanel roomId={id} />}
    </div>
  );
}
