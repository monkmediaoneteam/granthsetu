import type { Book } from "./db";
import { currentPrice } from "./money";
import { saleable } from "./access-policy";

// A BUNDLE is a collection sold as one item at one price (Admin > Collections > "Sell as a bundle"). The buyer gets every book in it.
// It is kept as a small row in `books` (facts._bundle_of = the collection) so the bag, search, book page and offers treat it like any
// book. Its name, words, image, books and price are read from the collection each time, so editing either changes it at once.
// At checkout it becomes one order line per book, so each book has its own download, licence page and download limit.

type HasFacts = { facts?: Record<string, string> | null };
export type BundleCollection = { slug: string; title: string; description: string | null; image_url: string | null; book_slugs: string[]; status: string; publish_at: string | null };

export const bundleOf = (book: HasFacts): string | null => book.facts?._bundle_of || null;

/** The price rules kept on the bundle's row: a discount percent, or an exact price in paise that replaces it. */
export function bundleRules(book: HasFacts): { percent: number; fixed: number | null } {
  const percent = Number(book.facts?._bundle_discount), fixed = Number(book.facts?._bundle_price);
  return { percent: Number.isInteger(percent) && percent >= 0 && percent <= 90 ? percent : 0, fixed: Number.isSafeInteger(fixed) && fixed > 0 ? fixed : null };
}

/** The exact price when it is lower than the total, else the total less the percent, in whole rupees and never below ₹1. */
export function bundlePrice(total: number, percent: number, fixed: number | null = null): number {
  if (!(total > 0)) return 0;
  if (fixed && fixed < total) return fixed;
  if (!percent) return total;
  return Math.max(100, Math.min(total, Math.round((total * (100 - percent)) / 10000) * 100));
}

/** The books in a collection that can be bought today, in its order. A bundle never contains another bundle. */
export function bundleBooks(collection: Pick<BundleCollection, "book_slugs">, pool: Book[]): Book[] {
  const bySlug = new Map(pool.map((b) => [b.slug, b]));
  return [...new Set(Array.isArray(collection.book_slugs) ? collection.book_slugs : [])]
    .map((s) => bySlug.get(s)).filter((b): b is Book => !!b && !bundleOf(b) && b.facts?._demo !== "true" && saleable(b));
}

/** The bundle as the store sees it. Not for sale unless its collection is shown and at least two of its books are On sale. */
export function fillBundle(row: Book, collection: BundleCollection | undefined, pool: Book[], now: Date): Book {
  const parts = collection ? bundleBooks(collection, pool) : [];
  const shown = collection?.status === "published" && (!collection.publish_at || Date.parse(collection.publish_at) <= now.getTime());
  if (!row.active || !collection || !shown || parts.length < 2) return { ...row, active: false, parts: [] };
  const { percent, fixed } = bundleRules(row);
  const regular = parts.reduce((s, b) => s + b.price_inr, 0);
  const price = bundlePrice(parts.reduce((s, b) => s + currentPrice(b, now).price, 0), percent, fixed);
  return { ...row, parts, title: collection.title, description: collection.description, long_description: null, highlights: [],
    cover: collection.image_url || parts[0].cover, price_inr: regular, sale_price_inr: price < regular ? price : null, sale_starts_at: null, sale_ends_at: null,
    // A marker only: a bundle has no file of its own.
    file_url: `bundle:${collection.slug}`, file_format: null, release_approved: true, scan_status: "clean", active: true, third_party: false };
}

/** Splits an amount over weights in whole paise; the shares always add up to the amount. */
export function splitAmount(amount: number, weights: number[]): number[] {
  const total = weights.reduce((s, w) => s + w, 0);
  let seen = 0, given = 0;
  return weights.map((w) => { seen += w; const upTo = Math.round((amount * seen) / total), share = upTo - given; given = upTo; return share; });
}

export type SoldLine = { book: Book; price: number; discount: number; bundle?: { slug: string; title: string } };

/** What an order delivers: one line per book, a bundle's price shared over its books in proportion to their own prices. */
export function soldLines(books: Book[], priced: { price: number; discount: number }[], now: Date): SoldLine[] {
  return books.flatMap((book, i): SoldLine[] => {
    const { price, discount } = priced[i];
    if (!bundleOf(book)) return [{ book, price, discount }];
    const parts = book.parts ?? [], weights = parts.map((p) => currentPrice(p, now).price);
    const prices = splitAmount(price, weights), discounts = splitAmount(discount, weights);
    return parts.map((p, n) => ({ book: p, price: prices[n], discount: discounts[n], bundle: { slug: book.slug, title: book.title } }));
  });
}

/** Order lines as the customer bought them: a bundle's books put back together as one line at its price. */
export function boughtLines<T extends { slug: string; title: string; price: number; bundle?: { slug: string; title: string } }>(items: T[]): { slug: string; title: string; price: number }[] {
  const out = new Map<string, { slug: string; title: string; price: number }>();
  for (const i of items) {
    const { slug, title } = i.bundle ?? i, line = out.get(slug);
    if (line) line.price += i.price; else out.set(slug, { slug, title, price: i.price });
  }
  return [...out.values()];
}
