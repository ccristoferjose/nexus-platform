import type { Faq } from "@/content/types";

/** Questions as native disclosure widgets: accessible without JavaScript. */
export function FaqList({ faqs }: { faqs: Faq[] }) {
  return (
    <div className="border-t border-border">
      {faqs.map((faq) => (
        <details key={faq.question} className="group border-b border-border">
          <summary className="flex min-h-14 list-none items-center justify-between gap-4 py-4 font-heading text-[1.0625rem] font-semibold text-primary [&::-webkit-details-marker]:hidden">
            {faq.question}
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              className="size-4 shrink-0 text-secondary transition-transform group-open:rotate-45"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
            >
              <path d="M8 2.5v11M2.5 8h11" strokeLinecap="round" />
            </svg>
          </summary>
          <p className="max-w-prose pb-5 text-text">{faq.answer}</p>
        </details>
      ))}
    </div>
  );
}
