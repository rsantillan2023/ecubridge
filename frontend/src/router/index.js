import { createRouter, createWebHistory } from 'vue-router';
import { useDeviceStore } from '../stores/device';
import { useCreditsStore } from '../stores/credits';

// Lazy load components
const Splash = () => import('../views/Splash.vue');
const Home = () => import('../views/Home.vue');
const Dashboard = () => import('../views/Dashboard.vue');
const Devices = () => import('../views/Devices.vue');
const Device = () => import('../views/Device.vue');
const Credits = () => import('../views/Credits.vue');
const About = () => import('../views/About.vue');
const Features = () => import('../views/Features.vue');
const Help = () => import('../views/Help.vue');
const Operation = () => import('../views/Operation.vue');
const Admin = () => import('../views/Admin.vue');
const NewHome = () => import('../views/NewHome.vue');
const Login = () => import('../views/Login.vue');
const VehicleConnection = () => import('../views/VehicleConnection.vue');
const FirmwareSelection = () => import('../views/FirmwareSelection.vue');
const FirmwareDownload = () => import('../views/FirmwareDownload.vue');
const FirmwareApplication = () => import('../views/FirmwareApplication.vue');
const NotFound = () => import('../views/NotFound.vue');

const routes = [
  {
    path: '/splash',
    name: 'Splash',
    component: Splash,
            meta: {
              title: 'FlashBox - Cargando...',
              requiresAuth: false
            }
  },
  {
    path: '/home',
    name: 'Home',
    component: Home,
            meta: {
              title: 'FlashBox - Inicio',
              requiresAuth: false
            }
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: Dashboard,
            meta: {
              title: 'FlashBox - Panel de Control',
              requiresAuth: false
            }
  },
  {
    path: '/devices',
    name: 'Devices',
    component: Devices,
            meta: {
              title: 'FlashBox - Dispositivos',
              requiresAuth: false
            }
  },
  {
    path: '/device/:deviceId?',
    name: 'Device',
    component: Device,
            meta: {
              title: 'FlashBox - Dispositivo',
              requiresAuth: true,
              requiresDevice: true
            }
  },
  {
    path: '/credits/:deviceId?',
    name: 'Credits',
    component: Credits,
            meta: {
              title: 'FlashBox - Créditos',
              requiresAuth: false,
              requiresDevice: false
            }
  },
  {
    path: '/vehicle-connection',
    name: 'VehicleConnection',
    component: VehicleConnection,
    meta: {
      title: 'FlashBox - Conectar al Automóvil',
      requiresAuth: false,
      requiresDevice: false
    }
  },
  {
    path: '/firmware-selection',
    name: 'FirmwareSelection',
    component: FirmwareSelection,
    meta: {
      title: 'FlashBox - Selección de Firmware',
      requiresAuth: false,
      requiresDevice: false
    }
  },
  {
    path: '/firmware-download',
    name: 'FirmwareDownload',
    component: FirmwareDownload,
    meta: {
      title: 'FlashBox - Descarga de Firmware',
      requiresAuth: false,
      requiresDevice: true
    }
  },
  {
    path: '/firmware-application',
    name: 'FirmwareApplication',
    component: FirmwareApplication,
    meta: {
      title: 'FlashBox - Aplicación de Firmware',
      requiresAuth: false,
      requiresDevice: true
    }
  },
  {
    path: '/about',
    name: 'About',
    component: About,
            meta: {
              title: 'FlashBox - Acerca de',
              requiresAuth: false
            }
  },
  {
    path: '/features',
    name: 'Features',
    component: Features,
            meta: {
              title: 'FlashBox - Características',
              requiresAuth: false
            }
  },
  {
    path: '/help',
    name: 'Help',
    component: Help,
            meta: {
              title: 'FlashBox - Ayuda',
              requiresAuth: false
            }
  },
  {
    path: '/legal',
    name: 'Legal',
    component: () => import('../views/Legal.vue'),
            meta: {
              title: 'FlashBox - Legal',
              requiresAuth: false
            }
  },
  {
    path: '/operations/payments',
    name: 'OperationsPayments',
    component: () => import('../views/OperationsPayments.vue'),
            meta: {
              title: 'FlashBox - Historial de Pagos',
              requiresAuth: false
            }
  },
  {
    path: '/operations/technical',
    name: 'OperationsTechnical',
    component: () => import('../views/OperationsTechnical.vue'),
            meta: {
              title: 'FlashBox - Operaciones Técnicas',
              requiresAuth: false
            }
  },
  {
    path: '/operations/summary',
    name: 'OperationsSummary',
    component: () => import('../views/OperationsSummary.vue'),
            meta: {
              title: 'FlashBox - Resumen de Actividad',
              requiresAuth: false
            }
  },
  {
    path: '/operation/:operationId',
    name: 'Operation',
    component: Operation,
    meta: {
      title: 'FlashBox App - Operación',
      requiresAuth: true,
      requiresDevice: true
    }
  },
  {
    path: '/admin',
    name: 'Admin',
    component: Admin,
    meta: {
      title: 'FlashBox App - Administración',
      requiresAuth: true,
      requiresAdmin: true
    }
  },
  {
    path: '/newhome',
    name: 'NewHome',
    component: NewHome,
    meta: {
      title: 'FlashBox App - Nueva Home',
      requiresAuth: false
    }
  },
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: {
      title: 'FlashBox App - Iniciar Sesión',
      requiresAuth: false,
      hideForAuth: true
    }
  },
  {
    path: '/payment/success',
    name: 'PaymentSuccess',
    component: () => import('../views/PaymentSuccess.vue'),
    meta: {
      title: 'FlashBox App - Pago Exitoso',
      requiresAuth: false
    }
  },
  {
    path: '/payment/failure',
    name: 'PaymentFailure',
    component: () => import('../views/PaymentFailure.vue'),
    meta: {
      title: 'FlashBox App - Pago Fallido',
      requiresAuth: false
    }
  },
  {
    path: '/payment/pending',
    name: 'PaymentPending',
    component: () => import('../views/PaymentPending.vue'),
    meta: {
      title: 'FlashBox App - Pago Pendiente',
      requiresAuth: false
    }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: NotFound,
    meta: {
      title: 'FlashBox App - Página No Encontrada',
      requiresAuth: false
    }
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    } else {
      return { top: 0 };
    }
  }
});

