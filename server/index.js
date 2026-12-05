// =====================================================================
//  PANGEA · Servidor del panel (solo para entrar, subir fotos y editar productos y tiendas)
//  No usa base de datos: los usuarios van en PANGEA_USUARIOS y todo lo que
//  cargan queda en Cloudinary (las fotos y un archivo pangea/catalogo.json).
//  La página pública lee ese archivo directo de Cloudinary: no depende de este servidor.
//  Los mensajes de error van en inglés: el equipo que usa el panel habla inglés.
//  Variables: CLOUDINARY_URL, PANGEA_USUARIOS, PANGEA_SECRETO, ORIGENES (opcional), PORT
// =====================================================================

import express from "express";
import { createHash, createHmac, randomUUID, scryptSync, timingSafeEqual } from "node:crypto";

const app = express();
app.use(express.json({ limit: "200kb" }));

/* ---------- configuración ---------- */
const nube = (() => {
  const m = (process.env.CLOUDINARY_URL || "").match(/^cloudinary:\/\/(\d+):([^@]+)@([\w-]+)$/);
  if (!m) { console.error("Falta CLOUDINARY_URL"); process.exit(1); }
  return { clave: m[1], secreto: m[2], nombre: m[3] };
})();
const SECRETO = process.env.PANGEA_SECRETO || (() => { console.error("Falta PANGEA_SECRETO"); process.exit(1); })();
/** [{ u: "sofia", n: "Sofía", h: "sal:hash", admin: true }] */
const USUARIOS = JSON.parse(process.env.PANGEA_USUARIOS || "[]");
const ORIGENES = (process.env.ORIGENES || "https://jeftoony-lgtm.github.io,http://localhost:4190").split(",");
const CARPETA = "pangea/";
const FOTO = "c_limit,h_2000,q_auto:good,w_2000"; // la grande: hasta 2000 px, calidad buena
const MINI = "c_limit,h_700,q_auto:good,w_700,f_webp"; // la de las tarjetas (sin recortar)

