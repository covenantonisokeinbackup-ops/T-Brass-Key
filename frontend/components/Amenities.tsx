"use client";

import { motion } from "framer-motion";
import { amenities } from "@/lib/data";

export default function Amenities() {
  return (
    <section id="amenities" className="border-t border-white/5 bg-surface/40">
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-6 sm:py-28 md:px-10">
        <p className="text-xs uppercase tracking-widest2 text-brass-light">On site</p>
        <h2 className="mt-3 font-display text-3xl text-ivory sm:text-4xl md:text-5xl">Amenities</h2>

        <div className="mt-10 divide-y divide-white/10 sm:mt-14">
          {amenities.map((a, i) => (
            <motion.div
              key={a.name}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.06 }}
              className="flex flex-row items-center justify-between gap-3 py-4 sm:py-6"
            >
              <h3 className="font-display text-lg text-ivory sm:text-2xl">{a.name}</h3>
              <p className="text-right text-xs text-ivory/50 sm:text-left sm:text-sm">{a.detail}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
