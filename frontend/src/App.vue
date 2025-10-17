<template>
  <div id="app">
    <!-- Navigation -->
    <Navigation v-if="showNavigation" />

    <!-- Main Content -->
    <main class="main-content">
      <router-view />
    </main>

    <!-- Loading Overlay -->
    <div v-if="isLoading" class="loading-overlay">
      <div class="loading-spinner">
        <div class="spinner"></div>
        <p>{{ loadingMessage }}</p>
      </div>
    </div>

    <!-- Connection Status - OCULTO -->
    <!-- <div class="connection-status">
      <div class="status-indicator" :class="connectionStatus">
        <span class="status-dot"></span>
        <span class="status-text">
          {{ connectionStatusText }}
        </span>
      </div>
    </div> -->

    <!-- Toast Notifications -->
    <div id="toast-container"></div>
  </div>
</template>

<script>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useDeviceStore } from './stores/device';
import { useOperationStore } from './stores/operation';
import { usePaymentStore } from './stores/payment';
import Navigation from './components/Navigation.vue';
import { io } from 'socket.io-client';

export default {
  name: 'App',
  components: {
    Navigation
  },
  setup() {
    const router = useRouter();
    const route = useRoute();
    const deviceStore = useDeviceStore();
    const operationStore = useOperationStore();
    const paymentStore = usePaymentStore();

    // Reactive state
    const isLoading = ref(false);
    const loadingMessage = ref('');
    const connectionStatus = ref('disconnected');
    const socket = ref(null);

    // Computed properties
    const showNavigation = computed(() => {
      return route.name !== 'Discovery' && route.name !== 'Splash';
    });

    const currentDevice = computed(() => {
      return deviceStore.currentDevice;
    });

    const connectionStatusText = computed(() => {
      switch (connectionStatus.value) {
        case 'connected':
          const deviceName = localStorage.getItem('ecubridge-device-name') || currentDevice.value || 'ECUBridge';
          return `Connected to ${deviceName}`;
        case 'connecting':
          return 'Connecting...';
        case 'disconnected':
          return 'Disconnected';
        default:
          return 'Unknown status';
      }
    });

    // Methods
    const goToDevice = () => {
      if (currentDevice.value) {
        router.push({ name: 'DeviceOverview', params: { deviceId: currentDevice.value.deviceId } });
      }
    };

    const disconnect = async () => {
      try {
        await deviceStore.disconnect();
        connectionStatus.value = 'disconnected';
        router.push({ name: 'Discovery' });
      } catch (error) {
        console.error('Disconnect error:', error);
      }
    };

    const initializeSocket = () => {
      const apiUrl = process.env.VUE_APP_API_URL || 'http://localhost:3000';
      socket.value = io(apiUrl, {
        transports: ['websocket', 'polling'],
        timeout: 20000,
        forceNew: true
      });

      socket.value.on('connect', () => {
        console.log('Socket connected:', socket.value.id);
        connectionStatus.value = 'connected';
      });

      socket.value.on('disconnect', () => {
        console.log('Socket disconnected');
        connectionStatus.value = 'disconnected';
      });

      socket.value.on('operation-update', (data) => {
        console.log('Operation update:', data);
        operationStore.updateOperationProgress(data);
      });

      socket.value.on('device-status-update', (data) => {
        console.log('Device status update:', data);
        deviceStore.updateDeviceStatus(data);
      });

      socket.value.on('error', (error) => {
        console.error('Socket error:', error);
      });
    };

    const cleanupSocket = () => {
      if (socket.value) {
        socket.value.disconnect();
        socket.value = null;
      }
    };

    // Lifecycle hooks
    onMounted(() => {
      initializeSocket();
      
      // Check for existing device connection
      const savedDevice = localStorage.getItem('ecubridge-device');
      const savedDeviceName = localStorage.getItem('ecubridge-device-name');
      if (savedDevice || savedDeviceName) {
        try {
          if (savedDevice) {
            const device = JSON.parse(savedDevice);
            deviceStore.setCurrentDevice(device);
          }
          connectionStatus.value = 'connected';
        } catch (error) {
          console.error('Error parsing saved device:', error);
          localStorage.removeItem('ecubridge-device');
          localStorage.removeItem('ecubridge-device-name');
          connectionStatus.value = 'disconnected';
        }
      } else {
        // Asegurar que esté desconectado si no hay dispositivos guardados
        connectionStatus.value = 'disconnected';
      }
      
      // Escuchar eventos de conexión/desconexión de dispositivos
      window.addEventListener('device-connected', (event) => {
        console.log('App.vue received device-connected event:', event.detail);
        connectionStatus.value = 'connected';
      });
      
      window.addEventListener('device-disconnected', (event) => {
        console.log('App.vue received device-disconnected event:', event.detail);
        connectionStatus.value = 'disconnected';
      });
    });

    onUnmounted(() => {
      cleanupSocket();
    });

    // Expose to template
    return {
      isLoading,
      loadingMessage,
      connectionStatus,
      showNavigation,
      currentDevice,
      connectionStatusText,
      goToDevice,
      disconnect
    };
  }
};
</script>

<style scoped>
.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 2rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  position: sticky;
  top: 0;
  z-index: 1000;
}

.navbar-brand {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.logo {
  width: 40px;
  height: 40px;
  border-radius: 8px;
}

.navbar-brand h1 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
}

.navbar-menu {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.main-content {
  min-height: calc(100vh - 80px);
  background: #f8fafc;
}

.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.loading-spinner {
  text-align: center;
  color: white;
}

.spinner {
  width: 50px;
  height: 50px;
  border: 4px solid rgba(255, 255, 255, 0.3);
  border-top: 4px solid white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.connection-status {
  position: fixed;
  top: 100px;
  right: 20px;
  z-index: 1000;
}

.status-indicator {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border-radius: 25px;
  background: white;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  font-size: 0.9rem;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #ef4444;
}

.status-indicator.connected .status-dot {
  background: #10b981;
}

.status-indicator.connecting .status-dot {
  background: #f59e0b;
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.btn {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  text-decoration: none;
  display: inline-block;
}

.btn-outline {
  background: transparent;
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.btn-outline:hover {
  background: rgba(255, 255, 255, 0.1);
}

.btn-danger {
  background: #ef4444;
  color: white;
}

.btn-danger:hover {
  background: #dc2626;
}

/* Responsive design */
@media (max-width: 768px) {
  .navbar {
    padding: 1rem;
  }
  
  .navbar-brand h1 {
    font-size: 1.2rem;
  }
  
  .navbar-menu {
    gap: 0.5rem;
  }
  
  .btn {
    padding: 0.4rem 0.8rem;
    font-size: 0.9rem;
  }
}
</style>
