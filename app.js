{
/* ================= helpers & state ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = {
  get(k, d) { try { const v = localStorage.getItem('pg_' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('pg_' + k, JSON.stringify(v)); } catch (e) {} }
};
const S = {
  lang: store.get('lang', 'en'), mode: store.get('mode', 'retail'), cart: store.get('cart', []), favs: store.get('favs', []),
  user: store.get('user', null), cards: store.get('cards', [{ id: 'k1', brand: 'Visa', last4: '4242', exp: '12/29', def: true }]),
  orders: store.get('orders', []), quotes: store.get('quotes', []), reqs: store.get('reqs', []), mine: store.get('mine', []), chats: store.get('chats', {}),
  introSeen: store.get('intro', false), myRev: store.get('myRev', []), q: '', accTab: 'orders', buddyOff: false,
  f: { wholesale: { cat: '', origin: '', max: '', sort: 'pop' }, retail: { cat: '', origin: '', max: '', free: false, sort: 'pop' }, community: { type: '', cat: '', cond: '', max: '', area: '', deliv: '', avail: '', sort: 'pop' } }
};
const save = (...ks) => ks.forEach(k => store.set(k, S[k]));
const t = k => (PG.T[S.lang] && PG.T[S.lang][k]) ?? PG.T.en[k] ?? k;
const L = o => (o ? (o[S.lang] ?? o.en) : '');
const nm = p => (S.lang === 'ko' ? (p.ko || p.en) : p.en);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const won = n => '₩' + Math.round(n).toLocaleString('en-US');
const catName = c => (PG.cats[c] ? PG.cats[c][S.lang === 'ko' ? 1 : 0] : c);
/** Nombre del país a partir del código (ET → Ethiopia / 에티오피아), para cualquier país */
const NOMBRES = {};
const paisEn = (c, lang) => { if (!c) return ''; c = String(c).toUpperCase(); if (PG.origins[c]) return PG.origins[c][lang === 'ko' ? 1 : 0]; try { return (NOMBRES[lang] ??= new Intl.DisplayNames([lang], { type: 'region' })).of(c) || c; } catch (e) { return c; } };
const orig = c => paisEn(c, S.lang === 'ko' ? 'ko' : 'en');
const img = n => `img/${n}.webp`;
const un = (p, n) => { const u = L(p.unit); return S.lang === 'en' && n !== 1 ? (u.endsWith('x') ? u + 'es' : u + 's') : u; };
const IMGS = ['pako-thumbs', 'pako-walk-box', 'pako-bags', 'pako-packing', 'pako-wave', 'pako-heart', 'pako-phone', 'pako-support', 'mondo-walk-bags', 'mondo-laptop', 'mondo-present', 'mondo-pallet', 'mondo-tablet', 'mondo-wave', 'mondo-thumbs', 'mondo-sit'];
IMGS.forEach(n => { const i = new Image(); i.src = img(n); });

/* ---------- lo que se carga desde el panel ---------- */
const EXTRA0 = () => ({ fotos: {}, nuevos: [], cambios: {}, ocultos: [], tiendas: {}, infoTiendas: {}, resenas: [] });
PG.extra = EXTRA0();
const NUBE = 'https://res.cloudinary.com/' + (PG.nube || '') + '/image/upload/';
const fotoUrl = (x, chica) => NUBE + (chica ? 'c_limit,h_700,q_auto:good,w_700,f_webp/' : '') + 'v' + x.v + '/' + x.id + '.webp';
const fotosDe = p => (p && PG.extra.fotos[p.id]) || [];
/** Los productos nuevos, con lo que la página necesita para mostrarlos */
const nuevosDe = kind => PG.extra.nuevos.filter(p => p.modo === kind).map(p => ({ art: ['box', '#d9993f', '#2e7d6b'], rating: 0, reviews: 0, km: 0, rep: 0, status: 'available', ...p, ...(kind === 'b2b' ? { tiers: p.tiers || [[p.moq, p.price]] } : {}), nuevo: true }));
/** Los de ejemplo, con lo que el equipo editó y sin los que borró */
const deEjemplo = l => l.filter(p => !PG.extra.ocultos.includes(p.id)).map(p => (PG.extra.cambios[p.id] ? { ...p, ...PG.extra.cambios[p.id], editado: true } : p));
/** Los datos de una tienda: los de ejemplo, con lo que editó el equipo */
const infoDe = name => { const b = PG.stores[name], x = PG.extra.infoTiendas[name]; if (!b && !x) return null; return { kind: x?.kind?.en ? x.kind : b?.kind, area: x?.area || b?.area, since: x?.since ?? b?.since, d: x?.d?.en ? x.d : null }; };
const b2bAll = () => [...nuevosDe('b2b'), ...deEjemplo(PG.b2b)], b2cAll = () => [...nuevosDe('b2c'), ...deEjemplo(PG.b2c)], c2cAll = () => [...nuevosDe('c2c'), ...deEjemplo(PG.c2c)];
/** La foto (o el dibujo si no tiene) */
const thumbHTML = (p, chica = true) => { const f = fotosDe(p)[0]; return f ? `<img src="${fotoUrl(f, chica)}" alt="" loading="lazy" decoding="async" style="width:100%;height:100%;object-fit:contain">` : art(p); };
async function cargarExtra() {
  if (!PG.nube) return;
  try { const r = await fetch(`https://res.cloudinary.com/${PG.nube}/raw/upload/pangea/catalogo.json?t=${Date.now()}`); if (r.ok) { PG.extra = { ...EXTRA0(), ...(await r.json()) }; render(true); } } catch (e) { /* sin conexión: queda lo de ejemplo */ }
}
const all = () => [...b2bAll().map(p => ({ ...p, kind: 'b2b' })), ...b2cAll().map(p => ({ ...p, kind: 'b2c' })), ...S.mine.map(p => ({ ...p, kind: 'c2c' })), ...c2cAll().map(p => ({ ...p, kind: 'c2c' }))];
const find = id => all().find(p => p.id === id);
/* ---------- ofertas: Black Friday o Discount Week, se activan desde el panel ---------- */
const PROMOS = { bf: { name: 'pBf', emoji: '🖤', bg: '#111', fg: '#fff', acc: '#ffd84d' }, week: { name: 'pWeek', emoji: '🏷', bg: '#e9644b', fg: '#fff', acc: '#fff3c4' } };
const promo = () => { const x = PG.extra.promo; return x && PROMOS[x.tipo] && Date.parse(x.hasta + ':00+09:00') > Date.now() ? x : null; };
/** Cuánto se paga de cada producto con la oferta (1 = sin descuento) */
const factor = p => { const x = promo(); return x && (p.kind === 'b2c' || (p.kind === 'b2b' && x.alcance === 'all')) ? 1 - x.pct / 100 : 1; };
const conOferta = (p, v) => Math.round(v * factor(p) / 10) * 10;
const precioHTML = (p, v) => factor(p) < 1 ? `<s class="viejo">${won(v)}</s> <span class="oferta">${won(conOferta(p, v))}</span>` : won(v);
const tierPrice = (p, q) => { let pr = p.tiers[0][1]; p.tiers.forEach(([m, v]) => { if (q >= m) pr = v; }); return conOferta(p, pr); };
const linePrice = l => { const p = find(l.id); if (!p) return 0; return p.kind === 'b2b' ? tierPrice(p, l.qty) * l.qty : conOferta(p, p.price) * l.qty; };
/* ---------- envíos: cada tienda tiene su costo y desde cuánto es gratis; algunos productos son siempre gratis ---------- */
const FLETE = { fee: 15000, over: 300000 }; // Wholesale: por pedido a cada proveedor
const envioDe = name => { const b = PG.stores[name]?.ship, x = PG.extra.infoTiendas?.[name]?.ship; const e = { fee: 3000, over: 30000, days: '1–2', ...(b || {}), ...(x || {}) }; return e; };
const llega = days => { const n = +String(days).split(/[–-]/).pop() || 2, d = new Date(Date.now() + n * 864e5); return d.toLocaleDateString(S.lang === 'ko' ? 'ko-KR' : 'en-US', { weekday: 'short', month: 'short', day: 'numeric' }); };
/** El cuadro de envío de una ficha */
function envioHTML(p) {
  if (p.kind === 'c2c') return '';
  const e = envioDe(p.seller), gratis = p.free || (p.kind === 'b2c' && !e.fee);
  if (p.kind === 'b2b') return `<div class="envio ${p.free ? 'gratis' : ''}"><b>🚚 ${p.free ? t('freeDelivery') : t('freightTxt').replace('{fee}', won(FLETE.fee))}</b>${p.free ? '' : `<span>${t('freightOver').replace('{over}', won(FLETE.over))}</span>`}<span>${t('arrives').replace('{date}', llega(p.lead))}</span></div>`;
  return `<div class="envio ${gratis ? 'gratis' : ''}"><b>🚚 ${gratis ? t('freeShip') : t('shipFeeTxt').replace('{fee}', won(e.fee))}</b>${!gratis && e.over ? `<span>${t('shipOver').replace('{over}', won(e.over))}</span>` : ''}<span>${t('arrives').replace('{date}', llega(e.days))}</span>
    <button type="button" class="moq-q" data-act="shipx" data-id="${p.id}">ⓘ ${gratis ? t('shipFreeHow') : t('shipHow')}</button></div>`;
}
/** Envío del carrito: por tienda (Retail) y por proveedor (Wholesale) */
function envios() {
  const g = {};
  S.cart.forEach(l => { const p = find(l.id); if (!p || p.kind === 'c2c') return; const k = p.kind + '|' + p.seller; (g[k] ??= { store: p.seller, kind: p.kind, sub: 0, todosGratis: true }); g[k].sub += linePrice(l); if (!p.free) g[k].todosGratis = false; });
  return Object.values(g).map(x => { const e = x.kind === 'b2b' ? FLETE : envioDe(x.store); const gratis = x.todosGratis || !e.fee || (e.over && x.sub >= e.over); return { ...x, fee: gratis ? 0 : e.fee, falta: !gratis && e.over ? e.over - x.sub : 0 }; });
}
const art = (p) => PG.art(...(p.art || ['box', '#d9993f', '#2e7d6b']));
const modeOf = p => (p.kind === 'b2b' ? 'wholesale' : p.kind === 'b2c' ? 'retail' : 'community');
const guideFor = m => (m === 'wholesale' ? 'mondo' : 'pako');
const slug = x => String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const storeLink = name => `<a href="#store-${slug(name)}" style="color:var(--acc-d);font-weight:800">${esc(name)}</a>`;
const WEEKEND = ['Sat', 'Sun'];
const dayList = ds => (ds || []).map(d => PG.dayNames[d][S.lang === 'ko' ? 1 : 0]).join(', ');
const delivList = l => (l || []).map(k => t(k)).join(' · ');
const catsIn = (mode, list) => PG.catOrder[mode].filter(c => list.some(p => p.cat === c));

function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 2600); }
function go(h) { if (location.hash.slice(1) === h) render(); else location.hash = h; }

/* ================= modal & sign in ================= */
function openModal(html) { $('#dialog').innerHTML = `<button class="ibtn x" data-act="close" aria-label="Close">✕</button>` + html; $('#modal').classList.add('open'); const f = $('#dialog input,#dialog button:not(.x)'); if (f) f.focus(); }
let kpPedido = null;
function closeModal() { $('#modal').classList.remove('open'); if (kpPedido) { const id = kpPedido; kpPedido = null; go('order-' + id); } }
let pending = null;
function needUser(fn, biz) {
  if (S.user && (!biz || S.user.biz)) return fn();
  pending = () => needUser(fn, biz);
  if (S.user && biz) {
    return openModal(`<img src="${img('mondo-tablet')}" alt="" style="width:150px;display:block;margin:0 auto 8px"><h2>${t('needBiz')}</h2><p class="muted" style="margin:10px 0 16px">${t('bizNote')}</p><button class="btn block" data-act="makebiz">${t('switchBiz')}</button>`);
  }
  openModal(`<img src="${img(biz ? 'mondo-wave' : 'pako-wave')}" alt="" style="width:120px;display:block;margin:0 auto 8px"><h2>${t('signTitle')}</h2><p class="muted" style="margin:8px 0 6px">${t('signText')}</p>
    <button type="button" class="btn ghost block gbtn" data-act="google" data-biz="${biz ? 1 : ''}" style="margin-top:14px"><span class="gG" aria-hidden="true">G</span>${t('google')}</button>
    <button type="button" class="btn block kbtn" data-act="kakao" data-biz="${biz ? 1 : ''}" style="margin-top:8px">${KBUBBLE}${t('kakao')}</button>
    <div class="or"><span>${t('or')}</span></div>
    <form id="signForm"><label for="sn">${t('name')}</label><input id="sn" value="Demo User" required><label for="se">${t('email')}</label><input id="se" type="email" value="demo@pangea.kr" required>
    <label class="check"><input type="checkbox" id="sb" ${biz ? 'checked' : ''}> ${t('bizAccount')}</label><p class="small muted">${t('bizNote')}</p>
    <button class="btn block" style="margin-top:14px">${t('demoUser')}</button></form>`);
}

/** Simulación de "Continuar con Google": elegir una cuenta de prueba. No hay Google de verdad ni se pide clave */
const CUENTAS_G = [{ name: 'Demo User', email: 'demo.user@gmail.com' }, { name: 'Yurema Romero', email: 'yurema.romero.demo@gmail.com' }];
const CUENTAS_K = [{ name: 'Demo User', email: 'demo.user@kakao.com' }, { name: 'Yurema Romero', email: 'yurema.romero.demo@kakao.com' }];
/** Globito de diálogo negro (dibujado acá, no es el logo oficial) */
const KBUBBLE = '<svg class="kb" viewBox="0 0 24 22" aria-hidden="true"><path d="M12 1C5.9 1 1 4.9 1 9.6c0 3 2 5.7 5.1 7.2l-1.1 4 4.6-3c.8.1 1.6.2 2.4.2 6.1 0 11-3.9 11-8.6S18.1 1 12 1z" fill="#191919"/></svg>';
/** Simulación de "Iniciar sesión con Kakao": elegir una cuenta de prueba y aceptar. No hay Kakao de verdad */
function elegirKakao(biz) {
  openModal(`<div class="khead">${KBUBBLE}<b>kakao</b></div><h2 style="margin-top:12px;text-align:center">${t('kakaoTitle')}</h2><p class="muted small" style="margin-top:4px;text-align:center">${t('kakaoSub')}</p>
    <div style="margin-top:14px">${CUENTAS_K.map((c, i) => `<button class="gacc" data-act="kpick" data-i="${i}" data-biz="${biz ? 1 : ''}"><span class="gav kav">${esc(c.name[0])}</span><span><b>${esc(c.name)}</b><br><span class="small muted">${esc(c.email)}</span></span></button>`).join('')}
    <button class="gacc" data-act="gother" data-biz="${biz ? 1 : ''}"><span class="gav" style="background:var(--tile);color:var(--ink)">+</span><b>${t('anotherAcc')}</b></button></div>
    <p class="small muted" style="margin-top:12px">${t('kakaoShare')}</p>
    <p class="small muted" style="margin-top:10px;background:var(--tile);padding:10px 12px;border-radius:12px">ⓘ ${t('kakaoDemo')}</p>`);
}

