export function haze(ctx, x, y, radius, color) {
  const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
  glow.addColorStop(0, color);
  glow.addColorStop(1, 'rgba(255,208,121,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
}

export function oval(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function glint(ctx, x, y, width, height, t, strength, color = '#ffdc9c') {
  for (let i = 0; i < 24; i++) {
    const wave = Math.sin(i * 2.74 + t * 2.1);
    const dx = Math.sin(i * 7.7 + t * 0.52) * width * 0.49;
    const dy = ((i * 13) % 24 + 0.34 * wave) * height / 24;
    ctx.globalAlpha = strength * (0.48 + 0.4 * wave);
    oval(ctx, x + dx, y + dy, width * (0.08 + 0.065 * wave), 0.36, color);
  }
  ctx.globalAlpha = 1;
}