// Navigation guards
router.beforeEach(async (to, from, next) => {
  // Set page title
        document.title = to.meta.title || 'FlashBox';

  console.log('Router guard - Navigating from:', from.path, 'to:', to.path);

  // Always show splash when visiting root
  if (to.path === '/') {
    console.log('Router guard - Redirecting to splash');
    return next('/splash');
  }

  // Check authentication
  const token = localStorage.getItem('ecubridge_token');
  const adminToken = localStorage.getItem('admin_token');
  const isAuthenticated = !!(token || adminToken);

  // Check if route requires authentication
  if (to.meta.requiresAuth && !isAuthenticated) {
    // Redirect to login for admin routes
    if (to.meta.requiresAdmin) {
      return next('/login');
    }
    // Redirect to home for device routes
    return next('/');
  }

  // Check if route should be hidden for authenticated users
  if (to.meta.hideForAuth && isAuthenticated) {
    // Redirect to appropriate dashboard
    if (adminToken) {
      return next('/admin');
    }
    return next('/');
  }

  // Check device-specific routes
  if (to.meta.requiresDevice) {
    const deviceStore = useDeviceStore();
    
    // If deviceId is in route params, set it
    if (to.params.deviceId) {
      deviceStore.setCurrentDevice(to.params.deviceId);
    }
    
    // Check if we have a current device
    if (!deviceStore.currentDevice) {
      return next('/');
    }
  }

  // Check admin routes
  if (to.meta.requiresAdmin && !adminToken) {
    return next('/login');
  }

  next();
});

// After navigation
router.afterEach((to, from) => {
  // Update page title
        document.title = to.meta.title || 'FlashBox';
  
  // Track page view (analytics)
  if (typeof gtag !== 'undefined') {
    gtag('config', 'GA_MEASUREMENT_ID', {
      page_path: to.path
    });
  }
});

// Error handling
router.onError((error) => {
  console.error('Router error:', error);
  
  // Redirect to error page or show error message
  if (error.message.includes('Loading chunk')) {
    // Handle chunk loading errors (network issues)
    window.location.reload();
  }
});

export default router;
