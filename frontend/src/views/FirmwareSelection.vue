<template>
  <div class="firmware-selection">
    <!-- Header con información de la generación -->
    <div class="header">
      <div class="generation-info">
        <h1>Selección de Firmware</h1>
        <div class="generation-summary">
          <h3>{{ selectedGeneration.generationLabel || 'Generación Seleccionada' }}</h3>
          <p v-if="selectedGeneration.vehicle">
            {{ selectedGeneration.vehicle.make }} {{ selectedGeneration.vehicle.model }} {{ selectedGeneration.vehicle.year }}
          </p>
          <p v-else>Vehículo conectado</p>
        </div>
      </div>
    </div>

    <!-- Controles de búsqueda y filtros - OCULTOS TEMPORALMENTE -->
    <div v-if="false" class="controls-section">
      <div class="search-bar">
        <input 
          v-model="searchQuery" 
          type="text" 
          placeholder="Buscar firmware por nombre, descripción o características..."
          class="search-input"
        >
        <div class="search-icon">🔍</div>
      </div>

      <div class="filters-row">
        <div class="filter-group">
          <label>Filtrar por:</label>
          <select v-model="selectedFilter" class="filter-select">
            <option value="all">Todos</option>
            <option value="compatible">Solo Compatibles</option>
            <option value="popular">Más Populares</option>
            <option value="newest">Más Recientes</option>
            <option value="highest-rated">Mejor Valorados</option>
          </select>
        </div>

        <div class="filter-group">
          <label>Créditos disponibles:</label>
          <div class="credits-info">
            <span class="credits-amount">{{ deviceCredits }}</span>
            <span class="credits-label">créditos</span>
          </div>
        </div>

        <div class="filter-group">
          <label>Mostrar solo:</label>
          <select v-model="maxCreditsFilter" class="filter-select">
            <option value="all">Todos los precios</option>
            <option value="affordable">Que me alcance (≤{{ deviceCredits }})</option>
            <option value="10">≤ 10 créditos</option>
            <option value="25">≤ 25 créditos</option>
            <option value="50">≤ 50 créditos</option>
            <option value="100">≤ 100 créditos</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Sección de créditos rediseñada -->
    <div class="credits-section-new">
      <div class="credits-display">
        <div class="credits-info-new">
          <div class="credits-amount-new">{{ deviceCredits }}</div>
          <div class="credits-label-new">créditos disponibles</div>
        </div>
        
        <!-- Botón Comprar Créditos cuando el paquete actual no es asequible -->
        <button 
          v-if="filteredPackages.length > 0 && filteredPackages[currentPackage] && filteredPackages[currentPackage].costCredits > deviceCredits"
          @click="buyCredits"
          class="buy-credits-btn-new"
        >
          Comprar Créditos
        </button>
      </div>
    </div>

    <!-- Lista de paquetes de firmware -->
    <div class="packages-container">
      <div v-if="false" class="packages-header">
        <h2>Paquetes de Firmware Disponibles</h2>
        <div class="results-count">
          {{ filteredPackages.length }} de {{ firmwarePackages.length }} paquetes
        </div>
      </div>

      <!-- Estado de carga -->
      <div v-if="isLoading" class="loading-state">
        <div class="loading-spinner"></div>
        <h3>Cargando paquetes de firmware...</h3>
        <p>Conectando con el servidor</p>
      </div>

      <!-- Estado de error -->
      <div v-else-if="error" class="error-state">
        <div class="error-icon">⚠️</div>
        <h3>Error al cargar paquetes</h3>
        <p>{{ error }}</p>
        <button @click="loadFirmwarePackages" class="retry-btn">
          Reintentar
        </button>
      </div>

      <!-- Sin resultados -->
      <div v-else-if="filteredPackages.length === 0" class="no-results">
        <div class="no-results-icon">📦</div>
        <h3>No se encontraron paquetes</h3>
        <p>Intenta ajustar los filtros o la búsqueda</p>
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
            v-for="pkg in filteredPackages" 
            :key="pkg.packageId"
            class="package-card"
            :class="{ 
              'affordable': pkg.costCredits <= deviceCredits,
              'expensive': pkg.costCredits > deviceCredits,
              'popular': pkg.statistics.downloads > 100
            }"
          >
          <!-- Cabecera rediseñada -->
          <div class="package-header-new">
            <div class="package-title-section">
              <h3 class="package-title">{{ pkg.name }}</h3>
              <div class="package-indicator-small">
                {{ currentPackage + 1 }}/{{ filteredPackages.length }}
              </div>
            </div>
            <div class="package-price-section">
              <div class="price-amount">{{ pkg.costCredits }}</div>
              <div class="price-label">créditos</div>
            </div>
          </div>

          <div class="package-body">
            <p class="package-description">{{ pkg.description }}</p>
            
            <!-- Botones movidos aquí -->
            <div class="package-actions">
              <button 
                @click="selectPackage(pkg)"
                class="select-package-btn"
                :class="{ 
                  'affordable': pkg.costCredits <= deviceCredits,
                  'expensive': pkg.costCredits > deviceCredits
                }"
                :disabled="pkg.costCredits > deviceCredits"
              >
                Seleccionar
              </button>
              
              <!-- Botón Ver Detalles -->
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
        <div v-if="filteredPackages.length > 1" class="carousel-dots">
          <span 
            v-for="(pkg, index) in filteredPackages" 
            :key="index"
            class="dot"
            :class="{ active: currentPackage === index }"
            @click="currentPackage = index"
          ></span>
        </div>

        <!-- Package counter -->
        <div v-if="false" class="package-counter">
          {{ currentPackage + 1 }} de {{ filteredPackages.length }}
        </div>
      </div>
    </div>

    <!-- Modal de detalles del paquete -->
    <div v-if="showModal" class="modal-overlay" @click="closeModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>{{ selectedPackage?.name }}</h3>
          <button @click="closeModal" class="close-btn">&times;</button>
        </div>
        
        <div class="modal-body" v-if="selectedPackage">
          <!-- Información básica -->
          <div class="modal-section">
            <h4>Información del Paquete</h4>
            <div class="info-grid">
              <div class="info-item">
                <span class="info-label">Versión:</span>
                <span class="info-value">{{ selectedPackage.metadata.version }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Tamaño:</span>
                <span class="info-value">{{ formatFileSize(selectedPackage.metadata.size) }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Descargas:</span>
                <span class="info-value">{{ selectedPackage.statistics.downloads }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Éxito:</span>
                <span class="info-value">{{ Math.round(selectedPackage.successRate) }}%</span>
              </div>
            </div>
          </div>

          <!-- Mejoras de rendimiento -->
          <div v-if="selectedPackage.metadata.powerGain || selectedPackage.metadata.torqueGain" class="modal-section">
            <h4>Mejoras de Rendimiento</h4>
            <div class="gains-grid">
              <div v-if="selectedPackage.metadata.powerGain" class="gain-item">
                <span class="gain-label">Potencia:</span>
                <span class="gain-value">{{ selectedPackage.metadata.powerGain }}</span>
              </div>
              <div v-if="selectedPackage.metadata.torqueGain" class="gain-item">
                <span class="gain-label">Torque:</span>
                <span class="gain-value">{{ selectedPackage.metadata.torqueGain }}</span>
              </div>
              <div v-if="selectedPackage.metadata.fuelSavings" class="gain-item">
                <span class="gain-label">Ahorro:</span>
                <span class="gain-value">{{ selectedPackage.metadata.fuelSavings }}</span>
              </div>
            </div>
          </div>

          <!-- Características -->
          <div v-if="selectedPackage.metadata.features && selectedPackage.metadata.features.length > 0" class="modal-section">
            <h4>Características</h4>
            <div class="features-list">
              <span 
                v-for="feature in selectedPackage.metadata.features" 
                :key="feature"
                class="feature-tag"
              >
                {{ feature }}
              </span>
            </div>
          </div>
        </div>

        <div class="modal-footer">
          <button @click="closeModal" class="cancel-btn">Cerrar</button>
          <button 
            @click="selectPackage(selectedPackage)"
            class="select-package-btn"
            :class="{ 
              'affordable': selectedPackage?.costCredits <= deviceCredits,
              'expensive': selectedPackage?.costCredits > deviceCredits
            }"
            :disabled="selectedPackage?.costCredits > deviceCredits"
          >
            Seleccionar
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'

export default {
  name: 'FirmwareSelection',
  setup() {
    const router = useRouter()
    const selectedGeneration = ref({})
    const deviceCredits = ref(25) // Mock de créditos del dispositivo
    const searchQuery = ref('')
    const selectedFilter = ref('all')
    const maxCreditsFilter = ref('all')
    const firmwarePackages = ref([])
    const currentPackage = ref(0)
    const touchStartX = ref(0)
    const touchEndX = ref(0)
    const showModal = ref(false)
    const selectedPackage = ref(null)

    // Estado de carga y error
    const isLoading = ref(false)
    const error = ref(null)

    // Función para cargar paquetes de firmware desde el backend
    const loadFirmwarePackages = async () => {
      try {
        isLoading.value = true
        error.value = null
        
        console.log('🔄 Cargando paquetes de firmware desde el backend...')
        
        // Detectar automáticamente la URL del backend
        const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
        const backendUrl = isLocalhost ? 'http://localhost:3001' : `http://${window.location.hostname}:3001`
        
        console.log('🌐 Usando backend URL:', backendUrl)
        const response = await fetch(`${backendUrl}/api/catalog/firmware`)
        
        if (!response.ok) {
          throw new Error(`Error ${response.status}: ${response.statusText}`)
        }
        
        const data = await response.json()
        console.log('✅ Paquetes cargados:', data.packages.length)
        
        // Mapear los datos del backend al formato esperado por el frontend
        firmwarePackages.value = data.packages.map(pkg => ({
          packageId: pkg.packageId,
          name: pkg.name,
          description: pkg.description,
          costCredits: pkg.price, // El backend devuelve 'price', el frontend espera 'costCredits'
          supportedGenerations: pkg.metadata?.compatibleECUs || [],
          supportedModels: [], // El backend no tiene este campo, lo dejamos vacío
          metadata: {
            version: pkg.version,
            size: pkg.metadata?.fileSize || 0,
            powerGain: pkg.metadata?.powerGain || null,
            torqueGain: pkg.metadata?.torqueGain || null,
            fuelSavings: pkg.metadata?.fuelSavings || null,
            emissionReduction: pkg.metadata?.emissionReduction || null,
            requiresMods: pkg.metadata?.requiresMods || false,
            features: pkg.metadata?.features || []
          },
          statistics: {
            downloads: 0, // El backend no tiene estadísticas, usamos valores por defecto
            successfulOperations: 0,
            failedOperations: 0,
            averageRating: 0,
            totalRatings: 0
          }
        }))
        
        console.log('📦 Paquetes mapeados:', firmwarePackages.value.length)
        
      } catch (err) {
        console.error('❌ Error cargando paquetes:', err)
        error.value = err.message
        // En caso de error, usar datos mock como fallback
        firmwarePackages.value = []
      } finally {
        isLoading.value = false
      }
    }

    // Computed para calcular success rate
    const packagesWithSuccessRate = computed(() => {
      return firmwarePackages.value.map(pkg => ({
        ...pkg,
        successRate: pkg.statistics.successfulOperations + pkg.statistics.failedOperations > 0 
          ? (pkg.statistics.successfulOperations / (pkg.statistics.successfulOperations + pkg.statistics.failedOperations)) * 100
          : 0
      }))
    })

    // Computed para filtrar paquetes
    const filteredPackages = computed(() => {
      let filtered = packagesWithSuccessRate.value

      // Filtro por búsqueda
      if (searchQuery.value) {
        const query = searchQuery.value.toLowerCase()
        filtered = filtered.filter(pkg => 
          pkg.name.toLowerCase().includes(query) ||
          pkg.description.toLowerCase().includes(query) ||
          pkg.metadata.features.some(feature => feature.toLowerCase().includes(query))
        )
      }

      // Filtro por tipo
      switch (selectedFilter.value) {
        case 'compatible':
          filtered = filtered.filter(pkg => 
            pkg.supportedGenerations.includes(selectedGeneration.value.generation?.toLowerCase() || 'gen2')
          )
          break
        case 'popular':
          filtered = filtered.sort((a, b) => b.statistics.downloads - a.statistics.downloads)
          break
        case 'newest':
          filtered = filtered.sort((a, b) => new Date(b.createdAt || Date.now()) - new Date(a.createdAt || Date.now()))
          break
        case 'highest-rated':
          filtered = filtered.sort((a, b) => b.statistics.averageRating - a.statistics.averageRating)
          break
      }

      // Filtro por créditos
      if (maxCreditsFilter.value !== 'all') {
        if (maxCreditsFilter.value === 'affordable') {
          filtered = filtered.filter(pkg => pkg.costCredits <= deviceCredits.value)
        } else {
          const maxCredits = parseInt(maxCreditsFilter.value)
          filtered = filtered.filter(pkg => pkg.costCredits <= maxCredits)
        }
      }

      return filtered
    })

    const hasAffordablePackages = computed(() => {
      return filteredPackages.value.some(pkg => pkg.costCredits <= deviceCredits.value)
    })

    const formatFileSize = (bytes) => {
      if (bytes === 0) return '0 Bytes'
      const k = 1024
      const sizes = ['Bytes', 'KB', 'MB', 'GB']
      const i = Math.floor(Math.log(bytes) / Math.log(k))
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
    }

    const selectPackage = (pkg) => {
      if (pkg.costCredits > deviceCredits.value) return
      
      // Guardar paquete seleccionado
      localStorage.setItem('selected-firmware-package', JSON.stringify(pkg))
      
      // Navegar a descarga de firmware
      router.push('/firmware-download')
    }

    const buyCredits = () => {
      // Obtener el deviceId del localStorage o usar uno por defecto
      const deviceId = localStorage.getItem('ecubridge-device-id') || 'ECU-BRIDGE-001'
      // Navegar a la vista de compra de créditos
      router.push(`/credits/${deviceId}`)
    }

    const showPackageDetails = (pkg) => {
      selectedPackage.value = pkg
      showModal.value = true
    }

    const closeModal = () => {
      showModal.value = false
      selectedPackage.value = null
    }

    // Touch events for carousel
    const handleTouchStart = (e) => {
      touchStartX.value = e.touches[0].clientX
    }

    const handleTouchMove = (e) => {
      e.preventDefault()
    }

    const handleTouchEnd = (e) => {
      touchEndX.value = e.changedTouches[0].clientX
      handleSwipe()
    }

    const handleSwipe = () => {
      const swipeThreshold = 50
      const diff = touchStartX.value - touchEndX.value

      if (Math.abs(diff) > swipeThreshold) {
        if (diff > 0) {
          // Swipe left - next package
          if (currentPackage.value < filteredPackages.value.length - 1) {
            currentPackage.value++
          }
        } else {
          // Swipe right - previous package
          if (currentPackage.value > 0) {
            currentPackage.value--
          }
        }
      }
    }

    // Watch para resetear currentPackage cuando cambien los filtros
    watch([searchQuery, selectedFilter, maxCreditsFilter], () => {
      currentPackage.value = 0
    })

    onMounted(async () => {
      // Obtener la información del connectivityState (nueva fuente de verdad)
      const connectivityState = localStorage.getItem('connectivityState')
      if (connectivityState) {
        const state = JSON.parse(connectivityState)
        
        // Configurar selectedGeneration desde flashboxData
        if (state.flashboxData) {
          selectedGeneration.value = {
            generationLabel: state.flashboxData.generationLabel,
            generation: state.flashboxData.generation,
            vehicle: state.vehicleData || null
          }
        }
        
        // Configurar deviceCredits desde mongoData
        if (state.mongoData && state.mongoData.availableCredits) {
          deviceCredits.value = state.mongoData.availableCredits
        }
      } else {
        // Fallback: Obtener la generación seleccionada del localStorage (método anterior)
        const stored = localStorage.getItem('selected-generation')
        if (stored) {
          selectedGeneration.value = JSON.parse(stored)
        } else {
          // Mock data para la generación si no hay nada guardado
          selectedGeneration.value = {
            generationLabel: 'Marelli Gen3',
            vehicle: {
              make: 'Volkswagen',
              model: 'Golf',
              year: 2020
            }
          }
        }
      }

      // Cargar paquetes de firmware desde el backend
      await loadFirmwarePackages()
    })

    return {
      selectedGeneration,
      deviceCredits,
      searchQuery,
      selectedFilter,
      maxCreditsFilter,
      firmwarePackages,
      filteredPackages,
      hasAffordablePackages,
      currentPackage,
      formatFileSize,
      selectPackage,
      buyCredits,
      handleTouchStart,
      handleTouchMove,
      handleTouchEnd,
      showModal,
      selectedPackage,
      showPackageDetails,
      closeModal,
      isLoading,
      error,
      loadFirmwarePackages
    }
  }
}
</script>

<style scoped>
.firmware-selection {
  min-height: 100vh;
  background: #000;
  color: #fff;
  padding: 1rem;
}

.header {
  margin-bottom: 2rem;
  text-align: center;
}

.header h1 {
  font-size: 2rem;
  margin-bottom: 0.5rem;
  color: #fff;
}

.generation-summary h3 {
  color: #3b82f6;
  font-size: 1.25rem;
  margin-bottom: 0.25rem;
}

.generation-summary p {
  color: #888;
  font-size: 1rem;
}

.controls-section {
  max-width: 1200px;
  margin: 0 auto 2rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.search-bar {
  position: relative;
  margin-bottom: 1.5rem;
}

.search-input {
  width: 100%;
  padding: 0.75rem 3rem 0.75rem 1rem;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  color: #fff;
  font-size: 1rem;
}

.search-input::placeholder {
  color: #888;
}

.search-icon {
  position: absolute;
  right: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: #888;
}

.filters-row {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 1rem;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.filter-group label {
  color: #ccc;
  font-size: 0.9rem;
  font-weight: 600;
}

.filter-select {
  padding: 0.5rem;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 6px;
  color: #fff;
  font-size: 0.9rem;
}

.credits-info {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem;
  background: rgba(16, 185, 129, 0.2);
  border: 1px solid rgba(16, 185, 129, 0.3);
  border-radius: 6px;
}

.credits-amount {
  font-size: 1.25rem;
  font-weight: 700;
  color: #10b981;
}

.credits-label {
  color: #10b981;
  font-size: 0.9rem;
}

.packages-container {
  max-width: 1200px;
  margin: 0 auto;
}

.packages-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.packages-header h2 {
  color: #fff;
  font-size: 1.5rem;
}

.results-count {
  color: #888;
  font-size: 0.9rem;
}

/* Estados de carga y error */
.loading-state {
  text-align: center;
  padding: 3rem;
  color: #888;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid rgba(59, 130, 246, 0.3);
  border-top: 4px solid #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.loading-state h3 {
  color: #3b82f6;
  margin-bottom: 0.5rem;
}

.error-state {
  text-align: center;
  padding: 3rem;
  color: #888;
}

.error-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.error-state h3 {
  color: #ef4444;
  margin-bottom: 0.5rem;
}

.retry-btn {
  background: #3b82f6;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.3s ease;
  margin-top: 1rem;
}

.retry-btn:hover {
  background: #2563eb;
}

.no-results {
  text-align: center;
  padding: 3rem;
  color: #888;
}

.no-results-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.packages-carousel {
  position: relative;
  overflow: hidden;
  max-width: 500px;
  margin: 0 auto;
  width: 100%;
}

.packages-wrapper {
  display: flex;
  transition: transform 0.3s ease;
}

.packages-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 1.5rem;
}

.package-card {
  min-width: 100%;
  width: 100%;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  padding: 1.5rem;
  margin: 0;
  transition: all 0.3s ease;
  flex-shrink: 0;
}

.package-card:hover {
  border-color: rgba(59, 130, 246, 0.5);
  transform: translateY(-2px);
}

.package-card.affordable {
  border-color: rgba(16, 185, 129, 0.3);
}

.package-card.expensive {
  border-color: rgba(239, 68, 68, 0.3);
  opacity: 0.7;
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

.package-actions {
  display: flex;
  gap: 0.75rem;
  margin: 1rem 0 0.5rem 0;
  flex-wrap: wrap;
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

/* Modal styles */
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
  padding: 1rem;
}

.modal-content {
  background: #1f2937;
  border-radius: 12px;
  max-width: 500px;
  width: 100%;
  max-height: 80vh;
  overflow-y: auto;
  border: 1px solid #374151;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #374151;
}

.modal-header h3 {
  color: white;
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
}

.close-btn {
  background: none;
  border: none;
  color: #9ca3af;
  font-size: 1.5rem;
  cursor: pointer;
  padding: 0;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: all 0.3s ease;
}

.close-btn:hover {
  background: #374151;
  color: white;
}

.modal-body {
  padding: 1.5rem;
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
  border-bottom: 1px solid #374151;
}

.info-label {
  color: #9ca3af;
  font-size: 0.9rem;
}

.info-value {
  color: white;
  font-weight: 600;
  font-size: 0.9rem;
}

.gains-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.75rem;
}

.gain-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem;
  background: #374151;
  border-radius: 8px;
}

.gain-label {
  color: #9ca3af;
  font-size: 0.9rem;
}

.gain-value {
  color: #22c55e;
  font-weight: 700;
  font-size: 1rem;
}

.features-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.feature-tag {
  background: #374151;
  color: white;
  padding: 0.5rem 0.75rem;
  border-radius: 6px;
  font-size: 0.8rem;
  font-weight: 500;
}

.modal-footer {
  display: flex;
  gap: 1rem;
  padding: 1.5rem;
  border-top: 1px solid #374151;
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

.modal-footer .select-package-btn {
  flex: 1;
}

.package-badges {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.badge {
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
}

.badge.popular {
  background: rgba(245, 158, 11, 0.2);
  color: #f59e0b;
  border: 1px solid rgba(245, 158, 11, 0.3);
}

.badge.affordable {
  background: rgba(16, 185, 129, 0.2);
  color: #10b981;
  border: 1px solid rgba(16, 185, 129, 0.3);
}

.badge.expensive {
  background: rgba(239, 68, 68, 0.2);
  color: #ef4444;
  border: 1px solid rgba(239, 68, 68, 0.3);
}

.package-description {
  color: #ccc;
  line-height: 1.4;
  margin-bottom: 1rem;
  font-size: 0.8rem;
}

.package-meta {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.meta-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.meta-label {
  color: #888;
  font-size: 0.85rem;
}

.meta-value {
  color: #fff;
  font-size: 0.85rem;
  font-weight: 600;
}

.performance-gains {
  margin-bottom: 1rem;
}

.performance-gains h4 {
  color: #3b82f6;
  font-size: 1rem;
  margin-bottom: 0.5rem;
}

.gains-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
}

.gain-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem;
  background: rgba(59, 130, 246, 0.1);
  border-radius: 4px;
  border: 1px solid rgba(59, 130, 246, 0.2);
}

.gain-label {
  color: #60a5fa;
  font-size: 0.8rem;
}

.gain-value {
  color: #fff;
  font-size: 0.8rem;
  font-weight: 600;
}

.features {
  margin-bottom: 1rem;
}

.features h4 {
  color: #3b82f6;
  font-size: 1rem;
  margin-bottom: 0.5rem;
}

.features-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.feature-tag {
  background: rgba(59, 130, 246, 0.2);
  color: #60a5fa;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.8rem;
  border: 1px solid rgba(59, 130, 246, 0.3);
}

.more-features {
  color: #888;
  font-size: 0.8rem;
  font-style: italic;
}

.package-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 1rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.package-price {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.price-amount {
  font-size: 1.5rem;
  font-weight: 700;
  color: #10b981;
}

.price-label {
  color: #10b981;
  font-size: 0.9rem;
}

.select-package-btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.select-package-btn.affordable {
  background: #10b981;
  color: white;
}

.select-package-btn.affordable:hover {
  background: #059669;
}

.select-package-btn.expensive {
  background: #6b7280;
  color: #9ca3af;
  cursor: not-allowed;
}

.buy-credits-btn {
  background: #f59e0b;
  color: white;
  border: none;
  padding: 0.75rem 1rem;
  border-radius: 6px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.3s ease;
  margin-top: 0.5rem;
  width: 100%;
}

.buy-credits-btn:hover {
  background: #d97706;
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

.package-counter {
  text-align: center;
  margin-top: 0.5rem;
  color: #888;
  font-size: 0.9rem;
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
  justify-content: space-between;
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

.buy-credits-btn-new {
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
  color: white;
  border: none;
  padding: 0.6rem 1.2rem;
  border-radius: 8px;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 3px 8px rgba(245, 158, 11, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  white-space: nowrap;
  position: relative;
  overflow: hidden;
}

.buy-credits-btn-new::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transition: left 0.5s ease;
}

.buy-credits-btn-new:hover::before {
  left: 100%;
}

.buy-credits-btn-new:hover {
  background: linear-gradient(135deg, #d97706 0%, #b45309 100%);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(245, 158, 11, 0.5);
}


/* Responsive */
@media (max-width: 768px) {
  .firmware-selection {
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
  
  .buy-credits-btn-new {
    padding: 0.5rem 0.8rem;
    font-size: 0.75rem;
  }
  
  .header h1 {
    font-size: 1.5rem;
  }
  
  .package-indicator {
    top: 0.75rem;
    right: 0.75rem;
    font-size: 0.7rem;
    padding: 0.2rem 0.4rem;
  }
  
  .filters-row {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
  
  .packages-carousel {
    max-width: 100%;
  }
  
  .packages-grid {
    grid-template-columns: 1fr;
  }
  
  .package-meta {
    grid-template-columns: 1fr;
  }
  
  .gains-grid {
    grid-template-columns: 1fr;
  }
  
  .package-footer {
    flex-direction: column;
    gap: 1rem;
    align-items: stretch;
  }
  
  .select-package-btn {
    width: 100%;
  }
}
</style>
