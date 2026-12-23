// A decorative winter cycle. No live data, location, lighting or train state.
const forecast = ['flurries', 'snow', 'flurries', 'clear', 'clear', 'flurries', 'clear'];
const interval = 90 * 60 * 1000;

export function weatherAt(date) {
  const slot = Math.floor(date.getTime() / interval);
  return forecast[slot % forecast.length];
}
