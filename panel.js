/* =====================================================================
   PANGEA · Panel del equipo (#admin): entrar, subir fotos de productos,
   cargar productos nuevos y la foto de cada tienda.
   Las fotos van directo a Cloudinary; el servidor (PG.api) solo da permiso y guarda la lista.
   ===================================================================== */
{
const X = window.PGX, { S, V, esc, won, render, go, toast, find, catName, fotoUrl, fotosDe, thumbHTML } = X;
const $ = (s, r = document) => r.querySelector(s);
const API = PG.api;
const tok = { get: () => localStorage.getItem('pg_tok'), set: (v) => (v ? localStorage.setItem('pg_tok', v) : localStorage.removeItem('pg_tok')) };
let yo = JSON.parse(localStorage.getItem('pg_yo') || 'null');
const P = { tab: 'fotos', prod: null, q: '', modo: 'b2b', edit: null, sube: null };

/* ---------- llamadas al servidor (con aviso si está despertando) ---------- */
async function api(m, url, body) {
  const lento = setTimeout(() => toast('Despertando el servidor… puede tardar hasta un minuto la primera vez.'), 2500);
  try {
    const r = await fetch(API + url, { method: m, headers: { 'content-type': 'application/json', ...(tok.get() ? { authorization: 'Bearer ' + tok.get() } : {}) }, body: body && JSON.stringify(body) });
    const j = r.status === 204 ? null : await r.json().catch(() => null);
    if (r.status === 401 && url !== '/api/entrar') { salir(); throw new Error('Entrá de nuevo.'); }
    if (!r.ok) throw new Error(j?.error || 'Algo falló. Probá de nuevo.');
    return j;
  } catch (e) { throw e.message === 'Failed to fetch' ? new Error('Sin conexión con el servidor.') : e; } finally { clearTimeout(lento); }
}
const refrescar = async () => { PG.extra = { fotos: {}, nuevos: [], tiendas: {}, ...(await api('GET', '/api/catalogo')) }; };
function salir() { tok.set(null); yo = null; localStorage.removeItem('pg_yo'); }

/* ---------- achicar en el celular antes de subir: hasta 2000 px, WebP de buena calidad ---------- */
async function achicar(file) {
  const bmp = await createImageBitmap(file).catch(() => null);
  if (!bmp) throw new Error('Ese archivo no es una foto.');
  const k = Math.min(1, 2000 / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  const b = await new Promise((ok) => c.toBlob(ok, 'image/webp', 0.88));
  return b && b.type === 'image/webp' ? b : await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.9));
}
async function subirFoto(file) {
  const [blob, p] = await Promise.all([achicar(file), api('POST', '/api/permiso')]);
  const f = new FormData(); for (const k in p.datos) f.append(k, p.datos[k]); f.append('file', blob, 'foto');
  const r = await fetch(p.url, { method: 'POST', body: f }).then((x) => x.json()).catch(() => ({}));
  if (!r.public_id) throw new Error(r.error?.message || 'Cloudinary no aceptó la foto.');
  return { public_id: r.public_id, version: r.version, signature: r.signature, width: r.width, height: r.height };
}
/** Sube varias, de a 2, mostrando el avance */
async function subirVarias(files, alSubir) {
  const cola = [...files]; let ok = 0, mal = 0, motivo = '';
  P.sube = { total: cola.length, ok: 0 }; render(true);
  const uno = async () => { for (let x = cola.shift(); x; x = cola.shift()) { try { await alSubir(await subirFoto(x)); ok++; } catch (e) { mal++; motivo = e.message; if (/(\d{1,2}) fotos/.test(motivo)) cola.length = 0; } P.sube = { total: files.length, ok: ok + mal }; render(true); } };
  await Promise.all([uno(), uno()]);
  P.sube = null; await refrescar().catch(() => {}); render(true);
  toast(mal ? `${ok} subidas · ${mal} no: ${motivo}` : ok === 1 ? 'Foto subida ✓' : `${ok} fotos subidas ✓`);
}

/* ---------- pantallas ---------- */
const quien = (u) => (u === yo?.u ? 'vos' : u);
const MODO = { b2b: 'Wholesale', b2c: 'Retail', c2c: 'Community' };
const todos = () => [...X.b2bAll().map((p) => ({ ...p, kind: 'b2b' })), ...X.b2cAll().map((p) => ({ ...p, kind: 'b2c' })), ...X.c2cAll().map((p) => ({ ...p, kind: 'c2c' }))];

