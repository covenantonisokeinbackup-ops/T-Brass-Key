"use client";

import { useEffect, useState, useCallback } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface Stay {
  id: string;
  status: string;
  guestFirstName: string;
  roomName: string;
  canOrder: boolean;
}

interface MenuItem {
  id: string;
  name: string;
  description?: string;
  priceNaira: number;
  category: string;
}

interface Bill {
  roomChargeNaira: number;
  deliveredOrdersNaira: number;
  totalDueNaira: number;
}

const SERVICE_REQUESTS = [
  { type: "housekeeping", label: "Housekeeping" },
  { type: "extra_towels", label: "Extra towels" },
  { type: "laundry", label: "Laundry" },
  { type: "taxi", label: "Call a taxi" },
  { type: "airport_pickup", label: "Airport pickup" },
  { type: "wake_up_call", label: "Wake-up call" },
  { type: "maintenance", label: "Maintenance issue" },
];

export default function GuestStayView({ bookingId }: { bookingId: string }) {
  const [stay, setStay] = useState<Stay | null>(null);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [bill, setBill] = useState<Bill | null>(null);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    try {
      const [stayRes, menuRes, billRes] = await Promise.all([
        fetch(`${API_URL}/guest/${bookingId}`),
        fetch(`${API_URL}/menu`),
        fetch(`${API_URL}/bookings/${bookingId}/bill`),
      ]);
      if (!stayRes.ok) {
        setError("This link isn't valid, or the stay wasn't found.");
        return;
      }
      setStay(await stayRes.json());
      setMenu(menuRes.ok ? await menuRes.json() : []);
      setBill(billRes.ok ? await billRes.json() : null);
    } catch {
      setError("Couldn't reach the hotel's system. Please try again in a moment.");
    }
  }, [bookingId]);

  useEffect(() => {
    load();
    const interval = setInterval(load, 15000); // light polling, not real-time
    return () => clearInterval(interval);
  }, [load]);

  function addToCart(id: string) {
    setCart((c) => ({ ...c, [id]: (c[id] || 0) + 1 }));
  }
  function removeFromCart(id: string) {
    setCart((c) => {
      const next = { ...c };
      if (next[id] > 1) next[id] -= 1;
      else delete next[id];
      return next;
    });
  }

  async function submitOrder() {
    const items = Object.entries(cart).map(([menuItemId, qty]) => ({ menuItemId, qty }));
    if (items.length === 0) return;
    const res = await fetch(`${API_URL}/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookingId, items }),
    });
    if (res.ok) {
      setCart({});
      setNotice("Order sent to the kitchen.");
      load();
    } else {
      const data = await res.json().catch(() => null);
      setNotice(data?.message || "Couldn't place that order.");
    }
  }

  async function submitRequest(type: string) {
    const res = await fetch(`${API_URL}/service-requests`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookingId, type }),
    });
    setNotice(res.ok ? "Request sent to the front desk." : "Couldn't send that request.");
  }

  if (error) {
    return <div className="mx-auto max-w-md px-6 py-16 text-center text-red-400">{error}</div>;
  }
  if (!stay) {
    return <div className="mx-auto max-w-md px-6 py-16 text-center text-ivory/50">Loading your stay…</div>;
  }
  if (!stay.canOrder) {
    return (
      <div className="mx-auto max-w-md px-6 py-16 text-center">
        <p className="text-xs uppercase tracking-widest2 text-brass-light">Welcome</p>
        <h1 className="mt-2 font-display text-2xl text-ivory">Hi {stay.guestFirstName}</h1>
        <p className="mt-4 text-sm text-ivory/50">
          This portal opens once your stay is checked in. If you've just arrived, ask the front desk to check you
          in and this page will unlock automatically.
        </p>
      </div>
    );
  }

  const cartTotal = Object.entries(cart).reduce((sum, [id, qty]) => {
    const item = menu.find((m) => m.id === id);
    return sum + (item ? item.priceNaira * qty : 0);
  }, 0);

  return (
    <div className="mx-auto max-w-lg px-5 pb-32 pt-10">
      <p className="text-xs uppercase tracking-widest2 text-brass-light">{stay.roomName}</p>
      <h1 className="mt-1 font-display text-3xl text-ivory">Hi {stay.guestFirstName}</h1>

      {bill && (
        <div className="mt-4 rounded-xl border border-white/10 bg-surface p-4 text-sm">
          <div className="flex justify-between text-ivory/60">
            <span>Room charge</span>
            <span>₦{bill.roomChargeNaira.toLocaleString()}</span>
          </div>
          <div className="mt-1 flex justify-between text-ivory/60">
            <span>Orders (delivered)</span>
            <span>₦{bill.deliveredOrdersNaira.toLocaleString()}</span>
          </div>
          <div className="mt-2 flex justify-between border-t border-white/10 pt-2 font-medium text-brass-light">
            <span>Running total</span>
            <span>₦{bill.totalDueNaira.toLocaleString()}</span>
          </div>
        </div>
      )}

      {notice && <p className="mt-4 text-sm text-brass-light">{notice}</p>}

      <h2 className="mt-8 font-display text-xl text-ivory">Order food & drinks</h2>
      <div className="mt-4 space-y-2">
        {menu.map((item) => (
          <div key={item.id} className="flex items-center justify-between rounded-lg border border-white/10 bg-surface p-3">
            <div>
              <p className="text-sm text-ivory">{item.name}</p>
              <p className="text-xs text-ivory/40">₦{item.priceNaira.toLocaleString()}</p>
            </div>
            <div className="flex items-center gap-3">
              {cart[item.id] ? (
                <>
                  <button onClick={() => removeFromCart(item.id)} className="h-7 w-7 rounded-full border border-white/20 text-ivory">
                    −
                  </button>
                  <span className="w-4 text-center text-sm">{cart[item.id]}</span>
                </>
              ) : null}
              <button onClick={() => addToCart(item.id)} className="h-7 w-7 rounded-full border border-brass/40 text-brass-light">
                +
              </button>
            </div>
          </div>
        ))}
        {menu.length === 0 && <p className="text-sm text-ivory/40">Menu isn't set up yet — ask the front desk.</p>}
      </div>

      {cartTotal > 0 && (
        <div className="fixed bottom-0 left-0 right-0 border-t border-white/10 bg-ink p-4">
          <div className="mx-auto flex max-w-lg items-center justify-between">
            <span className="text-sm text-ivory/70">₦{cartTotal.toLocaleString()}</span>
            <button
              onClick={submitOrder}
              className="rounded-full bg-brass px-6 py-2 text-sm font-medium text-ink hover:bg-brass-light"
            >
              Send order to kitchen
            </button>
          </div>
        </div>
      )}

      <h2 className="mt-10 font-display text-xl text-ivory">Need something else?</h2>
      <div className="mt-4 grid grid-cols-2 gap-2">
        {SERVICE_REQUESTS.map((r) => (
          <button
            key={r.type}
            onClick={() => submitRequest(r.type)}
            className="rounded-lg border border-white/10 bg-surface p-3 text-left text-sm text-ivory/80 hover:border-brass/30 hover:text-brass-light"
          >
            {r.label}
          </button>
        ))}
      </div>
    </div>
  );
}
