<template>
  <div class="credits-page">
    <!-- Page Header -->
    <div class="page-header">
      <h1>Comprar Créditos</h1>
      <p v-if="deviceName" class="device-name">{{ deviceName }}</p>
    </div>

    <!-- Current Balance -->
    <div class="credits-section-new">
      <div class="credits-display">
        <div class="credits-info-new">
          <div class="credits-amount-new">{{ currentCredits }}</div>
          <div class="credits-label-new">créditos disponibles</div>
        </div>
      </div>
    </div>

    <!-- Credit Packages -->
    <div class="packages-section">
      <div v-if="creditPackages.length === 0" class="empty-state">
        <div class="empty-icon">💰</div>
        <h3>No hay paquetes disponibles</h3>
        <p>Contacta al administrador para más información</p>
      </div>

      <div v-else class="packages-carousel">
        <div 
          class="packages-wrapper"
          :style="{ transform: `translateX(-${currentPackage * 100}%)` }"
          @touchstart="handleTouchStart"
          @touchmove="handleTouchMove"
          @touchend="handleTouchEnd"
        >
          <div 
            v-for="(pkg, index) in creditPackages" 
          :key="pkg._id"
          class="package-card"
          >
            <!-- Cabecera compacta -->
            <div class="package-header-new">
              <div class="package-title-section">
                <h3 class="package-title">{{ pkg.name }}</h3>
                <div class="package-indicator-small">
                  {{ index + 1 }}/{{ creditPackages.length }}
          </div>
              </div>
              <div class="package-price-section">
                <div class="price-amount">{{ pkg.credits }}</div>
                <div class="price-label">créditos</div>
            </div>
          </div>

            <div class="package-body">
              <div class="package-price-display">
            <span class="currency">$</span>
            <span class="amount">{{ pkg.price }}</span>
            <span class="currency">{{ pkg.currency }}</span>
          </div>

              <!-- Botones compactos -->
          <div class="package-actions">
            <button 
              @click="buyPackage(pkg)"
                  class="select-package-btn"
                >
                  Comprar
                </button>
                
                <button 
                  @click="showPackageDetails(pkg)"
                  class="details-btn"
                >
                  Ver detalles
            </button>
          </div>
        </div>
      </div>
    </div>

        <!-- Navigation dots -->
        <div v-if="creditPackages.length > 1" class="carousel-dots">
          <span 
            v-for="(pkg, index) in creditPackages" 
            :key="index"
            class="dot"
            :class="{ active: currentPackage === index }"
            @click="currentPackage = index"
          ></span>
      </div>
      </div>
      </div>


    <!-- Modal de detalles del paquete -->
    <div v-if="showDetailsModal" class="modal-overlay" @click="closeDetailsModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>{{ selectedPackage?.name }}</h3>
          <button @click="closeDetailsModal" class="close-btn">&times;</button>
            </div>
            
        <div class="modal-body" v-if="selectedPackage">
          <!-- Información del paquete -->
          <div class="modal-section">
            <h4>Información del Paquete</h4>
            <div class="info-grid">
              <div class="info-item">
                <span class="info-label">Créditos:</span>
                <span class="info-value">{{ selectedPackage.credits }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Precio:</span>
                <span class="info-value">${{ selectedPackage.price }} {{ selectedPackage.currency }}</span>
              </div>
            </div>
          </div>

          <!-- Características -->
          <div class="modal-section">
            <h4>Características</h4>
            <div class="features-list">
              <div class="feature-item">
                <span class="feature-icon">✅</span>
                <span class="feature-text">Créditos instantáneos</span>
          </div>
              <div class="feature-item">
                <span class="feature-icon">✅</span>
                <span class="feature-text">Sin expiración</span>
              </div>
              <div class="feature-item">
                <span class="feature-icon">✅</span>
                <span class="feature-text">Soporte 24/7</span>
              </div>
            </div>
          </div>
        </div>

        <div class="modal-footer">
          <button @click="closeDetailsModal" class="cancel-btn">Cerrar</button>
          <button 
            @click="buyPackage(selectedPackage)"
            class="select-package-btn"
          >
            Comprar
          </button>
        </div>
      </div>
    </div>

    <!-- Payment Modal -->
    <div v-if="showPaymentModal" class="modal-overlay" @click="closePaymentModal">
      <div class="modal-content payment-modal" @click.stop>
        <div class="modal-header">
          <h3>Confirmar Compra</h3>
          <button @click="closePaymentModal" class="close-btn">×</button>
        </div>
        
        <div v-if="selectedPackage" class="modal-body">
          <!-- Resumen del paquete -->
          <div class="payment-summary">
            <div class="package-info">
              <h4>{{ selectedPackage.name }}</h4>
              <p>{{ selectedPackage.credits }} créditos</p>
            </div>
            
            <div class="price-info">
              <div class="price-row">
                <span class="label">Precio:</span>
                <span class="value">${{ selectedPackage.price }} {{ selectedPackage.currency }}</span>
              </div>
              <div class="price-row total">
                <span class="label">Total:</span>
                <span class="value">${{ selectedPackage.price }} {{ selectedPackage.currency }}</span>
              </div>
            </div>
          </div>

          <!-- Información de MercadoPago -->
          <div class="mercadopago-info">
            <div class="mp-header">
              <div class="mp-logo">
                <span class="mp-icon">💳</span>
                <span class="mp-text">MercadoPago</span>
            </div>
              <div class="mp-badge">Seguro</div>
            </div>
            
            <div class="mp-features">
              <div class="mp-feature">
                <span class="feature-icon">🔒</span>
                <span class="feature-text">Pago 100% seguro</span>
              </div>
              <div class="mp-feature">
                <span class="feature-icon">⚡</span>
                <span class="feature-text">Créditos instantáneos</span>
              </div>
              <div class="mp-feature">
                <span class="feature-icon">📱</span>
                <span class="feature-text">Múltiples métodos de pago</span>
              </div>
            </div>
          </div>

          <!-- Pasos del proceso -->
          <div class="payment-steps">
            <h4>Proceso de Pago</h4>
            <div class="steps-container">
              <div class="step" :class="{ active: currentStep >= 1, completed: currentStep > 1 }">
                <div class="step-number">1</div>
                <div class="step-content">
                  <div class="step-title">Confirmar Compra</div>
                  <div class="step-description">Revisar detalles del paquete</div>
                </div>
              </div>
              
              <div class="step" :class="{ active: currentStep >= 2, completed: currentStep > 2 }">
                <div class="step-number">2</div>
                <div class="step-content">
                  <div class="step-title">Redirigir a MercadoPago</div>
                  <div class="step-description">Completar pago de forma segura</div>
                </div>
              </div>
              
              <div class="step" :class="{ active: currentStep >= 3 }">
                <div class="step-number">3</div>
                <div class="step-content">
                  <div class="step-title">Créditos Acreditados</div>
                  <div class="step-description">Recibir créditos instantáneamente</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Información adicional -->
          <div class="payment-disclaimer">
            <div class="disclaimer-icon">ℹ️</div>
            <div class="disclaimer-text">
              Al continuar, serás redirigido a MercadoPago para completar el pago de forma segura. 
              Los créditos se acreditarán automáticamente una vez confirmado el pago.
            </div>
          </div>
        </div>

        <div class="modal-footer">
          <button @click="closePaymentModal" class="btn btn-outline">
            Cancelar
          </button>
          <button 
            @click="processPayment" 
            class="btn btn-primary mercadopago-btn"
            :disabled="isProcessing"
          >
            <span v-if="isProcessing" class="spinner"></span>
            <span v-else class="mp-btn-content">
              <span class="mp-btn-icon">💳</span>
              <span class="mp-btn-text">Pagar con MercadoPago</span>
            </span>
            {{ isProcessing ? 'Procesando...' : '' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { useCreditsStore } from '../stores/credits';
import { useDeviceStore } from '../stores/device';

export default {
  name: 'Credits',
  setup() {
    const route = useRoute();
    const creditsStore = useCreditsStore();
    const deviceStore = useDeviceStore();

    // Reactive data
    const isProcessing = ref(false);
    const showPaymentModal = ref(false);
    const showDetailsModal = ref(false);
    const selectedPackage = ref(null);
    const selectedPaymentMethod = ref('mercadopago');
    const currentPackage = ref(0);
    const currentStep = ref(1);
    const touchStartX = ref(0);
    const touchEndX = ref(0);

    // Computed properties - usar los créditos del dispositivo conectado
    const currentCredits = computed(() => {
      try {
        // Obtener datos del dispositivo conectado desde localStorage
        const connectivityState = localStorage.getItem('connectivityState');
        if (connectivityState) {
          const state = JSON.parse(connectivityState);
          if (state.mongoData && state.mongoData.availableCredits !== undefined) {
            return state.mongoData.availableCredits;
          }
        }
      } catch (error) {
        console.error('Error parsing connectivityState:', error);
      }
      
      // Fallback a datos por defecto
      return 25;
    });

    const deviceName = computed(() => {
      try {
        // Obtener datos del dispositivo conectado desde localStorage
        const connectivityState = localStorage.getItem('connectivityState');
        if (connectivityState) {
          const state = JSON.parse(connectivityState);
          if (state.mongoData && state.mongoData.deviceId) {
            return state.mongoData.deviceId;
          }
        }
      } catch (error) {
        console.error('Error parsing connectivityState:', error);
      }
      
      // Fallback a nombre por defecto
      return 'DR FlashBox Device';
    });
    
    const creditPackages = computed(() => {
      // Asegurar que todos los paquetes estén disponibles
      return creditsStore.packages.map(pkg => ({
        ...pkg,
        isActive: true // Forzar que todos estén disponibles
      }));
    });

    // Methods
    const buyPackage = (pkg) => {
      if (!pkg.isActive) {
        return;
      }
      
      selectedPackage.value = pkg;
      showPaymentModal.value = true;
    };

    const processPayment = async () => {
      if (!selectedPackage.value) {
        return;
      }

      isProcessing.value = true;
      currentStep.value = 2; // Avanzar al paso 2

      try {
        // Obtener deviceId del dispositivo conectado
        let deviceId = null;
        try {
          const connectivityState = localStorage.getItem('connectivityState');
          if (connectivityState) {
            const state = JSON.parse(connectivityState);
            deviceId = state.mongoData?.deviceId;
          }
        } catch (error) {
          console.error('Error parsing connectivityState:', error);
        }

        if (!deviceId) {
          throw new Error('No se encontró información del dispositivo conectado');
        }

        console.log('💳 Procesando pago para dispositivo:', deviceId);
        console.log('📦 Paquete seleccionado:', selectedPackage.value);

        // Simular creación del pago con MercadoPago
        const payment = await creditsStore.createPayment(deviceId, selectedPackage.value.packageId);

        // Redirect to MercadoPago
        if (payment.initPoint) {
          currentStep.value = 3; // Avanzar al paso 3
          setTimeout(() => {
          window.location.href = payment.initPoint;
          }, 1000);
        } else {
          // Simular redirección a MercadoPago para demo
          currentStep.value = 3;
          setTimeout(() => {
            // En un caso real, aquí iría la URL de MercadoPago
            console.log('Redirigiendo a MercadoPago...');
            // window.location.href = 'https://www.mercadopago.com.ar/checkout/v1/redirect?pref_id=...';
          }, 1000);
        }
      } catch (error) {
        console.error('Error al procesar el pago:', error);
        currentStep.value = 1; // Volver al paso 1 en caso de error
      } finally {
        isProcessing.value = false;
      }
    };

    const closePaymentModal = () => {
      showPaymentModal.value = false;
      selectedPackage.value = null;
      selectedPaymentMethod.value = 'mercadopago';
      currentStep.value = 1; // Resetear al paso 1
    };

    const showPackageDetails = (pkg) => {
      selectedPackage.value = pkg;
      showDetailsModal.value = true;
    };

    const closeDetailsModal = () => {
      showDetailsModal.value = false;
      selectedPackage.value = null;
    };

    // Touch events for carousel
    const handleTouchStart = (e) => {
      touchStartX.value = e.touches[0].clientX;
    };

    const handleTouchMove = (e) => {
      e.preventDefault();
    };

    const handleTouchEnd = (e) => {
      touchEndX.value = e.changedTouches[0].clientX;
      handleSwipe();
    };

    const handleSwipe = () => {
      const swipeThreshold = 50;
      const diff = touchStartX.value - touchEndX.value;

      if (Math.abs(diff) > swipeThreshold) {
        if (diff > 0 && currentPackage.value < creditPackages.value.length - 1) {
          // Swipe left - next package
          currentPackage.value++;
        } else if (diff < 0 && currentPackage.value > 0) {
          // Swipe right - previous package
          currentPackage.value--;
        }
      }
    };

    // Lifecycle
    onMounted(async () => {
      try {
        await creditsStore.fetchPackages();
      } catch (error) {
        console.error('Error al cargar paquetes:', error);
      }
    });

    return {
      // Data
      isProcessing,
      showPaymentModal,
      showDetailsModal,
      selectedPackage,
      selectedPaymentMethod,
      currentPackage,
      currentStep,
      
      // Computed
      currentCredits,
      deviceName,
      creditPackages,
      
      // Methods
      buyPackage,
      processPayment,
      closePaymentModal,
      showPackageDetails,
      closeDetailsModal,
      handleTouchStart,
      handleTouchMove,
      handleTouchEnd
    };
  }
};
</script>

<style scoped>
.credits-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
  color: #fff;
  padding: 1rem;
}

.page-header {
  text-align: center;
  margin-bottom: 2rem;
}

.page-header h1 {
  font-size: clamp(1.5rem, 5vw, 2.5rem);
  font-weight: 700;
  color: #fff;
  margin-bottom: 0.5rem;
}

.device-name {
  color: rgba(255, 255, 255, 0.7);
  font-size: 1rem;
  margin: 0;
}

/* Nueva sección de créditos profesional */
.credits-section-new {
  display: flex;
  justify-content: center;
  margin: 1rem 0;
  padding: 0 1rem;
}

.credits-display {
  background: linear-gradient(135deg, #1f2937 0%, #374151 100%);
  border-radius: 12px;
  padding: 1rem 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1.5rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(10px);
  position: relative;
  overflow: hidden;
  min-width: 400px;
  max-width: 500px;
}

.credits-display::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, #22c55e, #3b82f6);
}

.credits-info-new {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.credits-amount-new {
  font-size: 1.5rem;
  font-weight: 700;
  color: #22c55e;
  line-height: 1;
  text-shadow: 0 2px 4px rgba(34, 197, 94, 0.3);
}

.credits-label-new {
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.8);
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.balance-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 1rem;
  padding: 2rem;
  position: relative;
  overflow: hidden;
}

.balance-card::before {
  content: '';
  position: absolute;
  top: -50%;
  right: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
  pointer-events: none;
}

.balance-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  position: relative;
  z-index: 1;
}

.balance-header h2 {
  font-size: 1.5rem;
  font-weight: 600;
  margin: 0;
}

.balance-amount {
  text-align: right;
}

.balance-amount .amount {
  font-size: 3rem;
  font-weight: 700;
  line-height: 1;
}

.balance-amount .currency {
  font-size: 1.25rem;
  opacity: 0.8;
  margin-left: 0.5rem;
}

.balance-details {
  display: flex;
  gap: 2rem;
  position: relative;
  z-index: 1;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.detail-item .label {
  font-size: 0.875rem;
  opacity: 0.8;
}

.detail-item .value {
  font-size: 1.25rem;
  font-weight: 600;
}

.detail-item .value.available {
  color: #10b981;
}

.detail-item .value.reserved {
  color: #f59e0b;
}

/* Packages Section */
.packages-section {
  margin-bottom: 3rem;
  max-width: 1200px;
  margin: 0 auto;
}

.packages-carousel {
  position: relative;
  overflow: hidden;
  margin: 0 auto;
  width: 100%;
}

.packages-wrapper {
  display: flex;
  transition: transform 0.3s ease;
}

.package-card {
  background: #1f2937;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 0;
  position: relative;
  transition: all 0.3s;
  flex-shrink: 0;
  width: 100%;
}

.package-card:hover {
  border-color: #3b82f6;
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(59, 130, 246, 0.2);
}

/* Nueva cabecera profesional */
.package-header-new {
  background: linear-gradient(135deg, #1f2937 0%, #374151 100%);
  border-radius: 12px 12px 0 0;
  padding: 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  position: relative;
  overflow: hidden;
}

.package-header-new::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, #22c55e, #3b82f6, #f59e0b);
}

.package-title-section {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  flex: 1;
}

.package-title {
  color: white;
  font-size: 1.1rem;
  font-weight: 600;
  margin: 0;
  line-height: 1.3;
}

.package-indicator-small {
  background: rgba(255, 255, 255, 0.15);
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  align-self: flex-start;
}

.package-price-section {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.25rem;
}

.price-amount {
  color: #22c55e;
  font-size: 1.5rem;
  font-weight: 700;
  line-height: 1;
}

.price-label {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.8rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.package-body {
  padding: 1.5rem;
}

.package-price-display {
  text-align: center;
  margin-bottom: 1.5rem;
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 0.25rem;
}

.package-price-display .currency {
  font-size: 1.25rem;
  color: rgba(255, 255, 255, 0.7);
}

.package-price-display .amount {
  font-size: 2.5rem;
  font-weight: 700;
  color: #fff;
}

.package-actions {
  display: flex;
  gap: 0.75rem;
  margin: 1rem 0 0.5rem 0;
  flex-wrap: wrap;
}

.select-package-btn {
  background: #22c55e;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  flex: 1;
  min-width: 120px;
}

.select-package-btn:hover {
  background: #16a34a;
  transform: translateY(-1px);
}

.details-btn {
  background: #6b7280;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  flex: 1;
  min-width: 120px;
}

.details-btn:hover {
  background: #4b5563;
  transform: translateY(-1px);
}

.carousel-dots {
  display: flex;
  justify-content: center;
  gap: 0.5rem;
  margin-top: 0.5rem;
}

.dot {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.3);
  cursor: pointer;
  transition: background 0.3s ease;
}

.dot.active {
  background: #3b82f6;
}

.loading-state {
  text-align: center;
  padding: 3rem;
  color: #6b7280;
}

.loading-state .spinner {
  margin: 0 auto 1rem;
}

.empty-state {
  text-align: center;
  padding: 3rem;
  color: #6b7280;
}

.empty-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.empty-state h3 {
  font-size: 1.25rem;
  margin-bottom: 0.5rem;
  color: #374151;
}

.packages-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
}

.package-card {
  background: #1f2937;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 1.5rem;
  position: relative;
  transition: all 0.3s;
  cursor: pointer;
}

.package-card:hover:not(.disabled) {
  border-color: #3b82f6;
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(59, 130, 246, 0.2);
}

.package-card.popular {
  border-color: #f59e0b;
  background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
}

.package-card.disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.popular-badge {
  position: absolute;
  top: -1rem;
  left: 50%;
  transform: translateX(-50%);
  background: #f59e0b;
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 1rem;
  font-size: 0.75rem;
  font-weight: 600;
}

.package-header {
  text-align: center;
  margin-bottom: 1.5rem;
}

.package-name {
  font-size: 1.25rem;
  font-weight: 600;
  color: #fff;
  margin-bottom: 0.5rem;
}

.package-credits {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 0.25rem;
}

.credits-amount {
  font-size: 2rem;
  font-weight: 700;
  color: #3b82f6;
}

.credits-label {
  font-size: 1rem;
  color: rgba(255, 255, 255, 0.7);
}

.package-price {
  text-align: center;
  margin-bottom: 1.5rem;
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 0.25rem;
}

.package-price .currency {
  font-size: 1.25rem;
  color: rgba(255, 255, 255, 0.7);
}

.package-price .amount {
  font-size: 2.5rem;
  font-weight: 700;
  color: #fff;
}

.package-description {
  text-align: center;
  margin-bottom: 1.5rem;
  color: rgba(255, 255, 255, 0.7);
}

.package-features {
  margin-bottom: 2rem;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 0.75rem;
}

.feature-icon {
  font-size: 1rem;
}

.feature-text {
  font-size: 0.875rem;
  color: rgba(255, 255, 255, 0.8);
}

.package-actions {
  text-align: center;
}

/* Transaction History */
.history-section {
  margin-bottom: 2rem;
}

.transactions-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.transaction-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 0.75rem;
  padding: 1.5rem;
  transition: all 0.2s;
}

