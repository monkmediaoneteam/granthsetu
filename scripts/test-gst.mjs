import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { load } from './test-commerce.mjs';
const { calculateGst, gstTaxRows, isGstin, parseGstConfig, productGstRate, GST_OFF } = load('src/lib/gst.ts');
const on = (ratePercent, mode = 'intra') => ({ enabled: true, ratePercent, mode, gstin: '' });

// Off unless switched on, whatever else is saved.
for (const raw of [null, undefined, 'x', {}, { ratePercent: 18 }, { enabled: 'true', ratePercent: 18 }]) assert.equal(parseGstConfig(raw).enabled, false);
assert.equal(calculateGst([{ price: 100000, rate: 18 }], { ...GST_OFF, ratePercent: 18 }).tax, 0, 'a book rate charges nothing while GST is off');

const g = calculateGst([{ price: 100000, rate: null }], on(18));
assert.deepEqual([g.tax, g.cgst, g.sgst, g.igst, g.gst_rate], [18000, 9000, 9000, 0, 18]);
assert.deepEqual(gstTaxRows(g), [{ label: 'CGST (9%)', amount: 9000 }, { label: 'SGST (9%)', amount: 9000 }]);
const inter = calculateGst([{ price: 100000, rate: null }], on(5, 'inter'));
assert.deepEqual([inter.cgst, inter.sgst, inter.igst], [0, 0, 5000]);
assert.deepEqual(gstTaxRows(inter), [{ label: 'IGST (5%)', amount: 5000 }]);
const odd = calculateGst([{ price: 1050, rate: 10 }], on(0));
assert.equal(odd.cgst + odd.sgst, odd.tax, 'an odd paisa is not lost');
const mixed = calculateGst([{ price: 10000, rate: 5 }, { price: 20000, rate: null }, { price: 5000, rate: 0 }], on(18));
assert.deepEqual([mixed.tax, mixed.gst_rate, mixed.rates.length], [500 + 3600, 0, 3]);
assert.deepEqual(gstTaxRows({ tax: 100 }), [{ label: 'Tax', amount: 100 }], 'orders from before the split');
assert.deepEqual(gstTaxRows({ tax: 0, gst_mode: 'intra' }), []);
assert.equal(productGstRate({ _gst_rate: '0' }), 0, 'an own rate of 0 is not "use the store rate"');
assert.equal(productGstRate({ _gst_rate: '' }), null); assert.equal(productGstRate({ _gst_rate: 'x' }), null);
assert.ok(isGstin('24ABCDE1234F1Z5')); assert.ok(!isGstin('24ABCDE1234F1X5'));

// Reading the setting: a missing table is off; any other failure stops the sale rather than dropping the tax.
const settings = (sql) => load('src/lib/site-settings.ts', { './db': { sql }, react: { cache: (f) => f } });
assert.equal((await settings(() => Promise.reject(Object.assign(new Error('x'), { code: '42P01' }))).getGstConfig()).enabled, false);
await assert.rejects(settings(() => Promise.reject(new Error('timeout'))).getGstConfig());

// Switching on adds the order columns once; running it again is harmless.
const db = new PGlite();
await db.exec(readFileSync(new URL('../schema.sql', import.meta.url), 'utf8'));
const sql = async (parts, ...v) => (await db.query(parts.reduce((s, p, i) => s + (i ? `$${i}` : '') + p, ''), v)).rows;
const { setupOrderGst } = load('src/lib/gst-setup.ts', { './db': { sql } });
const migration = readFileSync(new URL('../migrations/013-order-gst.sql', import.meta.url), 'utf8');
await setupOrderGst(migration); await setupOrderGst(migration);
await db.query(`insert into orders(id,email,subtotal,total,gst_rate,gst_mode,cgst,sgst,igst,gstin) values('o','a@b.c',1,1,18,'intra',1,1,0,'G')`);
await db.close();
console.log('GST checks passed: off by default, rates per book, CGST/SGST/IGST, settings and order columns.');
