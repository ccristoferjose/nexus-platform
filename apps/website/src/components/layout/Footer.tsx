import Link from "next/link";
import { Container } from "@nexus/ui";
import { business, locationLabel } from "@/config/business";
import { footerServiceLinks, mainNavigation } from "@/config/navigation";
import { Logo } from "./Logo";
import { WhatsAppLink } from "./WhatsAppLink";

const linkClass =
  "inline-flex min-h-8 items-center text-on-dark-muted underline-offset-4 hover:text-on-dark hover:underline";
const headingClass = "font-heading text-sm font-semibold uppercase tracking-[0.1em] text-on-dark";

export function Footer() {
  const { contact, openingHours, social, location } = business;
  return (
    <footer className="on-dark bg-primary">
      <Container className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div className="flex flex-col gap-4">
          <Logo onDark />
          <p className="max-w-xs text-on-dark-muted">{business.slogan}</p>
        </div>

        <nav aria-label="Pie de página" className="flex flex-col gap-3">
          <h2 className={headingClass}>Navegación</h2>
          <ul className="flex flex-col gap-1">
            {mainNavigation.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={linkClass}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Servicios" className="flex flex-col gap-3">
          <h2 className={headingClass}>Servicios</h2>
          <ul className="flex flex-col gap-1">
            {footerServiceLinks.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={linkClass}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-col gap-3">
          <h2 className={headingClass}>Contacto</h2>
          <ul className="flex flex-col gap-1 text-on-dark-muted">
            <li>
              {location.streetAddress ? `${location.streetAddress}, ` : null}
              {locationLabel}
            </li>
            {contact.phone ? (
              <li>
                <a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`} className={linkClass}>
                  {contact.phone}
                </a>
              </li>
            ) : null}
            {contact.email ? (
              <li>
                <a href={`mailto:${contact.email}`} className={linkClass}>
                  {contact.email}
                </a>
              </li>
            ) : null}
            <li>
              <WhatsAppLink placement="footer" className={linkClass} />
            </li>
            {openingHours.map((entry) => (
              <li key={entry.days}>
                {entry.days}: {entry.hours}
              </li>
            ))}
            <li>
              <Link href="/contacto" className={linkClass}>
                Formulario de contacto
              </Link>
            </li>
          </ul>
          {social.length > 0 ? (
            <ul className="mt-2 flex flex-wrap gap-x-4">
              {social.map((profile) => (
                <li key={profile.url}>
                  <a href={profile.url} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    {profile.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </Container>

      <div className="border-t border-primary-soft">
        <Container className="flex flex-col gap-2 pt-6 pb-24 text-sm text-on-dark-muted sm:flex-row sm:items-center sm:justify-between sm:py-6 sm:pr-24">
          <p>
            © {new Date().getFullYear()} {business.name}. Todos los derechos reservados.
          </p>
          <Link href="/privacidad" className={linkClass}>
            Política de privacidad
          </Link>
        </Container>
      </div>
    </footer>
  );
}
