import { oval } from './drawing.js';
import { waterMask } from './water.js';
import { lamplight } from './weather.js';

// In the painting's coordinates, the farther bank and the near edge of the water.
const shores = { valley: [400, 441], temple: [422, 489], tokyo: [442, 491] };
const tau = Math.PI * 2;
const random = Math.random;

// Choose a depth and an impact point once. A gust changes the bearing of
// incoming drops without moving the entire rain field from side to side.
function makeDrop(scene, time, power, wind, test) {
  const { name, place } = scene;
  const [bank, edge] = shores[name];
  const depth = random();
  const far = depth < 0.45;
  const front = depth > 0.87;
  const z = random();
  const x = random() * 2172;
  let y = bank + (edge - bank) * z;
  if (far) y = bank - 3 - (bank - place.top) * (0.1 + 0.49 * z);
  if (front) y = place.top + place.height + 8 + 23 * z;
  const wet = !front && !far && test.isPointInPath(waterMask(name), x, y, 'evenodd');
  const size = Math.pow(random(), 1.78);
  const mass = Math.min(1, size * (0.82 + 0.16 * power) + 0.225 * power);
  const scale = far ? 0.66 : front ? 1.36 : 0.85 + 0.36 * z;
  const speed = (175 + size * 207 + 48 * random()) * scale * (0.91 + 0.18 * power);
  const drift = (0.53 + 0.17 * random()) * (1.16 - 0.51 * size);
  const slope = (random() - 0.5) * 0.055 + wind * drift;
  return {
    x, y, mass, speed, slope, wet, far, front, z,
    impact: time + (y - place.top + 6) / speed,
    length: speed * (0.012 + 0.009 * random()) * (1.04 + 0.55 * mass),
    width: (0.65 + 0.71 * mass) * scale,
    alpha: scale * (0.75 + 0.41 * random()),
    phase: random() * tau
  };
}

function falling(ctx, scene, drop, age) {
  const { slope, length, width, mass } = drop;
  const distance = -age * drop.speed;
  const y = drop.y - distance;
  const x = drop.x - distance * slope;
  const glow = scene.light === 'day' ? 0 : lamplight(scene.name, x, y);
  const fade = drop.wet || drop.front ? 1 : Math.min(1, distance / (drop.far ? 20 : 9));
  const gain = scene.name === 'tokyo' ? 1.63 : 1.4;
  const alpha = (0.34 + 0.34 * mass + glow * 0.14) * drop.alpha * gain * fade;
  const tailX = x - slope * length;
  const tailY = y - length;
  ctx.lineWidth = width;
  ctx.globalAlpha = Math.min(1, alpha);
  if (length < 3.4 || drop.far) {
    ctx.strokeStyle = glow > 0.32 ? '#f8dfb1' : '#bed9f3';
  } else {
    const tint = glow > 0.32 ? '255,228,181' : '208,232,250';
    const gradient = ctx.createLinearGradient(tailX, tailY, x, y);
    gradient.addColorStop(0, 'rgba(' + tint + ',0)');
    gradient.addColorStop(0.46, 'rgba(' + tint + ',.67)');
    gradient.addColorStop(1, 'rgba(' + tint + ',.96)');
    ctx.strokeStyle = gradient;
  }
  ctx.beginPath();
  ctx.moveTo(tailX, tailY);
  ctx.lineTo(x, y);
  ctx.stroke();
  if (mass > 0.49 && !drop.far) {
    oval(ctx, x, y, width * 0.49, width * 0.63, glow > 0.32 ? '#fff1cd' : '#effaff');
  }
}

// Short arcs break up a reflected highlight as the wave spreads.
function crest(ctx, x, y, radius, aspect, phase, opacity, lit) {
  if (opacity < 0.025) return;
  const h = 0.22 + radius * aspect;
  ctx.lineWidth = 0.57 + 0.51 * opacity;
  ctx.globalAlpha = opacity * 0.54;
  ctx.strokeStyle = '#061836';
  ctx.beginPath();
  ctx.ellipse(x, y + 0.48, radius, h, 0, 0.07, Math.PI * 1.9);
  ctx.stroke();
  ctx.strokeStyle = lit ? '#ffe6b5' : '#cce8fd';
  for (let i = 0; i < 3; i++) {
    const start = phase + i * tau / 3;
    ctx.globalAlpha = opacity * (i === 0 ? 0.89 : i === 1 ? 0.38 : 0.61);
    ctx.beginPath();
    ctx.ellipse(x, y, radius, h, 0, start, start + (i === 0 ? 1.84 : 1.41));
    ctx.stroke();
  }
}

