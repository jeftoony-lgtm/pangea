/* =====================================================================
   PANGEA · Panel del equipo (#admin), en inglés y coreano (usa el idioma de la página).
   - Products: todos (los de ejemplo y los nuevos): fotos, editar, borrar (los de ejemplo se pueden recuperar)
   - New product
   - Stores: foto/logo, datos de la tienda y sus productos
   Las fotos van directo a Cloudinary; el servidor (PG.api) solo da permiso y guarda los cambios.
   ===================================================================== */
{
const X = window.PGX, { S, V, esc, won, render, toast, find, catName, fotoUrl, fotosDe, thumbHTML } = X;
const $ = (s, r = document) => r.querySelector(s);
const API = PG.api;
const tok = { get: () => localStorage.getItem('pg_tok'), set: (v) => (v ? localStorage.setItem('pg_tok', v) : localStorage.removeItem('pg_tok')) };
let yo = JSON.parse(localStorage.getItem('pg_yo') || 'null');
const P = { tab: 'prods', prod: null, tienda: null, q: '', modo: 'b2b', paraTienda: null, sube: null };

/* ---------- textos (inglés y coreano) ---------- */
const TX = {
  en: {
    title: 'Team panel', sub: 'Upload photos and manage products and stores.', user: 'Username', pass: 'Password', signIn: 'Sign in', signOut: 'Sign out', hello: 'Hi', waking: 'Waking up the server… the first time it can take up to a minute.', noServer: 'No connection to the server.', notSet: 'The panel server is not set up yet.',
    tProds: '📦 Products', tNew: '＋ New product', tStores: '🏪 Stores', search: 'Search product or seller…', listHelp: 'Tap a product to change its photos, edit it or delete it. The first photo is the one shown on the cards.', noPhoto: 'without a photo', isNew: 'new', isEdited: 'edited', deleted: 'Deleted products', restore: 'Restore', back: '← All products', backStores: '← All stores', viewSite: 'view on the site →',
    photos: 'Photos', upload: '📷 Upload photos', uploading: 'Uploading {a} of {b}…', photoTip: 'Up to 8 per product. Upload the original photo from the phone (not via WhatsApp), at least 1200 px. Good light, the product centred, clean background.', main: '★ Main', makeMain: '★ Make main', before: 'Move earlier', after: 'Move later', del: 'Delete', by: 'by', you: 'you', small: 'small, may look blurry', noPhotos: 'No photos yet.', uploaded1: 'Photo uploaded ✓', uploadedN: '{n} photos uploaded ✓', someFailed: '{ok} uploaded · {bad} failed: {why}', notPhoto: 'That file is not a photo.', cldRefused: 'Cloudinary did not accept the photo.',
    details: 'Details', save: 'Save changes', saved: 'Changes saved ✓', create: 'Create product', created: 'Product created. Now add photos 📷', where: 'Where it goes', nameEn: 'Name (English)', nameKo: 'Name (Korean, optional)', category: 'Category', seller: 'Store / supplier', sellerC2C: 'Seller (name)', price: 'Price (₩)', origin: 'Country of origin', chooseCountry: 'Choose a country…', unit: 'Unit (e.g. box, bag)', unitKo: 'Unit (Korean, optional)', tiers: 'Volume prices', tiersHelp: 'From how many units each price applies. The first row is the minimum order.', fromQty: 'From (units)', unitPrice: 'Price per unit (₩)', lead: 'Delivery (days, e.g. 5–7)', stock: 'Stock', free: 'Free shipping', isNewItem: 'It is new (otherwise used)', nego: 'Negotiable price', status: 'Status', area: 'Area', allSeoul: 'All of Seoul', how: 'How', meet: 'Meet in person', ship: 'Shipping', online: 'Online', onsite: 'In person', days: 'Available days', per: 'Price unit (e.g. per hour)', descEn: 'Description (English)', descKo: 'Description (Korean, optional)', foodData: 'Food information', ing: 'Ingredients', al: 'Allergens (or “None declared”)', store: 'Storage', shelf: 'Best before (e.g. 12 months)', korean: 'Korean', noFood: 'Food can’t be sold in Community.', afterCreate: 'After creating it, add photos.',
    dangerTitle: 'Delete', delSample: 'Delete from the site', delSampleHelp: 'It is one of the sample products: it is hidden and can be restored later.', delNew: 'Delete permanently', confirmDel: 'Delete this product and its photos?', confirmPhoto: 'Delete this photo?', deletedOk: 'Product deleted', restoredOk: 'Product restored ✓', original: 'Back to the original', originalHelp: 'Undo all the changes made to this sample product.', confirmOriginal: 'Undo all the changes to this product?',
    storesHelp: 'Tap a store to change its logo, edit its information or manage its products.', products: 'products', logo: 'Logo or photo', changeLogo: 'Change', uploadLogo: 'Upload photo', removeLogo: 'Remove', confirmLogo: 'Remove the photo of this store?', logoOk: 'Store photo ready ✓', logoRemoved: 'Photo removed', info: 'Store information', kind: 'Type of business (e.g. Importer)', location: 'Location (e.g. Mapo-gu, Seoul)', since: 'On Pangea since (year)', storeProducts: 'Products of this store', addHere: '＋ Add a product to this store', edit: 'Edit', available: 'Available', reserved: 'Reserved', sold: 'Sold',
    tPromo: '🏷 Promotions', promoHelp: 'Turn on a sale for the whole site: a banner with a countdown appears at the top, products show the discount and the cart charges the sale price.', noPromo: 'No promotion', pBf: '🖤 Black Friday', pWeek: '🏷 Discount Week', pct: 'Discount (%)', ends: 'Ends (Seoul time)', scope: 'Applies to', scopeRetail: 'Retail only', scopeAll: 'Retail and Wholesale', activate: 'Turn on', turnOff: 'Turn off', promoOn: 'Promotion on ✓', promoOff: 'Promotion off', promoNow: 'Now active: {name} −{pct}% until {hasta}', promoNone: 'No promotion is active.',
    shipPolicy: 'Shipping (Retail)', shipFee: 'Shipping cost per order (₩, 0 = always free)', shipOver: 'Free on orders over (₩, empty = never)', shipDays: 'Delivery time (days, e.g. 1–2)', freeB2B: 'Free delivery', shipC2C: 'Shipping cost (₩, 0 = free shipping)',
  },
  ko: {
    title: '팀 패널', sub: '사진을 올리고 상품과 스토어를 관리하세요.', user: '아이디', pass: '비밀번호', signIn: '로그인', signOut: '로그아웃', hello: '안녕하세요', waking: '서버를 깨우는 중… 처음에는 최대 1분 걸릴 수 있어요.', noServer: '서버에 연결할 수 없어요.', notSet: '패널 서버가 아직 설정되지 않았어요.',
    tProds: '📦 상품', tNew: '＋ 새 상품', tStores: '🏪 스토어', search: '상품 또는 판매자 검색…', listHelp: '상품을 누르면 사진 변경, 수정, 삭제를 할 수 있어요. 첫 번째 사진이 카드에 보여요.', noPhoto: '개 사진 없음', isNew: '새 상품', isEdited: '수정됨', deleted: '삭제된 상품', restore: '복원', back: '← 모든 상품', backStores: '← 모든 스토어', viewSite: '사이트에서 보기 →',
    photos: '사진', upload: '📷 사진 올리기', uploading: '{b}장 중 {a}번째 올리는 중…', photoTip: '상품당 최대 8장. 휴대폰 원본 사진을 올려주세요 (카카오톡·왓츠앱 X), 최소 1200px. 밝은 곳에서, 상품을 가운데에, 깔끔한 배경으로.', main: '★ 대표', makeMain: '★ 대표로', before: '앞으로', after: '뒤로', del: '삭제', by: '올린 사람:', you: '나', small: '작아서 흐릿할 수 있어요', noPhotos: '아직 사진이 없어요.', uploaded1: '사진을 올렸어요 ✓', uploadedN: '사진 {n}장을 올렸어요 ✓', someFailed: '{ok}장 성공 · {bad}장 실패: {why}', notPhoto: '사진 파일이 아니에요.', cldRefused: 'Cloudinary가 사진을 받지 않았어요.',
    details: '상세 정보', save: '저장', saved: '저장했어요 ✓', create: '상품 만들기', created: '상품을 만들었어요. 이제 사진을 올려주세요 📷', where: '어디에 올릴까요', nameEn: '이름 (영어)', nameKo: '이름 (한국어, 선택)', category: '카테고리', seller: '스토어 / 공급업체', sellerC2C: '판매자 이름', price: '가격 (₩)', origin: '원산지 (국가)', chooseCountry: '국가를 선택하세요…', unit: '단위 (영어, 예: box, bag)', unitKo: '단위 (한국어, 선택)', tiers: '수량별 가격', tiersHelp: '몇 개부터 각 가격이 적용되는지. 첫 줄이 최소 주문 수량이에요.', fromQty: '부터 (개)', unitPrice: '단가 (₩)', lead: '배송 (일, 예: 5–7)', stock: '재고', free: '무료 배송', isNewItem: '새 상품 (아니면 중고)', nego: '가격 협상 가능', status: '상태', area: '지역', allSeoul: '서울 전체', how: '방식', meet: '직거래', ship: '택배', online: '온라인', onsite: '대면', days: '가능한 요일', per: '가격 단위 (영어, 예: per hour)', descEn: '설명 (영어)', descKo: '설명 (한국어, 선택)', foodData: '식품 정보', ing: '원재료', al: '알레르기 (없으면 “None declared”)', store: '보관 방법', shelf: '소비기한 (예: 12 months)', korean: '한국어', noFood: '커뮤니티에서는 음식을 판매할 수 없어요.', afterCreate: '만든 다음 사진을 올려주세요.',
    dangerTitle: '삭제', delSample: '사이트에서 삭제', delSampleHelp: '예시 상품이라서 숨겨지고, 나중에 복원할 수 있어요.', delNew: '완전히 삭제', confirmDel: '이 상품과 사진을 삭제할까요?', confirmPhoto: '이 사진을 삭제할까요?', deletedOk: '상품을 삭제했어요', restoredOk: '상품을 복원했어요 ✓', original: '원래대로 되돌리기', originalHelp: '이 예시 상품에 한 모든 수정을 취소해요.', confirmOriginal: '이 상품의 모든 수정을 취소할까요?',
    storesHelp: '스토어를 누르면 로고 변경, 정보 수정, 상품 관리를 할 수 있어요.', products: '개 상품', logo: '로고 또는 사진', changeLogo: '변경', uploadLogo: '사진 올리기', removeLogo: '삭제', confirmLogo: '이 스토어의 사진을 삭제할까요?', logoOk: '스토어 사진을 올렸어요 ✓', logoRemoved: '사진을 삭제했어요', info: '스토어 정보', kind: '업종 (영어, 예: Importer)', location: '위치 (예: Mapo-gu, Seoul)', since: '판게아 가입 연도', storeProducts: '이 스토어의 상품', addHere: '＋ 이 스토어에 상품 추가', edit: '수정', available: '판매 중', reserved: '예약 중', sold: '판매 완료',
    tPromo: '🏷 프로모션', promoHelp: '사이트 전체 할인을 켜요. 맨 위에 남은 시간이 보이는 배너가 나오고, 상품에 할인이 표시되며 장바구니는 할인 가격으로 계산해요.', noPromo: '프로모션 없음', pBf: '🖤 블랙 프라이데이', pWeek: '🏷 할인 주간', pct: '할인율 (%)', ends: '종료 (서울 시간)', scope: '적용 범위', scopeRetail: '소매만', scopeAll: '소매와 도매', activate: '켜기', turnOff: '끄기', promoOn: '프로모션을 켰어요 ✓', promoOff: '프로모션을 껐어요', promoNow: '진행 중: {name} −{pct}% ({hasta}까지)', promoNone: '진행 중인 프로모션이 없어요.',
    shipPolicy: '배송 (소매)', shipFee: '주문당 배송비 (₩, 0 = 항상 무료)', shipOver: '무료 배송 기준 금액 (₩, 비우면 없음)', shipDays: '배송 기간 (일, 예: 1–2)', freeB2B: '무료 배송', shipC2C: '배송비 (₩, 0 = 무료 배송)',
  },
};
const tp = (k, v = {}) => Object.entries(v).reduce((s, [a, b]) => s.replace('{' + a + '}', b), (TX[S.lang] || TX.en)[k] ?? TX.en[k] ?? k);

/* ---------- llamadas al servidor (con aviso si está despertando) ---------- */
async function api(m, url, body) {
  const lento = setTimeout(() => toast(tp('waking')), 2500);
  try {
    const r = await fetch(API + url, { method: m, headers: { 'content-type': 'application/json', ...(tok.get() ? { authorization: 'Bearer ' + tok.get() } : {}) }, body: body && JSON.stringify(body) });
    const j = r.status === 204 ? null : await r.json().catch(() => null);
    if (r.status === 401 && url !== '/api/entrar') { salir(); throw new Error(j?.error || 'Please sign in again.'); }
    if (!r.ok) throw new Error(j?.error || 'Something went wrong. Please try again.');
    return j;
  } catch (e) { throw e.message === 'Failed to fetch' ? new Error(tp('noServer')) : e; } finally { clearTimeout(lento); }
}
const refrescar = async () => { PG.extra = { ...X.EXTRA0(), ...(await api('GET', '/api/catalogo')) }; };
function salir() { tok.set(null); yo = null; localStorage.removeItem('pg_yo'); }

/* ---------- achicar en el celular antes de subir: hasta 2000 px, WebP de buena calidad ---------- */
async function achicar(file) {
  const bmp = await createImageBitmap(file).catch(() => null);
  if (!bmp) throw new Error(tp('notPhoto'));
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
  if (!r.public_id) throw new Error(r.error?.message || tp('cldRefused'));
  return { public_id: r.public_id, version: r.version, signature: r.signature, width: r.width, height: r.height };
}
async function subirVarias(files, alSubir) {
  const cola = [...files]; let ok = 0, mal = 0, motivo = '';
  P.sube = { total: cola.length, ok: 0 }; render(true);
  const uno = async () => { for (let x = cola.shift(); x; x = cola.shift()) { try { await alSubir(await subirFoto(x)); ok++; } catch (e) { mal++; motivo = e.message; if (/up to \d+ photos/.test(motivo)) cola.length = 0; } P.sube = { total: files.length, ok: ok + mal }; render(true); } };
  await Promise.all([uno(), uno()]);
  P.sube = null; await refrescar().catch(() => {}); render(true);
  toast(mal ? tp('someFailed', { ok, bad: mal, why: motivo }) : ok === 1 ? tp('uploaded1') : tp('uploadedN', { n: ok }));
}

/* ---------- datos ---------- */
const quien = (u) => (u === yo?.u ? tp('you') : u);
const MODOS = ['b2b', 'b2c', 'c2c'], MODO = (k) => X.t({ b2b: 'wholesale', b2c: 'retail', c2c: 'community' }[k]);
const CATS = { b2b: ['food', 'snacks', 'supplies', 'home', 'fashion', 'beauty', 'accessories'], b2c: ['food', 'snacks', 'supplies', 'home', 'fashion', 'beauty', 'accessories'], c2c: ['electronics', 'furniture', 'fashion', 'books', 'hobbies', 'baby', 'services'] };
const GUS = ['Gangnam-gu', 'Jongno-gu', 'Mapo-gu', 'Seocho-gu', 'Seodaemun-gu', 'Seongdong-gu', 'Yongsan-gu'];
const todos = () => [...X.b2bAll().map((p) => ({ ...p, kind: 'b2b' })), ...X.b2cAll().map((p) => ({ ...p, kind: 'b2c' })), ...X.c2cAll().map((p) => ({ ...p, kind: 'c2c' }))];
const esEjemplo = (id) => /^[wrc]\d{1,3}$/.test(id);
const ocultos = () => [...PG.b2b.map((p) => ({ ...p, kind: 'b2b' })), ...PG.b2c.map((p) => ({ ...p, kind: 'b2c' })), ...PG.c2c.map((p) => ({ ...p, kind: 'c2c' }))].filter((p) => PG.extra.ocultos.includes(p.id));
const tiendasTodas = () => [...new Set(todos().filter((p) => p.kind !== 'c2c').map((p) => p.seller))].sort((a, b) => a.localeCompare(b));
const fila = (p, extra = '') => `<button class="rowcard adm-row" data-adm="prod" data-id="${p.id}" style="width:100%;text-align:left;cursor:pointer"><span class="adm-th">${thumbHTML(p)}</span><span style="flex:1"><b>${esc(X.nm(p))}</b>${p.nuevo ? ` <span class="chip acc">${tp('isNew')}</span>` : p.editado ? ` <span class="chip">${tp('isEdited')}</span>` : ''}<br><span class="small muted">${esc(p.seller)} · ${MODO(p.kind)}</span></span><span class="chip ${fotosDe(p).length ? 'ok' : ''}">${fotosDe(p).length} 📷</span>${extra}</button>`;

/* ---------- pantallas ---------- */
V.admin = () => {
  if (!API) return `<div class="wrap band"><div class="panel">${tp('notSet')}</div></div>`;
  if (!tok.get()) return `<div class="wrap band" style="max-width:460px"><form class="panel" id="admLogin"><img src="img/mondo-laptop.webp" alt="" style="width:130px;display:block;margin:0 auto"><h1 style="text-align:center;font-size:30px">${tp('title')}</h1>
    <p class="muted" style="text-align:center;margin-top:6px">${tp('sub')}</p>
    <label for="au">${tp('user')}</label><input id="au" autocomplete="username" autocapitalize="none" required><label for="ac">${tp('pass')}</label><input id="ac" type="password" autocomplete="current-password" required>
    <button class="btn block" style="margin-top:16px">${tp('signIn')}</button></form></div>`;
  const tabs = [['prods', tp('tProds')], ['nuevo', tp('tNew')], ['tiendas', tp('tStores')], ['promo', tp('tPromo')]];
  const cuerpo = P.tab === 'prods' ? (P.prod ? producto(P.prod) : lista()) : P.tab === 'nuevo' ? `<div class="panel">${formProducto(null, P.modo)}</div>` : P.tab === 'promo' ? ofertas() : P.tienda ? tienda(P.tienda) : tiendas();
  return `<div class="wrap band"><div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><div><h1 style="font-size:clamp(28px,4vw,40px)">${tp('title')}</h1><p class="muted">${esc(yo?.n || '')}</p></div><button class="btn ghost sm" data-adm="salir">${tp('signOut')}</button></div>
    <div class="tabsbar">${tabs.map(([k, n]) => `<button class="pill" data-adm="tab" data-v="${k}" aria-pressed="${P.tab === k}">${n}</button>`).join('')}</div>${cuerpo}</div>`;
};

function lista() {
  const q = P.q.trim().toLowerCase(), l = todos().filter((p) => !q || (p.en + ' ' + (p.ko || '') + ' ' + p.seller).toLowerCase().includes(q));
  const sin = l.filter((p) => !fotosDe(p).length).length, borr = ocultos();
  return `<p class="muted">${tp('listHelp')} ${sin ? `<b>${sin} ${tp('noPhoto')}.</b>` : ''}</p>
    <input id="admQ" type="search" placeholder="${tp('search')}" value="${esc(P.q)}" style="margin:12px 0">
    ${MODOS.map((k) => { const g = l.filter((p) => p.kind === k); return g.length ? `<h3 style="margin:16px 0 8px">${MODO(k)} <span class="muted small">(${g.length})</span></h3>${g.map((p) => fila(p)).join('')}` : ''; }).join('')}
    ${borr.length ? `<h3 style="margin:22px 0 8px">🗑 ${tp('deleted')} <span class="muted small">(${borr.length})</span></h3>${borr.map((p) => `<div class="rowcard"><span class="adm-th">${X.art(p)}</span><span style="flex:1"><b>${esc(X.nm(p))}</b><br><span class="small muted">${esc(p.seller)} · ${MODO(p.kind)}</span></span><button class="btn ghost sm" data-adm="original" data-id="${p.id}">${tp('restore')}</button></div>`).join('')}` : ''}`;
}

function fotosHTML(p) {
  const fs = fotosDe(p);
  return `<div class="panel"><h2 style="font-size:22px">${tp('photos')} <span class="muted small">(${fs.length}/8)</span></h2>
    <label class="btn" style="margin-top:12px;cursor:pointer">${P.sube ? tp('uploading', { a: P.sube.ok + 1, b: P.sube.total }) : tp('upload')}<input type="file" accept="image/*" multiple hidden id="admFile" ${P.sube ? 'disabled' : ''}></label>
    <p class="small muted" style="margin-top:8px">${tp('photoTip')}</p>
    ${fs.length ? `<div class="adm-fotos">${fs.map((x, i) => { const chica = x.ancho && Math.max(x.ancho, x.alto) < 1200; return `<figure class="${i ? '' : 'prin'}"><img src="${fotoUrl(x, true)}" alt="${i + 1}" loading="lazy"><figcaption><span class="small">${i ? '' : tp('main') + ' · '}${x.ancho ? `<span style="${chica ? 'color:var(--coral-d);font-weight:800' : ''}">${x.ancho}×${x.alto}${chica ? ' · ' + tp('small') : ''}</span> · ` : ''}${tp('by')} ${esc(quien(x.por))}</span>
      <span class="adm-acts">${i ? `<button class="btn ghost sm" data-adm="principal" data-i="${i}">${tp('makeMain')}</button><button class="btn ghost sm" data-adm="izq" data-i="${i}" aria-label="${tp('before')}">←</button>` : ''}${i < fs.length - 1 ? `<button class="btn ghost sm" data-adm="der" data-i="${i}" aria-label="${tp('after')}">→</button>` : ''}<button class="btn ghost sm" data-adm="sacar" data-i="${i}">${tp('del')}</button></span></figcaption></figure>`; }).join('')}</div>` : `<div class="empty">${tp('noPhotos')}</div>`}</div>`;
}

function producto(id) {
  const p = todos().find((x) => x.id === id); if (!p) { P.prod = null; return lista(); }
  const ej = esEjemplo(p.id);
  return `<nav class="crumbs"><button class="btn ghost sm" data-adm="volver">${P.tienda ? tp('backStores') : tp('back')}</button></nav>
    <div class="panel"><div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><span class="adm-th" style="width:64px;height:64px">${thumbHTML(p)}</span><div style="flex:1"><h2 style="font-size:24px">${esc(X.nm(p))}</h2><p class="small muted">${MODO(p.kind)} · ${esc(p.seller)} · <a href="#item-${p.id}">${tp('viewSite')}</a></p></div></div></div>
    <div style="margin-top:16px">${fotosHTML(p)}</div>
    <div class="panel" style="margin-top:16px"><h2 style="font-size:22px">${tp('details')}</h2>${formProducto(p, p.kind)}</div>
    <div class="panel" style="margin-top:16px;border-color:var(--coral)"><h2 style="font-size:22px">${tp('dangerTitle')}</h2>
      ${ej && p.editado ? `<p class="small muted" style="margin-top:8px">${tp('originalHelp')}</p><button class="btn ghost sm" style="margin-top:8px" data-adm="original" data-id="${p.id}" data-c="1">${tp('original')}</button>` : ''}
      <p class="small muted" style="margin-top:10px">${ej ? tp('delSampleHelp') : ''}</p><button class="btn sm" style="margin-top:8px;background:var(--coral)" data-adm="borrar" data-id="${p.id}">${ej ? tp('delSample') : tp('delNew')}</button></div>`;
}

/** El formulario de un producto (vacío para uno nuevo) */
function formProducto(p, m) {
  const v = (k, d = '') => esc(p ? (k.split('.').reduce((a, x) => a?.[x], p) ?? d) : d), on = (c) => (c ? 'checked' : '');
  /* el país se elige por su nombre de una lista (se guarda el código, ej. ET) */
  const pais = (val) => { const lang = S.lang === 'ko' ? 'ko' : 'en', v0 = String(val || '').toUpperCase(); const lista = PG.paises.map((c) => [c, X.paisEn(c, lang)]).sort((x, y) => x[1].localeCompare(y[1])); return `<div><label for="np-origin">${tp('origin')}</label><select id="np-origin" required><option value="">${tp('chooseCountry')}</option>${lista.map(([c, n]) => `<option value="${c}" ${c === v0 ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></div>`; };
  const campo = (id, label, val, attrs = '') => `<div><label for="np-${id}">${label}</label><input id="np-${id}" value="${val}" ${attrs}></div>`;
  const area = (id, label, val) => `<label for="np-${id}">${label}</label><textarea id="np-${id}" maxlength="500">${val}</textarea>`;
  const cat = p?.cat || (P.paraTienda ? 'food' : CATS[m][0]), esServ = cat === 'services';
  const tiers = p?.tiers || (p ? [[p.moq, p.price]] : [['', ''], ['', ''], ['', '']]);
  const filas = [0, 1, 2, 3].map((i) => tiers[i] || ['', '']).slice(0, Math.max(3, tiers.length));
  const deliv = p?.deliv || (esServ ? ['onsite'] : ['meet']), days = p?.days || ['Sat', 'Sun'];
  const cb = (name, val, label, chk) => `<label class="check" style="margin:4px 12px 4px 0"><input type="checkbox" name="${name}" value="${val}" ${on(chk)}> ${label}</label>`;
  const food = m !== 'c2c' ? `<div id="npFood" ${['food', 'snacks'].includes(cat) ? '' : 'hidden'}><h3 style="margin-top:18px">${tp('foodData')}</h3>${['ing', 'al', 'store', 'shelf'].map((k) => `<div class="grid2">${campo(k, tp(k), v(`food.${k}.en`))}${campo(k + 'Ko', tp(k) + ' · ' + tp('korean'), v(`food.${k}.ko`))}</div>`).join('')}</div>` : '';
  return `<form id="admProd" data-id="${p ? p.id : ''}" data-modo="${m}">
    ${p ? '' : `<label>${tp('where')}</label><div class="pills">${MODOS.map((k) => `<button type="button" class="pill" data-adm="nmodo" data-v="${k}" aria-pressed="${m === k}">${MODO(k)}</button>`).join('')}</div>`}
    <div class="grid2">${campo('en', tp('nameEn'), v('en'), 'required maxlength="80"')}${campo('ko', tp('nameKo'), v('ko'), 'maxlength="80"')}</div>
    <div class="grid2"><div><label for="np-cat">${tp('category')}</label><select id="np-cat">${CATS[m].map((c) => `<option value="${c}" ${cat === c ? 'selected' : ''}>${catName(c)}</option>`).join('')}</select></div>
      <div><label for="np-seller">${m === 'c2c' ? tp('sellerC2C') : tp('seller')}</label><input id="np-seller" value="${esc(p?.seller ?? P.paraTienda ?? '')}" list="np-tiendas" required maxlength="50"><datalist id="np-tiendas">${tiendasTodas().map((n) => `<option value="${esc(n)}">`).join('')}</datalist></div></div>
    ${m === 'b2b' ? `<div class="grid2">${campo('unit', tp('unit'), v('unit.en', 'box'), 'required maxlength="20"')}${campo('unitKo', tp('unitKo'), v('unit.ko'), 'maxlength="20"')}</div>
      <h3 style="margin-top:16px">${tp('tiers')}</h3><p class="small muted">${tp('tiersHelp')}</p>
      ${filas.map((t, i) => `<div class="grid2">${campo('tq' + i, tp('fromQty'), esc(t[0] ?? ''), 'type="number" min="1" inputmode="numeric"' + (i ? '' : ' required'))}${campo('tp' + i, tp('unitPrice'), esc(t[1] ?? ''), 'type="number" min="0" inputmode="numeric"' + (i ? '' : ' required'))}</div>`).join('')}
      <div class="grid2">${pais(v('origin'))}${campo('lead', tp('lead'), v('lead', '5–7'), 'maxlength="10"')}</div>${campo('stock', tp('stock'), v('stock', '100'), 'type="number" min="0"')}<label class="check"><input type="checkbox" id="np-free" ${on(p?.free)}> ${tp('freeB2B')}</label>` : ''}
    ${m === 'b2c' ? `<div class="grid2">${campo('price', tp('price'), v('price'), 'type="number" min="0" required')}${pais(v('origin'))}</div><label class="check"><input type="checkbox" id="np-free" ${on(p?.free)}> ${tp('free')}</label>` : ''}
    ${m === 'c2c' ? `<div class="grid2">${campo('price', tp('price'), v('price'), 'type="number" min="0" required')}<div><label for="np-gu">${tp('area')}</label><select id="np-gu"><option value="all" ${p?.gu === 'all' ? 'selected' : ''}>${tp('allSeoul')}</option>${[...new Set([...GUS, p?.gu].filter((x) => x && x !== 'all'))].map((g) => `<option ${(p?.gu || 'Mapo-gu') === g ? 'selected' : ''}>${esc(g)}</option>`).join('')}</select></div></div>
      ${campo('area', tp('area') + ' (text)', v('area', p?.gu === 'all' ? 'Seoul (all)' : p?.gu || 'Mapo-gu'), 'maxlength="40"')}
      <div class="grid2"><div><label for="np-status">${tp('status')}</label><select id="np-status">${['available', 'reserved', 'sold'].map((s) => `<option value="${s}" ${(p?.status || 'available') === s ? 'selected' : ''}>${tp(s)}</option>`).join('')}</select></div><div id="npPer" ${esServ ? '' : 'hidden'}>${campo('per', tp('per'), v('per.en'), 'maxlength="20"')}</div></div>
      <div id="npItem" ${esServ ? 'hidden' : ''}><label class="check"><input type="checkbox" id="np-new" ${on(p?.cond === 'new')}> ${tp('isNewItem')}</label><label>${tp('how')}</label><div class="pills">${cb('dItem', 'meet', tp('meet'), deliv.includes('meet'))}${cb('dItem', 'ship', tp('ship'), deliv.includes('ship'))}</div>${campo('shipFee', tp('shipC2C'), v('shipFee', '0'), 'type="number" min="0" step="500"')}</div>
      <div id="npServ" ${esServ ? '' : 'hidden'}><label>${tp('how')}</label><div class="pills">${cb('dServ', 'onsite', tp('onsite'), deliv.includes('onsite'))}${cb('dServ', 'online', tp('online'), deliv.includes('online'))}</div><label>${tp('days')}</label><div class="pills">${Object.keys(PG.dayNames).map((d) => cb('day', d, PG.dayNames[d][S.lang === 'ko' ? 1 : 0], days.includes(d))).join('')}</div></div>
      <label class="check"><input type="checkbox" id="np-nego" ${on(p?.nego)}> ${tp('nego')}</label><p class="small muted">${tp('noFood')}</p>` : ''}
    ${area('den', tp('descEn'), v('d.en'))}${area('dko', tp('descKo'), v('d.ko'))}
    ${food}
    <div class="actions"><button class="btn">${p ? tp('save') : tp('create')}</button></div>${p ? '' : `<p class="small muted" style="margin-top:8px">${tp('afterCreate')}</p>`}</form>`;
}
function leerForm(f) {
  const g = (id) => $('#np-' + id, f)?.value ?? '', ck = (id) => Boolean($('#np-' + id, f)?.checked), m = f.dataset.modo, cat = g('cat'), marcados = (n) => [...f.querySelectorAll(`[name=${n}]:checked`)].map((x) => x.value);
  const b = { modo: m, cat, en: g('en'), ko: g('ko'), seller: g('seller'), den: g('den'), dko: g('dko') };
  if (m === 'b2b') Object.assign(b, { free: ck('free'), unit: g('unit'), unitKo: g('unitKo'), tiers: [0, 1, 2, 3].map((i) => [g('tq' + i), g('tp' + i)]).filter((t) => t[0] !== '' || t[1] !== ''), origin: g('origin'), lead: g('lead'), stock: g('stock') });
  if (m === 'b2c') Object.assign(b, { price: g('price'), origin: g('origin'), free: ck('free') });
  if (m === 'c2c') { const serv = cat === 'services'; Object.assign(b, { price: g('price'), gu: g('gu'), area: g('area') || g('gu'), status: g('status'), nego: ck('nego'), cond: ck('new') ? 'new' : 'used', deliv: marcados(serv ? 'dServ' : 'dItem'), shipFee: serv ? undefined : g('shipFee'), days: serv ? marcados('day') : undefined, per: serv ? g('per') : undefined }); }
  if (['food', 'snacks'].includes(cat) && m !== 'c2c') for (const k of ['ing', 'al', 'store', 'shelf']) { b[k] = g(k); b[k + 'Ko'] = g(k + 'Ko'); }
  return b;
}

function ofertas() {
  const x = PG.extra.promo, activa = x && Date.parse(x.hasta + ':00+09:00') > Date.now();
  const en7 = new Date(Date.now() + 7 * 864e5 + 9 * 36e5).toISOString().slice(0, 10) + 'T23:59';
  return `<form class="panel" id="admPromo"><p class="muted">${tp('promoHelp')}</p>
    <p style="margin-top:12px"><b>${activa ? tp('promoNow', { name: tp(x.tipo === 'bf' ? 'pBf' : 'pWeek'), pct: x.pct, hasta: x.hasta.replace('T', ' ') }) : tp('promoNone')}</b></p>
    <div class="pills" style="margin-top:12px">${[['bf', tp('pBf')], ['week', tp('pWeek')]].map(([k, n]) => `<label class="check" style="margin:4px 14px 4px 0"><input type="radio" name="ptipo" value="${k}" ${(activa ? x.tipo : 'bf') === k ? 'checked' : ''}> ${n}</label>`).join('')}</div>
    <div class="grid2"><div><label for="pr-pct">${tp('pct')}</label><input id="pr-pct" type="number" min="5" max="70" value="${activa ? x.pct : 20}"></div><div><label for="pr-hasta">${tp('ends')}</label><input id="pr-hasta" type="datetime-local" value="${activa ? x.hasta : en7}"></div></div>
    <label for="pr-alc">${tp('scope')}</label><select id="pr-alc"><option value="retail" ${activa && x.alcance === 'all' ? '' : 'selected'}>${tp('scopeRetail')}</option><option value="all" ${activa && x.alcance === 'all' ? 'selected' : ''}>${tp('scopeAll')}</option></select>
    <div class="actions"><button class="btn">${tp('activate')}</button>${activa ? `<button type="button" class="btn ghost" data-adm="promooff">${tp('turnOff')}</button>` : ''}</div></form>`;
}
function tiendas() {
  return `<p class="muted">${tp('storesHelp')}</p>${tiendasTodas().map((n) => { const f = PG.extra.tiendas[n], k = todos().filter((p) => p.seller === n).length; return `<button class="rowcard adm-row" data-adm="tienda" data-n="${esc(n)}" style="width:100%;text-align:left;cursor:pointer"><span class="adm-th">${f ? `<img src="${fotoUrl(f, true)}" alt="" style="width:100%;height:100%;object-fit:cover">` : '🏪'}</span><span style="flex:1"><b>${esc(n)}</b><br><span class="small muted">${k} ${tp('products')}${PG.extra.infoTiendas[n] ? ' · ' + tp('isEdited') : ''}</span></span><span aria-hidden="true">→</span></button>`; }).join('')}`;
}
function tienda(n) {
  const f = PG.extra.tiendas[n], info = X.infoDe(n) || {}, env = X.envioDe(n), prods = todos().filter((p) => p.seller === n);
  const c = (id, label, val, attrs = '') => `<div><label for="st-${id}">${label}</label><input id="st-${id}" value="${esc(val ?? '')}" ${attrs}></div>`;
  return `<nav class="crumbs"><button class="btn ghost sm" data-adm="tiendas">${tp('backStores')}</button></nav>
    <div class="panel"><div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><span class="adm-th" style="width:84px;height:84px">${f ? `<img src="${fotoUrl(f, true)}" alt="" style="width:100%;height:100%;object-fit:cover">` : '🏪'}</span>
      <div style="flex:1"><h2 style="font-size:24px">${esc(n)}</h2><p class="small muted">${tp('logo')}${f ? ` · ${tp('by')} ${esc(quien(f.por))}` : ''} · <a href="#store-${X.slug(n)}">${tp('viewSite')}</a></p>
        <div class="adm-acts" style="margin-top:8px"><label class="btn ghost sm" style="cursor:pointer">${f ? tp('changeLogo') : tp('uploadLogo')}<input type="file" accept="image/*" hidden data-tienda="${esc(n)}"></label>${f ? `<button class="btn ghost sm" data-adm="tsacar" data-n="${esc(n)}">${tp('removeLogo')}</button>` : ''}</div></div></div></div>
    <form class="panel" id="admTienda" data-n="${esc(n)}" style="margin-top:16px"><h2 style="font-size:22px">${tp('info')}</h2>
      <div class="grid2">${c('kind', tp('kind'), info.kind?.en, 'maxlength="40"')}${c('kindKo', tp('kind') + ' · ' + tp('korean'), info.kind?.ko, 'maxlength="40"')}</div>
      <div class="grid2">${c('area', tp('location'), info.area, 'maxlength="60"')}${c('since', tp('since'), info.since, 'type="number" min="1900" max="2100"')}</div>
      <h3 style="margin-top:16px">🚚 ${tp('shipPolicy')}</h3><div class="grid2">${c('shipFee', tp('shipFee'), env.fee, 'type="number" min="0"')}${c('shipOver', tp('shipOver'), env.over ?? '', 'type="number" min="0"')}</div>${c('shipDays', tp('shipDays'), env.days, 'maxlength="10"')}
      <label for="st-d">${tp('descEn')}</label><textarea id="st-d" maxlength="500">${esc(info.d?.en ?? '')}</textarea><label for="st-dKo">${tp('descKo')}</label><textarea id="st-dKo" maxlength="500">${esc(info.d?.ko ?? '')}</textarea>
      <div class="actions"><button class="btn">${tp('save')}</button></div></form>
    <div class="panel" style="margin-top:16px"><h2 style="font-size:22px">${tp('storeProducts')} <span class="muted small">(${prods.length})</span></h2>
      <div style="margin-top:10px">${prods.map((p) => fila(p)).join('')}</div>
      <button class="btn" style="margin-top:12px" data-adm="agregar" data-n="${esc(n)}">${tp('addHere')}</button></div>`;
}

/* ---------- acciones ---------- */
const hacer = async (fn, ok) => { try { await fn(); if (ok) toast(ok); } catch (e) { toast(e.message); } render(true); };
const ordenar = (id, fn) => hacer(async () => { const l = fotosDe(find(id)).map((x) => x.id); fn(l); await api('PUT', `/api/productos/${id}/fotos`, { orden: l }); await refrescar(); });
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-adm]'); if (!b) return;
  const a = b.dataset.adm, i = +b.dataset.i;
  if (a === 'salir') { salir(); return render(); }
  if (a === 'tab') { P.tab = b.dataset.v; P.prod = null; P.tienda = null; P.paraTienda = null; return render(); }
  if (a === 'prod') { P.prod = b.dataset.id; P.tab = 'prods'; window.scrollTo(0, 0); return render(); }
  if (a === 'volver') { P.prod = null; if (P.tienda) P.tab = 'tiendas'; return render(); }
  if (a === 'tiendas') { P.tienda = null; return render(); }
  if (a === 'tienda') { P.tienda = b.dataset.n; window.scrollTo(0, 0); return render(); }
  if (a === 'agregar') { P.paraTienda = b.dataset.n; P.tab = 'nuevo'; P.modo = todos().find((p) => p.seller === b.dataset.n)?.kind || 'b2b'; window.scrollTo(0, 0); return render(); }
  if (a === 'principal') return ordenar(P.prod, (l) => l.unshift(...l.splice(i, 1)));
  if (a === 'izq') return ordenar(P.prod, (l) => l.splice(i - 1, 0, ...l.splice(i, 1)));
  if (a === 'der') return ordenar(P.prod, (l) => l.splice(i + 1, 0, ...l.splice(i, 1)));
  if (a === 'sacar') { if (!confirm(tp('confirmPhoto'))) return; return ordenar(P.prod, (l) => l.splice(i, 1)); }
  if (a === 'nmodo') { P.modo = b.dataset.v; return render(true); }
  if (a === 'borrar') { if (!confirm(tp('confirmDel'))) return; return hacer(async () => { await api('DELETE', '/api/productos/' + b.dataset.id); P.prod = null; await refrescar(); }, tp('deletedOk')); }
  if (a === 'original') { if (b.dataset.c && !confirm(tp('confirmOriginal'))) return; return hacer(async () => { await api('POST', `/api/productos/${b.dataset.id}/original`); await refrescar(); }, tp('restoredOk')); }
  if (a === 'promooff') return hacer(async () => { await api('PUT', '/api/promo', {}); await refrescar(); }, tp('promoOff'));
  if (a === 'tsacar') { if (!confirm(tp('confirmLogo'))) return; return hacer(async () => { await api('PUT', '/api/tiendas/' + encodeURIComponent(b.dataset.n), {}); await refrescar(); }, tp('logoRemoved')); }
});
document.addEventListener('change', (e) => {
  const el = e.target;
  if (el.id === 'admFile' && el.files.length) { const id = P.prod, files = [...el.files]; el.value = ''; subirVarias(files, (r) => api('POST', `/api/productos/${id}/fotos`, r)); }
  if (el.dataset?.tienda && el.files.length) { const n = el.dataset.tienda, file = el.files[0]; el.value = ''; hacer(async () => { await api('PUT', '/api/tiendas/' + encodeURIComponent(n), await subirFoto(file)); await refrescar(); }, tp('logoOk')); }
  if (el.id === 'np-cat') { const f = $('#npFood'); if (f) f.hidden = !['food', 'snacks'].includes(el.value); const s = el.value === 'services'; [['#npItem', !s], ['#npServ', s], ['#npPer', s]].forEach(([q, ver]) => { const x = $(q); if (x) x.hidden = !ver; }); }
  if (el.id === 'np-gu') { const ar = $('#np-area'); if (ar) ar.value = el.value === 'all' ? 'Seoul (all)' : el.value; }
});
document.addEventListener('input', (e) => { if (e.target.id === 'admQ') { P.q = e.target.value; const pos = e.target.selectionStart; render(true); const q = $('#admQ'); q.focus(); q.setSelectionRange(pos, pos); } });
document.addEventListener('submit', async (e) => {
  const f = e.target;
  if (f.id === 'admLogin') { e.preventDefault(); e.stopImmediatePropagation(); try { const r = await api('POST', '/api/entrar', { usuario: $('#au').value, clave: $('#ac').value }); tok.set(r.token); yo = r.yo; localStorage.setItem('pg_yo', JSON.stringify(yo)); await refrescar(); toast(tp('hello') + ' ' + yo.n + ' 👋'); render(); } catch (er) { toast(er.message); const c = $('#ac'); if (c) { c.value = ''; c.focus(); } } }
  if (f.id === 'admProd') {
    e.preventDefault(); e.stopImmediatePropagation();
    const id = f.dataset.id, body = leerForm(f);
    hacer(async () => { const r = id ? await api('PUT', '/api/productos/' + id, body) : await api('POST', '/api/productos', body); await refrescar(); if (!id) { P.tab = 'prods'; P.prod = r.id; P.paraTienda = null; window.scrollTo(0, 0); } }, id ? tp('saved') : tp('created'));
  }
  if (f.id === 'admPromo') {
    e.preventDefault(); e.stopImmediatePropagation();
    hacer(async () => { await api('PUT', '/api/promo', { tipo: f.querySelector('[name=ptipo]:checked')?.value, pct: $('#pr-pct').value, hasta: $('#pr-hasta').value, alcance: $('#pr-alc').value }); await refrescar(); }, tp('promoOn'));
  }
  if (f.id === 'admTienda') {
    e.preventDefault(); e.stopImmediatePropagation();
    const g = (k) => $('#st-' + k, f)?.value ?? '';
    hacer(async () => { await api('PUT', `/api/tiendas/${encodeURIComponent(f.dataset.n)}/datos`, { kind: g('kind'), kindKo: g('kindKo'), area: g('area'), since: g('since'), d: g('d'), dKo: g('dKo'), shipFee: g('shipFee'), shipOver: g('shipOver'), shipDays: g('shipDays') }); await refrescar(); }, tp('saved'));
  }
}, true);

if (location.hash === '#admin') render();
}
