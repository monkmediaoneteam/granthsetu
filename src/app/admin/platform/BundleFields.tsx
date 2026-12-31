"use client";

import { useState } from "react";
import { bundlePrice } from "@/lib/bundles";
import { rupees } from "@/lib/money";

export type BundleSettings = { selling: boolean; percent: number; fixed: number | null };

/** "Sell as a bundle" on the collection form, with the price customers will pay for the books chosen above. */
export default function BundleFields({ initial, prices, onSale }: { initial: BundleSettings; prices: { regular: number; price: number }[]; onSale: number }) {
  const [selling, setSelling] = useState(initial.selling);
  const [way, setWay] = useState<"percent" | "exact">(initial.fixed ? "exact" : "percent");
  const [percent, setPercent] = useState(String(initial.percent || ""));
  const [exact, setExact] = useState(initial.fixed ? String(initial.fixed / 100) : "");
  const total = prices.reduce((s, p) => s + p.price, 0), regular = prices.reduce((s, p) => s + p.regular, 0);
  const exactPaise = Math.round((Number(exact) || 0) * 100), off = Math.min(90, Number(percent) || 0);
  const price = way === "exact" ? bundlePrice(total, 0, exactPaise || null) : bundlePrice(total, off);
  return <fieldset className="grid min-w-0 gap-4 rounded-2 border border-line p-4">
    <label className="flex items-start gap-3 text-sm"><input type="checkbox" name="sell_bundle" checked={selling} onChange={(e) => setSelling(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[color:var(--color-brand)]" />
      <span><span className="font-medium">Sell as a bundle</span><span className="block text-ink-soft">Customers can buy all its books as one item at one price. They download each book separately.</span></span></label>
    {selling && <>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm">Price<select className="field-input mt-1" value={way} onChange={(e) => setWay(e.target.value === "exact" ? "exact" : "percent")}>
          <option value="percent">Percent off the books added up</option><option value="exact">An exact price</option></select></label>
        {way === "percent"
          ? <label className="text-sm">Percent off<input name="discount_percent" inputMode="numeric" maxLength={2} placeholder="0" value={percent} onChange={(e) => setPercent(e.target.value.replace(/\D/g, ""))} className="field-input mt-1" /></label>
          : <label className="text-sm">Exact price, ₹<input name="fixed_price" inputMode="decimal" required placeholder="999" value={exact} onChange={(e) => setExact(e.target.value.replace(/[^0-9.]/g, ""))} className="field-input mt-1" /></label>}
      </div>
      {onSale < 2 ? <p className="text-sm text-danger" role="status">Choose at least two books that are On sale. Until then the bundle is not shown in the store.</p>
        : <dl className="grid max-w-md gap-1 text-sm tabular-nums">
          <div className="flex justify-between gap-4"><dt className="text-ink-soft">{onSale} books added up</dt><dd>{rupees(regular)}</dd></div>
          <div className="flex justify-between gap-4 font-semibold"><dt>Customers pay</dt><dd>{rupees(price)}</dd></div>
          {regular > price && <div className="flex justify-between gap-4 text-ink-soft"><dt>They save</dt><dd>{rupees(regular - price)}</dd></div>}</dl>}
      {way === "exact" && exactPaise >= total && total > 0 && exact && <p className="text-sm text-danger" role="alert">The books cost {rupees(total)} today, so this price is not a saving. Customers pay {rupees(total)} until you enter less.</p>}
      <p className="text-xs text-ink-soft">Only books that are On sale are included and counted. With a percent, the price follows the books when you add, remove or reprice one.</p>
    </>}
  </fieldset>;
}
