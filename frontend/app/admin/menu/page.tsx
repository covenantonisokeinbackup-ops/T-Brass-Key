"use client";

import { useEffect, useState } from "react";
import { useAdminApi } from "@/lib/useAdminApi";

interface MenuItem {
  id: string;
  name: string;
  description?: string | null;
  priceNaira: number;
  category: string;
  active: boolean;
}

const inputClass =
  "w-full rounded-lg border border-white/10 bg-ink px-3 py-2 text-sm text-ivory outline-none focus:border-brass";

export default function AdminMenuPage() {
  const adminFetch = useAdminApi();
  const [items, setItems] = useState<MenuItem[] | null>(null);
  const [form, setForm] = useState({ name: "", description: "", priceNaira: "", category: "food" });
  const [error, setError] = useState("");

  async function load() {
    const res = await adminFetch("/menu/admin/all");
    if (!res) return;
    setItems(res.ok ? await res.json() : []);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function addItem(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await adminFetch("/menu", {
      method: "POST",
      body: JSON.stringify({ ...form, priceNaira: Number(form.priceNaira) }),
    });
    if (!res) return;
    if (!res.ok) {
      setError("Couldn't add that item.");
      return;
    }
    setForm({ name: "", description: "", priceNaira: "", category: "food" });
    load();
  }

  async function toggleActive(item: MenuItem) {
    await adminFetch(`/menu/${item.id}`, {
      method: "PATCH",
      body: JSON.stringify({ active: !item.active }),
    });
    load();
  }

  return (
    <div className="mx-auto max-w-4xl px-5 py-10 sm:px-6 md:px-10">
      <p className="text-xs uppercase tracking-widest2 text-brass-light">Staff</p>
      <h1 className="mt-1 font-display text-3xl text-ivory">Menu</h1>

      <form onSubmit={addItem} className="mt-8 grid gap-3 rounded-2xl border border-white/10 bg-surface p-6 sm:grid-cols-2">
        <input
          placeholder="Item name"
          required
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          className={inputClass}
        />
        <select
          value={form.category}
          onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
          className={inputClass}
        >
          <option value="food">Food</option>
          <option value="drink">Drink</option>
        </select>
        <input
          type="number"
          placeholder="Price (₦)"
          required
          min={0}
          value={form.priceNaira}
          onChange={(e) => setForm((f) => ({ ...f, priceNaira: e.target.value }))}
          className={inputClass}
        />
        <input
          placeholder="Description (optional)"
          value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          className={inputClass}
        />
        {error && <p className="col-span-2 text-sm text-red-400">{error}</p>}
        <button
          type="submit"
          className="col-span-2 rounded-full bg-brass px-5 py-2 text-sm font-medium text-ink hover:bg-brass-light"
        >
          Add item
        </button>
      </form>

      <div className="mt-8 space-y-2">
        {items?.map((item) => (
          <div key={item.id} className="flex items-center justify-between rounded-lg border border-white/10 bg-surface p-3">
            <div>
              <p className="text-sm text-ivory">
                {item.name} <span className="text-xs text-ivory/40">({item.category})</span>
              </p>
              <p className="text-xs text-brass-light">₦{item.priceNaira.toLocaleString()}</p>
            </div>
            <button
              onClick={() => toggleActive(item)}
              className={`rounded-full border px-3 py-1 text-xs ${
                item.active ? "border-emerald-400/30 text-emerald-400" : "border-white/10 text-ivory/40"
              }`}
            >
              {item.active ? "On menu" : "Hidden"}
            </button>
          </div>
        ))}
        {items && items.length === 0 && <p className="text-sm text-ivory/40">No menu items yet.</p>}
      </div>
    </div>
  );
}
