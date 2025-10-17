<template>
  <nav class="navigation">
    <div class="nav-container">
      <!-- Hamburger Menu Button (Solo en Móvil) -->
      <button 
        v-if="isMobile"
        @click="toggleMenu" 
        class="hamburger"
        :class="{ active: isMenuOpen }"
        aria-label="Toggle menu"
      >
        <span class="hamburger-line"></span>
        <span class="hamburger-line"></span>
        <span class="hamburger-line"></span>
      </button>

      <!-- Logo/Brand (Siempre visible) -->
      <div class="nav-brand">
        <router-link to="/newhome" class="brand-link">
          <span class="brand-text">Dataracing Flashbox</span>
        </router-link>
      </div>

      <!-- Mobile Menu Overlay (Solo en Móvil) -->
      <div 
        v-if="isMenuOpen && isMobile" 
        class="menu-overlay"
        @click="closeMenu"
      ></div>

      <!-- Main Navigation (Solo en Móvil) -->
      <div v-if="isMobile" class="nav-menu" :class="{ open: isMenuOpen }">
        <div class="menu-header">
          <router-link to="/newhome" @click="closeMenu" class="logo-link">
          <h3>Dataracing Flashbox</h3>
          </router-link>
          <button @click="closeMenu" class="close-btn">×</button>
        </div>
        
        <div class="menu-items">
          <!-- A) CONECTIVIDAD (Solo en Móvil) -->
          <div v-if="isMobile" class="menu-section">
            <div class="menu-section-title">Conectividad</div>
            
            <div class="connectivity-status">
              <!-- Dispositivo -->
              <div class="status-item">
                <div class="status-label">Dispositivo:</div>
                <div class="status-value">
                    <span class="status-dot" :class="{ connected: isConnected }"></span>
                    <span class="status-text" :class="{ connected: isConnected }">
                      {{ isConnected ? 'Conectado' : 'Desconectado' }}
                    </span>
                  </div>
                <div v-if="isConnected" class="status-details">
                  <div class="detail-item">
                    <span class="detail-label">ID:</span>
                    <span class="detail-value">{{ connectedDeviceName }}</span>
                </div>
                  <div class="detail-item">
                    <span class="detail-label">Créditos:</span>
                    <span class="detail-value">{{ deviceCredits || 0 }}</span>
                </div>
              </div>
            </div>

              <!-- Vehículo -->
              <div class="status-item">
                <div class="status-label">Vehículo:</div>
                <div class="status-value">
                    <span class="status-dot" :class="{ connected: isVehicleConnected }"></span>
                      <span class="status-text" :class="{ connected: isVehicleConnected }">
                        {{ isVehicleConnected ? 'Conectado' : 'No conectado' }}
                      </span>
                      </div>
                <div v-if="isVehicleConnected" class="status-details">
                  <div class="detail-item">
                    <span class="detail-label">Chasis:</span>
                    <span class="detail-value">{{ vehicleChassis }}</span>
                    </div>
                  <div class="detail-item">
                    <span class="detail-label">Generación:</span>
                    <span class="detail-value">{{ vehicleGeneration }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- B) ACCIONES (Solo en Móvil) -->
          <div v-if="isMobile" class="menu-section">
            <div class="menu-section-title">Acciones</div>
            
            <router-link 
              to="/newhome" 
              class="nav-item"
              :class="{ active: $route.name === 'NewHome' }"
              @click="closeMenu"
            >
              <span class="nav-text">Dispositivo Flashbox</span>
            </router-link>

            <!-- Panel de Control oculto por ahora -->
            <!-- <router-link 
              to="/dashboard" 
              class="nav-item"
              :class="{ active: $route.name === 'Dashboard' }"
              @click="closeMenu"
            >
              <span class="nav-text">Panel de Control</span>
            </router-link> -->

            <!-- Dispositivos oculto por ahora -->
            <!-- <router-link 
              to="/devices" 
              class="nav-item"
              :class="{ active: $route.name === 'Devices' }"
              @click="closeMenu"
            >
              <span class="nav-text">Dispositivos</span>
            </router-link> -->

            <div 
              v-if="isConnected && !isVehicleConnected"
              @click="connectToCar" 
              class="nav-item connect-car-item"
            >
              <span class="nav-text">Conectar al Vehículo</span>
            </div>

            <router-link 
              v-if="isConnected"
              to="/vehicle-connection" 
              class="nav-item"
              :class="{ active: $route.name === 'VehicleConnection' }"
              @click="closeMenu"
            >
              <span class="nav-text">Info ECU Vehículo</span>
            </router-link>

            <router-link 
              v-if="isVehicleConnected"
              to="/firmware-selection" 
              class="nav-item"
              :class="{ active: $route.name === 'FirmwareSelection' }"
              @click="closeMenu"
            >
              <span class="nav-text">Ver Software Disponible</span>
            </router-link>

            <router-link 
              v-if="isConnected"
              :to="`/credits/${currentDevice || 'default'}`" 
              class="nav-item"
              :class="{ active: $route.name === 'Credits' }"
              @click="closeMenu"
            >
              <span class="nav-text">Comprar Créditos</span>
            </router-link>

            <!-- Desconectar ECU Bridge oculto por ahora -->
            <!-- <div 
              v-if="isConnected"
              @click="disconnectDevice" 
              class="nav-item disconnect-item"
            >
              <span class="nav-text">Desconectar ECU Bridge</span>
            </div> -->

            <!-- Administración movido a sección "Solo personal autorizado" -->
          </div>

          <!-- C) OPERACIONES (Solo en Móvil) -->
          <div v-if="isMobile" class="menu-section">
            <div class="menu-section-title">Operaciones</div>
            
            <router-link 
              to="/operations/payments" 
              class="nav-item"
              :class="{ active: $route.name === 'OperationsPayments' }"
              @click="closeMenu"
            >
              <span class="nav-text">Historial de Pagos</span>
            </router-link>

            <router-link 
              to="/operations/technical" 
              class="nav-item"
              :class="{ active: $route.name === 'OperationsTechnical' }"
              @click="closeMenu"
            >
              <span class="nav-text">Operaciones Técnicas</span>
            </router-link>

            <router-link 
              to="/operations/summary" 
              class="nav-item"
              :class="{ active: $route.name === 'OperationsSummary' }"
              @click="closeMenu"
            >
              <span class="nav-text">Resumen de Actividad</span>
            </router-link>
          </div>

          <!-- D) INFORMACIÓN IMPORTANTE (Solo en Móvil) -->
          <div v-if="isMobile" class="menu-section">
            <div class="menu-section-title">Información Importante</div>
            
            <router-link 
              to="/about" 
              class="nav-item"
              :class="{ active: $route.name === 'About' }"
              @click="closeMenu"
            >
              <span class="nav-text">Acerca de</span>
            </router-link>

            <router-link 
              to="/legal" 
              class="nav-item"
              :class="{ active: $route.name === 'Legal' }"
              @click="closeMenu"
            >
              <span class="nav-text">Legal</span>
            </router-link>
          </div>

          <!-- E) DOCUMENTACIÓN (Solo en Móvil) -->
          <div v-if="isMobile" class="menu-section">
            <div class="menu-section-title">Documentación</div>
            
            <router-link 
              to="/features" 
              class="nav-item"
              :class="{ active: $route.name === 'Features' }"
              @click="closeMenu"
            >
              <span class="nav-text">Características</span>
            </router-link>

            <router-link 
              to="/help" 
              class="nav-item"
              :class="{ active: $route.name === 'Help' }"
              @click="closeMenu"
            >
              <span class="nav-text">Ayuda</span>
            </router-link>
          </div>

          <!-- F) SOLO PERSONAL AUTORIZADO (Solo en Desktop) -->
          <div v-if="!isMobile" class="menu-section">
            <div class="menu-section-title">Solo personal autorizado</div>
            
            <router-link 
              to="/admin" 
              class="nav-item"
              :class="{ active: $route.name === 'Admin' }"
              @click="closeMenu"
            >
              <span class="nav-text">Administración</span>
            </router-link>

            <button 
              v-if="isAuthenticated"
              @click="logout" 
              class="nav-item logout-btn"
            >
              <span class="nav-text">Cerrar Sesión</span>
            </button>

            <!-- Nueva Home oculto -->
            <!-- <router-link 
              to="/newhome" 
              class="nav-item"
              :class="{ active: $route.name === 'NewHome' }"
              @click="closeMenu"
            >
              <span class="nav-text">Nueva Home</span>
            </router-link> -->
          </div>
        </div>

        <!-- Device Info eliminado - créditos movidos a sección Conectividad -->

        <!-- User Actions -->
        <div class="menu-actions">
          <!-- Botón Iniciar Sesión oculto -->
          <!-- <button 
            v-if="!isAuthenticated" 
            @click="goToLogin" 
            class="btn btn-outline"
          >
            Iniciar Sesión
          </button> -->
          
          <button 
            v-if="isAuthenticated && !isMobile"
            @click="logout" 
            class="btn btn-outline"
          >
            Cerrar Sesión
          </button>
        </div>
      </div>
    </div>
  </nav>
