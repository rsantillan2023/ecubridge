<template>
  <div class="home">
    <!-- Devices Section -->
    <section v-if="discoveredDevices.length > 0" class="devices-section">
      <!-- Logo y subtítulo -->
      <div class="logo-container">
        <h1 class="logo-text">FlashBox</h1>
        <p class="logo-subtitle">by Dataracing Chiptunning</p>
      </div>
      
      <div v-if="!connectedDevice" class="section-header">
        <h2>Dispositivos Detectados</h2>
      </div>
      
      <div 
        class="devices-carousel"
        @touchstart="handleTouchStart"
        @touchmove="handleTouchMove"
        @touchend="handleTouchEnd"
      >
        <div class="carousel-container">
          <div 
            class="carousel-track"
            :style="{ transform: `translateX(-${currentIndex * 100}%)` }"
          >
            <div 
              v-for="(device, index) in discoveredDevices" 
              :key="device.deviceId"
              class="device-card"
            >
              <!-- Indicador de posición -->
              <div class="card-indicator">
                {{ index + 1 }}/{{ discoveredDevices.length }}
              </div>
              
              <div class="card-body">
                <h3>{{ device.deviceId }}</h3>
                
                <!-- Información cuando está conectado -->
                <div v-if="device.isConnected" class="device-info connected">
                  <p><strong>ID Dispositivo:</strong> {{ device.serialNumber }}</p>
                  <p><strong>Estado Conexión:</strong> Conectado</p>
                  <p><strong>Fecha de Producción:</strong> {{ device.productionDate }}</p>
                  <p><strong>Sitio de Fábrica:</strong> {{ device.factorySite }}</p>
                  <p><strong>Email del Fabricante:</strong> {{ device.manufacturerEmail }}</p>
                </div>
                
                <!-- Información cuando está desconectado -->
                <div v-else class="device-info disconnected">
                  <p><strong>Dispositivo:</strong> DR FlashBox Device</p>
                  <p><strong>Red:</strong> {{ device.network }}</p>
                </div>
                
                <!-- Créditos solo cuando está conectado -->
                <div v-if="device.isConnected" class="credits-info">
                  <p><strong>Créditos:</strong> {{ device.credits }}</p>
                </div>
              </div>
              
              <div class="card-footer">
                <button 
                  v-if="!device.isConnected"
                  @click="connectToDevice(device)"
                  class="connect-btn"
                >
                  Vincular al dispositivo
                </button>
                <div v-else class="connected-buttons">
                  <button 
                    @click="connectToCar(device)"
                    class="connect-car-btn"
                  >
                    Conectar al Vehículo
                  </button>
                  <button 
                    @click="buyCredits(device)"
                    class="buy-credits-btn"
                  >
                    Comprar Créditos
                  </button>
                  <button 
                    @click="disconnectDevice(device)"
                    class="disconnect-btn"
                  >
                    Desvincular Flashbox
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Navigation Dots -->
          <div v-if="discoveredDevices.length > 1 && !connectedDevice" class="carousel-dots">
            <button 
              v-for="(device, index) in discoveredDevices" 
              :key="index"
              class="dot"
              :class="{ active: currentIndex === index }"
              @click="goToSlide(index)"
            ></button>
          </div>
        </div>
      </div>
    </section>

    <!-- Loading Overlay -->
    <div v-if="isDiscovering" class="loading-overlay">
      <div class="loading-content">
        <div class="spinner"></div>
        <h3>Buscando Dispositivos...</h3>
        <p>Escaneando la red local</p>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { useDeviceStore } from '../stores/device';

