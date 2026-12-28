"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { Button, Field, Input, Select, Textarea, describedBy } from "@nexus/ui";
import { getServiceById, serviceCategories, getServicesByCategory } from "@/content/services";
import type { CustomerSegmentId } from "@/content/types";
import { track } from "@/lib/analytics/tracking";
import {
  CUSTOMER_TYPE_OTHER,
  LEAD_LIMITS,
  customerTypeOptions,
  fieldErrorsFrom,
  leadSchema,
  type Lead,
  type LeadErrorCode,
  type LeadField,
  type LeadFieldErrors,
} from "./schema";
import { submitLead } from "./submit-lead";

type Status =
  | { state: "idle" }
  | { state: "submitting" }
  | { state: "success"; reference: string }
  | { state: "error"; code: LeadErrorCode };

const errorMessages: Record<LeadErrorCode, string> = {
  invalid: "Revise los campos marcados e intente de nuevo.",
  rejected: "No pudimos procesar su solicitud. Espere unos segundos e intente de nuevo.",
  rate_limited: "Recibimos varias solicitudes seguidas. Espere unos minutos antes de intentar de nuevo.",
  not_configured:
    "El formulario no está disponible en este momento. Utilice otro de nuestros canales de contacto.",
  delivery_failed:
    "No pudimos enviar su solicitud. Sus datos siguen en el formulario; intente de nuevo en unos minutos.",
  network: "No hay conexión con el servidor. Verifique su conexión a internet e intente de nuevo.",
};

const fieldOrder: LeadField[] = ["name", "email", "phone", "customerType", "service", "message"];

const subscribeToNothing = () => () => {};

/**
 * Service preselected through `?servicio=`. Read after hydration instead of
 * with `useSearchParams`, so the form is part of the static HTML and the
 * page does not shift while it loads.
 */
function usePreselectedService(): string {
  const value = useSyncExternalStore(
    subscribeToNothing,
    () => new URLSearchParams(window.location.search).get("servicio") ?? "",
    () => "",
  );
  return getServiceById(value) ? value : "";
}

const emptyLead: Lead = { name: "", email: "", phone: "", customerType: "", service: "", message: "" };

function analyticsContext(values: Lead) {
  const service = values.service ? getServiceById(values.service) : undefined;
  return {
    service_category: service?.category,
    service_type: service?.analyticsId,
    customer_segment:
      values.customerType && values.customerType !== CUSTOMER_TYPE_OTHER
        ? (values.customerType as CustomerSegmentId)
        : undefined,
  };
}

/**
 * Consultation form. Success is shown, and `generate_lead` is tracked,
 * only after the server confirms the inquiry was delivered.
 */
