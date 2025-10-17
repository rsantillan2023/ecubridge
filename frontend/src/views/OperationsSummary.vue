<template>
  <div class="operations-summary-page">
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
            <span class="badge-icon">📊</span>
            <span class="badge-text">Resumen de Actividad</span>
          </div>
          
          <h1 class="hero-title">
            <span class="title-main">Dashboard de Operaciones</span>
            <span class="title-sub">Métricas y estadísticas de tu actividad</span>
          </h1>
          
          <p class="hero-description">
            Visualiza el resumen completo de tus operaciones, pagos y actividad 
            con gráficos interactivos y métricas clave.
          </p>
        </div>
      </div>
    </section>

    <!-- Metrics Overview -->
    <section class="metrics-section">
      <div class="container">
        <div class="metrics-grid">
          <div class="metric-card">
            <div class="metric-icon">💳</div>
            <div class="metric-content">
              <h3>Total Pagos</h3>
              <div class="metric-value">{{ summaryData.totalPayments }}</div>
              <div class="metric-change positive">
                +{{ summaryData.paymentsThisMonth }} este mes
              </div>
            </div>
          </div>
          
          <div class="metric-card">
            <div class="metric-icon">⚡</div>
            <div class="metric-content">
              <h3>Operaciones Exitosas</h3>
              <div class="metric-value">{{ summaryData.successfulOperations }}</div>
              <div class="metric-change positive">
                {{ summaryData.successRate }}% tasa de éxito
              </div>
            </div>
          </div>
          
          <div class="metric-card">
            <div class="metric-icon">💰</div>
            <div class="metric-content">
              <h3>Créditos Gastados</h3>
              <div class="metric-value">{{ summaryData.totalCreditsSpent }}</div>
              <div class="metric-change">
                {{ summaryData.creditsThisMonth }} este mes
              </div>
            </div>
          </div>
          
          <div class="metric-card">
            <div class="metric-icon">⏱️</div>
            <div class="metric-content">
              <h3>Tiempo Promedio</h3>
              <div class="metric-value">{{ summaryData.averageDuration }}</div>
              <div class="metric-change">
                Por operación
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Charts Section -->
    <section class="charts-section">
      <div class="container">
        <div class="charts-grid">
          <!-- Credits Usage Chart -->
          <div class="chart-card">
            <div class="chart-header">
              <h3>Uso de Créditos</h3>
              <div class="chart-period">
                <select v-model="selectedPeriod" @change="updateCharts">
                  <option value="7">Últimos 7 días</option>
                  <option value="30">Últimos 30 días</option>
                  <option value="90">Últimos 90 días</option>
                </select>
              </div>
            </div>
            <div class="chart-container">
              <canvas ref="creditsChart" width="400" height="200"></canvas>
            </div>
          </div>
          
          <!-- Operations by Type Chart -->
          <div class="chart-card">
            <div class="chart-header">
              <h3>Operaciones por Tipo</h3>
            </div>
            <div class="chart-container">
              <canvas ref="operationsChart" width="400" height="200"></canvas>
            </div>
          </div>
          
          <!-- Success Rate Chart -->
          <div class="chart-card">
            <div class="chart-header">
              <h3>Tasa de Éxito</h3>
            </div>
            <div class="chart-container">
              <canvas ref="successChart" width="400" height="200"></canvas>
            </div>
          </div>
          
          <!-- Payment Status Chart -->
          <div class="chart-card">
            <div class="chart-header">
              <h3>Estado de Pagos</h3>
            </div>
            <div class="chart-container">
              <canvas ref="paymentsChart" width="400" height="200"></canvas>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Recent Activity -->
    <section class="activity-section">
      <div class="container">
        <div class="section-header">
          <h2>Actividad Reciente</h2>
          <p>Últimas operaciones y transacciones</p>
        </div>
        
        <div class="activity-tabs">
          <button 
            v-for="tab in activityTabs" 
            :key="tab.id"
            @click="activeTab = tab.id"
            :class="['tab-button', { active: activeTab === tab.id }]"
          >
            {{ tab.label }}
          </button>
        </div>
        
        <div class="activity-content">
          <!-- Recent Payments -->
          <div v-if="activeTab === 'payments'" class="activity-list">
            <div 
              v-for="payment in recentPayments" 
              :key="payment.paymentId"
              class="activity-item"
            >
              <div class="activity-icon payment">
                💳
              </div>
              <div class="activity-details">
                <div class="activity-title">Pago {{ payment.status === 'confirmed' ? 'confirmado' : 'pendiente' }}</div>
                <div class="activity-description">
                  {{ payment.credits }} créditos - {{ payment.currency }} {{ formatPrice(payment.price) }}
                </div>
                <div class="activity-meta">
                  {{ payment.deviceId }} • {{ formatDateTime(payment.createdAt) }}
                </div>
              </div>
              <div class="activity-status">
                <span class="status-badge" :class="payment.status">
                  {{ getStatusText(payment.status) }}
                </span>
              </div>
            </div>
          </div>
          
          <!-- Recent Operations -->
          <div v-if="activeTab === 'operations'" class="activity-list">
            <div 
              v-for="operation in recentOperations" 
              :key="operation.jobId"
              class="activity-item"
            >
              <div class="activity-icon" :class="operation.type">
                {{ getOperationIcon(operation.type) }}
              </div>
              <div class="activity-details">
                <div class="activity-title">{{ getTypeText(operation.type) }} {{ operation.status === 'success' ? 'exitoso' : 'fallido' }}</div>
                <div class="activity-description">
                  {{ operation.deviceId }} • Duración: {{ formatDuration(operation.duration) }}
                </div>
                <div class="activity-meta">
                  {{ formatDateTime(operation.startedAt) }}
                </div>
              </div>
              <div class="activity-status">
                <span class="status-badge" :class="operation.status">
                  {{ getStatusText(operation.status) }}
                </span>
              </div>
            </div>
          </div>
          
          <!-- All Activity -->
          <div v-if="activeTab === 'all'" class="activity-list">
            <div 
              v-for="item in allActivity" 
              :key="item.id"
              class="activity-item"
            >
              <div class="activity-icon" :class="item.type">
                {{ getActivityIcon(item.type) }}
              </div>
              <div class="activity-details">
                <div class="activity-title">{{ item.title }}</div>
                <div class="activity-description">{{ item.description }}</div>
                <div class="activity-meta">{{ item.meta }}</div>
              </div>
              <div class="activity-status">
                <span class="status-badge" :class="item.status">
                  {{ item.statusText }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Export Section -->
    <section class="export-section">
      <div class="container">
        <div class="export-content">
          <h2>Exportar Datos</h2>
          <p>Descarga reportes detallados de tu actividad</p>
          
          <div class="export-options">
            <button @click="exportReport('payments')" class="btn btn-outline">
              📊 Reporte de Pagos
            </button>
            <button @click="exportReport('operations')" class="btn btn-outline">
              ⚡ Reporte de Operaciones
            </button>
            <button @click="exportReport('summary')" class="btn btn-primary">
              📈 Reporte Completo
            </button>
          </div>
        </div>
      </div>
    </section>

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
import { ref, computed, onMounted, nextTick } from 'vue';
import { useRouter } from 'vue-router';

export default {
  name: 'OperationsSummary',
  setup() {
    const router = useRouter();
    
    // Chart refs
    const creditsChart = ref(null);
    const operationsChart = ref(null);
    const successChart = ref(null);
    const paymentsChart = ref(null);
    
    // Reactive data
    const selectedPeriod = ref('30');
    const activeTab = ref('all');
    
    const activityTabs = [
      { id: 'all', label: 'Todo' },
      { id: 'payments', label: 'Pagos' },
      { id: 'operations', label: 'Operaciones' }
    ];

    // Mock data
    const summaryData = ref({
      totalPayments: 24,
      paymentsThisMonth: 8,
      successfulOperations: 18,
      successRate: 94.7,
      totalCreditsSpent: 1250,
      creditsThisMonth: 400,
      averageDuration: '4:32'
    });

    const recentPayments = ref([
      {
        paymentId: 'pay_12345',
        deviceId: 'ECUBRIDGE-0001',
        credits: 50,
        price: 15000,
        currency: 'ARS',
        status: 'confirmed',
        createdAt: new Date('2024-01-15T10:30:00Z')
      },
      {
        paymentId: 'pay_12346',
        deviceId: 'ECUBRIDGE-0001',
        credits: 100,
        price: 25000,
        currency: 'ARS',
        status: 'pending',
        createdAt: new Date('2024-01-14T15:20:00Z')
      }
    ]);

    const recentOperations = ref([
      {
        jobId: 'job_67890',
        deviceId: 'ECUBRIDGE-0001',
        type: 'flash',
        status: 'success',
        duration: 330,
        startedAt: new Date('2024-01-15T11:00:00Z')
      },
      {
        jobId: 'job_67891',
        deviceId: 'ECUBRIDGE-0001',
        type: 'backup',
        status: 'success',
        duration: 135,
        startedAt: new Date('2024-01-15T10:45:00Z')
      }
    ]);

    const allActivity = computed(() => {
      const activities = [];
      
      // Add payments
      recentPayments.value.forEach(payment => {
        activities.push({
          id: `payment_${payment.paymentId}`,
          type: 'payment',
          title: `Pago ${payment.status === 'confirmed' ? 'confirmado' : 'pendiente'}`,
          description: `${payment.credits} créditos - ${payment.currency} ${formatPrice(payment.price)}`,
          meta: `${payment.deviceId} • ${formatDateTime(payment.createdAt)}`,
          status: payment.status,
          statusText: getStatusText(payment.status)
        });
      });
      
      // Add operations
      recentOperations.value.forEach(operation => {
        activities.push({
          id: `operation_${operation.jobId}`,
          type: operation.type,
          title: `${getTypeText(operation.type)} ${operation.status === 'success' ? 'exitoso' : 'fallido'}`,
          description: `${operation.deviceId} • Duración: ${formatDuration(operation.duration)}`,
          meta: formatDateTime(operation.startedAt),
          status: operation.status,
          statusText: getStatusText(operation.status)
        });
      });
      
      // Sort by date (most recent first)
      return activities.sort((a, b) => {
        const dateA = new Date(a.meta.split('•')[1]?.trim() || 0);
        const dateB = new Date(b.meta.split('•')[1]?.trim() || 0);
        return dateB - dateA;
      });
    });

    // Methods
    const updateCharts = () => {
      // In a real app, this would fetch new data based on selectedPeriod
      console.log('Updating charts for period:', selectedPeriod.value);
    };

    const exportReport = (type) => {
      console.log('Exporting report:', type);
      // Implement export functionality
    };

    const formatPrice = (price) => {
      return new Intl.NumberFormat('es-AR').format(price);
    };

    const formatDateTime = (date) => {
      return new Date(date).toLocaleString('es-AR');
    };

    const formatDuration = (seconds) => {
      const minutes = Math.floor(seconds / 60);
      const remainingSeconds = seconds % 60;
      return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    };

    const getStatusText = (status) => {
      const statusTexts = {
        'pending': 'Pendiente',
        'confirmed': 'Confirmado',
        'failed': 'Fallido',
        'cancelled': 'Cancelado',
        'success': 'Exitoso',
        'in_progress': 'En Progreso'
      };
      return statusTexts[status] || status;
    };

    const getTypeText = (type) => {
      const typeTexts = {
        'flash': 'Flash',
        'backup': 'Backup',
        'verify': 'Verificación'
      };
      return typeTexts[type] || type;
    };

    const getOperationIcon = (type) => {
      const icons = {
        'flash': '⚡',
        'backup': '💾',
        'verify': '✅'
      };
      return icons[type] || '⚙️';
    };

    const getActivityIcon = (type) => {
      const icons = {
        'payment': '💳',
        'flash': '⚡',
        'backup': '💾',
        'verify': '✅'
      };
      return icons[type] || '📋';
    };

    const goToHome = () => {
      router.push('/home');
    };

    // Chart initialization (simplified - in real app would use Chart.js)
    const initCharts = () => {
      // This is a placeholder - in a real app you would initialize Chart.js here
      console.log('Initializing charts...');
    };

    // Lifecycle
    onMounted(() => {
      nextTick(() => {
        initCharts();
      });
    });

    return {
      creditsChart,
      operationsChart,
      successChart,
      paymentsChart,
      selectedPeriod,
      activeTab,
      activityTabs,
      summaryData,
      recentPayments,
      recentOperations,
      allActivity,
      updateCharts,
      exportReport,
      formatPrice,
      formatDateTime,
      formatDuration,
      getStatusText,
      getTypeText,
      getOperationIcon,
      getActivityIcon,
      goToHome
    };
  }
};
</script>

<style scoped>
.operations-summary-page {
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

/* Metrics Section */
.metrics-section {
  padding: 4rem 0;
  background: rgba(255, 255, 255, 0.02);
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
}

.metric-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 1rem;
  padding: 2rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
  display: flex;
  align-items: center;
  gap: 1.5rem;
  transition: all 0.3s ease;
}

.metric-card:hover {
  transform: translateY(-4px);
  background: rgba(255, 255, 255, 0.08);
}

.metric-icon {
  font-size: 3rem;
  flex-shrink: 0;
}

.metric-content h3 {
  font-size: 1rem;
  font-weight: 600;
  color: #94a3b8;
  margin-bottom: 0.5rem;
}

.metric-value {
  font-size: 2rem;
  font-weight: 700;
  color: white;
  margin-bottom: 0.25rem;
}

.metric-change {
  font-size: 0.875rem;
  color: #cbd5e1;
}

.metric-change.positive {
  color: #10b981;
}

/* Charts Section */
.charts-section {
  padding: 4rem 0;
}

.charts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 2rem;
}

