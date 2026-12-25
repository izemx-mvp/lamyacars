import type { FaqItem } from "@/data/faq";

export function FaqList({ items }: { items: readonly FaqItem[] }) {
  return (
    <div className="faq">
      {items.map(({ question, answer }) => (
        <details key={question} className="group">
          <summary>
            {question}
            <span aria-hidden="true" className="relative size-4 shrink-0">
              <span className="absolute top-[7px] left-0 h-0.5 w-4 bg-current" />
              <span className="absolute top-[7px] left-0 h-0.5 w-4 rotate-90 bg-current transition-transform group-open:rotate-0" />
            </span>
          </summary>
          <p>{answer}</p>
        </details>
      ))}
    </div>
  );
}
