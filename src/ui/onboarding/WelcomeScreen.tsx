"use client";

import { LazyMotion, domAnimation, m, useReducedMotion } from "motion/react";

import { cn } from "@/src/ui/cn";
import { labelMuted, pillAmber, surfaceTier1 } from "@/src/ui/tokens";

import { AnimatedBackground } from "./AnimatedBackground";

interface WelcomeScreenProps {
  onStart: () => void | Promise<void>;
  isLoading?: boolean;
}

export function WelcomeScreen({ onStart, isLoading }: WelcomeScreenProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <AnimatedBackground>
      <LazyMotion features={domAnimation}>
        <m.section
          initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={shouldReduceMotion ? undefined : { duration: 0.4 }}
          className="mx-auto flex min-h-screen w-full max-w-4xl flex-col items-center justify-center gap-8 py-12 text-center"
        >
          <div className={cn(surfaceTier1, "w-full max-w-2xl p-6 sm:p-8")}>
            <p className={labelMuted}>Inicio de campana</p>
            <h1 className="mt-4 text-3xl text-foreground sm:text-4xl md:text-5xl">
              Bienvenido a la Máquina Electoral
            </h1>
            <p className="mt-4 text-base text-muted-foreground sm:text-lg">
              Construimos tu estrategia en minutos. Una plataforma creada por{" "}
              <a
                href="https://goberna.pe/"
                className="text-accent-amber transition-colors hover:text-foreground"
              >
                goberna
              </a>
              .
            </p>
          </div>
          <button
            type="button"
            onClick={onStart}
            disabled={isLoading}
            aria-busy={isLoading}
            className={cn(
              pillAmber,
              "px-6 py-3 text-[11px] uppercase tracking-[0.25em] transition hover:border-amber-300/60",
              isLoading && "cursor-wait opacity-80",
            )}
          >
            {isLoading ? "Preparando" : "Iniciar onboarding"}
          </button>
        </m.section>
      </LazyMotion>
    </AnimatedBackground>
  );
}
