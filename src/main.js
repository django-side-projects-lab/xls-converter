import './styles/main.css';
import Alpine from 'alpinejs';
import { initRouter } from './router.js';
import { initConversionStore } from './stores/conversionStore.js';
import { registerNavbar } from './components/navbar.js';
import { registerFileUpload } from './components/fileUpload.js';
import { registerColumnMapper } from './components/columnMapper.js';
import { registerPresetsPage } from './components/presetsPage.js';
import { registerHistoryPage } from './components/historyPage.js';
import { registerSettingsPage } from './components/settingsPage.js';

window.Alpine = Alpine;

initRouter(Alpine);
initConversionStore(Alpine);
registerNavbar(Alpine);
registerFileUpload(Alpine);
registerColumnMapper(Alpine);
registerPresetsPage(Alpine);
registerHistoryPage(Alpine);
registerSettingsPage(Alpine);

Alpine.store('appVersion', import.meta.env.VITE_APP_VERSION || 'dev');

Alpine.start();
