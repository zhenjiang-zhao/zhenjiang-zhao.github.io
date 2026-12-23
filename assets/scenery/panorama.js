import { scenes } from './scenes.js';
import { drawBamboo, drawGate, drawSteam, drawWater } from './water.js';
import { drawTrain, tracks } from './train.js';
import { drawAtmosphere, precipitation } from './weather.js';
import { createWind } from './wind.js';
import { createRain } from './rain.js';
import { createSnow } from './snow.js';

function drawObjects(ctx, scene, t, wind, view) {
  const { name, light, place } = scene;
  if (tracks[name] && (name !== 'valley' || view.left < 1582)) {
    drawTrain(ctx, tracks[name], light, t);
  }
  if (place.steam && view.right > place.steam[0]) drawSteam(ctx, t, light, wind, place.steam);
  if (name === 'temple') drawBamboo(ctx, t, light, wind);
  if (name === 'gate') drawGate(ctx, t, light, wind, view);
}

export function createPanorama(host, transitionSeconds = 6, onWind) {
  const strip = document.createElement('div');
  strip.className = 'scenery-panorama';
  const landscape = document.createElement('div');
  landscape.className = 'scenery-landscape';
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  strip.appendChild(landscape);
  host.appendChild(strip);

  const view = { left: 0, right: 2172 };
  let current;
  let requested;
  let elapsed = 0;
  let visible = false;
  let last;
  let frame;
  let wet = 0;
  const sampleWind = createWind(transitionSeconds);
  let lastReading = -1;
  let drawSnow;
  let drawRain;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  function draw(dt = 0) {
    const { name, place, light, image, offset } = current;
    const still = motion.matches;
    const t = still ? 0 : elapsed;
    const blend = 1 - Math.exp(-4 * dt / transitionSeconds);
    wet += (precipitation[current.weather] - wet) * blend;
    const wind = still ? 0 : sampleWind(current.wind, dt);
    if (onWind && (!dt || t - lastReading >= 0.25)) {
      onWind(wind, current.wind, still);
      lastReading = t;
    }
    const rain = still || wet < 0.01 ? 0 : wet;
    const snow = still || wet > -0.01 ? 0 : -wet;

    ctx.clearRect(0, place.top, 2172, place.height);
    drawWater(ctx, name, light, t, image, offset, Math.abs(wind), rain, view);
    if (current.objects) drawObjects(ctx, current, t, wind, view);
    drawAtmosphere(ctx, place.top, place.height, rain, snow);
    if (rain) {
      if (!drawRain) drawRain = createRain();
      drawRain(ctx, current, t, dt, rain, wind, view);
    } else {
      drawRain = null;
    }
    if (snow) {
      if (!drawSnow) drawSnow = createSnow();
      drawSnow(ctx, current, t, dt, snow, wind, view);
    }
  }

  function tick(now) {
    const delta = now - last;
    if (delta >= 32) {
      const dt = Math.min(delta, 100) / 1000;
      elapsed += dt;
      last = now;
      draw(dt);
    }
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(frame);
    if (!current || !ctx || document.hidden || !visible) return;
    draw();
    if (!motion.matches) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  // Measure the visible slice in art coordinates only on layout changes.
  function resize() {
    if (!current || !ctx || !strip.clientWidth) return;
    const box = host.getBoundingClientRect();
    const art = strip.getBoundingClientRect();
    const left = Math.max(0, (box.left - art.left) * 2172 / art.width - 24);
    const right = Math.min(2172, (box.right - art.left) * 2172 / art.width + 24);
    const { top, height } = current.place;
    const scale = Math.min(1.5, art.width * (window.devicePixelRatio || 1) / 2172);
    const width = Math.round(2172 * scale);
    const rows = Math.round(height * scale);
    if (canvas.width === width && canvas.height === rows && view.left === left && view.right === right) return;
    view.left = left;
    view.right = right;
    canvas.width = width;
    canvas.height = rows;
    // Clip on whole backing pixels so repeated clears leave no translucent edge.
    const first = Math.floor(left * width / 2172);
    const end = Math.ceil(right * width / 2172);
    ctx.beginPath();
    ctx.rect(first, 0, end - first, rows);
    ctx.clip();
    ctx.scale(width / 2172, rows / height);
    ctx.translate(0, -top);
    sync();
  }

  const observer = new ResizeObserver(resize);
  observer.observe(strip);
  observer.observe(host);
  new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    sync();
  }).observe(host);
  motion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);

  function update(scene, options) {
    scene.weather = options.weather;
    scene.wind = options.wind;
    scene.objects = options.objects !== false;
    host.dataset.weather = scene.weather;
    host.dataset.wind = scene.wind;
  }

  // Leave the previous painting visible during decode. A new weather choice
  // updates the pending scene without reloading the image or restarting a train.
  return async function show(name, light, options) {
    if (requested && requested.name === name && requested.light === light) {
      update(requested, options);
      resize();
      if (current === requested && motion.matches) sync();
      return;
    }
    const image = new Image();
    const place = scenes[name];
    const offset = place.shift && place.shift[light] || 0;
    // Keep precipitation legible when more of the painting fits in the same strip.
    const particleScale = Math.max(1, place.height / 250);
    const next = { name, light, image, place, offset, particleScale };
    requested = next;
    update(next, options);
    image.alt = '';
    image.src = new URL('./winter/' + name + '/' + light + '.webp', import.meta.url).href;
    try {
      await image.decode();
    } catch (error) {
      if (next === requested) requested = null;
      return;
    }
    if (next !== requested) return;
    if (!current || name !== current.name) {
      elapsed = 0;
      drawRain = null;
      drawSnow = null;
      wet = precipitation[next.weather];
    }
    current = next;
    image.style.transform = 'translateY(-' + (place.top + offset) / 724 * 100 + '%)';
    strip.style.aspectRatio = '2172 / ' + place.height;
    host.dataset.place = name;
    host.dataset.light = light;
    landscape.replaceChildren(image, canvas);
    resize();
    sync();
  };
}
