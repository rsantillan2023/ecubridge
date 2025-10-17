<template>
  <div class="devices-page">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-content">
        <h1>Gestión de Dispositivos</h1>
        <p>Administra y monitorea tus dispositivos ECUBridge</p>
      </div>
      <div class="header-actions">
        <button @click="refreshDevices" class="btn btn-outline" :disabled="isLoading">
          <span v-if="isLoading" class="spinner"></span>
          <span v-else>🔄</span>
          Actualizar
        </button>
        <button @click="startDiscovery" class="btn btn-primary" :disabled="isDiscovering">
          <span v-if="isDiscovering" class="spinner"></span>
          <span v-else>🔍</span>
          Buscar Dispositivos
        </button>
      </div>
    </div>

    <!-- Filters and Search -->
    <div class="filters-section">
      <div class="search-box">
        <input 
          v-model="searchQuery" 
          type="text" 
          placeholder="Buscar por ID, nombre o estado..."
          class="form-control"
        >
        <span class="search-icon">🔍</span>
      </div>
      
      <div class="filter-buttons">
        <button 
          v-for="status in statusFilters" 
          :key="status.value"
          @click="toggleStatusFilter(status.value)"
          class="filter-btn"
          :class="{ active: selectedStatus === status.value }"
        >
          {{ status.label }}
        </button>
      </div>
    </div>

    <!-- Devices Grid -->
    <div class="devices-container">
      <div v-if="filteredDevices.length === 0 && !isLoading" class="empty-state">
        <div class="empty-icon">📱</div>
        <h3>No se encontraron dispositivos</h3>
        <p>Intenta buscar dispositivos o verifica tu conexión</p>
        <button @click="startDiscovery" class="btn btn-primary">
          Buscar Dispositivos
        </button>
      </div>

      <div v-else class="devices-grid">
        <div 
          v-for="device in filteredDevices" 
          :key="device.deviceId"
          class="device-card"
          :class="{ selected: selectedDevice?.deviceId === device.deviceId }"
          @click="selectDevice(device)"
        >
          <!-- Device Header -->
          <div class="device-header">
            <div class="device-icon">
              <span class="icon">📱</span>
            </div>
            <div class="device-status" :class="device.status">
              <span class="status-dot"></span>
              <span class="status-text">{{ getStatusText(device.status) }}</span>
            </div>
          </div>

          <!-- Device Info -->
          <div class="device-info">
            <h3 class="device-name">{{ device.name || device.deviceId }}</h3>
            <p class="device-id">{{ device.deviceId }}</p>
            <div class="device-details">
              <div class="detail-item">
                <span class="label">Versión:</span>
                <span class="value">v{{ device.firmwareVersion }}</span>
              </div>
              <div class="detail-item">
                <span class="label">Créditos:</span>
                <span class="value credits">{{ device.credits || 0 }}</span>
              </div>
              <div class="detail-item">
                <span class="label">Última conexión:</span>
                <span class="value">{{ formatDate(device.lastSeen) }}</span>
              </div>
            </div>
          </div>

          <!-- Device Actions -->
          <div class="device-actions">
            <button 
              @click.stop="connectToDevice(device)"
              class="btn btn-primary btn-sm"
              :disabled="device.status === 'maintenance'"
            >
              {{ device.status === 'maintenance' ? 'Mantenimiento' : 'Conectar' }}
            </button>
            
            <button 
              @click.stop="viewDeviceDetails(device)"
              class="btn btn-outline btn-sm"
            >
              Ver Detalles
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Device Details Modal -->
    <div v-if="showDeviceModal" class="modal-overlay" @click="closeDeviceModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>Detalles del Dispositivo</h3>
          <button @click="closeDeviceModal" class="close-btn">×</button>
        </div>
        
        <div v-if="selectedDevice" class="modal-body">
          <div class="device-detail-grid">
            <div class="detail-section">
              <h4>Información General</h4>
              <div class="detail-row">
                <span class="label">ID del Dispositivo:</span>
                <span class="value">{{ selectedDevice.deviceId }}</span>
              </div>
              <div class="detail-row">
                <span class="label">Nombre:</span>
                <span class="value">{{ selectedDevice.name || 'Sin nombre' }}</span>
              </div>
              <div class="detail-row">
                <span class="label">Estado:</span>
                <span class="value status" :class="selectedDevice.status">
                  {{ getStatusText(selectedDevice.status) }}
                </span>
              </div>
            </div>

            <div class="detail-section">
              <h4>Información Técnica</h4>
              <div class="detail-row">
                <span class="label">Versión Firmware:</span>
                <span class="value">{{ selectedDevice.firmwareVersion }}</span>
              </div>
              <div class="detail-row">
                <span class="label">Número de Serie:</span>
                <span class="value">{{ selectedDevice.serialNumber || 'N/A' }}</span>
              </div>
              <div class="detail-row">
                <span class="label">Sitio de Fábrica:</span>
                <span class="value">{{ selectedDevice.factorySite || 'N/A' }}</span>
              </div>
            </div>

            <div class="detail-section">
              <h4>Estado Financiero</h4>
              <div class="detail-row">
                <span class="label">Créditos Disponibles:</span>
                <span class="value credits">{{ selectedDevice.credits || 0 }}</span>
              </div>
              <div class="detail-row">
                <span class="label">Créditos Reservados:</span>
                <span class="value">{{ selectedDevice.reservedCredits || 0 }}</span>
              </div>
              <div class="detail-row">
                <span class="label">Último Pago:</span>
                <span class="value">{{ selectedDevice.lastPaymentRef || 'N/A' }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="modal-footer">
          <button @click="closeDeviceModal" class="btn btn-outline">
            Cerrar
          </button>
          <button 
            @click="connectToDevice(selectedDevice)" 
            class="btn btn-primary"
            :disabled="selectedDevice?.status === 'maintenance'"
          >
            Conectar
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useDeviceStore } from '../stores/device';
import { useToast } from 'vue-toastification';

