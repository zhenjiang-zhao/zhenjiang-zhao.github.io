import { glint, haze, oval } from './drawing.js';
export { drawSteam } from './steam.js';

// Artwork coordinates. The even-odd cutouts exclude piers, ducks and stones.
// Each band describes [left, right, top, bottom, current speed].
const pools = {
  valley: [1765, 1845, 405, 419, 0.32],
  gorge: [1864, 2093, 521, 564, 0.33],
  station: [1924, 2097, 420, 454, 0.28]
};

const water = {
  valley: {
    mask: new Path2D(
      'M946 431L983 410L1008 400H1289L1310 417L1350 431L1391 441H901Z' +
      'M1024 400H1036L1039 423H1020Z M1113 400H1127L1131 429H1109Z' +
      'M1197 400H1208L1213 428H1193Z M1274 400H1285L1290 426H1270Z' +
      'M1765 407L1815 405L1844 412L1839 416L1812 417L1803 419L1784 415L1770 412Z' +
      'M250 431L271 407L302 401L361 404L330 422L349 432Z'
    ),
    bands: [[899, 1392, 400, 441, 0.9], pools.valley, [250, 360, 402, 432, 0.5]]
  },
  temple: {
    mask: new Path2D(
      'M268 435L347 426L416 427L442 436L527 436L581 421L702 423L717 439L802 442L854 439L830 489H301Z' +
      'M644 449H705V464H644Z M1081 474L1103 462L1184 463L1156 485L1102 483Z' +
      'M1233 489L1274 470L1318 475L1358 475L1448 474L1502 465L1579 465L1494 480L1481 492Z' +
      'M1327 481L1343 478L1359 481L1354 488L1323 489Z' +
      'M1700 483L1731 462L1751 455L1793 454L1811 463L1822 473L1816 488L1705 492Z'
    ),
    bands: [[265, 858, 421, 489, 0.52], [1070, 1190, 461, 485, 0.7],
      [1233, 1584, 464, 492, 1], [1690, 1828, 454, 492, 1.45]]
  },
  tokyo: {
    mask: new Path2D(
      'M568 477L596 442L1530 439L1579 459L1785 490L1634 498H525Z' +
      'M751 442H790V457H751Z M950 441H985V457H950Z M1141 440.5H1172V458H1141Z' +
      'M1320 440H1350V458H1320Z M1490 439.2H1523V460H1490Z'
    ),
    bands: [[523, 1788, 438, 498, 1.4]]
  },
  gate: {
    mask: new Path2D(
      'M1426 541Q1436 536 1462 536Q1490 536 1506 542Q1495 548 1462 548Q1430 547 1426 541Z' +
      'M1585 620L1638 613L1645 607L1643 601L1664 598L1690 593L1692 590L1706 589L1691 607' +
      'Q1738 615 1779 605L1774 594L1806 593L1824 590L1812 573L1827 569V565L1846 562' +
      'L1893 553L1891 547L1934 545L1944 541H1967L1972 549L1958 554H2026L2022 563' +
      'L2050 565L2044 572L2004 578L1988 587L1984 597L1956 599L1945 609L1915 622H1585Z'
    ),
    bands: [[1424, 1508, 536, 548, 0.2], [1584, 2051, 541, 622, 0.68]],
    highlights: [[1841, 570, 17, 48], [1901, 555, 21, 54], [1969, 555, 20, 42]]
  },
  gorge: {
    mask: new Path2D(
      'M470 573L519 571L523 567L601 564V553L701 551L776 553V540L811 540L861 542' +
      'L858 531L832 523L835 521L970 513L1092 505L1103 496L1146 491H1289L1280 505L1374 512' +
      'L1470 521L1464 529L1434 545L1421 535L1397 545L1385 534L1366 530L1340 554' +
      'L1436 559L1488 570L1572 577L1688 586L1609 605H778L686 598L482 591Z' +
      'M1865 538L1904 534V530L1937 525L1942 521L2018 522L2038 529L2072 531L2092 537' +
      'L2079 557L2041 561L1978 564L1948 552H1921L1909 562L1874 553Z'
    ),
    bands: [[469, 1689, 491, 605, 1.05], pools.gorge],
    highlights: [[1201, 492, 41, 52], [1196, 546, 91, 57], [2046, 530, 18, 26]]
  },
  canal: {
    // Trace each opening below the brick viaduct and end at the moored boat.
    mask: new Path2D(
      'M24 558L66 534L82 512H108L116 528L172 554H225L253 557L338 552L523 543L627 536' +
      'L661 530V526L769 514L774 511L811 510V533L861 534L891 527V511L1045 521L1049 530' +
      'L1072 538L1124 537L1145 531V526L1207 534H1293L1306 531L1339 536H1397L1428 530' +
      'V517L1478 510L1546 512L1578 516V530L1608 535H1639V540L1674 546L1678 563' +
      'L1684 573L1730 589L1777 596H1374L1260 591H88L27 578Z'
    ),
    bands: [[23, 1778, 510, 596, 0.7]],
    highlights: [[174, 555, 18, 32], [585, 540, 21, 50], [733, 522, 26, 67], [962, 518, 28, 69],
      [1242, 536, 21, 51], [1283, 536, 19, 51], [1529, 515, 20, 71]]
  },
  station: {
    // Only the onsen and the stream below the footbridge are open water.
    mask: new Path2D(
      'M1925 433L1966 426L1986 422L2009 420L2047 424L2074 429L2066 441L2096 448' +
      'L2072 453L2019 454L1977 449L1970 441L1943 435Z' +
      'M1560 551L1660 536L1783 524L1842 518L1900 509L1911 495H1921V504L1932 505V495' +
      'L2005 493H2042L2001 508L1985 521L1951 531L1917 524L1892 531L1870 546H1839' +
      'L1807 560H1560Z'
    ),
    bands: [pools.station, [1559, 2043, 493, 560, 0.94]],
    highlights: [[2040, 425, 16, 26], [1958, 496, 14, 26], [1731, 531, 24, 28]]
  }
};

