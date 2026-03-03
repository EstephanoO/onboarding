"use client";

import { motion, useReducedMotion } from "motion/react";

const BACKGROUND_ANIMATION_DURATION = 6;
const BACKGROUND_SCALE_RANGE_MIN = 1;
const BACKGROUND_SCALE_RANGE_MAX = 1.2;
const BACKGROUND_OPACITY_MIN = 0.3;
const BACKGROUND_OPACITY_MAX = 0.5;

export function AnimatedBackground({
  children,
}: {
  children: React.ReactNode;
}) {
  const shouldReduceMotion = useReducedMotion();
  const ambientMotion = shouldReduceMotion
    ? { scale: 1, opacity: BACKGROUND_OPACITY_MIN }
    : {
        scale: [
          BACKGROUND_SCALE_RANGE_MIN,
          BACKGROUND_SCALE_RANGE_MAX,
          BACKGROUND_SCALE_RANGE_MIN,
        ],
        opacity: [
          BACKGROUND_OPACITY_MIN,
          BACKGROUND_OPACITY_MAX,
          BACKGROUND_OPACITY_MIN,
        ],
      };

  const ambientReverseMotion = shouldReduceMotion
    ? { scale: 1, opacity: BACKGROUND_OPACITY_MAX }
    : {
        scale: [
          BACKGROUND_SCALE_RANGE_MAX,
          BACKGROUND_SCALE_RANGE_MIN,
          BACKGROUND_SCALE_RANGE_MAX,
        ],
        opacity: [
          BACKGROUND_OPACITY_MAX,
          BACKGROUND_OPACITY_MIN,
          BACKGROUND_OPACITY_MAX,
        ],
      };

  const ambientTransition = shouldReduceMotion
    ? undefined
    : {
        duration: BACKGROUND_ANIMATION_DURATION,
        repeat: Infinity,
        ease: "easeInOut" as const,
      };

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-background via-card to-background text-foreground px-4 sm:px-6 overflow-hidden">
      <motion.div
        className="absolute top-10 sm:top-20 left-5 sm:left-10 h-48 w-48 rounded-full bg-accent-amber/20 blur-3xl sm:h-64 sm:w-64"
        animate={ambientMotion}
        transition={ambientTransition}
      />
      <motion.div
        className="absolute bottom-10 sm:bottom-20 right-5 sm:right-10 h-56 w-56 rounded-full bg-accent-blue/20 blur-3xl sm:h-80 sm:w-80"
        animate={ambientReverseMotion}
        transition={ambientTransition}
      />
      <div className="absolute inset-0 opacity-10">
        <div className="absolute left-0 right-0 top-0 h-px bg-gradient-to-r from-transparent via-accent-amber to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-accent-blue to-transparent" />
      </div>
      <div className="relative z-10">{children}</div>
    </div>
  );
}
