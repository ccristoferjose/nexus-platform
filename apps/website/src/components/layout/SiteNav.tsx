"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { buttonClasses, cn } from "@nexus/ui";
import type { NavItem } from "@/config/navigation";
import { WhatsAppLink } from "./WhatsAppLink";

interface SiteNavProps {
  items: NavItem[];
  action: { label: string; href: string };
}

function isActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

const linkBase =
  "inline-flex min-h-11 items-center rounded-md px-3 font-heading text-[0.9375rem] font-semibold " +
  "text-primary underline-offset-8 hover:text-secondary";
const linkActive = "text-secondary underline decoration-2";

export function SiteNav({ items, action }: SiteNavProps) {
  // With `trailingSlash` the pathname ends in "/"; links are compared without it.
  const pathname = usePathname().replace(/(.)\/$/, "$1");
  return (
    <>
      <nav aria-label="Principal" className="hidden lg:block">
        <ul className="flex items-center gap-1">
          {items.map((item) => (
            <li key={item.href} className="relative">
              {item.children ? (
                <DesktopSubmenu item={item} pathname={pathname} />
              ) : (
                <Link
                  href={item.href}
                  aria-current={isActive(pathname, item.href) ? "page" : undefined}
                  className={cn(linkBase, isActive(pathname, item.href) && linkActive)}
                >
                  {item.label}
                </Link>
              )}
            </li>
          ))}
          <li className="ml-3">
            <WhatsAppLink placement="header" icon className={buttonClasses()} />
          </li>
        </ul>
      </nav>
      <MobileMenu items={items} action={action} pathname={pathname} />
    </>
  );
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 12 12"
      className={cn("ml-1.5 size-3 transition-transform", open && "rotate-180")}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
    >
      <path d="M2.5 4.5 6 8l3.5-3.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Disclosure menu: a button that shows the service categories. */
function DesktopSubmenu({ item, pathname }: { item: NavItem; pathname: string }) {
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const active = isActive(pathname, item.href);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!container.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        container.current?.querySelector("button")?.focus();
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div
      ref={container}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className={cn(linkBase, active && linkActive)}
      >
        {item.label}
        <Chevron open={open} />
      </button>
      <ul
        id={panelId}
        hidden={!open}
        className="absolute left-0 top-full z-40 mt-2 w-64 rounded-md border border-border bg-surface py-2 shadow-lg"
      >
        {[{ label: "Todos los servicios", href: item.href }, ...(item.children ?? [])].map(
          (child) => (
            <li key={child.href}>
              <Link
                href={child.href}
                onClick={() => setOpen(false)}
                aria-current={pathname === child.href ? "page" : undefined}
                className="flex min-h-11 items-center px-4 font-medium text-primary hover:bg-background hover:text-secondary"
              >
                {child.label}
              </Link>
            </li>
          ),
        )}
      </ul>
    </div>
  );
}

/** Mobile navigation in a native modal dialog (focus trap and Escape built in). */
function MobileMenu({ items, action, pathname }: SiteNavProps & { pathname: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  function show() {
    dialog.current?.showModal();
    setOpen(true);
  }
  function close() {
    dialog.current?.close();
  }

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={show}
        className="inline-flex min-h-11 items-center gap-2 rounded-md border border-primary px-3.5 font-heading text-[0.9375rem] font-semibold text-primary"
      >
        <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75">
          <path d="M3 6h14M3 10h14M3 14h14" strokeLinecap="round" />
        </svg>
        Menú
      </button>
      <dialog
        ref={dialog}
        aria-label="Menú de navegación"
        onClose={() => setOpen(false)}
        className="m-0 h-dvh max-h-none w-full max-w-none bg-surface p-0 backdrop:bg-primary/60 open:flex open:flex-col"
      >
        <div className="flex min-h-[4.5rem] items-center justify-between border-b border-border px-5 sm:px-8">
          <span className="font-heading text-lg font-bold text-primary">Menú</span>
          <button
            type="button"
            onClick={close}
            className="inline-flex min-h-11 items-center gap-2 rounded-md border border-primary px-3.5 font-heading text-[0.9375rem] font-semibold text-primary"
          >
            <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75">
              <path d="m5 5 10 10M15 5 5 15" strokeLinecap="round" />
            </svg>
            Cerrar
          </button>
        </div>
        <nav aria-label="Principal móvil" className="flex-1 overflow-y-auto px-5 py-4 sm:px-8">
          <ul className="flex flex-col">
            {items.map((item) => (
              <li key={item.href} className="border-b border-border">
                <Link
                  href={item.href}
                  onClick={close}
                  aria-current={pathname === item.href ? "page" : undefined}
                  className={cn(
                    "flex min-h-14 items-center font-heading text-lg font-semibold text-primary",
                    isActive(pathname, item.href) && "text-secondary",
                  )}
                >
                  {item.label}
                </Link>
                {item.children ? (
                  <ul className="pb-3 pl-4">
                    {item.children.map((child) => (
                      <li key={child.href}>
                        <Link
                          href={child.href}
                          onClick={close}
                          aria-current={pathname === child.href ? "page" : undefined}
                          className="flex min-h-11 items-center text-text hover:text-secondary"
                        >
                          {child.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ul>
          <WhatsAppLink
            placement="mobile_menu"
            icon
            className={buttonClasses({ size: "lg", className: "mt-6 w-full" })}
          />
          <Link
            href={action.href}
            onClick={close}
            className={buttonClasses({ variant: "secondary", size: "lg", className: "mt-3 w-full" })}
          >
            {action.label}
          </Link>
        </nav>
      </dialog>
    </div>
  );
}
