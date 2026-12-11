// BIDAYAH store server: serves the site and keeps every order in SQLite.
import { Database } from "bun:sqlite";
import { mkdirSync, existsSync } from "node:fs";
import { join, normalize } from "node:path";
import { timingSafeEqual, randomBytes, randomInt } from "node:crypto";

const PUB = join(import.meta.dir, "public");
const DATA = Bun.env.DATA_DIR || join(import.meta.dir, "data");
if (!existsSync(DATA)) mkdirSync(DATA, { recursive: true });
const PASS = Bun.env.OWNER_PASSWORD || "";
const WA = () => (Bun.env.WA_NUMBER || "").replace(/\D/g, "");

const db = new Database(join(DATA, "bidayah.db"), { create: true });
db.run("PRAGMA journal_mode=WAL");
db.run("CREATE TABLE IF NOT EXISTS orders(id TEXT PRIMARY KEY, at INTEGER NOT NULL, data TEXT NOT NULL)");
const qGet = db.query("SELECT data FROM orders WHERE id=?");
const qAll = db.query("SELECT data FROM orders ORDER BY at DESC LIMIT 2000");
const qPut = db.query("INSERT OR REPLACE INTO orders(id,at,data) VALUES(?,?,?)");
const qDel = db.query("DELETE FROM orders WHERE id=?");
type Item = { k: string; name: string; s: string; q: number; price: number };
type Order = { id: string; key: string; code: string; at: number; status: "new"|"ok"|"paid"|"shipped"; items: Item[]; sub: number; del: number; tot: number;
  name: string; phone: string; addr: string; city: string; pin: string; utr: string; ship: string; tries: number; okAt?: number; paidAt?: number; shipAt?: number; seen?: boolean };
const get = (id: string): Order | null => { const r = qGet.get(id) as any; return r ? JSON.parse(r.data) : null; };
const put = (o: Order) => qPut.run(o.id, o.at, JSON.stringify(o));

