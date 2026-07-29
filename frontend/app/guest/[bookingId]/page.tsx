"use client";

import { useParams } from "next/navigation";
import GuestStayView from "@/components/guest/GuestStayView";

// Direct per-stay link — mainly useful for staff testing a specific booking.
// The permanent, printed door QR uses /room/[physicalRoomId] instead.
export default function GuestPortalPage() {
  const { bookingId } = useParams<{ bookingId: string }>();
  return <GuestStayView bookingId={bookingId} />;
}