.transaction-item:hover {
  border-color: #3b82f6;
  box-shadow: 0 2px 8px rgba(59, 130, 246, 0.1);
}

.transaction-icon {
  flex-shrink: 0;
}

.transaction-icon .icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  font-size: 1.25rem;
}

.transaction-icon .icon.purchase {
  background: #dcfce7;
  color: #166534;
}

.transaction-icon .icon.consumption {
  background: #fef3c7;
  color: #92400e;
}

.transaction-icon .icon.other {
  background: #e0e7ff;
  color: #3730a3;
}

.transaction-details {
  flex: 1;
}

.transaction-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.transaction-title {
  font-size: 1rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
}

.transaction-amount {
  font-size: 1.25rem;
  font-weight: 700;
}

.transaction-amount.purchase {
  color: #059669;
}

.transaction-amount.consumption {
  color: #dc2626;
}

.transaction-meta {
  display: flex;
  gap: 1rem;
  font-size: 0.875rem;
  color: #6b7280;
}

.transaction-status {
  flex-shrink: 0;
}

.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 1rem;
  font-size: 0.75rem;
  font-weight: 600;
}

.status-badge.completed {
  background: #dcfce7;
  color: #166534;
}

.status-badge.pending {
  background: #fef3c7;
  color: #92400e;
}

