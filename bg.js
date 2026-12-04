/* PANGEA backgrounds: dotted world map with parcel routes to Seoul, Seoul skyline, and section headers. All drawn in code. */
window.PG = window.PG || {};
(function () {
  /* rough continent outlines [lon, lat] — stylised, good enough for a dot map */
  const LAND = [
    [[-168,66],[-160,71],[-140,70],[-120,72],[-95,73],[-80,68],[-62,60],[-55,52],[-66,45],[-75,38],[-81,30],[-80,25],[-90,29],[-97,26],[-97,20],[-90,15],[-83,9],[-78,8],[-85,14],[-105,20],[-112,30],[-118,34],[-124,40],[-124,48],[-135,58],[-150,60],[-165,60]],
    [[-55,60],[-45,60],[-20,70],[-20,80],[-60,82],[-72,77],[-60,70]],
    [[-80,9],[-72,12],[-60,10],[-50,0],[-35,-5],[-38,-13],[-48,-25],[-58,-35],[-65,-42],[-68,-55],[-75,-50],[-73,-38],[-71,-18],[-81,-5]],
    [[-10,36],[-9,43],[-2,44],[-5,48],[2,51],[8,54],[5,58],[10,63],[20,70],[30,71],[42,67],[45,55],[40,47],[30,45],[28,41],[22,37],[15,38],[12,44],[8,44],[3,43],[-2,37]],
    [[-6,50],[2,51],[0,55],[-3,59],[-6,57]],
    [[-17,21],[-12,28],[-6,35],[10,37],[20,32],[32,31],[35,28],[43,12],[51,12],[41,-2],[40,-15],[33,-26],[20,-35],[17,-29],[12,-17],[13,-5],[9,4],[-8,4],[-15,11]],
    [[44,-25],[49,-15],[50,-25]],
    [[26,40],[36,36],[34,28],[43,13],[52,16],[60,23],[66,25],[72,21],[77,8],[80,15],[88,22],[92,22],[97,16],[98,8],[103,1],[104,9],[108,11],[109,20],[121,23],[122,31],[121,40],[126,37],[129,35],[130,42],[140,46],[142,53],[160,60],[163,56],[180,65],[180,71],[140,74],[105,78],[80,74],[60,70],[42,67],[45,55],[40,47],[30,45]],
    [[130,31],[140,35],[142,40],[141,45],[145,44],[140,41],[136,35],[131,34]],
    [[95,5],[106,-6],[115,-8],[125,-9],[141,-9],[150,-6],[141,-2],[130,-1],[120,1],[118,6],[109,2],[104,0]],
    [[114,-22],[122,-17],[130,-12],[137,-12],[142,-11],[146,-19],[153,-26],[150,-37],[140,-38],[130,-32],[115,-34]],
    [[172,-35],[178,-38],[170,-46],[167,-45]]
  ];
  const inPoly = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  const X = lon => lon + 180, Y = lat => 85 - lat; /* viewBox 0 0 360 150 */
  let dotPath = '';
  for (let lat = 82; lat > -60; lat -= 3) for (let lon = -178; lon < 180; lon += 3) if (LAND.some(P => inPoly(lon, lat, P))) dotPath += `M${X(lon)} ${Y(lat)}h0`;

  const SEOUL = [127, 37.5];
  const FROM = [[-56, -34], [12, 42], [-99, 19], [77, 28], [-47, -15], [4, 50], [100, 13], [28, -26], [-74, 41], [151, -33]];
  const route = ([lo, la]) => { const x0 = X(lo), y0 = Y(la), x1 = X(SEOUL[0]), y1 = Y(SEOUL[1]); const mx = (x0 + x1) / 2, my = Math.min(y0, y1) - Math.abs(x1 - x0) * 0.25 - 8; return `M${x0} ${y0}Q${mx} ${my} ${x1} ${y1}`; };
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* opts: dot colour, route colour, how many parcels */
  PG.bgMap = function (o = {}) {
    const dot = o.dot || '#1e8077', line = o.line || '#e9644b', n = o.parcels ?? 6;
    const routes = FROM.map(route);
    const parcels = reduce() ? '' : routes.slice(0, n).map((d, i) => `<g><rect x="-2.6" y="-2.2" width="5.2" height="4.4" rx=".8" fill="#d9a35f"/><rect x="-.5" y="-2.2" width="1" height="4.4" fill="#fff" opacity=".55"/><animateMotion dur="${9 + i * 1.7}s" begin="${-i * 2.3}s" repeatCount="indefinite" path="${d}" rotate="0"/></g>`).join('');
    const [sx, sy] = [X(SEOUL[0]), Y(SEOUL[1])];
    return `<svg class="worldmap" viewBox="0 0 360 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <path d="${dotPath}" stroke="${dot}" stroke-width="1.35" stroke-linecap="round" opacity="${o.dotOp ?? .2}"/>
      <g fill="none" stroke="${line}" stroke-width=".55" stroke-dasharray="1.6 2.2" opacity="${o.lineOp ?? .45}">${routes.map(d => `<path d="${d}"/>`).join('')}</g>
      ${parcels}
      <circle cx="${sx}" cy="${sy}" r="2.4" fill="${line}"/>${reduce() ? '' : `<circle cx="${sx}" cy="${sy}" r="2.4" fill="none" stroke="${line}" stroke-width=".7"><animate attributeName="r" values="2.4;9" dur="2.4s" repeatCount="indefinite"/><animate attributeName="opacity" values=".9;0" dur="2.4s" repeatCount="indefinite"/></circle>`}
      <text x="${sx + 4}" y="${sy - 3.5}" font-size="5" font-family="Fredoka,Nunito,sans-serif" font-weight="600" fill="${line}">Seoul</text>
    </svg>`;
  };

  /* Seoul skyline at sunset: mountains, Namsan hill with N Seoul Tower, buildings with lit windows */
  PG.skyline = function (o = {}) {
    let s = 7; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    const far = o.far || '#fbe0cb', mid = o.mid || '#f2bc9f', near = o.near || '#f3c6ad', win = o.win || '#fff4e0';
    let b = '', w = '';
    for (let x = -10; x < 1210;) {
      const bw = 26 + rnd() * 46, nearTower = x > 470 && x < 730, bh = (nearTower ? 30 : 46) + rnd() * (nearTower ? 40 : 96);
      b += `<rect x="${x.toFixed(0)}" y="${(220 - bh).toFixed(0)}" width="${bw.toFixed(0)}" height="${bh.toFixed(0)}" rx="2"/>`;
      for (let wy = 220 - bh + 8; wy < 212; wy += 12) for (let wx = x + 6; wx < x + bw - 8; wx += 10) if (rnd() > 0.72) w += `<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="4" height="5"/>`;
      x += bw + 3 + rnd() * 6;
    }
    return `<svg class="skyline" viewBox="0 0 1200 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <path d="M0 150 L90 96 L170 128 L260 70 L340 112 L430 84 L520 130 L600 104 L700 140 L880 120 L980 76 L1060 110 L1140 88 L1200 104 V220 H0Z" fill="${far}" opacity=".7"/>
      <path d="M430 190 Q520 112 600 108 Q680 112 770 190Z" fill="${mid}"/>
      <g fill="${mid}"><rect x="596" y="44" width="8" height="66"/><rect x="586" y="52" width="28" height="12" rx="5"/><rect x="590" y="64" width="20" height="6" rx="3"/><rect x="598.5" y="10" width="3" height="36"/></g>
      ${o.blink === false ? '' : `<circle cx="600" cy="10" r="3" fill="#ff7a59"><animate attributeName="opacity" values="1;.2;1" dur="2s" repeatCount="indefinite"/></circle>`}
      <g fill="${near}">${b}</g><g fill="${win}" opacity=".8">${w}</g>
    </svg>`;
  };

  /* section header decorations */
  PG.deco = function (mode) {
    if (mode === 'wholesale') {
      let c = ''; const cols = ['#14605a', '#1e8077', '#2ba595'];
      [[0, 60], [96, 60], [192, 60], [40, 10], [136, 10]].forEach(([x, y], i) => { c += `<g transform="translate(${180 + x} ${y})"><rect width="92" height="46" rx="3" fill="${cols[i % 3]}"/>${[...Array(9)].map((_, k) => `<rect x="${8 + k * 9}" y="6" width="3" height="34" fill="#fff" opacity=".22"/>`).join('')}</g>`; });
      c += `<g transform="translate(60 72)"><rect width="78" height="6" fill="#9a6620"/><rect x="0" y="10" width="78" height="6" fill="#9a6620"/><rect x="4" y="4" width="8" height="8" fill="#9a6620"/><rect x="35" y="4" width="8" height="8" fill="#9a6620"/><rect x="66" y="4" width="8" height="8" fill="#9a6620"/>${[[2, -30], [40, -30], [21, -62]].map(([x, y]) => `<rect x="${x}" y="${y}" width="36" height="30" rx="3" fill="#d9a35f"/><rect x="${x + 16}" y="${y}" width="4" height="30" fill="#fff" opacity=".5"/>`).join('')}</g>`;
      return `<svg class="deco" viewBox="0 0 480 120" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">${c}</svg>`;
    }
    if (mode === 'retail') {
      const bag = (x, s, col) => `<g transform="translate(${x} ${120 - 70 * s}) scale(${s})"><path d="M14 18v-6a12 12 0 0 1 24 0v6" fill="none" stroke="${col}" stroke-width="4"/><path d="M0 18h52l-4 52H4z" fill="${col}"/></g>`;
      const box = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#d9a35f"/><rect x="${x + w / 2 - 4}" y="${y}" width="8" height="${h}" fill="#fff" opacity=".5"/><rect x="${x}" y="${y + h * .38}" width="${w}" height="4" fill="#9a6620" opacity=".25"/>`;
      return `<svg class="deco" viewBox="0 0 480 120" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
        <rect x="120" y="-10" width="420" height="22" fill="#fff" opacity=".35" transform="rotate(-8 300 0)"/>
        ${box(200, 58, 70, 62)}${box(250, 18, 56, 44)}${box(310, 70, 54, 50)}${bag(375, 1, '#e9644b')}${bag(420, .8, '#1e8077')}${bag(150, .7, '#9a6620')}</svg>`;
    }
    let h = ''; const roofs = ['#e9644b', '#c24e38', '#1e8077', '#d9a35f'];
    [[150, 46], [214, 60], [290, 40], [350, 56], [420, 44]].forEach(([x, hh], i) => { const w = 54; h += `<g transform="translate(${x} ${120 - hh})"><rect width="${w}" height="${hh}" fill="#f6d2c4"/><path d="M-6 2 L${w / 2} -22 L${w + 6} 2Z" fill="${roofs[i % 4]}"/><rect x="10" y="12" width="12" height="12" rx="2" fill="#ffe3a8"/><rect x="31" y="${hh - 24}" width="13" height="24" rx="2" fill="#c97b62"/></g>`; });
    h += `<g transform="translate(110 70)"><rect x="8" y="22" width="5" height="28" fill="#9a6620"/><circle cx="10" cy="18" r="16" fill="#8fc87e"/></g><g transform="translate(270 0)"><rect x="12" y="12" width="3" height="40" fill="#c24e38" opacity=".6"/><rect x="6" y="18" width="15" height="6" rx="3" fill="#c24e38" opacity=".6"/></g>`;
    return `<svg class="deco" viewBox="0 0 480 120" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">${h}</svg>`;
  };
})();
