<template>
  <div class="operations-payments-page">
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
            <span class="badge-icon">💳</span>
            <span class="badge-text">Historial de Pagos</span>
          </div>
          
          <h1 class="hero-title">
            <span class="title-main">Transacciones</span>
            <span class="title-sub">Historial completo de pagos y compras de créditos</span>
          </h1>
          
          <p class="hero-description">
            Revisa todas tus transacciones, estados de pago y compras de créditos 
            realizadas a través de MercadoPago.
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
            <label>Estado</label>
            <select v-model="filters.status" @change="applyFilters">
              <option value="">Todos los estados</option>
              <option value="pending">Pendiente</option>
              <option value="confirmed">Confirmado</option>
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
          
          <div class="filter-group">
            <label>Buscar por ID</label>
            <input 
              type="text" 
              v-model="filters.searchId" 
              placeholder="ID de pago..."
              @input="applyFilters"
            >
          </div>
          
          <div class="filter-actions">
            <button @click="clearFilters" class="btn btn-outline">Limpiar</button>
            <button @click="exportData" class="btn btn-primary">Exportar</button>
          </div>
        </div>
      </div>
    </section>

    <!-- Payments Table -->
    <section class="payments-section">
      <div class="container">
        <div class="section-header">
          <h2>Historial de Pagos</h2>
          <p>{{ filteredPayments.length }} transacciones encontradas</p>
        </div>
        
        <div class="payments-table-container">
          <table class="payments-table">
            <thead>
              <tr>
                <th>ID de Pago</th>
                <th>Dispositivo</th>
                <th>Paquete</th>
                <th>Monto</th>
                <th>Créditos</th>
                <th>Estado</th>
                <th>Fecha</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="payment in paginatedPayments" :key="payment.paymentId" class="payment-row">
                <td class="payment-id">
                  <span class="id-text">{{ payment.paymentId }}</span>
                </td>
                <td class="device-id">{{ payment.deviceId }}</td>
                <td class="package-info">
                  <span class="package-name">{{ getPackageName(payment.packageId) }}</span>
                </td>
                <td class="amount">
                  <span class="currency">{{ payment.currency }}</span>
                  <span class="price">{{ formatPrice(payment.price) }}</span>
                </td>
                <td class="credits">
                  <span class="credits-amount">{{ payment.credits }}</span>
                  <span class="credits-icon">⚡</span>
                </td>
                <td class="status">
                  <span class="status-badge" :class="payment.status">
                    {{ getStatusText(payment.status) }}
                  </span>
                </td>
                <td class="date">
                  <span class="date-text">{{ formatDate(payment.createdAt) }}</span>
                  <span class="time-text">{{ formatTime(payment.createdAt) }}</span>
                </td>
                <td class="actions">
                  <button @click="viewDetails(payment)" class="btn btn-sm btn-outline">
                    Ver detalles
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
            {{ Math.min(currentPage * itemsPerPage, filteredPayments.length) }} 
            de {{ filteredPayments.length }} transacciones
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

    <!-- Payment Details Modal -->
    <div v-if="selectedPayment" class="modal-overlay" @click="closeModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>Detalles del Pago</h3>
          <button @click="closeModal" class="close-btn">×</button>
        </div>
        
        <div class="modal-body">
          <div class="detail-grid">
            <div class="detail-item">
              <label>ID de Pago:</label>
              <span>{{ selectedPayment.paymentId }}</span>
            </div>
            
            <div class="detail-item">
              <label>Dispositivo:</label>
              <span>{{ selectedPayment.deviceId }}</span>
            </div>
            
            <div class="detail-item">
              <label>Paquete:</label>
              <span>{{ getPackageName(selectedPayment.packageId) }}</span>
            </div>
            
            <div class="detail-item">
              <label>Monto:</label>
              <span>{{ selectedPayment.currency }} {{ formatPrice(selectedPayment.price) }}</span>
            </div>
            
            <div class="detail-item">
              <label>Créditos:</label>
              <span>{{ selectedPayment.credits }} ⚡</span>
            </div>
            
            <div class="detail-item">
              <label>Estado:</label>
              <span class="status-badge" :class="selectedPayment.status">
                {{ getStatusText(selectedPayment.status) }}
              </span>
            </div>
            
            <div class="detail-item">
              <label>Fecha de Creación:</label>
              <span>{{ formatDateTime(selectedPayment.createdAt) }}</span>
            </div>
            
            <div v-if="selectedPayment.confirmedAt" class="detail-item">
              <label>Fecha de Confirmación:</label>
              <span>{{ formatDateTime(selectedPayment.confirmedAt) }}</span>
            </div>
            
            <div v-if="selectedPayment.failedAt" class="detail-item">
              <label>Fecha de Fallo:</label>
              <span>{{ formatDateTime(selectedPayment.failedAt) }}</span>
            </div>
            
            <div v-if="selectedPayment.failureReason" class="detail-item">
              <label>Motivo del Fallo:</label>
              <span class="error-text">{{ selectedPayment.failureReason }}</span>
            </div>
          </div>
        </div>
        
        <div class="modal-footer">
          <button @click="closeModal" class="btn btn-secondary">Cerrar</button>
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
  name: 'OperationsPayments',
  setup() {
    const router = useRouter();
    
    // Reactive data
    const payments = ref([]);
    const devices = ref([]);
    const selectedPayment = ref(null);
    const currentPage = ref(1);
    const itemsPerPage = 10;
    
    const filters = ref({
      deviceId: '',
      status: '',
      dateFrom: '',
      dateTo: '',
      searchId: ''
    });

    // Mock data - En producción vendría de la API
    const mockPayments = [
      {
        paymentId: 'pay_12345',
        deviceId: 'ECUBRIDGE-0001',
        packageId: 'pkg_basic',
        price: 15000,
        currency: 'ARS',
        credits: 50,
        status: 'confirmed',
        createdAt: new Date('2024-01-15T10:30:00Z'),
        confirmedAt: new Date('2024-01-15T10:32:00Z')
      },
      {
        paymentId: 'pay_12346',
        deviceId: 'ECUBRIDGE-0001',
        packageId: 'pkg_premium',
        price: 25000,
        currency: 'ARS',
        credits: 100,
        status: 'pending',
        createdAt: new Date('2024-01-14T15:20:00Z')
      },
      {
        paymentId: 'pay_12347',
        deviceId: 'ECUBRIDGE-0002',
        packageId: 'pkg_basic',
        price: 15000,
        currency: 'ARS',
        credits: 50,
        status: 'failed',
        createdAt: new Date('2024-01-13T09:15:00Z'),
        failedAt: new Date('2024-01-13T09:17:00Z'),
        failureReason: 'Tarjeta rechazada'
      }
    ];

    const mockDevices = [
      { deviceId: 'ECUBRIDGE-0001' },
      { deviceId: 'ECUBRIDGE-0002' }
    ];

    // Computed properties
    const filteredPayments = computed(() => {
      let filtered = payments.value;

      if (filters.value.deviceId) {
        filtered = filtered.filter(p => p.deviceId === filters.value.deviceId);
      }

      if (filters.value.status) {
        filtered = filtered.filter(p => p.status === filters.value.status);
      }

      if (filters.value.dateFrom) {
        const fromDate = new Date(filters.value.dateFrom);
        filtered = filtered.filter(p => new Date(p.createdAt) >= fromDate);
      }

      if (filters.value.dateTo) {
        const toDate = new Date(filters.value.dateTo);
        toDate.setHours(23, 59, 59, 999);
        filtered = filtered.filter(p => new Date(p.createdAt) <= toDate);
      }

      if (filters.value.searchId) {
        filtered = filtered.filter(p => 
          p.paymentId.toLowerCase().includes(filters.value.searchId.toLowerCase())
        );
      }

      return filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    });

    const totalPages = computed(() => {
      return Math.ceil(filteredPayments.value.length / itemsPerPage);
    });

    const paginatedPayments = computed(() => {
      const start = (currentPage.value - 1) * itemsPerPage;
      const end = start + itemsPerPage;
      return filteredPayments.value.slice(start, end);
    });

    // Methods
    const applyFilters = () => {
      currentPage.value = 1;
    };

    const clearFilters = () => {
      filters.value = {
        deviceId: '',
        status: '',
        dateFrom: '',
        dateTo: '',
        searchId: ''
      };
      currentPage.value = 1;
    };

    const exportData = () => {
      // Implementar exportación a PDF/Excel
      console.log('Exporting data...');
    };

    const viewDetails = (payment) => {
      selectedPayment.value = payment;
    };

    const closeModal = () => {
      selectedPayment.value = null;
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

    const getPackageName = (packageId) => {
      const packages = {
        'pkg_basic': 'Paquete Básico',
        'pkg_premium': 'Paquete Premium',
        'pkg_pro': 'Paquete Pro'
      };
      return packages[packageId] || packageId;
    };

    const getStatusText = (status) => {
      const statusTexts = {
        'pending': 'Pendiente',
        'confirmed': 'Confirmado',
        'failed': 'Fallido',
        'cancelled': 'Cancelado'
      };
      return statusTexts[status] || status;
    };

    const formatPrice = (price) => {
      return new Intl.NumberFormat('es-AR').format(price);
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
      payments.value = mockPayments;
      devices.value = mockDevices;
    });

    return {
      payments,
      devices,
      selectedPayment,
      currentPage,
      itemsPerPage,
      filters,
      filteredPayments,
      totalPages,
      paginatedPayments,
      applyFilters,
      clearFilters,
      exportData,
      viewDetails,
      closeModal,
      previousPage,
      nextPage,
      getPackageName,
      getStatusText,
      formatPrice,
      formatDate,
      formatTime,
      formatDateTime,
      goToHome
    };
  }
};
</script>

