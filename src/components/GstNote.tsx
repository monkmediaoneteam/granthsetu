"use client";

import { useCart } from "./CartProvider";
import { formatGstRate } from "@/lib/gst";

/** "+ 18% GST" beside a price, while GST is on. `rates` holds a book's own rate (null = the store rate), or one per book in a bundle. */
export default function GstNote({ rates }: { rates: (number | null)[] }) {
  const store = useCart().gstRate;
  if (store === null) return null;
  const charged = [...new Set(rates.map((r) => r ?? store))];
  if (!charged.some((r) => r > 0)) return null;
  return <span className="price-gst">+ {charged.length === 1 ? `${formatGstRate(charged[0])} ` : ""}GST</span>;
}