export function waterMask(name) {
  return water[name].mask;
}

// For a hit inside the water mask, distinguish a bath from a nearby stream.
export function inPool(name, x, y) {
  if (!pools[name]) return false;
  const [left, right, top, bottom] = pools[name];
  return x >= left && x <= right && y >= top && y <= bottom;
}

function fract(n) {
  return n - Math.floor(n);
}

function flow(ctx, name, t, image, offset, breeze, rain, view) {
  const scene = water[name];
  const intensity = 0.42;
  const strength = intensity * (1 + 0.17 * breeze + 0.09 * rain);
  // Gusts change amplitude only. Keep the current's clock monotonic.
  const seconds = t * 0.65;
  const matrix = ctx.getTransform();
  const scale = matrix.d;
  const step = Math.max(1, Math.round(scale));
  ctx.save();
  ctx.clip(scene.mask, 'evenodd');
  // Draw whole device rows, avoiding seams when a CSS pixel spans a fractional
  // number of backing pixels. Only source sampling includes the painting shift.
  ctx.setTransform(matrix.a, 0, 0, 1, matrix.e, 0);
  for (const [left, right, top, bottom, speed] of scene.bands) {
    if (left > view.right || right < view.left) continue;
    const first = Math.floor(top * scale + matrix.f);
    const end = Math.ceil(bottom * scale + matrix.f);
    for (let row = first; row < end; row += step) {
      const y = (row - matrix.f) / scale;
      const perspective = 0.42 + 0.58 * (y - top) / (bottom - top);
      // Travel downstream at different positive speeds. Never reverse the
      // whole band in sync, even when small wave crests cross one another.
      const a = 1.47 * (y - seconds * (2.3 + speed));
      const b = 0.33 * (y - seconds * (4.7 + speed));
      const c = 2.13 * (y - seconds * (1.6 + speed));
      const amp = perspective * speed * strength;
      const dx = (1.26 * Math.sin(a) + 2.21 * Math.cos(b) + Math.sin(c)) * amp;
      const dy = (0.53 * Math.cos(a) + 0.96 * Math.sin(b)) * amp;
      ctx.drawImage(image, left + dx, y + offset + dy, right - left, step / scale,
        left, row, right - left, step);
    }
  }
  ctx.setTransform(matrix);
  for (const [left, right, top, bottom, speed] of scene.bands) {
    if (left > view.right || right < view.left) continue;
    const width = right - left;
    for (let i = 0; i < Math.min(175, width * 0.17); i++) {
      const size = fract(i * 0.414214);
      const depth = fract(i * 0.618034 + seconds * (0.06 + 0.032 * size) * speed);
      const y = top + depth * (bottom - top);
      const phase = seconds * (1.2 + size) + i * 2.38;
      const x = right - (fract(i * 0.732051) * width + seconds * (6 + 7 * size) * speed) % width;
      if (x < view.left || x > view.right) continue;
      const shine = 0.5 + 0.5 * Math.sin(phase);
      const fade = Math.min(1, depth * 8, (1 - depth) * 8, (x - left) / 8, (right - x) / 8);
      ctx.globalAlpha = fade * intensity * (0.1 + 0.25 * Math.pow(shine, 3)) * (0.46 + 0.54 * depth);
      oval(ctx, x, y, (1.4 + 4 * size + 4 * shine) * (0.62 + 0.5 * depth),
        0.26 + 0.23 * shine, size > 0.79 ? '#ffe6b4' : '#b6defb');
    }
  }
  ctx.restore();
}