export default {
  name: 'Home',
  setup() {
    const router = useRouter();
    const deviceStore = useDeviceStore();

    const isDiscovering = ref(false);
    const discoveredDevices = ref([]);
    const currentIndex = ref(0);
    const touchStartX = ref(0);
    const touchEndX = ref(0);
    const touchStartY = ref(0);
    const touchEndY = ref(0);
    const isRefreshing = ref(false);
    const connectedDevice = ref(null);

    const startDiscovery = async () => {
      try {
        isDiscovering.value = true;
        discoveredDevices.value = [];
        
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        discoveredDevices.value = [
          {
            deviceId: 'DataRacing-FlashBox-001',
            serialNumber: 'kjlk213jlk133122jd3',
            isConnected: false,
            productionDate: '2024-01-15',
            factorySite: 'Factory A',
            manufacturerEmail: 'support@drflasbox.com.ar',
            status: 'Disponible',
            credits: 25,
            network: 'Flashbox_3847'
          },
          {
            deviceId: 'DataRacing-FlashBox-002',
            serialNumber: 'mnpq456rst789uvw012',
            isConnected: false,
            productionDate: '2024-02-20',
            factorySite: 'Factory B',
            manufacturerEmail: 'support@drflasbox.com.ar',
            status: 'Disponible',
            credits: 15,
            network: 'Flashbox_7291'
          },
          {
            deviceId: 'DataRacing-FlashBox-003',
            serialNumber: 'xyz789abc123def456',
            isConnected: false,
            productionDate: '2024-03-10',
            factorySite: 'Factory C',
            manufacturerEmail: 'support@drflasbox.com.ar',
            status: 'Disponible',
            credits: 30,
            network: 'Flashbox_1563'
          }
        ];
        
        if (discoveredDevices.value.length === 1) {
          setTimeout(() => {
            connectToDevice(discoveredDevices.value[0]);
          }, 1000);
        }
      } catch (error) {
        console.error('Discovery error:', error);
      } finally {
        isDiscovering.value = false;
      }
    };

    const connectToDevice = async (device) => {
      try {
        // Marcar dispositivo como conectado
        device.isConnected = true;
        connectedDevice.value = device;
        deviceStore.setCurrentDevice(device.deviceId);
        
        // Guardar información completa del dispositivo en el store
        deviceStore.deviceInfo = {
          deviceId: device.deviceId,
          credits: device.credits,
          status: device.status,
          serialNumber: device.serialNumber,
          productionDate: device.productionDate,
          factorySite: device.factorySite,
          manufacturerEmail: device.manufacturerEmail
        };
        
        // Guardar el nombre del dispositivo para el label flotante
        localStorage.setItem('ecubridge-device-name', device.deviceId);
        
        // Actualizar el dispositivo en la lista
        const index = discoveredDevices.value.findIndex(d => d.deviceId === device.deviceId);
        if (index !== -1) {
          discoveredDevices.value[index] = device;
        }
        
        // Actualizar el estado global de conexión
        // Esto hará que el label flotante cambie a "Connected"
        console.log('Dispatching device-connected event for:', device.deviceId);
        window.dispatchEvent(new CustomEvent('device-connected', { 
          detail: { deviceId: device.deviceId, credits: device.credits } 
        }));
        
        // NO navegar - quedarse en la misma página
        // router.push(`/device/${device.deviceId}`); // Comentado
      } catch (error) {
        console.error('Connection error:', error);
      }
    };

    const connectToCar = async (device) => {
      try {
        // Navegar a la vista de conexión al vehículo
        router.push('/vehicle-connection');
      } catch (error) {
        console.error('Car connection error:', error);
      }
    };

    const buyCredits = async (device) => {
      try {
        // Obtener el deviceId del dispositivo o usar uno por defecto
        const deviceId = device?.deviceId || localStorage.getItem('ecubridge-device-id') || 'DataRacing-FlashBox-001'
        // Navegar a la página de compra de créditos
        router.push(`/credits/${deviceId}`);
      } catch (error) {
        console.error('Buy credits error:', error);
      }
    };

    const disconnectDevice = async (device) => {
      try {
        // Marcar dispositivo como desconectado
        device.isConnected = false;
        connectedDevice.value = null;
        deviceStore.setCurrentDevice(null);
        
        // Limpiar el nombre del dispositivo del localStorage
        localStorage.removeItem('ecubridge-device-name');
        
        // Desconectar también el vehículo cuando se desconecta el dispositivo
        localStorage.removeItem('vehicle-connected');
        localStorage.removeItem('vehicle-chassis');
        
        // Actualizar el dispositivo en la lista
        const index = discoveredDevices.value.findIndex(d => d.deviceId === device.deviceId);
        if (index !== -1) {
          discoveredDevices.value[index] = device;
        }
        
        // Actualizar el estado global de conexión
        // Esto hará que el label flotante cambie a "Disconnected"
        console.log('Dispatching device-disconnected event for:', device.deviceId);
        window.dispatchEvent(new CustomEvent('device-disconnected', { 
          detail: { deviceId: device.deviceId } 
        }));
        
        // Disparar evento de desconexión del vehículo
        window.dispatchEvent(new CustomEvent('vehicle-disconnected'));
      } catch (error) {
        console.error('Disconnection error:', error);
      }
    };

    const goToSlide = (index) => {
      currentIndex.value = index;
    };

    const nextSlide = () => {
      if (currentIndex.value < discoveredDevices.value.length - 1) {
        currentIndex.value++;
      } else {
        currentIndex.value = 0;
      }
    };

    const prevSlide = () => {
      if (currentIndex.value > 0) {
        currentIndex.value--;
      } else {
        currentIndex.value = discoveredDevices.value.length - 1;
      }
    };

    const handleTouchStart = (e) => {
      touchStartX.value = e.touches[0].clientX;
      touchStartY.value = e.touches[0].clientY;
    };

    const handleTouchMove = (e) => {
      e.preventDefault();
    };

    const handleTouchEnd = (e) => {
      if (!touchStartX.value || !touchStartY.value) return;
      
      touchEndX.value = e.changedTouches[0].clientX;
      touchEndY.value = e.changedTouches[0].clientY;
      
      const distanceX = touchStartX.value - touchEndX.value;
      const distanceY = touchStartY.value - touchEndY.value;
      
      // Detectar pull-to-refresh (deslizar hacia abajo)
      if (distanceY < -100 && Math.abs(distanceX) < 50) {
        handlePullToRefresh();
        return;
      }
      
      // Detectar swipe horizontal para cambiar slides
      if (Math.abs(distanceX) > 50 && Math.abs(distanceY) < 50) {
        if (distanceX > 0) {
          nextSlide();
        } else {
          prevSlide();
        }
      }

      touchStartX.value = 0;
      touchEndX.value = 0;
      touchStartY.value = 0;
      touchEndY.value = 0;
    };

    const handlePullToRefresh = async () => {
      if (isRefreshing.value) return;
      
      isRefreshing.value = true;
      
      // Navegar al splash
      router.push('/splash');
      
      // Después de un delay, volver a home
      setTimeout(() => {
        // Limpiar el estado de descubrimiento para evitar "Buscando dispositivos..."
        isDiscovering.value = false;
        router.push('/home');
        isRefreshing.value = false;
      }, 3000); // 3 segundos como el splash
    };

    onMounted(() => {
      // Si hay un dispositivo conectado, configurar el estado local
      if (deviceStore.currentDevice && !isRefreshing.value) {
        // Buscar el dispositivo conectado en la lista o crear uno básico
        const connectedDeviceData = {
          deviceId: deviceStore.currentDevice,
          serialNumber: 'kjlk213jlk133122jd3',
          isConnected: true,
          productionDate: '2024-01-15',
          factorySite: 'Factory A',
          manufacturerEmail: 'support@drflasbox.com.ar',
          status: 'Disponible',
          credits: 25,
          network: 'Flashbox_3847'
        };
        
        discoveredDevices.value = [connectedDeviceData];
        connectedDevice.value = connectedDeviceData;
      } else if (!deviceStore.currentDevice && !isRefreshing.value) {
        // Solo iniciar descubrimiento si no hay dispositivo conectado
        startDiscovery();
      }
    });

    return {
      isDiscovering,
      discoveredDevices,
      currentIndex,
      connectedDevice,
      isRefreshing,
      startDiscovery,
      connectToDevice,
      connectToCar,
      buyCredits,
      disconnectDevice,
      goToSlide,
      handleTouchStart,
      handleTouchMove,
      handleTouchEnd,
      handlePullToRefresh
    };
  }
};
</script>