/** Simulación de Kakao Pay: PIN de 6 números → confirmar → pago hecho. No se cobra nada */
let kpPin = '';
const kpLogo = () => `<div class="kplogo">${KBUBBLE.replace('#191919', '#191919')}<b>pay</b></div>`;
function kakaoPay(paso) {
  const T = totals();
  if (paso === 'pin') {
    kpPin = '';
    return openModal(`<div class="kp">${kpLogo()}<p class="small muted" style="margin-top:14px">${t('kpPin')}</p><div class="kpdots" aria-live="polite">${'<i></i>'.repeat(6)}</div>
      <div class="kpkeys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button type="button" data-act="kpnum" data-n="${n}">${n}</button>`).join('')}<span></span><button type="button" data-act="kpnum" data-n="0">0</button><button type="button" data-act="kpdel" aria-label="Delete">⌫</button></div>
      <p class="small muted" style="margin-top:12px">ⓘ ${t('kpDemo')}</p></div>`);
  }
  if (paso === 'confirm') {
    return openModal(`<div class="kp">${kpLogo()}<div class="kprows"><div class="sum"><span>${t('kpMerchant')}</span><b>PANGEA</b></div><div class="sum"><span>${t('kpMethod')}</span><b>Kakao Pay</b></div></div>
      <div class="kprows"><div class="sum"><span>${t('subtotal')}</span><b class="nowrap">${won(T.sub)}</b></div><div class="sum"><span>${t('shipping')}</span><b class="nowrap">${T.ship ? won(T.ship) : t('freeLabel')}</b></div></div>
      <div class="sum tot"><span>${t('total')}</span><span class="nowrap">${won(T.total)}</span></div><button type="button" class="btn block kpbtn" data-act="kpok">${t('kpConfirm')}</button></div>`);
  }
  const o = S.orders.find(x => x.id === kpPedido);
  openModal(`<div class="kp">${kpLogo()}<div class="kpok">✓</div><h2>${t('kpDone')}</h2><div class="kprows"><div class="sum"><span>${t('kpMerchant')}</span><b>PANGEA</b></div><div class="sum"><span>${t('kpMethod')}</span><b>Kakao Pay</b></div><div class="sum"><span>${t('orderNo')}</span><b>${o.id}</b></div></div>
    <div class="sum tot"><span>${t('total')}</span><span class="nowrap">${won(o.total)}</span></div><button type="button" class="btn block kpbtn" data-act="close">${t('kpBack')}</button></div>`);
}
function pintarPin() { $$('.kpdots i').forEach((x, i) => x.classList.toggle('on', i < kpPin.length)); }
/** Crea el pedido con lo que hay en el carrito y lo vacía */
function crearPedido(pay) {
  const T = totals(), id = 'PG' + String(Date.now()).slice(-6);
  S.orders.push({ id, created: Date.now(), total: T.total, pay, items: S.cart.map(l => { const p = find(l.id); return { name: { en: p.en, ko: p.ko || p.en }, qty: l.qty, total: linePrice(l) }; }) });
  S.cart = []; save('orders', 'cart'); return id;
}
function elegirGoogle(biz) {
  openModal(`<div style="text-align:center"><span class="gG big" aria-hidden="true">G</span><h2 style="margin-top:8px">${t('chooseAcc')}</h2><p class="muted small" style="margin-top:4px">${t('toContinue')} PANGEA</p></div>
    <div style="margin-top:14px">${CUENTAS_G.map((c, i) => `<button class="gacc" data-act="gpick" data-i="${i}" data-biz="${biz ? 1 : ''}"><span class="gav">${esc(c.name[0])}</span><span><b>${esc(c.name)}</b><br><span class="small muted">${esc(c.email)}</span></span></button>`).join('')}
    <button class="gacc" data-act="gother" data-biz="${biz ? 1 : ''}"><span class="gav" style="background:var(--tile);color:var(--ink)">+</span><b>${t('anotherAcc')}</b></button></div>
    <p class="small muted" style="margin-top:14px;background:var(--tile);padding:10px 12px;border-radius:12px">ⓘ ${t('googleDemo')}</p>`);
}

/** Mondo explica el pedido mínimo: entra caminando del costado, se sienta en el medio y habla */
let moqTimers = [];
/** Una mascota entra del costado, se acomoda en el medio y explica (guia: mondo o pako) */
function explicar(guia, html, entra, queda) {
  moqTimers.forEach(clearTimeout); moqTimers = [];
  let el = $('#moqx'); if (!el) { el = document.createElement('div'); el.id = 'moqx'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); document.body.appendChild(el); }
  el.innerHTML = `<div class="mx-fondo" data-act="moqok"></div><div class="mx-escena"><div class="mx-globo ${guia}">${html}</div><img class="mx-mondo" src="${img(entra)}" alt="${guia === 'mondo' ? 'Mondo' : 'Pako'}"></div>`;
  el.className = 'on' + (guia === 'pako' ? ' derecha' : ''); bud.className = '';
  const im = $('.mx-mondo', el), T = (fn, ms) => moqTimers.push(setTimeout(fn, ms));
  T(() => el.classList.add('llega'), 30);
  T(() => { im.src = img(queda); el.classList.add('sentado'); }, 1150);
  T(() => el.classList.add('habla'), 1400);
  T(() => $('.mx-globo .btn', el)?.focus({ preventScroll: true }), 1500);
}
/** Pako explica el envío de un producto (gratis o con costo) */
function explicarEnvio(p) {
  store.set('ship', true);
  const e = envioDe(p.seller), gratis = p.free || !e.fee, st = esc(p.seller);
  explicar('pako', gratis
    ? `<h2>${t('fsTitle')}</h2><p>${t('fsT1').replace('{store}', '<b>' + st + '</b>')}</p><p><b>🚚 ${t('arrives').replace('{date}', llega(e.days))}</b></p><p class="small">${t('fsT2')}</p><button class="btn block" data-act="moqok">${t('fsOk')}</button>`
    : `<h2>${t('shTitle')}</h2><p>${t('shT1').replace('{store}', '<b>' + st + '</b>').replace('{fee}', '<b>' + won(e.fee) + '</b>')}</p>${e.over ? `<p>${t('shT2').replace('{over}', '<b>' + won(e.over) + '</b>')}</p>` : ''}<p><b>🚚 ${t('arrives').replace('{date}', llega(e.days))}</b></p><p class="small">${t('shT3')}</p><button class="btn block" data-act="moqok">${t('moqOk')}</button>`,
    'pako-walk-box', gratis ? 'pako-thumbs' : 'pako-support');
}
function explicarMoq(p) {
  p = p && p.kind === 'b2b' ? p : { ...b2bAll()[b2bAll().length - PG.b2b.length], kind: 'b2b' }; // por defecto: la yerba (mínimo 20 bolsas)
  store.set('moq', true); moqTimers.forEach(clearTimeout); moqTimers = [];
  let el = $('#moqx'); if (!el) { el = document.createElement('div'); el.id = 'moqx'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); document.body.appendChild(el); }
  const ejemplo = t('moqEj').replace('{name}', nm(p)).replace('{moq}', p.moq).replace('{unit}', un(p, p.moq));
  el.innerHTML = `<div class="mx-fondo" data-act="moqok"></div><div class="mx-escena"><div class="mx-globo"><h2>${t('moqTitle')}</h2><p>${t('moqT1')}</p><p><b>${esc(ejemplo)}</b></p>
    <table class="tiers mx-tabla">${p.tiers.map(([mn, v], i) => `<tr><td>${mn}${p.tiers[i + 1] ? '–' + (p.tiers[i + 1][0] - 1) : '+'} ${un(p, 2)}</td><td>${won(v)} / ${L(p.unit)}</td></tr>`).join('')}</table>
    <p class="small">${t('moqT2')}</p><button class="btn block" data-act="moqok">${t('moqOk')}</button></div><img class="mx-mondo" src="${img('mondo-walk-bags')}" alt="Mondo"></div>`;
  el.className = 'on'; bud.className = '';
  $('.mx-globo', el).classList.add('mondo');
  const mondo = $('.mx-mondo', el), T = (fn, ms) => moqTimers.push(setTimeout(fn, ms));
  T(() => el.classList.add('llega'), 30);
  T(() => { mondo.src = img('mondo-sit'); el.classList.add('sentado'); }, 1150);
  T(() => el.classList.add('habla'), 1400);
  T(() => $('.mx-globo .btn', el)?.focus({ preventScroll: true }), 1500);
}
function cerrarMoq() {
  const el = $('#moqx'); if (!el) return;
  moqTimers.forEach(clearTimeout); el.classList.add('chau');
  setTimeout(() => { el.className = ''; el.innerHTML = ''; buddyContext(budCtx); }, 450);
}

/* ================= header, tabs, static text ================= */
function chrome() {
  document.documentElement.lang = S.lang;
  $('#demoBar').textContent = t('demoBar');
  cartelPromo();
  $('#q').placeholder = $('#q2').placeholder = t('search');
  $('#langCode').textContent = S.lang === 'ko' ? '한' : 'EN';
  $('#soon').textContent = t('langSoon'); $$('#langMenu .soon').forEach(x => { x.textContent = t('langSoon'); });
  $$('#langMenu [data-lang]').forEach(b => b.setAttribute('aria-current', b.dataset.lang === S.lang));
  $('#accLbl').textContent = S.user ? t('accTitle') : t('signIn');
  const n = S.cart.length; // productos distintos (un pedido mayorista de 20 bolsas cuenta como 1)
  $('#cartN').hidden = !n; $('#cartN').textContent = n > 99 ? '99+' : n;
  $('#fcart').innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 4h2l2.4 11h10.8L21 7H7"/><circle cx="9" cy="20" r="1.6"/><circle cx="18" cy="20" r="1.6"/></svg>${t('cart')}${n ? ' · ' + n : ''}`;
  $('#fSlogan').textContent = t('slogan'); $('#fDemo').textContent = t('demoBar');
  $$('[data-t]').forEach(el => { el.textContent = t(el.dataset.t); });
  const cur = location.hash.slice(1) || 'home';
  const tabs = [['wholesale', 'mondo-thumbs', 'var(--teal)'], ['retail', 'pako-thumbs', 'var(--kraft)'], ['community', 'pako-phone', 'var(--coral)']];
  $('#tabs').innerHTML = tabs.map(([m, i, c]) => `<a href="#${m}" style="--c:${c}" ${cur === m ? 'aria-current="page"' : ''}><img src="${img(i)}" alt="">${t(m)} <small>${t(m + 'Tag')}</small></a>`).join('');
}

/** El cartel de la oferta (Black Friday o Discount Week), con cuánto falta */
function cartelPromo() {
  const x = promo(); let el = $('#promoBar');
  if (!x) { el?.remove(); return; }
  if (!el) { el = document.createElement('a'); el.id = 'promoBar'; el.href = '#retail'; $('#demoBar').after(el); }
  const P = PROMOS[x.tipo], ms = Date.parse(x.hasta + ':00+09:00') - Date.now(), d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5), mi = Math.floor(ms % 36e5 / 6e4);
  const left = d ? `${d}${t('dd')} ${h}${t('hh')}` : h ? `${h}${t('hh')} ${mi}${t('mm')}` : `${mi}${t('mm')}`;
  el.style.cssText = `background:${P.bg};color:${P.fg}`;
  el.innerHTML = `<span>${P.emoji} <b style="color:${P.acc}">${t(P.name).toUpperCase()}</b> · ${t('promoBar').replace('{name} · ', '').replace('{pct}', x.pct).replace('{scope}', t(x.alcance === 'all' ? 'scopeAll' : 'scopeRetail')).replace('{left}', left)}</span> <b style="color:${P.acc}">${t('promoGo')}</b>`;
}
setInterval(() => { if (promo()) cartelPromo(); }, 30000);

/* ================= cards ================= */
function card(p) {
  const fav = S.favs.includes(p.id);
  let chips = '', meta = '', price = '';
  if (p.kind === 'b2b') {
    chips = `<span class="chip acc">${t('moq')}: ${p.moq} ${un(p, p.moq)}</span>`;
    meta = `${esc(p.seller)} · ${orig(p.origin)}`;
    price = `<span class="small muted">${t('from')}</span> ${precioHTML(p, p.tiers[p.tiers.length - 1][1])}<span class="small muted"> / ${L(p.unit)}</span>`;
  } else if (p.kind === 'b2c') {
    chips = p.free || !envioDe(p.seller).fee ? `<span class="chip ok">${t('freeShip')}</span>` : '';
    meta = `${orig(p.origin)} · ${conPuntaje(p)}`;
    price = precioHTML(p, p.price);
  } else {
    if (p.type === 'item') chips = `<span class="chip ${p.cond === 'new' ? 'ok' : 'dark'}">${t(p.cond)}</span>`;
    if (p.type === 'service') chips = `<span class="chip acc">${t('services')}</span>`;
    if (p.status === 'reserved') chips += `<span class="chip coral">${t('reserved')}</span>`;
    if (p.status === 'sold') chips += `<span class="chip dark">${t('sold')}</span>`;
    if (p.mine) chips += `<span class="chip dark">★ ${S.lang === 'ko' ? '내 게시물' : 'Yours'}</span>`;
    meta = `${esc(p.area)}${p.km ? ' · ' + p.km + ' ' + t('km') : ''}`;
    price = `${p.per && L(p.per) === t('from') ? '<span class="small muted">' + t('from') + '</span> ' : ''}${won(p.price)}${p.per && L(p.per) !== t('from') ? '<span class="small muted"> ' + L(p.per) + '</span>' : ''}${p.nego ? ' <span class="small muted">· ' + t('negotiable') + '</span>' : ''}`;
  }
  if (factor(p) < 1) chips = `<span class="chip descuento">−${promo().pct}%</span>` + chips;
  return `<a class="card" href="#item-${p.id}"><div class="thumb${fotosDe(p).length ? ' foto' : ''}">${thumbHTML(p)}<div class="tl">${chips}</div></div>
    <button class="fav" data-act="fav" data-id="${p.id}" aria-pressed="${fav}" aria-label="${t('favourite')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg></button>
    <div class="body"><div class="nm">${esc(nm(p))}</div><div class="meta">${meta}</div><div class="pr">${price}</div></div></a>`;
}

