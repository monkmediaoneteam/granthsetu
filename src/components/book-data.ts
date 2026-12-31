import type { Book } from "@/lib/db";
import { isSaleable } from "@/lib/catalogue";
import { currentPrice } from "@/lib/money";
import { bundleOf } from "@/lib/bundles";
import { productGstRate } from "@/lib/gst";

export type ReadingBook = Book;

export function visibleBook(book: Book) {
  return book.active && (!book.third_party || isSaleable(book));
}

export type PublicBook = Pick<ReadingBook,
  "slug" | "title" | "subtitle" | "description" | "authorship" | "cover" |
  "price_inr" | "file_format" | "pages" | "year" | "subject" | "language" | "edition" | "author_slug" | "isbn"
> & { highlights: string[]; saleable: boolean; saveable: boolean; category_slug: string | null; release_date: string | null;
  price: number; regular: number; onSale: boolean; saving: number; comingSoon: boolean; hidePrice: boolean; trending: boolean;
  /** How many books are in this bundle; 0 for a single book. */
  bundle: number;
  /** Its own GST rate (null = the store rate); one per book for a bundle. */
  gstRates: (number | null)[];
  /** Badges of live offers on this book, filled by the store loaders; [] when none. */
  offers: string[] };

const day = (value: unknown) => value == null ? null : value instanceof Date ? value.toISOString().slice(0, 10) : String(value).slice(0, 10);

// Coming soon: shown in the store but not on sale yet (no price, no file, or not released). A book that can be bought
// is never Coming soon, whatever its release date says.
// Only public bibliographic and price fields cross the client boundary, never file URLs.
export function publicBook(book: ReadingBook, now: Date = new Date()): PublicBook {
  const { slug, title, subtitle, description, authorship, cover, price_inr,
    file_format, pages, year, subject, language, edition, author_slug, isbn } = book;
  const release = day(book.release_date);
  const hidePrice = !isSaleable(book) && book.facts?._hide_price === "true";
  return { slug, title, subtitle, description, authorship, cover, price_inr,
    file_format, pages, year, subject: subject || book.facts?.Subject || null,
    language: language || book.facts?.Language || null, edition: edition || book.facts?.Edition || null, author_slug, isbn,
    highlights: Array.isArray(book.highlights) ? book.highlights : [],
    saleable: isSaleable(book), saveable: visibleBook(book),
    category_slug: book.category_slug ?? null, release_date: release,
    // A book set to hide its price until it is on sale sends no price to the storefront at all.
    ...(hidePrice ? { price: 0, regular: 0, onSale: false, saving: 0, price_inr: 0 } : currentPrice(book, now)),
    comingSoon: !isSaleable(book), hidePrice, trending: book.facts?._trending === "true",
    bundle: bundleOf(book) ? book.parts?.length ?? 0 : 0, gstRates: bundleOf(book) ? (book.parts ?? []).map((p) => productGstRate(p.facts)) : [productGstRate(book.facts)], offers: [] };
}
