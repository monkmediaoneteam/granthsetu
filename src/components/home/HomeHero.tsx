import Link from "next/link";
import Book3D from "../motion/Book3D";

type Cover = { slug: string; title: string; cover: string | null };

// The default top of the home page, used when no banners are set in Admin > Banners: headline, two buttons and a fan of real covers.
export default function HomeHero({ covers }: { covers: Cover[] }) {
  const shown = covers.slice(0, 3);
  return <section className="home-hero" aria-label="Featured">
    <div className="home-hero-copy enter">
      <span className="pill"><span className="dot" aria-hidden="true" />Digital books</span>
      <h1>Books you keep, <span className="grad">delivered the moment you pay.</span></h1>
      <p>Read on any screen. Download again whenever you need it, from your library.</p>
      <div className="hero-actions"><Link className="btn btn-primary" href="/search">Browse books <span aria-hidden="true">→</span></Link>
        <Link className="btn btn-ghost" href="/search?list=bestsellers">See bestsellers</Link></div>
    </div>
    {shown.length > 0 && <div className="home-hero-stage" aria-hidden="true">{shown.map((c, i) =>
      <Link key={c.slug} href={`/books/${encodeURIComponent(c.slug)}`} tabIndex={-1} className={`hero-book b${i}`}><Book3D src={c.cover} title={c.title} sizes="220px" priority={i === 0} tilt={false} /></Link>)}</div>}
  </section>;
}