.chart-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 1rem;
  padding: 2rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.chart-header h3 {
  font-size: 1.25rem;
  font-weight: 600;
  color: white;
  margin: 0;
}

.chart-period select {
  padding: 0.5rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 0.5rem;
  background: rgba(255, 255, 255, 0.05);
  color: white;
  font-size: 0.875rem;
}

.chart-container {
  height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.02);
  border-radius: 0.5rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.chart-container canvas {
  max-width: 100%;
  max-height: 100%;
}

/* Activity Section */
.activity-section {
  padding: 4rem 0;
  background: rgba(255, 255, 255, 0.02);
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

.activity-tabs {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 2rem;
  justify-content: center;
}

.tab-button {
  padding: 0.75rem 1.5rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 0.5rem;
  background: rgba(255, 255, 255, 0.05);
  color: #94a3b8;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.tab-button:hover {
  background: rgba(255, 255, 255, 0.1);
  color: white;
}

.tab-button.active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-color: transparent;
}

.activity-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.activity-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.5rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 1rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
  transition: all 0.3s ease;
}

.activity-item:hover {
  background: rgba(255, 255, 255, 0.08);
  transform: translateY(-2px);
}

.activity-icon {
  font-size: 2rem;
  flex-shrink: 0;
  width: 3rem;
  height: 3rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
}

