import { lamplight } from './weather.js';

const width = 2172;
const tau = 2 * Math.PI;

// Cache the bright cores and the much softer flakes nearest the viewer.
function sprite(color, soft) {
  const tile = document.createElement('canvas');
  tile.width = tile.height = 32;
  const ctx = tile.getContext('2d');
  const fill = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  const tint = alpha => 'rgba(' + color + ',' + alpha + ')';
  fill.addColorStop(0, tint(1));
  fill.addColorStop(0.38, tint(soft ? 0.56 : 0.97));
  fill.addColorStop(0.68, tint(soft ? 0.15 : 0.44));
  fill.addColorStop(1, tint(0));
  ctx.fillStyle = fill;
  ctx.fillRect(0, 0, 32, 32);
  return tile;
}

function layer(count, radius, speed, opacity, drift) {
  const flakes = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random(),
    vx: 0,
    radius: radius * (0.73 + Math.random() * 0.54),
    speed: speed * (0.78 + Math.random() * 0.44),
    opacity: opacity * (0.68 + Math.random() * 0.32),
    phase: tau * Math.random(),
    frequency: 0.8 + Math.random()
  }));
  return { flakes, drift };
}

export function createSnow() {
  const cool = sprite('240,248,255', false);
  const warm = sprite('255,231,185', false);
  const soft = sprite('240,248,255', true);
  const layers = [
    layer(470, 1.55, 15, 0.72, 37),
    layer(226, 3.15, 26, 0.93, 62),
    layer(28, 7.5, 42, 0.55, 99)
  ];

  return function drawSnow(ctx, scene, t, dt, amount, wind, view) {
    if (amount <= 0) return;
    const { name, light, particleScale, place } = scene;
    const { top, height } = place;
    const lightsOn = light !== 'day';
    const response = 1 - Math.exp(-3 * dt);
    ctx.save();
    for (const group of layers) {
      const { flakes, drift } = group;
      // Ramp the last few flakes in as intensity rises, without reseeding the field.
      const count = flakes.length * amount / particleScale;
      const fade = Math.max(2, flakes.length * 0.06);
      const near = group === layers[2];
      for (let i = 0; i < count; i++) {
        const f = flakes[i];
        const phase = t * f.frequency + f.phase;
        // A shared gust moves broad bands of snow, with smaller eddies between them.
        const cell = 4 * tau * f.x / width + 4.3 * f.y;
        const flow = wind * (1 + 0.17 * Math.sin(cell - 1.5 * t));
        const sway = Math.sin(phase) * f.speed * 0.23 + Math.sin(0.82 * t + cell) * 6;
        f.vx += (flow * drift + sway - f.vx) * response;
        const lift = Math.abs(flow) * (0.5 + 0.82 * Math.sin(t * 2.3 + cell + f.y * 2));
        f.x = (f.x + dt * f.vx * particleScale + width) % width;
        f.y += dt * f.speed * particleScale * (1 + 0.15 * Math.sin(phase * 1.67) - lift) / height;
        f.y -= Math.floor(f.y);

        if (f.x < view.left || f.x > view.right) continue;
        const y = top + height * f.y;
        const glow = lightsOn ? lamplight(name, f.x, y) : 0;
        const edge = Math.min(1, f.y * 6, (1 - f.y) * 12, (count - i) / fade);
        const alpha = f.opacity * (0.9 + 0.1 * Math.sin(phase * 1.7));
        ctx.globalAlpha = edge * Math.min(1, alpha + glow * 0.24);
        const r = f.radius * particleScale * (1 + 0.12 * Math.cos(phase * 2.33));
        const rx = r * (1 + 0.22 * Math.abs(flow));
        const tile = near ? soft : glow > 0.32 ? warm : cool;
        ctx.drawImage(tile, f.x - rx, y - r, 2 * rx, 2 * r);
      }
    }
    ctx.restore();
  };
}
