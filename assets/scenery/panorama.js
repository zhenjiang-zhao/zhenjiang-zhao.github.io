import { drawBamboo, drawWater } from './water.js';
import { drawTrain, tracks } from './train.js';

// The paintings share a 2172 × 724 sheet. Crop the paper margins, keeping
// the overlay in the artist's coordinates even if a painting shifted slightly.
const places = {
  valley: {
    top: 282, height: 173,
    objects: (ctx, t, light) => drawTrain(ctx, tracks.valley, light, t)
  },
  temple: {
    top: 268, height: 236, shift: { day: 32 },
    objects: drawBamboo
  },
  tokyo: {
    top: 291, height: 217,
    objects: (ctx, t, light) => drawTrain(ctx, tracks.tokyo, light, t)
  }
};

export function createPanorama(host) {
  const strip = document.createElement('div');
  strip.className = 'scenery-panorama';
  const landscape = document.createElement('div');
  landscape.className = 'scenery-landscape';
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  strip.append(landscape, canvas);
  host.appendChild(strip);

  let current;
  let requested;
  let elapsed = 0;
  let visible = false;
  let last;
  let frame;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  function draw() {
    const place = places[current.name];
    const t = motion.matches ? 0 : elapsed;
    ctx.clearRect(0, place.top, 2172, place.height);
    drawWater(ctx, current.name, current.light, t);
    if (current.objects) place.objects(ctx, t, current.light);
  }

  function tick(now) {
    const delta = now - last;
    if (delta >= 32) {
      elapsed += Math.min(delta, 100) / 1000;
      last = now;
      draw();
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

  const observer = new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    sync();
  });
  observer.observe(host);
  motion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);

  // Leave the previous picture visible until the new one has decoded.
  return async function show(name, light, objects = true) {
    const url = new URL('./winter/' + name + '/' + light + '.webp', import.meta.url).href;
    if (requested && requested.url === url) {
      requested.objects = objects;
      if (current === requested && ctx) draw();
      return;
    }
    const next = { name, light, url, objects };
    requested = next;
    const image = new Image();
    image.alt = '';
    image.src = url;
    try {
      await image.decode();
    } catch (error) {
      if (next === requested) requested = null;
      return;
    }
    if (next !== requested) return;
    const place = places[name];
    const offset = place.shift && place.shift[light] || 0;
    image.style.transform = 'translateY(-' + (place.top + offset) / 724 * 100 + '%)';
    strip.style.aspectRatio = '2172 / ' + place.height;
    host.dataset.place = name;
    host.dataset.light = light;
    landscape.replaceChildren(image);
    if (!current || name !== current.name) elapsed = 0;
    current = next;
    if (ctx) {
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(2172 * scale);
      canvas.height = Math.round(place.height * scale);
      ctx.scale(canvas.width / 2172, canvas.height / place.height);
      ctx.translate(0, -place.top);
    }
    sync();
  };
}