</template>

<script>
import { computed, ref, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { useDeviceStore } from '../stores/device';
import { useToast } from 'vue-toastification';

export default {
  name: 'Navigation',
  setup() {
    const router = useRouter();
    const deviceStore = useDeviceStore();
    const toast = useToast();

    // Reactive state
    const isMenuOpen = ref(false);

    // Device detection
    const isMobileDevice = () => {
      const userAgent = navigator.userAgent || navigator.vendor || window.opera;
      
      // Check for mobile indicators
      const mobileRegex = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i;
      const isMobileUserAgent = mobileRegex.test(userAgent);
      
      // Check screen size
      const isMobileScreen = window.innerWidth <= 768;
      
      // Check for touch capability
      const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      
      // Consider it mobile if any of these conditions are true
      return isMobileUserAgent || (isMobileScreen && isTouchDevice);
    };

    const isMobile = computed(() => isMobileDevice());

    // Computed properties
    const currentDevice = computed(() => deviceStore.currentDevice);
    const deviceCredits = computed(() => {
      // Usar forceUpdate para forzar reactividad
      forceUpdate.value;
      
      const connectivityState = localStorage.getItem('connectivityState');
      if (!connectivityState) return 0;
      
      try {
        const state = JSON.parse(connectivityState);
        return state.mongoData?.availableCredits || 0;
      } catch (error) {
        console.error('Error parsing connectivity state:', error);
        return 0;
      }
    });
    const isAuthenticated = computed(() => {
      return !!(localStorage.getItem('ecubridge_token') || localStorage.getItem('admin_token'));
    });

    // Methods
    const toggleMenu = () => {
      isMenuOpen.value = !isMenuOpen.value;
      
      // Si se está abriendo el menú, forzar actualización del estado
      if (isMenuOpen.value) {
        console.log('Navigation: Menú abierto, forzando actualización del estado');
        triggerUpdate();
      }
    };

    const closeMenu = () => {
      isMenuOpen.value = false;
    };

    const goToLogin = () => {
      router.push('/login');
      closeMenu();
    };

    const logout = () => {
      localStorage.removeItem('ecubridge_token');
      localStorage.removeItem('admin_token');
      localStorage.removeItem('admin_user');
      deviceStore.reset();
      router.push('/home');
      toast.success('Sesión cerrada correctamente');
      closeMenu();
    };

    // Función para detectar si está conectado (basado en NewHome)
    const isConnected = computed(() => {
      // Usar forceUpdate para forzar reactividad
      forceUpdate.value;
      
      const connectivityState = localStorage.getItem('connectivityState');
      console.log('Navigation: isConnected - connectivityState exists:', !!connectivityState);
      
      if (!connectivityState) {
        console.log('Navigation: isConnected - No connectivityState found, returning false');
        return false;
      }
      
      try {
        const state = JSON.parse(connectivityState);
        
        // Verificar si ha expirado (4 horas)
        if (isConnectionExpired(state.timestamp)) {
          console.log('Navigation: isConnected - Estado expirado, limpiando y retornando false');
          localStorage.removeItem('connectivityState');
          return false;
        }
        
        console.log('Navigation: isConnected - flashboxConnected:', state.flashboxConnected);
        return state.flashboxConnected === true;
      } catch (error) {
        console.error('Navigation: Error parsing connectivity state:', error);
        localStorage.removeItem('connectivityState');
        return false;
      }
    });

    // Función para obtener el nombre del dispositivo conectado (basado en NewHome)
    const connectedDeviceName = computed(() => {
      // Usar forceUpdate para forzar reactividad
      forceUpdate.value;
      
      const connectivityState = localStorage.getItem('connectivityState');
      console.log('Navigation: connectedDeviceName - connectivityState:', connectivityState);
      
      if (!connectivityState) {
        console.log('Navigation: connectedDeviceName - No connectivityState found, returning Flashbox');
        return 'Flashbox';
      }
      
      try {
        const state = JSON.parse(connectivityState);
        console.log('Navigation: connectedDeviceName - parsed state:', state);
        console.log('Navigation: connectedDeviceName - flashboxData:', state.flashboxData);
        console.log('Navigation: connectedDeviceName - deviceId:', state.flashboxData?.deviceId);
        return state.flashboxData?.deviceId || 'Flashbox';
      } catch (error) {
        console.error('Error parsing connectivity state:', error);
        return 'Flashbox';
      }
    });

    // Función para detectar si el vehículo está conectado (basado en NewHome)
    const isVehicleConnected = computed(() => {
      // Usar forceUpdate para forzar reactividad
      forceUpdate.value;
      
      const connectivityState = localStorage.getItem('connectivityState');
      console.log('Navigation: isVehicleConnected - connectivityState exists:', !!connectivityState);
      
      if (!connectivityState) {
        console.log('Navigation: isVehicleConnected - No connectivityState found, returning false');
        return false;
      }
      
      try {
        const state = JSON.parse(connectivityState);
        
        // Verificar si ha expirado (4 horas)
        if (isConnectionExpired(state.timestamp)) {
          console.log('Navigation: isVehicleConnected - Estado expirado, limpiando y retornando false');
          localStorage.removeItem('connectivityState');
          return false;
        }
        
        // Verificar si hay datos del vehículo (más confiable que vehicleConnected)
        const hasVehicleData = state.vehicleData && state.vehicleData !== null;
        console.log('Navigation: isVehicleConnected - hasVehicleData:', hasVehicleData);
        console.log('Navigation: isVehicleConnected - vehicleData:', state.vehicleData);
        
        return hasVehicleData;
      } catch (error) {
        console.error('Navigation: Error parsing connectivity state:', error);
        localStorage.removeItem('connectivityState');
        return false;
      }
    });

    // Función para obtener el número de chasis del vehículo (basado en NewHome)
    const vehicleChassis = computed(() => {
      // Usar forceUpdate para forzar reactividad
      forceUpdate.value;
      
      const connectivityState = localStorage.getItem('connectivityState');
      if (!connectivityState) return '';
      
      try {
        const state = JSON.parse(connectivityState);
        return state.vehicleData?.vin || '';
      } catch (error) {
        console.error('Error parsing connectivity state:', error);
        return '';
      }
    });

    // Función para obtener la generación del vehículo (basado en NewHome)
    const vehicleGeneration = computed(() => {
      // Usar forceUpdate para forzar reactividad
      forceUpdate.value;
      
      const connectivityState = localStorage.getItem('connectivityState');
      if (!connectivityState) return '';
      
      try {
        const state = JSON.parse(connectivityState);
        return state.flashboxData?.generation || '';
      } catch (error) {
        console.error('Error parsing connectivity state:', error);
        return '';
      }
    });

    // Funciones para los botones del menú conectado
    const connectToCar = () => {
      router.push('/vehicle-connection');
      closeMenu();
    };

    const goToCredits = () => {
      // Obtener el deviceId del localStorage o usar uno por defecto
      const deviceId = localStorage.getItem('ecubridge-device-id') || 'ECU-BRIDGE-001'
      router.push(`/credits/${deviceId}`);
      closeMenu();
    };

    const disconnectDevice = () => {
      // Disparar evento para desconectar
      window.dispatchEvent(new CustomEvent('device-disconnected'));
      localStorage.removeItem('ecubridge-device-name');
      localStorage.removeItem('ecubridge-device');
      deviceStore.setCurrentDevice(null);
      toast.success('Dispositivo desconectado');
      closeMenu();
    };

    // Función para limpiar estado inconsistente
    const clearInconsistentState = () => {
      localStorage.removeItem('ecubridge-device-name');
      localStorage.removeItem('ecubridge-device');
      triggerUpdate();
      toast.info('Estado limpiado');
    };

    // Función para forzar actualización del estado
    const forceUpdate = ref(0);
    const triggerUpdate = () => {
      console.log('Navigation: triggerUpdate called, forceUpdate:', forceUpdate.value);
      forceUpdate.value++;
    };

    // Función para validar si la conexión ha expirado (4 horas)
    const isConnectionExpired = (timestamp) => {
      if (!timestamp) return true
      
      const connectionTime = new Date(timestamp)
      const currentTime = new Date()
      const timeDifference = currentTime - connectionTime
      const fourHoursInMs = 4 * 60 * 60 * 1000 // 4 horas en milisegundos
      
      return timeDifference > fourHoursInMs
    }

    // Función para validar y limpiar estado expirado
    const validateAndCleanExpiredState = () => {
      const connectivityState = localStorage.getItem('connectivityState')
      if (!connectivityState) return false
      
      try {
        const state = JSON.parse(connectivityState)
        if (isConnectionExpired(state.timestamp)) {
          console.log('Navigation: Conexión expirada (más de 4 horas), limpiando estado')
          localStorage.removeItem('connectivityState')
          triggerUpdate() // Forzar actualización de la UI
          return true // Estado expirado
        }
        return false // Estado válido
      } catch (error) {
        console.error('Navigation: Error validando estado de conectividad:', error)
        localStorage.removeItem('connectivityState')
        triggerUpdate() // Forzar actualización de la UI
        return true // Error, limpiar estado
      }
    }

    // Lifecycle hooks
    onMounted(() => {
      // Validar si hay estado expirado al cargar el componente
      validateAndCleanExpiredState();
      
      // Verificar estado de conectividad desde NewHome
      const connectivityState = localStorage.getItem('connectivityState');
      console.log('Navigation: Mounted, checking connectivity state:', connectivityState);
      
      if (connectivityState) {
        try {
          const state = JSON.parse(connectivityState);
          console.log('Navigation: Parsed connectivity state:', state);
        } catch (error) {
          console.error('Navigation: Error parsing connectivity state:', error);
        }
      }
      
      // Escuchar cambios en localStorage
      window.addEventListener('storage', (event) => {
        if (event.key === 'connectivityState') {
          console.log('Navigation: connectivityState changed in localStorage');
          triggerUpdate();
        }
      });
      
      // Escuchar eventos de conexión/desconexión de dispositivos
      window.addEventListener('device-connected', (event) => {
        console.log('Navigation: device-connected event received', event.detail);
        triggerUpdate();
      });
      window.addEventListener('device-disconnected', (event) => {
        console.log('Navigation: device-disconnected event received', event.detail);
        console.log('Navigation: Forcing update after disconnect');
        triggerUpdate();
      });
      
      // Escuchar eventos de conexión/desconexión de vehículos
      window.addEventListener('vehicle-connected', (event) => {
        console.log('Navigation: vehicle-connected event received', event.detail);
        triggerUpdate();
      });
      window.addEventListener('vehicle-disconnected', (event) => {
        console.log('Navigation: vehicle-disconnected event received', event.detail);
        triggerUpdate();
      });
      
      // Forzar actualización inicial
      triggerUpdate();
    });

    onUnmounted(() => {
      // Limpiar listeners
      window.removeEventListener('storage', triggerUpdate);
      window.removeEventListener('device-connected', triggerUpdate);
      window.removeEventListener('device-disconnected', triggerUpdate);
      window.removeEventListener('vehicle-connected', triggerUpdate);
      window.removeEventListener('vehicle-disconnected', triggerUpdate);
    });

    return {
      isMenuOpen,
      isMobile,
      currentDevice,
      deviceCredits,
      isAuthenticated,
      isConnected,
      connectedDeviceName,
      isVehicleConnected,
      vehicleChassis,
      vehicleGeneration,
      forceUpdate,
      toggleMenu,
      closeMenu,
      goToLogin,
      logout,
      connectToCar,
      goToCredits,
      disconnectDevice,
      clearInconsistentState
    };
  }
};
</script>

<style scoped>
.navigation {
  background: #dc2626;
  border-bottom: 1px solid #b91c1c;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 1000;
}

.nav-container {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 1rem;
  height: 64px;
  position: relative;
}

.nav-brand {
  display: flex;
  align-items: center;
}

.brand-link {
  display: flex;
  align-items: center;
  text-decoration: none;
  color: #ffffff;
  font-weight: 700;
  font-size: 1.5rem;
}

.brand-text {
  color: #ffffff;
}

/* Hamburger Menu */
.hamburger {
  display: flex;
  flex-direction: column;
  justify-content: space-around;
  width: 24px;
  height: 24px;
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 0;
  z-index: 1002;
  position: relative;
  opacity: 1;
  transition: opacity 0.3s ease;
}

.hamburger.active {
  opacity: 0;
  pointer-events: none;
}

.hamburger-line {
  width: 100%;
  height: 2px;
  background: #ffffff;
  border-radius: 1px;
  transition: all 0.3s ease;
  transform-origin: center;
}

.hamburger.active .hamburger-line:nth-child(1) {
  transform: rotate(45deg) translate(6px, 6px);
}

.hamburger.active .hamburger-line:nth-child(2) {
  opacity: 0;
}

.hamburger.active .hamburger-line:nth-child(3) {
  transform: rotate(-45deg) translate(6px, -6px);
}

/* Menu Overlay */
.menu-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 998;
}

