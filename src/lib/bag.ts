export type BagBundle = { slug: string; title: string; books: string[] };

/** What adding an item does to the bag. A bundle replaces its own books already there; a book inside a bagged bundle, or a bundle
 *  sharing books with one, is not added, so nobody pays for a book twice. */
export function addToBag(slugs: string[], slug: string, bundles: BagBundle[]): { slugs: string[]; added: boolean; notice: string } {
  const bagged = bundles.filter((b) => b.slug !== slug && slugs.includes(b.slug)), own = bundles.find((b) => b.slug === slug);
  const holder = bagged.find((b) => b.books.includes(slug));
  if (holder) return { slugs, added: false, notice: `This book is already in your bag, inside "${holder.title}".` };
  const shared = own && bagged.find((b) => b.books.some((s) => own.books.includes(s)));
  if (shared) return { slugs, added: false, notice: `"${own.title}" was not added: it shares books with "${shared.title}" in your bag. Remove that bundle first to swap them.` };
  const kept = own ? slugs.filter((s) => !own.books.includes(s)) : slugs, n = slugs.length - kept.length;
  return { slugs: [...kept, slug], added: true, notice: n ? `${n === 1 ? "1 book was" : `${n} books were`} taken out of your bag because this bundle includes ${n === 1 ? "it" : "them"}.` : "" };
}
