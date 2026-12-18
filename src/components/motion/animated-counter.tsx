"use client";

import {
  animate,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import { useEffect, useRef, useState } from "react";

type AnimatedCounterProps = {
  value: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  locale?: string;
  className?: string;
};

export function AnimatedCounter({
  value,
  duration = 1.6,
  prefix = "",
  suffix = "",
  decimals = 0,
  locale = "en-IN",
  className = "",
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.15 });
  const shouldReduceMotion = useReducedMotion();
  const count = useMotionValue(0);
  const formatValue = (current: number) =>
    current.toLocaleString(locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  const formattedCount = useTransform(count, (current) =>
    formatValue(current),
  );
  const [displayedCount, setDisplayedCount] = useState(() => formatValue(0));
  useMotionValueEvent(formattedCount, "change", setDisplayedCount);

  useEffect(() => {
    if (!isInView) return;
    if (shouldReduceMotion) {
      count.set(value);
      return;
    }

    const controls = animate(count, value, { duration, ease: "easeOut" });
    return () => controls.stop();
  }, [count, duration, isInView, shouldReduceMotion, value]);

  return (
    <span ref={ref} className={className} aria-label={`${prefix}${formatValue(value)}${suffix}`}>
      {prefix}
      {displayedCount}
      {suffix}
    </span>
  );
}
