"use client";

import { useScroll, motion } from "framer-motion";

export default function KeyLineProgress() {
  const { scrollYProgress } = useScroll();

  return (
    <div className="key-line-track">
      <motion.div className="key-line-fill" style={{ scaleX: scrollYProgress }} />
    </div>
  );
}
