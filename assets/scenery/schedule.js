import { weatherAt } from './weather.js';
import { scenes } from './scenes.js';

const places = Object.keys(scenes);

// Use the local calendar date, including on 23- or 25-hour DST days.
function placeOn(date) {
  const day = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
  return places[((day % places.length) + places.length) % places.length];
}

function daylightAt(hour) {
  if (hour < 5 || hour >= 18) return 'night';
  if (hour < 8) return 'dawn';
  if (hour < 16) return 'day';
  return 'dusk';
}

export function watchSchedule(render) {
  let timer;
  function update() {
    clearTimeout(timer);
    if (document.hidden) return;
    const now = new Date();
    const forecast = weatherAt(now);
    render(placeOn(now), daylightAt(now.getHours()), forecast);
    const untilMinute = 60000 - now.getTime() % 60000;
    timer = setTimeout(update, Math.min(untilMinute, forecast.nextWeatherAt - now.getTime()));
  }

  document.addEventListener('visibilitychange', update);
  update();
  return update;
}
