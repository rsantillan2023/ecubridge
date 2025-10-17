<template>
  <div class="operations-technical-page">
    <!-- Hero Section -->
    <section class="hero">
      <div class="hero-background">
        <div class="gradient-orb orb-1"></div>
        <div class="gradient-orb orb-2"></div>
        <div class="gradient-orb orb-3"></div>
      </div>
      
      <div class="hero-container">
        <div class="hero-content">
          <div class="hero-badge">
            <span class="badge-icon">⚡</span>
            <span class="badge-text">Operaciones Técnicas</span>
          </div>
          
          <h1 class="hero-title">
            <span class="title-main">Firmware Operations</span>
            <span class="title-sub">Historial de operaciones de flasheo y respaldos</span>
          </h1>
          
          <p class="hero-description">
            Revisa todas las operaciones técnicas realizadas: flasheo de firmware, 
            respaldos automáticos y verificaciones de integridad.
          </p>
        </div>
      </div>
    </section>

    <!-- Filters Section -->
    <section class="filters-section">
      <div class="container">
        <div class="filters-container">
          <div class="filter-group">
            <label>Dispositivo</label>
            <select v-model="filters.deviceId" @change="applyFilters">
              <option value="">Todos los dispositivos</option>
              <option v-for="device in devices" :key="device.deviceId" :value="device.deviceId">
                {{ device.deviceId }}
              </option>
            </select>
          </div>
          
          <div class="filter-group">
            <label>Tipo de Operación</label>
            <select v-model="filters.type" @change="applyFilters">
              <option value="">Todos los tipos</option>
              <option value="flash">Flash</option>
              <option value="backup">Backup</option>
              <option value="verify">Verificación</option>
            </select>
          </div>
          
          <div class="filter-group">
            <label>Estado</label>
            <select v-model="filters.status" @change="applyFilters">
              <option value="">Todos los estados</option>
              <option value="pending">Pendiente</option>
              <option value="in_progress">En Progreso</option>
              <option value="success">Exitoso</option>
              <option value="failed">Fallido</option>
              <option value="cancelled">Cancelado</option>
            </select>
          </div>
          
          <div class="filter-group">
            <label>Fecha desde</label>
            <input type="date" v-model="filters.dateFrom" @change="applyFilters">
          </div>
          
          <div class="filter-group">
            <label>Fecha hasta</label>
            <input type="date" v-model="filters.dateTo" @change="applyFilters">
          </div>
          
          <div class="filter-actions">
            <button @click="clearFilters" class="btn btn-outline">Limpiar</button>
            <button @click="exportLogs" class="btn btn-primary">Exportar Logs</button>
          </div>
        </div>
      </div>
    </section>

    <!-- Operations Table -->
    <section class="operations-section">
      <div class="container">
        <div class="section-header">
          <h2>Operaciones Técnicas</h2>
          <p>{{ filteredOperations.length }} operaciones encontradas</p>
        </div>
        
        <div class="operations-table-container">
          <table class="operations-table">
            <thead>
              <tr>
                <th>Job ID</th>
                <th>Dispositivo</th>
                <th>Tipo</th>
                <th>Estado</th>
                <th>Progreso</th>
                <th>Duración</th>
                <th>Fecha</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="operation in paginatedOperations" :key="operation.jobId" class="operation-row">
                <td class="job-id">
                  <span class="id-text">{{ operation.jobId }}</span>
                </td>
                <td class="device-id">{{ operation.deviceId }}</td>
                <td class="operation-type">
                  <span class="type-badge" :class="operation.type">
                    {{ getTypeText(operation.type) }}
                  </span>
                </td>
                <td class="status">
                  <span class="status-badge" :class="operation.status">
                    {{ getStatusText(operation.status) }}
                  </span>
                </td>
                <td class="progress">
                  <div class="progress-container">
                    <div class="progress-bar">
                      <div 
                        class="progress-fill" 
                        :style="{ width: operation.progress + '%' }"
                        :class="operation.status"
                      ></div>
                    </div>
                    <span class="progress-text">{{ operation.progress }}%</span>
                  </div>
                </td>
                <td class="duration">
                  <span v-if="operation.duration" class="duration-text">
                    {{ formatDuration(operation.duration) }}
                  </span>
                  <span v-else class="duration-text">-</span>
                </td>
                <td class="date">
                  <span class="date-text">{{ formatDate(operation.startedAt) }}</span>
                  <span class="time-text">{{ formatTime(operation.startedAt) }}</span>
                </td>
                <td class="actions">
                  <button @click="viewDetails(operation)" class="btn btn-sm btn-outline">
                    Ver detalles
                  </button>
                  <button 
                    v-if="operation.logsPath" 
                    @click="downloadLogs(operation)" 
                    class="btn btn-sm btn-primary"
                  >
                    Descargar logs
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <!-- Pagination -->
        <div class="pagination-container">
          <div class="pagination-info">
            Mostrando {{ (currentPage - 1) * itemsPerPage + 1 }} - 
            {{ Math.min(currentPage * itemsPerPage, filteredOperations.length) }} 
            de {{ filteredOperations.length }} operaciones
          </div>
          
          <div class="pagination-controls">
            <button 
              @click="previousPage" 
              :disabled="currentPage === 1"
              class="btn btn-outline btn-sm"
            >
              Anterior
            </button>
            
            <span class="page-info">
              Página {{ currentPage }} de {{ totalPages }}
            </span>
            
            <button 
              @click="nextPage" 
              :disabled="currentPage === totalPages"
              class="btn btn-outline btn-sm"
            >
              Siguiente
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- Operation Details Modal -->
    <div v-if="selectedOperation" class="modal-overlay" @click="closeModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>Detalles de la Operación</h3>
          <button @click="closeModal" class="close-btn">×</button>
        </div>
        
        <div class="modal-body">
          <div class="detail-grid">
            <div class="detail-item">
              <label>Job ID:</label>
              <span>{{ selectedOperation.jobId }}</span>
            </div>
            
            <div class="detail-item">
              <label>Dispositivo:</label>
              <span>{{ selectedOperation.deviceId }}</span>
            </div>
            
            <div class="detail-item">
              <label>Tipo:</label>
              <span class="type-badge" :class="selectedOperation.type">
                {{ getTypeText(selectedOperation.type) }}
              </span>
            </div>
            
            <div class="detail-item">
              <label>Estado:</label>
              <span class="status-badge" :class="selectedOperation.status">
                {{ getStatusText(selectedOperation.status) }}
              </span>
            </div>
            
            <div class="detail-item">
              <label>Progreso:</label>
              <span>{{ selectedOperation.progress }}%</span>
            </div>
            
            <div class="detail-item">
              <label>Operador:</label>
              <span>{{ selectedOperation.operatorName || 'Sistema' }}</span>
            </div>
            
            <div class="detail-item">
              <label>Iniciado:</label>
              <span>{{ formatDateTime(selectedOperation.startedAt) }}</span>
            </div>
            
            <div v-if="selectedOperation.finishedAt" class="detail-item">
              <label>Finalizado:</label>
              <span>{{ formatDateTime(selectedOperation.finishedAt) }}</span>
            </div>
            
            <div v-if="selectedOperation.duration" class="detail-item">
              <label>Duración:</label>
              <span>{{ formatDuration(selectedOperation.duration) }}</span>
            </div>
            
            <div v-if="selectedOperation.backupSha" class="detail-item">
              <label>SHA Backup:</label>
              <span class="sha-text">{{ selectedOperation.backupSha }}</span>
            </div>
            
            <div v-if="selectedOperation.flashedSha" class="detail-item">
              <label>SHA Firmware:</label>
              <span class="sha-text">{{ selectedOperation.flashedSha }}</span>
            </div>
            
            <div v-if="selectedOperation.errorMessage" class="detail-item error">
              <label>Error:</label>
              <span class="error-text">{{ selectedOperation.errorMessage }}</span>
            </div>
          </div>
          
          <!-- Metadata Section -->
          <div v-if="selectedOperation.metadata" class="metadata-section">
            <h4>Información del Vehículo</h4>
            <div class="metadata-grid">
              <div v-if="selectedOperation.metadata.vin" class="metadata-item">
                <label>VIN:</label>
                <span>{{ selectedOperation.metadata.vin }}</span>
              </div>
              
              <div v-if="selectedOperation.metadata.model" class="metadata-item">
                <label>Modelo:</label>
                <span>{{ selectedOperation.metadata.model }}</span>
              </div>
              
              <div v-if="selectedOperation.metadata.generation" class="metadata-item">
                <label>Generación:</label>
                <span>{{ selectedOperation.metadata.generation }}</span>
              </div>
              
              <div v-if="selectedOperation.metadata.firmwareVersion" class="metadata-item">
                <label>Versión Firmware:</label>
                <span>{{ selectedOperation.metadata.firmwareVersion }}</span>
              </div>
              
              <div v-if="selectedOperation.metadata.hardwareVersion" class="metadata-item">
                <label>Versión Hardware:</label>
                <span>{{ selectedOperation.metadata.hardwareVersion }}</span>
              </div>
            </div>
          </div>
        </div>
        
        <div class="modal-footer">
          <button @click="closeModal" class="btn btn-secondary">Cerrar</button>
          <button 
            v-if="selectedOperation.logsPath" 
            @click="downloadLogs(selectedOperation)" 
            class="btn btn-primary"
          >
            Descargar Logs
          </button>
        </div>
      </div>
    </div>

    <!-- Back to Home -->
    <section class="back-section">
      <div class="container">
        <button @click="goToHome" class="btn btn-secondary btn-large">
          🏠 Volver al Inicio
        </button>
      </div>
    </section>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';

