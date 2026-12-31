// Bundles end to end on an in-memory Postgres: the collection form, the catalogue, the bag, checkout with GST, and what is delivered.
import assert from 'node:assert/strict';
import { PGlite } from '@electric-sql/pglite';
import { readFileSync, readdirSync } from 'node:fs';
import { load } from './test-commerce.mjs';
const b = load('src/lib/bundles.ts');

assert.equal(b.bundlePrice(100000, 10), 90000); assert.equal(b.bundlePrice(100000, 0), 100000);
assert.equal(b.bundlePrice(100000, 10, 75050), 75050, 'an exact price wins'); assert.equal(b.bundlePrice(100000, 10, 200000), 90000, 'unless it is no saving');
for (const [amount, weights] of [[100, [1, 1, 1]], [99999, [19900, 29900, 100]], [7, [5, 5]], [0, [3, 4]]]) {
  const s = b.splitAmount(amount, weights); assert.equal(s.reduce((x, y) => x + y, 0), amount); assert.ok(s.every((x) => x >= 0)); }

const pg = new PGlite();
await pg.exec(readFileSync(new URL('../schema.sql', import.meta.url), 'utf8'));
for (const n of readdirSync(new URL('../migrations/', import.meta.url)).filter((n) => n.endsWith('.sql')).sort()) await pg.exec(readFileSync(new URL(`../migrations/${n}`, import.meta.url), 'utf8'));
const run = async (text, v = []) => (await pg.query(text, v)).rows;
const sql = async (parts, ...v) => run(parts.reduce((s, p, i) => s + (i ? `$${i}` : '') + p, ''), v);
process.env.PGLITE_DATABASE_DIR = 'test-only'; process.env.NODE_ENV = 'test';
const db = load('src/lib/db.ts', { '@neondatabase/serverless': { neon: () => { throw new Error('no network'); } }, './env': { requireEnv: () => 'x' },
  './local-db': { localDatabase: () => ({ query: async (t, p) => ({ rows: await run(t, p) }) }) } });
const content = load('src/lib/content.ts', { './db': db });
const sha = 'a'.repeat(64);
for (const [slug, price, gst] of [['a', 10000, null], ['b', 20000, '5'], ['c', 30001, null]])
  await run(`insert into books(slug,title,price_inr,active,file_url,file_format,file_sha256,release_approved,scan_status,facts) values($1,$2,$3,true,$4,'PDF',$5,true,'clean',$6::jsonb)`,
    [slug, slug.toUpperCase(), price, `private:${slug}.pdf`, sha, JSON.stringify(gst ? { _gst_rate: gst } : {})]);
const form = (extra) => ({ title: 'Reading set', slug: 'set', status: 'published', body: 'Three books.', book_slugs: ['a', 'b', 'c'], ...extra });
const version = async () => (await run(`select updated_at::text u from content_collections where slug='set'`))[0].u;

// A plain collection is not for sale.
await content.saveContent('collections', '', null, form({}));
assert.equal(await db.getBook('set'), null);
await assert.rejects(content.saveContent('collections', 'set', await version(), form({ sell_bundle: 'on', discount_percent: '91' })), /0 to 90/);
await assert.rejects(content.saveContent('collections', 'set', await version(), form({ sell_bundle: 'on', fixed_price: 'abc' })), /amount in rupees/);
await assert.rejects(content.saveContent('collections', '', null, form({ slug: 'a', sell_bundle: 'on' })), /already uses this web address/);
await content.saveContent('collections', 'set', await version(), form({ sell_bundle: 'on', discount_percent: '10' }));
const set = await db.getBook('set');
assert.deepEqual([set.title, set.active, set.price_inr, set.sale_price_inr, set.parts.length], ['Reading set', true, 60001, 54000, 3]);
assert.ok((await db.getBooks()).some((x) => x.slug === 'set'), 'it is in the catalogue');
await assert.rejects(content.saveContent('collections', '', null, form({ slug: 'other', book_slugs: ['a', 'set'] })), /cannot contain a bundle/);
await content.saveContent('collections', 'set', await version(), form({ sell_bundle: 'on', fixed_price: '₹ 500.50' }));
assert.equal((await db.getBook('set')).sale_price_inr, 50050, 'exact price, with paise');
const pub = load('src/components/book-data.ts').publicBook(await db.getBook('set'));
assert.deepEqual([pub.bundle, pub.gstRates, pub.saleable, 'parts' in pub, 'file_url' in pub], [3, [null, '5' && 5, null], true, false, false]);
assert.equal((await content.getPublicContent()).collections[0].bundle, true);