/* Navigation Menu */
.nav-menu {
  position: fixed;
  top: 0;
  left: -100%;
  width: 320px;
  height: 100vh;
  background: #000000;
  box-shadow: 2px 0 10px rgba(0, 0, 0, 0.1);
  transition: left 0.3s ease;
  z-index: 999;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
}

.nav-menu.open {
  left: 0;
}

.menu-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #374151;
  background: #000000;
}

.logo-link {
  text-decoration: none;
  cursor: pointer;
}

.logo-link:hover h3 {
  color: #3b82f6;
}

.menu-header h3 {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: #ffffff;
  transition: color 0.2s ease;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  color: #ffffff;
  cursor: pointer;
  padding: 0.25rem;
  line-height: 1;
}

.close-btn:hover {
  color: #d1d5db;
}

.menu-items {
  flex: 1;
  padding: 1rem 0;
}

.nav-item {
  display: block;
  padding: 1rem 1.5rem;
  text-decoration: none;
  color: #ffffff;
  font-weight: 500;
  font-size: 1rem;
  transition: all 0.2s;
  border-left: 3px solid transparent;
}

.nav-item:hover {
  background: #374151;
  color: #ffffff;
}

/* Estilos específicos para items conectados */
.connect-car-item {
  color: #ffffff;
  cursor: pointer;
  font-weight: 600;
}

