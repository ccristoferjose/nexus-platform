import { Container } from "@nexus/ui";
import { mainNavigation, primaryAction } from "@/config/navigation";
import { Logo } from "./Logo";
import { SiteNav } from "./SiteNav";

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface">
      <Container className="flex min-h-[4.5rem] items-center justify-between gap-6">
        <Logo />
        <SiteNav items={mainNavigation} action={primaryAction} />
      </Container>
    </header>
  );
}
