"use client";

import { LazyMotion, domAnimation, m, useReducedMotion } from "motion/react";
import { ChevronRight } from "lucide-react";
import { useState, useCallback } from "react";
import type { FormField } from "@/src/onboarding/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Label,
} from "@/src/ui/shadcn";

const FORM_FIELD_ANIMATION_DELAY_INCREMENT = 0.05;

interface StepFormProps {
  title: string;
  subtitle?: string;
  guideText?: string;
  fields: FormField[];
  onNext: (formData: Record<string, string>) => void | Promise<void>;
}

export function StepForm({
  title,
  subtitle,
  guideText,
  fields,
  onNext,
}: StepFormProps) {
  const shouldReduceMotion = useReducedMotion();
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [showSocialLinks, setShowSocialLinks] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = useCallback((id: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [id]: value,
    }));
  }, []);

  const isFormValid = useCallback(() => {
    return fields
      .filter((field) => field.required === true)
      .every((field) => formData[field.id]?.trim());
  }, [fields, formData]);

  const handleSubmit = useCallback(
    (event: React.FormEvent) => {
      event.preventDefault();
      if (!isFormValid() || isSubmitting) return;
      setIsSubmitting(true);
      void Promise.resolve(onNext(formData)).finally(() => {
        setIsSubmitting(false);
      });
    },
    [isFormValid, isSubmitting, onNext, formData],
  );

  const handleInputChange = useCallback(
    (fieldId: string, event: React.ChangeEvent<HTMLInputElement>) => {
      handleChange(fieldId, event.target.value);
    },
    [handleChange],
  );

  const handleSelectChange = useCallback(
    (fieldId: string, value: string) => {
      handleChange(fieldId, value);
    },
    [handleChange],
  );

  const handleFieldFocus = useCallback((fieldId: string) => {
    setFocusedField(fieldId);
  }, []);

  const handleFieldBlur = useCallback(() => {
    setFocusedField(null);
  }, []);

  return (
    <LazyMotion features={domAnimation}>
      <m.div
        initial={shouldReduceMotion ? false : { opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: -50 }}
        transition={shouldReduceMotion ? undefined : { duration: 0.4 }}
        className="w-full max-w-3xl"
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
            transition={shouldReduceMotion ? undefined : { delay: 0.12 }}
            className="mb-3 text-base text-muted-foreground sm:mb-4 sm:text-lg"
          >
            {subtitle}
          </m.p>
        )}

        {guideText && (
          <m.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={shouldReduceMotion ? undefined : { delay: 0.18 }}
            className="mb-6 rounded-xl border border-accent-amber/20 bg-gradient-to-r from-accent-amber/10 to-accent-blue/10 p-3 sm:mb-8 sm:p-4"
          >
            <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
              {guideText}
            </p>
          </m.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-5">
            {fields
              .filter((field) =>
                ["facebookUrl", "tiktokUrl", "instagramUrl"].includes(field.id)
                  ? showSocialLinks
                  : true,
              )
              .map((field, index) => (
                <m.div
                  key={field.id}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                    transition={
                      shouldReduceMotion
                        ? undefined
                        : {
                            delay:
                              0.08 + index * FORM_FIELD_ANIMATION_DELAY_INCREMENT,
                          }
                    }

                  className={
                    field.id === "firstName" || field.id === "lastName"
                      ? "md:col-span-1"
                      : field.id === "birthDate" || field.id === "gender"
                        ? "md:col-span-1"
                        : field.id === "birthPlace" || field.id === "residence"
                          ? "md:col-span-2"
                          : "md:col-span-2"
                  }
                >
                <Label htmlFor={field.id} className="block mb-2">
                  {field.label}
                  {field.required && (
                    <span className="text-amber-400 ml-1">*</span>
                  )}
                </Label>

                {field.type === "select" && field.options ? (
                  <Select
                    value={formData[field.id] || ""}
                    onValueChange={(value) =>
                      handleSelectChange(field.id, value)
                    }
                    {...(field.required === true && { required: true })}
                  >
                    <SelectTrigger id={field.id} className="w-full">
                      <SelectValue placeholder="Seleccionar..." />
                    </SelectTrigger>
                    <SelectContent>
                      {field.options.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <input
                    type={field.type}
                    id={field.id}
                    value={formData[field.id] || ""}
                    onChange={(event) => handleInputChange(field.id, event)}
                    onFocus={() => handleFieldFocus(field.id)}
                    onBlur={handleFieldBlur}
                    placeholder={field.placeholder}
                    {...(field.required === true && { required: true })}
                    className={`w-full rounded-xl border-2 bg-card/40 px-4 py-3 text-base text-foreground placeholder:text-muted-foreground backdrop-blur-sm transition-all focus:outline-none sm:py-3.5 touch-manipulation ${
                      focusedField === field.id
                        ? "border-accent-amber ring-2 ring-accent-amber/20"
                        : "border-border/80 hover:border-border/70"
                    }`}
                  />
                )}
              </m.div>
            ))}
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-border/80 bg-card/40 px-4 py-3 text-sm text-muted-foreground">
            <input
              id="show-social-links"
              type="checkbox"
              checked={showSocialLinks}
              onChange={(event) => setShowSocialLinks(event.target.checked)}
              className="h-4 w-4 rounded border-border/70 bg-card/60 text-accent-amber focus:ring-2 focus:ring-accent-amber/30"
            />
            <label htmlFor="show-social-links" className="cursor-pointer">
              Agregar redes sociales (opcional)
            </label>
          </div>

          <m.button
            type="submit"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={shouldReduceMotion ? undefined : { delay: 0.3 }}
            whileHover={
              shouldReduceMotion
                ? undefined
                : { scale: isFormValid() && !isSubmitting ? 1.02 : 1 }
            }
            whileTap={
              shouldReduceMotion
                ? undefined
                : { scale: isFormValid() && !isSubmitting ? 0.98 : 1 }
            }
            disabled={!isFormValid() || isSubmitting}
            aria-busy={isSubmitting}
            className={`mx-auto flex w-full min-w-[220px] items-center justify-center gap-2 rounded-full border-2 px-6 py-3.5 text-base transition-all sm:w-auto sm:px-10 sm:py-4 sm:text-lg touch-manipulation ${
              isFormValid() && !isSubmitting
                ? "border-accent-amber/50 bg-gradient-to-r from-accent-amber to-accent-amber/70 font-medium text-primary-foreground hover:shadow-2xl hover:shadow-accent-amber/20 active:shadow-accent-amber/40"
                : "cursor-not-allowed border-border/80 bg-card/40 text-muted-foreground opacity-40"
            }`}
          >
            <span>{isSubmitting ? "Guardando" : "Continuar"}</span>
            {isSubmitting ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground" />
            ) : (
              <ChevronRight className="w-5 h-5" />
            )}
          </m.button>
        </form>
      </m.div>
    </LazyMotion>
  );
}
