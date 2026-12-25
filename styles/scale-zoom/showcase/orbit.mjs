import { mountFlight } from './flight.mjs';
const refresh = mountFlight(() => document.documentElement.lang.split('-')[0]);
document.addEventListener('exhibit-language', refresh);
