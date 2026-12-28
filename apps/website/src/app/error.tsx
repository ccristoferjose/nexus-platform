"use client";

import Link from "next/link";
import { Button, Container } from "@nexus/ui";

/** Generic error boundary. Never shows technical details to visitors. */
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <Container className="flex max-w-3xl flex-col items-start gap-6 py-20 sm:py-28">
      <h1 className="text-title">Ocurrió un problema</h1>
      <p className="text-lead text-muted">
        No pudimos mostrar esta página. Intente de nuevo; si el problema continúa, vuelva al
        inicio.
      </p>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Button onClick={reset}>Intentar de nuevo</Button>
        <Link href="/" className="link inline-flex min-h-11 items-center">
          Ir al inicio
        </Link>
      </div>
    </Container>
  );
}