function impact(ctx, scene, drop, age, wind) {
  const { mass, z, phase } = drop;
  const pool = scene.name === 'valley' && drop.x > 1700;
  const depth = pool ? 0.69 : 0.70 + 0.43 * z;
  const duration = (0.36 + 0.58 * mass) * depth;
  if (age >= duration) return;
  const progress = age / duration;
  const span = (5 + 12.3 * mass) * depth * (pool ? 0.73 : 1);
  const current = scene.name === 'temple' && drop.x > 1690 ? -4.3 : 0.64;
  const x = drop.x + age * (current + wind * 0.88);
  const y = drop.y + age * (0.41 + 0.86 * z);
  const aspect = 0.12 + 0.10 * z;
  const lit = scene.light !== 'day' && (lamplight(scene.name, x, y) > 0.14 ||
    (scene.name === 'tokyo' && Math.sin(x * 0.116) > 0.48));
  const alpha = Math.min(1, (0.51 + 0.55 * mass) * (0.79 + 0.23 * z) * (1 - progress));
  const radius = 0.45 + span * Math.pow(progress, 0.79);
  crest(ctx, x, y, radius, aspect, phase + 0.22 * age, alpha, lit);
  if (mass > 0.44 && age > 0.105) {
    const echo = 0.45 + span * 0.93 * Math.pow((age - 0.105) / duration, 0.79);
    crest(ctx, x, y, echo, aspect, phase + 2.3, alpha * 0.53, lit);
  }
}

function splash(ctx, drop, age, wind) {
  const { x, y, mass } = drop;
  if (age < 0.085) {
    ctx.globalAlpha = (1 - age / 0.085) * (0.49 + 0.41 * mass);
    oval(ctx, x, y, 0.42 + 0.6 * mass, 0.27 + 0.35 * mass, '#e0f4ff');
  }
  if (mass < 0.32) return;
  const count = mass > 0.74 ? 3 : 1;
  for (let i = 0; i < count; i++) {
    const u = age / (0.082 + 0.082 * mass - 0.018 * i);
    if (u >= 1) continue;
    const side = i === 0 ? Math.sin(drop.phase) * 0.5 : i === 1 ? -1 : 1;
    const dx = u * (wind * 1.55 + side * (1.4 + mass * 2.1));
    const dy = 4 * u * (1 - u) * (0.54 + 3.1 * mass) * (1 - i * 0.22);
    ctx.globalAlpha = (0.46 + 0.3 * mass) * (1 - u * u);
    oval(ctx, x + dx, y - dy, 0.24 + 0.23 * mass, 0.28 + 0.43 * mass, '#e0f4ff');
  }
}

export function createRain() {
  // The hit test stays in the original painting coordinates, independent of DPR.
  const test = document.createElement('canvas').getContext('2d');
  let drops = [];
  let remainder = 0;
  return function drawRain(ctx, scene, t, dt, amount, wind, view) {
    const rate = amount * (590 + 100 * amount);
    const power = Math.max(0, 1.2 * amount - 0.26);
    const fill = drops.length === 0 && amount > 0.1;
    remainder += rate * (fill ? 2 : dt) * (0.96 + 0.12 * Math.sin(t * 1.52));
    while (remainder >= 1) {
      const birth = t - Math.random() * (fill ? 2 : dt);
      drops.push(makeDrop(scene, birth, power, wind, test));
      remainder--;
    }
    drops = drops.filter(d => t < d.impact + (d.wet ? 1.1 : 0));
    ctx.save();
    ctx.lineCap = 'round';
    ctx.save();
    ctx.clip(waterMask(scene.name), 'evenodd');
    for (const d of drops) {
      if (t >= d.impact && d.x >= view.left && d.x <= view.right) {
        impact(ctx, scene, d, t - d.impact, wind);
      }
    }
    ctx.restore();
    for (const d of drops) {
      const age = t - d.impact;
      const x = d.x + d.slope * d.speed * Math.min(0, age);
      if (x < view.left || x > view.right) continue;
      if (age < 0) falling(ctx, scene, d, age);
      else if (age < 0.165) splash(ctx, d, age, wind);
    }
    ctx.restore();
  };
}
