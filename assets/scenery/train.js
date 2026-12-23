import { glint, haze, oval } from './drawing.js';
import { gorge, station, canal, stationPosition } from './railways.js';

// Clip the train behind the station and tunnel, and its reflection around the piers.
const valleyTrack = new Path2D(
  'M552 396L570 371L673 355H1575L1581 363L1580 371L1578 380L1574 394H1478' +
  'L1468 381L1461 376L1449 381L1448 383L1447 390L1437 392L1433 383L1424 391' +
  'L1410 382L1402 393L855 393L854 364L852 364L852 395L834 395L829 376L814 371' +
  'L774 374L765 392L730 392L700 380L686 392L626 391L597 388Z'
);
const river = new Path2D('M963 423L1006 404H1242L1319 419L1300 425L1376 441L1405 447H907Z');
const piers = new Path2D(
  'M900 400H1410V449H900ZM1025 402L1023 422H1036L1034 402ZM1116 402L1113 427H1129L1126 402Z' +
  'M1198 402L1196 425H1210L1209 402ZM1275 402L1273 427H1286L1284 402Z'
);

function railY(x) {
  return 389.8 + 0.0015 * (x - 842) - Math.max(0, x - 1356) * 0.07;
}

function coach(ctx, x, front, rear, track, light, reverse = false) {
  const railY = track.heightAt;
  const doors = track.doors;
  const glow = light > 0;
  const scale = (track.spacing || 44) / 44;
  const half = 21 * scale;
  ctx.save();
  ctx.translate(x, railY(x));
  // Follow the incline using the track height at each end of the coach.
  ctx.rotate(Math.atan2(railY(x + half) - railY(x - half), 2 * half));
  ctx.scale(scale, track.profile || 1);
  ctx.fillStyle = '#242c37';
  if (track.profile && !rear) {
    // The gangway reaches under both car bodies, above the front handrail.
    ctx.fillRect(-23.6, -10.18, 3.2, 7.82);
    ctx.fillStyle = '#526175';
    ctx.fillRect(-22.45, -10.1, 0.42, 7.7);
    ctx.fillStyle = '#242c37';
  }
  ctx.fillRect(-20.5, -2.5, 41, 1.7);
  for (const axle of [-14, 14]) {
    ctx.fillRect(axle - 3.5, -2, 7, 1.55);
    oval(ctx, axle - 2, -0.8, 0.82, 0.8, '#1c2831');
    oval(ctx, axle + 2, -0.8, 0.82, 0.8, '#1c2831');
  }

  ctx.fillStyle = track.edge;
  ctx.beginPath();
  ctx.roundRect(-21, -11.3, 42, 9.2, 1.1);
  ctx.fill();
  ctx.fillStyle = track.body;
  ctx.fillRect(-20.6, -10.5, 41.2, 7.8);
  ctx.fillStyle = track.trim;
  ctx.fillRect(-20.6, -9.93, 41.2, 5.48);
  ctx.fillStyle = '#556272';
  ctx.fillRect(-20.9, -11.76, 41.8, 1.39);
  ctx.fillStyle = '#f4f6f5';
  ctx.beginPath();
  ctx.roundRect(-20.64, -12.3, 41.2, 1.27, 0.65);
  ctx.fill();
  ctx.fillStyle = '#939da5';
  ctx.fillRect(-10, -12.99, 7, 0.85);
  ctx.fillRect(5, -12.99, 7, 0.85);

  let glass;
  if (track.profile) {
    glass = ctx.createLinearGradient(0, -9.3, 0, -5.7);
    glass.addColorStop(0, glow ? '#b77847' : '#31495e');
    glass.addColorStop(0.33, glow ? '#ffedbd' : '#829fb5');
    glass.addColorStop(1, glow ? '#efb769' : '#48677e');
  }
  for (let i = 0; i < 10; i++) {
    const left = -19.4 + i * 4;
    const door = doors.includes(i);
    ctx.fillStyle = '#304255';
    ctx.fillRect(left, -9.72, door ? 2.28 : 3.17, 4.33);
    ctx.fillStyle = glass || (glow ? (door ? '#f9b258' : i % 3 === 0 ? '#ffe7a1' : '#fff2cc') : '#7998af');
    ctx.fillRect(left + 0.33, -9.2, door ? 1.62 : 2.55, 3.25);
    if (i === 3 || i === 5 || i === 7) {
      if (glass) {
        const seat = left + (i === 5 ? 1.95 : 1.1);
        oval(ctx, seat, -6.86, 0.33, 0.51, 'rgba(43,43,53,.75)');
        oval(ctx, seat, -6.03, 0.62, 0.59, 'rgba(37,46,60,.77)');
      } else {
        oval(ctx, left + 1.4, -6, 0.59, 1, glow ? '#855635' : '#364e5b');
      }
    }
    if (door) {
      ctx.fillStyle = track.edge;
      ctx.fillRect(left - 0.46, -10, 0.35, 7.54);
      ctx.fillRect(left + 2.7, -10, 0.4, 7.54);
    }
  }

  ctx.fillStyle = track.stripe;
  ctx.fillRect(-20.42, -3.9, 40.8, 0.52);
  if (track.profile) {
    // At nearer scales the snow line, wheel housings and window frames read separately.
    const shade = ctx.createLinearGradient(0, -11.4, 0, -2.1);
    shade.addColorStop(0, 'rgba(24,35,57,.42)');
    shade.addColorStop(0.17, 'rgba(24,35,57,0)');
    shade.addColorStop(0.72, 'rgba(24,35,57,0)');
    shade.addColorStop(1, 'rgba(24,35,57,.5)');
    ctx.fillStyle = shade;
    ctx.fillRect(-20.7, -11.3, 41.4, 9);
    ctx.fillStyle = '#435162';
    for (const axle of [-14, 14]) {
      ctx.fillRect(axle - 3.1, -1.87, 6.2, 0.74);
      ctx.fillRect(axle / 3 - 3, -2.4, 6, 1.22);
      for (const wheel of [axle - 2, axle + 2]) {
        oval(ctx, wheel, -0.87, 0.35, 0.48, '#67717d');
      }
    }
    for (let i = 0; i < 10; i++) {
      const left = -19.4 + i * 4;
      ctx.fillRect(left, -8.55, doors.includes(i) ? 2.28 : 3.17, 0.13);
      if (doors.includes(i)) ctx.fillRect(left + 1.07, -9.72, 0.14, 7.1);
    }
    ctx.fillStyle = 'rgba(40,56,76,.22)';
    ctx.fillRect(-20.6, -12.2, 41.2, 0.92);
    // Illuminate the end facing the next departure without flipping the vehicle.
    if (reverse) ctx.scale(-1, 1);
  }
  if (track.cars > 1) {
    ctx.fillStyle = '#444753';
    ctx.fillRect(front ? -23 : 20.7, -3.36, 2.3, 1.35);
  }
  if (front) {
    const size = track.profile ? 0.47 : 1;
    oval(ctx, 20.6, -5, size, size, '#fffce5');
    if (glow) haze(ctx, 21, -5, 7 * size, 'rgba(255,224,162,.72)');
  }
  if (rear) {
    const size = track.profile ? 0.36 : 0.72;
    oval(ctx, -20.65, -4, size, size, '#ff7c3e');
  }
  ctx.restore();
}

