"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import GuestStayView from "@/components/guest/GuestStayView";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface DoorLookup {
  occupied: boolean;
  bookingId?: string;
  roomNumber: string;
  guestFirstName?: string;
}

export default function RoomDoorPage() {
  const { physicalRoomId } = useParams<{ physicalRoomId: string }>();
  const [lookup, setLookup] = useState<DoorLookup | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${API_URL}/guest/door/${physicalRoomId}`);
        if (!res.ok) {
          setError("This QR code isn't recognized.");
          return;
        }
        setLookup(await res.json());
      } catch {
        setError("Couldn't reach the hotel's system. Please try again in a moment.");
      }
    })();
  }, [physicalRoomId]);

  if (error) return <div className="mx-auto max-w-md px-6 py-16 text-center text-red-400">{error}</div>;
  if (!lookup) return <div className="mx-auto max-w-md px-6 py-16 text-center text-ivory/50">Loading…</div>;

  if (!lookup.occupied) {
    return (
      <div className="mx-auto max-w-md px-6 py-16 text-center">
        <p className="text-xs uppercase tracking-widest2 text-brass-light">Room {lookup.roomNumber}</p>
        <h1 className="mt-2 font-display text-2xl text-ivory">Not currently occupied</h1>
        <p className="mt-4 text-sm text-ivory/50">
          This room doesn't have a checked-in guest right now. If you've just checked in, ask the front desk to
          complete your check-in and scan again.
        </p>
      </div>
    );
  }

  return <GuestStayView bookingId={lookup.bookingId!} />;
}
