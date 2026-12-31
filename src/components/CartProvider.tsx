"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { addToBag, type BagBundle } from "@/lib/bag";
import { computeTotals } from "@/lib/money";

export const CART_KEY = "pustiq-cart";

export function cartTotals(books: { price_inr: number }[]) {
  try { return computeTotals(books.map((book) => book.price_inr)); }
  catch { return null; }
}

export function parseCart(value: string | null): string[] {
  try {
    const parsed: unknown = JSON.parse(value || "[]");
    return Array.isArray(parsed)
      ? [...new Set(parsed.filter((slug): slug is string => typeof slug === "string" && /^[a-z0-9][a-z0-9_-]{0,100}$/.test(slug)))].slice(0, 20)
      : [];
  } catch { return []; }
}

type Cart = { slugs: string[]; ready: boolean; error: string; /** Store GST rate, or null while GST is off. */ gstRate: number | null; notice: string; inBundle: (slug: string) => string | null;
  /** False when the bag was left as it was; the bag then opens and says why. */ add: (slug: string, options?: { quiet?: boolean }) => boolean; remove: (slug: string) => void;
  drawerOpen: boolean; openDrawer: () => void; closeDrawer: () => void; lastAdded: string | null };
const CartContext = createContext<Cart | null>(null);

export default function CartProvider({ children, bundles = [], gstRate = null }: { children: React.ReactNode; bundles?: BagBundle[]; gstRate?: number | null }) {
  const [notice, setNotice] = useState("");
  const [slugs, setSlugs] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [lastAdded, setLastAdded] = useState<string | null>(null);
  useEffect(() => {
    try { setSlugs(parseCart(localStorage.getItem(CART_KEY))); }
    catch { setError("Your browser cannot save this cart. Keep this page open to retain your selection."); }
    setReady(true);
    const sync = (event: StorageEvent) => {
      if (event.key === CART_KEY || event.key === null) setSlugs(parseCart(event.newValue));
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  function update(next: string[]) {
    setSlugs(next);
    try { localStorage.setItem(CART_KEY, JSON.stringify(next)); setError(""); }
    catch { setError("Your browser cannot save this cart. Keep this page open to retain your selection."); }
  }
  return <CartContext.Provider value={{ slugs, ready, error, gstRate, notice,
    inBundle: (slug) => bundles.find((b) => slugs.includes(b.slug) && b.books.includes(slug))?.title ?? null,
    add: (slug, options) => {
      const next = addToBag(slugs, slug, bundles);
      setNotice(next.notice); setLastAdded(next.added ? slug : null);
      if (next.added) update(parseCart(JSON.stringify(next.slugs)));
      if (!options?.quiet || !next.added) setDrawerOpen(true);
      return next.added;
    },
    remove: (slug) => update(slugs.filter((item) => item !== slug)),
    drawerOpen, openDrawer: () => { setNotice(""); setDrawerOpen(true); }, closeDrawer: () => setDrawerOpen(false), lastAdded,
  }}>{children}</CartContext.Provider>;
}

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) throw new Error("Cart controls require CartProvider.");
  return cart;
}
