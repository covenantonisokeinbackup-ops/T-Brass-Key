"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { hotel } from "@/lib/data";

const links = [
  { label: "Rooms", href: "/#rooms" },
  { label: "Dining", href: "/#dining" },
  { label: "Amenities", href: "/#amenities" },
  { label: "Location", href: "/#location" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 md:px-10">
        <div className="mt-3 flex items-center justify-between rounded-full border border-white/10 bg-ink/40 px-4 py-2.5 backdrop-blur-md sm:mt-4 sm:px-5 sm:py-3">
          <Link href="/" className="flex items-center gap-2" onClick={() => setOpen(false)}>
            <KeyMark />
            <span className="font-display text-base tracking-wide text-ivory sm:text-lg">
              {hotel.shortName}
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm text-ivory/70">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="transition-colors hover:text-brass-light">
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/#rooms"
              className="hidden rounded-full bg-brass px-5 py-2 text-sm font-medium text-ink transition-colors hover:bg-brass-light sm:inline-block"
            >
              Reserve
            </Link>
            <button
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((v) => !v)}
              className="rounded-full border border-white/10 p-2 text-ivory md:hidden"
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="mx-4 mt-2 rounded-2xl border border-white/10 bg-ink/95 p-4 backdrop-blur-md md:hidden"
          >
            <nav className="flex flex-col gap-1">
              {links.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-3 text-ivory/80 transition-colors hover:bg-white/5 hover:text-brass-light"
                >
                  {l.label}
                </Link>
              ))}
              <Link
                href="/#rooms"
                onClick={() => setOpen(false)}
                className="mt-2 rounded-full bg-brass px-5 py-3 text-center text-sm font-medium text-ink"
              >
                Reserve a room
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function KeyMark() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="5" stroke="#C9A15A" strokeWidth="1.6" />
      <path d="M11.5 11.5 L21 21" stroke="#C9A15A" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M16 16 L18.5 18.5 M18 14 L21 17" stroke="#C9A15A" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