V.admin = () => {
  if (!API) return `<div class="wrap band"><div class="panel">Falta configurar el servidor del panel.</div></div>`;
  if (!tok.get()) return `<div class="wrap band" style="max-width:460px"><form class="panel" id="admLogin"><img src="img/mondo-laptop.webp" alt="" style="width:130px;display:block;margin:0 auto"><h1 style="text-align:center;font-size:30px">Panel del equipo</h1>
    <p class="muted" style="text-align:center;margin-top:6px">Para subir fotos y cargar productos.</p>
    <label for="au">Usuario</label><input id="au" autocomplete="username" autocapitalize="none" required><label for="ac">Clave</label><input id="ac" type="password" autocomplete="current-password" required>
    <button class="btn block" style="margin-top:16px">Entrar</button></form></div>`;
  const tabs = [['fotos', '📷 Fotos de productos'], ['nuevos', '＋ Productos nuevos'], ['tiendas', '🏪 Tiendas']];
  const cuerpo = P.tab === 'fotos' ? (P.prod ? editorFotos(P.prod) : listaFotos()) : P.tab === 'nuevos' ? nuevos() : tiendas();
  return `<div class="wrap band"><div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><div><h1 style="font-size:clamp(28px,4vw,40px)">Panel del equipo</h1><p class="muted">${esc(yo?.n || '')}</p></div><button class="btn ghost sm" data-adm="salir">Salir</button></div>
    <div class="tabsbar">${tabs.map(([k, n]) => `<button class="pill" data-adm="tab" data-v="${k}" aria-pressed="${P.tab === k}">${n}</button>`).join('')}</div>${cuerpo}</div>`;
};

function listaFotos() {
  const q = P.q.trim().toLowerCase(), l = todos().filter((p) => !q || (p.en + ' ' + (p.ko || '') + ' ' + p.seller).toLowerCase().includes(q));
  const sin = l.filter((p) => !fotosDe(p).length).length;
  return `<p class="muted">Tocá un producto para subirle fotos. La primera es la que se ve en las tarjetas. ${sin ? `<b>${sin} todavía sin foto.</b>` : ''}</p>
    <input id="admQ" type="search" placeholder="Buscar producto o vendedor…" value="${esc(P.q)}" style="margin:12px 0">
    ${['b2b', 'b2c', 'c2c'].map((k) => { const g = l.filter((p) => p.kind === k); return g.length ? `<h3 style="margin:16px 0 8px">${MODO[k]} <span class="muted small">(${g.length})</span></h3>${g.map((p) => `<button class="rowcard adm-row" data-adm="prod" data-id="${p.id}" style="width:100%;text-align:left;cursor:pointer"><span class="adm-th">${thumbHTML(p)}</span><span style="flex:1"><b>${esc(p.en)}</b>${p.nuevo ? ' <span class="chip acc">nuevo</span>' : ''}<br><span class="small muted">${esc(p.seller)}</span></span><span class="chip ${fotosDe(p).length ? 'ok' : ''}">${fotosDe(p).length} 📷</span></button>`).join('')}` : ''; }).join('')}`;
}

