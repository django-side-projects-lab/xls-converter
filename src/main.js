import './styles/main.css';
import Alpine from 'alpinejs';
import { initRouter } from './router.js';
import { registerNavbar } from './components/navbar.js';

window.Alpine = Alpine;

initRouter(Alpine);
registerNavbar(Alpine);

Alpine.start();
