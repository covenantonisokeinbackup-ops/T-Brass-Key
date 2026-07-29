"use client";

import { useCallback, useEffect, useState } from "react";
import { useAdminApi } from "@/lib/useAdminApi";

interface OrderItem {
  name: string;
  priceNaira: number;
  qty: number;
}

interface Order {
  id: string;
  items: OrderItem[];
  totalNaira: number;
  status: "PENDING" | "ACCEPTED" | "PREPARING" | "READY" | "DELIVERED";
  createdAt: string;
  booking: { room: { name: string }; user: { fullName: string } };
}

const NEXT_STATUS: Record<Order["status"], Order["status"] | null> = {
  PENDING: "ACCEPTED",
  ACCEPTED: "PREPARING",
  PREPARING: "READY",
  READY: "DELIVERED",
  DELIVERED: null,
};

export default function KitchenPage() {
  const adminFetch = useAdminApi();
  const [orders, setOrders] = useState<Order[] | null>(null);

  const load = useCallback(async () => {
    const res = await adminFetch("/orders/kitchen");
    if (!res) return;
    setOrders(res.ok ? await res.json() : []);
  }, [adminFetch]);

  useEffect(() => {
    load();
    const interval = setInterval(load, 8000);
    return () => clearInterval(interval);
  }, [load]);

  async function advance(order: Order) {
    const next = NEXT_STATUS[order.status];
    if (!next) return;
    await adminFetch(`/orders/${order.id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status: next }),
    });
    load();
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 sm:px-6 md:px-10">
      <p className="text-xs uppercase tracking-widest2 text-brass-light">Staff</p>
      <h1 className="mt-1 font-display text-3xl text-ivory">Kitchen</h1>

      {!orders && <p className="mt-6 text-sm text-ivory/50">Loading…</p>}
      {orders && orders.length === 0 && <p className="mt-6 text-sm text-ivory/50">No active orders.</p>}

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {orders?.map((order) => (
          <div key={order.id} className="rounded-2xl border border-white/10 bg-surface p-4">
            <p className="text-xs uppercase tracking-widest2 text-brass-light">{order.booking.room.name}</p>
            <p className="text-sm text-ivory/60">{order.booking.user.fullName}</p>
            <ul className="mt-3 space-y-1 text-sm text-ivory/80">
              {order.items.map((item, i) => (
                <li key={i}>
                  {item.qty}× {item.name}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-brass-light">₦{order.totalNaira.toLocaleString()}</p>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-xs uppercase tracking-widest2 text-ivory/50">{order.status}</span>
              {NEXT_STATUS[order.status] && (
                <button
                  onClick={() => advance(order)}
                  className="rounded-full bg-brass px-4 py-1.5 text-xs font-medium text-ink hover:bg-brass-light"
                >
                  Mark {NEXT_STATUS[order.status]?.toLowerCase()}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