function ripples(ctx, x, y, radius, t) {
  const age = t - Math.floor(t);
  ctx.strokeStyle = 'rgba(243,250,255,' + (0.64 * (1 - age)) + ')';
  ctx.lineWidth = 0.62;
  ctx.beginPath();
  ctx.ellipse(x, y, 1 + age * radius, 0.6 + age * radius * 0.19, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function ring(ctx, x, y, age, radius, alpha) {
  const r = 0.8 + radius * (1 - Math.pow(1 - age, 1.6));
  ctx.strokeStyle = 'rgba(215,239,255,' + alpha * Math.pow(1 - age, 1.5) + ')';
  ctx.lineWidth = 0.51 + alpha * 0.31;
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.155 + 0.18, 0, 0, Math.PI * 2);
  ctx.stroke();
}

export function drawBamboo(ctx, t, light, breeze = 0) {
  ctx.save();
  // A continuous jet carries two trains of highlights, offset in time.
  ctx.beginPath();
  ctx.moveTo(1132, 443);
  ctx.quadraticCurveTo(1134.2, 444.5, 1135.25 + 0.4 * breeze, 462.6);
  ctx.lineWidth = 1.16;
  ctx.strokeStyle = 'rgba(206,235,255,.37)';
  ctx.stroke();
  for (let i = 0; i < 17; i++) {
    const a = i < 9 ? fract(t * 1.89 + i / 9) : fract(t * 2.17 + i / 8 + 0.33);
    const x = 1132 + 3.25 * a + 0.24 * Math.sin(4 * i + t) + breeze * 0.4 * a * a;
    const y = 443 + 3 * a + 16.6 * a * a;
    oval(ctx, x, y, 0.46 + 0.22 * a, 0.64 + 1.27 * a, 'rgba(226,246,255,' + (0.35 + 0.53 * a) + ')');
  }
  for (let i = 0; i < 3; i++) {
    const a = fract(0.77 * t + i / 3);
    ring(ctx, 1135, 463.3, a, 12.5, 0.95);
    oval(ctx, 1135 + (i - 1) * 2.7 * a, 463.1 - 3.6 * Math.sin(Math.PI * a),
      0.63, 0.95, 'rgba(233,249,255,' + (0.7 * (1 - a)) + ')');
  }
  ctx.restore();
}

export function drawGate(ctx, t, light, breeze, view) {
  if (view.left > 1508 || view.right < 1424) return;
  ctx.save();
  // Follow the painted thread of water. Highlights accelerate as it falls.
  const shift = light === 'day' ? 0 : light === 'dawn' ? 1.8 : 2.2;
  const drift = 0.32 * breeze;
  for (let i = 0; i < 7; i++) {
    const a = fract(2.1 * t + i / 7 + 0.023 * Math.sin(t * 3 + i));
    const x = 1459.1 + shift + 2.1 * a * (2 - a) + drift * a * a;
    const y = 508.6 + 10.4 * a + 20 * a * a;
    ctx.globalAlpha = (light === 'day' ? 0.9 : 0.7) * Math.sin(Math.PI * a);
    oval(ctx, x - 0.6, y, 0.4, 0.7 + a, 'rgba(38,78,103,.6)');
    oval(ctx, x, y, 0.58, 1 + 1.8 * a, '#f5feff');
  }
  ctx.globalAlpha = 1;
  ctx.clip(water.gate.mask);
  ctx.translate(shift + drift, 0);
  for (let i = 0; i < 3; i++) {
    const a = fract(t * 0.74 + i / 3);
    ring(ctx, 1461.2, 539.5, a, 19, 0.9);
    oval(ctx, 1461.2 + (i - 1) * 3.7 * a, 539 - 2.4 * Math.sin(Math.PI * a),
      0.62, 0.8, 'rgba(235,249,255,' + (0.7 * (1 - a)) + ')');
  }
  ctx.restore();
}

const waterfall = new Path2D('M1752 434L1766 426L1794 423L1804 425L1796 441L1793 457L1747 459Z');

function streamX(x, u, f, phase) {
  return x - 3.9 * Math.sin(f * 1.54) - (3 + 5 * u) * f + 0.44 * Math.cos(5 * f + phase);
}

function streamY(y, f) {
  return y + (457 - y) * (0.25 * f + 0.75 * f * f);
}

function cascade(ctx, t) {
  ctx.save();
  ctx.clip(waterfall);
  ctx.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const u = fract(i * 0.618034);
    const x = 1757 + 46 * u;
    const y = 432 - 8 * Math.sqrt(u);
    const a = fract(t * (1.02 + 0.67 * fract(i * 0.75488)) + i * 0.3712);
    const b = Math.max(0, a - 0.105 - 0.17 * u);
    const mid = 0.5 * (a + b);
    const phase = 2 * i + t;
    ctx.strokeStyle = 'rgba(206,239,255,' + (0.13 + 0.42 * Math.pow(Math.sin(Math.PI * a), 2)) + ')';
    ctx.lineWidth = 0.48 + 1.08 * fract(i * 0.223);
    ctx.beginPath();
    ctx.moveTo(streamX(x, u, b, phase), streamY(y, b));
    ctx.quadraticCurveTo(streamX(x, u, mid, phase), streamY(y, mid), streamX(x, u, a, phase), streamY(y, a));
    ctx.stroke();
  }
  ctx.restore();

  for (let i = 0; i < 52; i++) {
    const a = fract(t * (1.23 + fract(i * 0.213)) + 0.785 * i);
    const x = 1747 + 45 * fract(0.617 * i) - 6 * a;
    const y = 458 + 2.2 * Math.sin(i) - Math.sin(Math.PI * a) * (1 + 5.3 * fract(i * 0.362)) + 3 * a;
    oval(ctx, x, y, 0.56 + 1.27 * a, 0.5 + 0.39 * a, 'rgba(219,244,255,' + (0.55 * (1 - a)) + ')');
  }
  for (let i = 0; i < 9; i++) {
    const a = fract(t * (0.63 + 0.24 * fract(i * 0.414214)) + 0.317 * i);
    ring(ctx, 1750 + i * 5.5 - a * 8, 459 + a * 4 + i % 3, a, 11 + i % 4, 0.58);
  }
}