export default {
  name: 'Devices',
  setup() {
    const router = useRouter();
    const deviceStore = useDeviceStore();
    const toast = useToast();

    // Reactive data
    const searchQuery = ref('');
    const selectedStatus = ref('all');
    const selectedDevice = ref(null);
    const showDeviceModal = ref(false);
    const isLoading = ref(false);
    const isDiscovering = ref(false);

    // Computed properties
    const discoveredDevices = computed(() => deviceStore.discoveredDevices);
    
    const statusFilters = [
      { value: 'all', label: 'Todos' },
      { value: 'available', label: 'Disponible' },
      { value: 'en_cliente', label: 'En Cliente' },
      { value: 'maintenance', label: 'Mantenimiento' }
    ];

    const filteredDevices = computed(() => {
      let devices = discoveredDevices.value;

      // Filter by search query
      if (searchQuery.value) {
        const query = searchQuery.value.toLowerCase();
        devices = devices.filter(device => 
          device.deviceId.toLowerCase().includes(query) ||
          (device.name && device.name.toLowerCase().includes(query)) ||
          device.status.toLowerCase().includes(query)
        );
      }

      // Filter by status
      if (selectedStatus.value !== 'all') {
        devices = devices.filter(device => device.status === selectedStatus.value);
      }

      return devices;
    });

    // Methods
    const startDiscovery = async () => {
      isDiscovering.value = true;
      try {
        await deviceStore.discoverDevices();
        toast.success('Búsqueda completada');
      } catch (error) {
        toast.error('Error al buscar dispositivos');
      } finally {
        isDiscovering.value = false;
      }
    };

    const refreshDevices = async () => {
      isLoading.value = true;
      try {
        await deviceStore.discoverDevices();
        toast.success('Dispositivos actualizados');
      } catch (error) {
        toast.error('Error al actualizar dispositivos');
      } finally {
        isLoading.value = false;
      }
    };

    const selectDevice = (device) => {
      selectedDevice.value = device;
    };

    const connectToDevice = async (device) => {
      if (device.status === 'maintenance') {
        toast.warning('El dispositivo está en mantenimiento');
        return;
      }

      try {
        await deviceStore.connectToDevice(device.deviceId);
        toast.success(`Conectado a ${device.deviceId}`);
        router.push(`/device/${device.deviceId}`);
      } catch (error) {
        toast.error('Error al conectar con el dispositivo');
      }
    };

    const viewDeviceDetails = (device) => {
      selectedDevice.value = device;
      showDeviceModal.value = true;
    };

    const closeDeviceModal = () => {
      showDeviceModal.value = false;
      selectedDevice.value = null;
    };

    const toggleStatusFilter = (status) => {
      selectedStatus.value = status;
    };

    const getStatusText = (status) => {
      const statusMap = {
        'available': 'Disponible',
        'en_cliente': 'En Cliente',
        'maintenance': 'Mantenimiento'
      };
      return statusMap[status] || status;
    };

    const formatDate = (date) => {
      if (!date) return 'Nunca';
      return new Date(date).toLocaleString();
    };

    // Lifecycle
    onMounted(() => {
      if (discoveredDevices.value.length === 0) {
        startDiscovery();
      }
    });

    return {
      // Data
      searchQuery,
      selectedStatus,
      selectedDevice,
      showDeviceModal,
      isLoading,
      isDiscovering,
      
      // Computed
      discoveredDevices,
      statusFilters,
      filteredDevices,
      
      // Methods
      startDiscovery,
      refreshDevices,
      selectDevice,
      connectToDevice,
      viewDeviceDetails,
      closeDeviceModal,
      toggleStatusFilter,
      getStatusText,
      formatDate
    };
  }
};
</script>