/* ---------- CORS: solo la página de PANGEA ---------- */
app.use((req, res, next) => {
  const o = req.headers.origin;
  if (o && ORIGENES.includes(o)) { res.set("Access-Control-Allow-Origin", o); res.set("Vary", "Origin"); res.set("Access-Control-Allow-Headers", "content-type, authorization"); res.set("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE"); }
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

const fallo = (status, error) => Object.assign(new Error(error), { status });
const sha1 = (s) => createHash("sha1").update(s).digest("hex");
const firmaCld = (p) => sha1(Object.keys(p).sort().map((k) => `${k}=${p[k]}`).join("&") + nube.secreto);
const igual = (a, b) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

/* ---------- entrar: clave con scrypt, sesión firmada por 30 días ---------- */
export const hashClave = (clave, sal = randomUUID().slice(0, 16)) => sal + ":" + scryptSync(clave, sal, 32).toString("hex");
const claveOk = (clave, h) => { const [sal, x] = String(h).split(":"); return Boolean(sal && x) && igual(hashClave(clave, sal).split(":")[1], x); };
const firmar = (o) => { const b = Buffer.from(JSON.stringify(o)).toString("base64url"); return b + "." + createHmac("sha256", SECRETO).update(b).digest("base64url"); };
const leerSesion = (t) => { const [b, f] = String(t || "").split("."); if (!b || !f || !igual(f, createHmac("sha256", SECRETO).update(b).digest("base64url"))) return null; const o = JSON.parse(Buffer.from(b, "base64url").toString()); return o.exp > Date.now() ? o : null; };
const intentos = new Map(); // freno a quien prueba claves (solo cuentan los fallidos)
app.post("/api/entrar", (req, res) => {
  const ip = req.headers["x-forwarded-for"]?.split(",")[0] || req.socket.remoteAddress;
  if ((intentos.get(ip) ?? 0) >= 10) throw fallo(429, "Too many attempts. Try again in a few minutes.");
  const u = USUARIOS.find((x) => x.u === String(req.body?.usuario ?? "").trim().toLowerCase());
  if (!u || !claveOk(String(req.body?.clave ?? ""), u.h)) {
    intentos.set(ip, (intentos.get(ip) ?? 0) + 1); setTimeout(() => intentos.set(ip, Math.max(0, (intentos.get(ip) ?? 1) - 1)), 10 * 60e3);
    throw fallo(401, "Wrong username or password.");
  }
  res.json({ token: firmar({ u: u.u, exp: Date.now() + 30 * 864e5 }), yo: { u: u.u, n: u.n, admin: Boolean(u.admin) } });
});
const quien = (req) => { const s = leerSesion((req.headers.authorization || "").replace(/^Bearer /, "")); const u = s && USUARIOS.find((x) => x.u === s.u); if (!u) throw fallo(401, "Please sign in again."); return u; };

/* ---------- el catálogo: un JSON en Cloudinary ----------
   { fotos: { idProducto: [foto] }, nuevos: [producto], cambios: { idEjemplo: producto }, ocultos: [idEjemplo],
     tiendas: { nombre: foto }, infoTiendas: { nombre: { kind, area, since, d } } }  · foto = { id, v, ancho, alto, por, ts } */
const VACIO = () => ({ fotos: {}, nuevos: [], cambios: {}, ocultos: [], tiendas: {}, infoTiendas: {}, resenas: [] });
let catalogo = null, fila = Promise.resolve();
async function cargar() {
  if (catalogo) return catalogo;
  const r = await fetch(`https://res.cloudinary.com/${nube.nombre}/raw/upload/${CARPETA}catalogo.json?t=${Date.now()}`);
  catalogo = { ...VACIO(), ...(r.ok ? await r.json() : {}) };
  return catalogo;
}
async function guardar(c) {
  const p = { invalidate: "true", overwrite: "true", public_id: CARPETA + "catalogo.json", timestamp: Math.floor(Date.now() / 1000) };
  const f = new FormData(); for (const k in p) f.append(k, p[k]); f.append("api_key", nube.clave); f.append("signature", firmaCld(p));
  f.append("file", new Blob([JSON.stringify(c)], { type: "application/json" }), "catalogo.json");
  const r = await fetch(`https://api.cloudinary.com/v1_1/${nube.nombre}/raw/upload`, { method: "POST", body: f }).then((x) => x.json()).catch(() => ({}));
  if (!r.version) throw fallo(502, "Could not save. Please try again.");
  catalogo = c;
}
/** De a uno: dos cambios a la vez no se pisan */
const paso = async (fn) => { const c = structuredClone(await cargar()); const r = await fn(c); await guardar(c); return r; };
const cambiar = (fn) => (fila = fila.then(() => paso(fn), () => paso(fn)));

app.get("/api/catalogo", async (req, res) => { quien(req); res.json(await cargar()); });

/* ---------- fotos: el celular sube directo a Cloudinary con un permiso firmado ---------- */
app.post("/api/permiso", (req, res) => {
  quien(req);
  const datos = { allowed_formats: "jpg,jpeg,png,webp,heic", eager: MINI, folder: CARPETA + "fotos", format: "webp", timestamp: Math.floor(Date.now() / 1000), transformation: FOTO };
  res.json({ url: `https://api.cloudinary.com/v1_1/${nube.nombre}/image/upload`, datos: { ...datos, api_key: nube.clave, signature: firmaCld(datos) } });
});
/** La respuesta de Cloudinary, comprobada con su firma */
function laFoto(b, u) {
  const id = String(b?.public_id ?? ""), v = String(b?.version ?? ""), f = String(b?.signature ?? "");
  if (!id.startsWith(CARPETA + "fotos/") || !/^[\w./-]+$/.test(id) || !/^\d{1,12}$/.test(v) || !igual(f.padEnd(40), sha1(`public_id=${id}&version=${v}${nube.secreto}`).padEnd(40))) throw fallo(400, "That photo could not be verified. Please upload it again.");
  const n = (x) => (Number.isInteger(x) && x > 0 && x < 20000 ? x : null);
  return { id, v: Number(v), ancho: n(b.width), alto: n(b.height), por: u.u, ts: Date.now() };
}
async function borrarRemota(id) {
  const p = { invalidate: "true", public_id: id, timestamp: Math.floor(Date.now() / 1000) };
  await fetch(`https://api.cloudinary.com/v1_1/${nube.nombre}/image/destroy`, { method: "POST", body: new URLSearchParams({ ...p, api_key: nube.clave, signature: firmaCld(p) }) }).catch(() => {});
}
const idOk = (x) => /^[\w-]{1,40}$/.test(String(x ?? ""));
const MAX_FOTOS = 8;

app.post("/api/productos/:id/fotos", async (req, res) => {
  const u = quien(req); if (!idOk(req.params.id)) throw fallo(400, "Invalid product.");
  const foto = laFoto(req.body, u);
  res.status(201).json(await cambiar((c) => { const l = (c.fotos[req.params.id] ??= []); if (l.some((x) => x.id === foto.id)) return l; if (l.length >= MAX_FOTOS) throw fallo(409, `Each product can have up to ${MAX_FOTOS} photos.`); l.push(foto); return l; }));
});
// ordenar (la primera es la principal) o sacar fotos
app.put("/api/productos/:id/fotos", async (req, res) => {
  quien(req); if (!idOk(req.params.id)) throw fallo(400, "Invalid product.");
  const orden = Array.isArray(req.body?.orden) ? req.body.orden.map(String) : null; if (!orden) throw fallo(400, "Missing order.");
  let sacadas = [];
  const l = await cambiar((c) => { const antes = c.fotos[req.params.id] ?? []; const nueva = orden.map((id) => antes.find((x) => x.id === id)).filter(Boolean); sacadas = antes.filter((x) => !nueva.includes(x)); if (nueva.length) c.fotos[req.params.id] = nueva; else delete c.fotos[req.params.id]; return nueva; });
  await Promise.all(sacadas.map((x) => borrarRemota(x.id)));
  res.json(l);
});

/* ---------- productos: nuevos y los de ejemplo (w1, r3, c8…) ---------- */
const MODOS = { b2b: ["food", "snacks", "supplies", "home", "fashion", "beauty", "accessories"], b2c: ["food", "snacks", "supplies", "home", "fashion", "beauty", "accessories"], c2c: ["electronics", "furniture", "fashion", "books", "hobbies", "baby", "services"] };
const DE_EJEMPLO = { w: "b2b", r: "b2c", c: "c2c" }; // los de ejemplo: w = Wholesale, r = Retail, c = Community
const ejemplo = (id) => { const m = /^([wrc])\d{1,3}$/.exec(id); return m ? DE_EJEMPLO[m[1]] : null; };
const txt = (v, max, nombre, opcional) => { const s = typeof v === "string" ? v.replace(/\s+/g, " ").trim() : ""; if ((!s && !opcional) || s.length > max) throw fallo(400, `Check ${nombre}.`); return s; };
const num = (v, min, max, nombre) => { const n = Number(v); if (v === "" || v === null || !Number.isFinite(n) || n < min || n > max) throw fallo(400, `Check ${nombre}.`); return Math.round(n); };
const dos = (b, k, max, nombre, opcional) => ({ en: txt(b[k], max, nombre, opcional), ko: txt(b[k + "Ko"], max, nombre + " (Korean)", true) });
function elProducto(b) {
  const modo = b?.modo; if (!MODOS[modo]) throw fallo(400, "Choose Wholesale, Retail or Community.");
  const cat = b.cat; if (!MODOS[modo].includes(cat)) throw fallo(400, "Choose a category.");
  const p = { modo, cat, en: txt(b.en, 80, "the name"), ko: txt(b.ko, 80, "the Korean name", true), seller: txt(b.seller, 50, "the seller"), d: { en: txt(b.den, 500, "the description", true), ko: txt(b.dko, 500, "the Korean description", true) } };
  if (modo === "b2b") {
    p.unit = { en: txt(b.unit, 20, "the unit"), ko: txt(b.unitKo, 20, "the Korean unit", true) };
    const filas = (Array.isArray(b.tiers) ? b.tiers : []).filter((t) => t && (t[0] !== "" || t[1] !== "")).map((t, i) => [num(t[0], 1, 1000000, `the quantity in price row ${i + 1}`), num(t[1], 100, 100000000, `the price in price row ${i + 1}`)]);
    if (!filas.length || filas.length > 4) throw fallo(400, "Add 1 to 4 volume prices.");
    if (filas.some((t, i) => i && (t[0] <= filas[i - 1][0] || t[1] > filas[i - 1][1]))) throw fallo(400, "Volume prices: each row needs a bigger quantity and the same or a lower price.");
    p.tiers = filas; p.moq = filas[0][0]; p.price = filas[0][1];
    p.origin = txt(b.origin, 2, "the origin", true).toUpperCase(); p.lead = txt(b.lead, 10, "the delivery time", true) || "5–7"; p.free = Boolean(b.free); p.stock = num(b.stock === "" || b.stock === undefined ? 100 : b.stock, 0, 10000000, "the stock");
  }
  if (modo === "b2c") { p.price = num(b.price, 100, 100000000, "the price"); p.origin = txt(b.origin, 2, "the origin", true).toUpperCase(); p.free = Boolean(b.free); }
  if (modo === "c2c") {
    p.price = num(b.price, 0, 100000000, "the price"); p.type = cat === "services" ? "service" : "item"; p.cond = p.type === "item" ? (b.cond === "new" ? "new" : "used") : undefined;
    p.area = txt(b.area, 40, "the area"); p.gu = b.gu === "all" ? "all" : txt(b.gu ?? b.area, 40, "the area"); p.nego = Boolean(b.nego);
    p.status = ["available", "reserved", "sold"].includes(b.status) ? b.status : "available";
    p.deliv = (Array.isArray(b.deliv) ? b.deliv : []).filter((x) => (p.type === "service" ? ["online", "onsite"] : ["meet", "ship"]).includes(x));
    if (!p.deliv.length) throw fallo(400, p.type === "service" ? "Choose online and/or in person." : "Choose meet in person and/or shipping.");
    if (p.deliv.includes("ship")) p.shipFee = b.shipFee === "" || b.shipFee === undefined ? 0 : num(b.shipFee, 0, 100000, "the shipping cost");
    if (p.type === "service") { p.days = (Array.isArray(b.days) ? b.days : []).filter((x) => ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].includes(x)); if (!p.days.length) throw fallo(400, "Choose the available days."); p.per = b.per ? { en: txt(b.per, 20, "the price unit", true) } : undefined; }
  }
  if (["food", "snacks"].includes(cat) && modo !== "c2c") p.food = { ing: dos(b, "ing", 300, "the ingredients"), al: dos(b, "al", 200, "the allergens"), store: dos(b, "store", 200, "the storage"), shelf: dos(b, "shelf", 60, "the best-before") };
  return p;
}
app.post("/api/productos", async (req, res) => {
  const u = quien(req), p = elProducto(req.body);
  res.status(201).json(await cambiar((c) => { if (c.nuevos.length >= 200) throw fallo(409, "There are already 200 new products."); const n = { ...p, id: "n" + Date.now().toString(36), por: u.u, ts: Date.now() }; c.nuevos.push(n); return n; }));
});
// editar: uno nuevo, o uno de ejemplo (queda guardado aparte y se puede volver al original)
app.put("/api/productos/:id", async (req, res) => {
  const u = quien(req), id = req.params.id, p = elProducto(req.body);
  res.json(await cambiar((c) => {
    const i = c.nuevos.findIndex((x) => x.id === id);
    if (i >= 0) { c.nuevos[i] = { ...p, id, por: c.nuevos[i].por, ts: c.nuevos[i].ts, editado: u.u }; return c.nuevos[i]; }
    if (!ejemplo(id)) throw fallo(404, "That product does not exist.");
    if (ejemplo(id) !== p.modo) throw fallo(400, "A product can’t change between Wholesale, Retail and Community.");
    c.cambios[id] = { ...p, editado: u.u, ts: Date.now() }; return c.cambios[id];
  }));
});
// borrar: uno nuevo se borra del todo; uno de ejemplo se oculta (se puede recuperar)
app.delete("/api/productos/:id", async (req, res) => {
  quien(req); const id = req.params.id; let fotos = [];
  await cambiar((c) => {
    const i = c.nuevos.findIndex((x) => x.id === id);
    if (i >= 0) c.nuevos.splice(i, 1);
    else if (ejemplo(id)) { if (!c.ocultos.includes(id)) c.ocultos.push(id); }
    else throw fallo(404, "That product does not exist.");
    fotos = c.fotos[id] ?? []; delete c.fotos[id];
  });
  await Promise.all(fotos.map((x) => borrarRemota(x.id)));
  res.sendStatus(204);
});
// volver al original: deshace la edición o el borrado de uno de ejemplo
app.post("/api/productos/:id/original", async (req, res) => {
  quien(req); const id = req.params.id; if (!ejemplo(id)) throw fallo(404, "That product does not exist.");
  await cambiar((c) => { delete c.cambios[id]; c.ocultos = c.ocultos.filter((x) => x !== id); });
  res.sendStatus(204);
});

/* ---------- tiendas: foto y datos ---------- */
const nombreTienda = (req) => { const n = String(req.params.nombre ?? "").trim(); if (!n || n.length > 50) throw fallo(400, "Invalid store."); return n; };
app.put("/api/tiendas/:nombre", async (req, res) => {
  const u = quien(req), nombre = nombreTienda(req); let vieja = null;
  const foto = req.body?.public_id ? laFoto(req.body, u) : null;
  const r = await cambiar((c) => { vieja = c.tiendas[nombre] ?? null; if (foto) c.tiendas[nombre] = foto; else delete c.tiendas[nombre]; return c.tiendas[nombre] ?? null; });
  if (vieja && vieja.id !== foto?.id) await borrarRemota(vieja.id);
  res.json(r);
});
app.put("/api/tiendas/:nombre/datos", async (req, res) => {
  const u = quien(req), nombre = nombreTienda(req), b = req.body ?? {};
  const opc = (v, max, nombre) => (v === "" || v === undefined || v === null ? null : num(v, 0, max, nombre));
  const ship = { fee: opc(b.shipFee, 100000, "the shipping cost") ?? 3000, over: opc(b.shipOver, 10000000, "the free shipping amount"), days: txt(b.shipDays, 10, "the delivery time", true) || "1–2" };
  const info = { ship, kind: dos(b, "kind", 40, "the store type", true), area: txt(b.area, 60, "the location", true), since: b.since === "" || b.since === undefined ? null : num(b.since, 1900, 2100, "the year"), d: dos(b, "d", 500, "the description", true), editado: u.u };
  res.json(await cambiar((c) => { c.infoTiendas[nombre] = info; return info; }));
});

/* ---------- ofertas: Black Friday o Discount Week ---------- */
app.put("/api/promo", async (req, res) => {
  const u = quien(req), b = req.body ?? {};
  if (!b.tipo) return res.json(await cambiar((c) => { delete c.promo; return null; }));
  if (!["bf", "week"].includes(b.tipo)) throw fallo(400, "Choose a promotion.");
  const hasta = String(b.hasta ?? ""); if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(hasta) || Date.parse(hasta + ":00+09:00") <= Date.now()) throw fallo(400, "Choose an end date in the future.");
  const promo = { tipo: b.tipo, pct: num(b.pct, 5, 70, "the discount (5 to 70%)"), hasta, alcance: b.alcance === "all" ? "all" : "retail", por: u.u };
  res.json(await cambiar((c) => { c.promo = promo; return promo; }));
});

