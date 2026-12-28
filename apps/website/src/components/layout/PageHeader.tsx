import type { ReactNode } from "react";
import { Container } from "@nexus/ui";
import type { BreadcrumbItem } from "@/lib/seo/structured-data";
import { Breadcrumbs } from "./Breadcrumbs";

interface PageHeaderProps {
  breadcrumbs: BreadcrumbItem[];
  currentPath: string;
  eyebrow?: string;
  title: string;
  lead?: ReactNode;
  /** Actions shown under the lead (buttons, links). */
  children?: ReactNode;
}

/** Top of every inner page: breadcrumbs, H1 and introduction. */
export function PageHeader({ breadcrumbs, currentPath, eyebrow, title, lead, children }: PageHeaderProps) {
  return (
    <div className="border-b border-border bg-surface">
      <Container className="flex flex-col gap-6 py-10 sm:py-14">
        <Breadcrumbs items={breadcrumbs} currentPath={currentPath} />
        <div className="flex max-w-3xl flex-col gap-4">
          {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
          <h1 className="text-title">{title}</h1>
          {lead ? <p className="text-lead text-muted">{lead}</p> : null}
        </div>
        {children ? <div className="flex flex-wrap items-center gap-x-5 gap-y-3">{children}</div> : null}
      </Container>
    </div>
  );
}
