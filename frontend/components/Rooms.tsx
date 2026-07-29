"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface Room {
  id: string;
  slug: string;
  name: string;
  description: string;
  amenities: string[];
  images: string[];
  available: boolean;
}

export default function Rooms() {
  const [rooms, setRooms] = useState<Room[]>([]);

  useEffect(() => {
    fetch(`${API_URL}/rooms`)
      .then((res) => (res.ok ? res.json() : []))
      .then(setRooms)
      .catch(() => setRooms([]));
  }, []);

  return (
    <section id="rooms" className="mx-auto max-w-7xl px-5 py-20 sm:px-6 sm:py-28 md:px-10">
      <div className="mb-10 flex items-end justify-between sm:mb-14">
        <div>
          <p className="text-xs uppercase tracking-widest2 text-brass-light">Stay</p>
          <h2 className="mt-3 font-display text-3xl text-ivory sm:text-4xl md:text-5xl">Rooms &amp; Suites</h2>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
        {rooms.map((room, i) => (
          <motion.div
            key={room.id}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6, delay: i * 0.1, ease: "easeOut" }}
            whileHover={{ y: -6 }}
            className="group relative overflow-hidden rounded-xl border border-white/10 bg-surface transition-shadow hover:border-brass/30 hover:shadow-[0_20px_60px_-20px_rgba(0,0,0,0.6)] sm:rounded-2xl"
          >
            <div className="aspect-[4/3] w-full overflow-hidden bg-surface2">
              {room.images?.[0] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={room.images[0]}
                  alt={room.name}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              ) : (
                <div className="h-full w-full bg-gradient-to-br from-surface2 to-ink transition-transform duration-700 group-hover:scale-105" />
              )}
              {!room.available && (
                <span className="absolute left-3 top-3 rounded-full bg-ink/80 px-3 py-1 text-xs text-ivory/70">
                  Currently unavailable
                </span>
              )}
            </div>
            <div className="p-3 sm:p-6">
              <h3 className="font-display text-base leading-tight text-ivory sm:text-2xl">{room.name}</h3>
              <p className="mt-1 hidden text-sm text-ivory/60 sm:mt-2 sm:block">{room.description}</p>
              <ul className="mt-2 hidden flex-wrap gap-2 sm:mt-4 sm:flex">
                {room.amenities.map((a) => (
                  <li key={a} className="rounded-full border border-white/10 px-3 py-1 text-xs text-ivory/60">
                    {a}
                  </li>
                ))}
              </ul>
              <div className="mt-2 sm:mt-6">
                <Link
                  href={`/rooms/${room.slug}`}
                  className="block w-full rounded-full bg-brass px-3 py-1.5 text-center text-xs font-medium text-ink transition-colors hover:bg-brass-light sm:w-auto sm:px-5 sm:py-2 sm:text-sm"
                >
                  {room.available ? "View & reserve" : "View details"}
                </Link>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