.status-badge.failed {
  background: #fecaca;
  color: #991b1b;
}

.status-badge.cancelled {
  background: #f3f4f6;
  color: #374151;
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
  background: #1f2937;
  border-radius: 0.75rem;
  max-width: 500px;
  width: 90%;
  max-height: 80vh;
  overflow-y: auto;
  border: 1px solid rgba(255, 255, 255, 0.1);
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
  color: #fff;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  color: rgba(255, 255, 255, 0.7);
  cursor: pointer;
  padding: 0.25rem;
  line-height: 1;
}

.close-btn:hover {
  color: #fff;
}

.modal-body {
  padding: 1.5rem;
}

.payment-summary {
  margin-bottom: 2rem;
}

.package-info {
  text-align: center;
  margin-bottom: 1.5rem;
  padding: 1rem;
  background: #f8fafc;
  border-radius: 0.5rem;
}

.package-info h4 {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 0.5rem;
}

.price-info {
  border-top: 1px solid #e5e7eb;
  padding-top: 1rem;
}

.price-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.price-row.total {
  font-weight: 600;
  font-size: 1.125rem;
  color: #1f2937;
  border-top: 1px solid #e5e7eb;
  padding-top: 0.5rem;
  margin-top: 0.5rem;
}

.payment-methods h4 {
  font-size: 1rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 1rem;
}

