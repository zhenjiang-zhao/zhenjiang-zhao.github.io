import { pickWind, windModes } from './wind.js';

// Positive amounts are rain, negative amounts are snow. Crossing zero lets
// one kind of precipitation die away before the next one starts.
export const precipitation = {
  clear: 0, flurries: -0.32, snow: -0.62, 'heavy-snow': -1,
  drizzle: 0.32, rain: 0.62, 'heavy-rain': 1
};

// Each weight connects two adjacent stages in both directions. The sum of
// the weights on either side gives that stage's long-run share. Using those
// same shares on arrival keeps short visits and long stays in balance.
const stages = ['heavy-snow', 'snow', 'flurries', 'clear', 'drizzle', 'rain', 'heavy-rain'];
const links = [5, 20, 10, 5, 8, 2];
const shares = stages.map((_, i) => (links[i - 1] || 0) + (links[i] || 0));
const total = shares.reduce((sum, share) => sum + share, 0);

function pickWeather(previous) {
  const i = stages.indexOf(previous);
  if (i >= 0) {
    const left = links[i - 1] || 0;
    return Math.random() * shares[i] < left ? stages[i - 1] : stages[i + 1];
  }
  // First visit: snow 60% (5/25/30), clear 15%, rain 25% (13/10/2).
  let ticket = Math.random() * total;
  for (let j = 0; j < stages.length; j++) {
    ticket -= shares[j];
    if (ticket < 0) return stages[j];
  }
}

const minute = 60000;
const minMinutes = 20;
const maxMinutes = 90;

function nextChange(now) {
  const minutes = minMinutes + Math.floor(Math.random() * (maxMinutes - minMinutes + 1));
  return now + minutes * minute;
}

// Persist the deadline too, so reloads and language switches don't reroll it.
const key = 'homepage-winter-forecast';
let forecast;
try {
  forecast = JSON.parse(sessionStorage.getItem(key));
} catch (error) {
  // Storage can be unavailable in private browsing.
}

export function weatherAt(date) {
  const now = date.getTime();
  const windPeriod = Math.floor(now / (15 * minute));
  const valid = forecast && stages.includes(forecast.weather) &&
    Number.isFinite(forecast.nextWeatherAt) && forecast.nextWeatherAt <= now + maxMinutes * minute;
  const keepWeather = valid && now < forecast.nextWeatherAt;
  const keepWind = forecast && forecast.windPeriod === windPeriod &&
    Object.prototype.hasOwnProperty.call(windModes, forecast.wind);
  if (!keepWeather || !keepWind) {
    // Resume a hidden tab one step at a time instead of skipping over clear skies.
    forecast = {
      weather: keepWeather ? forecast.weather : pickWeather(valid && forecast.weather),
      nextWeatherAt: keepWeather ? forecast.nextWeatherAt : nextChange(now),
      windPeriod,
      wind: keepWind ? forecast.wind : pickWind()
    };
    try {
      sessionStorage.setItem(key, JSON.stringify(forecast));
    } catch (error) {
      // The in-memory forecast still works for this page.
    }
  }
  return { weather: forecast.weather, nextWeatherAt: forecast.nextWeatherAt, wind: forecast.wind };
}

const lamps = {
  valley: [[802, 383, 41], [1774, 406, 18], [1875, 383, 48], [1955, 405, 22]],
  temple: [[493, 395, 28], [993, 411, 57], [1273, 391, 39], [1900, 391, 28]],
  tokyo: [[1258, 363, 58], [1597, 374, 38], [1717, 388, 38]]
};

export function lamplight(name, x, y) {
  let light = 0;
  for (const [cx, cy, radius] of lamps[name]) {
    const dx = (x - cx) / radius;
    const dy = (y - cy) / radius;
    light = Math.max(light, 1 - (dx * dx + dy * dy) * 0.66);
  }
  return light;
}

export function drawAtmosphere(ctx, top, height, rain, snow) {
  if (!rain && !snow) return;
  const wash = ctx.createLinearGradient(0, top, 0, top + height);
  wash.addColorStop(0, 'rgba(21,47,80,' + 0.30 * rain + ')');
  wash.addColorStop(0.44, 'rgba(82,125,163,' + (0.14 * rain + 0.05 * snow) + ')');
  wash.addColorStop(1, 'rgba(19,52,85,' + 0.16 * rain + ')');
  ctx.fillStyle = wash;
  ctx.fillRect(0, top, 2172, height);
}
