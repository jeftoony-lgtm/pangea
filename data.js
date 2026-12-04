/* PANGEA demo data — all sellers, products and reviews are fictional (demo). */
window.PG = window.PG || {};

/* Simple product drawings (SVG) so the demo needs no outside photos. c = main colour, d = detail colour */
PG.art = function (kind, c, d) {
  const s = (b) => `<svg viewBox="0 0 120 120" aria-hidden="true"><ellipse cx="60" cy="106" rx="34" ry="6" fill="#000" opacity=".10"/>${b}</svg>`;
  const A = {
    jar: `<rect x="34" y="34" width="52" height="68" rx="12" fill="${c}"/><rect x="38" y="22" width="44" height="16" rx="5" fill="${d}"/><rect x="40" y="56" width="40" height="24" rx="5" fill="#fff" opacity=".85"/><rect x="44" y="40" width="8" height="54" rx="4" fill="#fff" opacity=".25"/>`,
    bottle: `<rect x="50" y="12" width="20" height="14" rx="4" fill="${d}"/><path d="M48 26h24v14c10 6 14 14 14 24v32a8 8 0 0 1-8 8H42a8 8 0 0 1-8-8V64c0-10 4-18 14-24z" fill="${c}"/><rect x="38" y="62" width="44" height="26" rx="5" fill="#fff" opacity=".85"/><rect x="42" y="44" width="7" height="50" rx="3.5" fill="#fff" opacity=".22"/>`,
    sack: `<path d="M38 30h44l8 66a8 8 0 0 1-8 9H38a8 8 0 0 1-8-9z" fill="${c}"/><path d="M38 30c4-8 40-8 44 0l-6 8H44z" fill="${d}"/><rect x="42" y="56" width="36" height="26" rx="5" fill="#fff" opacity=".85"/>`,
    box: `<path d="M22 44l38-16 38 16v46l-38 16-38-16z" fill="${c}"/><path d="M22 44l38 16 38-16" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="2"/><path d="M60 60v46" stroke="#000" stroke-opacity=".12" stroke-width="2"/><path d="M41 36l38 16v14l-8-3V55L33 40z" fill="${d}" opacity=".9"/>`,
    can: `<rect x="36" y="28" width="48" height="74" rx="8" fill="${c}"/><ellipse cx="60" cy="30" rx="24" ry="6" fill="${d}"/><rect x="36" y="52" width="48" height="28" fill="#fff" opacity=".85"/><rect x="42" y="34" width="7" height="62" rx="3.5" fill="#fff" opacity=".22"/>`,
    pack: `<path d="M32 22h56l-4 8 4 8v60l-4 6H36l-4-6V38l4-8z" fill="${c}"/><circle cx="60" cy="66" r="18" fill="#fff" opacity=".85"/><circle cx="60" cy="66" r="9" fill="${d}"/><rect x="32" y="22" width="56" height="10" fill="${d}" opacity=".6"/>`,
    mug: `<path d="M30 40h50v44a16 16 0 0 1-16 16H46a16 16 0 0 1-16-16z" fill="${c}"/><path d="M80 52h6a10 10 0 0 1 0 20h-6" fill="none" stroke="${c}" stroke-width="8"/><path d="M44 30c0-6 6-6 6-12M58 30c0-6 6-6 6-12" stroke="${d}" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="36" y="46" width="7" height="42" rx="3.5" fill="#fff" opacity=".25"/>`,
    shirt: `<path d="M42 20l-24 14 8 18 10-5v55h48V47l10 5 8-18-24-14c-2 8-10 12-18 12s-16-4-18-12z" fill="${c}"/><path d="M42 20c2 8 10 12 18 12s16-4 18-12" fill="none" stroke="${d}" stroke-width="4"/>`,
    scarf: `<path d="M24 36c20-12 52-12 72 0v14c-20-10-52-10-72 0z" fill="${c}"/><path d="M58 46h18v52H58z" fill="${c}"/><path d="M58 98v8M64 98v8M70 98v8M76 98v8" stroke="${d}" stroke-width="4"/><path d="M24 43c20-10 52-10 72 0" stroke="${d}" stroke-width="3" fill="none" opacity=".6"/>`,
    phone: `<rect x="38" y="14" width="44" height="88" rx="10" fill="${c}"/><rect x="43" y="22" width="34" height="68" rx="4" fill="${d}"/><circle cx="60" cy="96" r="3" fill="#fff" opacity=".6"/>`,
    sofa: `<rect x="18" y="46" width="84" height="40" rx="12" fill="${c}"/><rect x="28" y="34" width="64" height="30" rx="10" fill="${c}"/><rect x="30" y="62" width="60" height="16" rx="6" fill="${d}"/><rect x="24" y="86" width="6" height="12" fill="#6b4b2a"/><rect x="90" y="86" width="6" height="12" fill="#6b4b2a"/>`,
    book: `<rect x="26" y="26" width="58" height="76" rx="4" fill="${c}"/><rect x="84" y="30" width="10" height="70" rx="2" fill="#f4efe6"/><rect x="34" y="40" width="40" height="6" rx="3" fill="${d}"/><rect x="34" y="52" width="28" height="4" rx="2" fill="#fff" opacity=".7"/>`,
    bike: `<circle cx="34" cy="78" r="18" fill="none" stroke="${c}" stroke-width="6"/><circle cx="86" cy="78" r="18" fill="none" stroke="${c}" stroke-width="6"/><path d="M34 78l18-30h30l4 30M52 48l14 30h20M46 40h12M80 38l2 10" fill="none" stroke="${d}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
    cake: `<rect x="24" y="58" width="72" height="40" rx="8" fill="${c}"/><rect x="34" y="34" width="52" height="28" rx="8" fill="${c}"/><path d="M34 46c6 6 12-6 18 0s12-6 18 0 10-4 16 0" stroke="#fff" stroke-width="5" fill="none"/><path d="M24 72c8 8 16-8 24 0s16-8 24 0 16-8 24 0" stroke="#fff" stroke-width="5" fill="none"/><rect x="58" y="18" width="5" height="16" rx="2" fill="${d}"/><circle cx="60.5" cy="15" r="4" fill="#f6b73c"/>`,
    dish: `<ellipse cx="60" cy="78" rx="46" ry="16" fill="#f4efe6"/><ellipse cx="60" cy="76" rx="36" ry="11" fill="#fff"/><path d="M30 72c4-22 26-26 30-26s26 4 30 26c-10 6-50 6-60 0z" fill="${c}"/><path d="M36 64c6 4 12-4 18 0s12-4 18 0 10-4 14 0" stroke="${d}" stroke-width="3" fill="none"/>`,
    lamp: `<path d="M40 20h40l12 34H28z" fill="${c}"/><rect x="57" y="54" width="6" height="40" fill="${d}"/><rect x="40" y="94" width="40" height="8" rx="4" fill="${d}"/><ellipse cx="60" cy="56" rx="20" ry="4" fill="#ffe7a3" opacity=".8"/>`,
    guitar: `<rect x="56" y="8" width="8" height="54" rx="3" fill="${d}"/><circle cx="60" cy="72" r="20" fill="${c}"/><circle cx="60" cy="88" r="22" fill="${c}"/><circle cx="60" cy="78" r="6" fill="#3a2a1a"/><rect x="52" y="94" width="16" height="4" rx="2" fill="#3a2a1a"/>`,
    stroller: `<path d="M30 30a34 34 0 0 1 34 34H30z" fill="${c}"/><path d="M30 64h50l-6 18H36z" fill="${d}"/><path d="M80 64l8-30h8" stroke="#555" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="40" cy="92" r="9" fill="#444"/><circle cx="74" cy="92" r="9" fill="#444"/>`,
    tools: `<path d="M34 92l40-40" stroke="${c}" stroke-width="12" stroke-linecap="round"/><circle cx="80" cy="38" r="16" fill="${c}"/><circle cx="86" cy="32" r="7" fill="var(--tile,#fff)"/><path d="M30 34l50 50" stroke="${d}" stroke-width="8" stroke-linecap="round"/><rect x="22" y="24" width="18" height="18" rx="4" fill="${d}" transform="rotate(45 31 33)"/>`,
    candle: `<rect x="38" y="44" width="44" height="56" rx="8" fill="${c}"/><rect x="38" y="44" width="44" height="12" rx="6" fill="${d}"/><rect x="58" y="32" width="4" height="12" fill="#444"/><path d="M60 14c8 10 6 18 0 18s-8-8 0-18z" fill="#f6b73c"/>`,
    tote: `<path d="M44 40v-8a16 16 0 0 1 32 0v8" stroke="${d}" stroke-width="5" fill="none"/><path d="M28 40h64l-6 62H34z" fill="${c}"/><circle cx="60" cy="70" r="12" fill="${d}" opacity=".8"/>`,
    knife: `<path d="M22 70l60-44c8 2 10 8 6 14L38 78z" fill="#d9dee3"/><path d="M22 70l60-44" stroke="#fff" stroke-width="2" opacity=".6"/><rect x="28" y="74" width="40" height="12" rx="5" fill="${c}" transform="rotate(-36 48 80)"/><circle cx="40" cy="88" r="2" fill="${d}"/>`,
    container: `<path d="M24 54h72l-8 46H32z" fill="${c}"/><rect x="20" y="44" width="80" height="12" rx="4" fill="${d}"/><path d="M34 64h52M36 76h48" stroke="#fff" stroke-width="3" opacity=".5"/>`,
    leaf: `<rect x="30" y="30" width="60" height="72" rx="10" fill="${c}"/><path d="M60 46c18 4 20 26 0 40-20-14-18-36 0-40z" fill="${d}"/><path d="M60 50v34" stroke="#fff" stroke-width="2" opacity=".6"/>`,
    tube: `<path d="M44 20h32l6 70H38z" fill="${c}"/><rect x="40" y="90" width="40" height="14" rx="4" fill="${d}"/><rect x="48" y="40" width="24" height="30" rx="4" fill="#fff" opacity=".8"/>`,
    chat: `<rect x="18" y="26" width="64" height="44" rx="14" fill="${c}"/><path d="M34 70l-6 14 18-14z" fill="${c}"/><rect x="44" y="50" width="60" height="40" rx="14" fill="${d}"/><circle cx="62" cy="70" r="4" fill="#fff"/><circle cx="74" cy="70" r="4" fill="#fff"/><circle cx="86" cy="70" r="4" fill="#fff"/>`,
    truck: `<rect x="14" y="40" width="58" height="40" rx="6" fill="${c}"/><path d="M72 52h18l14 16v12H72z" fill="${d}"/><circle cx="34" cy="86" r="10" fill="#444"/><circle cx="88" cy="86" r="10" fill="#444"/><rect x="80" y="56" width="10" height="10" rx="2" fill="#fff" opacity=".7"/>`
  };
  return s(A[kind] || A.box);
};

/* ---------- Wholesale / B2B (Mondo) ---------- */
/* food = ingredientes, alérgenos, conservación y vencimiento (solo alimentos) */
const F = (ing, al, store, shelf) => ({ ing, al, store, shelf });
PG.b2b = [
  { id: 'w1', cat: 'food', art: ['sack', '#9fb86a', '#4f6b2a'], en: 'Yerba mate, 1 kg bags', ko: '예르바 마테 1kg 팩', origin: 'UY', seller: 'Río Verde Imports', unit: { en: 'bag', ko: '팩' }, moq: 20, tiers: [[20, 9800], [100, 8900], [300, 8200]], stock: 2400, rating: 4.8, reviews: 63, lead: '5–7',
    food: F({ en: 'Dried yerba mate leaves and stems (100%)', ko: '건조 예르바 마테 잎과 줄기 (100%)' }, { en: 'None declared', ko: '해당 없음' }, { en: 'Cool, dry place. Close the bag after opening.', ko: '서늘하고 건조한 곳. 개봉 후 밀봉.' }, { en: '24 months from packing', ko: '포장일로부터 24개월' }),
    d: { en: 'Traditional yerba mate with stems, vacuum-packed for export. Popular with cafés and Latin American groceries in Seoul.', ko: '줄기가 포함된 전통 예르바 마테, 수출용 진공 포장. 서울의 카페와 남미 식료품점에서 인기가 많습니다.' } },
  { id: 'w2', cat: 'food', art: ['can', '#3d7a4e', '#c9a227'], en: 'Extra virgin olive oil, 5 L tin', ko: '엑스트라 버진 올리브유 5L', origin: 'IT', seller: 'Mediterra Trading', unit: { en: 'tin', ko: '캔' }, moq: 6, tiers: [[6, 68000], [24, 61500], [60, 57000]], stock: 520, rating: 4.9, reviews: 112, lead: '7–10',
    food: F({ en: 'Extra virgin olive oil (100%)', ko: '엑스트라 버진 올리브유 (100%)' }, { en: 'None declared', ko: '해당 없음' }, { en: 'Away from light and heat, 15–20 °C.', ko: '빛과 열을 피해 15–20 °C 보관.' }, { en: '18 months', ko: '18개월' }),
    d: { en: 'Cold-pressed oil for restaurant kitchens. Food-service tin with pour spout.', ko: '레스토랑 주방용 냉압착 올리브유. 주둥이가 달린 업소용 캔.' } },
  { id: 'w3', cat: 'food', art: ['sack', '#f3ead7', '#c0392b'], en: 'Basmati rice, 20 kg sack', ko: '바스마티 쌀 20kg', origin: 'IN', seller: 'Spice Route Co.', unit: { en: 'sack', ko: '포대' }, moq: 5, tiers: [[5, 54000], [20, 49500], [50, 46000]], stock: 800, rating: 4.7, reviews: 48, lead: '6–9',
    food: F({ en: 'Long-grain basmati rice (100%)', ko: '장립종 바스마티 쌀 (100%)' }, { en: 'None declared', ko: '해당 없음' }, { en: 'Dry place, off the floor, away from pests.', ko: '바닥에서 띄워 건조하게, 해충을 피해 보관.' }, { en: '24 months', ko: '24개월' }),
    d: { en: 'Aged long-grain basmati. Ideal for Indian, Middle Eastern and fusion restaurants.', ko: '숙성된 장립종 바스마티. 인도, 중동, 퓨전 레스토랑에 적합합니다.' } },
  { id: 'w4', cat: 'food', art: ['can', '#f5f1e6', '#2e7d6b'], en: 'Coconut milk, case of 24', ko: '코코넛 밀크 24캔 박스', origin: 'TH', seller: 'Siam Pantry Wholesale', unit: { en: 'case', ko: '박스' }, moq: 10, tiers: [[10, 38400], [40, 35200], [120, 32800]], stock: 1300, rating: 4.6, reviews: 37, lead: '5–8',
    food: F({ en: 'Coconut extract, water, guar gum', ko: '코코넛 추출물, 정제수, 구아검' }, { en: 'Coconut (tree nut in some countries)', ko: '코코넛 (일부 국가에서 견과류로 분류)' }, { en: 'Room temperature. Once open, refrigerate and use within 3 days.', ko: '실온 보관. 개봉 후 냉장, 3일 이내 사용.' }, { en: '24 months', ko: '24개월' }),
    d: { en: '400 ml cans, 19% fat. For curries, desserts and drinks.', ko: '400ml 캔, 지방 19%. 커리, 디저트, 음료용.' } },
  { id: 'w5', cat: 'food', art: ['sack', '#6b4226', '#d9993f'], en: 'Arabica coffee beans, 10 kg', ko: '아라비카 원두 10kg', origin: 'BR', seller: 'Café Sul Exporters', unit: { en: 'bag', ko: '팩' }, moq: 3, tiers: [[3, 189000], [10, 172000], [30, 158000]], stock: 260, rating: 4.8, reviews: 74, lead: '8–12',
    food: F({ en: 'Roasted arabica coffee beans (100%)', ko: '로스팅 아라비카 원두 (100%)' }, { en: 'None declared', ko: '해당 없음' }, { en: 'Airtight, cool and dark.', ko: '밀폐, 서늘하고 어두운 곳.' }, { en: '12 months from roasting', ko: '로스팅일로부터 12개월' }),
    d: { en: 'Medium roast, notes of chocolate and nuts. Roasted to order for cafés.', ko: '미디엄 로스트, 초콜릿과 견과류 풍미. 카페 주문 후 로스팅.' } },
  { id: 'w6', cat: 'food', art: ['pack', '#e9d8b4', '#c0392b'], en: 'Corn tortillas, box of 12 packs', ko: '옥수수 토르티야 12팩 박스', origin: 'MX', seller: 'Maíz y Más', unit: { en: 'box', ko: '박스' }, moq: 8, tiers: [[8, 42000], [30, 38500], [80, 35500]], stock: 640, rating: 4.5, reviews: 29, lead: '4–6',
    food: F({ en: 'Nixtamalised corn flour, water, lime', ko: '닉스타말 옥수수 가루, 정제수, 석회' }, { en: 'None declared (made in a plant that handles wheat)', ko: '해당 없음 (밀을 취급하는 시설에서 제조)' }, { en: 'Frozen −18 °C. Once thawed, refrigerate and use within 5 days.', ko: '−18 °C 냉동. 해동 후 냉장, 5일 이내 사용.' }, { en: '6 months frozen', ko: '냉동 6개월' }),
    d: { en: 'Soft corn tortillas, 30 per pack. Frozen shipping available.', ko: '부드러운 옥수수 토르티야, 팩당 30장. 냉동 배송 가능.' } },
  { id: 'w7', cat: 'supplies', art: ['container', '#ffffff', '#2e7d6b'], en: 'Takeout containers, 500 pcs', ko: '포장 용기 500개', origin: 'KR', seller: 'GreenPack Korea', free: true, unit: { en: 'carton', ko: '카톤' }, moq: 4, tiers: [[4, 46000], [20, 41000], [60, 37500]], stock: 900, rating: 4.7, reviews: 91, lead: '2–3',
    d: { en: 'Compostable 750 ml containers with lids. Microwave-safe.', ko: '뚜껑 포함 750ml 생분해 용기. 전자레인지 사용 가능.' } },
  { id: 'w8', cat: 'supplies', art: ['knife', '#2f3b3a', '#d9993f'], en: 'Chef knife set, 6 pieces', ko: '셰프 나이프 6종 세트', origin: 'DE', seller: 'Klinge Pro Supply', unit: { en: 'set', ko: '세트' }, moq: 5, tiers: [[5, 128000], [15, 116000], [40, 108000]], stock: 150, rating: 4.9, reviews: 22, lead: '7–10',
    d: { en: 'Stainless steel knives for professional kitchens, with storage case.', ko: '전문 주방용 스테인리스 나이프, 보관 케이스 포함.' } },
  { id: 'w9', cat: 'food', art: ['jar', '#b23a2b', '#2f3b3a'], en: 'Chipotle sauce, 12 jars', ko: '치폴레 소스 12병', origin: 'MX', seller: 'Maíz y Más', unit: { en: 'case', ko: '박스' }, moq: 6, tiers: [[6, 52800], [24, 48000], [60, 44400]], stock: 410, rating: 4.6, reviews: 18, lead: '4–6',
    food: F({ en: 'Tomato, chipotle pepper, onion, vinegar, salt, garlic', ko: '토마토, 치폴레 고추, 양파, 식초, 소금, 마늘' }, { en: 'None declared', ko: '해당 없음' }, { en: 'Room temperature. Once open, refrigerate and use within 30 days.', ko: '실온 보관. 개봉 후 냉장, 30일 이내 사용.' }, { en: '18 months', ko: '18개월' }),
    d: { en: 'Smoky chipotle sauce in 250 g jars.', ko: '250g 병에 담긴 스모키 치폴레 소스.' } },
  { id: 'w10', cat: 'food', art: ['leaf', '#4f6b2a', '#a8d08d'], en: 'Ceremonial matcha, 500 g', ko: '세레모니얼 말차 500g', origin: 'JP', seller: 'Uji Leaf Partners', unit: { en: 'tin', ko: '캔' }, moq: 4, tiers: [[4, 96000], [12, 88000], [36, 81000]], stock: 120, rating: 4.8, reviews: 40, lead: '5–7',
    food: F({ en: 'Stone-ground green tea leaves (100%)', ko: '맷돌로 간 녹차 잎 (100%)' }, { en: 'None declared', ko: '해당 없음' }, { en: 'Refrigerate after opening, airtight.', ko: '개봉 후 밀폐하여 냉장.' }, { en: '12 months', ko: '12개월' }),
    d: { en: 'Stone-ground matcha for cafés and bakeries.', ko: '카페와 베이커리용 맷돌 분쇄 말차.' } },
  { id: 'w11', cat: 'accessories', art: ['tote', '#e9dcc3', '#2e7d6b'], en: 'Branded canvas tote bags, 100 pcs', ko: '로고 인쇄 캔버스 토트백 100개', origin: 'KR', seller: 'GreenPack Korea', free: true, unit: { en: 'carton', ko: '카톤' }, moq: 2, tiers: [[2, 210000], [10, 189000], [30, 172000]], stock: 300, rating: 4.6, reviews: 15, lead: '7–10',
    d: { en: 'Cotton totes with your shop logo printed on one side. Good for retail stores and events.', ko: '한쪽 면에 매장 로고를 인쇄한 면 토트백. 매장과 행사에 적합합니다.' } }
];

/* ---------- Retail / B2C (Pako) ---------- */
PG.b2c = [
  { id: 'r1', cat: 'snacks', art: ['box', '#d9993f', '#7a4a1c'], en: 'Dulce de leche alfajores, 12 pack', ko: '둘세 데 레체 알파호르 12개입', origin: 'UY', seller: 'Pangea Market', price: 18900, free: true, rating: 4.9, reviews: 214,
    food: F({ en: 'Wheat flour, dulce de leche (milk, sugar), chocolate, butter, egg', ko: '밀가루, 둘세 데 레체 (우유, 설탕), 초콜릿, 버터, 달걀' }, { en: 'Wheat, milk, egg, soy', ko: '밀, 우유, 달걀, 대두' }, { en: 'Cool, dry place, below 25 °C.', ko: '25 °C 이하의 서늘하고 건조한 곳.' }, { en: '6 months', ko: '6개월' }),
    d: { en: 'Soft cookies filled with dulce de leche and dipped in chocolate.', ko: '둘세 데 레체를 채우고 초콜릿을 입힌 부드러운 쿠키.' } },
  { id: 'r2', cat: 'snacks', art: ['pack', '#5a2e1a', '#e9c46a'], en: 'Belgian dark chocolate bar', ko: '벨기에 다크 초콜릿', origin: 'BE', seller: 'Choco Atelier', price: 6500, free: false, rating: 4.7, reviews: 98,
    food: F({ en: 'Cocoa mass, sugar, cocoa butter, vanilla', ko: '카카오 매스, 설탕, 카카오 버터, 바닐라' }, { en: 'May contain milk and nuts', ko: '우유와 견과류가 포함될 수 있음' }, { en: 'Cool and dry, 15–18 °C.', ko: '15–18 °C의 서늘하고 건조한 곳.' }, { en: '12 months', ko: '12개월' }),
    d: { en: '72% cacao, 100 g.', ko: '카카오 72%, 100g.' } },
  { id: 'r3', cat: 'food', art: ['bottle', '#c0392b', '#2f3b3a'], en: 'Habanero hot sauce', ko: '하바네로 핫소스', origin: 'MX', seller: 'Maíz y Más', price: 9800, free: false, rating: 4.6, reviews: 57,
    food: F({ en: 'Habanero pepper, carrot, vinegar, salt, garlic', ko: '하바네로 고추, 당근, 식초, 소금, 마늘' }, { en: 'None declared', ko: '해당 없음' }, { en: 'Refrigerate after opening.', ko: '개봉 후 냉장 보관.' }, { en: '18 months', ko: '18개월' }),
    d: { en: 'Fruity and very hot. 150 ml.', ko: '과일 향과 강한 매운맛. 150ml.' } },
  { id: 'r4', cat: 'food', art: ['pack', '#f2d38a', '#2e7d6b'], en: 'Bronze-cut Italian pasta, 1 kg', ko: '이탈리아 브론즈 파스타 1kg', origin: 'IT', seller: 'Mediterra Trading', price: 8900, free: true, rating: 4.8, reviews: 143,
    food: F({ en: 'Durum wheat semolina, water', ko: '듀럼밀 세몰리나, 정제수' }, { en: 'Wheat (gluten)', ko: '밀 (글루텐)' }, { en: 'Cool, dry place.', ko: '서늘하고 건조한 곳.' }, { en: '24 months', ko: '24개월' }),
    d: { en: 'Rigatoni made with durum wheat and slow-dried.', ko: '듀럼밀로 만들어 천천히 건조한 리가토니.' } },
  { id: 'r5', cat: 'snacks', art: ['leaf', '#2e7d6b', '#f2d38a'], en: 'Rooibos tea, 40 bags', ko: '루이보스 티 40티백', origin: 'ZA', seller: 'Cape Leaf', price: 11500, free: false, rating: 4.7, reviews: 61,
    food: F({ en: 'Rooibos (100%)', ko: '루이보스 (100%)' }, { en: 'None declared', ko: '해당 없음' }, { en: 'Dry place, away from strong smells.', ko: '강한 냄새를 피해 건조한 곳.' }, { en: '24 months', ko: '24개월' }),
    d: { en: 'Caffeine-free red bush tea.', ko: '카페인 없는 레드부시 티.' } },
  { id: 'r6', cat: 'snacks', art: ['can', '#ef7b5f', '#2e7d6b'], en: 'Guava sparkling drink, 6 cans', ko: '구아바 탄산음료 6캔', origin: 'BR', seller: 'Café Sul Exporters', price: 10200, free: false, rating: 4.4, reviews: 35,
    food: F({ en: 'Carbonated water, guava juice (12%), sugar, citric acid', ko: '탄산수, 구아바 주스 (12%), 설탕, 구연산' }, { en: 'None declared', ko: '해당 없음' }, { en: 'Room temperature. Best served cold.', ko: '실온 보관. 차갑게 마시면 좋아요.' }, { en: '12 months', ko: '12개월' }),
    d: { en: 'Non-alcoholic, lightly sweet.', ko: '무알코올, 은은한 단맛.' } },
  { id: 'r7', cat: 'home', art: ['candle', '#f4e3c9', '#9fb86a'], en: 'Fig & cedar scented candle', ko: '무화과 & 시더 향초', origin: 'FR', seller: 'Maison Lumière', price: 24000, free: true, rating: 4.8, reviews: 76, d: { en: 'Soy wax, 40 hours of burn time.', ko: '소이 왁스, 약 40시간 연소.' } },
  { id: 'r8', cat: 'home', art: ['mug', '#2e7d6b', '#c9c2b5'], en: 'Hand-glazed ceramic mug', ko: '핸드 글레이즈 세라믹 머그', origin: 'PT', seller: 'Barro Studio', price: 16500, free: false, rating: 4.9, reviews: 52, d: { en: '350 ml, each one slightly different.', ko: '350ml, 하나하나 조금씩 다른 수작업 제품.' } },
  { id: 'r9', cat: 'fashion', art: ['scarf', '#ee6f57', '#c24e38'], en: 'Merino wool scarf', ko: '메리노 울 머플러', origin: 'NZ', seller: 'Southern Knits', price: 39000, free: true, rating: 4.9, reviews: 88, d: { en: 'Soft, warm and the same colour as Mondo and Pako’s scarves.', ko: '부드럽고 따뜻하며 몬도와 파코의 머플러와 같은 색상.' } },
  { id: 'r10', cat: 'accessories', art: ['tote', '#e9dcc3', '#2e7d6b'], en: 'Organic canvas tote', ko: '오가닉 캔버스 토트백', origin: 'IN', seller: 'Spice Route Co.', price: 14000, free: false, rating: 4.6, reviews: 40, d: { en: 'Strong everyday bag with an inner pocket.', ko: '안쪽 주머니가 있는 튼튼한 데일리 가방.' } },
  { id: 'r11', cat: 'beauty', art: ['bottle', '#d9993f', '#2f3b3a'], en: 'Pure argan oil, 50 ml', ko: '퓨어 아르간 오일 50ml', origin: 'MA', seller: 'Atlas Naturals', price: 22000, free: true, rating: 4.7, reviews: 67, d: { en: 'Cold-pressed oil for skin and hair.', ko: '피부와 모발용 냉압착 오일.' } },
  { id: 'r12', cat: 'beauty', art: ['tube', '#a8d08d', '#2e7d6b'], en: 'Shea butter hand cream', ko: '시어버터 핸드크림', origin: 'GH', seller: 'Atlas Naturals', price: 9500, free: false, rating: 4.5, reviews: 33, d: { en: '75 ml, light scent.', ko: '75ml, 은은한 향.' } },
  { id: 'r13', cat: 'accessories', art: ['book', '#b5835a', '#2e7d6b'], en: 'Cork card holder', ko: '코르크 카드 지갑', origin: 'PT', seller: 'Barro Studio', price: 19000, free: true, rating: 4.7, reviews: 26, d: { en: 'Light, vegan and water-resistant. Holds 6 cards.', ko: '가볍고 비건 소재이며 생활방수. 카드 6장 수납.' } }
];

/* ---------- Community / C2C (Pako) ----------
   Artículos nuevos/usados y servicios. La comida NO se vende en Community: solo empresas verificadas en Wholesale y Retail.
   gu = barrio (all = todo Seúl) · deliv = meet (en persona) / ship (envío) · servicios: deliv = onsite / online, days = días disponibles */
PG.c2c = [
  { id: 'c1', shipFee: 3500, type: 'item', cat: 'electronics', cond: 'used', art: ['phone', '#3b3f46', '#7fb2c9'], en: 'Smartphone, 128 GB, like new', ko: '스마트폰 128GB, 거의 새것', area: 'Mapo-gu', gu: 'Mapo-gu', deliv: ['meet', 'ship'], km: 1.2, price: 310000, nego: true, seller: 'Jiwoo', rep: 4.9, status: 'available', d: { en: 'Used for 6 months, with case and box.', ko: '6개월 사용, 케이스와 박스 포함.' } },
  { id: 'c2', type: 'item', cat: 'furniture', cond: 'used', art: ['sofa', '#7a9e9f', '#e9dcc3'], en: 'Two-seat sofa', ko: '2인용 소파', area: 'Yongsan-gu', gu: 'Yongsan-gu', deliv: ['meet'], km: 3.4, price: 120000, nego: true, seller: 'Daniel', rep: 4.7, status: 'available', d: { en: 'Moving out. Pick-up only, 2nd floor with elevator.', ko: '이사로 판매합니다. 직접 수령만, 엘리베이터 있는 2층.' } },
  { id: 'c3', type: 'item', cat: 'hobbies', cond: 'used', art: ['guitar', '#c47a3a', '#3a2a1a'], en: 'Acoustic guitar with bag', ko: '어쿠스틱 기타 + 가방', area: 'Seongdong-gu', gu: 'Seongdong-gu', deliv: ['meet'], km: 2.1, price: 95000, nego: false, seller: 'Mina', rep: 5.0, status: 'reserved', d: { en: 'New strings, very good condition.', ko: '새 줄로 교체, 상태 매우 좋음.' } },
  { id: 'c4', shipFee: 0, type: 'item', cat: 'books', cond: 'new', art: ['book', '#2e7d6b', '#f2d38a'], en: 'Korean study books, set of 3', ko: '한국어 교재 3권 세트', area: 'Seodaemun-gu', gu: 'Seodaemun-gu', deliv: ['meet', 'ship'], km: 0.8, price: 25000, nego: false, seller: 'Lucía', rep: 4.8, status: 'available', d: { en: 'Never used, still wrapped.', ko: '미사용, 포장 그대로.' } },
  { id: 'c5', type: 'item', cat: 'baby', cond: 'used', art: ['stroller', '#ee6f57', '#2f3b3a'], en: 'Light baby stroller', ko: '경량 유모차', area: 'Gangnam-gu', gu: 'Gangnam-gu', deliv: ['meet'], km: 5.6, price: 70000, nego: true, seller: 'Hyejin', rep: 4.6, status: 'available', d: { en: 'Folds with one hand. Washed covers.', ko: '한 손으로 접힘. 커버 세탁 완료.' } },
  { id: 'c6', type: 'item', cat: 'hobbies', cond: 'used', art: ['bike', '#2e7d6b', '#3b3f46'], en: 'City bike, 7 speeds', ko: '7단 시티 자전거', area: 'Mapo-gu', gu: 'Mapo-gu', deliv: ['meet'], km: 1.9, price: 140000, nego: true, seller: 'Tomás', rep: 4.8, status: 'available', d: { en: 'Serviced last month. Lock included.', ko: '지난달 정비 완료. 자물쇠 포함.' } },
  { id: 'c7', shipFee: 0, type: 'item', cat: 'furniture', cond: 'new', art: ['lamp', '#f2d38a', '#3b3f46'], en: 'Desk lamp, warm light', ko: '책상 스탠드, 따뜻한 조명', area: 'Jongno-gu', gu: 'Jongno-gu', deliv: ['meet', 'ship'], km: 2.7, price: 22000, nego: false, seller: 'Sora', rep: 4.9, status: 'available', d: { en: 'Unused gift, three brightness levels.', ko: '미사용 선물, 3단계 밝기.' } },
  { id: 'c11', shipFee: 4000, type: 'item', cat: 'fashion', cond: 'used', art: ['shirt', '#3f6e8c', '#e9dcc3'], en: 'Winter wool coat, size M', ko: '겨울 울 코트, M 사이즈', area: 'Seodaemun-gu', gu: 'Seodaemun-gu', deliv: ['meet', 'ship'], km: 1.4, price: 55000, nego: true, seller: 'Lucía', rep: 4.8, status: 'available', d: { en: 'Worn one winter, dry-cleaned.', ko: '한 겨울 착용, 드라이클리닝 완료.' } },
  { id: 'c12', shipFee: 0, type: 'item', cat: 'electronics', cond: 'new', art: ['phone', '#e9dcc3', '#2e7d6b'], en: 'Wireless earbuds, sealed', ko: '무선 이어폰, 미개봉', area: 'Gangnam-gu', gu: 'Gangnam-gu', deliv: ['ship'], km: 5.1, price: 45000, nego: false, seller: 'Hyejin', rep: 4.6, status: 'sold', d: { en: 'Duplicate gift, never opened.', ko: '중복 선물, 미개봉.' } },
  { id: 'c8', type: 'service', cat: 'services', art: ['chat', '#2e7d6b', '#ee6f57'], en: 'English & Spanish conversation lessons', ko: '영어·스페인어 회화 수업', area: 'Online / Mapo-gu', gu: 'Mapo-gu', deliv: ['online', 'onsite'], days: ['Mon', 'Wed', 'Sat'], km: 1.0, price: 30000, per: { en: 'per hour', ko: '시간당' }, nego: false, seller: 'Valentina', rep: 5.0, status: 'available', d: { en: 'Relaxed conversation classes for all levels, online or in a café.', ko: '모든 레벨을 위한 편안한 회화 수업, 온라인 또는 카페에서.' } },
  { id: 'c9', type: 'service', cat: 'services', art: ['truck', '#d9993f', '#2e7d6b'], en: 'Small moving help with van', ko: '소형 이사 도움 (밴 포함)', area: 'Seoul (all)', gu: 'all', deliv: ['onsite'], days: ['Sat', 'Sun'], km: 4.0, price: 80000, per: { en: 'per move', ko: '1회' }, nego: true, seller: 'Minho', rep: 4.7, status: 'available', d: { en: 'Two people and a van, up to 3 hours.', ko: '2인과 밴, 최대 3시간.' } },
  { id: 'c10', type: 'service', cat: 'services', art: ['tools', '#7fb2c9', '#3b3f46'], en: 'Phone screen repair', ko: '휴대폰 액정 수리', area: 'Yongsan-gu', gu: 'Yongsan-gu', deliv: ['onsite'], days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], km: 3.0, price: 45000, per: { en: 'from', ko: '부터' }, nego: false, seller: 'FixIt Joon', rep: 4.8, status: 'available', d: { en: 'Same-day repair for most models.', ko: '대부분 모델 당일 수리.' } },
  { id: 'c13', type: 'service', cat: 'services', art: ['book', '#ee6f57', '#2e7d6b'], en: 'Math tutoring for kids', ko: '초등 수학 과외', area: 'Online / Seongdong-gu', gu: 'Seongdong-gu', deliv: ['online', 'onsite'], days: ['Tue', 'Thu'], km: 2.0, price: 25000, per: { en: 'per hour', ko: '시간당' }, nego: false, seller: 'Mina', rep: 5.0, status: 'available', d: { en: 'Patient tutor for ages 7–12, in Korean or English.', ko: '7–12세 대상, 한국어 또는 영어로 친절하게 지도.' } }
];

/* ---------- Perfiles de tiendas (Wholesale y Retail). Datos de ejemplo ---------- */
PG.stores = {
  'Río Verde Imports': { since: 2021, area: 'Yongsan-gu, Seoul', kind: { en: 'Importer', ko: '수입업체' } },
  'Mediterra Trading': { since: 2019, area: 'Gangnam-gu, Seoul', kind: { en: 'Importer & distributor', ko: '수입·유통업체' } , ship: { fee: 3000, over: 30000, days: '1–3' } },
  'Spice Route Co.': { since: 2020, area: 'Guro-gu, Seoul', kind: { en: 'Importer', ko: '수입업체' } , ship: { fee: 3000, over: 30000, days: '2–3' } },
  'Siam Pantry Wholesale': { since: 2022, area: 'Ansan, Gyeonggi', kind: { en: 'Distributor', ko: '유통업체' } },
  'Café Sul Exporters': { since: 2018, area: 'Busan', kind: { en: 'Roaster & exporter', ko: '로스터·수출업체' } , ship: { fee: 3000, over: 30000, days: '1–2' } },
  'Maíz y Más': { since: 2023, area: 'Itaewon, Seoul', kind: { en: 'Manufacturer', ko: '제조업체' } , ship: { fee: 3000, over: 25000, days: '1–2' } },
  'GreenPack Korea': { since: 2017, area: 'Incheon', kind: { en: 'Manufacturer', ko: '제조업체' } },
  'Klinge Pro Supply': { since: 2020, area: 'Seocho-gu, Seoul', kind: { en: 'Distributor', ko: '유통업체' } },
  'Uji Leaf Partners': { since: 2021, area: 'Jongno-gu, Seoul', kind: { en: 'Importer', ko: '수입업체' } },
  'Pangea Market': { since: 2026, area: 'Mapo-gu, Seoul', kind: { en: 'Pangea’s own store', ko: '판게아 직영 스토어' } , ship: { fee: 0, over: null, days: '1–2' } },
  'Choco Atelier': { since: 2022, area: 'Seongsu, Seoul', kind: { en: 'Store', ko: '스토어' } , ship: { fee: 3000, over: 20000, days: '1–2' } },
  'Cape Leaf': { since: 2023, area: 'Mapo-gu, Seoul', kind: { en: 'Store', ko: '스토어' } , ship: { fee: 3000, over: 30000, days: '2–3' } },
  'Maison Lumière': { since: 2021, area: 'Hannam, Seoul', kind: { en: 'Store', ko: '스토어' } , ship: { fee: 3500, over: 40000, days: '2–3' } },
  'Barro Studio': { since: 2022, area: 'Yeonnam, Seoul', kind: { en: 'Store', ko: '스토어' } , ship: { fee: 3000, over: 30000, days: '2–4' } },
  'Southern Knits': { since: 2020, area: 'Gangnam-gu, Seoul', kind: { en: 'Store', ko: '스토어' } , ship: { fee: 0, over: null, days: '1–2' } },
  'Atlas Naturals': { since: 2021, area: 'Itaewon, Seoul', kind: { en: 'Store', ko: '스토어' } , ship: { fee: 3000, over: 25000, days: '1–2' } }
};

/* ---------- Reseñas de ejemplo de tiendas y vendedores (inventadas) ---------- */
const R = (who, stars, date, en, ko, prod) => ({ who, stars, date, en, ko, prod, verified: true });
PG.reviews = {
  'Pangea Market': [R('Sofía R.', 5, '2026-11-28', 'The alfajores arrived in two days and tasted just like home. Free shipping was a nice bonus!', '알파호르가 이틀 만에 왔고 고향 맛 그대로였어요. 무료 배송도 좋았어요!', 'r1'), R('Jun-ho P.', 5, '2026-11-19', 'Well packed, nothing broken. Will order again for the office.', '포장이 꼼꼼해서 깨진 게 없었어요. 사무실용으로 또 주문할게요.', 'r1'), R('Emma L.', 4, '2026-11-02', 'Great taste, a bit sweet for me. Delivery was fast.', '맛있지만 저한테는 조금 달아요. 배송은 빨랐어요.', 'r1')],
  'Mediterra Trading': [R('Restaurant Olivo', 5, '2026-11-25', 'We buy the 5 L tins every month. Consistent quality and the volume price really helps.', '매달 5L 캔을 구매해요. 품질이 일정하고 수량별 가격이 정말 도움이 돼요.', 'w2'), R('Minji K.', 4, '2026-11-14', 'The rigatoni is excellent. Shipping took 3 days.', '리가토니가 훌륭해요. 배송은 3일 걸렸어요.', 'r4'), R('Carlos M.', 5, '2026-10-30', 'Answered my quote request in minutes.', '견적 요청에 몇 분 만에 답해줬어요.', 'w2')],
  'Choco Atelier': [R('Hana S.', 5, '2026-11-21', 'Rich and not too sweet. Arrived with an ice pack.', '진하고 너무 달지 않아요. 아이스팩과 함께 왔어요.', 'r2'), R('Tom W.', 4, '2026-11-08', 'Very good chocolate. I added a second bar to get free shipping.', '아주 좋은 초콜릿이에요. 무료 배송을 받으려고 하나 더 담았어요.', 'r2')],
  'Río Verde Imports': [R('Café Montevideo Seoul', 5, '2026-11-20', 'Real yerba with stems, like in Uruguay. Our customers love it.', '우루과이처럼 줄기가 있는 진짜 예르바예요. 손님들이 좋아해요.', 'w1'), R('Latino Market Itaewon', 4, '2026-10-27', 'Good price from 100 bags. Delivery took a week.', '100팩부터 가격이 좋아요. 배송은 일주일 걸렸어요.', 'w1')],
  'Maíz y Más': [R('Taco Lab', 5, '2026-11-24', 'Tortillas arrived frozen and in perfect shape.', '토르티야가 냉동 상태로 완벽하게 도착했어요.', 'w6'), R('Daniel P.', 4, '2026-11-11', 'The habanero sauce is seriously hot. Love it.', '하바네로 소스가 정말 매워요. 최고예요.', 'r3')],
  'Atlas Naturals': [R('Yuna C.', 5, '2026-11-26', 'Pure argan oil, my hair feels great. Free shipping too.', '순수 아르간 오일이라 머릿결이 좋아졌어요. 무료 배송도 돼요.', 'r11'), R('Grace H.', 4, '2026-11-05', 'Nice hand cream, light smell.', '향이 은은한 좋은 핸드크림이에요.', 'r12')],
  'GreenPack Korea': [R('Bibimbap House', 5, '2026-11-18', 'Strong containers and free delivery. Saved us a lot.', '튼튼한 용기에 무료 배송까지. 많이 절약했어요.', 'w7')],
  'Lucía': [R('Minseo', 5, '2026-11-23', 'The books were brand new, exactly as described. Friendly seller.', '설명대로 새 책이었어요. 친절한 판매자예요.', 'c4'), R('Ji-ho', 5, '2026-11-09', 'Shipped the same day.', '당일 발송해줬어요.', 'c4')],
  'Valentina': [R('Seo-yeon', 5, '2026-11-27', 'Super fun Spanish class, very patient.', '아주 재밌는 스페인어 수업, 정말 친절해요.', 'c8'), R('Kevin', 5, '2026-11-12', 'Helped me prepare for a job interview in English.', '영어 면접 준비를 도와줬어요.', 'c8')],
  'Jiwoo': [R('Hyun', 5, '2026-11-15', 'Phone like new, met at the station as agreed.', '폰이 새것 같았고 약속대로 역에서 만났어요.', 'c1')]
};

PG.origins = { UY: ['Uruguay', '우루과이'], IT: ['Italy', '이탈리아'], IN: ['India', '인도'], TH: ['Thailand', '태국'], BR: ['Brazil', '브라질'], MX: ['Mexico', '멕시코'], KR: ['Korea', '한국'], DE: ['Germany', '독일'], JP: ['Japan', '일본'], BE: ['Belgium', '벨기에'], ZA: ['South Africa', '남아프리카'], FR: ['France', '프랑스'], PT: ['Portugal', '포르투갈'], NZ: ['New Zealand', '뉴질랜드'], MA: ['Morocco', '모로코'], GH: ['Ghana', '가나'] };
