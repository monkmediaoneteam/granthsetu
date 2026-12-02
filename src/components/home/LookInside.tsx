import Link from "next/link";
import { BookOpen, Check } from "lucide-react";
import Carousel from "../Carousel";
import Cover from "../Cover";
import type { PublicBook } from "../book-data";

const clip = (s: string, n = 90) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

function splitAccent(text: string): [string, string] {
  const parts = text.trim().split(/\s+/);
  if (parts.length <= 1) return [text, ""];
  const last = parts.pop()!;
  return [parts.join(" "), last];
}

export default function LookInside({
  books,
  heading = "Look Inside",
  subheading = "Get a preview of selected books before you buy.",
  limit = 8,
}: {
  books: PublicBook[];
  heading?: string;
  subheading?: string;
  limit?: number;
}) {
  const items = books.filter((b) => b.highlights.length).slice(0, limit);
  if (!items.length) return null;

  const displayHeading = heading === "Look inside" ? "Look Inside" : heading;
  const [lead, accent] = splitAccent(displayHeading);
  const displaySub = subheading === "A glimpse before you buy" ? "Get a preview of selected books before you buy." : subheading;

  const header = (
    <div className="look-head">
      {displayHeading && (
        <div className="look-title-row">
          <BookOpen className="look-head-icon" size={24} strokeWidth={1.8} aria-hidden="true" />
          <h2>
            <span className="look-title-lead">{lead}</span>
            {accent && <> <span className="look-title-accent">{accent}</span></>}
          </h2>
        </div>
      )}
      <span className="look-underline" aria-hidden="true" />
      {displaySub && <p className="look-sub">{displaySub}</p>}
    </div>
  );

  const cards = items.map((b) => (
    <Link key={b.slug} href={`/books/${encodeURIComponent(b.slug)}`} className="look-card">
      <span className="look-cover">
        <Cover src={b.cover} title={b.title} sizes="140px" />
      </span>
      <span className="look-text">
        <span className="look-title">{b.title}</span>
        <ul>
          {b.highlights.slice(0, 3).map((h, i) => (
            <li key={i}>
              <span className="look-check" aria-hidden="true">
                <Check size={11} strokeWidth={3} />
              </span>
              <span>{clip(h)}</span>
            </li>
          ))}
        </ul>
        <span className="look-cta">
          Look Inside <span aria-hidden="true">→</span>
        </span>
      </span>
    </Link>
  ));

  // Two or fewer titles fill the band as a grid; a carousel would leave most of it empty.
  return (
    <section id="look-inside" className="wrap section">
      <div className="look-band">
        <svg className="look-corner" viewBox="0 0 120 70" fill="none" aria-hidden="true">
          <path d="M120 0H0C42 12 88 34 120 70V0Z" fill="#b37619" />
        </svg>
        <svg className="look-book-art" viewBox="0 0 180 120" fill="none" aria-hidden="true">
          <path d="M90 30C68 18 36 18 14 28V98C36 88 68 88 90 100C112 88 144 88 166 98V28C144 18 112 18 90 30Z" stroke="#c8ab7a" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M90 30V100M26 44C46 37 68 38 82 46M26 60C46 53 68 54 82 62M26 76C46 69 68 70 82 78M154 44C134 37 112 38 98 46M154 60C134 53 112 54 98 62M154 76C134 69 112 70 98 78" stroke="#c8ab7a" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        {items.length > 2 ? (
          <Carousel title={displayHeading} headLeft={header}>
            {cards}
          </Carousel>
        ) : (
          <>
            <div className="section-head reveal">{header}</div>
            <div className={`look-grid look-${items.length}`}>{cards}</div>
          </>
        )}
      </div>
    </section>
  );
}
