"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button, buttonClasses } from "@nexus/ui";
import { WhatsAppLink } from "@/components/layout/WhatsAppLink";
import { consultationHref, primaryAction } from "@/config/navigation";
import { servicePath } from "@/content/services";
import { track } from "@/lib/analytics/tracking";
import { isComplete, questions, type PartialAnswers } from "./questions";
import { recommend, type Recommendation } from "./recommend";

const TOTAL = questions.length;

/**
 * Rule-based questionnaire. One question per step, answers kept in memory
 * only. The outcome is initial orientation, not a professional determination.
 */
export function ServiceFinder() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<PartialAnswers>({});
  const [error, setError] = useState(false);
  const [result, setResult] = useState<Recommendation | null>(null);
  const started = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const isFirstRender = useRef(true);

  // Move focus to the new step or the result so keyboard and screen-reader
  // users follow the change. Skipped on first render to leave page focus alone.
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    heading.current?.focus();
  }, [step, result]);

  const question = questions[step];
  if (!question) return null;
  const selected = answers[question.id];

  function select(value: string) {
    if (!started.current) {
      started.current = true;
      track("service_finder_start", { placement: "finder_page" });
    }
    setAnswers((current) => ({ ...current, [question!.id]: value }));
    setError(false);
  }

  function next(event: FormEvent) {
    event.preventDefault();
    if (!selected) {
      setError(true);
      return;
    }
    if (step < TOTAL - 1) {
      setStep(step + 1);
      return;
    }
    if (isComplete(answers)) {
      const recommendation = recommend(answers);
      setResult(recommendation);
      track("service_finder_complete", {
        recommendation_type: recommendation.type,
        customer_segment: recommendation.segment,
      });
    }
  }

  function back() {
    setError(false);
    if (result) setResult(null);
    else setStep(Math.max(0, step - 1));
  }

  function restart() {
    setAnswers({});
    setResult(null);
    setError(false);
    setStep(0);
  }

  if (result) {
    return (
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-4">
          <p className="eyebrow">Nuestra sugerencia</p>
          <h2 ref={heading} tabIndex={-1} className="text-heading outline-none">
            {result.title}
          </h2>
          <p className="text-lead">{result.description}</p>
          <p className="text-sm text-muted">
            Esta sugerencia es una orientación inicial basada en sus respuestas. No constituye
            una asesoría contable, tributaria ni legal, y no define su régimen ni sus obligaciones.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <WhatsAppLink
            placement="finder_result"
            icon
            service={
              result.primary
                ? {
                    name: result.primary.name,
                    category: result.primary.category,
                    analyticsId: result.primary.analyticsId,
                  }
                : undefined
            }
            className={buttonClasses({ size: "lg" })}
          />
          <Link
            href={consultationHref(result.primary?.id)}
            className={buttonClasses({ variant: "secondary", size: "lg" })}
          >
            {primaryAction.label}
          </Link>
          {result.primary ? (
            <Link href={servicePath(result.primary)} className="link inline-flex min-h-11 items-center">
              Ver el servicio: {result.primary.shortName}
            </Link>
          ) : null}
        </div>

        {result.secondary.length > 0 ? (
          <div className="flex flex-col gap-3 border-t border-border pt-6">
            <h3 className="text-subheading">También podría interesarle</h3>
            <ul className="flex flex-col gap-1.5">
              {result.secondary.map((service) => (
                <li key={service.id}>
                  <Link href={servicePath(service)} className="link">
                    {service.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="flex flex-wrap gap-3 border-t border-border pt-6">
          <Button variant="secondary" onClick={back}>
            Atrás
          </Button>
          <Button variant="ghost" onClick={restart}>
            Volver a empezar
          </Button>
        </div>
      </div>
    );
  }

  const errorId = "finder-error";

  return (
    <form onSubmit={next} noValidate className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <p className="font-heading text-sm font-semibold text-muted">
          Pregunta {step + 1} de {TOTAL}
        </p>
        <div aria-hidden="true" className="h-1 w-full bg-border">
          <div
            className="h-1 bg-secondary transition-[width] duration-200"
            style={{ width: `${((step + 1) / TOTAL) * 100}%` }}
          />
        </div>
      </div>

      <fieldset
        aria-describedby={error ? errorId : undefined}
        className="flex flex-col gap-5"
      >
        <legend className="contents">
          <h2 ref={heading} tabIndex={-1} className="text-heading outline-none">
            {question.title}
          </h2>
        </legend>
        {"help" in question ? <p className="text-muted">{question.help}</p> : null}

        <div className="flex flex-col gap-3">
          {question.options.map((option) => {
            const id = `${question.id}-${option.value}`;
            return (
              <label
                key={option.value}
                htmlFor={id}
                className="flex min-h-14 cursor-pointer items-center gap-4 rounded-md border border-muted bg-surface px-4 py-3 has-checked:border-secondary has-checked:outline-2 has-checked:outline-secondary has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
              >
                <input
                  id={id}
                  type="radio"
                  name={question.id}
                  value={option.value}
                  checked={selected === option.value}
                  onChange={() => select(option.value)}
                  className="size-5 shrink-0 accent-secondary outline-none"
                />
                <span className="font-medium text-primary">{option.label}</span>
              </label>
            );
          })}
        </div>

        <p id={errorId} role="alert" className="min-h-6 text-sm font-medium text-danger">
          {error ? "Seleccione una opción para continuar." : null}
        </p>
      </fieldset>

      <div className="flex flex-wrap justify-between gap-3">
        <Button variant="secondary" onClick={back} disabled={step === 0}>
          Atrás
        </Button>
        <Button type="submit">{step === TOTAL - 1 ? "Ver sugerencia" : "Continuar"}</Button>
      </div>
    </form>
  );
}
