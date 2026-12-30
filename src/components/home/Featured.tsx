import BookCard from "../BookCard";
import Link from "next/link";
import Carousel from "../Carousel";
import TabbedRails from "./TabbedRails";
import type { PublicBook } from "../book-data";
import type { Home } from "@/lib/home";

// A small shelf is one product grid; a larger shelf becomes rails.
export default function Featured({ books, rails, enabled, gridHeading = "Shop the collection", cardWidth = 216 }: { books: PublicBook[]; rails: Home["rails"]; enabled: boolean; gridHeading?: string; cardWidth?: number }) {
  if (!books.length) return <section className="wrap section"><p className="eyebrow">New titles on the way</p></section>;
  if (books.length < 5) return <section id="catalogue" className="wrap section">
    <div className="section-head reveal"><div>{gridHeading && <h2>{gridHeading}</h2>}<p>{books.length} {books.length === 1 ? "title" : "titles"} · instant download</p></div>
      <Link className="link-line" href="/search">View all <span aria-hidden="true">→</span></Link></div>
    <ul className="book-grid home-grid">{books.map((b) => <li key={b.slug} className="reveal"><BookCard book={b} enabled={enabled} /></li>)}
      <li className="grid-cta reveal"><p className="eyebrow">New titles every month</p><p className="grid-cta-title">Find your next read</p>
        <div className="grid-cta-links"><Link className="btn btn-primary" href="/search">Browse all books <span aria-hidden="true">→</span></Link>
          <Link className="btn btn-ghost" href="/wishlist">Your wishlist</Link></div></li></ul>
  </section>;
  const seen = new Set<string>();
  const once = (slug: string) => (seen.has(slug) ? false : (seen.add(slug), true));
  // A row needs at least four books; one or two cards in a full-width row reads as broken.
  const full = rails.filter((r) => r.books.length >= (r.picked || r.key === "soon" ? 1 : 4));
  const sized = cardWidth !== 216 ? { "data-card": "", style: { "--card": `${cardWidth}px` } as React.CSSProperties } : {};
  if (full.length >= 2) return <div {...sized}><TabbedRails heading="Featured books" tabs={full.map((r) => ({ key: r.key, title: r.title, tagline: r.tagline, href: r.href,
    cards: r.books.map((b) => <BookCard key={b.slug} book={b} enabled={enabled} morph={false} />) }))} /></div>;
  return <>{full.map((r) => <div className="wrap section" key={r.key} {...sized}><Carousel title={r.title} tagline={r.tagline} href={r.href}>
    {r.books.map((b) => <BookCard key={b.slug} book={b} enabled={enabled} morph={once(b.slug)} />)}</Carousel></div>)}</>;
}
