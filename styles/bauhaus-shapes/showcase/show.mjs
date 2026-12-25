import { mountGeometry } from './geometry.mjs';
const refresh = mountGeometry(() => document.documentElement.lang.split('-')[0]);
document.addEventListener('exhibit-language', refresh);