<style scoped>
.devices-page {
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #e5e7eb;
}

.header-content h1 {
  font-size: 2rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 0.5rem;
}

.header-content p {
  color: #6b7280;
  font-size: 1rem;
}

.header-actions {
  display: flex;
  gap: 1rem;
}

.filters-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  gap: 2rem;
}

.search-box {
  position: relative;
  flex: 1;
  max-width: 400px;
}

.search-box input {
  padding-right: 3rem;
}

.search-icon {
  position: absolute;
  right: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: #9ca3af;
}

.filter-buttons {
  display: flex;
  gap: 0.5rem;
}

.filter-btn {
  padding: 0.5rem 1rem;
  border: 1px solid #d1d5db;
  background: white;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.2s;
}

.filter-btn:hover {
  background: #f9fafb;
  border-color: #9ca3af;
}

.filter-btn.active {
  background: #3b82f6;
  color: white;
  border-color: #3b82f6;
}

.devices-container {
  min-height: 400px;
}

.empty-state {
  text-align: center;
  padding: 4rem 2rem;
  color: #6b7280;
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.empty-state h3 {
  font-size: 1.5rem;
  margin-bottom: 0.5rem;
  color: #374151;
}

.empty-state p {
  margin-bottom: 2rem;
}

.devices-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.5rem;
}

.device-card {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 0.75rem;
  padding: 1.5rem;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
}

.device-card:hover {
  border-color: #3b82f6;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
  transform: translateY(-2px);
}

.device-card.selected {
  border-color: #3b82f6;
  background: #eff6ff;
}

.device-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.device-icon {
  font-size: 2rem;
}

.device-status {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.25rem 0.75rem;
  border-radius: 1rem;
  font-size: 0.75rem;
  font-weight: 600;
}

.device-status.available {
  background: #dcfce7;
  color: #166534;
}

.device-status.en_cliente {
  background: #dbeafe;
  color: #1e40af;
}

.device-status.maintenance {
  background: #fef3c7;
  color: #92400e;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

.device-info {
  margin-bottom: 1.5rem;
}

.device-name {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.5rem;
}

.device-id {
  font-size: 0.875rem;
  color: #6b7280;
  font-family: monospace;
  margin-bottom: 1rem;
}

.device-details {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.875rem;
}

.detail-item .label {
  color: #6b7280;
}

.detail-item .value {
  font-weight: 500;
  color: #1f2937;
}

.detail-item .value.credits {
  color: #059669;
  font-weight: 600;
}

.device-actions {
  display: flex;
  gap: 0.75rem;
}

.btn {
  padding: 0.5rem 1rem;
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
  gap: 0.5rem;
}

.btn-primary {
  background: #3b82f6;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #2563eb;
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

.btn-sm {
  padding: 0.375rem 0.75rem;
  font-size: 0.75rem;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.spinner {
  width: 1rem;
  height: 1rem;
  border: 2px solid transparent;
  border-top: 2px solid currentColor;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 0.75rem;
  max-width: 600px;
  width: 90%;
  max-height: 80vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #e5e7eb;
}

.modal-header h3 {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  color: #6b7280;
  cursor: pointer;
  padding: 0.25rem;
  line-height: 1;
}

.close-btn:hover {
  color: #374151;
}

.modal-body {
  padding: 1.5rem;
}

.device-detail-grid {
  display: grid;
  gap: 2rem;
}

.detail-section h4 {
  font-size: 1rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #e5e7eb;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem 0;
  border-bottom: 1px solid #f3f4f6;
}

.detail-row:last-child {
  border-bottom: none;
}

.detail-row .label {
  color: #6b7280;
  font-weight: 500;
}

.detail-row .value {
  color: #1f2937;
  font-weight: 500;
}

.detail-row .value.status {
  padding: 0.25rem 0.75rem;
  border-radius: 0.5rem;
  font-size: 0.75rem;
  font-weight: 600;
}

.detail-row .value.status.available {
  background: #dcfce7;
  color: #166534;
}

.detail-row .value.status.en_cliente {
  background: #dbeafe;
  color: #1e40af;
}

.detail-row .value.status.maintenance {
  background: #fef3c7;
  color: #92400e;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  padding: 1.5rem;
  border-top: 1px solid #e5e7eb;
}

/* Responsive */
@media (max-width: 768px) {
  .devices-page {
    padding: 1rem;
  }
  
  .page-header {
    flex-direction: column;
    gap: 1rem;
    align-items: stretch;
  }
  
  .header-actions {
    justify-content: stretch;
  }
  
  .filters-section {
    flex-direction: column;
    gap: 1rem;
    align-items: stretch;
  }
  
  .filter-buttons {
    justify-content: center;
    flex-wrap: wrap;
  }
  
  .devices-grid {
    grid-template-columns: 1fr;
  }
  
  .device-actions {
    flex-direction: column;
  }
}
</style>
