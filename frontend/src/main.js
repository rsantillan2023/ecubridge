import { createApp } from 'vue';
import { createPinia } from 'pinia';
import router from './router';
import Toast from 'vue-toastification';
import 'vue-toastification/dist/index.css';
import axios from 'axios';

import App from './App.vue';
import './style.css';

// Create app
const app = createApp(App);
const pinia = createPinia();

// Use plugins
app.use(pinia);
app.use(router);
app.use(Toast, {
  position: 'top-right',
  timeout: 5000,
  closeOnClick: true,
  pauseOnFocusLoss: true,
  pauseOnHover: true,
  draggable: true,
  draggablePercent: 0.6,
  showCloseButtonOnHover: false,
  hideProgressBar: false,
  closeButton: 'button',
  icon: true,
  rtl: false
});

// Configure axios base URL
const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
const backendUrl = isLocalhost ? 'http://localhost:3001' : `http://${window.location.hostname}:3001`;
axios.defaults.baseURL = backendUrl;

// Global properties
app.config.globalProperties.$api = backendUrl;
app.config.globalProperties.$socket = null;

// Global error handler
app.config.errorHandler = (err, vm, info) => {
  console.error('Global error:', err, info);
  // You can add error reporting service here
};

// Mount app
app.mount('#app');

// Service Worker registration
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then((registration) => {
        console.log('SW registered: ', registration);
      })
      .catch((registrationError) => {
        console.log('SW registration failed: ', registrationError);
      });
  });
}

export default app;