function editorFotos(id) {
  const p = find(id); if (!p) { P.prod = null; return listaFotos(); }
  const fs = fotosDe(p);
  return `<nav class="crumbs"><button class="btn ghost sm" data-adm="volver">← Todos los productos</button></nav>
    <div class="panel"><div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><span class="adm-th" style="width:64px;height:64px">${thumbHTML(p)}</span><div style="flex:1"><h2 style="font-size:24px">${esc(p.en)}</h2><p class="small muted">${MODO[p.kind]} · ${esc(p.seller)} · <a href="#item-${p.id}">ver en la página →</a></p></div></div>
    <label class="btn" style="margin-top:14px;cursor:pointer">${P.sube ? `Subiendo ${P.sube.ok + 1} de ${P.sube.total}…` : '📷 Subir fotos'}<input type="file" accept="image/*" multiple hidden id="admFile" ${P.sube ? 'disabled' : ''}></label>
    <p class="small muted" style="margin-top:8px">Hasta 8 por producto. Subí la foto original del celular (no por WhatsApp): mínimo 1200 px. Buena luz, el producto centrado y fondo limpio.</p></div>
    ${fs.length ? `<div class="adm-fotos">${fs.map((x, i) => `<figure class="${i ? '' : 'prin'}"><img src="${fotoUrl(x, true)}" alt="Foto ${i + 1}" loading="lazy"><figcaption><span class="small">${i ? '' : '★ Principal · '}${x.ancho ? `<span style="${Math.max(x.ancho, x.alto) < 1200 ? 'color:var(--coral-d);font-weight:800' : ''}">${x.ancho}×${x.alto}${Math.max(x.ancho, x.alto) < 1200 ? ' · chica, se puede ver borrosa' : ''}</span> · ` : ''}por ${esc(quien(x.por))}</span>
      <span class="adm-acts">${i ? `<button class="btn ghost sm" data-adm="principal" data-i="${i}">★ Principal</button><button class="btn ghost sm" data-adm="izq" data-i="${i}" aria-label="Mover antes">←</button>` : ''}${i < fs.length - 1 ? `<button class="btn ghost sm" data-adm="der" data-i="${i}" aria-label="Mover después">→</button>` : ''}<button class="btn ghost sm" data-adm="sacar" data-i="${i}">Borrar</button></span></figcaption></figure>`).join('')}</div>` : `<div class="empty">Todavía no tiene fotos.</div>`}`;
}

const CATS = { b2b: ['food', 'snacks', 'supplies', 'home', 'fashion', 'beauty', 'accessories'], b2c: ['food', 'snacks', 'supplies', 'home', 'fashion', 'beauty', 'accessories'], c2c: ['electronics', 'furniture', 'fashion', 'books', 'hobbies', 'baby', 'services'] };
function nuevos() {
  const e = P.edit ? PG.extra.nuevos.find((x) => x.id === P.edit) : null, m = e ? e.modo : P.modo, v = (k, d = '') => esc(e ? (k.split('.').reduce((a, x) => a?.[x], e) ?? d) : d);
  const lista = PG.extra.nuevos.slice().reverse();
  const campo = (id, label, val, attrs = '') => `<div><label for="np-${id}">${label}</label><input id="np-${id}" value="${val}" ${attrs}></div>`;
  const food = (m !== 'c2c') ? `<div id="npFood" ${['food', 'snacks'].includes(e?.cat || CATS[m][0]) ? '' : 'hidden'}><h3 style="margin-top:16px">Datos del alimento</h3>${campo('ing', 'Ingredientes', v('food.ing.en'))}${campo('al', 'Alérgenos (o “None declared”)', v('food.al.en'))}<div class="grid2">${campo('store', 'Conservación', v('food.store.en'))}${campo('shelf', 'Vencimiento (ej. 12 months)', v('food.shelf.en'))}</div></div>` : '';
  return `<div class="two"><form class="panel" id="admNuevo"><h2 style="font-size:24px">${e ? 'Editar producto' : 'Producto nuevo'}</h2>
    ${e ? '' : `<label>Dónde va</label><div class="pills">${Object.entries(MODO).map(([k, n]) => `<button type="button" class="pill" data-adm="nmodo" data-v="${k}" aria-pressed="${m === k}">${n}</button>`).join('')}</div>`}
    <div class="grid2">${campo('en', 'Nombre (inglés)', v('en'), 'required maxlength="80"')}${campo('ko', 'Nombre (coreano, opcional)', v('ko'), 'maxlength="80"')}</div>
    <div class="grid2"><div><label for="np-cat">Categoría</label><select id="np-cat">${CATS[m].map((c) => `<option value="${c}" ${e?.cat === c ? 'selected' : ''}>${catName(c)}</option>`).join('')}</select></div>${campo('seller', m === 'c2c' ? 'Vendedor (nombre)' : 'Tienda / proveedor', v('seller'), 'required maxlength="50"')}</div>
    <div class="grid2">${campo('price', m === 'b2b' ? 'Precio por unidad (₩)' : 'Precio (₩)', v('price'), 'type="number" min="0" required')}${m === 'b2b' ? campo('moq', 'Pedido mínimo', v('moq', '10'), 'type="number" min="1" required') : m === 'b2c' ? campo('origin', 'Origen (código, ej. UY, KR)', v('origin'), 'maxlength="2"') : campo('area', 'Zona (ej. Mapo-gu)', v('area', 'Mapo-gu'), 'required')}</div>
    ${m === 'b2b' ? `<div class="grid2">${campo('unit', 'Unidad (ej. box, bag)', v('unit.en', 'box'), 'required')}${campo('origin', 'Origen (código)', v('origin'), 'maxlength="2"')}</div>` : ''}
    ${m === 'b2c' ? `<label class="check"><input type="checkbox" id="np-free" ${e?.free ? 'checked' : ''}> Envío gratis</label>` : ''}
    ${m === 'c2c' ? `<label class="check"><input type="checkbox" id="np-new" ${e?.cond === 'new' ? 'checked' : ''}> Es nuevo (si no, usado)</label><label class="check"><input type="checkbox" id="np-nego" ${e?.nego ? 'checked' : ''}> Precio negociable</label><p class="small muted">En Community no se vende comida.</p>` : ''}
    <label for="np-den">Descripción (inglés)</label><textarea id="np-den" maxlength="500">${v('d.en')}</textarea><label for="np-dko">Descripción (coreano, opcional)</label><textarea id="np-dko" maxlength="500">${v('d.ko')}</textarea>
    ${food}
    <div class="actions"><button class="btn">${e ? 'Guardar cambios' : 'Crear producto'}</button>${e ? `<button type="button" class="btn ghost" data-adm="ncancel">Cancelar</button><button type="button" class="btn ghost" data-adm="nborrar" data-id="${e.id}">Borrar producto</button>` : ''}</div>
    <p class="small muted" style="margin-top:8px">Después de crearlo, subile fotos en “Fotos de productos”.</p></form>
    <div class="panel"><h3>Cargados por el equipo (${lista.length})</h3>${lista.length ? lista.map((p) => `<div class="rowcard" style="margin-top:8px"><span class="adm-th">${thumbHTML(p)}</span><span style="flex:1"><b>${esc(p.en)}</b><br><span class="small muted">${MODO[p.modo]} · ${won(p.price)} · por ${esc(quien(p.por))}</span></span><button class="btn ghost sm" data-adm="nedit" data-id="${p.id}">Editar</button><button class="btn ghost sm" data-adm="prod" data-id="${p.id}">📷</button></div>`).join('') : '<p class="muted" style="margin-top:8px">Todavía ninguno.</p>'}</div></div>`;
}

