"use client";

import { useEffect, useState } from "react";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";
import { useAdminApi } from "@/lib/useAdminApi";

interface Analytics {
  totalRevenueNaira: number;
  totalBookings: number;
  totalGuests: number;
  occupiedRooms: number;
  totalRooms: number;
  occupancyRate: number;
  statusBreakdown: Record<string, number>;
  revenueByMonth: { month: string; revenueNaira: number; bookings: number }[];
  topRooms: { name: string; bookings: number }[];
}

export default function AnalyticsPage() {
  const adminFetch = useAdminApi();
  const [data, setData] = useState<Analytics | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      const res = await adminFetch("/bookings/analytics");
      if (!res) return;
      if (!res.ok) {
        setError("Couldn't load analytics.");
        return;
      }
      setData(await res.json());
    })();
  }, [adminFetch]);

  if (error) return <p className="px-5 py-10 text-red-400 sm:px-6 md:px-10">{error}</p>;
  if (!data) return <p className="px-5 py-10 text-ivory/50 sm:px-6 md:px-10">Loading…</p>;

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:px-6 md:px-10">
      <p className="text-xs uppercase tracking-widest2 text-brass-light">Staff</p>
      <h1 className="mt-1 font-display text-3xl text-ivory">Analytics</h1>

      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total revenue" value={`₦${data.totalRevenueNaira.toLocaleString()}`} />
        <StatCard label="Total bookings" value={data.totalBookings.toString()} />
        <StatCard label="Unique guests" value={data.totalGuests.toString()} />
        <StatCard
          label="Occupancy right now"
          value={`${data.occupiedRooms}/${data.totalRooms} rooms`}
          detail={`${Math.round(data.occupancyRate * 100)}%`}
        />
      </div>

      <div className="mt-10 rounded-2xl border border-white/10 bg-surface p-6">
        <h2 className="font-display text-xl text-ivory">Revenue by month</h2>
        {data.revenueByMonth.length === 0 ? (
          <p className="mt-4 text-sm text-ivory/40">Not enough data yet.</p>
        ) : (
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.revenueByMonth}>
                <XAxis dataKey="month" stroke="#8A8578" fontSize={12} />
                <YAxis stroke="#8A8578" fontSize={12} tickFormatter={(v) => `₦${(v / 1000).toFixed(0)}k`} />
                <Tooltip
                  formatter={(value: number) => [`₦${value.toLocaleString()}`, "Revenue"]}
                  contentStyle={{ background: "#141416", border: "1px solid rgba(255,255,255,0.1)" }}
                  labelStyle={{ color: "#F2EDE4" }}
                />
                <Bar dataKey="revenueNaira" fill="#C9A15A" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-surface p-6">
          <h2 className="font-display text-xl text-ivory">Most booked rooms</h2>
          {data.topRooms.length === 0 ? (
            <p className="mt-4 text-sm text-ivory/40">No bookings yet.</p>
          ) : (
            <ul className="mt-4 space-y-2">
              {data.topRooms.map((r) => (
                <li key={r.name} className="flex items-center justify-between text-sm">
                  <span className="text-ivory/80">{r.name}</span>
                  <span className="text-brass-light">{r.bookings} booking{r.bookings > 1 ? "s" : ""}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-white/10 bg-surface p-6">
          <h2 className="font-display text-xl text-ivory">Bookings by status</h2>
          <ul className="mt-4 space-y-2">
            {Object.entries(data.statusBreakdown).map(([status, count]) => (
              <li key={status} className="flex items-center justify-between text-sm">
                <span className="text-ivory/80">{status.replace("_", " ")}</span>
                <span className="text-brass-light">{count}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, detail }: { label: string; value: string; detail?: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-surface p-4 sm:p-6">
      <p className="text-xs uppercase tracking-widest2 text-ivory/40">{label}</p>
      <p className="mt-2 font-display text-xl text-ivory sm:text-2xl">{value}</p>
      {detail && <p className="text-xs text-brass-light">{detail}</p>}
    </div>
  );
}
