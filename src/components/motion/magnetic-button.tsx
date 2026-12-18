"use client";

import { motion, useReducedMotion, useSpring, type HTMLMotionProps } from "framer-motion";
import { useRef, type ReactNode } from "react";

type MagneticButtonProps = Omit<HTMLMotionProps<"button">, "children"> & {
  children: ReactNode;
  strength?: number;
};

export function MagneticButton({
  children,
  className = "",
  strength = 0.16,
  disabled,
  onPointerMove,
  onPointerLeave,
  style,
  type = "button",
  ...props
}: MagneticButtonProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const x = useSpring(0, { stiffness: 180, damping: 16, mass: 0.25 });
  const y = useSpring(0, { stiffness: 180, damping: 16, mass: 0.25 });

  return (
    <motion.button
      {...props}
      ref={buttonRef}
      type={type}
      disabled={disabled}
      className={`magnetic-button motion-shimmer ${className}`}
      style={{ ...style, x, y }}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        if (disabled || shouldReduceMotion) return;

        const bounds = event.currentTarget.getBoundingClientRect();
        x.set((event.clientX - bounds.left - bounds.width / 2) * strength);
        y.set((event.clientY - bounds.top - bounds.height / 2) * strength);
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        x.set(0);
        y.set(0);
      }}
    >
      <span>{children}</span>
    </motion.button>
  );
}