function tiendas() {
  const nombres = [...new Set(todos().filter((p) => p.kind !== 'c2c').map((p) => p.seller))].sort();
  return `<p class="muted">El logo o una foto de cada tienda. Se ve en su perfil.</p>${nombres.map((n) => { const f = PG.extra.tiendas[n]; return `<div class="rowcard"><span class="adm-th">${f ? `<img src="${fotoUrl(f, true)}" alt="" style="width:100%;height:100%;object-fit:cover">` : '🏪'}</span><span style="flex:1"><b>${esc(n)}</b>${f ? `<br><span class="small muted">por ${esc(quien(f.por))}</span>` : ''}</span><label class="btn ghost sm" style="cursor:pointer">${f ? 'Cambiar' : 'Subir foto'}<input type="file" accept="image/*" hidden data-tienda="${esc(n)}"></label>${f ? `<button class="btn ghost sm" data-adm="tsacar" data-n="${esc(n)}">Sacar</button>` : ''}<a class="btn ghost sm" href="#store-${X.slug(n)}">Ver</a></div>`; }).join('')}`;
}

/* ---------- acciones ---------- */
const hacer = async (fn, ok) => { try { await fn(); if (ok) toast(ok); } catch (e) { toast(e.message); } render(true); };
const ordenar = (id, fn) => hacer(async () => { const l = fotosDe(find(id)).map((x) => x.id); fn(l); await api('PUT', `/api/productos/${id}/fotos`, { orden: l }); await refrescar(); });
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-adm]'); if (!b) return;
  const a = b.dataset.adm, i = +b.dataset.i;
  if (a === 'salir') { salir(); return render(); }
  if (a === 'tab') { P.tab = b.dataset.v; P.prod = null; P.edit = null; return render(); }
  if (a === 'prod') { P.tab = 'fotos'; P.prod = b.dataset.id; window.scrollTo(0, 0); return render(); }
  if (a === 'volver') { P.prod = null; return render(); }
  if (a === 'principal') return ordenar(P.prod, (l) => l.unshift(...l.splice(i, 1)));
  if (a === 'izq') return ordenar(P.prod, (l) => l.splice(i - 1, 0, ...l.splice(i, 1)));
  if (a === 'der') return ordenar(P.prod, (l) => l.splice(i + 1, 0, ...l.splice(i, 1)));
  if (a === 'sacar') { if (!confirm('¿Borrar esta foto?')) return; return ordenar(P.prod, (l) => l.splice(i, 1)); }
  if (a === 'nmodo') { P.modo = b.dataset.v; return render(true); }
  if (a === 'nedit') { P.edit = b.dataset.id; window.scrollTo(0, 0); return render(); }
  if (a === 'ncancel') { P.edit = null; return render(); }
  if (a === 'nborrar') { if (!confirm('¿Borrar este producto y sus fotos?')) return; return hacer(async () => { await api('DELETE', '/api/productos/' + b.dataset.id); P.edit = null; await refrescar(); }, 'Producto borrado'); }
  if (a === 'tsacar') { if (!confirm('¿Sacar la foto de esta tienda?')) return; return hacer(async () => { await api('PUT', '/api/tiendas/' + encodeURIComponent(b.dataset.n), {}); await refrescar(); }, 'Foto sacada'); }
});
document.addEventListener('change', (e) => {
  const el = e.target;
  if (el.id === 'admFile' && el.files.length) { const id = P.prod, files = [...el.files]; el.value = ''; subirVarias(files, (r) => api('POST', `/api/productos/${id}/fotos`, r)); }
  if (el.dataset?.tienda && el.files.length) { const n = el.dataset.tienda, file = el.files[0]; el.value = ''; hacer(async () => { await api('PUT', '/api/tiendas/' + encodeURIComponent(n), await subirFoto(file)); await refrescar(); }, 'Foto de la tienda lista ✓'); }
  if (el.id === 'np-cat') { const f = $('#npFood'); if (f) f.hidden = !['food', 'snacks'].includes(el.value); }
});
document.addEventListener('input', (e) => { if (e.target.id === 'admQ') { P.q = e.target.value; const pos = e.target.selectionStart; render(true); const q = $('#admQ'); q.focus(); q.setSelectionRange(pos, pos); } });
document.addEventListener('submit', async (e) => {
  const f = e.target;
  if (f.id === 'admLogin') { e.preventDefault(); e.stopImmediatePropagation(); try { const r = await api('POST', '/api/entrar', { usuario: $('#au').value, clave: $('#ac').value }); tok.set(r.token); yo = r.yo; localStorage.setItem('pg_yo', JSON.stringify(yo)); await refrescar(); toast('Hola ' + yo.n + ' 👋'); render(); } catch (er) { toast(er.message); const c = $('#ac'); if (c) { c.value = ''; c.focus(); } } }
  if (f.id === 'admNuevo') {
    e.preventDefault(); e.stopImmediatePropagation();
    const g = (id) => $('#np-' + id)?.value ?? '', ck = (id) => Boolean($('#np-' + id)?.checked), modo = P.edit ? PG.extra.nuevos.find((x) => x.id === P.edit).modo : P.modo;
    const cat = g('cat'), body = { modo, cat, en: g('en'), ko: g('ko'), seller: g('seller'), price: g('price'), moq: g('moq'), unit: g('unit'), origin: g('origin'), area: g('area'), free: ck('free'), cond: ck('new') ? 'new' : 'used', nego: ck('nego'), deliv: ['meet'], den: g('den'), dko: g('dko'), ing: g('ing'), al: g('al'), store: g('store'), shelf: g('shelf'), ...(cat === 'services' ? { deliv: ['onsite'], days: ['Sat', 'Sun'] } : {}) };
    const editando = P.edit;
    hacer(async () => { const r = editando ? await api('PUT', '/api/productos/' + editando, body) : await api('POST', '/api/productos', body); await refrescar(); P.edit = null; if (!editando) { P.tab = 'fotos'; P.prod = r.id; } }, editando ? 'Cambios guardados' : 'Producto creado. Ahora subile fotos 📷');
  }
}, true);

if (location.hash === '#admin') render();
}
