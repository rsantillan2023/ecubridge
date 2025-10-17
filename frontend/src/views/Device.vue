<template>
  <div class="device">
    <!-- Header -->
    <div class="device-header">
      <div class="device-info">
        <h1>{{ device?.deviceId || 'Cargando...' }}</h1>
        <div class="device-status" :class="device?.status">
          <span class="status-dot"></span>
          <span class="status-text">{{ getStatusText(device?.status) }}</span>
        </div>
      </div>
      
      <div class="device-actions">
        <button @click="refreshDevice" class="btn btn-secondary" :disabled="isLoading">
          <span v-if="isLoading" class="spinner"></span>
          <span v-else>🔄</span>
          Actualizar
        </button>
        
        <button @click="goToCredits" class="btn btn-primary">
          💰 Créditos
        </button>
      </div>
    </div>

    <!-- Device Details -->
    <div v-if="device" class="device-details">
      <div class="details-grid">
        <!-- Credits Card -->
        <div class="detail-card credits-card">
          <div class="card-header">
            <h3>💰 Créditos</h3>
          </div>
          <div class="card-content">
            <div class="credits-display">
              <span class="credits-amount">{{ device.credits }}</span>
              <span class="credits-label">disponibles</span>
            </div>
            <div class="credits-reserved" v-if="device.reservedCredits > 0">
              <span class="reserved-amount">{{ device.reservedCredits }}</span>
              <span class="reserved-label">reservados</span>
            </div>
            <div class="credits-available">
              <span class="available-amount">{{ device.credits - device.reservedCredits }}</span>
              <span class="available-label">disponibles</span>
            </div>
          </div>
          <div class="card-footer">
            <button @click="goToCredits" class="btn btn-primary btn-small">
              Gestionar Créditos
            </button>
          </div>
        </div>

        <!-- Device Info Card -->
        <div class="detail-card info-card">
          <div class="card-header">
            <h3>📱 Información del Dispositivo</h3>
          </div>
          <div class="card-content">
            <div class="info-item">
              <span class="info-label">Número de Serie:</span>
              <span class="info-value">{{ device.serialNumber }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Fábrica:</span>
              <span class="info-value">{{ device.factorySite }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Fecha de Producción:</span>
              <span class="info-value">{{ formatDate(device.productionDate) }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Última Actualización:</span>
              <span class="info-value">{{ formatDate(device.updatedAt) }}</span>
            </div>
          </div>
        </div>

        <!-- Current Operation Card -->
        <div class="detail-card operation-card">
          <div class="card-header">
            <h3>⚙️ Operación Actual</h3>
          </div>
          <div class="card-content">
            <div v-if="currentOperation" class="operation-info">
              <div class="operation-status" :class="currentOperation.status">
                <span class="status-dot"></span>
                <span class="status-text">{{ getOperationStatusText(currentOperation.status) }}</span>
              </div>
              <div class="operation-progress">
                <div class="progress-bar">
                  <div 
                    class="progress" 
                    :style="{ width: `${currentOperation.progress}%` }"
                  ></div>
                </div>
                <span class="progress-text">{{ currentOperation.progress }}%</span>
              </div>
              <div class="operation-message">
                {{ currentOperation.message }}
              </div>
              <div class="operation-actions">
                <button 
                  @click="viewOperation(currentOperation)"
                  class="btn btn-primary btn-small"
                >
                  Ver Detalles
                </button>
                <button 
                  v-if="['pending', 'in_progress'].includes(currentOperation.status)"
                  @click="cancelOperation(currentOperation)"
                  class="btn btn-danger btn-small"
                >
                  Cancelar
                </button>
              </div>
            </div>
            <div v-else class="no-operation">
              <p>No hay operaciones activas</p>
              <button @click="startNewOperation" class="btn btn-primary btn-small">
                Iniciar Operación
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Recent Operations -->
    <div v-if="recentOperations.length > 0" class="recent-operations">
      <h2>Operaciones Recientes</h2>
      <div class="operations-list">
        <div 
          v-for="operation in recentOperations" 
          :key="operation.operationId"
          class="operation-item"
          @click="viewOperation(operation)"
        >
          <div class="operation-header">
            <span class="operation-id">{{ operation.operationId }}</span>
            <span class="operation-type">{{ operation.operationType }}</span>
            <span class="operation-status" :class="operation.status">
              {{ getOperationStatusText(operation.status) }}
            </span>
          </div>
          <div class="operation-details">
            <span class="operation-date">{{ formatDate(operation.createdAt) }}</span>
            <span class="operation-progress" v-if="operation.progress !== undefined">
              {{ operation.progress }}%
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Recent Transactions -->
    <div v-if="recentTransactions.length > 0" class="recent-transactions">
      <h2>Transacciones Recientes</h2>
      <div class="transactions-list">
        <div 
          v-for="transaction in recentTransactions" 
          :key="transaction.transactionId"
          class="transaction-item"
        >
          <div class="transaction-info">
            <span class="transaction-type">{{ transaction.type }}</span>
            <span class="transaction-reason">{{ transaction.reason }}</span>
          </div>
          <div class="transaction-amount" :class="transaction.creditsDelta > 0 ? 'positive' : 'negative'">
            {{ transaction.creditsDelta > 0 ? '+' : '' }}{{ transaction.creditsDelta }}
          </div>
          <div class="transaction-date">
            {{ formatDate(transaction.createdAt) }}
          </div>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="isLoading && !device" class="loading-state">
      <div class="spinner large"></div>
      <p>Cargando información del dispositivo...</p>
    </div>

    <!-- Error State -->
    <div v-if="error" class="error-state">
      <div class="error-icon">❌</div>
      <h3>Error al cargar el dispositivo</h3>
      <p>{{ error }}</p>
      <button @click="refreshDevice" class="btn btn-primary">
        Reintentar
      </button>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useDeviceStore } from '../stores/device';
import { useCreditsStore } from '../stores/credits';
import { useToast } from 'vue-toastification';
import axios from 'axios';

export default {
  name: 'Device',
  setup() {
    const route = useRoute();
    const router = useRouter();
    const deviceStore = useDeviceStore();
    const creditsStore = useCreditsStore();
    const toast = useToast();

    // Reactive state
    const device = ref(null);
    const currentOperation = ref(null);
    const recentOperations = ref([]);
    const recentTransactions = ref([]);
    const isLoading = ref(false);
    const error = ref(null);

    // Computed
    const deviceId = computed(() => route.params.deviceId || deviceStore.currentDevice);

    // Methods
    const loadDeviceData = async () => {
      if (!deviceId.value) {
        error.value = 'No se ha seleccionado un dispositivo';
        return;
      }

      try {
        isLoading.value = true;
        error.value = null;

        // Load device information
        const response = await axios.get(`/api/devices/${deviceId.value}`);
        device.value = response.data.device;
        currentOperation.value = response.data.currentOperation;
        recentOperations.value = response.data.recentOperations;
        recentTransactions.value = response.data.recentTransactions;

        // Update store
        deviceStore.setCurrentDevice(deviceId.value);
        deviceStore.setDeviceData(device.value);

      } catch (err) {
        console.error('Error loading device:', err);
        error.value = err.response?.data?.message || 'Error al cargar el dispositivo';
        toast.error('Error al cargar el dispositivo');
      } finally {
        isLoading.value = false;
      }
    };

    const refreshDevice = async () => {
      await loadDeviceData();
      toast.success('Dispositivo actualizado');
    };

    const goToCredits = () => {
      router.push(`/credits/${deviceId.value}`);
    };

    const startNewOperation = () => {
      router.push(`/device/${deviceId.value}/operation/new`);
    };

    const viewOperation = (operation) => {
      router.push(`/operation/${operation.operationId}`);
    };

    const cancelOperation = async (operation) => {
      try {
        await axios.post(`/api/operations/${operation.operationId}/cancel`);
        toast.success('Operación cancelada');
        await loadDeviceData();
      } catch (err) {
        console.error('Error cancelling operation:', err);
        toast.error('Error al cancelar la operación');
      }
    };

    const getStatusText = (status) => {
      const statusMap = {
        'available': 'Disponible',
        'en_cliente': 'En Uso',
        'maintenance': 'Mantenimiento'
      };
      return statusMap[status] || 'Desconocido';
    };

    const getOperationStatusText = (status) => {
      const statusMap = {
        'pending': 'Pendiente',
        'in_progress': 'En Progreso',
        'completed': 'Completada',
        'failed': 'Fallida',
        'cancelled': 'Cancelada'
      };
      return statusMap[status] || 'Desconocido';
    };

    const formatDate = (date) => {
      if (!date) return 'N/A';
      return new Date(date).toLocaleDateString('es-AR', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    };

    // WebSocket connection for real-time updates
    let socket = null;

    const connectWebSocket = () => {
      if (!deviceId.value) return;

      socket = new WebSocket(`ws://localhost:3000`);
      
      socket.onopen = () => {
        console.log('WebSocket connected');
        socket.send(JSON.stringify({
          type: 'join-device',
          deviceId: deviceId.value
        }));
      };

      socket.onmessage = (event) => {
        const data = JSON.parse(event.data);
        
        if (data.type === 'operation-update') {
          // Update current operation
          if (currentOperation.value && currentOperation.value.operationId === data.operationId) {
            currentOperation.value.progress = data.progress;
            currentOperation.value.status = data.status;
            currentOperation.value.message = data.message;
          }
          
          // Refresh data if operation completed
          if (['completed', 'failed', 'cancelled'].includes(data.status)) {
            loadDeviceData();
          }
        }
      };

      socket.onclose = () => {
        console.log('WebSocket disconnected');
        // Reconnect after 5 seconds
        setTimeout(connectWebSocket, 5000);
      };

      socket.onerror = (error) => {
        console.error('WebSocket error:', error);
      };
    };

    // Lifecycle
    onMounted(async () => {
      await loadDeviceData();
      connectWebSocket();
    });

    onUnmounted(() => {
      if (socket) {
        socket.close();
      }
    });

    return {
      device,
      currentOperation,
      recentOperations,
      recentTransactions,
      isLoading,
      error,
      loadDeviceData,
      refreshDevice,
      goToCredits,
      startNewOperation,
      viewOperation,
      cancelOperation,
      getStatusText,
      getOperationStatusText,
      formatDate
    };
  }
};
</script>

<style scoped>
.device {
  min-height: 100vh;
  background: #f8fafc;
  padding: 2rem;
}

.device-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  padding: 1.5rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.device-info h1 {
  margin: 0 0 0.5rem 0;
  font-size: 2rem;
  color: #1f2937;
}

.device-status {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.device-status.available .status-dot {
  background: #10b981;
}

.device-status.en_cliente .status-dot {
  background: #f59e0b;
}

.device-status.maintenance .status-dot {
  background: #ef4444;
}

.device-actions {
  display: flex;
  gap: 1rem;
}

.btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  text-decoration: none;
}

.btn-primary {
  background: #3b82f6;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #2563eb;
}

.btn-secondary {
  background: #6b7280;
  color: white;
}

.btn-secondary:hover:not(:disabled) {
  background: #4b5563;
}

.btn-danger {
  background: #ef4444;
  color: white;
}

.btn-danger:hover:not(:disabled) {
  background: #dc2626;
}

.btn-small {
  padding: 0.5rem 1rem;
  font-size: 0.9rem;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top: 2px solid white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.spinner.large {
  width: 40px;
  height: 40px;
  border-width: 4px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.device-details {
  margin-bottom: 3rem;
}

.details-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
}

.detail-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.card-header {
  padding: 1.5rem 1.5rem 0 1.5rem;
}

.card-header h3 {
  margin: 0;
  font-size: 1.2rem;
  color: #1f2937;
}

.card-content {
  padding: 1.5rem;
}

.card-footer {
  padding: 0 1.5rem 1.5rem 1.5rem;
}

.credits-display {
  text-align: center;
  margin-bottom: 1rem;
}

.credits-amount {
  font-size: 3rem;
  font-weight: 700;
  color: #3b82f6;
  display: block;
}

.credits-label {
  font-size: 1rem;
  color: #6b7280;
}

.credits-reserved,
.credits-available {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem 0;
  border-bottom: 1px solid #e5e7eb;
}

.credits-reserved:last-child,
.credits-available:last-child {
  border-bottom: none;
}

.reserved-amount,
.available-amount {
  font-weight: 600;
  color: #1f2937;
}

.reserved-label,
.available-label {
  color: #6b7280;
  font-size: 0.9rem;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 0;
  border-bottom: 1px solid #e5e7eb;
}

.info-item:last-child {
  border-bottom: none;
}

.info-label {
  font-weight: 500;
  color: #6b7280;
}

.info-value {
  color: #1f2937;
  font-weight: 600;
}

.operation-info {
  text-align: center;
}

.operation-status {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.operation-progress {
  margin-bottom: 1rem;
}

.progress-bar {
  width: 100%;
  height: 8px;
  background: #e5e7eb;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 0.5rem;
}

.progress {
  height: 100%;
  background: linear-gradient(90deg, #3b82f6, #1d4ed8);
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 0.9rem;
  color: #6b7280;
}

.operation-message {
  margin-bottom: 1rem;
  color: #6b7280;
  font-style: italic;
}

.operation-actions {
  display: flex;
  gap: 0.5rem;
  justify-content: center;
}

.no-operation {
  text-align: center;
  color: #6b7280;
}

.recent-operations,
.recent-transactions {
  margin-bottom: 3rem;
}

.recent-operations h2,
.recent-transactions h2 {
  margin: 0 0 1.5rem 0;
  font-size: 1.5rem;
  color: #1f2937;
}

.operations-list,
.transactions-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.operation-item,
.transaction-item {
  background: white;
  border-radius: 8px;
  padding: 1rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: all 0.2s;
}

.operation-item:hover,
.transaction-item:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transform: translateY(-1px);
}

.operation-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.operation-id {
  font-weight: 600;
  color: #1f2937;
}

.operation-type {
  background: #e5e7eb;
  color: #374151;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.8rem;
  text-transform: uppercase;
}

.operation-status {
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.8rem;
  font-weight: 500;
}

.operation-status.pending {
  background: #fef3c7;
  color: #92400e;
}

.operation-status.in_progress {
  background: #dbeafe;
  color: #1e40af;
}

.operation-status.completed {
  background: #d1fae5;
  color: #065f46;
}

.operation-status.failed {
  background: #fee2e2;
  color: #dc2626;
}

.operation-status.cancelled {
  background: #f3f4f6;
  color: #374151;
}

.operation-details {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.9rem;
  color: #6b7280;
}

.transaction-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.transaction-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.transaction-type {
  font-weight: 500;
  color: #1f2937;
  text-transform: capitalize;
}

.transaction-reason {
  font-size: 0.9rem;
  color: #6b7280;
}

.transaction-amount {
  font-weight: 600;
  font-size: 1.1rem;
}

.transaction-amount.positive {
  color: #10b981;
}

.transaction-amount.negative {
  color: #ef4444;
}

.transaction-date {
  font-size: 0.8rem;
  color: #9ca3af;
}

.loading-state,
.error-state {
  text-align: center;
  padding: 4rem 2rem;
}

.error-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.loading-state p,
.error-state p {
  color: #6b7280;
  margin: 1rem 0;
}

/* Responsive design */
@media (max-width: 768px) {
  .device {
    padding: 1rem;
  }
  
  .device-header {
    flex-direction: column;
    gap: 1rem;
    text-align: center;
  }
  
  .device-actions {
    justify-content: center;
  }
  
  .details-grid {
    grid-template-columns: 1fr;
  }
  
  .operation-header {
    flex-direction: column;
    gap: 0.5rem;
    align-items: flex-start;
  }
  
  .transaction-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
}
</style>
