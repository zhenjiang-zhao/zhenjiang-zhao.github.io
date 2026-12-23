import { glint, haze, oval } from './drawing.js';

function ripples(ctx, x, y, radius, t) {
  const age = t - Math.floor(t);
  ctx.strokeStyle = 'rgba(243,250,255,' + (0.64 * (1 - age)) + ')';
  ctx.lineWidth = 0.62;
  ctx.beginPath();
  ctx.ellipse(x, y, 1 + age * radius, 0.6 + age * radius * 0.19, 0, 0, Math.PI * 2);
  ctx.stroke();
}

export function drawBamboo(ctx, t) {
  ripples(ctx, 1135, 463, 13, t * 0.7);
  ripples(ctx, 1135, 463, 11, t * 0.7 + 0.5);
  for (let i = 0; i < 15; i++) {
    const age = (t * 1.95 + i * 0.379) % 1;
    oval(ctx, 1132 + 3 * age, 444 + 18 * age * age, 0.51, 1.56, 'rgba(226,247,255,.42)');
  }
}

function spring(ctx, t, light) {
  glint(ctx, 493, 449, 15, 27, t, 0.57 * light);
  glint(ctx, 1291, 474, 9, 18, t, 0.59 * light);
  glint(ctx, 765, 448, 14, 31, t * 0.87, 0.48 * light);
  glint(ctx, 1771, 470, 14, 16, t, 0.31 * light);
  ripples(ctx, 653, 461, 17, t * 0.22);
  ripples(ctx, 691, 462, 14, t * 0.22 + 0.37);
  ripples(ctx, 1759, 463, 15, t * 0.44);

  for (let i = 0; i < 15; i++) {
    const age = (t * 1.95 + i * 0.379) % 1;
    oval(ctx, 1757 + 2 * i - 7 * age, 431 + 27 * age * age, 0.68, 2.35, 'rgba(236,250,255,.4)');
  }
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

export function drawWater(ctx, name, light, t) {
  const warmth = { dawn: 0.32, day: 0, dusk: 0.8, night: 1 }[light];
  if (name === 'temple') spring(ctx, t, warmth);
  if (name === 'tokyo') waterfront(ctx, light, t);
  if (name === 'valley') {
    glint(ctx, 1194, 431, 95, 16, t, 0.24, '#cfeaff');
    glint(ctx, 1076, 410, 72, 22, t * 0.8, 0.27, '#d8f1ff');
  }
}
