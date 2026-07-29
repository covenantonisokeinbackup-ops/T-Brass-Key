"use client";

import { useCallback, useEffect, useState } from "react";
import { useAdminApi } from "@/lib/useAdminApi";

interface ServiceRequest {
  id: string;
  type: string;
  note?: string | null;
  status: "PENDING" | "ACKNOWLEDGED" | "DONE";
  createdAt: string;
  booking: { room: { name: string }; user: { fullName: string } };
}

const NEXT_STATUS: Record<ServiceRequest["status"], ServiceRequest["status"] | null> = {
  PENDING: "ACKNOWLEDGED",
  ACKNOWLEDGED: "DONE",
  DONE: null,
};

const TYPE_LABELS: Record<string, string> = {
  housekeeping: "Housekeeping",
  laundry: "Laundry",
  taxi: "Taxi",
  airport_pickup: "Airport pickup",
  maintenance: "Maintenance",
  extra_towels: "Extra towels",
  wake_up_call: "Wake-up call",
};

export default function RequestsPage() {
  const adminFetch = useAdminApi();
  const [requests, setRequests] = useState<ServiceRequest[] | null>(null);

  const load = useCallback(async () => {
    const res = await adminFetch("/service-requests/ops");
    if (!res) return;
    setRequests(res.ok ? await res.json() : []);
  }, [adminFetch]);

  useEffect(() => {
    load();
    const interval = setInterval(load, 8000);
    return () => clearInterval(interval);
  }, [load]);

  async function advance(req: ServiceRequest) {
    const next = NEXT_STATUS[req.status];
    if (!next) return;
    await adminFetch(`/service-requests/${req.id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status: next }),
    });
    load();
  }

  return (
    <div className="mx-auto max-w-4xl px-5 py-10 sm:px-6 md:px-10">
      <p className="text-xs uppercase tracking-widest2 text-brass-light">Staff</p>
      <h1 className="mt-1 font-display text-3xl text-ivory">Guest requests</h1>

      {!requests && <p className="mt-6 text-sm text-ivory/50">Loading…</p>}
      {requests && requests.length === 0 && <p className="mt-6 text-sm text-ivory/50">No open requests.</p>}

      <div className="mt-8 space-y-3">
        {requests?.map((req) => (
          <div key={req.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-surface p-4">
            <div>
              <p className="text-sm text-ivory">
                {TYPE_LABELS[req.type] || req.type} — {req.booking.room.name}
              </p>
              <p className="text-xs text-ivory/40">{req.booking.user.fullName}</p>
              {req.note && <p className="mt-1 text-xs text-ivory/50">"{req.note}"</p>}
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs uppercase tracking-widest2 text-ivory/50">{req.status}</span>
              {NEXT_STATUS[req.status] && (
                <button
                  onClick={() => advance(req)}
                  className="rounded-full bg-brass px-4 py-1.5 text-xs font-medium text-ink hover:bg-brass-light"
                >
                  Mark {NEXT_STATUS[req.status]?.toLowerCase()}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
