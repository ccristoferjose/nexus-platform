import type { Metadata } from "next";
import Link from "next/link";
import { Container, buttonClasses } from "@nexus/ui";
import { serviceFinderAction } from "@/config/navigation";

export const metadata: Metadata = {
  title: "Página no encontrada",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <Container className="flex max-w-3xl flex-col items-start gap-6 py-20 sm:py-28">
      <p className="eyebrow">Error 404</p>
      <h1 className="text-title">No encontramos esta página</h1>
      <p className="text-lead text-muted">
        Es posible que la dirección haya cambiado o que el enlace esté incompleto.
      </p>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Link href="/" className={buttonClasses()}>
          Ir al inicio
        </Link>
        <Link href="/servicios" className="link inline-flex min-h-11 items-center">
          Ver servicios
        </Link>
        <Link href={serviceFinderAction.href} className="link inline-flex min-h-11 items-center">
          {serviceFinderAction.label}
        </Link>
      </div>
    </Container>
  );
}
