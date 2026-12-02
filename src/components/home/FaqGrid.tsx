import { BookOpen, FileText, Layers, PenLine, RefreshCw, User } from "lucide-react";
import { typeOf } from "@/lib/home-sections";

export type FaqItem = { question: string; answer: string };
const DEFAULT_ITEMS = (typeOf("faq")?.blocks?.defaults ?? []) as FaqItem[];
const FAQ_ICONS = [BookOpen, User, FileText, Layers, RefreshCw, PenLine];

function splitAccent(text: string): [string, string] {
  const parts = text.trim().split(/\s+/);
  if (parts.length <= 1) return [text, ""];
  const last = parts.pop()!;
  return [parts.join(" "), last];
}

export default function FaqGrid({
  items = DEFAULT_ITEMS,
  heading = "Good to Know",
  subheading = "Quick answers to common questions about buying, reading, and publishing on Granthsetu.",
  columns = 2,
}: {
  items: FaqItem[];
  heading?: string;
  subheading?: string;
  columns?: number;
}) {
  if (!items.length) return null;
  // Two independent columns: opening a question grows only its own column, so the other side never gets a gap.
  const half = columns === 1 ? items.length : Math.ceil(items.length / 2);
  const cols = [items.slice(0, half), items.slice(half)].filter((c) => c.length);
  const [lead, accent] = splitAccent(heading === "Good to know" ? "Good to Know" : heading);

  return (
    <section id="faq" className="wrap section">
      <div className="faq-band">
        {heading && (
          <div className="faq-head reveal">
            <div className="faq-eyebrow">
              <BookOpen size={18} strokeWidth={1.8} aria-hidden="true" />
              <span>FAQ</span>
            </div>
            <div className="faq-title-row">
              <span className="faq-rule" aria-hidden="true" />
              <h2>
                <span className="faq-title-lead">{lead}</span>
                {accent && <> <span className="faq-title-accent">{accent}</span></>}
              </h2>
              <span className="faq-rule" aria-hidden="true" />
            </div>
            {subheading && <p className="faq-sub">{subheading}</p>}
          </div>
        )}

        <div className={`faq-grid${columns === 1 ? " faq-one" : ""}`}>
          {cols.map((col, c) => (
            <div key={c} className="faq-col">
              {col.map((x, i) => {
                const idx = c * half + i;
                const Icon = FAQ_ICONS[idx % FAQ_ICONS.length];
                return (
                  <details key={i} className="faq-item reveal">
                    <summary>
                      <span className="faq-q-left">
                        <span className="faq-icon" aria-hidden="true">
                          <Icon size={18} strokeWidth={1.9} />
                        </span>
                        <span className="faq-sep" aria-hidden="true" />
                        <span className="faq-q-text">{x.question}</span>
                      </span>
                      <span className="faq-plus" aria-hidden="true">+</span>
                    </summary>
                    <p>{x.answer}</p>
                  </details>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
