import Link from "next/link";
import { servicePath } from "@/content/services";
import type { Service } from "@/content/types";

interface ServiceLinkListProps {
  services: Service[];
  headingLevel?: "h2" | "h3";
}

/** Services as a ruled list: name, summary and a link to the service page. */
export function ServiceLinkList({ services, headingLevel: Heading = "h3" }: ServiceLinkListProps) {
  return (
    <ul className="border-t border-border">
      {services.map((service) => (
        <li key={service.id} className="border-b border-border">
          <Link
            href={servicePath(service)}
            className="group grid gap-x-8 gap-y-2 py-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto] md:items-center"
          >
            <Heading className="font-heading text-subheading group-hover:text-secondary">
              {service.name}
            </Heading>
            <p className="text-muted">{service.summary}</p>
            <span aria-hidden="true" className="font-heading font-semibold text-secondary">
              Ver servicio →
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
