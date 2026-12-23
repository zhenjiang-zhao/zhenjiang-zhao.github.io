import { createPanorama } from './panorama.js';
import { watchSchedule } from './schedule.js';

const host = document.querySelector('.homepage-scenery');
const show = createPanorama(host);
watchSchedule((place, light, weather) => {
  host.dataset.weather = weather;
  show(place, light);
});