.activity-icon.payment {
  background: rgba(59, 130, 246, 0.2);
}

.activity-icon.flash {
  background: rgba(16, 185, 129, 0.2);
}

.activity-icon.backup {
  background: rgba(251, 191, 36, 0.2);
}

.activity-icon.verify {
  background: rgba(139, 92, 246, 0.2);
}

.activity-details {
  flex: 1;
}

.activity-title {
  font-size: 1rem;
  font-weight: 600;
  color: white;
  margin-bottom: 0.25rem;
}

.activity-description {
  font-size: 0.875rem;
  color: #cbd5e1;
  margin-bottom: 0.25rem;
}

.activity-meta {
  font-size: 0.75rem;
  color: #94a3b8;
}

.activity-status {
  flex-shrink: 0;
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

.status-badge.confirmed,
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

.status-badge.in_progress {
  background: rgba(59, 130, 246, 0.2);
  color: #3b82f6;
  border: 1px solid rgba(59, 130, 246, 0.3);
}

/* Export Section */
.export-section {
  padding: 4rem 0;
}

.export-content {
  text-align: center;
  max-width: 600px;
  margin: 0 auto;
}

.export-content h2 {
  font-size: 2rem;
  font-weight: 700;
  color: white;
  margin-bottom: 1rem;
}

.export-content p {
  color: #94a3b8;
  margin-bottom: 2rem;
}

.export-options {
  display: flex;
  gap: 1rem;
  justify-content: center;
  flex-wrap: wrap;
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

.btn-large {
  padding: 1rem 2rem;
  font-size: 1.1rem;
}

/* Responsive Design */
@media (max-width: 1024px) {
  .hero-container {
    text-align: center;
  }
  
  .title-main {
    font-size: 3rem;
  }
  
  .charts-grid {
    grid-template-columns: 1fr;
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
  
  .metrics-section,
  .charts-section,
  .activity-section,
  .export-section {
    padding: 2rem 0;
  }
  
  .container {
    padding: 0 1rem;
  }
  
  .metrics-grid {
    grid-template-columns: 1fr;
  }
  
  .metric-card {
    flex-direction: column;
    text-align: center;
  }
  
  .activity-tabs {
    flex-direction: column;
    align-items: center;
  }
  
  .export-options {
    flex-direction: column;
    align-items: center;
  }
}

@media (max-width: 480px) {
  .title-main {
    font-size: 2rem;
  }
  
  .hero-description {
    font-size: 0.875rem;
  }
  
  .metric-card {
    padding: 1.5rem;
  }
  
  .chart-card {
    padding: 1.5rem;
  }
  
  .activity-item {
    padding: 1rem;
    flex-direction: column;
    text-align: center;
  }
}
</style>