// Checkout, with GST off and then on.
let gst = { enabled: false, ratePercent: 18, mode: 'intra', gstin: '24ABCDE1234F1Z5' }, n = 0;
Object.assign(process.env, { NEXT_PUBLIC_SITE_URL: 'https://example.com' });
const sentToRazorpay = [];
const checkout = load('src/app/api/checkout/route.ts', { '@/lib/db': db, './db': db, '@/lib/site-settings': { getGstConfig: async () => gst },
  '@/lib/reader-auth': { checkOrigin: () => true, getReader: async () => null, canAccessOrder: async () => true, grantGuestOrder: async () => {} },
  '@/lib/fulfil': { fulfilOrder: async () => true },
  '@/lib/razorpay': { checkoutConfiguration: () => ({ dev: false, site: 'https://example.com' }), PaymentLinkCreationRejected: class extends Error {},
    createMagicOrder: async (o) => { sentToRazorpay.push(o); return { id: `order_${++n}` }; } } });
const buy = async (slugs, extra = {}) => { const r = await checkout.POST(new Request('https://example.com/api/checkout', { method: 'POST', body: JSON.stringify({ slugs, name: 'Asha Rao', email: `r${n}x@example.com`, phone: '9876543210', idempotencyKey: `key-key-key-key-${Math.random().toString(36).slice(2)}`, ...extra }) })); return { status: r.status, body: await r.json() }; };
const order = async (id) => (await run(`select * from orders where id=$1`, [id]))[0];
const off = await buy(['set'], { expectedTotal: 50050 });
assert.equal(off.status, 200, JSON.stringify(off.body));
let o = await order(off.body.orderId);
assert.deepEqual([o.total, o.tax, o.gst_mode, o.items.length], [50050, 0, null, 3], 'GST off: the bundle price is what is charged');
assert.equal(o.items.reduce((s, i) => s + i.price, 0), 50050, 'the books share the bundle price exactly');
assert.ok(o.items.every((i) => i.file_url && i.file_sha256 === sha && i.bundle.slug === 'set' && !('gst_rate' in i)), 'each book keeps its own file');
assert.deepEqual(sentToRazorpay[0].items, [{ slug: 'set', title: 'Reading set', price: 50050 }], 'Razorpay shows one line');
gst = { ...gst, enabled: true };
const stale = await buy(['set'], { expectedTotal: 50050 });
assert.equal(stale.status, 409, 'the old total is refused once GST is on'); 
const total = stale.body.pricing.total;
o = await order((await buy(['set'], { expectedTotal: total })).body.orderId);
const fivePercent = o.items.find((i) => i.slug === 'b').price;
assert.equal(o.tax, Math.round((50050 - fivePercent) * .18) + Math.round(fivePercent * .05), 'each book at its own rate');
assert.deepEqual([o.total, o.subtotal, o.cgst + o.sgst, o.gst_mode, o.gstin], [50050 + o.tax, 50050, o.tax, 'intra', gst.gstin]);
assert.equal((await buy(['set', 'a'])).status, 409, 'a book cannot be paid for twice');

// A Razorpay coupon later prices the bundle as the bundle.
const promo = load('src/lib/razorpay-promotions.ts', { './db': db });
await run(`insert into offers(id,name,kind,scope,targets,value,code,status) values('o1','Ten','percent','all','[]',10,'TEN','active')`);
assert.equal((await promo.applyFor({ orderId: o.id, email: '', code: 'TEN' })).promotion.value, 5005);

// Books come and go; below two on sale it is not sold. Turning it off or deleting the collection stops it too.
await run(`update books set active=false where slug='c'`);
assert.equal((await db.getBook('set')).parts.length, 2);
await run(`update books set active=false where slug='b'`);
assert.equal((await db.getBook('set')).active, false);
assert.equal((await buy(['set'])).status, 409);
await run(`update books set active=true`);
await content.saveContent('collections', 'set', await version(), form({}));
assert.equal((await db.getBook('set')).active, false, 'switched off');
await content.saveContent('collections', 'set', await version(), form({ sell_bundle: 'on' }));
await run(`insert into orders(id,email,subtotal,total) values('keep','a@b.c',1,1)`);
await content.deleteContent('collections', 'set', await version());
assert.ok(!(await db.getBooks()).some((x) => x.slug === 'set'), 'gone with its collection');

// The bag never holds a book twice.
const { addToBag } = load('src/lib/bag.ts');
const sets = [{ slug: 's1', title: 'One', books: ['a', 'b'] }, { slug: 's2', title: 'Two', books: ['b', 'c'] }];
assert.deepEqual(addToBag(['a', 'z'], 's1', sets).slugs, ['z', 's1'], 'a bundle replaces its books');
assert.equal(addToBag(['s1'], 'a', sets).added, false); assert.equal(addToBag(['s1'], 's2', sets).added, false);
assert.deepEqual(addToBag(['s1'], 'c', sets).slugs, ['s1', 'c']);
await pg.close();
console.log('Bundle checks passed.');
