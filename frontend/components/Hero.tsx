"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { hotel } from "@/lib/data";

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  // Image drifts up and darkens slightly as the guest scrolls past — a cheap,
  // GPU-friendly parallax that reads as expensive.
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const overlayOpacity = useTransform(scrollYProgress, [0, 1], [0.55, 0.9]);

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative flex h-[100svh] min-h-[560px] items-end overflow-hidden"
    >
      <motion.div style={{ y: imageY }} className="absolute inset-0 h-[120%] w-full">
        <motion.img
          src="/images/exterior.png"
          alt={hotel.name}
          initial={{ scale: 1.08 }}
          animate={{ scale: 1.18 }}
          transition={{ duration: 22, ease: "linear" }}
          className="h-full w-full object-cover"
        />
      </motion.div>

      <motion.div style={{ opacity: overlayOpacity }} className="absolute inset-0 bg-ink" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-ink/10" />
      <div className="absolute inset-0 bg-gradient-to-r from-ink/60 via-transparent to-ink/60" />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-14 sm:px-6 sm:pb-20 md:px-10 md:pb-28">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="mb-3 text-[11px] uppercase tracking-widest2 text-brass-light sm:mb-4 sm:text-xs"
        >
          {hotel.city} &middot; {hotel.rating}★ ({hotel.reviewCount} reviews)
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: "easeOut", delay: 0.15 }}
          className="font-display text-[13vw] leading-[1.02] text-ivory sm:text-6xl md:text-7xl lg:text-8xl"
        >
          A quiet key
          <br />
          to Port Harcourt.
        </motion.h1>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut", delay: 0.4 }}
          className="mt-6 flex flex-col items-start gap-4 sm:mt-8 sm:flex-row sm:items-center"
        >
          <a
            href="/#rooms"
            className="w-full rounded-full bg-brass px-7 py-3 text-center text-sm font-medium text-ink transition-all hover:bg-brass-light hover:shadow-[0_0_24px_rgba(228,201,137,0.35)] sm:w-auto"
          >
            Reserve a room
          </a>
          <a
            href="/#location"
            className="text-sm text-ivory/70 underline underline-offset-4 transition-colors hover:text-brass-light"
          >
            {hotel.address}
          </a>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.8 }}
        className="absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 sm:block"
      >
        <div className="h-9 w-5 rounded-full border border-ivory/30">
          <motion.div
            animate={{ y: [2, 14, 2], opacity: [1, 0, 1] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            className="mx-auto mt-1.5 h-1.5 w-1.5 rounded-full bg-brass-light"
          />
        </div>
      </motion.div>
    </section>
  );
}
