"use client";

import { motion } from "framer-motion";
import { hotel } from "@/lib/data";

const reviews = [
  { quote: "Calm, clean and the staff remembered my name after one night.", author: "Guest, Port Harcourt" },
  { quote: "Booked for a work trip and stayed an extra night on purpose.", author: "Guest, Lagos" },
  { quote: "The room was exactly as pictured — no surprises at check-in.", author: "Guest, Abuja" },
];

export default function Testimonials() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 sm:px-6 sm:py-28 md:px-10">
      <div className="mb-10 sm:mb-14">
        <p className="text-xs uppercase tracking-widest2 text-brass-light">
          {hotel.rating}★ · {hotel.reviewCount} Google reviews
        </p>
        <h2 className="mt-3 font-display text-3xl text-ivory sm:text-4xl md:text-5xl">What guests say</h2>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
        {reviews.map((r, i) => (
          <motion.blockquote
            key={r.author}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, delay: i * 0.1 }}
            className="rounded-xl border border-white/10 bg-surface p-3 sm:rounded-2xl sm:p-6"
          >
            <p className="font-display text-sm leading-snug text-ivory/90 sm:text-xl">&ldquo;{r.quote}&rdquo;</p>
            <footer className="mt-2 text-[9px] uppercase tracking-widest2 text-ivory/40 sm:mt-4 sm:text-xs">
              {r.author}
            </footer>
          </motion.blockquote>
        ))}
      </div>
    </section>
  );
}