.connect-car-item:hover {
  background: #374151;
  color: #ffffff;
}

.disconnect-item {
  color: #ef4444;
  cursor: pointer;
}

.disconnect-item:hover {
  background: rgba(239, 68, 68, 0.1);
  color: #ef4444;
}

.menu-section {
  margin-bottom: 1.5rem;
}

.menu-section:last-child {
  margin-bottom: 0;
}

.menu-section-title {
  padding: 0.75rem 1.5rem 0.5rem;
  font-size: 0.875rem;
  font-weight: 600;
  color: #ffffff;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  background: #374151;
  border-bottom: 1px solid #4b5563;
  margin-bottom: 0.5rem;
  margin-left: -1rem;
  margin-right: -1rem;
  padding-left: 1.5rem;
  padding-right: 1.5rem;
}

/* Conectividad Cards - Estilo Profesional */
.connectivity-card {
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  margin: 0.25rem 1rem;
  padding: 0.75rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
}

.connectivity-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-1px);
}

.connectivity-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

/* Iconos eliminados - diseño más limpio */

.device-info {
  flex: 1;
  min-width: 0;
}

.device-name {
  margin: 0 0 0.25rem 0;
  font-size: 0.95rem;
  font-weight: 600;
  color: #1e293b;
  line-height: 1.2;
}

