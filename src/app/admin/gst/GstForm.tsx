"use client";

import { useState } from "react";
import ActionForm from "@/components/ActionForm";
import { calculateGst, gstTaxRows, type GstConfig, type GstMode } from "@/lib/gst";
import { rupees } from "@/lib/money";

const RATES = ["0", "5", "12", "18"];

export default function GstForm({ initial }: { initial: GstConfig }) {
  const [enabled, setEnabled] = useState(initial.enabled);
  const [rate, setRate] = useState(String(initial.ratePercent));
  const [mode, setMode] = useState<GstMode>(initial.mode);
  const [price, setPrice] = useState("500");
  const paise = Math.max(0, Math.round((Number(price) || 0) * 100));
  const percent = Math.min(100, Math.max(0, Number(rate) || 0));
  const gst = calculateGst([{ price: paise, rate: null }], { enabled, ratePercent: percent, mode, gstin: "" });
  return <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
    <section className="am-card"><div className="am-card-head"><h2 className="am-card-title">GST at checkout</h2><span className={`am-pill ${initial.enabled ? "good" : ""}`}>{initial.enabled ? "On" : "Off"}</span></div>
      <div className="am-card-body"><ActionForm action="/api/admin/gst">
        <label className="flex items-start gap-3 rounded-2 border border-line p-3 text-sm"><input type="checkbox" name="enabled" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[color:var(--color-brand)]" />
          <span><span className="font-medium">Charge GST</span><span className="block text-ink-soft">GST is added on top of your listed prices. While this is off, customers pay exactly the listed price.</span></span></label>
        <div><label className="text-sm" htmlFor="gst-rate">Store GST rate, %</label>
          <div className="mt-1 flex flex-wrap items-center gap-2"><input id="gst-rate" name="rate" inputMode="decimal" required value={rate} onChange={(e) => setRate(e.target.value.replace(/[^0-9.]/g, ""))} className="field-input !w-28" />
            {RATES.map((r) => <button key={r} type="button" className="btn btn-ghost !min-h-10 !px-4" aria-pressed={rate === r} onClick={() => setRate(r)}>{r}%</button>)}</div>
          <p className="mt-1 text-xs text-ink-soft">Used for every book without a rate of its own. A single book&apos;s rate is set on its edit page. Ask your accountant which rate applies to your books.</p></div>
        <label className="text-sm">Shown to customers as<select name="mode" className="field-input mt-1" value={mode} onChange={(e) => setMode(e.target.value === "inter" ? "inter" : "intra")}>
          <option value="intra">CGST + SGST (same state)</option><option value="inter">IGST (other states)</option></select>
          <span className="mt-1 block text-xs text-ink-soft">One choice for all orders: checkout does not ask for the customer&apos;s state.</span></label>
        <label className="text-sm">Your GSTIN<input name="gstin" maxLength={20} defaultValue={initial.gstin} required={enabled} placeholder="24ABCDE1234F1Z5" autoCapitalize="characters" className="field-input mt-1 uppercase" />
          <span className="mt-1 block text-xs text-ink-soft">Printed on orders and emails that charge GST.</span></label>
        <button className="btn btn-primary justify-self-start" type="submit">Save GST settings</button>
      </ActionForm></div></section>
    <section className="am-card"><div className="am-card-head"><h2 className="am-card-title">What a customer pays</h2></div>
      <div className="am-card-body grid gap-4"><label className="text-sm">Example price, ₹<input inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value.replace(/[^0-9.]/g, ""))} className="field-input mt-1" /></label>
        <dl className="grid gap-2 text-sm tabular-nums"><div className="flex justify-between gap-4"><dt className="text-ink-soft">Price</dt><dd>{rupees(paise)}</dd></div>
          {gstTaxRows(gst).map((r) => <div key={r.label} className="flex justify-between gap-4"><dt className="text-ink-soft">{r.label}</dt><dd>{rupees(r.amount)}</dd></div>)}
          <div className="flex justify-between gap-4 border-t border-line pt-2 text-base font-semibold"><dt>Total</dt><dd>{rupees(paise + gst.tax)}</dd></div></dl>
        <p className="text-xs text-ink-soft">Changes apply to new orders only. Past orders keep the GST they were charged.</p></div></section>
  </div>;
}
