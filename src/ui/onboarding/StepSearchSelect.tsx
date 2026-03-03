"use client";

/* eslint-disable react-hooks/set-state-in-effect */

import Image from "next/image";
import { LazyMotion, domAnimation, m, useReducedMotion } from "motion/react";
import { Search, CheckCircle2 } from "lucide-react";
import { useMemo, useState, useCallback, useEffect } from "react";
import type { FlowOption } from "@/src/onboarding/types";

const SELECTION_DELAY_MS = 0;
const INITIAL_RESULT_LIMIT = 40;

interface StepSearchSelectProps {
  title: string;
  subtitle?: string;
  guideText?: string;
  options: FlowOption[];
  onNext: (selectedId: string) => void | Promise<void>;
}

export function StepSearchSelect({
  title,
  subtitle,
  guideText,
  options,
  onNext,
}: StepSearchSelectProps) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [showAllResults, setShowAllResults] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const filteredOptions = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return options;
    return options.filter((option) =>
      option.label.toLowerCase().includes(normalized),
    );
  }, [options, query]);

  const visibleOptions = useMemo(() => {
    if (showAllResults) return filteredOptions;
    return filteredOptions.slice(0, INITIAL_RESULT_LIMIT);
  }, [filteredOptions, showAllResults]);

  const hasMoreResults = filteredOptions.length > visibleOptions.length;

  useEffect(() => {
    if (!options.length) return;
    if (!shouldReduceMotion) return;
    if (visibleOptions.length === 0) {
      setShowAllResults(false);
    }
  }, [options.length, shouldReduceMotion, visibleOptions.length]);


  const handleSelect = useCallback(
    (id: string) => {
      if (isSubmitting) return;
      setSelected(id);
      setSubmittingId(id);
      setIsSubmitting(true);
      if (SELECTION_DELAY_MS === 0) {
        void Promise.resolve(onNext(id)).finally(() => {
          setIsSubmitting(false);
          setSubmittingId(null);
        });
        return;
      }
      setTimeout(() => {
        void Promise.resolve(onNext(id)).finally(() => {
          setIsSubmitting(false);
          setSubmittingId(null);
        });
      }, SELECTION_DELAY_MS);
    },
    [isSubmitting, onNext],
  );

  const isLoading = options.length === 0;

  return (
    <LazyMotion features={domAnimation}>
      <m.div
        initial={shouldReduceMotion ? false : { opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: -50 }}
        transition={shouldReduceMotion ? undefined : { duration: 0.4 }}
        className="w-full max-w-4xl"
      >
        <m.h2
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={shouldReduceMotion ? undefined : { delay: 0.03 }}
          className="mb-2 text-2xl leading-tight text-foreground sm:mb-3 sm:text-3xl md:text-4xl"
        >
          {title}
        </m.h2>

        {subtitle && (
          <m.p
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={shouldReduceMotion ? undefined : { delay: 0.08 }}
            className="mb-3 text-base text-muted-foreground sm:mb-4 sm:text-lg"
          >
            {subtitle}
          </m.p>
        )}

        {guideText && (
          <m.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={shouldReduceMotion ? undefined : { delay: 0.12 }}
            className="mb-6 rounded-xl border border-accent-amber/20 bg-gradient-to-r from-accent-amber/10 to-accent-blue/10 p-3 sm:mb-8 sm:p-4"
          >
            <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
              {guideText}
            </p>
          </m.div>
        )}

        <div className="mb-5 sm:mb-6">
          <label
            htmlFor="party-search"
            className="mb-2 block text-sm font-medium text-foreground/70"
          >
            Buscar partido
          </label>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              id="party-search"
              type="text"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setShowAllResults(false);
              }}
              placeholder="Escribe el nombre del partido"
              className="w-full rounded-2xl border border-border/80 bg-card/50 py-3 pl-11 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent-amber/30"
              aria-describedby="party-search-helper"
            />
          </div>
          <p id="party-search-helper" className="mt-2 text-xs text-muted-foreground">
            Busca por nombre oficial o palabras clave del partido.
          </p>
        </div>

        <div className="max-h-[380px] space-y-2 overflow-y-auto rounded-2xl border border-border/80 bg-card/40 p-3 sm:p-4">
          {isLoading && (
            <div className="rounded-xl border border-dashed border-border/80 bg-card/30 px-4 py-6 text-center">
              <p className="text-sm text-muted-foreground">Cargando partidos...</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Estamos preparando el catalogo electoral.
              </p>
            </div>
          )}
          {!isLoading &&
            filteredOptions.length === 0 &&
            query.trim().length > 0 && (
              <div className="rounded-xl border border-dashed border-border/80 bg-card/30 px-4 py-6 text-center">
                <p className="text-sm text-muted-foreground">Sin resultados</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  No encontramos partidos con ese nombre. Prueba con otra búsqueda.
                </p>
              </div>
            )}
          {hasMoreResults && !showAllResults && (
            <div className="rounded-xl border border-border/80 bg-card/30 px-4 py-3 text-xs text-muted-foreground">
              Mostrando las primeras {visibleOptions.length}. Usa el buscador o
              despliega la lista completa.
            </div>
          )}
          {visibleOptions.map((option) => {
            const isSelected = selected === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => handleSelect(option.value)}
                disabled={isSubmitting}
                aria-busy={isSubmitting && submittingId === option.value}
                className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-amber/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                  isSelected
                    ? "border-accent-amber bg-accent-amber/10 text-accent-amber"
                    : "border-border/80 bg-card/70 text-foreground/80 hover:border-accent-amber/40"
                } ${isSubmitting ? "cursor-wait" : ""}`}
                aria-pressed={isSelected}
              >
                <span className="flex items-center gap-3">
                  {option.logoUrl ? (
                    <Image
                      src={option.logoUrl}
                      alt={option.label}
                      width={32}
                      height={32}
                      sizes="32px"
                      className="h-8 w-8 rounded-full border border-border/70 bg-card/40 object-contain"
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="h-8 w-8 rounded-full border border-dashed border-border/70 bg-card/40"
                    />
                  )}
                  <span>{option.label}</span>
                </span>
                {isSelected &&
                  (isSubmitting && submittingId === option.value ? (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-accent-amber/50 border-t-accent-amber" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 text-accent-amber" />
                  ))}
              </button>
            );
          })}
          {hasMoreResults && (
            <button
              type="button"
              onClick={() => setShowAllResults((prev) => !prev)}
              disabled={isSubmitting}
              className={`w-full rounded-xl border border-accent-amber/40 bg-accent-amber/10 px-4 py-3 text-sm text-accent-amber transition hover:border-accent-amber/70 ${
                isSubmitting ? "cursor-wait opacity-80" : ""
              }`}
            >
              {showAllResults
                ? "Mostrar menos"
                : `Mostrar todos (${filteredOptions.length})`}
            </button>
          )}
        </div>
      </m.div>
    </LazyMotion>
  );
}