/* ---------- reseñas: cualquiera que visita la página puede dejar una (no hace falta cuenta del panel) ----------
   Se guarda solo un resumen de la llave para borrar: la llave entera la tiene quien la escribió. El equipo puede borrar cualquiera. */
const resenasIp = new Map();
const limpio = (v, max) => String(v ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
app.post("/api/resenas", async (req, res) => {
  const ip = req.headers["x-forwarded-for"]?.split(",")[0] || req.socket.remoteAddress, ya = resenasIp.get(ip) ?? 0;
  if (ya >= 10) throw fallo(429, "You have written many reviews. Please try again later.");
  const b = req.body ?? {}, stars = Math.round(Number(b.stars)), text = limpio(b.text, 500), store = limpio(b.store, 80), who = limpio(b.who, 40) || "PANGEA shopper", prod = b.prod ? limpio(b.prod, 40) : null;
  if (!(stars >= 1 && stars <= 5)) throw fallo(400, "Choose from 1 to 5 stars.");
  if (text.length < 10) throw fallo(400, "Write at least 10 characters.");
  if (!store) throw fallo(400, "Missing the store.");
  if (prod && !/^[\w-]+$/.test(prod)) throw fallo(400, "Unknown product.");
  const llave = randomUUID(), r = { id: "u" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), store, prod, who, stars, text, date: new Date().toISOString().slice(0, 10), verified: Boolean(b.verified), k: sha1(llave) };
  await cambiar((c) => { c.resenas = c.resenas || []; c.resenas.push(r); if (c.resenas.length > 2000) c.resenas.shift(); });
  resenasIp.set(ip, ya + 1); setTimeout(() => resenasIp.set(ip, Math.max(0, (resenasIp.get(ip) ?? 1) - 1)), 60 * 60e3);
  const { k, ...publica } = r; res.status(201).json({ resena: publica, llave });
});
app.delete("/api/resenas/:id", async (req, res) => {
  let equipo = false; try { quien(req); equipo = true; } catch { /* no es del equipo */ }
  const llave = String(req.body?.llave ?? "");
  await cambiar((c) => {
    const l = c.resenas || [], i = l.findIndex((x) => x.id === req.params.id);
    if (i < 0) throw fallo(404, "That review no longer exists.");
    if (!equipo && !(llave && l[i].k === sha1(llave))) throw fallo(403, "You can only delete your own reviews.");
    l.splice(i, 1);
  });
  res.json({ ok: true });
});

app.get("/", (_req, res) => res.type("text").send("Servidor del panel de PANGEA. La página está en GitHub Pages."));
app.use((err, _req, res, _next) => { if (!err.status) console.error(err); res.status(err.status || 500).json({ error: err.status ? err.message : "Something went wrong. Please try again." }); });

const PORT = process.env.PORT || 4191;
if (process.argv[1]?.endsWith("index.js")) app.listen(PORT, () => console.log(`Panel de PANGEA en http://localhost:${PORT} · ${USUARIOS.length} usuarios`));