<style scoped>
/* Base Styles */
.home {
  min-height: 100vh;
  background: #000000;
  color: white;
  position: relative;
  overflow: hidden;
}


/* Devices Section */
.devices-section {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: 1rem 2rem;
  padding-top: 3rem;
}

.section-header {
  text-align: center;
  margin-bottom: 1.5rem;
}

.section-header h2 {
  font-size: clamp(1.1rem, 4vw, 2.1rem);
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: white;
}

.section-header p {
  font-size: 1rem;
  opacity: 0.7;
  color: #ccc;
}

/* Devices Carousel */
.devices-carousel {
  width: 100%;
  max-width: 400px;
}

.carousel-container {
  position: relative;
  overflow: hidden;
  border-radius: 15px;
}

.carousel-track {
  display: flex;
  transition: transform 0.3s ease;
  width: 100%;
}

.device-card {
  min-width: 100%;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 15px;
  padding: 2rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  touch-action: pan-y;
}

.device-card:hover {
  transform: scale(1.02);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
  border-color: rgba(255, 255, 255, 0.2);
}

.card-indicator {
  position: absolute;
  top: 1rem;
  right: 1rem;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  z-index: 10;
}

.card-body {
  text-align: center;
  margin-bottom: 1rem;
  border: none;
}

.card-body h3 {
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 1.5rem;
  color: white;
}