// product list comes from store.html, so prices are never trusted from the browser
function catalog() {
  const src = Bun.file(join(PUB, "store.html"));
  return src.text().then(t => { const m: Record<string, { name: string; price: number; sizes: string[] }> = {};
    for (const x of t.matchAll(/\{k:'(\w+)',name:'([^']+)'.*?price:'₹([\d,]+)'.*?sizes:\[([^\]]*)\]/g))
      m[x[1]] = { name: x[2], price: +x[3].replace(/,/g, ""), sizes: x[4].split(",").map(s => s.replace(/'/g, "").trim()) };
    return m; });
}
let CAT = await catalog();

const json = (d: unknown, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store" } });
const bad = (m: string, s = 400) => json({ error: m }, s);
const str = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n);
const ID_RE = /^BDY-[A-Z0-9]{6}$/;
const newId = () => { const a = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; let s = ""; for (let i = 0; i < 6; i++) s += a[randomInt(a.length)]; return "BDY-" + s; };
const safeEq = (a: string, b: string) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y); };

// simple per-IP limits
const hits = new Map<string, number[]>();
function limited(ip: string, kind: string, max: number, ms: number) { const k = kind + ip, now = Date.now(); const a = (hits.get(k) || []).filter(t => now - t < ms); a.push(now); hits.set(k, a); return a.length > max; }
setInterval(() => { const now = Date.now(); for (const [k, a] of hits) if (a.every(t => now - t > 36e5)) hits.delete(k); }, 6e5);

const pub = (o: Order) => ({ id: o.id, at: o.at, status: o.status, items: o.items, sub: o.sub, del: o.del, tot: o.tot, utr: o.utr, ship: o.ship, name: o.name });
const owner = (req: Request) => { const h = req.headers.get("authorization") || ""; return !!PASS && h.startsWith("Bearer ") && safeEq(h.slice(7), PASS); };

async function api(req: Request, url: URL, ip: string): Promise<Response> {
  const p = url.pathname, m = req.method;
  if (p === "/api/config") return json({ wa: WA() });
  if (p === "/api/health") return json({ ok: true });

  if (p === "/api/order" && m === "POST") {
    if (limited(ip, "o", 15, 36e5)) return bad("Too many orders from this connection. Please try again later.", 429);
    let b: any; try { b = await req.json(); } catch { return bad("Bad request"); }
    if (!Object.keys(CAT).length) CAT = await catalog();
    const items: Item[] = [];
    for (const i of (Array.isArray(b.items) ? b.items : []).slice(0, 30)) {
      const c = CAT[i?.k]; const q = Math.floor(+i?.q); const s = str(i?.s, 6);
      if (!c || !(q >= 1 && q <= 9) || !c.sizes.includes(s)) return bad("One of the pieces in your bag is no longer available. Please refresh the page.");
      items.push({ k: i.k, name: c.name, s, q, price: c.price });
    }
    if (!items.length) return bad("Your bag is empty.");
    const o: Order = { id: "", key: randomBytes(12).toString("hex"), code: String(randomInt(1000, 10000)), at: Date.now(), status: "new", items,
      sub: 0, del: 0, tot: 0, name: str(b.name, 80), phone: str(b.phone, 24), addr: str(b.addr, 300), city: str(b.city, 60), pin: str(b.pin, 10), utr: "", ship: "", tries: 0 };
    if (!o.name || o.phone.replace(/\D/g, "").length < 8 || !o.addr || !o.city || !o.pin) return bad("Please fill in your name, WhatsApp number, address, city and PIN code.");
    o.sub = items.reduce((a, i) => a + i.price * i.q, 0); o.del = o.sub >= 4999 ? 0 : 99; o.tot = o.sub + o.del;
    do o.id = newId(); while (get(o.id));
    put(o);
    return json({ ...pub(o), key: o.key });
  }
  let mm = p.match(/^\/api\/order\/(BDY-[A-Z0-9]{6})(\/utr)?$/);
  if (mm) {
    const o = get(mm[1]); const key = url.searchParams.get("key") || "";
    if (m === "GET") { if (!o || !safeEq(key, o.key)) return bad("Order not found", 404); return json(pub(o)); }
    if (mm[2] && m === "POST") {
      let b: any; try { b = await req.json(); } catch { return bad("Bad request"); }
      if (!o || !safeEq(str(b.key, 64), o.key)) return bad("Order not found", 404);
      if (o.status === "paid" || o.status === "shipped") return json(pub(o));
      if (o.tries >= 8) return bad("Too many wrong codes. Please message BIDAYAH on WhatsApp.", 429);
      const utr = str(b.utr, 30).toUpperCase().replace(/\s/g, "");
      if (!/^[A-Z0-9]{6,22}$/.test(utr)) return bad("Enter the UTR / transaction number from your payment app (6 to 22 letters or numbers).");
      if (o.status === "new") return bad("We haven't confirmed your payment yet. Please wait for our WhatsApp message with your code.");
      if (str(b.code, 6) !== o.code) { o.tries++; put(o); return bad("That code does not match. Use the 4-digit code BIDAYAH sent you on WhatsApp."); }
      o.utr = utr; o.status = "paid"; o.paidAt = Date.now(); put(o);
      return json(pub(o));
    }
  }

  // owner
  if (p.startsWith("/api/admin/")) {
    if (limited(ip, "a", 300, 6e5)) return bad("Too many requests", 429);
    if (!owner(req)) { if (limited(ip, "f", 10, 9e5)) return bad("Too many wrong passwords. Wait 15 minutes.", 429); return bad("Wrong password", 401); }
    if (p === "/api/admin/orders" && m === "GET") return json({ orders: (qAll.all() as any[]).map(r => JSON.parse(r.data)), wa: WA(), now: Date.now() });
    mm = p.match(/^\/api\/admin\/order\/(BDY-[A-Z0-9]{6})$/);
    if (mm) {
      const o = get(mm[1]); if (!o) return bad("Order not found", 404);
      if (m === "DELETE") { qDel.run(o.id); return json({ ok: true }); }
      if (m === "PATCH") {
        let b: any; try { b = await req.json(); } catch { return bad("Bad request"); }
        if (b.seen === true) o.seen = true;
        if (b.status === "ok" && o.status === "new") { o.status = "ok"; o.okAt = Date.now(); }
        if (typeof b.utr === "string") { o.utr = str(b.utr, 30).toUpperCase(); if (o.utr && (o.status === "new" || o.status === "ok")) { o.status = "paid"; o.paidAt = Date.now(); } }
        if (typeof b.ship === "string") { o.ship = str(b.ship, 60); if (o.ship && b.shipped) { o.status = "shipped"; o.shipAt = Date.now(); } }
        put(o); return json(o);
      }
    }
  }
  return bad("Not found", 404);
}

const TYPES: Record<string, string> = { html: "text/html; charset=utf-8", js: "text/javascript", css: "text/css", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", mp4: "video/mp4", svg: "image/svg+xml", json: "application/json", ico: "image/x-icon", txt: "text/plain" };
async function file(req: Request, url: URL) {
  let p = decodeURIComponent(url.pathname);
  if (p === "/") p = "/index.html"; if (p === "/owner" || p === "/owner/") p = "/owner.html"; if (p === "/store") p = "/store.html";
  const fp = normalize(join(PUB, p)); if (!fp.startsWith(PUB)) return new Response("Not found", { status: 404 });
  const f = Bun.file(fp); if (!(await f.exists())) return new Response("Not found", { status: 404 });
  const ext = fp.split(".").pop()!.toLowerCase(); const type = TYPES[ext] || "application/octet-stream";
  const h: Record<string, string> = { "content-type": type, "accept-ranges": "bytes", "x-content-type-options": "nosniff", "referrer-policy": "same-origin",
    "cache-control": ext === "html" ? "no-cache" : "public, max-age=604800" };
  if (p === "/owner.html") { h["x-frame-options"] = "DENY"; h["x-robots-tag"] = "noindex"; }
  const r = req.headers.get("range"); const size = f.size;
  if (r) { const m = r.match(/bytes=(\d*)-(\d*)/); if (m) { let s = m[1] ? +m[1] : size - +m[2]; let e = m[1] && m[2] ? +m[2] : size - 1; if (!m[1]) e = size - 1;
    if (s >= size || s < 0) return new Response(null, { status: 416, headers: { "content-range": `bytes */${size}` } }); e = Math.min(e, size - 1);
    return new Response(f.slice(s, e + 1), { status: 206, headers: { ...h, "content-range": `bytes ${s}-${e}/${size}`, "content-length": String(e - s + 1) } }); } }
  return new Response(f, { headers: h });
}

const server = Bun.serve({
  port: +(Bun.env.PORT || 3000),
  async fetch(req, srv) {
    const url = new URL(req.url);
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || srv.requestIP(req)?.address || "?";
    try { return url.pathname.startsWith("/api/") ? await api(req, url, ip) : await file(req, url); }
    catch (e) { console.error(e); return bad("Server error, please try again", 500); }
  },
});
console.log("BIDAYAH on :" + server.port, "products:", Object.keys(CAT).length, "owner password set:", !!PASS);
