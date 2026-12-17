import './styles/main.css';
import Alpine from 'alpinejs';
import { initRouter } from './router.js';
import { initConversionStore } from './stores/conversionStore.js';
import { registerNavbar } from './components/navbar.js';
import { registerFileUpload } from './components/fileUpload.js';

window.Alpine = Alpine;

initRouter(Alpine);
initConversionStore(Alpine);
registerNavbar(Alpine);
registerFileUpload(Alpine);

Alpine.start();
