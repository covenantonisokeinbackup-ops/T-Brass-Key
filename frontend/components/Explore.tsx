"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

const sections = [
  { label: "Rooms & Suites", href: "/rooms", detail: "Three room tiers, priced per night" },
  { label: "Dining & Gallery", href: "/dining", detail: "A look at the property" },
  { label: "Amenities", href: "/amenities", detail: "Pool, spa, conference hall, bar" },
  { label: "Location", href: "/location", detail: "Ada-George Road, Port Harcourt" },
];

export default function Explore() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 sm:px-6 sm:py-28 md:px-10">
      <p className="text-xs uppercase tracking-widest2 text-brass-light">Explore</p>
      <h2 className="mt-3 font-display text-3xl text-ivory sm:text-4xl md:text-5xl">
        Everything, in its own room.
      </h2>

      <div className="mt-10 grid grid-cols-2 gap-3 sm:mt-14 sm:gap-6 lg:grid-cols-4">
        {sections.map((s, i) => (
          <motion.div
            key={s.href}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, delay: i * 0.08 }}
          >
            <Link
              href={s.href}
              className="group flex h-full flex-col justify-between rounded-xl border border-white/10 bg-surface p-4 transition-all hover:border-brass/30 sm:rounded-2xl sm:p-6"
            >
              <div>
                <h3 className="font-display text-lg text-ivory sm:text-2xl">{s.label}</h3>
                <p className="mt-1 hidden text-sm text-ivory/50 sm:mt-2 sm:block">{s.detail}</p>
              </div>
              <ArrowUpRight
                size={18}
                className="mt-4 text-brass-light transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
