<template>
  <div class="buy-credits">
    <!-- Header -->
    <div class="header">
      <h1>Comprar Créditos</h1>
      <p>Selecciona un paquete de créditos para tu dispositivo</p>
    </div>

    <!-- Current Balance -->
    <div class="current-balance">
      <div class="balance-card">
        <div class="balance-info">
          <h3>Saldo Actual</h3>
          <div class="balance-amount">
            <span class="credits">{{ deviceCredits }}</span>
            <span class="label">créditos</span>
          </div>
        </div>
        <div class="balance-status" :class="balanceStatus">
          <span class="status-dot"></span>
          <span class="status-text">{{ balanceStatusText }}</span>
        </div>
      </div>
    </div>

    <!-- Credit Packages -->
    <div class="packages-section">
      <h2>Paquetes Disponibles</h2>
      
      <div v-if="isLoading" class="loading-packages">
        <div class="spinner"></div>
        <p>Cargando paquetes...</p>
      </div>

      <div v-else-if="packages.length === 0" class="no-packages">
        <p>No hay paquetes disponibles en este momento</p>
      </div>

      <div v-else class="packages-grid">
        <div 
          v-for="pkg in packages" 
          :key="pkg.packageId"
          class="package-card"
          :class="{ 'selected': selectedPackage?.packageId === pkg.packageId }"
          @click="selectPackage(pkg)"
        >
          <div class="package-header">
            <h3>{{ pkg.name }}</h3>
            <div class="package-badge" :class="pkg.metadata?.category">
              {{ pkg.metadata?.category || 'básico' }}
            </div>
          </div>
          
          <div class="package-content">
            <div class="package-credits">
              <span class="credits-amount">{{ pkg.credits }}</span>
              <span class="credits-label">créditos</span>
            </div>
            
            <div class="package-price">
              <span class="currency">{{ pkg.currency }}</span>
              <span class="amount">${{ formatPrice(pkg.price) }}</span>
            </div>
            
            <div v-if="pkg.description" class="package-description">
              {{ pkg.description }}
            </div>
            
            <div class="package-features">
              <div class="feature">
                <span class="feature-icon">💰</span>
                <span>Precio por crédito: ${{ formatPrice(pkg.pricePerCredit) }}</span>
              </div>
              <div v-if="pkg.savings > 0" class="feature savings">
                <span class="feature-icon">🎉</span>
                <span>Ahorras: ${{ formatPrice(pkg.savings) }}</span>
              </div>
            </div>
          </div>
          
          <div class="package-footer">
            <button 
              class="select-btn"
              :class="{ 'selected': selectedPackage?.packageId === pkg.packageId }"
            >
              {{ selectedPackage?.packageId === pkg.packageId ? 'Seleccionado' : 'Seleccionar' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Selected Package Summary -->
    <div v-if="selectedPackage" class="selected-summary">
      <h3>Resumen de Compra</h3>
      <div class="summary-card">
        <div class="summary-row">
          <span>Paquete seleccionado:</span>
          <span>{{ selectedPackage.name }}</span>
        </div>
        <div class="summary-row">
          <span>Créditos a recibir:</span>
          <span>{{ selectedPackage.credits }} créditos</span>
        </div>
        <div class="summary-row">
          <span>Precio:</span>
          <span>${{ formatPrice(selectedPackage.price) }} {{ selectedPackage.currency }}</span>
        </div>
        <div class="summary-row total">
          <span>Saldo después:</span>
          <span>{{ deviceCredits + selectedPackage.credits }} créditos</span>
        </div>
      </div>
    </div>

    <!-- Payment Actions -->
    <div class="payment-actions">
      <button 
        v-if="!selectedPackage"
        class="btn btn-disabled"
        disabled
      >
        Selecciona un paquete
      </button>
      
      <button 
        v-else-if="isProcessing"
        class="btn btn-primary processing"
        disabled
      >
        <div class="spinner"></div>
        Procesando...
      </button>
      
      <button 
        v-else
        @click="proceedToPayment"
        class="btn btn-primary"
      >
        Proceder al Pago
      </button>
    </div>

    <!-- Payment Status -->
    <div v-if="paymentStatus" class="payment-status">
      <div class="status-card" :class="paymentStatus.type">
        <div class="status-icon">
          <span v-if="paymentStatus.type === 'success'">✅</span>
          <span v-else-if="paymentStatus.type === 'error'">❌</span>
          <span v-else-if="paymentStatus.type === 'pending'">⏳</span>
        </div>
        <div class="status-content">
          <h4>{{ paymentStatus.title }}</h4>
          <p>{{ paymentStatus.message }}</p>
        </div>
      </div>
    </div>

    <!-- Recent Transactions -->
    <div v-if="recentTransactions.length > 0" class="recent-transactions">
      <h3>Transacciones Recientes</h3>
      <div class="transactions-list">
        <div 
          v-for="tx in recentTransactions" 
          :key="tx.transactionId"
          class="transaction-item"
        >
          <div class="transaction-info">
            <span class="transaction-type">{{ tx.type }}</span>
            <span class="transaction-reason">{{ tx.reason }}</span>
          </div>
          <div class="transaction-amount" :class="tx.creditsDelta > 0 ? 'positive' : 'negative'">
            {{ tx.creditsDelta > 0 ? '+' : '' }}{{ tx.creditsDelta }}
          </div>
          <div class="transaction-date">
            {{ formatDate(tx.createdAt) }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue';
import { useDeviceStore } from '../stores/device';
import { useToast } from 'vue-toastification';
import axios from 'axios';

export default {
  name: 'BuyCredits',
  setup() {
    const deviceStore = useDeviceStore();
    const toast = useToast();

    // Reactive state
    const packages = ref([]);
    const selectedPackage = ref(null);
    const isLoading = ref(false);
    const isProcessing = ref(false);
    const paymentStatus = ref(null);
    const recentTransactions = ref([]);

    // Computed properties
    const deviceCredits = computed(() => deviceStore.credits || 0);
    
    const balanceStatus = computed(() => {
      if (deviceCredits.value === 0) return 'empty';
      if (deviceCredits.value < 5) return 'low';
      return 'good';
    });

    const balanceStatusText = computed(() => {
      switch (balanceStatus.value) {
        case 'empty': return 'Sin créditos';
        case 'low': return 'Créditos bajos';
        case 'good': return 'Saldo suficiente';
        default: return 'Desconocido';
      }
    });

    // Methods
    const loadPackages = async () => {
      try {
        isLoading.value = true;
        const response = await axios.get('/api/credits/packages');
        packages.value = response.data.packages;
      } catch (error) {
        console.error('Error loading packages:', error);
        toast.error('Error al cargar los paquetes');
      } finally {
        isLoading.value = false;
      }
    };

    const loadRecentTransactions = async () => {
      try {
        const response = await axios.get(`/api/credits/device/${deviceStore.deviceId}`);
        recentTransactions.value = response.data.transactions.slice(0, 5);
      } catch (error) {
        console.error('Error loading transactions:', error);
      }
    };

    const selectPackage = (pkg) => {
      selectedPackage.value = pkg;
      paymentStatus.value = null;
    };

    const proceedToPayment = async () => {
      if (!selectedPackage.value) return;

      try {
        isProcessing.value = true;
        paymentStatus.value = {
          type: 'pending',
          title: 'Creando pago...',
          message: 'Preparando el pago con MercadoPago'
        };

        const response = await axios.post('/api/credits/payments/create', {
          deviceId: deviceStore.deviceId,
          packageId: selectedPackage.value.packageId
        });

        // Redirect to MercadoPago checkout
        window.location.href = response.data.checkoutUrl;

      } catch (error) {
        console.error('Payment creation error:', error);
        paymentStatus.value = {
          type: 'error',
          title: 'Error en el pago',
          message: 'No se pudo crear el pago. Intenta nuevamente.'
        };
        toast.error('Error al crear el pago');
      } finally {
        isProcessing.value = false;
      }
    };

    const formatPrice = (price) => {
      return (price / 100).toFixed(2);
    };

    const formatDate = (date) => {
      return new Date(date).toLocaleDateString('es-AR', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    };

    // Lifecycle
    onMounted(async () => {
      await loadPackages();
      await loadRecentTransactions();
    });

    return {
      packages,
      selectedPackage,
      isLoading,
      isProcessing,
      paymentStatus,
      recentTransactions,
      deviceCredits,
      balanceStatus,
      balanceStatusText,
      selectPackage,
      proceedToPayment,
      formatPrice,
      formatDate
    };
  }
};
</script>

<style scoped>
.buy-credits {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

.header {
  text-align: center;
  margin-bottom: 2rem;
}

.header h1 {
  font-size: 2.5rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 0.5rem;
}

.header p {
  font-size: 1.1rem;
  color: #6b7280;
}

.current-balance {
  margin-bottom: 3rem;
}

.balance-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 2rem;
  border-radius: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3);
}

.balance-info h3 {
  margin: 0 0 0.5rem 0;
  font-size: 1.2rem;
  opacity: 0.9;
}

.balance-amount {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
}

.balance-amount .credits {
  font-size: 3rem;
  font-weight: 700;
  line-height: 1;
}

.balance-amount .label {
  font-size: 1.2rem;
  opacity: 0.8;
}

.balance-status {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 20px;
  font-size: 0.9rem;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #10b981;
}

.balance-status.empty .status-dot {
  background: #ef4444;
}

.balance-status.low .status-dot {
  background: #f59e0b;
}

.packages-section {
  margin-bottom: 3rem;
}

.packages-section h2 {
  font-size: 1.8rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 1.5rem;
}

.loading-packages {
  text-align: center;
  padding: 3rem;
  color: #6b7280;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #e5e7eb;
  border-top: 4px solid #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.no-packages {
  text-align: center;
  padding: 3rem;
  color: #6b7280;
}

.packages-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
}

.package-card {
  background: white;
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  padding: 1.5rem;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
}

.package-card:hover {
  border-color: #667eea;
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
}

.package-card.selected {
  border-color: #667eea;
  background: #f8faff;
  box-shadow: 0 8px 25px rgba(102, 126, 234, 0.2);
}

.package-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.package-header h3 {
  margin: 0;
  font-size: 1.3rem;
  font-weight: 600;
  color: #1f2937;
}

.package-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 500;
  text-transform: uppercase;
}

.package-badge.basic {
  background: #e5e7eb;
  color: #374151;
}

.package-badge.standard {
  background: #dbeafe;
  color: #1e40af;
}

.package-badge.premium {
  background: #fef3c7;
  color: #92400e;
}

.package-badge.professional {
  background: #d1fae5;
  color: #065f46;
}

.package-badge.enterprise {
  background: #fce7f3;
  color: #be185d;
}

.package-content {
  margin-bottom: 1.5rem;
}

.package-credits {
  text-align: center;
  margin-bottom: 1rem;
}

.credits-amount {
  font-size: 2.5rem;
  font-weight: 700;
  color: #667eea;
  display: block;
}

.credits-label {
  font-size: 1rem;
  color: #6b7280;
}

.package-price {
  text-align: center;
  margin-bottom: 1rem;
}

.currency {
  font-size: 1rem;
  color: #6b7280;
  margin-right: 0.25rem;
}

.amount {
  font-size: 2rem;
  font-weight: 700;
  color: #1f2937;
}

.package-description {
  color: #6b7280;
  font-size: 0.9rem;
  margin-bottom: 1rem;
  text-align: center;
}

.package-features {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.feature {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  color: #6b7280;
}

.feature.savings {
  color: #10b981;
  font-weight: 500;
}

.feature-icon {
  font-size: 1rem;
}

.package-footer {
  text-align: center;
}

.select-btn {
  width: 100%;
  padding: 0.75rem 1.5rem;
  border: 2px solid #e5e7eb;
  background: white;
  color: #374151;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.select-btn:hover {
  border-color: #667eea;
  color: #667eea;
}

.select-btn.selected {
  background: #667eea;
  border-color: #667eea;
  color: white;
}

.selected-summary {
  margin-bottom: 2rem;
}

.selected-summary h3 {
  font-size: 1.5rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 1rem;
}

.summary-card {
  background: #f8faff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 1.5rem;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem 0;
  border-bottom: 1px solid #e5e7eb;
}

.summary-row:last-child {
  border-bottom: none;
}

.summary-row.total {
  font-weight: 600;
  color: #1f2937;
  font-size: 1.1rem;
}

.payment-actions {
  text-align: center;
  margin-bottom: 2rem;
}

.btn {
  padding: 1rem 2rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  font-size: 1.1rem;
  cursor: pointer;
  transition: all 0.2s;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  min-width: 200px;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4);
}

.btn-disabled {
  background: #e5e7eb;
  color: #9ca3af;
  cursor: not-allowed;
}

.btn.processing {
  cursor: not-allowed;
  opacity: 0.8;
}

.payment-status {
  margin-bottom: 2rem;
}

.status-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  border-radius: 8px;
  border: 1px solid;
}

.status-card.success {
  background: #f0fdf4;
  border-color: #10b981;
  color: #065f46;
}

.status-card.error {
  background: #fef2f2;
  border-color: #ef4444;
  color: #dc2626;
}

.status-card.pending {
  background: #fffbeb;
  border-color: #f59e0b;
  color: #92400e;
}

.status-icon {
  font-size: 1.5rem;
}

.status-content h4 {
  margin: 0 0 0.25rem 0;
  font-size: 1.1rem;
  font-weight: 600;
}

.status-content p {
  margin: 0;
  font-size: 0.9rem;
  opacity: 0.8;
}

.recent-transactions {
  margin-top: 3rem;
}

.recent-transactions h3 {
  font-size: 1.5rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 1rem;
}

.transactions-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.transaction-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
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

/* Responsive design */
@media (max-width: 768px) {
  .buy-credits {
    padding: 1rem;
  }
  
  .packages-grid {
    grid-template-columns: 1fr;
  }
  
  .balance-card {
    flex-direction: column;
    gap: 1rem;
    text-align: center;
  }
  
  .transaction-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
}
</style>