<style scoped>
.operations-payments-page {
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

/* Payments Section */
.payments-section {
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
.payments-table-container {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 1rem;
  padding: 1.5rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
  overflow-x: auto;
}

.payments-table {
  width: 100%;
  border-collapse: collapse;
}

.payments-table th {
  text-align: left;
  padding: 1rem;
  font-weight: 600;
  color: #e2e8f0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  font-size: 0.875rem;
}

.payments-table td {
  padding: 1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  font-size: 0.875rem;
}

.payment-row:hover {
  background: rgba(255, 255, 255, 0.05);
}

.payment-id .id-text {
  font-family: monospace;
  font-size: 0.75rem;
  color: #94a3b8;
}

.device-id {
  font-family: monospace;
  color: #e2e8f0;
}

.package-name {
  color: #cbd5e1;
}

.amount {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.currency {
  font-size: 0.75rem;
  color: #94a3b8;
}

.price {
  font-weight: 600;
  color: white;
}

.credits {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.credits-amount {
  font-weight: 600;
  color: #fbbf24;
}

.credits-icon {
  color: #fbbf24;
}

.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 1rem;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.status-badge.pending {
  background: rgba(251, 191, 36, 0.2);
  color: #fbbf24;
  border: 1px solid rgba(251, 191, 36, 0.3);
}

.status-badge.confirmed {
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
  max-width: 600px;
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

.detail-item label {
  font-weight: 600;
  color: #94a3b8;
  font-size: 0.875rem;
}

.detail-item span {
  color: #e2e8f0;
  font-size: 0.875rem;
}

.error-text {
  color: #ef4444 !important;
}

.modal-footer {
  padding: 1.5rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  justify-content: flex-end;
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
  .payments-section {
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
  
  .payments-table-container {
    padding: 1rem;
  }
  
  .payments-table th,
  .payments-table td {
    padding: 0.75rem 0.5rem;
  }
}

@media (max-width: 480px) {
  .title-main {
    font-size: 2rem;
  }
  
  .hero-description {
    font-size: 0.875rem;
  }
  
  .payments-table {
    font-size: 0.75rem;
  }
  
  .payments-table th,
  .payments-table td {
    padding: 0.5rem 0.25rem;
  }
}
</style>
