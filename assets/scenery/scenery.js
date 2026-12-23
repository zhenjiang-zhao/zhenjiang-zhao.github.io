import { createPanorama } from './panorama.js';
import { watchSchedule } from './schedule.js';

watchSchedule(createPanorama(document.querySelector('.homepage-scenery')));
