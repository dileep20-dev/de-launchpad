"use client";

import { motion, useReducedMotion } from "framer-motion";

export function AnimatedProgressBar({
  value,
  className = "",
}: {
  value: number;
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { width: 0 }}
      animate={{ width: `${value}%` }}
      transition={{ duration: 0.9, ease: "easeOut", delay: 0.12 }}
      className={className}
    />
  );
}
