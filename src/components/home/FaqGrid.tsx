import { typeOf } from "@/lib/home-sections";

export type FaqItem = { question: string; answer: string };
const DEFAULT_ITEMS = (typeOf("faq")?.blocks?.defaults ?? []) as FaqItem[];

export default function FaqGrid({ items = DEFAULT_ITEMS, heading = "Good to know", columns = 2 }: { items: FaqItem[]; heading?: string; columns?: number }) {
  if (!items.length) return null;
  // Two independent columns: opening a question grows only its own column, so the other side never gets a gap.
  const half = columns === 1 ? items.length : Math.ceil(items.length / 2);
  const cols = [items.slice(0, half), items.slice(half)].filter((c) => c.length);
  return <section id="faq" className="wrap section">{heading && <div className="section-head reveal"><h2>{heading}</h2></div>}
    <div className={`faq-grid${columns === 1 ? " faq-one" : ""}`}>{cols.map((col, c) => <div key={c} className="faq-col">{col.map((x, i) => <details key={i} className="faq-item surface reveal"><summary>{x.question}</summary><p>{x.answer}</p></details>)}</div>)}</div></section>;
}
