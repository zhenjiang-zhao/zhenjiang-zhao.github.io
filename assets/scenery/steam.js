// Only the onsen needs a small, soft texture. Cache it between animation frames.
const left = 1640;
const width = 136;
const height = 52;
let plume;

function smooth(value) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

function createNoise() {
  // A repeatable noise field keeps a stationary plume when motion is reduced.
  const values = new Float32Array(128 * 128);
  let seed = 3291;
  for (let i = 0; i < values.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    values[i] = seed / 4294967296;
  }
  return (x, y) => {
    const u = Math.floor(x);
    const v = Math.floor(y);
    const a = smooth(x - u);
    const b = smooth(y - v);
    const x0 = u & 127;
    const x1 = (u + 1) & 127;
    const y0 = (v & 127) << 7;
    const y1 = ((v + 1) & 127) << 7;
    const top = values[x0 + y0] * (1 - a) + values[x1 + y0] * a;
    const bottom = values[x0 + y1] * (1 - a) + values[x1 + y1] * a;
    return top * (1 - b) + bottom * b;
  };
}

function createPlume() {
  const sheet = document.createElement('canvas');
  sheet.width = width;
  sheet.height = height;
  const surface = sheet.getContext('2d');
  const fog = surface.createImageData(width, height);
  for (let i = 0; i < fog.data.length; i += 4) {
    fog.data[i] = 220;
    fog.data[i + 1] = 237;
    fog.data[i + 2] = 255;
  }
  return { sheet, surface, fog, noise: createNoise(), wind: new Float32Array(height), last: -1 };
}

function updatePlume(t, breeze) {
  const { fog, noise, surface, wind } = plume;
  const dt = t - plume.last;
  // Reinitialize after a scene switch, a long absence or a return to still mode.
  if (t === 0 || plume.last < 0 || dt < 0 || dt > 1) wind.fill(breeze);
  for (let row = 0; row < height; row++) {
    const y = 315 + 2 * row;
    const rise = 405 - y;
    // Older vapour follows a change of direction more slowly than fresh steam.
    const lag = 0.16 + Math.max(0, rise) * 0.014;
    wind[row] += (breeze - wind[row]) * (1 - Math.exp(-Math.max(0, dt) / lag));
    const lift = smooth((rise + 5) / 47);
    const sway = 6.4 * Math.sin(0.135 * rise - t * 1.32) + 2.8 * Math.sin(t * 1.92 - 0.065 * rise);
    const drift = 0.65 * wind[row] * rise * lift;
    const center = 1772 + drift + sway * (0.16 + 0.84 * lift);
    const other = 1827 + 0.69 * drift + (0.8 + 2.9 * lift) * Math.sin(t * 1.63 - rise * 0.21);
    const blur = 7 + Math.max(0, rise) * 0.21;
    const up = smooth((rise + 4) * 0.11) * smooth((89 - rise) / 63);
    const up2 = smooth((rise + 11) * 0.18) * smooth((47 - rise) / 37);
    const steamAtWater = 0.18 * Math.exp(-Math.pow((y - 404) / 5, 2));
    const v = (y + t * 13.9) * 0.049;
    for (let col = 0; col < width; col++) {
      const x = left + 2 * col;
      const k = (row * width + col) * 4 + 3;
      // Skip empty margins of the wider texture before evaluating any noise.
      if ((up === 0 || Math.abs(x - center) > 2.4 * blur + 11) &&
          (up2 === 0 || Math.abs(x - other) > 1.9 * blur + 5) &&
          (steamAtWater < 0.002 || Math.abs(x - 1796) > 80)) {
        fog.data[k] = 0;
        continue;
      }
      // Carry the turbulence along the bend, with no persistent left/right bias.
      const u = (x - drift * 0.82) * 0.064;
      const eddy = noise(u * 0.67 + t * 0.044, v * 0.74) - 0.5;
      const roll = noise(u + 1.8 * eddy, v - 0.67 * eddy);
      const turbulence = 0.28 + 0.72 * lift;
      const dx = (x - center + (eddy * 14 + (roll - 0.5) * 7) * turbulence) / blur;
      const dx2 = (x - other + eddy * 10 * turbulence) / (blur * 0.77);
      const heat = up * Math.exp(-dx * dx) * 0.46 + up2 * Math.exp(-dx2 * dx2) * 0.43
        + steamAtWater * Math.exp(-Math.pow((x - 1796) / 37, 2));
      if (heat < 0.002) {
        fog.data[k] = 0;
        continue;
      }
      const whorl = noise(u * 2.3 + roll * 2.4, v * 2.45 + eddy * 1.4);
      const filaments = noise(u * 4.31 + 2 * whorl, v * 4.85 + roll);
      const density = 0.52 * roll + 0.35 * whorl + 0.13 * filaments;
      const edge = smooth(Math.min(col, width - 1 - col) / 8);
      fog.data[k] = 255 * edge * heat * (0.19 + 1.68 * smooth((density - 0.25) * 2.08));
    }
  }
  surface.putImageData(fog, 0, 0);
  plume.last = t;
}

// Anchor the same two plumes to each pool, scaling with its distance.
export function drawSteam(ctx, t, light, breeze, [x, y, scale]) {
  if (!plume) plume = createPlume();
  if (t < plume.last || t - plume.last > 0.045) updatePlume(t, breeze);
  ctx.save();
  ctx.globalAlpha = light === 'night' ? 0.65 : 0.75;
  ctx.drawImage(plume.sheet, x, y, width * 2 * scale, height * 2 * scale);
  ctx.restore();
}