.payment-option {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  cursor: pointer;
  transition: all 0.2s;
}

.payment-option:hover {
  border-color: #3b82f6;
  background: #f0f9ff;
}

.payment-radio {
  margin: 0;
}

.payment-label {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  cursor: pointer;
  flex: 1;
}

.payment-icon {
  font-size: 1.25rem;
}

.payment-text {
  font-weight: 500;
  color: #1f2937;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  padding: 1.5rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.modal-section {
  margin-bottom: 1.5rem;
}

.modal-section h4 {
  color: white;
  margin: 0 0 1rem 0;
  font-size: 1.1rem;
  font-weight: 600;
}

.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.info-label {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.9rem;
}

.info-value {
  color: white;
  font-weight: 600;
  font-size: 0.9rem;
}

.features-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.feature-icon {
  font-size: 1rem;
}

.feature-text {
  font-size: 0.875rem;
  color: rgba(255, 255, 255, 0.8);
}

.cancel-btn {
  background: #6b7280;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  flex: 1;
}

.cancel-btn:hover {
  background: #4b5563;
}

/* Estilos específicos para el modal de pago */
.payment-modal {
  max-width: 500px;
}

/* Información de MercadoPago */
.mercadopago-info {
  background: linear-gradient(135deg, #00a1e6 0%, #009ee3 100%);
  border-radius: 12px;
  padding: 1.5rem;
  margin: 1.5rem 0;
  color: white;
}

.mp-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.mp-logo {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.mp-icon {
  font-size: 1.5rem;
}

.mp-text {
  font-size: 1.2rem;
  font-weight: 700;
}

.mp-badge {
  background: rgba(255, 255, 255, 0.2);
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: 600;
  backdrop-filter: blur(10px);
}

.mp-features {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.mp-feature {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.mp-feature .feature-icon {
  font-size: 1rem;
}

.mp-feature .feature-text {
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.9);
}

/* Pasos del proceso */
.payment-steps {
  margin: 1.5rem 0;
}

.payment-steps h4 {
  color: white;
  margin: 0 0 1rem 0;
  font-size: 1.1rem;
  font-weight: 600;
}

.steps-container {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.step {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  transition: all 0.3s ease;
}

.step.active {
  background: rgba(59, 130, 246, 0.1);
  border-color: #3b82f6;
}

.step.completed {
  background: rgba(34, 197, 94, 0.1);
  border-color: #22c55e;
}

.step-number {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 0.9rem;
  transition: all 0.3s ease;
}

.step.active .step-number {
  background: #3b82f6;
  color: white;
}

.step.completed .step-number {
  background: #22c55e;
  color: white;
}

.step-content {
  flex: 1;
}

.step-title {
  color: white;
  font-weight: 600;
  font-size: 0.95rem;
  margin-bottom: 0.25rem;
}

.step-description {
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.8rem;
}

/* Disclaimer */
.payment-disclaimer {
  display: flex;
  gap: 0.75rem;
  padding: 1rem;
  background: rgba(59, 130, 246, 0.1);
  border-radius: 8px;
  border: 1px solid rgba(59, 130, 246, 0.2);
  margin: 1.5rem 0;
}

.disclaimer-icon {
  font-size: 1.2rem;
  flex-shrink: 0;
}

.disclaimer-text {
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.85rem;
  line-height: 1.4;
}

/* Botón de MercadoPago */
.mercadopago-btn {
  background: linear-gradient(135deg, #00a1e6 0%, #009ee3 100%);
  border: none;
  position: relative;
  overflow: hidden;
}

.mercadopago-btn:hover {
  background: linear-gradient(135deg, #0091d1 0%, #0088c7 100%);
  transform: translateY(-1px);
}

.mp-btn-content {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.mp-btn-icon {
  font-size: 1.1rem;
}

.mp-btn-text {
  font-weight: 600;
}

/* Responsive */
@media (max-width: 768px) {
  .payment-modal {
    max-width: 95%;
    margin: 1rem;
  }
  
  .mp-features {
    gap: 0.5rem;
  }
  
  .step {
    padding: 0.75rem;
    gap: 0.75rem;
  }
  
  .step-number {
    width: 28px;
    height: 28px;
    font-size: 0.8rem;
  }
  
  .payment-disclaimer {
    padding: 0.75rem;
  }
  
  .disclaimer-text {
    font-size: 0.8rem;
  }
}

/* Buttons */
.btn {
  padding: 0.75rem 1.5rem;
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

/* Responsive */
@media (max-width: 768px) {
  .credits-page {
    padding: 0.5rem;
  }
  
  .credits-display {
    min-width: auto;
    max-width: none;
    width: 100%;
    padding: 0.8rem 1rem;
    gap: 1rem;
  }
  
  .credits-amount-new {
    font-size: 1.3rem;
  }
  
  .page-header {
    flex-direction: column;
    gap: 1rem;
    align-items: stretch;
  }
  
  .header-actions {
    justify-content: stretch;
  }
  
  .balance-header {
    flex-direction: column;
    gap: 1rem;
    text-align: center;
  }
  
  .balance-details {
    justify-content: center;
  }
  
  .packages-grid {
    grid-template-columns: 1fr;
  }
  
  .transaction-item {
    flex-direction: column;
    align-items: stretch;
    gap: 1rem;
  }
  
  .transaction-header {
    flex-direction: column;
    align-items: stretch;
    gap: 0.5rem;
  }
  
  .transaction-meta {
    flex-direction: column;
    gap: 0.25rem;
  }
}
</style>