function fade(x, from, to, inWidth, outWidth) {
  return Math.min(1, Math.max(0, Math.min((x - from) / inWidth, (to - x) / outWidth)));
}

function reflection(ctx, center, t, track, light) {
  ctx.save();
  ctx.translate(0, track.reflectionOffset);
  ctx.clip(track.river);
  ctx.clip(track.piers, 'evenodd');
  for (let j = 0; j < 8; j++) {
    const x = center + 10.7 * (j - 3.5);
    const strength = light * fade(x, track.startWater, track.endWater, 64, 54);
    const stretch = 1 + 0.2 * Math.cos(j * 43.7);
    ctx.globalAlpha = 0.32 * strength;
    ctx.save();
    ctx.translate(x, 426);
    ctx.scale(0.52, 1.42);
    haze(ctx, 0, 0, 14, '#ffb958');
    ctx.restore();
    glint(ctx, x, 411, 10, 27 * stretch, t + j, 0.97 * strength);
    for (let i = 0; i < 8; i++) {
      const phase = t * 2 + i * 7.7 + j * 21;
      const y = 415 + i * 2.7 * stretch + Math.sin(phase);
      ctx.globalAlpha = (0.29 + Math.sin(phase) * 0.18) * strength;
      oval(ctx, x + 1.1 * Math.sin(phase * 0.56), y, 3.4 + 0.9 * Math.cos(phase), 0.54, '#ffe0ab');
    }
  }
  ctx.restore();
}

// Each route defines its own rolling stock, rails and sight lines.
// The river clipping paths use the local reflection coordinates from reflection().
export const tracks = {
  gorge, station, canal,
  valley: {
    clip: valleyTrack, heightAt: railY, river, piers,
    reflectionOffset: 0, startWater: 947, endWater: 1351,
    start: 530, end: 1662, speed: 20, initial: 1134, cars: 2,
    edge: '#773b35', body: '#c6452d', trim: '#f7d9b3', stripe: '#e86234', doors: [1, 8]
  },
  tokyo: {
    clip: new Path2D('M364 386H1651L1642 413L1618 408L1603 421H463L443 404L399 413Z'),
    heightAt: x => 410 + 0.0017 * (x - 850),
    river: new Path2D('M595 398H1604L1645 414L1634 446H565Z'),
    piers: new Path2D('M550 392H1650V454H550ZM753 393H787V411H753ZM951 393H984V412H951ZM1142 393H1170V412H1142ZM1321 393H1347V412H1321ZM1493 393H1520V411H1493Z'),
    reflectionOffset: 46, startWater: 599, endWater: 1590,
    start: 365, end: 1780, speed: 30, initial: 1068, cars: 4,
    edge: '#1f414e', body: '#167882', trim: '#d0dce1', stripe: '#89ebdf', doors: [1, 5, 8]
  }
};

export function drawTrain(ctx, track, phase, seconds) {
  const light = { dawn: 0.32, day: 0, dusk: 0.77, night: 1 }[phase];
  if (track === station) {
    const { x, reverse } = stationPosition(seconds);
    if (x > -220) coach(ctx, x, true, true, track, light, reverse);
    return;
  }
  const x = track.start + ((seconds * track.speed + track.initial - track.start) %
    (track.end - track.start + track.speed * 12));
  if (x >= track.end) return;
  ctx.save();
  if (track === tracks.valley && (phase === 'day' || phase === 'night')) ctx.translate(-1, 0.5);
  if (light && track.river && x > track.startWater && x - track.cars * 44 < track.endWater) {
    for (let car = 0; car < track.cars; car += 2) {
      reflection(ctx, x - 22 - car * 44, seconds, track, light);
    }
  }
  ctx.clip(track.clip);
  if (track.railing) ctx.clip(track.railing);
  if (track.willow) ctx.clip(track.willow, 'evenodd');
  ctx.globalAlpha = fade(x, track.start, track.end, 53, 65);
  for (let car = track.cars - 1; car >= 0; car--) {
    coach(ctx, x - car * (track.spacing || 44), car === 0, car === track.cars - 1, track, light);
  }
  ctx.restore();
}
