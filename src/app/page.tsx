"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Compass } from "lucide-react";

const BACKGROUND_ANIMATION_DURATION = 4;
const BACKGROUND_SCALE_RANGE_MIN = 1;
const BACKGROUND_SCALE_RANGE_MAX = 1.2;
const BACKGROUND_OPACITY_MIN = 0.3;
const BACKGROUND_OPACITY_MAX = 0.5;
const MAIN_CONTENT_DELAY = 0.2;
const MAIN_CONTENT_STIFFNESS = 200;
const ICON_ANIMATION_ROTATION = -10;
const ICON_DELAY = 0.4;
const ICON_STIFFNESS = 150;
const ICON_BLUR_ANIMATION_DURATION_COMPREHENSIVE = 3;
const ICON_BLUR_SCALE_RANGE_COMPACT_MAX = 1.1;
const TITLE_DELAY = 0.5;

export default function Home() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-background via-card to-background px-4 text-foreground sm:px-6"
    >
      <motion.div
        className="absolute left-5 top-10 h-48 w-48 rounded-full bg-accent-amber/20 blur-3xl sm:left-10 sm:top-20 sm:h-64 sm:w-64"
        animate={{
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
        }}
        transition={{
          duration: BACKGROUND_ANIMATION_DURATION,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      <motion.div
        className="absolute bottom-10 right-5 h-56 w-56 rounded-full bg-accent-blue/20 blur-3xl sm:bottom-20 sm:right-10 sm:h-80 sm:w-80"
        animate={{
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
        }}
        transition={{
          duration: BACKGROUND_ANIMATION_DURATION,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      <div className="absolute inset-0 opacity-10">
        <div className="absolute left-0 right-0 top-0 h-px bg-gradient-to-r from-transparent via-accent-amber to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-accent-blue to-transparent" />
      </div>

      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        transition={{
          delay: MAIN_CONTENT_DELAY,
          type: "spring",
          stiffness: MAIN_CONTENT_STIFFNESS,
        }}
        className="relative z-10 w-full max-w-2xl pb-4 text-center"
      >
        <motion.div
          initial={{ rotate: ICON_ANIMATION_ROTATION, scale: 0.9 }}
          animate={{ rotate: 0, scale: 1 }}
          transition={{
            delay: ICON_DELAY,
            type: "spring",
            stiffness: ICON_STIFFNESS,
          }}
          className="mb-4 sm:mb-6 flex justify-center"
        >
          <div className="relative">
            <motion.div
              className="absolute inset-0 rounded-full bg-gradient-to-r from-accent-amber to-accent-amber/70 blur-xl opacity-60"
              animate={{ scale: [1, ICON_BLUR_SCALE_RANGE_COMPACT_MAX, 1] }}
              transition={{
                duration: ICON_BLUR_ANIMATION_DURATION_COMPREHENSIVE,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
            <div className="relative rounded-full border-2 border-accent-amber/50 bg-gradient-to-br from-accent-amber to-accent-amber/70 p-4 shadow-2xl sm:p-6">
              <Compass className="w-12 h-12 sm:w-16 sm:h-16" />
            </div>
          </div>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: TITLE_DELAY }}
          className="mb-2 bg-gradient-to-r from-accent-amber via-accent-amber/80 to-accent-amber/70 bg-clip-text text-4xl leading-tight text-transparent sm:mb-3 sm:text-5xl md:text-6xl"
        >
          Maquina Electoral
        </motion.h1>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="mb-6 flex items-center justify-center gap-2 sm:mb-8"
        >
          <span className="text-xs text-muted-foreground sm:text-sm">
            Powered by Goberna
          </span>
        </motion.div>

        <Link
          href="/login"
          className="inline-block"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              delay: 0.8,
              type: "spring",
              stiffness: 200,
            }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="group relative w-full overflow-hidden rounded-full border border-accent-amber/50 bg-gradient-to-r from-accent-amber to-accent-amber/80 px-8 py-4 text-base font-medium shadow-2xl shadow-accent-amber/20 transition sm:w-auto sm:py-5 sm:text-lg touch-manipulation"
          >
            <motion.div
              className="absolute inset-0 bg-white/20"
              initial={{ x: "-100%" }}
              whileHover={{ x: "100%" }}
              transition={{ duration: 0.5 }}
            />
            <span className="relative z-10 flex items-center justify-center text-primary-foreground">
              Iniciar configuracion
            </span>
          </motion.div>
        </Link>
      </motion.div>
    </motion.div>
  );
}
