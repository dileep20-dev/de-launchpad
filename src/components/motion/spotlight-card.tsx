"use client";

import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type HTMLMotionProps,
} from "framer-motion";

type SpotlightCardProps = Omit<HTMLMotionProps<"div">, "style"> & {
  contentClassName?: string;
  style?: HTMLMotionProps<"div">["style"];
};

export function SpotlightCard({
  children,
  className = "",
  contentClassName = "",
  onPointerMove,
  style,
  ...props
}: SpotlightCardProps) {
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 180, damping: 24, mass: 0.35 });
  const smoothY = useSpring(pointerY, { stiffness: 180, damping: 24, mass: 0.35 });
  const shouldReduceMotion = useReducedMotion();
  const borderGlow = useMotionTemplate`radial-gradient(360px circle at ${smoothX}px ${smoothY}px, rgba(56,189,248,.75), rgba(31,107,255,.26) 35%, transparent 70%), rgba(148,163,184,.16)`;
  const contentGlow = useMotionTemplate`radial-gradient(300px circle at ${smoothX}px ${smoothY}px, rgba(31,107,255,.1), transparent 70%), rgba(15,23,42,.94)`;

  return (
    <motion.div
      {...props}
      className={`spotlight-card ${className}`}
      style={{ ...style, background: borderGlow }}
      onPointerMove={(event) => {
        const bounds = event.currentTarget.getBoundingClientRect();
        if (!shouldReduceMotion) {
          pointerX.set(event.clientX - bounds.left);
          pointerY.set(event.clientY - bounds.top);
        }
        onPointerMove?.(event);
      }}
    >
      <motion.div
        className={`spotlight-card__content ${contentClassName}`}
        style={{ background: contentGlow }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