/* ================= views ================= */
const V = {};
V.home = () => {
  const foods = b2cAll().filter(p => ['snacks', 'food'].includes(p.cat)).map(p => ({ ...p, kind: 'b2c' }));
  return `<section class="hero band"><div class="hbg">${PG.bgMap({ dot: '#1e8077', line: '#e9644b', dotOp: .16, lineOp: .35, parcels: 5 })}${PG.skyline({ blink: false })}</div><div class="wrap hgrid">
    <div><span class="chip acc">${t('slogan')}</span><h1>${t('heroTitle')}</h1><p class="lead">${t('heroText')}</p>
      <div class="actions"><a class="btn" href="#retail">${t('explore')} ${t('retail')}</a><a class="btn ghost" href="#wholesale">${t('wholesale')} · B2B</a></div>
      <button class="btn ghost sm" data-act="replay" style="margin-top:14px">▶ ${t('replay')}</button></div>
    <div class="stage" aria-hidden="true"><svg class="arc" viewBox="0 0 500 400">${dots(60, 190, 250, 40, 440, 190, 16)}</svg>
      <img class="m" src="${img('mondo-present')}" alt=""><img class="p" src="${img('pako-heart')}" alt=""></div>
  </div></section>
  <section class="wrap"><div class="entries">
    ${entry('wholesale', 'var(--teal)', 'mondo-pallet', 'entryW')}${entry('retail', 'var(--kraft)', 'pako-bags', 'entryR')}${entry('community', 'var(--coral)', 'pako-phone', 'entryC')}
  </div></section>
  <section class="wrap band"><h2>${t('howTitle')}</h2><div class="steps">${[1, 2, 3].map(i => `<div class="step"><b>${i}</b><h3>${t('how' + i)}</h3><p class="muted">${t('how' + i + 't')}</p></div>`).join('')}</div></section>
  <section class="wrap"><div class="rowhead"><h2>${t('popular')}</h2><a class="btn ghost sm" href="#foods">${t('seeAll')}</a></div><div class="strip">${foods.map(card).join('')}</div></section>
  <section class="wrap band"><div class="trust"><img src="${img('mondo-thumbs')}" alt=""><div><h2>${t('trustTitle')}</h2><p style="margin-top:8px">${t('trustText')}</p><a class="btn sm" style="margin-top:14px;background:#fff;color:var(--teal-d)" href="#safety">${t('safety')} →</a></div></div></section>`;
};
function entry(m, c, i, k) { return `<a class="entry" href="#${m}" style="--c:${c}"><span class="chip" style="color:${c}">${t(m + 'Tag')} · ${m === 'wholesale' ? 'Mondo' : 'Pako'}</span><h3>${t(m)}</h3><p>${t(k)}</p><span class="go">${t('explore')} →</span><img src="${img(i)}" alt=""></a>`; }
function dots(x0, y0, cx, cy, x1, y1, n, delay) {
  let s = '';
  for (let i = 1; i < n; i++) { const u = i / n, x = (1 - u) ** 2 * x0 + 2 * (1 - u) * u * cx + u * u * x1, y = (1 - u) ** 2 * y0 + 2 * (1 - u) * u * cy + u * u * y1; s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="#2ba595" opacity=".55" ${delay ? `style="animation-delay:${(delay + i * 0.06).toFixed(2)}s"` : ''}/>`; }
  return s;
}

/* ----- catalogs ----- */
function catalog(mode) {
  const f = S.f[mode];
  const src = mode === 'wholesale' ? b2bAll().map(p => ({ ...p, kind: 'b2b' })) : mode === 'retail' ? b2cAll().map(p => ({ ...p, kind: 'b2c' })) : [...S.mine.filter(p => p.status !== 'pending').map(p => ({ ...p, kind: 'c2c' })), ...c2cAll().map(p => ({ ...p, kind: 'c2c' }))];
  const pr = p => (p.kind === 'b2b' ? p.tiers[0][1] : p.price);
  const q = S.q.trim().toLowerCase();
  let list = src.filter(p => (!q || (p.en + ' ' + (p.ko || '') + ' ' + (p.seller || '') + ' ' + catName(p.cat) + ' ' + paisEn(p.origin, 'en') + ' ' + paisEn(p.origin, 'ko')).toLowerCase().includes(q))
    && (!f.cat || p.cat === f.cat) && (!f.origin || String(p.origin || '').toUpperCase() === f.origin) && (!f.max || pr(p) <= +f.max) && (!f.free || p.free)
    && (!f.type || p.type === f.type) && (!f.cond || p.cond === f.cond)
    && (!f.area || p.gu === f.area || p.gu === 'all') && (!f.deliv || (p.deliv || []).includes(f.deliv))
    && (!f.avail || (p.days || []).some(d => (f.avail === 'weekends') === WEEKEND.includes(d))));
  if (f.sort === 'low') list.sort((a, b) => pr(a) - pr(b)); else if (f.sort === 'high') list.sort((a, b) => pr(b) - pr(a));
  const cats = catsIn(mode, src.filter(p => !f.type || p.type === f.type));
  const areas = [...new Set(src.map(p => p.gu).filter(g => g && g !== 'all'))].sort();
  const origins = [...new Set(src.map(p => String(p.origin || '').toUpperCase()).filter(Boolean))].sort((x, y) => orig(x).localeCompare(orig(y)));
  const g = guideFor(mode);
  const hi = mode === 'wholesale' ? t('mondoHi') : t('pakoHi');
  const pill = (key, val, label) => `<button class="pill" data-act="filt" data-k="${key}" data-v="${val}" aria-pressed="${f[key] === val}">${label}</button>`;
  const maxes = mode === 'wholesale' ? [50000, 100000, 200000] : mode === 'retail' ? [10000, 20000, 40000] : [30000, 100000, 300000];
  return `<div class="wrap band" style="padding-top:20px">
    <div class="cat-head">${PG.deco(mode)}<img src="${img(mode === 'wholesale' ? 'mondo-present' : mode === 'retail' ? 'pako-bags' : 'pako-phone')}" alt="${g === 'mondo' ? 'Mondo' : 'Pako'}">
      <div><span class="chip acc">${t(mode + 'Tag')}</span><h1 style="font-size:clamp(28px,4vw,40px);margin-top:6px">${t(mode)}</h1><div class="say">${hi}</div></div></div>
    ${mode === 'community' ? `<p class="small" style="background:var(--tile);padding:10px 14px;border-radius:12px;margin:-6px 0 18px">ⓘ ${t('noFoodC2C')}</p>` : ''}
    <div class="layout">
      <aside class="filters" id="filters"><h3>${t('filters')} <button class="btn ghost sm" data-act="clearf">${t('clear')}</button></h3>
        ${mode === 'community' ? `<label>${t('type')}</label><div class="pills">${pill('type', '', t('all'))}${pill('type', 'item', t('items'))}${pill('type', 'service', t('services'))}</div>
          <label for="farea">${t('area')}</label><select id="farea" data-f="area"><option value="">${t('allAreas')}</option>${areas.map(a => `<option value="${a}" ${f.area === a ? 'selected' : ''}>${a}</option>`).join('')}</select>` : ''}
        <label for="fcat">${t('category')}</label><select id="fcat" data-f="cat"><option value="">${t('all')}</option>${cats.map(c => `<option value="${c}" ${f.cat === c ? 'selected' : ''}>${catName(c)}</option>`).join('')}</select>
        ${mode !== 'community' ? `<label for="forig">${t('origin')}</label><select id="forig" data-f="origin"><option value="">${t('any')}</option>${origins.map(c => `<option value="${c}" ${f.origin === c ? 'selected' : ''}>${orig(c)}</option>`).join('')}</select>` : ''}
        ${mode === 'community' && f.type !== 'service' ? `<label>${t('condition')}</label><div class="pills">${pill('cond', '', t('any'))}${pill('cond', 'new', t('new'))}${pill('cond', 'used', t('used'))}</div><label>${t('deliv')}</label><div class="pills">${pill('deliv', '', t('any'))}${pill('deliv', 'meet', t('meet'))}${pill('deliv', 'ship', t('ship'))}</div>` : ''}
        ${mode === 'community' && f.type === 'service' ? `<label>${t('availability')}</label><div class="pills">${pill('avail', '', t('any'))}${pill('avail', 'weekdays', t('weekdays'))}${pill('avail', 'weekends', t('weekends'))}</div>` : ''}
        <label for="fmax">${t('maxPrice')}</label><select id="fmax" data-f="max"><option value="">${t('any')}</option>${maxes.map(v => `<option value="${v}" ${+f.max === v ? 'selected' : ''}>≤ ${won(v)}</option>`).join('')}</select>
        ${mode === 'retail' ? `<label class="check"><input type="checkbox" data-f="free" ${f.free ? 'checked' : ''}> ${t('freeShip')}</label>` : ''}
        ${mode === 'community' ? `<a class="btn block" style="margin-top:16px" href="#post">+ ${t('postItem')}</a><a class="btn ghost block" style="margin-top:8px" href="#post-service">+ ${t('postService')}</a>` : ''}
      </aside>
      <section>
        <div class="toolbar"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><button class="btn ghost sm ftoggle" data-act="ftoggle">☰ ${t('filters')}</button><b>${list.length} ${t('results')}</b>${S.q ? `<button class="chip dark" data-act="clearq" style="border:0">“${esc(S.q)}” ✕</button>` : ''}</div>
          <select data-f="sort" aria-label="${t('sort')}"><option value="pop">${t('sortPop')}</option><option value="low" ${f.sort === 'low' ? 'selected' : ''}>${t('sortLow')}</option><option value="high" ${f.sort === 'high' ? 'selected' : ''}>${t('sortHigh')}</option></select></div>
        ${list.length ? `<div class="grid">${list.map(card).join('')}</div>` : `<div class="empty"><img src="${img(g === 'mondo' ? 'mondo-laptop' : 'pako-packing')}" alt="">${t('noResults')}<br><button class="btn sm" style="margin-top:12px" data-act="clearf">${t('clear')}</button></div>`}
      </section></div></div>`;
}
V.wholesale = () => catalog('wholesale');
V.retail = () => catalog('retail');
V.community = () => catalog('community');

/* ----- item page ----- */
V.item = id => {
  const p = find(id); if (!p) return V.home();
  const m = modeOf(p), fav = S.favs.includes(p.id);
  const crumbs = `<nav class="crumbs"><a href="#${m}">← ${t(m)}</a><span class="muted">/ ${catName(p.cat)}</span></nav>`;
  const favBtn = `<button class="btn ghost" data-act="fav" data-id="${p.id}" aria-pressed="${fav}">${fav ? '♥ ' + t('saved') : '♡ ' + t('favourite')}</button>`;
  let right = '';
  if (p.kind === 'b2b') {
    const q = S.qty[p.id] || p.moq, up = tierPrice(p, q);
    right = `<span class="chip ok">✓ ${t('verifiedBiz')}</span><h1 style="font-size:clamp(26px,3.6vw,38px);margin:10px 0 6px">${esc(nm(p))}</h1>
      <p class="muted">${t('supplier')}: ${storeLink(p.seller)} · <button class="moq-q" style="padding:0;color:inherit;text-decoration:none" data-act="revgo" data-to="prevs"><span class="stars">★ ${puntaje(p).r || '–'}</span> <span style="text-decoration:underline">(${puntaje(p).n} ${t('reviews')})</span></button></p>
      <div class="panel" style="margin-top:14px"><div class="big-price">${factor(p) < 1 ? `<span class="chip descuento" style="vertical-align:middle">−${promo().pct}%</span> ` : ''}${won(up)} <span class="small muted">/ ${L(p.unit)}</span></div>
        <table class="tiers" style="margin-top:10px"><tr><th>${t('tiers')}</th><th>${t('unitPrice')}</th></tr>${p.tiers.map(([mn, v], i) => `<tr class="${up === conOferta(p, v) ? 'on' : ''}"><td>${mn}${p.tiers[i + 1] ? '–' + (p.tiers[i + 1][0] - 1) : '+'} ${un(p, 2)}</td><td>${precioHTML(p, v)}</td></tr>`).join('')}</table>
        <label>${t('qty')} (${t('moq')}: ${p.moq}) <button type="button" class="moq-q" data-act="moq" data-id="${p.id}">ⓘ ${t('moqHelp')}</button></label><div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><div class="qty"><button data-act="q-" data-id="${p.id}" aria-label="−">−</button><input id="qin" type="number" inputmode="numeric" min="${p.moq}" value="${q}" data-id="${p.id}"><button data-act="q+" data-id="${p.id}" aria-label="+">+</button></div>
        <div><b class="disp" style="font-size:22px">${won(up * q)}</b>${up < p.tiers[0][1] ? `<div class="small" style="color:var(--ok);font-weight:800">${t('youSave')} ${won((p.tiers[0][1] - up) * q)}</div>` : ''}</div></div>
        ${envioHTML(p)}
        <div class="actions"><button class="btn" data-act="addb2b" data-id="${p.id}">${t('addCart')}</button><button class="btn ghost" data-act="quote" data-id="${p.id}">${t('requestQuote')}</button>${favBtn}</div></div>
      <div class="facts"><div><b>${t('origin')}</b>${orig(p.origin)}</div><div><b>${t('lead')}</b>${p.lead} ${t('days')}</div><div><b>${t('stock')}</b>${p.stock.toLocaleString()} ${un(p, 2)}</div><div><b>${t('moq')}</b>${p.moq} ${un(p, p.moq)}</div></div>
      <p>${L(p.d)}</p>${p.food ? `<div class="panel" style="margin-top:14px"><h3>${t('foodInfo')}</h3><div class="facts" style="margin-bottom:0"><div style="grid-column:1/-1"><b>${t('ingredients')}</b>${L(p.food.ing)}</div><div><b>${t('allergens')}</b>${L(p.food.al)}</div><div><b>${t('shelfLife')}</b>${L(p.food.shelf)}</div><div style="grid-column:1/-1"><b>${t('storage')}</b>${L(p.food.store)}</div></div></div>` : ''}`;
  } else if (p.kind === 'b2c') {
    const q = S.qty[p.id] || 1;
    right = `<span class="chip">${orig(p.origin)}</span> ${factor(p) < 1 ? `<span class="chip descuento">−${promo().pct}%</span>` : ''} ${p.free || !envioDe(p.seller).fee ? `<span class="chip ok">${t('freeShip')}</span>` : ''}<h1 style="font-size:clamp(26px,3.6vw,38px);margin:10px 0 6px">${esc(nm(p))}</h1>
      <p class="muted">${storeLink(p.seller)} · <button class="moq-q" style="padding:0;color:inherit;text-decoration:none" data-act="revgo" data-to="prevs"><span class="stars">★ ${puntaje(p).r || '–'}</span> <span style="text-decoration:underline">(${puntaje(p).n} ${t('reviews')})</span></button></p>
      <div class="panel" style="margin-top:14px"><div class="big-price">${precioHTML(p, p.price)}</div>${envioHTML(p)}<p style="margin-top:8px">${L(p.d)}</p>
        <label>${t('qty')}</label><div class="qty"><button data-act="q-" data-id="${p.id}" aria-label="−">−</button><input id="qin" type="number" min="1" value="${q}" data-id="${p.id}"><button data-act="q+" data-id="${p.id}" aria-label="+">+</button></div>
        <div class="actions"><button class="btn" data-act="addb2c" data-id="${p.id}">${t('addCart')}</button>${favBtn}</div></div>${p.food ? `<div class="panel" style="margin-top:14px"><h3>${t('foodInfo')}</h3><div class="facts" style="margin-bottom:0"><div style="grid-column:1/-1"><b>${t('ingredients')}</b>${L(p.food.ing)}</div><div><b>${t('allergens')}</b>${L(p.food.al)}</div><div><b>${t('shelfLife')}</b>${L(p.food.shelf)}</div><div style="grid-column:1/-1"><b>${t('storage')}</b>${L(p.food.store)}</div></div></div>` : ''}`;
  } else {
    const isSvc = p.type === 'service', sold = p.status === 'sold';
    right = `${p.type === 'item' ? `<span class="chip ${p.cond === 'new' ? 'ok' : 'dark'}">${t(p.cond)}</span>` : ''} <span class="chip acc">✓ ${t('verifiedSeller')}</span> <span class="chip ${p.status === 'available' ? 'ok' : 'coral'}">${t(p.status === 'pending' ? 'available' : p.status)}</span>
      <h1 style="font-size:clamp(26px,3.6vw,38px);margin:10px 0 6px">${esc(nm(p))}</h1>
      <p class="muted">${p.mine ? esc(p.seller) : storeLink(p.seller)}${p.rep ? ` · ${t('reputation')} <span class="stars">★ ${p.rep}</span>` : ''} · ${esc(p.area)}</p>
      <div class="panel" style="margin-top:14px"><div class="big-price">${p.per && L(p.per) === t('from') ? '<span class="small muted">' + t('from') + '</span> ' : ''}${won(p.price)}${p.per && L(p.per) !== t('from') ? ' <span class="small muted">' + L(p.per) + '</span>' : ''}</div>
        <p class="small muted" style="margin-top:4px">${p.nego ? t('negotiable') : t('fixed')}</p><p style="margin-top:10px">${esc(L(p.d))}</p>
        <div class="facts"><div><b>${t('area')}</b>${esc(p.area)}</div><div><b>${isSvc ? t('serviceMode') : t('deliv')}</b>${delivList(p.deliv) || '—'}</div>${!isSvc && (p.deliv || []).includes('ship') ? `<div style="grid-column:1/-1"><b>${t('shipping2')}</b>${p.shipFee ? t('shipBuyer').replace('{fee}', won(p.shipFee)) : t('freeShip')}</div>` : ''}${isSvc ? `<div style="grid-column:1/-1"><b>${t('availableDays')}</b>${dayList(p.days) || '—'}</div>` : ''}</div>
        <div class="actions">${sold ? `<span class="chip dark">${t('sold')}</span>` : isSvc ? `<a class="btn" href="#chat-${p.id}">${t('askService')}</a><a class="btn ghost" href="#request-${p.id}">${S.lang === 'ko' ? '예약하기' : 'Book'}</a>` : `<a class="btn" href="#chat-${p.id}">${t('contact')}</a>`}${favBtn}</div></div>`;
  }
  const fs2 = fotosDe(p);
  const pic = fs2.length ? `<div class="gal" id="gal"><div class="gal-pista">${fs2.map((x, i) => `<img src="${fotoUrl(x)}" alt="${esc(nm(p))} ${i + 1}" ${i ? 'loading="lazy"' : ''} ${x.ancho ? `width="${x.ancho}" height="${x.alto}"` : ''}>`).join('')}</div>${fs2.length > 1 ? `<div class="gal-mini">${fs2.map((x, i) => `<button data-act="galgo" data-i="${i}" aria-label="Foto ${i + 1}"><img src="${fotoUrl(x, true)}" alt=""></button>`).join('')}</div>` : ''}</div>` : `<div class="pic">${art(p)}</div>`;
  const rvP = p.kind === 'c2c' ? resenasDe(p.seller) : resenasProd(p), rvT = resenasDe(p.seller), avgT = promedio(rvT);
  const vende = p.mine ? '' : `<div class="vende">${t('soldBy')} ${storeLink(p.seller)}${rvT.length ? ` · <span class="stars">★ ${avgT.toFixed(1)}</span> ${t('storeRating')} (${rvT.length})` : ''} · <button class="moq-q" data-act="revstore" data-n="${esc(p.seller)}">${t('storeRevs')} →</button></div>`;
  const bloque = p.mine ? '' : p.kind === 'c2c'
    ? resenasHTML(p.seller, null, { lista: rvP, titulo: t('sellerRevs').replace('{name}', esc(p.seller)), id: 'prevs' })
    : resenasHTML(p.seller, null, { lista: rvP, titulo: t('prodRevs'), id: 'prevs', prod: p.id, nota: puntaje(p).n > rvP.length ? t('showing').replace('{a}', rvP.length).replace('{b}', puntaje(p).n) : '' });
  return `<div class="wrap">${crumbs}<div class="item">${pic}<div>${right}${vende}</div></div>${bloque}</div>`;
};
S.qty = {};

/* ----- cart & checkout ----- */
function totals() {
  const sub = S.cart.reduce((a, l) => a + linePrice(l), 0), grupos = envios(), ship = grupos.reduce((a, x) => a + x.fee, 0);
  return { sub, ship, total: sub + ship, grupos };
}
function sumBox(btn) { const T = totals(); return `<div class="panel"><div class="sum"><span>${t('subtotal')}</span><b class="nowrap">${won(T.sub)}</b></div>${T.grupos.length ? T.grupos.map(x => `<div class="sum"><span>${t('shipLine').replace('{store}', esc(x.store))}${x.falta > 0 ? `<br><span class="small" style="color:var(--ok);font-weight:800">${t('addMore').replace('{n}', won(x.falta))}</span>` : ''}</span><b class="nowrap">${x.fee ? won(x.fee) : t('freeLabel')}</b></div>`).join('') : `<div class="sum"><span>${t('shipping')}</span><b class="nowrap">${t('freeLabel')}</b></div>`}<div class="sum tot"><span>${t('total')}</span><span class="nowrap">${won(T.total)}</span></div>${btn || ''}</div>`; }
V.cart = () => {
  if (!S.cart.length) return `<div class="wrap band"><h1>${t('cartTitle')}</h1><div class="empty"><img src="${img('pako-packing')}" alt="">${t('emptyCart')}<br><a class="btn" style="margin-top:14px" href="#retail">${t('continueShop')}</a></div></div>`;
  return `<div class="wrap band"><h1>${t('cartTitle')}</h1><div class="two" style="margin-top:16px"><div>${S.cart.map(l => {
    const p = find(l.id); if (!p) return '';
    const unit = p.kind === 'b2b' ? tierPrice(p, l.qty) : conOferta(p, p.price), min = p.kind === 'b2b' ? p.moq : 1;
    return `<div class="line"><a class="mini" href="#item-${p.id}" style="overflow:hidden">${thumbHTML(p)}</a><div><a href="#item-${p.id}" style="text-decoration:none;font-weight:800">${esc(nm(p))}</a><div class="small muted">${p.kind === 'b2b' ? t('wholesale') + ' · ' + won(unit) + ' / ' + L(p.unit) : won(unit)}</div>
      <div class="qty" style="margin-top:6px"><button data-act="cq-" data-id="${p.id}" aria-label="−" ${l.qty <= min ? 'disabled' : ''}>−</button><input type="number" value="${l.qty}" readonly aria-label="${t('qty')}"><button data-act="cq+" data-id="${p.id}" aria-label="+">+</button></div></div>
      <div style="text-align:right"><b class="nowrap">${won(unit * l.qty)}</b><br><button class="btn ghost sm" style="margin-top:6px" data-act="rm" data-id="${p.id}">${t('remove')}</button></div></div>`;
  }).join('')}</div>${sumBox(`<button class="btn block" style="margin-top:14px" data-act="tocheckout">${t('checkout')}</button><a class="btn ghost block" style="margin-top:8px" href="#${S.mode}">${t('continueShop')}</a>`)}</div></div>`;
};
V.checkout = () => {
  if (!S.cart.length) return V.cart();
  if (!S.user) { setTimeout(() => needUser(() => go('checkout')), 50); return V.cart(); }
  const u = S.user;
  return `<div class="wrap band"><h1>${t('checkoutTitle')}</h1><form id="payForm" class="two" style="margin-top:16px" novalidate><div>
    <div class="panel"><h3>${t('shipTo')}</h3><div class="grid2"><div><label for="an">${t('fullName')}</label><input id="an" value="${esc(u.name)}" required></div><div><label for="ac">${t('city')}</label><input id="ac" value="Seoul" required></div></div>
      <label for="aa">${t('address')}</label><input id="aa" value="123 Demo-ro, Mapo-gu" required></div>
    <div class="panel" style="margin-top:16px"><h3>${t('payWith')}</h3>
      ${S.cards.map((c, i) => `<label class="paycard"><input type="radio" name="pm" value="${c.id}" ${c.def || (!S.cards.some(x => x.def) && i === 0) ? 'checked' : ''}>${ccIcon(c.brand)}<span><b>${t('paySaved')}</b><br><span class="small muted">${c.brand} •••• ${c.last4} · ${c.exp}${c.country ? ` · 🌐 ${esc(c.country)}` : ''}</span></span></label>`).join('')}
      <label class="paycard"><input type="radio" name="pm" value="kakaopay"><span class="cc kpcc">${KBUBBLE}pay</span><span><b>Kakao Pay</b><br><span class="small muted">${t('kpNote')}</span></span></label>
      <label class="paycard"><input type="radio" name="pm" value="new" ${S.cards.length ? '' : 'checked'}><span class="cc" style="background:var(--mute)">+</span><span><b>${t('payNew')}</b><br><span class="small muted">${t('payNewSub')}</span></span></label>
      <label class="paycard"><input type="radio" name="pm" value="intl"><span class="cc" style="background:#2f4a8a">🌐</span><span><b>${t('payIntl')}</b><br><span class="small muted">${t('payIntlSub')}</span></span></label>
      <div id="newCard" ${S.cards.length ? 'hidden' : ''}>${cardFields()}</div></div></div>
    ${sumBox(`<button class="btn block" style="margin-top:14px">${t('placeOrder')}</button><p class="small muted" style="margin-top:10px">${t('demoBar')}</p>`)}</form></div>`;
};
function ccIcon(b) { const c = { Visa: '#1a1f71', Mastercard: '#eb001b', Amex: '#2e77bb', JCB: '#0b6b3a', UnionPay: '#c8102e' }[b] || '#555'; return `<span class="cc" style="background:${c}">${b === 'Mastercard' ? 'MC' : b.toUpperCase()}</span>`; }
const PAISES = ['United States', 'Uruguay', 'Argentina', 'Brazil', 'Mexico', 'Spain', 'United Kingdom', 'France', 'Germany', 'Italy', 'Japan', 'China', 'Vietnam', 'Thailand', 'Philippines', 'Indonesia', 'India', 'Australia', 'Canada', 'Other'];
function cardFields() { return `<p class="small" style="background:var(--tile);padding:10px 12px;border-radius:12px;margin-top:10px">ⓘ ${t('testCard')}</p>
  <label for="cn">${t('cardNumber')}</label><input id="cn" inputmode="numeric" autocomplete="off" placeholder="4242 4242 4242 4242" maxlength="23">
  <div class="grid2"><div><label for="ce">${t('expiry')}</label><input id="ce" inputmode="numeric" placeholder="12/29" maxlength="5" autocomplete="off"></div><div><label for="cv">${t('cvc')}</label><input id="cv" inputmode="numeric" placeholder="123" maxlength="4" autocomplete="off"></div></div>
  <div id="intlBox" hidden><label for="cctry">${t('cardCountry')}</label><select id="cctry">${PAISES.map(p => `<option>${p}</option>`).join('')}</select><p class="small muted" style="margin-top:6px">${t('intlNote')}</p></div>
  <label for="cnm">${t('nameOnCard')}</label><input id="cnm" autocomplete="off"><label class="check"><input type="checkbox" id="csave" checked> ${t('saveCard')}</label>`; }
function readCard() {
  const n = ($('#cn')?.value || '').replace(/\D/g, ''), e = ($('#ce')?.value || '').trim(), v = ($('#cv')?.value || '').replace(/\D/g, '');
  let sum = 0; for (let i = 0; i < n.length; i++) { let d = +n[n.length - 1 - i]; if (i % 2) { d *= 2; if (d > 9) d -= 9; } sum += d; }
  const m = e.match(/^(\d{2})\/(\d{2})$/), now = new Date(), expOk = m && +m[1] >= 1 && +m[1] <= 12 && (2000 + +m[2] > now.getFullYear() || (2000 + +m[2] === now.getFullYear() && +m[1] >= now.getMonth() + 1));
  if (n.length < 13 || n.length > 19 || sum % 10 || !expOk || v.length < 3) return null;
  const brand = /^4/.test(n) ? 'Visa' : /^5[1-5]|^2[2-7]/.test(n) ? 'Mastercard' : /^3[47]/.test(n) ? 'Amex' : /^35/.test(n) ? 'JCB' : /^62/.test(n) ? 'UnionPay' : 'Card';
  const intl = (document.querySelector('[name=pm]:checked') || {}).value === 'intl';
  return { id: 'k' + Date.now(), brand, last4: n.slice(-4), exp: e, ...(intl ? { country: $('#cctry').value } : {}) }; /* only brand + last 4 are kept, never the full number or CVC */
}

/* ----- trackers (orders, quotes, requests) ----- */
const STEPS = { order: ['st_placed', 'st_preparing', 'st_shipped', 'st_delivered'], quote: ['st_requested', 'st_quoted', 'st_confirmed'], service: ['st_requested', 'st_booked', 'st_completed'] };
const autoStep = (o, max) => Math.min(max, Math.floor((Date.now() - o.created) / 4500));
function track(steps, at) { return `<ol class="track">${steps.map((s, i) => `<li class="${i <= at ? 'done' : ''}">${t(s)}</li>`).join('')}</ol>`; }
V.order = id => {
  const o = S.orders.find(x => x.id === id); if (!o) return V.account();
  const at = autoStep(o, 3);
  return `<div class="wrap band"><div class="panel" style="max-width:760px;margin:0 auto;text-align:center"><img src="${img(at === 3 ? 'pako-thumbs' : 'pako-heart')}" alt="" style="width:150px"><h1>${t('orderPlaced')}</h1><p class="muted" style="margin-top:6px">${t('orderNo')} ${o.id} · ${won(o.total)}</p><p style="margin-top:8px">${t('thanks')}</p>
    <div data-live="order" data-id="${o.id}">${track(STEPS.order, at)}</div>
    <div style="text-align:left">${o.items.map(l => `<div class="sum"><span>${esc(L(l.name))} × ${l.qty}</span><b class="nowrap">${won(l.total)}</b></div>`).join('')}<div class="sum"><span>${t('payWith')}</span><span>${esc(o.pay)}</span></div></div>
    <div class="actions" style="justify-content:center"><a class="btn" href="#account">${t('accTitle')}</a><a class="btn ghost" href="#${S.mode}">${t('continueShop')}</a></div></div></div>`;
};
V.quote = id => {
  const p = find(id); if (!p) return V.home();
  if (!S.user || !S.user.biz) { setTimeout(() => needUser(() => go('quote-' + id), true), 50); return V.item(id); }
  const q = S.qty[id] || p.moq;
  return `<div class="wrap band"><nav class="crumbs"><a href="#item-${id}">← ${esc(nm(p))}</a></nav><div class="two"><form class="panel" id="quoteForm" data-id="${id}"><h1 style="font-size:32px">${t('quoteTitle')}</h1><p class="muted" style="margin-top:6px">${t('supplier')}: ${esc(p.seller)}</p>
    <label for="qq">${t('qty')} (${un(p, 2)})</label><input id="qq" type="number" min="${p.moq}" value="${Math.max(q, p.tiers[1][0])}" required>
    <label for="qt">${t('targetPrice')}</label><input id="qt" type="number" min="0" placeholder="${won(p.tiers[p.tiers.length - 1][1])}">
    <label for="qc">${t('deliveryCity')}</label><input id="qc" value="Seoul" required><label for="qn">${t('notes')}</label><textarea id="qn"></textarea>
    <button class="btn" style="margin-top:14px">${t('sendQuote')}</button></form>
    <div class="panel" style="text-align:center"><img src="${img('mondo-tablet')}" alt="Mondo" style="width:100%;max-width:300px"><p style="font-weight:700;margin-top:8px">${S.lang === 'ko' ? '수량이 많을수록 더 좋은 가격을 받을 수 있어요!' : 'Bigger orders usually get better prices. Ask away!'}</p></div></div></div>`;
};
V.req = id => {
  const p = find(id); if (!p) return V.home();
  if (!S.user) { setTimeout(() => needUser(() => go('request-' + id)), 50); return V.item(id); }
  const food = false, d = new Date(Date.now() + 3 * 864e5), ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return `<div class="wrap band"><nav class="crumbs"><a href="#item-${id}">← ${esc(nm(p))}</a></nav><div class="two"><form class="panel" id="reqForm" data-id="${id}"><h1 style="font-size:32px">${food ? t('foodTitle') : (S.lang === 'ko' ? '서비스 예약' : 'Book this service')}</h1><p class="muted" style="margin-top:6px">${esc(p.seller)}</p>
    <label for="rd">${t('date')}</label><input id="rd" type="date" value="${ds}" min="${ds}" required>
    ${food ? `<label for="rp">${t('portions')}</label><input id="rp" type="number" min="1" value="${p.portions}"><label>${t('pickupDelivery')}</label><div class="pills"><label class="check" style="margin:4px 12px 4px 0"><input type="radio" name="rm" value="pickup" checked> ${t('pickup')}</label><label class="check" style="margin:4px 0"><input type="radio" name="rm" value="delivery"> ${t('delivery')}</label></div>` : ''}
    <label for="rn">${t('notes')}</label><textarea id="rn"></textarea>${food ? `<p class="small muted" style="margin-top:8px">${t('foodNote')}</p>` : ''}
    <button class="btn" style="margin-top:14px">${t('sendRequest')}</button></form>
    <div class="panel" style="text-align:center"><div class="pic" style="aspect-ratio:1.4;overflow:hidden">${thumbHTML(p, false)}</div><p style="font-weight:800;margin-top:10px">${esc(nm(p))}</p><p class="disp" style="font-size:22px">${won(p.price)}</p></div></div></div>`;
};

/* ----- chat ----- */
const REPLIES = { en: ['Hi! Yes, it’s still available 😊', 'I can meet near the subway station after 6 pm.', 'Sounds good! I’ll keep it for you until tomorrow.', 'Thanks for asking! Let me check and get back to you.'], ko: ['안녕하세요! 네, 아직 가능해요 😊', '저녁 6시 이후에 지하철역 근처에서 만날 수 있어요.', '좋아요! 내일까지 예약해 둘게요.', '문의 감사합니다! 확인 후 다시 연락드릴게요.'] };
V.chat = id => {
  const p = find(id); if (!p) return V.home();
  if (!S.user) { setTimeout(() => needUser(() => go('chat-' + id)), 50); return V.item(id); }
  const msgs = S.chats[id] || [];
  return `<div class="wrap band" style="max-width:760px"><nav class="crumbs"><a href="#item-${id}">← ${esc(nm(p))}</a></nav><div class="chat">
    <div class="head"><div class="mini" style="overflow:hidden">${thumbHTML(p)}</div><div><b>${esc(p.seller)}</b><div class="small muted">${esc(nm(p))} · ${won(p.price)}</div></div></div>
    <div class="msgs" id="msgs"><div class="msg sys">${S.lang === 'ko' ? '안전 팁: 공공장소에서 만나고, 거래 전에는 송금하지 마세요. (데모 채팅)' : 'Safety tip: meet in public places and never pay before you see the item. (Demo chat)'}</div>${msgs.map(m => `<div class="msg ${m.me ? 'me' : ''}">${esc(m.txt)}</div>`).join('')}</div>
    <div class="quick">${[t('isAvailable'), t('pickupWhen'), t('offer') + ': ' + won(Math.round(p.price * 0.9 / 1000) * 1000)].map(q => `<button data-act="quick" data-txt="${esc(q)}">${esc(q)}</button>`).join('')}</div>
    <form class="compose" id="chatForm" data-id="${id}"><input id="cmsg" placeholder="${t('typeMsg')}" autocomplete="off" aria-label="${t('typeMsg')}"><button class="btn">${t('send')}</button></form></div></div>`;
};
function sendChat(id, txt) {
  if (!txt.trim()) return;
  (S.chats[id] = S.chats[id] || []).push({ me: true, txt }); save('chats'); render(true);
  setTimeout(() => { const r = REPLIES[S.lang]; const n = S.chats[id].filter(m => !m.me).length; S.chats[id].push({ me: false, txt: r[n % r.length] }); save('chats'); if (location.hash === '#chat-' + id) render(true); }, 1300);
}

/* ----- post ----- */
let postType = 'item';
V.post = () => {
  if (!S.user) { setTimeout(() => needUser(() => go('post')), 50); return catalog('community'); }
  const cats = { item: ['electronics', 'furniture', 'fashion', 'books', 'hobbies', 'baby'], service: ['services'] }[postType];
  const arts = { item: ['box', 'phone', 'sofa', 'book', 'bike', 'lamp', 'shirt', 'guitar'], service: ['chat', 'tools', 'truck', 'book'] }[postType];
  const GUS = ['Gangnam-gu', 'Jongno-gu', 'Mapo-gu', 'Seodaemun-gu', 'Seongdong-gu', 'Yongsan-gu'];
  const cb = (name, v, label, on) => `<label class="check" style="margin:4px 12px 4px 0"><input type="checkbox" name="${name}" value="${v}" ${on ? 'checked' : ''}> ${label}</label>`;
  return `<div class="wrap band" style="max-width:820px"><nav class="crumbs"><a href="#community">← ${t('community')}</a></nav><form class="panel" id="postForm"><div style="display:flex;gap:14px;align-items:center"><img src="${img('pako-packing')}" alt="" style="width:90px"><h1 style="font-size:32px">${t('postTitle')}</h1></div>
    <label>${t('postType')}</label><div class="pills">${['item', 'service'].map(k => `<button type="button" class="pill" data-act="ptype" data-v="${k}" aria-pressed="${postType === k}">${t(k === 'item' ? 'items' : 'services')}</button>`).join('')}</div>
    <p class="small" style="background:var(--tile);padding:10px 12px;border-radius:12px;margin-top:12px">ⓘ ${t('noFoodC2C')}</p>
    <label for="pt">${t('title')}</label><input id="pt" required maxlength="70">
    <div class="grid2"><div><label for="pp">${t('price')} (₩)</label><input id="pp" type="number" min="0" step="1000" required></div><div><label for="pc">${t('category')}</label><select id="pc">${cats.map(c => `<option value="${c}">${catName(c)}</option>`).join('')}</select></div></div>
    ${postType === 'item' ? `<label>${t('condition')}</label><div class="pills"><label class="check" style="margin:4px 12px 4px 0"><input type="radio" name="pcond" value="used" checked> ${t('used')}</label><label class="check" style="margin:4px 0"><input type="radio" name="pcond" value="new"> ${t('new')}</label></div>` : ''}
    <label for="pa">${t('area')}</label><select id="pa">${GUS.map(g => `<option ${g === 'Mapo-gu' ? 'selected' : ''}>${g}</option>`).join('')}</select>
    ${postType === 'item' ? `<label>${t('deliv')}</label><div class="pills">${cb('pdel', 'meet', t('meet'), true)}${cb('pdel', 'ship', t('ship'), false)}</div><div id="pShip" hidden><label>${t('shipping2')}</label><div class="pills"><label class="check" style="margin:4px 12px 4px 0"><input type="radio" name="pfree" value="1" checked> ${t('freeShip')}</label><label class="check" style="margin:4px 0"><input type="radio" name="pfree" value="0"> ${t('shipBuyer').replace('{fee}', '₩')}</label></div><input id="pfee" type="number" min="0" step="500" value="3000" aria-label="${t('shipping2')} ₩" hidden></div>` : `<label>${t('deliv')}</label><div class="pills">${cb('pdel', 'onsite', t('onsite'), true)}${cb('pdel', 'online', t('online'), false)}</div><label>${t('availableDays')}</label><div class="pills">${Object.keys(PG.dayNames).map(d => cb('pday', d, PG.dayNames[d][S.lang === 'ko' ? 1 : 0], WEEKEND.includes(d))).join('')}</div>`}
    <label for="pd">${t('description')}</label><textarea id="pd"></textarea>
    <label class="check"><input type="checkbox" id="pn"> ${t('negotiable')}</label>
    <label>${S.lang === 'ko' ? '대표 이미지' : 'Picture'}</label><div class="pills">${arts.map((a, i) => `<label style="margin:0;cursor:pointer"><input type="radio" name="part" value="${a}" ${i ? '' : 'checked'} style="position:absolute;opacity:0;width:1px"><span class="pick" style="display:grid;width:64px;height:64px;border-radius:14px;background:var(--tile);border:2px solid ${i ? 'var(--line)' : 'var(--acc)'}">${PG.art(a, '#d9993f', '#2e7d6b')}</span></label>`).join('')}</div>
    <button class="btn" style="margin-top:18px">${t('publish')}</button></form></div>`;
};

/* ----- account ----- */
V.account = () => {
  if (!S.user) return `<div class="wrap band"><div class="empty"><img src="${img('pako-wave')}" alt=""><h2>${t('signTitle')}</h2><p style="margin:8px 0 14px">${t('signText')}</p><button class="btn" data-act="signin">${t('signIn')}</button></div></div>`;
  const tabs = ['orders', 'quotes', 'requests', 'listings', 'favourites', 'payments'];
  const none = `<div class="empty"><img src="${img('mondo-sit')}" alt="">${t('noneYet')}</div>`;
  let body = '';
  if (S.accTab === 'orders') body = S.orders.length ? S.orders.slice().reverse().map(o => `<a class="rowcard" href="#order-${o.id}" style="text-decoration:none"><span><b>${t('orderNo')} ${o.id}</b><br><span class="small muted">${o.items.length} × · ${new Date(o.created).toLocaleDateString()}</span></span><span class="chip acc">${t(STEPS.order[autoStep(o, 3)])}</span><b class="nowrap">${won(o.total)}</b></a>`).join('') : none;
  if (S.accTab === 'quotes') body = S.quotes.length ? S.quotes.slice().reverse().map(qq => { const p = find(qq.pid); const at = qq.confirmed ? 2 : autoStep(qq, 1); return `<div class="rowcard"><span><b>${esc(p ? nm(p) : '')}</b><br><span class="small muted">${qq.qty} ${p ? un(p, qq.qty) : ''} · ${esc(qq.city)}</span></span>${at >= 1 ? `<span>${t('quotedPrice')}: <b class="nowrap">${won(qq.price)}</b></span>` : ''}<span class="chip acc">${t(STEPS.quote[at])}</span>${at === 1 ? `<button class="btn sm" data-act="confirmq" data-id="${qq.id}">${t('confirmQuote')}</button>` : ''}</div>`; }).join('') : none;
  if (S.accTab === 'requests') body = S.reqs.length ? S.reqs.slice().reverse().map(r => { const p = find(r.pid); const st = STEPS[r.kind] || STEPS.service; const at = autoStep(r, st.length - 1); return `<div class="rowcard" style="display:block"><b>${esc(p ? nm(p) : '')}</b> <span class="small muted">· ${esc(r.date)}${r.portions ? ' · ' + r.portions + ' ' + t('portions') : ''}</span>${track(st, at)}</div>`; }).join('') : none;
  if (S.accTab === 'listings') body = S.mine.length ? S.mine.map(p => `<div class="rowcard"><span><b>${esc(p.en)}</b><br><span class="small muted">${catName(p.cat)} · ${won(p.price)}</span></span><span class="chip ${p.status === 'pending' ? 'coral' : 'ok'}">${p.status === 'pending' ? (S.lang === 'ko' ? '심사 대기 (데모)' : 'Pending review (demo)') : t('available')}</span>${p.status !== 'pending' ? `<a class="btn ghost sm" href="#item-${p.id}">→</a>` : ''}<button class="btn ghost sm" data-act="delmine" data-id="${p.id}">${t('remove')}</button></div>`).join('') + `<a class="btn" href="#post">+ ${t('postItem')}</a>` : none + `<div style="text-align:center"><a class="btn" href="#post">+ ${t('postItem')}</a></div>`;
  if (S.accTab === 'favourites') { const fs = S.favs.map(find).filter(Boolean); body = fs.length ? `<div class="grid">${fs.map(card).join('')}</div>` : none; }
  if (S.accTab === 'payments') body = `<p class="small muted" style="margin-bottom:12px">${t('cardsNote')}</p>${S.cards.map(c => `<div class="rowcard"><span style="display:flex;gap:10px;align-items:center">${ccIcon(c.brand)}<b>${c.brand} •••• ${c.last4}</b><span class="small muted">${c.exp}</span>${c.def ? `<span class="chip ok">${t('default')}</span>` : ''}</span><span>${c.def ? '' : `<button class="btn ghost sm" data-act="defcard" data-id="${c.id}">${t('default')}</button> `}<button class="btn ghost sm" data-act="rmcard" data-id="${c.id}">${t('remove')}</button></span></div>`).join('')}
    <form class="panel" id="cardForm" style="margin-top:12px;max-width:480px"><h3>${t('addCard')}</h3>${cardFields().replace(/<label class="check">.*?<\/label>/, '')}<button class="btn" style="margin-top:12px">${t('addCard')}</button></form>`;
  return `<div class="wrap band"><div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><div><h1>${t('accTitle')}</h1><p class="muted">${esc(S.user.name)} · ${esc(S.user.email)} ${S.user.google ? `<span class="chip"><span class="gG" aria-hidden="true">G</span> ${t('viaGoogle')}</span>` : ''}${S.user.kakao ? `<span class="chip">${KBUBBLE} ${t('viaKakao')}</span>` : ''} ${S.user.biz ? `<span class="chip ok">✓ ${t('verifiedBiz')}</span>` : ''}</p></div><button class="btn ghost sm" data-act="signout">${t('signOut')}</button></div>
    <div class="tabsbar">${tabs.map(k => `<button class="pill" data-act="acctab" data-v="${k}" aria-pressed="${S.accTab === k}">${t(k)}</button>`).join('')}</div>${body}</div>`;
};

/* ----- reseñas ----- */
/* Reseñas publicadas por la gente (guardadas en internet, las ve todo el mundo).
   misRes: las llaves de las mías (para poder borrarlas) y una copia hasta que aparezcan en el catálogo */
const misRes = () => store.get('misRes', []);
function compartidas() {
  const pub = PG.extra.resenas || [], ids = new Set(pub.map(x => x.id)), mias = misRes();
  const copias = mias.filter(m => !ids.has(m.r.id) && Date.now() - m.ts < 15 * 60e3).map(m => m.r);
  return [...copias, ...pub].map(x => ({ ...x, en: x.text, ko: x.text, mia: mias.some(m => m.r.id === x.id), comp: true }));
}
const resenasDe = name => [...compartidas().filter(x => x.store === name), ...(PG.reviews[name] || [])].sort((x, y) => (x.date < y.date ? 1 : -1));
/** Puntaje y cantidad de reseñas de un producto: las de antes + las que escribe la gente */
function puntaje(p) {
  const fijas = Object.values(PG.reviews).flat().filter(x => x.prod === p.id), nuevas = compartidas().filter(x => x.prod === p.id);
  const base = Math.max(p.reviews || 0, fijas.length), baseR = p.rating || promedio(fijas), n = base + nuevas.length;
  return { n, r: n ? ((baseR * base + nuevas.reduce((s, x) => s + x.stars, 0)) / n).toFixed(1) : '' };
}
const conPuntaje = p => { const z = puntaje(p); return z.n ? `<span class="stars">★ ${z.r}</span> (${z.n})` : `<span class="chip">${t('revNew')}</span>`; };
const estrellas = n => '★'.repeat(n) + '☆'.repeat(5 - n);
const fecha = d => new Date(d + 'T12:00:00').toLocaleDateString(S.lang === 'ko' ? 'ko-KR' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric' });
/** Las reseñas de un producto (de cualquier tienda) y las mías */
const resenasProd = p => [...compartidas().filter(x => x.prod === p.id), ...Object.values(PG.reviews).flat().filter(x => x.prod === p.id)].sort((x, y) => (x.date < y.date ? 1 : -1));
const promedio = rv => (rv.length ? rv.reduce((s, x) => s + x.stars, 0) / rv.length : 0);
function resenasHTML(name, list, o = {}) {
  const rv = o.lista || resenasDe(name), n = rv.length, avg = n ? rv.reduce((s, x) => s + x.stars, 0) / n : 0;
  const barras = [5, 4, 3, 2, 1].map(k => { const c = rv.filter(x => x.stars === k).length; return `<div class="rv-bar"><span>${k}★</span><i><b style="width:${n ? (c / n) * 100 : 0}%"></b></i><span>${c}</span></div>`; }).join('');
  return `<section id="${o.id || 'revs'}" class="panel" style="margin-top:22px"><div class="rowhead" style="margin-bottom:8px"><h2>${o.titulo || t('revTitle')} <span class="muted small">(${n})</span></h2><button class="btn sm" data-act="revwrite" data-n="${esc(name)}" data-p="${o.prod || ''}">✎ ${t('revWrite')}</button></div>${o.nota ? `<p class="small muted" style="margin:-4px 0 10px">${o.nota}</p>` : ''}
    ${n ? `<div class="rv-top"><div class="rv-avg"><b>${avg.toFixed(1)}</b><span class="stars">${estrellas(Math.round(avg))}</span><span class="small muted">${t('basedOn').replace('{n}', n)}</span></div><div class="rv-bars">${barras}</div></div>
    <div class="rv-list">${rv.map(x => { const p = x.prod && find(x.prod); return `<article class="rv"><div class="rv-h"><span class="gav">${esc(x.who[0])}</span><div><b>${esc(x.who)}</b>${x.mia ? ` <span class="chip acc">${t('revYours')}</span>` : ''}<br><span class="stars">${estrellas(x.stars)}</span> <span class="small muted">${fecha(x.date)}${x.verified ? ' · ✓ ' + t('revVerified') : ''}</span></div>${x.comp && (x.mia || localStorage.getItem('pg_tok')) ? `<button class="btn ghost sm" data-act="revdel" data-id="${x.id}">${x.mia ? t('revDel') : t('revDelTeam')}</button>` : ''}</div>
      ${p && !o.prod ? `<a class="small" href="#item-${p.id}" style="color:var(--acc-d);font-weight:700">${esc(nm(p))}</a>` : ''}<p>${esc(S.lang === 'ko' && x.ko ? x.ko : x.en)}</p></article>`; }).join('')}</div>` : `<p class="muted">${t('revNone')}</p>`}</section>`;
}
function escribirResena(name, prodId) {
  const prods = all().filter(p => p.seller === name);
  openModal(`<h2>${t('revWrite')}</h2><p class="muted small" style="margin-top:4px">${esc(name)}</p><form id="revForm" data-n="${esc(name)}"><label>${t('revStars')}</label><div class="rv-stars">${[1, 2, 3, 4, 5].map(v => `<button type="button" data-act="revstar" data-v="${v}" aria-pressed="${v <= 5}" aria-label="${v}">★</button>`).join('')}</div><input type="hidden" id="rvS" value="5">
    ${prods.length ? `<label for="rvP">${t('revProduct')}</label><select id="rvP"><option value="">—</option>${prods.map(p => `<option value="${p.id}" ${p.id === prodId ? 'selected' : ''}>${esc(nm(p))}</option>`).join('')}</select>` : ''}
    <label for="rvT">${t('revText')}</label><textarea id="rvT" maxlength="500" required></textarea><p class="small muted" style="margin-top:10px;background:var(--tile);padding:10px 12px;border-radius:12px">ⓘ ${t('revFormNote')}</p><button class="btn block" id="rvSend" style="margin-top:14px">${t('revSend')}</button></form>`);
}

/** Publica la reseña en internet (el servidor puede tardar en despertar la primera vez) */
async function enviarResena(f, stars, txt) {
  const btn = $('#rvSend'), prod = $('#rvP')?.value || null, p = prod && find(prod);
  const verified = Boolean(p && S.orders.some(o => o.items.some(l => l.name.en === p.en)));
  btn.disabled = true; btn.textContent = t('revSending'); const lento = setTimeout(() => { if (btn.isConnected) btn.textContent = t('revWaking'); }, 4000);
  try {
    const ctl = new AbortController(), corte = setTimeout(() => ctl.abort(), 75000);
    const res = await fetch(PG.api + '/api/resenas', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ store: f.dataset.n, prod, who: S.user.name, stars, text: txt, verified }), signal: ctl.signal });
    clearTimeout(corte); const j = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(j.error || t('revFail'));
    store.set('misRes', [...misRes(), { r: j.resena, llave: j.llave, ts: Date.now() }]);
    closeModal(); toast(t('revThanks')); render(true); setTimeout(() => $(p ? '#prevs' : '#revs')?.scrollIntoView({ behavior: 'smooth' }), 200);
  } catch (e) { toast(e.name === 'AbortError' ? t('revFail') : e.message || t('revFail')); if (btn.isConnected) { btn.disabled = false; btn.textContent = t('revSend'); } }
  finally { clearTimeout(lento); }
}
async function borrarResena(id, b) {
  const m = misRes().find(x => x.r.id === id), tok = localStorage.getItem('pg_tok'); b.disabled = true;
  try {
    const res = await fetch(PG.api + '/api/resenas/' + encodeURIComponent(id), { method: 'DELETE', headers: { 'content-type': 'application/json', ...(tok && !m ? { authorization: 'Bearer ' + tok } : {}) }, body: JSON.stringify({ llave: m?.llave || '' }) });
    if (!res.ok && res.status !== 404) throw new Error((await res.json().catch(() => ({}))).error || t('revFail'));
    store.set('misRes', misRes().filter(x => x.r.id !== id)); PG.extra.resenas = (PG.extra.resenas || []).filter(x => x.id !== id); toast(t('revDeleted')); render(true);
  } catch (e) { b.disabled = false; toast(e.message); }
}

/* ----- store / seller profile ----- */
V.store = sl => {
  const list = all().filter(p => slug(p.seller) === sl && p.status !== 'pending');
  if (!list.length) return V.home();
  const name = list[0].seller, biz = list.some(p => p.kind !== 'c2c'), info = infoDe(name);
  const rv = resenasDe(name), rated = list.filter(p => p.rating || p.rep), avg = rv.length ? (rv.reduce((s, x) => s + x.stars, 0) / rv.length).toFixed(1) : rated.length ? (rated.reduce((a, p) => a + (p.rating || p.rep), 0) / rated.length).toFixed(1) : null, nrev = rv.length || list.reduce((a, p) => a + (p.reviews || 0), 0);
  const where = info?.area || [...new Set(list.map(p => p.area).filter(Boolean))].join(' · ');
  const chat = !biz && list.find(p => p.status !== 'sold');
  const logo = PG.extra.tiendas[name];
  return `<div class="wrap band"><div class="cat-head">${PG.deco(biz ? 'wholesale' : 'community')}${logo ? `<img src="${fotoUrl(logo, true)}" alt="${esc(name)}" style="border-radius:20px;animation:none;aspect-ratio:1;object-fit:cover">` : `<img src="${img(biz ? 'mondo-present' : 'pako-phone')}" alt="">`}
    <div><span class="chip ok">✓ ${t(biz ? 'verifiedBiz' : 'verifiedSeller')}</span><h1 style="font-size:clamp(28px,4vw,40px);margin-top:6px">${esc(name)}</h1>
      <p class="muted" style="margin-top:6px">${info?.kind ? esc(L(info.kind)) + ' · ' : ''}${where ? t('area2') + ': ' + esc(where) : ''}${info?.since ? ' · ' + t('since') + ' ' + info.since : ''}</p>${info?.d ? `<p style="margin-top:8px;max-width:40em">${esc(L(info.d))}</p>` : ''}
      ${avg ? `<p style="margin-top:6px"><span class="stars">★ ${avg}</span> <span class="small muted">(${nrev} ${t('reviews')})</span> <button class="moq-q" data-act="revgo">${t('revSeeAll')} ↓</button></p>` : ''}
      ${chat ? `<a class="btn sm" style="margin-top:10px" href="#chat-${chat.id}">${t('contact')}</a>` : ''}</div></div>
    <h2>${t(biz ? 'productsBy' : 'listingsBy')} <span class="muted small">(${list.length})</span></h2><div class="grid" style="margin-top:14px">${list.map(card).join('')}</div>${resenasHTML(name, list)}</div>`;
};
V.foods = () => {
  const isFood = p => p.food;
  const w = b2bAll().filter(isFood).map(p => ({ ...p, kind: 'b2b' })), rt = b2cAll().filter(isFood).map(p => ({ ...p, kind: 'b2c' }));
  return `<div class="wrap band"><div class="cat-head">${PG.deco('retail')}<img src="${img('pako-bags')}" alt=""><div><h1 style="font-size:clamp(28px,4vw,40px)">${t('intlFoods')}</h1><div class="say">${t('intlFoodsText')}</div></div></div>
    <div class="rowhead"><h2>${t('retail')} · B2C</h2><a class="btn ghost sm" href="#retail">${t('seeAll')}</a></div><div class="grid">${rt.map(card).join('')}</div>
    <div class="rowhead" style="margin-top:28px"><h2>${t('wholesale')} · B2B</h2><a class="btn ghost sm" href="#wholesale">${t('seeAll')}</a></div><div class="grid">${w.map(card).join('')}</div>
    <p class="small muted" style="margin-top:18px">${t('foodNote')}</p></div>`;
};
V.services = () => {
  const l = [...S.mine.filter(p => p.type === 'service'), ...c2cAll().filter(p => p.type === 'service')].map(p => ({ ...p, kind: 'c2c' }));
  return `<div class="wrap band"><div class="cat-head">${PG.deco('community')}<img src="${img('pako-support')}" alt=""><div><h1 style="font-size:clamp(28px,4vw,40px)">${t('localServices')}</h1><div class="say">${t('localServicesText')}</div></div></div>
    <div class="grid">${l.map(card).join('')}</div><div class="actions"><a class="btn" href="#post-service">+ ${t('postService')}</a></div></div>`;
};
V.categories = () => {
  const block = (mode, src) => `<div class="panel" style="margin-top:16px"><h2>${t(mode)} <span class="small muted">${t(mode + 'Tag')}</span></h2><div class="pills" style="margin-top:12px">${catsIn(mode, src).map(c => `<button class="pill" data-act="gocat" data-m="${mode}" data-c="${c}">${catName(c)} <span class="muted">· ${src.filter(p => p.cat === c).length}</span></button>`).join('')}</div></div>`;
  return `<div class="wrap band"><h1>${t('categoriesTitle')}</h1>${block('wholesale', b2bAll())}${block('retail', b2cAll())}${block('community', c2cAll())}</div>`;
};

/* ----- info pages ----- */
const page = (title, picture, html) => `<div class="wrap band"><div class="two"><div class="prose"><h1>${title}</h1>${html}</div><div style="text-align:center"><img src="${img(picture)}" alt="" style="width:100%;max-width:320px"></div></div></div>`;
V.about = () => page(t('about'), 'mondo-laptop', `<p class="lead" style="font-size:18px">${t('aboutText')}</p><p><b>${t('slogan')}</b></p><div class="steps" style="grid-template-columns:1fr">${['wholesale', 'retail', 'community'].map(m => `<a class="rowcard" href="#${m}" style="text-decoration:none"><b>${t(m)} · ${t(m + 'Tag')}</b><span class="muted small">${t(m === 'wholesale' ? 'entryW' : m === 'retail' ? 'entryR' : 'entryC')}</span></a>`).join('')}</div>`);
V.how = () => page(t('howTitle'), 'pako-walk-box', `<div class="steps" style="grid-template-columns:1fr">${[1, 2, 3].map(i => `<div class="step"><b>${i}</b><h3>${t('how' + i)}</h3><p class="muted">${t('how' + i + 't')}</p></div>`).join('')}</div>`);
V.seller = () => page(t('becomeSeller'), 'mondo-pallet', `<p>${t('sellerText')}</p><div class="actions"><button class="btn" data-act="signin">${t('signIn')}</button><a class="btn ghost" href="#post">${t('postItem')}</a></div>`);
V.faq = () => page(t('faqs'), 'pako-support', [1, 2, 3].map(i => `<details class="faq"><summary>${t('faq' + i)}</summary><p>${t('faq' + i + 'a')}</p></details>`).join(''));
V.help = () => page(t('help'), 'pako-support', `<p>${t('helpText')}</p><form id="helpForm" class="panel" style="margin-top:14px"><label for="hn">${t('name')}</label><input id="hn" required><label for="he">${t('email')}</label><input id="he" type="email" required><label for="hm">${t('message')}</label><textarea id="hm" required></textarea><button class="btn" style="margin-top:12px">${t('sendMsg')}</button></form>`);
const POL = { terms: 'terms', privacy: 'privacy', rules: 'rules', payments: 'payPolicy', returns: 'returns', food: 'foodSafety', prohibited: 'prohibited', foodverif: 'foodVerif' };
V.safety = () => page(t('safety'), 'mondo-thumbs', `<p>${t('trustText')}</p><p>${t('foodNote')}</p><div class="actions">${Object.keys(POL).map(k => `<a class="btn ghost sm" href="#policy-${k}">${t(POL[k])}</a>`).join('')}</div>`);
V.policy = k => page(t(POL[k] || 'terms'), 'mondo-sit', `${k === 'prohibited' ? `<p>${t('prohibitedText')}</p>` : ''}${k === 'food' || k === 'foodverif' ? `<p>${t('foodNote')}</p>` : ''}<p>${t('policyText')}</p>`);

/* ================= router ================= */
let liveTimer = null;
function render(keepScroll) {
  const h = location.hash.slice(1) || 'home';
  let html, mode = null, ctx = 'home';
  const m = h.match(/^(item|order|quote|chat|request|policy|store)-(.+)$/);
  if (['wholesale', 'retail', 'community'].includes(h)) { mode = h; ctx = h; html = V[h](); }
  else if (m) {
    const [, kind, id] = m;
    if (kind === 'item') { const p = find(id); if (p) { mode = modeOf(p); ctx = 'item'; } html = V.item(id); }
    else if (kind === 'order') html = V.order(id);
    else if (kind === 'store') { const p = all().find(x => slug(x.seller) === id); if (p) mode = modeOf(p); html = V.store(id); }
    else if (kind === 'quote') { mode = 'wholesale'; html = V.quote(id); }
    else if (kind === 'chat') { mode = 'community'; html = V.chat(id); }
    else if (kind === 'request') { mode = 'community'; html = V.req(id); }
    else html = V.policy(id);
  } else if (h === 'post' || h === 'post-service') { mode = 'community'; if (h === 'post-service') postType = 'service'; html = V.post(); }
  else if (h === 'foods') { mode = 'retail'; html = V.foods(); }
  else if (h === 'services') { mode = 'community'; html = V.services(); }
  else if (V[h] && !['item', 'order', 'quote', 'chat', 'req', 'policy', 'store'].includes(h)) { html = V[h](); ctx = h === 'cart' ? 'cart' : 'home'; }
  else html = V.home();
  if (mode) { S.mode = mode; save('mode'); }
  if (m && m[1] === 'store' && sessionStorage.getItem('verRevs')) { sessionStorage.removeItem('verRevs'); setTimeout(() => $('#revs')?.scrollIntoView({ behavior: 'smooth' }), 300); }
  if (m && m[1] === 'item' && !store.get('ship', false)) { const p = find(m[2]); if (p && p.kind === 'b2c' && (p.free || !envioDe(p.seller).fee)) setTimeout(() => { if (location.hash === '#item-' + p.id && !store.get('ship', false)) explicarEnvio(p); }, 900); }
  if (h === 'wholesale' && !store.get('moq', false) && $('#intro').classList.contains('gone')) setTimeout(() => { if (location.hash === '#wholesale' && !store.get('moq', false)) explicarMoq(); }, 900);
  document.body.dataset.mode = mode || (h === 'home' ? 'home' : S.mode);
  $('#view').innerHTML = html;
  chrome();
  if (!keepScroll) window.scrollTo(0, 0);
  const box = $('#msgs'); if (box) box.scrollTop = box.scrollHeight;
  clearInterval(liveTimer);
  if (h.startsWith('order-') || h === 'account') liveTimer = setInterval(() => { if (h === 'account' && !['orders', 'quotes', 'requests'].includes(S.accTab)) return; if ($('#modal').classList.contains('open')) return; const y = scrollY; $('#view').innerHTML = (h === 'account' ? V.account() : V.order(h.slice(6))); scrollTo(0, y); }, 1500);
  buddyContext(ctx);
}
window.addEventListener('hashchange', () => { closeModal(); if (!intro.classList.contains('gone') && !['', 'home'].includes(location.hash.slice(1))) { introTimers.forEach(clearTimeout); intro.classList.add('gone'); intro.style.display = 'none'; } render(); });

/* ================= events ================= */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act, id = b.dataset.id;
  if (a === 'fav') { e.preventDefault(); e.stopPropagation(); S.favs = S.favs.includes(id) ? S.favs.filter(x => x !== id) : [...S.favs, id]; save('favs'); render(true); return; }
  if (a === 'close') return closeModal();
  if (a === 'filt') { const f = S.f[S.mode]; f[b.dataset.k] = b.dataset.v; if (b.dataset.k === 'type') { f.cat = ''; f.cond = ''; f.deliv = ''; f.avail = ''; } return render(true); }
  if (a === 'clearf') { const f = S.f[S.mode]; Object.keys(f).forEach(k => f[k] = k === 'sort' ? 'pop' : k === 'free' ? false : ''); S.q = ''; $('#q').value = $('#q2').value = ''; return render(true); }
  if (a === 'clearq') { S.q = ''; $('#q').value = $('#q2').value = ''; return render(true); }
  if (a === 'ftoggle') return $('#filters').classList.toggle('open');
  if (a === 'q-' || a === 'q+') { const p = find(id), min = p.kind === 'b2b' ? p.moq : 1; const cur = S.qty[id] || min; const step = p.kind === 'b2b' ? (cur >= 100 ? 10 : 1) : 1; S.qty[id] = Math.max(min, cur + (a === 'q+' ? step : -step)); return render(true); }
  if (a === 'addb2b') return needUser(() => { const p = find(id); addCart(id, S.qty[id] || p.moq); }, true);
  if (a === 'addb2c') return addCart(id, S.qty[id] || 1);
  if (a === 'quote') return needUser(() => go('quote-' + id), true);
  if (a === 'cq-' || a === 'cq+') { const l = S.cart.find(x => x.id === id), p = find(id); l.qty = Math.max(p.kind === 'b2b' ? p.moq : 1, l.qty + (a === 'cq+' ? 1 : -1)); save('cart'); return render(true); }
  if (a === 'rm') { S.cart = S.cart.filter(x => x.id !== id); save('cart'); return render(true); }
  if (a === 'tocheckout') return needUser(() => go('checkout'));
  if (a === 'signin') return needUser(() => render(true));
  if (a === 'signout') { S.user = null; save('user'); return go('home'); }
  if (a === 'google') return elegirGoogle(b.dataset.biz);
  if (a === 'kakao') return elegirKakao(b.dataset.biz);
  if (a === 'kpick') { const c = CUENTAS_K[+b.dataset.i]; S.user = { name: c.name, email: c.email, biz: Boolean(b.dataset.biz), kakao: true }; save('user'); closeModal(); toast(t('viaKakao') + ' ✓'); const fn = pending; pending = null; if (fn) fn(); else render(true); return; }
  if (a === 'kpnum') { if (kpPin.length < 6) kpPin += b.dataset.n; pintarPin(); if (kpPin.length === 6) setTimeout(() => kakaoPay('confirm'), 350); return; }
  if (a === 'kpdel') { kpPin = kpPin.slice(0, -1); pintarPin(); return; }
  if (a === 'kpok') { if (!S.cart.length) return closeModal(); kpPedido = crearPedido('Kakao Pay'); return kakaoPay('done'); }
  if (a === 'gother') { const fn = pending; closeModal(); return needUser(fn || (() => render(true)), Boolean(b.dataset.biz)); }
  if (a === 'gpick') { const c = CUENTAS_G[+b.dataset.i]; S.user = { name: c.name, email: c.email, biz: Boolean(b.dataset.biz), google: true }; save('user'); closeModal(); toast(t('viaGoogle') + ' ✓'); const fn = pending; pending = null; if (fn) fn(); else render(true); return; }
  if (a === 'makebiz') { S.user.biz = true; save('user'); closeModal(); const fn = pending; pending = null; if (fn) fn(); else render(true); return; }
  if (a === 'acctab') { S.accTab = b.dataset.v; return render(true); }
  if (a === 'confirmq') { const qq = S.quotes.find(x => x.id === id); qq.confirmed = true; save('quotes'); toast(t('st_confirmed') + ' ✓'); return render(true); }
  if (a === 'delmine') { S.mine = S.mine.filter(x => x.id !== id); save('mine'); return render(true); }
  if (a === 'rmcard') { S.cards = S.cards.filter(c => c.id !== id); if (S.cards.length && !S.cards.some(c => c.def)) S.cards[0].def = true; save('cards'); return render(true); }
  if (a === 'defcard') { S.cards.forEach(c => c.def = c.id === id); save('cards'); return render(true); }
  if (a === 'ptype') { postType = b.dataset.v; return render(true); }
  if (a === 'quick') { const f = $('#chatForm'); return sendChat(f.dataset.id, b.dataset.txt); }
  if (a === 'replay') return startIntro();
  if (a === 'moq') return explicarMoq(find(b.dataset.id));
  if (a === 'shipx') return explicarEnvio(find(b.dataset.id));
  if (a === 'revstar') { $$('[data-act=revstar]').forEach((x, i) => x.setAttribute('aria-pressed', i < +b.dataset.v)); $('#rvS').value = b.dataset.v; return; }
  if (a === 'revwrite') return needUser(() => escribirResena(b.dataset.n, b.dataset.p));
  if (a === 'revstore') { sessionStorage.setItem('verRevs', '1'); return go('store-' + slug(b.dataset.n)); }
  if (a === 'revdel') { if (!confirm(t('revDelQ'))) return; return borrarResena(b.dataset.id, b); }
  if (a === 'revgo') { $('#' + (b.dataset.to || 'revs'))?.scrollIntoView({ behavior: 'smooth' }); return; }
  if (a === 'moqok') return cerrarMoq();
  if (a === 'galgo') { const g = $('#gal .gal-pista'); g.scrollTo({ left: g.clientWidth * +b.dataset.i, behavior: 'smooth' }); return; }
  if (a === 'gocat') { const f = S.f[b.dataset.m]; f.cat = b.dataset.c; if (b.dataset.m === 'community') f.type = b.dataset.c === 'services' ? 'service' : 'item'; return go(b.dataset.m); }
  if (a === 'bud') return;
});
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); cerrarMoq(); if (!$('#intro').classList.contains('gone')) endIntro('home'); $('#langMenu').classList.remove('open'); } });
document.addEventListener('change', e => {
  const el = e.target;
  if (el.dataset.f) { const f = S.f[S.mode]; f[el.dataset.f] = el.type === 'checkbox' ? el.checked : el.value; return render(true); }
  if (el.name === 'pm') { const nc = $('#newCard'); if (nc) nc.hidden = !['new', 'intl'].includes(el.value); const ib = $('#intlBox'); if (ib) ib.hidden = el.value !== 'intl'; }
  if (el.id === 'qin') { const p = find(el.dataset.id), min = p.kind === 'b2b' ? p.moq : 1; S.qty[p.id] = Math.max(min, parseInt(el.value, 10) || min); if (p.kind === 'b2b' && (parseInt(el.value, 10) || 0) < p.moq) toast(`${t('belowMoq')} ${p.moq} ${un(p, p.moq)}`); render(true); }
  if (el.name === 'pdel' && $('#pShip')) $('#pShip').hidden = !$('[name=pdel][value=ship]').checked;
  if (el.name === 'pfree') $('#pfee').hidden = el.value !== '0';
  if (el.name === 'part') $$('.pick').forEach(s => s.style.borderColor = s.previousElementSibling.checked ? 'var(--acc)' : 'var(--line)');
});
document.addEventListener('input', e => {
  if (e.target.id === 'cn') { const v = e.target.value.replace(/\D/g, '').slice(0, 19); e.target.value = v.replace(/(.{4})/g, '$1 ').trim(); }
  if (e.target.id === 'ce') { let v = e.target.value.replace(/\D/g, '').slice(0, 4); if (v.length > 2) v = v.slice(0, 2) + '/' + v.slice(2); e.target.value = v; }
});
function addCart(id, qty) {
  const l = S.cart.find(x => x.id === id);
  if (l) l.qty += qty; else S.cart.push({ id, qty });
  save('cart'); chrome(); toast(t('added') + ' ✓');
  const p = find(id); buddySay(p.kind === 'b2b' ? 'mondo' : 'pako', p.kind === 'b2b' ? 'mondo-thumbs' : 'pako-thumbs', S.lang === 'ko' ? '좋은 선택이에요! 장바구니에 담았어요.' : 'Great pick! It’s in your cart.', 3500, true);
}
document.addEventListener('submit', e => {
  const f = e.target; e.preventDefault();
  if (f.id === 'searchForm' || f.id === 'searchForm2') {
    S.q = (f.querySelector('input').value || '').trim(); $('#q').value = $('#q2').value = S.q;
    const h = location.hash.slice(1); if (['wholesale', 'retail', 'community'].includes(h)) render(true); else go(S.mode && S.mode !== 'home' ? S.mode : 'retail');
  }
  if (f.id === 'signForm') {
    S.user = { name: $('#sn').value.trim() || 'Demo User', email: $('#se').value.trim() || 'demo@pangea.kr', biz: $('#sb').checked }; save('user'); closeModal();
    const fn = pending; pending = null; if (fn) fn(); else render(true);
  }
  if (f.id === 'payForm') {
    const pm = (f.querySelector('[name=pm]:checked') || {}).value; let pay;
    if (pm === 'kakaopay') return kakaoPay('pin');
    if (pm === 'new' || pm === 'intl') { const c = readCard(); if (!c) return toast(t('invalidCard')); if ($('#csave').checked) { S.cards.forEach(x => x.def = false); c.def = true; S.cards.push(c); save('cards'); } pay = `${c.brand} •••• ${c.last4}${c.country ? ' (' + c.country + ')' : ''}`; }
    else { const c = S.cards.find(x => x.id === pm); pay = `${c.brand} •••• ${c.last4}`; }
    go('order-' + crearPedido(pay));
  }
  if (f.id === 'quoteForm') {
    const p = find(f.dataset.id), qty = Math.max(p.moq, +$('#qq').value || p.moq), target = +$('#qt').value || 0, base = tierPrice(p, qty);
    S.quotes.push({ id: 'Q' + Date.now(), pid: p.id, qty, city: $('#qc').value, created: Date.now(), price: Math.max(target || 0, Math.round(base * 0.94 / 100) * 100) });
    save('quotes'); S.accTab = 'quotes'; toast(t('quoteSent')); go('account');
  }
  if (f.id === 'reqForm') {
    const p = find(f.dataset.id);
    S.reqs.push({ id: 'R' + Date.now(), pid: p.id, kind: 'service', date: $('#rd').value, portions: $('#rp') ? +$('#rp').value : 0, created: Date.now() });
    save('reqs'); S.accTab = 'requests'; go('account');
  }
  if (f.id === 'chatForm') { const i = $('#cmsg'); sendChat(f.dataset.id, i.value); }
  if (f.id === 'postForm') {
    const title = $('#pt').value.trim(), price = +$('#pp').value; if (!title || !price) return toast(S.lang === 'ko' ? '제목과 가격을 입력하세요.' : 'Add a title and a price.');
    const p = { id: 'm' + Date.now(), mine: true, type: postType, cat: $('#pc').value, cond: postType === 'item' ? f.querySelector('[name=pcond]:checked').value : undefined, art: [f.querySelector('[name=part]:checked').value, '#d9993f', '#2e7d6b'], en: title, ko: title, area: $('#pa').value, gu: $('#pa').value, deliv: [...f.querySelectorAll('[name=pdel]:checked')].map(x => x.value), km: 0, price, nego: $('#pn').checked, seller: S.user.name, rep: 0, status: 'available', d: { en: $('#pd').value.trim(), ko: $('#pd').value.trim() } };
    if (postType === 'service') p.days = [...f.querySelectorAll('[name=pday]:checked')].map(x => x.value);
    if (p.deliv.includes('ship')) p.shipFee = f.querySelector('[name=pfree]:checked')?.value === '0' ? Math.max(0, +$('#pfee').value || 0) : 0;
    S.mine.unshift(p); save('mine'); toast(t('posted'));
    go('item-' + p.id);
  }
  if (f.id === 'cardForm') { const c = readCard(); if (!c) return toast(t('invalidCard')); if (!S.cards.length) c.def = true; S.cards.push(c); save('cards'); toast('✓ ' + c.brand + ' •••• ' + c.last4); render(true); }
  if (f.id === 'helpForm') { f.reset(); toast(t('msgSent')); }
  if (f.id === 'revForm') {
    const stars = +$('#rvS').value, txt = $('#rvT').value.trim();
    if (!(stars >= 1 && stars <= 5)) return toast(t('revPick')); if (txt.length < 10) return toast(t('revShort'));
    enviarResena(f, stars, txt);
  }
});

/* language */
$('#langBtn').addEventListener('click', e => { e.stopPropagation(); const m = $('#langMenu'); m.classList.toggle('open'); $('#langBtn').setAttribute('aria-expanded', m.classList.contains('open')); });
$('#langMenu').addEventListener('click', e => { const b = e.target.closest('[data-lang]'); if (!b) return; S.lang = b.dataset.lang; save('lang'); $('#langMenu').classList.remove('open'); introText(); render(true); });
document.addEventListener('click', e => { if (!e.target.closest('.lang')) $('#langMenu').classList.remove('open'); });

/* ================= mini guide (buddy) ================= */
const bud = $('#buddy');
let budTimer = null, lastPeek = 0, budCtx = 'home', idleTimer = null, peekCount = 0;
function budImgs(g) { return g === 'mondo' ? { peek: 'mondo-wave', talk: 'mondo-present', help: 'mondo-laptop' } : { peek: 'pako-wave', talk: 'pako-support', help: 'pako-support' }; }
function buddySay(g, pose, txt, dur, force) {
  if (S.buddyOff || !$('#intro').classList.contains('gone')) return;
  if (!force && Date.now() - lastPeek < 40000) return;
  lastPeek = Date.now();
  $('#budImg').src = img(pose); $('#budImg').alt = g === 'mondo' ? 'Mondo' : 'Pako';
  $('#budTxt').textContent = txt; bud.classList.remove('menuopen'); bud.classList.add('out'); bud.classList.remove('peek');
  clearTimeout(budTimer); budTimer = setTimeout(buddyRest, dur || 6000);
}
function buddyRest() { if (S.buddyOff) return; bud.classList.remove('out', 'menuopen'); bud.classList.add('peek'); $('#budImg').src = img(budImgs(guideFor(S.mode)).peek); }
function buddyContext(ctx) {
  budCtx = ctx; clearTimeout(idleTimer); clearTimeout(budTimer);
  if (location.hash === '#admin') { bud.className = ''; return; } // en el panel no asoma
  if (S.buddyOff || !$('#intro').classList.contains('gone')) { bud.className = ''; return; }
  const g = guideFor(document.body.dataset.mode === 'home' ? 'retail' : S.mode);
  $('#budImg').src = img(budImgs(g).peek); bud.classList.remove('out', 'menuopen'); bud.classList.add('peek');
  $('#budHide').textContent = t('buddyHide');
  const lines = PG.buddyLines[S.lang][ctx] || PG.buddyLines[S.lang].home;
  if (peekCount < 6) idleTimer = setTimeout(() => { peekCount++; buddySay(g, budImgs(g).talk, lines[Math.floor(Math.random() * lines.length)], 6500); }, ctx === 'item' ? 12000 : 5000);
}
$('#budBtn').addEventListener('click', () => {
  if (bud.classList.contains('menuopen')) return buddyRest();
  const g = guideFor(document.body.dataset.mode === 'home' ? 'retail' : S.mode);
  clearTimeout(budTimer); $('#budImg').src = img(budImgs(g).help); $('#budTxt').textContent = t('buddyHelp');
  const acts = [['a_cart', '#cart'], g === 'mondo' ? ['a_quote', '#faq'] : ['a_post', '#post'], ['a_help', '#help'], ['a_switch', g === 'mondo' ? '#retail' : '#wholesale']];
  $('#budMenu').innerHTML = acts.map(([k, h]) => `<button data-h="${h}">${t(k)}</button>`).join('');
  bud.classList.remove('peek'); bud.classList.add('out', 'menuopen');
});
$('#budMenu').addEventListener('click', e => { const b = e.target.closest('[data-h]'); if (b) { buddyRest(); go(b.dataset.h.slice(1)); } });
$('#budX').addEventListener('click', buddyRest);
$('#budHide').addEventListener('click', () => { S.buddyOff = true; bud.className = ''; toast(t('buddyOff')); });
$('#guideBtn').addEventListener('click', () => { S.buddyOff = false; lastPeek = 0; buddyContext(budCtx); const g = guideFor(S.mode); buddySay(g, budImgs(g).talk, t('buddyHello'), 5000, true); });
$('#replayBtn').addEventListener('click', () => startIntro());
/* remind about the cart when leaving it with items */
let prevCtx = '';
window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (prevCtx === 'cart' && !['cart', 'checkout'].includes(h) && !h.startsWith('order-')) setTimeout(() => { const n = location.hash.slice(1); if (S.cart.length && !['cart', 'checkout'].includes(n) && !n.startsWith('order-')) buddySay(guideFor(S.mode), 'pako-heart', PG.buddyLines[S.lang].cart[0], 4500, true); }, 2500); prevCtx = budCtx; });

/* ================= intro ================= */
const intro = $('#intro');
const swapTo = (el, pose) => { el.src = img(pose); el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap'); };
function introText() {
  $('#skipBtn').textContent = t('skip') + ' →'; $('#iTitle').textContent = t('meetGuides'); $('#iSub').textContent = t('chooseGuide');
  $('#rM').textContent = t('mondoRole'); $('#rP').textContent = t('pakoRole');
  $('#cW').textContent = t('goWholesale'); $('#cR').textContent = t('goRetail'); $('#cC').textContent = t('goCommunity');
  $('#bM').textContent = t('mondoHi'); $('#bP').textContent = t('pakoHi'); $('#browseBtn').textContent = t('justBrowse');
}
let introTimers = [];
function startIntro() {
  introTimers.forEach(clearTimeout); introTimers = [];
  introText(); bud.className = '';
  if (!$('#ibg').innerHTML) $('#ibg').innerHTML = PG.bgMap({ parcels: 8 }) + PG.skyline();
  const gM = $('#gM'), gP = $('#gP'), iM = $('#imgM'), iP = $('#imgP');
  [gM, gP].forEach(g => g.className = 'guide ' + (g === gM ? 'm' : 'p'));
  $$('.mwrap').forEach(w => w.classList.remove('idle'));
  iM.src = img('mondo-walk-bags'); iP.src = img('pako-walk-box'); iP.style.transform = 'scaleX(-1)';
  $('#ipath').innerHTML = '';
  const fl = $$('.float', intro); fl.forEach(x => x.remove());
  [['box', 6, 30], ['leaf', 90, 30], ['box', 88, 64], ['leaf', 8, 70], ['box', 30, 40]].forEach(([k, x, y], i) => { const d = document.createElement('i'); d.className = 'float ' + k; d.style.cssText = `left:${x}%;top:${y}%;animation-delay:${-i * 1.3}s`; intro.appendChild(d); });
  intro.classList.remove('gone'); intro.style.display = 'flex';
  const T = (fn, ms) => introTimers.push(setTimeout(fn, ms));
  T(() => { gM.classList.add('in'); gP.classList.add('in'); }, 80);
  T(() => { iP.style.transform = ''; swapTo(iM, 'mondo-wave'); swapTo(iP, 'pako-wave'); $$('.mwrap').forEach(w => w.classList.add('idle')); }, 1350);
  T(() => { gM.classList.add('ready'); gP.classList.add('ready'); $('#bM').classList.add('on'); }, 1700);
  T(() => { $('#bM').classList.remove('on'); $('#bP').classList.add('on'); }, 5000);
  T(() => { $('#bP').classList.remove('on'); }, 8600);
  $('#skipBtn').focus({ preventScroll: true });
}
function hoverGuide(which, on) {
  if (!$('#gM').classList.contains('ready') || $('.guide.go') || $('.guide.leave')) return;
  const im = which === 'm' ? $('#imgM') : $('#imgP'), b = which === 'm' ? $('#bM') : $('#bP'), o = which === 'm' ? $('#bP') : $('#bM');
  const w = im.closest('.mwrap');
  if (on) { swapTo(im, which === 'm' ? 'mondo-thumbs' : 'pako-thumbs'); b.classList.add('on'); o.classList.remove('on'); w.classList.add('hola'); }
  else { swapTo(im, which === 'm' ? 'mondo-wave' : 'pako-wave'); b.classList.remove('on'); w.classList.remove('hola'); }
}
['m', 'p'].forEach(w => {
  const el = $('#mw' + w.toUpperCase());
  el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hoverGuide(w, true); }); el.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') hoverGuide(w, false); });
  el.addEventListener('click', e => { if (e.pointerType === 'mouse') return; const b = w === 'm' ? $('#bM') : $('#bP'); hoverGuide(w, !b.classList.contains('on')); });
});
$('#iscene').addEventListener('pointermove', e => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const r = $('#iscene').getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
  [$('#imgM'), $('#imgP')].forEach(i => i.style.transform = `rotateY(${x * 22}deg) rotateX(${-y * 8}deg)`);
});
$('#iscene').addEventListener('pointerleave', () => { $('#imgM').style.transform = $('#imgP').style.transform = ''; });
$$('#intro [data-go]').forEach(b => b.addEventListener('click', () => {
  const mode = b.dataset.go, mine = mode === 'wholesale' ? $('#gM') : $('#gP'), other = mode === 'wholesale' ? $('#gP') : $('#gM');
  introTimers.forEach(clearTimeout); $('#bM').classList.remove('on'); $('#bP').classList.remove('on');
  const im = mine.querySelector('img'); im.style.transform = '';
  swapTo(im, mode === 'wholesale' ? 'mondo-walk-bags' : mode === 'retail' ? 'pako-bags' : 'pako-walk-box');
  swapTo(other.querySelector('img'), other === $('#gM') ? 'mondo-wave' : 'pako-wave');
  mine.style.setProperty('--gx', mode === 'wholesale' ? '110vw' : '-110vw');
  if (mode === 'community') im.style.transform = 'scaleX(-1)';
  other.classList.add('leave'); setTimeout(() => mine.classList.add('go'), 350);
  setTimeout(() => endIntro(mode), 1300);
}));
function endIntro(route) {
  introTimers.forEach(clearTimeout);
  intro.classList.add('gone'); S.introSeen = true; save('introSeen'); store.set('intro', true);
  setTimeout(() => { intro.style.display = 'none'; }, 650);
  if ((location.hash.slice(1) || 'home') === route) render(); else location.hash = route;
  setTimeout(() => { const g = guideFor(route === 'home' ? 'retail' : route); buddySay(g, budImgs(g).talk, route === 'home' ? t('buddyHello') : PG.buddyLines[S.lang][route][0], 6000, true); }, 1200);
}
$('#skipBtn').addEventListener('click', () => endIntro(location.hash.slice(1) || 'home'));
$('#browseBtn').addEventListener('click', () => endIntro('home'));

/* ================= para el panel (panel.js) ================= */
window.PGX = { S, V, t, L, esc, won, img, render, go, toast, all, find, art, nm, catName, orig, paisEn, modeOf, fotosDe, fotoUrl, thumbHTML, slug, storeLink, b2bAll, b2cAll, c2cAll, infoDe, envioDe, EXTRA0, openModal, closeModal, cargarExtra };

/* ================= start ================= */
introText();
/* la intro sale cada vez que alguien entra al link (no si el link va directo a un producto o sección) */
if (['', 'home'].includes(location.hash.slice(1))) { startIntro(); render(); }
else { intro.classList.add('gone'); intro.style.display = 'none'; render(); }
cargarExtra();
}