.status-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #ef4444;
  transition: all 0.3s ease;
  box-shadow: 0 0 0 2px rgba(239, 68, 68, 0.2);
}

.status-dot.connected {
  background: #10b981;
  box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.2);
  animation: pulse-green 2s infinite;
}

.status-text {
  font-size: 0.875rem;
  color: #ef4444;
  font-weight: 500;
  transition: color 0.3s ease;
}

.status-text.connected {
  color: #10b981;
}

.credits-badge {
  display: flex;
  flex-direction: column;
  align-items: center;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  padding: 0.5rem 0.75rem;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(16, 185, 129, 0.3);
  min-width: 70px;
}

.credits-number {
  font-size: 1.1rem;
  font-weight: 700;
  line-height: 1;
}

.credits-label {
  font-size: 0.7rem;
  font-weight: 500;
  opacity: 0.9;
  margin-top: 0.1rem;
}

/* Animaciones */
@keyframes pulse-green {
  0%, 100% {
    box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.2);
  }
  50% {
    box-shadow: 0 0 0 4px rgba(16, 185, 129, 0.1);
  }
}

/* Placeholder items */
.placeholder-item {
  color: #9ca3af;
  font-style: italic;
  cursor: default;
}

.placeholder-item:hover {
  background: transparent;
  color: #9ca3af;
}

