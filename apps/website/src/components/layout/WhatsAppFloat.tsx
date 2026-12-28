import { WhatsAppIcon, WhatsAppLink } from "./WhatsAppLink";

/**
 * WhatsApp shortcut that stays within reach on every page. It sits below
 * the consent banner and the mobile menu in the stacking order.
 */
export function WhatsAppFloat() {
  return (
    <WhatsAppLink
      placement="floating"
      className="fixed right-4 bottom-4 z-20 inline-flex size-14 items-center justify-center rounded-full bg-secondary text-on-dark shadow-card ring-2 ring-surface transition-colors hover:bg-secondary-strong print:hidden"
    >
      <WhatsAppIcon className="size-7" />
      <span className="sr-only">Escribir por WhatsApp</span>
    </WhatsAppLink>
  );
}