function spring(ctx, t, light, view) {
  glint(ctx, 493, 449, 15, 27, t, 0.57 * light);
  glint(ctx, 1291, 474, 9, 18, t, 0.59 * light);
  glint(ctx, 765, 448, 14, 31, t * 0.87, 0.48 * light);
  glint(ctx, 1771, 470, 14, 16, t, 0.31 * light);
  ripples(ctx, 653, 461, 17, t * 0.22);
  ripples(ctx, 691, 462, 14, t * 0.22 + 0.37);
  ripples(ctx, 1759, 463, 15, t * 0.44);

  if (view.right > 1730) cascade(ctx, t);
  if (light > 0.5) haze(ctx, 1272, 385, 19, 'rgba(255,189,83,.16)');
}

// Each reflection sits over its own painted light source.
function waterfront(ctx, light, t) {
  const night = light === 'night';
  const dusk = light === 'dusk';
  const lit = night || dusk;
  if (night) {
    const glow = 0.24 + 0.18 * Math.sin(t * 1.5);
    haze(ctx, 1259, 304, 6, 'rgba(255,103,63,' + glow + ')');
    haze(ctx, 1595, 382, 17, 'rgba(250,177,76,.1)');
    glint(ctx, 1260, 446, 38, 50, t, 0.8);
    glint(ctx, 1397, 444, 25, 49, t * 0.87, 0.6, '#82eaff');
  }
  if (dusk) glint(ctx, 745, 445, 34, 48, t, 0.7);
  const color = lit ? '#ffe9ac' : '#dff7ff';
  glint(ctx, 485, 478, 25, 17, t, 0.47, color);
  glint(ctx, 908, 444, 19, 46, t * 0.8, 0.46, color);
  glint(ctx, 1190, 457, 36, 30, t * 1.1, 0.42, '#d4f4ff');
  glint(ctx, 1548, 450, 16, 40, t, 0.38, color);
}

export function drawWater(ctx, name, light, t, image, offset, breeze, rain, view) {
  flow(ctx, name, t, image, offset, breeze, rain, view);
  ctx.save();
  const warmth = { dawn: 0.32, day: 0, dusk: 0.8, night: 1 }[light];
  if (name === 'temple') spring(ctx, t, warmth, view);
  if (name === 'tokyo') waterfront(ctx, light, t);
  if (name === 'valley') {
    glint(ctx, 1194, 431, 95, 16, t, 0.24, '#cfeaff');
    glint(ctx, 1076, 410, 72, 22, t * 0.8, 0.27, '#d8f1ff');
  }
  const scene = water[name];
  if (scene.highlights) {
    ctx.clip(scene.mask, 'evenodd');
    for (const [x, y, width, height] of scene.highlights) {
      if (x + width < view.left || x - width > view.right) continue;
      const moon = name === 'gorge' && x < 1300;
      const color = moon || warmth < 0.5 ? '#eaf5ff' : '#ffe4ae';
      glint(ctx, x, y, width, height, t + x, 0.23 + 0.27 * warmth, color);
    }
  }
  ctx.restore();
}
