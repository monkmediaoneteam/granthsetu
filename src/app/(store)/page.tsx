import { getPublicContent } from "@/lib/content";
import { flag } from "@/lib/env";
import { bestsellerSlugs, getCategories, getPublishedAuthors, getStoreBooks } from "@/lib/store-data";
import { buildHome, sectionsAt } from "@/lib/home";
import { getSiteSettings } from "@/lib/site-settings";
import { resolveLayout, sectionFrame, type ResolvedSection } from "@/lib/home-sections";
import { siteUrl, STORE } from "@/lib/store";
import { seoMetadata, SeoHead } from "@/lib/seo-meta";
import CategoryTiles from "@/components/home/CategoryTiles";
import Featured from "@/components/home/Featured";
import LookInside from "@/components/home/LookInside";
import GranthsetuJourney from "@/components/home/GranthsetuJourney";
import LanguageStrip from "@/components/home/LanguageStrip";
import AuthorChips from "@/components/home/AuthorChips";
import FaqGrid from "@/components/home/FaqGrid";
import ShopStrip from "@/components/home/ShopStrip";
import HomeHero from "@/components/home/HomeHero";
import ServiceStrip from "@/components/home/ServiceStrip";
import { ImageOverlay, ImageText, RichText } from "@/components/home/ContentSections";
import { SectionList } from "@/components/home/BannerSectionView";

export const dynamic = "force-dynamic";
export async function generateMetadata() { return seoMetadata("/"); }

type Position = Parameters<typeof sectionsAt>[1];
const str = (v: unknown) => (typeof v === "string" ? v : "");
const num = (v: unknown, fallback: number) => (typeof v === "number" ? v : fallback);

export default async function Home() {
  const now = new Date();
  const [books, categories, content, bestsellers, authors, saved] = await Promise.all([getStoreBooks(now), getCategories(), getPublicContent(), bestsellerSlugs(), getPublishedAuthors(), getSiteSettings()]);
  const home = buildHome({ books, categories, modules: content.modules, bestsellers, authors, now, rowChoices: saved.product_rows });
  const layout = resolveLayout(saved.home_layout);
  const enabled = flag("COMMERCE_ENABLED");
  const at = (position: Parameters<typeof sectionsAt>[1]) => sectionsAt(home.sections, position);
  const usedSlots = new Set<string>();

  // Each entry of the saved layout (or the default one, which is today's page) is drawn by its type's component.
  function draw({ type, settings: o, blocks }: ResolvedSection) {
    switch (type) {
      case "top": {
        // One full-width top: the admin's banners (Admin > Banners > Sections), else the store's own hero with real covers.
        const main = at("home-top-main");
        const covers = [...(home.rails.find((r) => r.key === "bestsellers")?.books ?? []), ...books].filter((b, i, all) => b.cover && all.findIndex((x) => x.slug === b.slug) === i).slice(0, 3).map(({ slug, title, cover }) => ({ slug, title, cover }));
        return <div className="wrap home-top"><div className="home-main">{main.length > 0 ? <><h1 className="sr-only">{STORE.name}: digital books, delivered instantly</h1><SectionList list={main} eager /></> : <HomeHero covers={covers} />}</div></div>;
      }
      case "quick-links":
        return <><ServiceStrip /><ShopStrip links={blocks.map((b) => ({ label: str(b.settings.label), href: str(b.settings.href), icon: str(b.settings.icon) })).filter((l) => l.label)} columns={num(o.columns, 6)} /></>;
      case "categories":
        return <CategoryTiles tiles={home.categoryTiles.slice(0, num(o.limit, 12)).map(({ slug, name, count, image, covers: c }) => ({ slug, name, count, image, covers: c }))}
          heading={str(o.heading)} subheading={str(o.subheading)} linkLabel={str(o.link_label)} tileWidth={num(o.tile_width, 200)} />;
      case "rails": {
        const rails = home.rails.filter((r) => o[`show_${r.key}`] !== false).map((r) => ({ ...r, books: r.books.slice(0, num(o.limit, 12)) }));
        return <Featured books={books} rails={rails} enabled={enabled} gridHeading={str(o.grid_heading)} cardWidth={num(o.card_width, 216)} />;
      }
      case "banner-slot": {
        const position = str(o.position) as Position;
        if (usedSlots.has(position)) return null;
        usedSlots.add(position);
        return <SectionList list={at(position)} wrap="wrap section" />;
      }
      case "look-inside": return <><LookInside books={books} heading={str(o.heading)} subheading={str(o.subheading)} limit={num(o.limit, 8)} /><GranthsetuJourney /></>;
      case "languages": return <LanguageStrip languages={home.languages} heading={str(o.heading)} />;
      case "authors": return <AuthorChips authors={home.authors.slice(0, num(o.limit, 10))} heading={str(o.heading)} />;
      case "faq":
        return <FaqGrid items={blocks.map((b) => ({ question: str(b.settings.question), answer: str(b.settings.answer) })).filter((x) => x.question)} heading={str(o.heading)} columns={Number(o.columns) || 2} />;
      case "image-overlay": return <ImageOverlay settings={o} />;
      case "image-text": return <ImageText settings={o} />;
      case "rich-text": return <RichText settings={o} />;
      default: return null;
    }
  }

  return <>
    <SeoHead path="/" site />
    {layout.filter((s) => s.enabled).map((section) => {
    const frame = sectionFrame(section.settings);
    return <div key={section.id} className={frame.className} style={frame.style} data-section={section.type}>{draw(section)}</div>;
  })}
  </>;
}