.device-info {
  text-align: left;
  margin-bottom: 0;
  padding: 1rem;
  border-radius: 10px;
  border: none;
}

.device-info.connected {
  background: rgba(34, 197, 94, 0.1);
  border: 1px solid rgba(34, 197, 94, 0.3);
}

.device-info.disconnected {
  background: rgba(0, 0, 0, 0.3);
  border: none;
}

.device-info p {
  margin-bottom: 0.25rem;
  font-size: 0.9rem;
  color: #ccc;
  line-height: 1.3;
}

.device-info p:last-child {
  margin-bottom: 0;
}

.device-info strong {
  color: white;
  font-weight: 600;
}

.credits-info {
  background: rgba(34, 197, 94, 0.1);
  border: 1px solid rgba(34, 197, 94, 0.3);
  padding: 0.75rem;
  border-radius: 10px;
  margin-bottom: 0.75rem;
}

.credits-info p {
  margin: 0;
  font-size: 1.1rem;
  color: #22c55e;
  font-weight: 600;
}

.credits-info strong {
  color: white;
}

.card-footer {
  width: 100%;
  background: transparent;
  padding: 0;
  margin: 0;
}

.connected-buttons {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  width: 100%;
}

.connect-btn {
  width: 100%;
  padding: 1rem 1.5rem;
  background: transparent;
  color: #667eea;
  border: 2px solid #667eea;
  border-radius: 12px;
  font-weight: 600;
  font-size: 1.1rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.connect-btn:hover {
  background: #667eea;
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 15px 30px rgba(102, 126, 234, 0.4);
}

.connect-car-btn {
  width: 100%;
  padding: 0.75rem 1rem;
  background: transparent;
  color: #10b981;
  border: 2px solid #10b981;
  border-radius: 12px;
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.connect-car-btn:hover {
  background: #10b981;
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 15px 30px rgba(16, 185, 129, 0.4);
}

.buy-credits-btn {
  width: 100%;
  padding: 0.75rem 1rem;
  background: transparent;
  color: #f59e0b;
  border: 2px solid #f59e0b;
  border-radius: 12px;
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.buy-credits-btn:hover {
  background: #f59e0b;
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 15px 30px rgba(245, 158, 11, 0.4);
}

.disconnect-btn {
  width: 100%;
  padding: 0.75rem 1rem;
  background: transparent;
  color: #ef4444;
  border: 2px solid #ef4444;
  border-radius: 12px;
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.disconnect-btn:hover {
  background: #ef4444;
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 15px 30px rgba(239, 68, 68, 0.4);
}

/* Carousel Dots */
.carousel-dots {
  display: flex;
  justify-content: center;
  gap: 0.5rem;
  margin-top: 2rem;
}

.dot {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  border: none;
  background: rgba(255, 255, 255, 0.3);
  cursor: pointer;
  transition: all 0.3s ease;
}

.dot.active {
  background: white;
  transform: scale(1.2);
}

.dot:hover {
  background: rgba(255, 255, 255, 0.6);
}

/* Loading Overlay */
.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(10px);
}

.loading-content {
  text-align: center;
  color: white;
  max-width: 400px;
  padding: 2rem;
}

.spinner {
  width: 50px;
  height: 50px;
  border: 3px solid rgba(255, 255, 255, 0.3);
  border-top: 3px solid white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1.5rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.loading-content h3 {
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.loading-content p {
  opacity: 0.8;
}

/* Responsive Design */
@media (max-width: 768px) {
  .devices-section {
    padding: 1rem;
  }
  
  .devices-carousel {
    max-width: 350px;
  }
  
  
  .device-card {
    padding: 1.5rem;
  }
  
  .card-indicator {
    top: 0.75rem;
    right: 0.75rem;
    font-size: 0.7rem;
    padding: 0.2rem 0.4rem;
  }
  
  .card-body h3 {
    font-size: 1.25rem;
  }
  
  .device-info {
    padding: 0.75rem;
  }
  
  .device-info p {
    font-size: 0.85rem;
  }
  
  .connect-btn,
  .disconnect-btn {
    padding: 0.875rem 1.25rem;
    font-size: 1rem;
  }
}

@media (max-width: 480px) {
  .devices-section {
    padding: 0.5rem;
  }
  
  .devices-carousel {
    max-width: 320px;
  }
  
  .device-card {
    padding: 1.25rem;
  }
  
  .card-indicator {
    top: 0.625rem;
    right: 0.625rem;
    font-size: 0.65rem;
    padding: 0.15rem 0.35rem;
  }
  
  .card-body h3 {
    font-size: 1.125rem;
  }
  
  .device-info {
    padding: 0.625rem;
  }
  
  .device-info p {
    font-size: 0.8rem;
  }
  
  .credits-info {
    padding: 0.75rem;
  }
  
  .credits-info p {
    font-size: 1rem;
  }
  
  .connect-btn,
  .disconnect-btn {
    padding: 0.75rem 1rem;
    font-size: 0.95rem;
  }
  
  .loading-content {
    padding: 1.5rem;
    max-width: 90vw;
  }
  
  .spinner {
    width: 40px;
    height: 40px;
  }
  
  .loading-content h3 {
    font-size: 1.25rem;
  }
}

@media (max-width: 360px) {
  .devices-carousel {
    max-width: 300px;
  }
  
  .device-card {
    padding: 1rem;
  }
  
  .card-indicator {
    top: 0.5rem;
    right: 0.5rem;
    font-size: 0.6rem;
    padding: 0.1rem 0.3rem;
  }
  
  .card-body h3 {
    font-size: 1rem;
  }
  
  .device-info p {
    font-size: 0.75rem;
  }
  
  .credits-info p {
    font-size: 0.9rem;
  }
  
  .connect-btn,
  .disconnect-btn {
    padding: 0.625rem 0.875rem;
    font-size: 0.9rem;
  }
}

/* Estilos del logo */
.logo-container {
  text-align: center;
  margin-bottom: 1rem;
  animation: fadeInUp 1s ease-out;
}

.logo-text {
  font-size: 2.5rem;
  font-weight: 700;
  margin: 0 0 0.1rem 0;
  background: linear-gradient(45deg, #fff, #f0f0f0);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.logo-subtitle {
  font-size: 0.7rem;
  opacity: 0.7;
  margin: 0 0 0.5rem 0;
  font-weight: 300;
  color: #ccc;
}

/* Animaciones */
@keyframes bounce {
  0%, 20%, 50%, 80%, 100% {
    transform: translateY(0);
  }
  40% {
    transform: translateY(-10px);
  }
  60% {
    transform: translateY(-5px);
  }
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Responsive para el logo */
@media (max-width: 768px) {
  .logo-icon {
    font-size: 2.5rem;
  }
  
  .logo-text {
    font-size: 2rem;
  }
  
  .logo-subtitle {
    font-size: 0.65rem;
  }
}

@media (max-width: 480px) {
  .logo-icon {
    font-size: 2rem;
  }
  
  .logo-text {
    font-size: 1.75rem;
  }
  
  .logo-subtitle {
    font-size: 0.6rem;
  }
}
</style>