.nav-item.active {
  background: #000000;
  color: #3b82f6;
  border-left-color: #3b82f6;
}

.nav-text {
  font-size: 1rem;
}

/* Estilos para botón de logout en sección de administración */
.logout-btn {
  background: none;
  border: none;
  cursor: pointer;
  width: 100%;
  text-align: left;
}

.logout-btn:hover {
  background: #374151;
  color: #ffffff;
}

.vehicle-status-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.vehicle-details {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  margin-top: 0.25rem;
}

.generation-info {
  font-size: 0.8rem;
  color: #10b981;
  font-weight: 600;
}

.vin-info {
  font-family: monospace;
  font-size: 0.7rem;
  color: #6b7280;
  opacity: 0.8;
}

/* Nuevo diseño de conectividad */
.connectivity-status {
  background: #000000;
  border: 1px solid #374151;
  border-radius: 8px;
  margin: 0.5rem 1rem;
  padding: 1rem;
}

.status-item {
  margin-bottom: 1rem;
}

.status-item:last-child {
  margin-bottom: 0;
}

.status-label {
  font-size: 0.9rem;
  font-weight: 600;
  color: #ffffff;
  margin-bottom: 0.5rem;
}

.status-value {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}

.status-details {
  margin-left: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.detail-label {
  font-size: 0.8rem;
  color: #ffffff;
  font-weight: 500;
  min-width: 60px;
}

.detail-value {
  font-size: 0.8rem;
  color: #ffffff;
  font-weight: 400;
  font-family: 'Courier New', monospace;
}

/* Device Info */
.device-info {
  padding: 1.5rem;
  border-top: 1px solid #e5e7eb;
  background: #f8fafc;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.info-item:last-child {
  margin-bottom: 0;
}

.info-label {
  font-size: 0.875rem;
  color: #6b7280;
  font-weight: 500;
}

.info-value {
  font-size: 0.875rem;
  color: #1f2937;
  font-weight: 600;
}

.info-value.credits {
  color: #059669;
  font-weight: 700;
  font-size: 1rem;
}

/* Menu Actions */
.menu-actions {
  padding: 1.5rem;
  border-top: 1px solid #e5e7eb;
}

.btn {
  width: 100%;
  padding: 0.75rem 1rem;
  border: none;
  border-radius: 0.5rem;
  font-weight: 500;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.btn-outline {
  background: transparent;
  color: #6b7280;
  border: 1px solid #d1d5db;
}

.btn-outline:hover {
  background: #f9fafb;
  color: #374151;
  border-color: #9ca3af;
}

/* Desktop Navigation (Hidden on mobile) */
@media (min-width: 769px) {
  .hamburger {
    display: none;
  }
  
  .nav-menu {
    position: static;
    width: auto;
    height: auto;
    background: transparent;
    box-shadow: none;
    flex-direction: row;
    align-items: center;
    gap: 0.5rem;
    padding: 0;
    overflow: visible;
  }
  
  .nav-menu.open {
    right: auto;
  }
  
  .menu-overlay {
    display: none;
  }
  
  .menu-header {
    display: none;
  }
  
  .menu-items {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0;
  }
  
  .nav-item {
    display: flex;
    align-items: center;
    padding: 0.5rem 1rem;
    border-left: none;
    border-radius: 0.5rem;
    position: relative;
  }
  
  .nav-item.active::after {
    content: '';
    position: absolute;
    bottom: -1px;
    left: 50%;
    transform: translateX(-50%);
    width: 20px;
    height: 2px;
    background-color: #3b82f6;
    border-radius: 1px;
  }
  
  .nav-text {
    font-size: 0.875rem;
  }
  
  .generation-info {
    font-size: 0.75rem;
  }
  
  .vin-info {
    font-size: 0.65rem;
  }
  
  .device-info {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 1rem;
    padding: 0;
    border: none;
    background: transparent;
  }
  
  .info-item {
    margin-bottom: 0;
  }
  
  .menu-actions {
    padding: 0;
    border: none;
  }
  
  .btn {
    width: auto;
    padding: 0.5rem 1rem;
  }
}

/* Mobile specific adjustments */
@media (max-width: 768px) {
  .nav-container {
    padding: 0 1rem;
  }
  
  .brand-text {
    font-size: 1.25rem;
  }
}
</style>
