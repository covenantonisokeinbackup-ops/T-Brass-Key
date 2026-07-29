"use client";

import { motion } from "framer-motion";
import { hotel } from "@/lib/data";

export default function Gallery() {
  return (
    <section id="dining" className="border-t border-white/5">
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-6 sm:py-28 md:px-10">
        <p className="text-xs uppercase tracking-widest2 text-brass-light">The property</p>
        <h2 className="mt-3 font-display text-3xl text-ivory sm:text-4xl md:text-5xl">
          {hotel.shortName}, Port Harcourt
        </h2>

        <motion.div
          initial={{ opacity: 0, scale: 1.03 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="mt-10 overflow-hidden rounded-2xl border border-white/10"
        >
          <img
            src="/images/exterior.png"
            alt={`${hotel.name} exterior`}
            className="w-full object-cover"
          />
        </motion.div>
        <p className="mt-3 text-xs text-ivory/40">
          Photography placeholder — swap in high-resolution shots of dining, the pool and rooms here.
        </p>
      </div>
    </section>
  );
}