export default {
  name: 'OperationsTechnical',
  setup() {
    const router = useRouter();
    
    // Reactive data
    const operations = ref([]);
    const devices = ref([]);
    const selectedOperation = ref(null);
    const currentPage = ref(1);
    const itemsPerPage = 10;
    
    const filters = ref({
      deviceId: '',
      type: '',
      status: '',
      dateFrom: '',
      dateTo: ''
    });

    // Mock data - En producción vendría de la API
    const mockOperations = [
      {
        jobId: 'job_67890',
        deviceId: 'ECUBRIDGE-0001',
        type: 'flash',
        status: 'success',
        progress: 100,
        operatorName: 'Usuario',
        startedAt: new Date('2024-01-15T11:00:00Z'),
        finishedAt: new Date('2024-01-15T11:05:30Z'),
        duration: 330,
        backupSha: 'a1b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef123456',
        flashedSha: 'f1e2d3c4b5a6789012345678901234567890abcdef1234567890abcdef123456',
        logsPath: '/logs/job_67890.log',
        metadata: {
          vin: '1HGBH41JXMN109186',
          model: 'Civic 2020',
          generation: 'gen3',
          firmwareVersion: 'v2.1.0',
          hardwareVersion: 'v1.5.2'
        }
      },
      {
        jobId: 'job_67891',
        deviceId: 'ECUBRIDGE-0001',
        type: 'backup',
        status: 'success',
        progress: 100,
        operatorName: 'Sistema',
        startedAt: new Date('2024-01-15T10:45:00Z'),
        finishedAt: new Date('2024-01-15T10:47:15Z'),
        duration: 135,
        backupSha: 'b2c3d4e5f6a789012345678901234567890abcdef1234567890abcdef123456',
        logsPath: '/logs/job_67891.log',
        metadata: {
          vin: '1HGBH41JXMN109186',
          model: 'Civic 2020',
          generation: 'gen3'
        }
      },
      {
        jobId: 'job_67892',
        deviceId: 'ECUBRIDGE-0002',
        type: 'flash',
        status: 'failed',
        progress: 45,
        operatorName: 'Usuario',
        startedAt: new Date('2024-01-14T16:20:00Z'),
        finishedAt: new Date('2024-01-14T16:25:00Z'),
        duration: 300,
        errorMessage: 'Pérdida de conexión durante el flasheo',
        logsPath: '/logs/job_67892.log',
        metadata: {
          vin: '2HGBH41JXMN109187',
          model: 'Accord 2019',
          generation: 'gen2'
        }
      },
      {
        jobId: 'job_67893',
        deviceId: 'ECUBRIDGE-0001',
        type: 'verify',
        status: 'in_progress',
        progress: 75,
        operatorName: 'Sistema',
        startedAt: new Date('2024-01-15T12:00:00Z'),
        duration: 180,
        logsPath: '/logs/job_67893.log'
      }
    ];

    const mockDevices = [
      { deviceId: 'ECUBRIDGE-0001' },
      { deviceId: 'ECUBRIDGE-0002' }
    ];

    // Computed properties
    const filteredOperations = computed(() => {
      let filtered = operations.value;

      if (filters.value.deviceId) {
        filtered = filtered.filter(op => op.deviceId === filters.value.deviceId);
      }

      if (filters.value.type) {
        filtered = filtered.filter(op => op.type === filters.value.type);
      }

      if (filters.value.status) {
        filtered = filtered.filter(op => op.status === filters.value.status);
      }

      if (filters.value.dateFrom) {
        const fromDate = new Date(filters.value.dateFrom);
        filtered = filtered.filter(op => new Date(op.startedAt) >= fromDate);
      }

      if (filters.value.dateTo) {
        const toDate = new Date(filters.value.dateTo);
        toDate.setHours(23, 59, 59, 999);
        filtered = filtered.filter(op => new Date(op.startedAt) <= toDate);
      }

      return filtered.sort((a, b) => new Date(b.startedAt) - new Date(a.startedAt));
    });

    const totalPages = computed(() => {
      return Math.ceil(filteredOperations.value.length / itemsPerPage);
    });

    const paginatedOperations = computed(() => {
      const start = (currentPage.value - 1) * itemsPerPage;
      const end = start + itemsPerPage;
      return filteredOperations.value.slice(start, end);
    });

    // Methods
    const applyFilters = () => {
      currentPage.value = 1;
    };

    const clearFilters = () => {
      filters.value = {
        deviceId: '',
        type: '',
        status: '',
        dateFrom: '',
        dateTo: ''
      };
      currentPage.value = 1;
    };

    const exportLogs = () => {
      console.log('Exporting logs...');
    };

    const viewDetails = (operation) => {
      selectedOperation.value = operation;
    };

    const closeModal = () => {
      selectedOperation.value = null;
    };

    const downloadLogs = (operation) => {
      console.log('Downloading logs for:', operation.jobId);
      // Implementar descarga de logs
    };

    const previousPage = () => {
      if (currentPage.value > 1) {
        currentPage.value--;
      }
    };

    const nextPage = () => {
      if (currentPage.value < totalPages.value) {
        currentPage.value++;
      }
    };

    const getTypeText = (type) => {
      const typeTexts = {
        'flash': 'Flash',
        'backup': 'Backup',
        'verify': 'Verificación'
      };
      return typeTexts[type] || type;
    };

    const getStatusText = (status) => {
      const statusTexts = {
        'pending': 'Pendiente',
        'in_progress': 'En Progreso',
        'success': 'Exitoso',
        'failed': 'Fallido',
        'cancelled': 'Cancelado'
      };
      return statusTexts[status] || status;
    };

    const formatDuration = (seconds) => {
      const minutes = Math.floor(seconds / 60);
      const remainingSeconds = seconds % 60;
      return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    };

    const formatDate = (date) => {
      return new Date(date).toLocaleDateString('es-AR');
    };

    const formatTime = (date) => {
      return new Date(date).toLocaleTimeString('es-AR', { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    };

    const formatDateTime = (date) => {
      return new Date(date).toLocaleString('es-AR');
    };

    const goToHome = () => {
      router.push('/home');
    };

    // Lifecycle
    onMounted(() => {
      operations.value = mockOperations;
      devices.value = mockDevices;
    });

    return {
      operations,
      devices,
      selectedOperation,
      currentPage,
      itemsPerPage,
      filters,
      filteredOperations,
      totalPages,
      paginatedOperations,
      applyFilters,
      clearFilters,
      exportLogs,
      viewDetails,
      closeModal,
      downloadLogs,
      previousPage,
      nextPage,
      getTypeText,
      getStatusText,
      formatDuration,
      formatDate,
      formatTime,
      formatDateTime,
      goToHome
    };
  }
};
</script>

<style scoped>
.operations-technical-page {
  min-height: 100vh;
  background: #0f0f23;
  color: white;
  overflow-x: hidden;
}

/* Hero Section */
.hero {
  position: relative;
  min-height: 60vh;
  display: flex;
  align-items: center;
  padding: 2rem;
  overflow: hidden;
}

.hero-background {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1;
}

.gradient-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(100px);
  opacity: 0.3;
  animation: float 6s ease-in-out infinite;
}

.orb-1 {
  width: 400px;
  height: 400px;
  background: linear-gradient(45deg, #667eea, #764ba2);
  top: -200px;
  left: -200px;
  animation-delay: 0s;
}

.orb-2 {
  width: 300px;
  height: 300px;
  background: linear-gradient(45deg, #f093fb, #f5576c);
  top: 50%;
  right: -150px;
  animation-delay: 2s;
}

.orb-3 {
  width: 250px;
  height: 250px;
  background: linear-gradient(45deg, #4facfe, #00f2fe);
  bottom: -125px;
  left: 50%;
  animation-delay: 4s;
}

@keyframes float {
  0%, 100% { transform: translateY(0px) rotate(0deg); }
  50% { transform: translateY(-20px) rotate(180deg); }
}

.hero-container {
  position: relative;
  z-index: 2;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
  text-align: center;
}

.hero-content {
  max-width: 800px;
  margin: 0 auto;
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  background: rgba(255, 255, 255, 0.1);
  padding: 0.5rem 1rem;
  border-radius: 2rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  margin-bottom: 2rem;
  backdrop-filter: blur(10px);
}

.badge-icon {
  font-size: 1rem;
}

.badge-text {
  font-size: 0.875rem;
  font-weight: 500;
  color: #e2e8f0;
}

.hero-title {
  margin-bottom: 1.5rem;
}

.title-main {
  display: block;
  font-size: 3.5rem;
  font-weight: 800;
  background: linear-gradient(135deg, #ffffff 0%, #e2e8f0 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  line-height: 1.1;
  margin-bottom: 0.5rem;
}

.title-sub {
  display: block;
  font-size: 1.25rem;
  font-weight: 400;
  color: #94a3b8;
  line-height: 1.4;
}

.hero-description {
  font-size: 1rem;
  line-height: 1.7;
  color: #cbd5e1;
  margin-bottom: 2.5rem;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
}

/* Container */
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 2rem;
}

/* Filters Section */
.filters-section {
  padding: 3rem 0;
  background: rgba(255, 255, 255, 0.02);
}

.filters-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  align-items: end;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.filter-group label {
  font-size: 0.875rem;
  font-weight: 500;
  color: #94a3b8;
}

.filter-group input,
.filter-group select {
  padding: 0.75rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 0.5rem;
  background: rgba(255, 255, 255, 0.05);
  color: white;
  font-size: 0.875rem;
}

.filter-group input:focus,
.filter-group select:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 2px rgba(102, 126, 234, 0.2);
}

.filter-actions {
  display: flex;
  gap: 1rem;
  align-items: end;
}

/* Operations Section */
.operations-section {
  padding: 4rem 0;
}

.section-header {
  text-align: center;
  margin-bottom: 3rem;
}

.section-header h2 {
  font-size: 2rem;
  font-weight: 700;
  color: white;
  margin-bottom: 0.5rem;
}

.section-header p {
  color: #94a3b8;
}

/* Table */
.operations-table-container {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 1rem;
  padding: 1.5rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
  overflow-x: auto;
}

.operations-table {
  width: 100%;
  border-collapse: collapse;
}

.operations-table th {
  text-align: left;
  padding: 1rem;
  font-weight: 600;
  color: #e2e8f0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  font-size: 0.875rem;
}

.operations-table td {
  padding: 1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  font-size: 0.875rem;
}

.operation-row:hover {
  background: rgba(255, 255, 255, 0.05);
}

.job-id .id-text {
  font-family: monospace;
  font-size: 0.75rem;
  color: #94a3b8;
}

.device-id {
  font-family: monospace;
  color: #e2e8f0;
}

.type-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 1rem;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.type-badge.flash {
  background: rgba(59, 130, 246, 0.2);
  color: #3b82f6;
  border: 1px solid rgba(59, 130, 246, 0.3);
}

.type-badge.backup {
  background: rgba(16, 185, 129, 0.2);
  color: #10b981;
  border: 1px solid rgba(16, 185, 129, 0.3);
}

.type-badge.verify {
  background: rgba(251, 191, 36, 0.2);
  color: #fbbf24;
  border: 1px solid rgba(251, 191, 36, 0.3);
}

.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 1rem;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.status-badge.pending {
  background: rgba(107, 114, 128, 0.2);
  color: #6b7280;
  border: 1px solid rgba(107, 114, 128, 0.3);
}

.status-badge.in_progress {
  background: rgba(59, 130, 246, 0.2);
  color: #3b82f6;
  border: 1px solid rgba(59, 130, 246, 0.3);
}

.status-badge.success {
  background: rgba(16, 185, 129, 0.2);
  color: #10b981;
  border: 1px solid rgba(16, 185, 129, 0.3);
}

.status-badge.failed {
  background: rgba(239, 68, 68, 0.2);
  color: #ef4444;
  border: 1px solid rgba(239, 68, 68, 0.3);
}

.status-badge.cancelled {
  background: rgba(107, 114, 128, 0.2);
  color: #6b7280;
  border: 1px solid rgba(107, 114, 128, 0.3);
}

.progress-container {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-width: 120px;
}

.progress-bar {
  flex: 1;
  height: 8px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 4px;
  transition: width 0.3s ease;
}

.progress-fill.success {
  background: linear-gradient(90deg, #10b981, #059669);
}

.progress-fill.failed {
  background: linear-gradient(90deg, #ef4444, #dc2626);
}

.progress-fill.in_progress {
  background: linear-gradient(90deg, #3b82f6, #2563eb);
  animation: pulse 2s infinite;
}

.progress-fill.pending {
  background: linear-gradient(90deg, #6b7280, #4b5563);
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}

.progress-text {
  font-size: 0.75rem;
  color: #94a3b8;
  min-width: 35px;
  text-align: right;
}

.duration-text {
  font-family: monospace;
  color: #e2e8f0;
}

.date {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.date-text {
  color: #e2e8f0;
}

.time-text {
  font-size: 0.75rem;
  color: #94a3b8;
}

.actions {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

/* Pagination */
.pagination-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 2rem;
  padding: 1rem 0;
}

.pagination-info {
  color: #94a3b8;
  font-size: 0.875rem;
}

.pagination-controls {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.page-info {
  color: #e2e8f0;
  font-size: 0.875rem;
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 2rem;
}

.modal-content {
  background: #1a1a2e;
  border-radius: 1rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  max-width: 800px;
  width: 100%;
  max-height: 80vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.modal-header h3 {
  font-size: 1.25rem;
  font-weight: 600;
  color: white;
  margin: 0;
}

.close-btn {
  background: none;
  border: none;
  color: #94a3b8;
  font-size: 1.5rem;
  cursor: pointer;
  padding: 0;
  width: 2rem;
  height: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-btn:hover {
  color: white;
}

.modal-body {
  padding: 1.5rem;
}

.detail-grid {
  display: grid;
  gap: 1rem;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.detail-item:last-child {
  border-bottom: none;
}

.detail-item.error {
  border-bottom: 1px solid rgba(239, 68, 68, 0.2);
}

.detail-item label {
  font-weight: 600;
  color: #94a3b8;
  font-size: 0.875rem;
}

.detail-item span {
  color: #e2e8f0;
  font-size: 0.875rem;
}

.sha-text {
  font-family: monospace;
  font-size: 0.75rem;
  color: #94a3b8;
  word-break: break-all;
}

.error-text {
  color: #ef4444 !important;
}

.metadata-section {
  margin-top: 2rem;
  padding-top: 2rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.metadata-section h4 {
  font-size: 1.125rem;
  font-weight: 600;
  color: white;
  margin-bottom: 1rem;
}

.metadata-grid {
  display: grid;
  gap: 0.75rem;
}

.metadata-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem 0;
}

.metadata-item label {
  font-weight: 500;
  color: #94a3b8;
  font-size: 0.875rem;
}

.metadata-item span {
  color: #e2e8f0;
  font-size: 0.875rem;
}

.modal-footer {
  padding: 1.5rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
}

/* Back Section */
.back-section {
  padding: 4rem 0;
  text-align: center;
  background: rgba(255, 255, 255, 0.02);
}

/* Buttons */
.btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.2s;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  text-decoration: none;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
}

.btn-outline {
  background: transparent;
  color: white;
  border: 2px solid rgba(255, 255, 255, 0.3);
}

.btn-outline:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.5);
}

.btn-secondary {
  background: #6b7280;
  color: white;
}

.btn-secondary:hover {
  background: #4b5563;
  transform: translateY(-2px);
}

.btn-sm {
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
}

.btn-large {
  padding: 1rem 2rem;
  font-size: 1.1rem;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Responsive Design */
@media (max-width: 1024px) {
  .hero-container {
    text-align: center;
  }
  
  .title-main {
    font-size: 3rem;
  }
}

@media (max-width: 768px) {
  .hero {
    padding: 1rem;
    min-height: 50vh;
  }
  
  .title-main {
    font-size: 2.5rem;
  }
  
  .title-sub {
    font-size: 1.125rem;
  }
  
  .filters-section,
  .operations-section {
    padding: 2rem 0;
  }
  
  .container {
    padding: 0 1rem;
  }
  
  .filters-container {
    grid-template-columns: 1fr;
  }
  
  .pagination-container {
    flex-direction: column;
    gap: 1rem;
    text-align: center;
  }
  
  .operations-table-container {
    padding: 1rem;
  }
  
  .operations-table th,
  .operations-table td {
    padding: 0.75rem 0.5rem;
  }
  
  .actions {
    flex-direction: column;
  }
}

@media (max-width: 480px) {
  .title-main {
    font-size: 2rem;
  }
  
  .hero-description {
    font-size: 0.875rem;
  }
  
  .operations-table {
    font-size: 0.75rem;
  }
  
  .operations-table th,
  .operations-table td {
    padding: 0.5rem 0.25rem;
  }
  
  .progress-container {
    min-width: 100px;
  }
}
</style>
