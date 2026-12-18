"use client";

import { motion, type HTMLMotionProps, type Variants } from "framer-motion";

export type RevealVariant = "fade" | "up" | "down" | "left" | "right" | "blur";

type RevealProps = Omit<HTMLMotionProps<"div">, "initial" | "animate" | "whileInView" | "variants"> & {
  variant?: RevealVariant;
  duration?: number;
  delay?: number;
  distance?: number;
};

function getVariants(variant: RevealVariant, distance: number, duration: number, delay: number): Variants {
  const hidden = {
    opacity: 0,
    ...(variant === "up" && { y: distance }),
    ...(variant === "down" && { y: -distance }),
    ...(variant === "left" && { x: distance }),
    ...(variant === "right" && { x: -distance }),
    ...(variant === "blur" && { filter: "blur(8px)" }),
  };

  return {
    hidden,
    visible: {
      opacity: 1,
      x: 0,
      y: 0,
      filter: "blur(0px)",
      transition: { duration, delay, ease: [0.22, 1, 0.36, 1] },
    },
  };
}

export function Reveal({
  variant = "up",
  duration = 0.65,
  delay = 0,
  distance = 24,
  className = "",
  ...props
}: RevealProps) {
  return (
    <motion.div
      {...props}
      className={`motion-reveal ${className}`}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      variants={getVariants(variant, distance, duration, delay)}
    />
  );
}

type StaggerGroupProps = Omit<HTMLMotionProps<"div">, "initial" | "animate" | "whileInView" | "variants"> & {
  staggerDelay?: number;
  delayChildren?: number;
};

export function StaggerGroup({
  staggerDelay = 0.12,
  delayChildren = 0.08,
  ...props
}: StaggerGroupProps) {
  return (
    <motion.div
      {...props}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: staggerDelay, delayChildren } },
      }}
    />
  );
}

type StaggerItemProps = Omit<HTMLMotionProps<"div">, "variants"> & {
  variant?: RevealVariant;
  duration?: number;
  distance?: number;
};

export function StaggerItem({
  variant = "up",
  duration = 0.55,
  distance = 20,
  className = "",
  ...props
}: StaggerItemProps) {
  return (
    <motion.div
      {...props}
      className={`motion-stagger-item ${className}`}
      variants={getVariants(variant, distance, duration, 0)}
    />
  );
}