export function LeadForm() {
  const preselected = usePreselectedService();
  const [typed, setValues] = useState<Lead>(emptyLead);
  const [serviceTouched, setServiceTouched] = useState(false);
  const values: Lead = serviceTouched ? typed : { ...typed, service: preselected };
  const [errors, setErrors] = useState<LeadFieldErrors>({});
  const [status, setStatus] = useState<Status>({ state: "idle" });
  const [honeypot, setHoneypot] = useState("");

  const form = useRef<HTMLFormElement>(null);
  const successHeading = useRef<HTMLHeadingElement>(null);
  const started = useRef(false);
  const renderedAt = useRef(0);
  // One id per logical submission: retries reuse it, so the server never delivers twice.
  const submissionId = useRef("");

  useEffect(() => {
    renderedAt.current = Date.now();
    submissionId.current = crypto.randomUUID();
  }, []);

  useEffect(() => {
    if (status.state === "success") successHeading.current?.focus();
  }, [status.state]);

  function handleStart() {
    if (started.current) return;
    started.current = true;
    const { service_category, service_type } = analyticsContext(values);
    track("consultation_start", { form_type: "consultation", service_category, service_type });
  }

  function update(field: LeadField, value: string) {
    if (field === "service") setServiceTouched(true);
    setValues((current) => ({ ...current, [field]: value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function validateField(field: LeadField) {
    const result = leadSchema.shape[field].safeParse(values[field]);
    setErrors((current) => ({
      ...current,
      [field]: result.success ? undefined : result.error.issues[0]?.message,
    }));
  }

  function focusFirstInvalid(fieldErrors: LeadFieldErrors) {
    const first = fieldOrder.find((field) => fieldErrors[field]);
    if (first) form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (status.state === "submitting") return;

    const parsed = leadSchema.safeParse(values);
    if (!parsed.success) {
      const fieldErrors = fieldErrorsFrom(parsed.error);
      setErrors(fieldErrors);
      setStatus({ state: "error", code: "invalid" });
      focusFirstInvalid(fieldErrors);
      return;
    }

    setStatus({ state: "submitting" });
    const response = await submitLead({
      ...parsed.data,
      submissionId: submissionId.current,
      elapsedMs: Date.now() - renderedAt.current,
      website: honeypot,
    });

    if (response.ok) {
      track("generate_lead", {
        form_type: "consultation",
        lead_reference: response.reference,
        ...analyticsContext(parsed.data),
      });
      setStatus({ state: "success", reference: response.reference });
      return;
    }

    if (response.fieldErrors) {
      setErrors(response.fieldErrors);
      focusFirstInvalid(response.fieldErrors);
    }
    setStatus({ state: "error", code: response.error });
  }

  if (status.state === "success") {
    return (
      <div className="flex flex-col gap-4 border-t-2 border-secondary pt-6">
        <h2 ref={successHeading} tabIndex={-1} className="text-heading outline-none">
          Recibimos su solicitud
        </h2>
        <p className="text-lead">
          Gracias por escribirnos. La firma revisará su solicitud y se comunicará con usted por
          los datos de contacto que nos proporcionó.
        </p>
        <p>
          Referencia de su solicitud: <strong className="font-semibold text-primary">{status.reference}</strong>
        </p>
        <p>
          <Link href="/servicios" className="link">
            Seguir explorando los servicios
          </Link>
        </p>
      </div>
    );
  }

  const submitting = status.state === "submitting";

  return (
    <form
      ref={form}
      onSubmit={handleSubmit}
      onFocus={handleStart}
      noValidate
      aria-labelledby="formulario-titulo"
      className="flex flex-col gap-6"
    >
      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="lead-name" label="Nombre completo" error={errors.name} className="sm:col-span-2">
          <Input
            id="lead-name"
            name="name"
            autoComplete="name"
            required
            maxLength={LEAD_LIMITS.name}
            value={values.name}
            onChange={(event) => update("name", event.target.value)}
            onBlur={() => values.name && validateField("name")}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={describedBy("lead-name", { error: errors.name })}
          />
        </Field>

        <Field id="lead-email" label="Correo electrónico" error={errors.email}>
          <Input
            id="lead-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            maxLength={LEAD_LIMITS.email}
            value={values.email}
            onChange={(event) => update("email", event.target.value)}
            onBlur={() => values.email && validateField("email")}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={describedBy("lead-email", { error: errors.email })}
          />
        </Field>

        <Field id="lead-phone" label="Teléfono" optional error={errors.phone}>
          <Input
            id="lead-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            maxLength={LEAD_LIMITS.phone}
            value={values.phone}
            onChange={(event) => update("phone", event.target.value)}
            onBlur={() => validateField("phone")}
            aria-invalid={errors.phone ? true : undefined}
            aria-describedby={describedBy("lead-phone", { error: errors.phone })}
          />
        </Field>

        <Field id="lead-customer-type" label="Tipo de cliente" error={errors.customerType}>
          <Select
            id="lead-customer-type"
            name="customerType"
            required
            value={values.customerType}
            onChange={(event) => update("customerType", event.target.value)}
            aria-invalid={errors.customerType ? true : undefined}
            aria-describedby={describedBy("lead-customer-type", { error: errors.customerType })}
          >
            <option value="" disabled>
              Seleccione una opción
            </option>
            {customerTypeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </Field>

        <Field id="lead-service" label="Servicio de interés" optional error={errors.service}>
          <Select
            id="lead-service"
            name="service"
            value={values.service}
            onChange={(event) => update("service", event.target.value)}
            aria-invalid={errors.service ? true : undefined}
            aria-describedby={describedBy("lead-service", { error: errors.service })}
          >
            <option value="">Aún no estoy seguro</option>
            {serviceCategories.map((category) => (
              <optgroup key={category.slug} label={category.name}>
                {getServicesByCategory(category.slug).map((service) => (
                  <option key={service.id} value={service.id}>
                    {service.shortName}
                  </option>
                ))}
              </optgroup>
            ))}
          </Select>
        </Field>

        <Field
          id="lead-message"
          label="¿En qué podemos ayudarle?"
          hint="Describa su necesidad de forma general. No incluya su NIT, datos bancarios ni información financiera."
          error={errors.message}
          className="sm:col-span-2"
        >
          <Textarea
            id="lead-message"
            name="message"
            required
            rows={5}
            maxLength={LEAD_LIMITS.message}
            value={values.message}
            onChange={(event) => update("message", event.target.value)}
            onBlur={() => values.message && validateField("message")}
            aria-invalid={errors.message ? true : undefined}
            aria-describedby={describedBy("lead-message", { hint: "hint", error: errors.message })}
          />
        </Field>
      </div>

      {/* Honeypot: hidden from people and assistive technology. */}
      <div aria-hidden="true" className="hidden">
        <label htmlFor="lead-website">Sitio web</label>
        <input
          id="lead-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(event) => setHoneypot(event.target.value)}
        />
      </div>

      <p className="text-sm text-muted">
        Usaremos sus datos únicamente para responder a esta solicitud. Consulte nuestra{" "}
        <Link href="/privacidad" className="link">
          política de privacidad
        </Link>
        .
      </p>

      <div role="alert" aria-live="assertive">
        {status.state === "error" ? (
          <p className="rounded-md border-2 border-danger bg-danger-surface px-4 py-3 font-medium text-danger">
            {errorMessages[status.code]}
          </p>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" size="lg" aria-disabled={submitting}>
          {submitting ? "Enviando…" : "Enviar solicitud"}
        </Button>
        <p role="status" className="text-sm text-muted">
          {submitting ? "Enviando su solicitud, espere un momento." : null}
        </p>
      </div>
    </form>
  );
}
