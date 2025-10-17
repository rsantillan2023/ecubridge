<template>
  <div class="vehicle-connection">
    <div class="header" v-if="!selectedGeneration">
      <h1>Información ECU Vehículo</h1>
      <p>Mostrando información del vehículo conectado<br>
      <strong>Vehículo: {{ existingVehicleInfo?.chassis || 'Conectado' }}</strong></p>
    </div>

    <!-- Loading state (no debería aparecer ya que asumimos conexión) -->
    <div v-if="isDetecting" class="loading-state">
      <div class="loading-spinner"></div>
      <p>Cargando información del vehículo...</p>
    </div>

    <!-- No generations detected -->
    <div v-else-if="!isDetecting && detectedGenerations.length === 0" class="no-generations">
      <div class="no-generations-content">
        <div class="warning-icon">⚠️</div>
        <h2>No se detectaron generaciones</h2>
        <p>Por favor ponga en contacto el vehículo y reintente la conexión con el vehículo.</p>
        <button @click="retryConnection" class="retry-btn">
          Volver a leer generaciones
        </button>
      </div>
    </div>

    <!-- Elementos duplicados directamente en la vista -->
    <template v-if="!isDetecting && detectedGenerations.length > 0 && !selectedGeneration">
      <div v-for="generation in detectedGenerations" :key="generation.id" class="duplicated-content">
          <!-- Header duplicado -->
          <div class="duplicated-header">
            <h3>{{ generation.familyLabel }}</h3>
            <div class="generation-badge">{{ generation.generation }}</div>
          </div>

          <!-- Botones de acción duplicados -->
          <div class="duplicated-actions">
            <button 
              @click="selectGeneration(generation)" 
              class="select-btn"
            >
              Catálogo de servicios
            </button>
            <button 
              @click="disconnectDevice" 
              class="disconnect-btn"
            >
              Ver dispositivo
            </button>
          </div>

          <!-- Contenido duplicado -->
          <div class="duplicated-body">
            <!-- Protocolos de comunicación -->
            <div class="info-section collapsible">
              <h4 @click="toggleSection('protocols')" class="collapsible-header">
                Protocolos Detectados
                <span class="collapse-icon">{{ collapsedSections.protocols ? '▼' : '▲' }}</span>
              </h4>
              <div v-show="!collapsedSections.protocols" class="collapsible-content">
                <div class="protocols">
                  <span 
                    v-for="protocol in generation.protocols" 
                    :key="protocol"
                    class="protocol-tag"
                  >
                    {{ protocol }}
                  </span>
                </div>
              </div>
            </div>

            <!-- ECU ID / Part number -->
            <div class="info-section collapsible">
              <h4 @click="toggleSection('ecuId')" class="collapsible-header">
                Identificación ECU
                <span class="collapse-icon">{{ collapsedSections.ecuId ? '▼' : '▲' }}</span>
              </h4>
              <div v-show="!collapsedSections.ecuId" class="collapsible-content">
                <p><strong>ECU ID:</strong> {{ generation.ecuId }}</p>
                <p><strong>Hardware ID:</strong> {{ generation.hardwareId }}</p>
              </div>
            </div>

            <!-- SW version / Calibration ID -->
            <div class="info-section collapsible">
              <h4 @click="toggleSection('versions')" class="collapsible-header">
                Versiones
                <span class="collapse-icon">{{ collapsedSections.versions ? '▼' : '▲' }}</span>
              </h4>
              <div v-show="!collapsedSections.versions" class="collapsible-content">
                <p><strong>SW Version:</strong> {{ generation.swVersion }}</p>
                <p><strong>Calibration ID:</strong> {{ generation.calibrationId }}</p>
              </div>
            </div>

            <!-- Tipos de memoria -->
            <div class="info-section collapsible">
              <h4 @click="toggleSection('memory')" class="collapsible-header">
                Memoria
                <span class="collapse-icon">{{ collapsedSections.memory ? '▼' : '▲' }}</span>
              </h4>
              <div v-show="!collapsedSections.memory" class="collapsible-content">
                <p><strong>Flash:</strong> {{ generation.memory.flash }}</p>
                <p><strong>EEPROM:</strong> {{ generation.memory.eeprom }}</p>
              </div>
            </div>

            <!-- Soporte de operaciones -->
            <div class="info-section collapsible">
              <h4 @click="toggleSection('operations')" class="collapsible-header">
                Operaciones Soportadas
                <span class="collapse-icon">{{ collapsedSections.operations ? '▼' : '▲' }}</span>
              </h4>
              <div v-show="!collapsedSections.operations" class="collapsible-content">
                <div class="capabilities">
                  <span 
                    v-for="capability in generation.capabilities" 
                    :key="capability"
                    class="capability-tag"
                    :class="{ 'supported': generation.supportedOperations.includes(capability) }"
                  >
                    {{ capability }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Requisitos de secuencia -->
            <div class="info-section collapsible">
              <h4 @click="toggleSection('requirements')" class="collapsible-header">
                Requisitos de Secuencia
                <span class="collapse-icon">{{ collapsedSections.requirements ? '▼' : '▲' }}</span>
              </h4>
              <div v-show="!collapsedSections.requirements" class="collapsible-content">
                <p><strong>Encendido:</strong> {{ generation.requirements.ignition }}</p>
                <p><strong>Voltaje:</strong> {{ generation.requirements.voltage }}</p>
              </div>
            </div>

            <!-- Seguridad / Protecciones -->
            <div class="info-section collapsible">
              <h4 @click="toggleSection('security')" class="collapsible-header">
                Seguridad
                <span class="collapse-icon">{{ collapsedSections.security ? '▼' : '▲' }}</span>
              </h4>
              <div v-show="!collapsedSections.security" class="collapsible-content">
                <p><strong>Seguridad:</strong> {{ generation.security.type }}</p>
                <p><strong>Inmovilizador:</strong> {{ generation.security.immobilizer }}</p>
              </div>
            </div>

            <!-- Información del Vehículo -->
            <div class="info-section vehicle-info collapsible">
              <h4 @click="toggleSection('vehicle')" class="collapsible-header">
                Información del Vehículo
                <span class="collapse-icon">{{ collapsedSections.vehicle ? '▼' : '▲' }}</span>
              </h4>
              <div v-show="!collapsedSections.vehicle" class="collapsible-content">
                <div class="vehicle-details">
                  <div class="vehicle-row">
                    <p><strong>VIN:</strong> {{ generation.vehicle.vin }}</p>
                    <p><strong>Marca:</strong> {{ generation.vehicle.make }}</p>
                  </div>
                  <div class="vehicle-row">
                    <p><strong>Modelo:</strong> {{ generation.vehicle.model }}</p>
                    <p><strong>Año:</strong> {{ generation.vehicle.year }}</p>
                  </div>
                  <div class="vehicle-row">
                    <p><strong>Motor:</strong> {{ generation.vehicle.engineCode }}</p>
                    <p><strong>Tipo:</strong> {{ generation.vehicle.engineType }}</p>
                  </div>
                  <div class="vehicle-row">
                    <p><strong>Transmisión:</strong> {{ generation.vehicle.transmission }}</p>
                    <p><strong>Combustible:</strong> {{ generation.vehicle.fuelType }}</p>
                  </div>
                  <div class="vehicle-row">
                    <p><strong>Kilometraje:</strong> {{ generation.vehicle.odometer }}</p>
                    <p><strong>Último Service:</strong> {{ generation.vehicle.lastServiceKm }}</p>
                  </div>
                  <div class="vehicle-row">
                    <p><strong>Carrocería:</strong> {{ generation.vehicle.bodyType }}</p>
                    <p><strong>Versión:</strong> {{ generation.vehicle.trim }}</p>
                  </div>
                  <div class="vehicle-row">
                    <p><strong>Color:</strong> {{ generation.vehicle.color }}</p>
                    <p><strong>VIN Check:</strong> {{ generation.vehicle.vinCheck }}</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- Protocolos y Hints - OCULTO TEMPORALMENTE -->
            <div v-if="false" class="info-section collapsible">
              <h4 @click="toggleSection('protocolsHint')" class="collapsible-header">
                Protocolos Detectados
                <span class="collapse-icon">{{ collapsedSections.protocolsHint ? '▼' : '▲' }}</span>
              </h4>
              <div v-show="!collapsedSections.protocolsHint" class="collapsible-content">
                <div class="protocols-hint">
                  <span 
                    v-for="protocol in generation.protocolsHint" 
                    :key="protocol"
                    class="protocol-tag"
                  >
                    {{ protocol }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Información adicional - OCULTO TEMPORALMENTE -->
            <div v-if="false" class="info-section collapsible">
              <h4 @click="toggleSection('additional')" class="collapsible-header">
                Información Adicional
                <span class="collapse-icon">{{ collapsedSections.additional ? '▼' : '▲' }}</span>
              </h4>
              <div v-show="!collapsedSections.additional" class="collapsible-content">
                <div class="additional-info">
                  <p><strong>Memoria:</strong> {{ generation.memoryHint }}</p>
                  <p><strong>Bootloader:</strong> {{ generation.bootloaderHint }}</p>
                  <p><strong>Voltaje:</strong> {{ generation.voltageHint }}</p>
                  <p><strong>Modelos Soportados:</strong> {{ generation.supportedModelsCount }}</p>
                  <p><strong>Paquetes Disponibles:</strong> {{ generation.examplePackagesCount }}</p>
                  <p v-if="generation.estimatedFlashTime"><strong>Tiempo Estimado:</strong> {{ generation.estimatedFlashTime }}</p>
                  <p v-if="generation.knownIssues" class="known-issues">
                    <strong>⚠️ Problemas Conocidos:</strong> {{ generation.knownIssues }}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>

    <!-- Generations detected -->
    <div v-else-if="!isDetecting && detectedGenerations.length > 0" class="generations-container">
      <h2 v-if="!selectedGeneration">Generación Detectada</h2>
      
      <!-- Estado: Generación no seleccionada (vista básica) -->
      <div v-if="!selectedGeneration" class="generations-carousel">
        <div 
          class="generations-wrapper"
          :style="{ transform: `translateX(-${currentGeneration * 100}%)` }"
          @touchstart="handleTouchStart"
          @touchmove="handleTouchMove"
          @touchend="handleTouchEnd"
        >
          <div 
            v-for="generation in detectedGenerations" 
            :key="generation.id"
            class="generation-card detailed-card"
          >
            <div class="card-header">
              <h3>{{ generation.familyLabel }}</h3>
              <div class="generation-badge">{{ generation.generation }}</div>
            </div>

            <!-- Botones de acción arriba -->
            <div class="card-actions-top">
              <button 
                @click="selectGeneration(generation)" 
                class="select-btn"
              >
                Catálogo de servicios
              </button>
              <button 
                @click="disconnectDevice" 
                class="disconnect-btn"
              >
                Ver dispositivo
              </button>
            </div>

            <div class="card-body">
              <!-- Protocolos de comunicación -->
              <div class="info-section">
                <h4>Protocolos de Comunicación</h4>
                <div class="protocols">
                  <span 
                    v-for="protocol in generation.protocols" 
                    :key="protocol"
                    class="protocol-tag"
                  >
                    {{ protocol }}
                  </span>
                </div>
              </div>

              <!-- ECU ID / Part number -->
              <div class="info-section">
                <h4>Identificación ECU</h4>
                <p><strong>ECU ID:</strong> {{ generation.ecuId }}</p>
                <p><strong>Hardware ID:</strong> {{ generation.hardwareId }}</p>
              </div>

              <!-- SW version / Calibration ID -->
              <div class="info-section">
                <h4>Versiones</h4>
                <p><strong>SW Version:</strong> {{ generation.swVersion }}</p>
                <p><strong>Calibration ID:</strong> {{ generation.calibrationId }}</p>
              </div>

              <!-- Tipos de memoria -->
              <div class="info-section">
                <h4>Memoria</h4>
                <p><strong>Flash:</strong> {{ generation.memory.flash }}</p>
                <p><strong>EEPROM:</strong> {{ generation.memory.eeprom }}</p>
              </div>

              <!-- Soporte de operaciones -->
              <div class="info-section">
                <h4>Operaciones Soportadas</h4>
                <div class="capabilities">
                  <span 
                    v-for="capability in generation.capabilities" 
                    :key="capability"
                    class="capability-tag"
                    :class="{ 'supported': generation.supportedOperations.includes(capability) }"
                  >
                    {{ capability }}
                  </span>
                </div>
              </div>

              <!-- Requisitos de secuencia -->
              <div class="info-section">
                <h4>Requisitos de Secuencia</h4>
                <p><strong>Encendido:</strong> {{ generation.requirements.ignition }}</p>
                <p><strong>Voltaje:</strong> {{ generation.requirements.voltage }}</p>
              </div>

              <!-- Seguridad / Protecciones -->
              <div class="info-section">
                <h4>Seguridad</h4>
                <p><strong>Seguridad:</strong> {{ generation.security.type }}</p>
                <p><strong>Inmovilizador:</strong> {{ generation.security.immobilizer }}</p>
              </div>

              <!-- Información del Vehículo -->
              <div class="info-section vehicle-info">
                <h4>Información del Vehículo</h4>
                <div class="vehicle-details">
                  <div class="vehicle-row">
                    <p><strong>VIN:</strong> {{ generation.vehicle.vin }}</p>
                    <p><strong>Marca:</strong> {{ generation.vehicle.make }}</p>
                  </div>
                  <div class="vehicle-row">
                    <p><strong>Modelo:</strong> {{ generation.vehicle.model }}</p>
                    <p><strong>Año:</strong> {{ generation.vehicle.year }}</p>
                  </div>
                  <div class="vehicle-row">
                    <p><strong>Motor:</strong> {{ generation.vehicle.engineCode }}</p>
                    <p><strong>Tipo:</strong> {{ generation.vehicle.engineType }}</p>
                  </div>
                  <div class="vehicle-row">
                    <p><strong>Transmisión:</strong> {{ generation.vehicle.transmission }}</p>
                    <p><strong>Combustible:</strong> {{ generation.vehicle.fuelType }}</p>
                  </div>
                  <div class="vehicle-row">
                    <p><strong>Kilometraje:</strong> {{ generation.vehicle.odometer }}</p>
                    <p><strong>Último Service:</strong> {{ generation.vehicle.lastServiceKm }}</p>
                  </div>
                  <div class="vehicle-row">
                    <p><strong>Carrocería:</strong> {{ generation.vehicle.bodyType }}</p>
                    <p><strong>Versión:</strong> {{ generation.vehicle.trim }}</p>
                  </div>
                  <div class="vehicle-row">
                    <p><strong>Color:</strong> {{ generation.vehicle.color }}</p>
                    <p><strong>VIN Check:</strong> {{ generation.vehicle.vinCheck }}</p>
                  </div>
                </div>
              </div>

              <!-- Protocolos y Hints -->
              <div class="info-section">
                <h4>Protocolos Detectados</h4>
                <div class="protocols-hint">
                  <span 
                    v-for="protocol in generation.protocolsHint" 
                    :key="protocol"
                    class="protocol-tag"
                  >
                    {{ protocol }}
                  </span>
                </div>
              </div>

              <!-- Información adicional -->
              <div class="info-section">
                <div class="additional-info">
                  <p><strong>Memoria:</strong> {{ generation.memoryHint }}</p>
                  <p><strong>Bootloader:</strong> {{ generation.bootloaderHint }}</p>
                  <p><strong>Voltaje:</strong> {{ generation.voltageHint }}</p>
                  <p><strong>Modelos Soportados:</strong> {{ generation.supportedModelsCount }}</p>
                  <p><strong>Paquetes Disponibles:</strong> {{ generation.examplePackagesCount }}</p>
                  <p v-if="generation.estimatedFlashTime"><strong>Tiempo Estimado:</strong> {{ generation.estimatedFlashTime }}</p>
                  <p v-if="generation.knownIssues" class="known-issues">
                    <strong>⚠️ Problemas Conocidos:</strong> {{ generation.knownIssues }}
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>

        <!-- Navigation dots -->
        <div v-if="false" class="carousel-dots">
          <span 
            v-for="(generation, index) in detectedGenerations" 
            :key="index"
            class="dot"
            :class="{ active: currentGeneration === index }"
            @click="currentGeneration = index"
          ></span>
        </div>
      </div>

      <!-- Estado: Generación seleccionada (vista detallada) -->
      <div v-else class="selected-generation-view">
        <div class="selected-header">
          <h3>{{ selectedGeneration.generationLabel }} - Conectado</h3>
        </div>

        <!-- Botones de la generación seleccionada -->
        <div class="selected-actions-top">
          <button @click="disconnectGeneration" class="disconnect-btn">
            Desconectar esta Generación
          </button>
          <button @click="selectSoftwareVersion" class="select-software-btn">
            Seleccionar la versión de software a instalar
          </button>
        </div>

        <div class="generation-card detailed-card">
          <div class="card-header">
            <h3>{{ selectedGeneration.familyLabel }}</h3>
            <div class="generation-badge">{{ selectedGeneration.generation }}</div>
          </div>

          <div class="card-body">
            <!-- Protocolos de comunicación -->
            <div class="info-section">
              <h4>Protocolos de Comunicación</h4>
              <div class="protocols">
                <span 
                  v-for="protocol in selectedGeneration.protocols" 
                  :key="protocol"
                  class="protocol-tag"
                >
                  {{ protocol }}
                </span>
              </div>
            </div>

            <!-- ECU ID / Part number -->
            <div class="info-section">
              <h4>Identificación ECU</h4>
              <p><strong>ECU ID:</strong> {{ selectedGeneration.ecuId }}</p>
              <p><strong>Hardware ID:</strong> {{ selectedGeneration.hardwareId }}</p>
            </div>

            <!-- SW version / Calibration ID -->
            <div class="info-section">
              <h4>Versiones</h4>
              <p><strong>SW Version:</strong> {{ selectedGeneration.swVersion }}</p>
              <p><strong>Calibration ID:</strong> {{ selectedGeneration.calibrationId }}</p>
            </div>

            <!-- Tipos de memoria -->
            <div class="info-section">
              <h4>Memoria</h4>
              <p><strong>Flash:</strong> {{ selectedGeneration.memory.flash }}</p>
              <p><strong>EEPROM:</strong> {{ selectedGeneration.memory.eeprom }}</p>
            </div>

            <!-- Soporte de operaciones -->
            <div class="info-section">
              <h4>Operaciones Soportadas</h4>
              <div class="capabilities">
                <span 
                  v-for="capability in selectedGeneration.capabilities" 
                  :key="capability"
                  class="capability-tag"
                  :class="{ 'supported': selectedGeneration.supportedOperations.includes(capability) }"
                >
                  {{ capability }}
                </span>
              </div>
            </div>

            <!-- Requisitos de secuencia -->
            <div class="info-section">
              <h4>Requisitos de Secuencia</h4>
              <p><strong>Encendido:</strong> {{ selectedGeneration.requirements.ignition }}</p>
              <p><strong>Voltaje:</strong> {{ selectedGeneration.requirements.voltage }}</p>
            </div>

            <!-- Seguridad / Protecciones -->
            <div class="info-section">
              <h4>Seguridad</h4>
              <p><strong>Seguridad:</strong> {{ selectedGeneration.security.type }}</p>
              <p><strong>Inmovilizador:</strong> {{ selectedGeneration.security.immobilizer }}</p>
            </div>

            <!-- Información del Vehículo -->
            <div class="info-section vehicle-info">
              <h4>Información del Vehículo</h4>
              <div class="vehicle-details">
                <div class="vehicle-row">
                  <p><strong>VIN:</strong> {{ selectedGeneration.vehicle.vin }}</p>
                  <p><strong>Marca:</strong> {{ selectedGeneration.vehicle.make }}</p>
                </div>
                <div class="vehicle-row">
                  <p><strong>Modelo:</strong> {{ selectedGeneration.vehicle.model }}</p>
                  <p><strong>Año:</strong> {{ selectedGeneration.vehicle.year }}</p>
                </div>
                <div class="vehicle-row">
                  <p><strong>Motor:</strong> {{ selectedGeneration.vehicle.engineCode }}</p>
                  <p><strong>Tipo:</strong> {{ selectedGeneration.vehicle.engineType }}</p>
                </div>
                <div class="vehicle-row">
                  <p><strong>Transmisión:</strong> {{ selectedGeneration.vehicle.transmission }}</p>
                  <p><strong>Combustible:</strong> {{ selectedGeneration.vehicle.fuelType }}</p>
                </div>
                <div class="vehicle-row">
                  <p><strong>Kilometraje:</strong> {{ selectedGeneration.vehicle.odometer }}</p>
                  <p><strong>Último Service:</strong> {{ selectedGeneration.vehicle.lastServiceKm }}</p>
                </div>
                <div class="vehicle-row">
                  <p><strong>Carrocería:</strong> {{ selectedGeneration.vehicle.bodyType }}</p>
                  <p><strong>Versión:</strong> {{ selectedGeneration.vehicle.trim }}</p>
                </div>
                <div class="vehicle-row">
                  <p><strong>País:</strong> {{ selectedGeneration.vehicle.registrationCountry }}</p>
                  <p><strong>Patente:</strong> {{ selectedGeneration.vehicle.plateNumber }}</p>
                </div>
                <div class="vehicle-options">
                  <p><strong>Opciones:</strong></p>
                  <div class="options-tags">
                    <span 
                      v-for="option in selectedGeneration.vehicle.vehicleOptions" 
                      :key="option"
                      class="option-tag"
                    >
                      {{ option }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useDeviceStore } from '../stores/device'

export default {
  name: 'VehicleConnection',
  setup() {
    const router = useRouter()
    const isDetecting = ref(true)
    const currentGeneration = ref(0)
    const detectedGenerations = ref([])
    const selectedGeneration = ref(null)
    
    // Detectar si el vehículo ya está conectado (usando connectivityState)
    const isVehicleAlreadyConnected = computed(() => {
      const connectivityState = localStorage.getItem('connectivityState')
      if (!connectivityState) return false
      
      try {
        const state = JSON.parse(connectivityState)
        return state.vehicleData && state.vehicleData !== null
      } catch (error) {
        console.error('Error parsing connectivity state:', error)
        return false
      }
    })
    
    // Obtener información del vehículo ya conectado (desde connectivityState)
    const existingVehicleInfo = computed(() => {
      const connectivityState = localStorage.getItem('connectivityState')
      console.log('VehicleConnection: connectivityState raw:', connectivityState)
      
      if (!connectivityState) {
        console.log('VehicleConnection: No connectivityState found')
        return null
      }
      
      try {
        const state = JSON.parse(connectivityState)
        console.log('VehicleConnection: parsed state:', state)
        console.log('VehicleConnection: vehicleData:', state.vehicleData)
        console.log('VehicleConnection: flashboxData:', state.flashboxData)
        
        if (!state.vehicleData || !state.flashboxData) {
          console.log('VehicleConnection: Missing vehicleData or flashboxData')
          return null
        }
        
        const result = {
          chassis: state.vehicleData.vin,
          generation: state.flashboxData.generation,
          selectedGeneration: state.flashboxData
        }
        
        console.log('VehicleConnection: returning existingVehicleInfo:', result)
        return result
      } catch (error) {
        console.error('VehicleConnection: Error parsing connectivity state:', error)
        return null
      }
    })
    
    // Estado para secciones collapsibles (todas cerradas por defecto)
    const collapsedSections = ref({
      protocols: true,
      ecuId: true,
      versions: true,
      memory: true,
      operations: true,
      requirements: true,
      security: true,
      vehicle: true,
      protocolsHint: true,
      additional: true
    })

    // Mock data for detected generations
    const mockGenerations = [
      {
        id: 'gen1',
        // Información básica de detección
        generationLabel: 'Marelli-Gen3',
        confidence: 0.92,
        shortDescription: 'Bootloader fingerprint match; probable UDS/ISO-TP',
        capabilityHints: {
          canReadoutHint: 'likely',
          canFlashHint: 'likely',
          supportsRollbackHint: 'likely'
        },
        riskLevel: 'low',
        protocolsHint: ['CAN', 'UDS'],
        recommendedAction: 'select',
        securityHint: 'seedKeyRequired',
        memoryHint: 'eMMC ~512MB',
        bootloaderHint: 'BSL-v1',
        voltageHint: '12.0-13.5V',
        supportedModelsCount: 15,
        examplePackagesCount: 8,
        partialEcuIdHints: 'ME17...',
        lastTestedFirmware: 'v3.12.4',
        knownIssues: null,
        estimatedFlashTime: '~3 min',
        docsLink: '/docs/marelli-gen3',
        
        // Información detallada (solo cuando está seleccionada)
        generation: 'Gen2',
        familyLabel: 'Marelli-Gen3',
        protocols: ['CAN (ISO 11898)', 'UDS (ISO 14229)'],
        ecuId: 'ME17.9.7',
        hardwareId: 'v2.1',
        swVersion: '3.12.4',
        calibrationId: '2025A',
        memory: {
          flash: 'eMMC 512MB',
          eeprom: 'EEPROM offsets, address map'
        },
        capabilities: ['supports_readout', 'supports_flash', 'supports_rollback'],
        supportedOperations: ['supports_readout', 'supports_flash', 'supports_rollback'],
        requirements: {
          ignition: 'IGN ON required',
          voltage: '12.0–13.5V'
        },
        security: {
          type: 'seed/key required',
          immobilizer: 'immobilizer linked'
        },
        // Información del vehículo
        vehicle: {
          vin: '1HGBH41JXMN109186',
          make: 'Volkswagen',
          model: 'Golf',
          year: '2020',
          engineCode: '2.0 TSI',
          engineType: 'Turbocharged Gasoline',
          transmission: 'Manual 6-speed',
          fuelType: 'Gasolina',
          odometer: '45,230 km',
          bodyType: 'Hatchback',
          trim: 'Comfortline',
          registrationCountry: 'Argentina',
          plateNumber: 'ABC123',
          lastServiceKm: '42,000 km',
          vehicleOptions: ['Navigation', 'Leather Seats', 'Sunroof']
        }
      },
      {
        id: 'gen2',
        // Información básica de detección
        generationLabel: 'Bosch-ME17',
        confidence: 0.78,
        shortDescription: 'Partial UDS response; K-Line detected',
        capabilityHints: {
          canReadoutHint: 'likely',
          canFlashHint: 'unknown',
          supportsRollbackHint: 'unlikely'
        },
        riskLevel: 'medium',
        protocolsHint: ['CAN', 'K-Line'],
        recommendedAction: 'select',
        securityHint: 'oemLocked',
        memoryHint: 'eMMC ~1GB',
        bootloaderHint: 'ISP-accessible',
        voltageHint: '12.0-14.0V',
        supportedModelsCount: 8,
        examplePackagesCount: 3,
        partialEcuIdHints: 'ME17...',
        lastTestedFirmware: 'v3.13.1',
        knownIssues: 'NO DPF disable package for this gen',
        estimatedFlashTime: '~5 min',
        docsLink: '/docs/bosch-me17',
        
        // Información detallada (solo cuando está seleccionada)
        generation: 'Gen3',
        familyLabel: 'Bosch-ME17',
        protocols: ['CAN (ISO 11898)', 'K-Line (ISO 9141)'],
        ecuId: 'ME17.9.8',
        hardwareId: 'v2.2',
        swVersion: '3.13.1',
        calibrationId: '2025B',
        memory: {
          flash: 'eMMC 1GB',
          eeprom: 'EEPROM offsets, address map'
        },
        capabilities: ['supports_readout', 'supports_flash', 'supports_rollback'],
        supportedOperations: ['supports_readout', 'supports_flash'],
        requirements: {
          ignition: 'IGN ON required',
          voltage: '12.0–14.0V'
        },
        security: {
          type: 'OEM lock',
          immobilizer: 'immobilizer linked'
        },
        // Información del vehículo
        vehicle: {
          vin: '1HGBH41JXMN109187',
          make: 'Audi',
          model: 'A3',
          year: '2021',
          engineCode: '1.4 TFSI',
          engineType: 'Turbocharged Gasoline',
          transmission: 'Automatic 7-speed',
          fuelType: 'Gasolina',
          odometer: '32,150 km',
          bodyType: 'Sedan',
          trim: 'Premium',
          registrationCountry: 'Argentina',
          plateNumber: 'XYZ789',
          lastServiceKm: '30,000 km',
          vehicleOptions: ['Quattro', 'Virtual Cockpit', 'B&O Sound']
        }
      }
    ]

    const simulateDetection = () => {
      // Simulate detection process
      console.log('🔍 Iniciando detección de vehículo...')
      setTimeout(() => {
        isDetecting.value = false
        
        // 50% probabilidad de detectar generaciones, 50% de no detectar (para pruebas)
        const randomValue = Math.random()
        const detectionSuccess = randomValue < 0.5
        
        console.log(`🎲 Valor aleatorio: ${randomValue.toFixed(3)} - Éxito: ${detectionSuccess}`)
        
        if (detectionSuccess) {
          // Mostrar una generación aleatoria (50% de las veces)
          const randomGen = Math.random() > 0.5 ? mockGenerations[0] : mockGenerations[1]
          detectedGenerations.value = [randomGen]
          
          // Guardar estado de conexión del vehículo
          localStorage.setItem('vehicle-connected', 'true')
          localStorage.setItem('vehicle-chassis', randomGen.vehicle.vin)
          localStorage.setItem('vehicle-generation', randomGen.generation)
          localStorage.setItem('selected-generation', JSON.stringify(randomGen))
          
          // Disparar evento de conexión del vehículo
          window.dispatchEvent(new CustomEvent('vehicle-connected', { 
            detail: { 
              chassis: randomGen.vehicle.vin,
              make: randomGen.vehicle.make,
              model: randomGen.vehicle.model,
              year: randomGen.vehicle.year
            } 
          }))
          
          console.log('✅ Vehículo detectado:', randomGen.vehicle.vin)
        } else {
          // No detectar generaciones (50% de las veces)
          detectedGenerations.value = []
          
          // Limpiar estado de conexión del vehículo
          localStorage.removeItem('vehicle-connected')
          localStorage.removeItem('vehicle-chassis')
          localStorage.removeItem('vehicle-generation')
          localStorage.removeItem('selected-generation')
          
          // Disparar evento de desconexión del vehículo
          window.dispatchEvent(new CustomEvent('vehicle-disconnected'))
          
          console.log('❌ No se detectaron generaciones del vehículo')
        }
      }, 3000)
    }

    const retryConnection = () => {
      isDetecting.value = true
      detectedGenerations.value = []
      simulateDetection()
    }

    const selectGeneration = (generation) => {
      // Store selected generation for next step
      localStorage.setItem('selected-generation', JSON.stringify(generation))
      // Navigate directly to firmware selection
      router.push('/firmware-selection')
    }

    const disconnectDevice = () => {
      // Navegar a NewHome para ver el dispositivo
      router.push('/newhome')
    }

    const toggleSection = (sectionName) => {
      collapsedSections.value[sectionName] = !collapsedSections.value[sectionName]
    }

    const connectToGeneration = () => {
      // Navigate to firmware selection after connecting
      router.push('/firmware-selection')
    }

    const backToSelection = () => {
      selectedGeneration.value = null
    }

    const disconnectGeneration = () => {
      selectedGeneration.value = null
      // Opcional: limpiar localStorage si es necesario
      localStorage.removeItem('selected-generation')
    }

    const selectSoftwareVersion = () => {
      // Navegar a la selección de firmware/software
      router.push('/firmware-selection')
    }

    // Helper functions for styling and text
    const getConfidenceClass = (confidence) => {
      if (confidence >= 0.8) return 'high-confidence'
      if (confidence >= 0.6) return 'medium-confidence'
      return 'low-confidence'
    }

    const getRiskClass = (riskLevel) => {
      return `risk-${riskLevel}`
    }

    const getRiskText = (riskLevel) => {
      const texts = {
        low: 'Bajo',
        medium: 'Medio',
        high: 'Alto'
      }
      return texts[riskLevel] || riskLevel
    }

    const getHintClass = (hint) => {
      return `hint-${hint}`
    }

    const getHintText = (hint) => {
      const texts = {
        likely: 'Probable',
        unknown: 'Desconocido',
        unlikely: 'Improbable'
      }
      return texts[hint] || hint
    }

    const getActionText = (action) => {
      const texts = {
        select: 'Seleccionar',
        detectMore: 'Detectar Más',
        notRecommended: 'No Recomendado'
      }
      return texts[action] || action
    }

    // Touch events for carousel (only when not selected)
    const touchStartX = ref(0)
    const touchEndX = ref(0)

    const handleTouchStart = (e) => {
      if (selectedGeneration.value) return
      touchStartX.value = e.touches[0].clientX
    }

    const handleTouchMove = (e) => {
      if (selectedGeneration.value) return
      e.preventDefault()
    }

    const handleTouchEnd = (e) => {
      if (selectedGeneration.value) return
      touchEndX.value = e.changedTouches[0].clientX
      handleSwipe()
    }

    const handleSwipe = () => {
      const swipeThreshold = 50
      const diff = touchStartX.value - touchEndX.value

      if (Math.abs(diff) > swipeThreshold) {
        if (diff > 0) {
          // Swipe left - next generation
          if (currentGeneration.value < detectedGenerations.value.length - 1) {
            currentGeneration.value++
          }
        } else {
          // Swipe right - previous generation
          if (currentGeneration.value > 0) {
            currentGeneration.value--
          }
        }
      }
    }

    onMounted(() => {
      // VehicleConnection solo aparece si el vehículo está conectado
      // Por lo tanto, siempre asumimos que está conectado y cargamos desde connectivityState
      console.log('🚗 VehicleConnection: Cargando información del vehículo conectado...')
      isDetecting.value = false
      
      // Cargar información desde connectivityState
      const existingInfo = existingVehicleInfo.value
      if (existingInfo && existingInfo.selectedGeneration) {
        detectedGenerations.value = [existingInfo.selectedGeneration]
        console.log('✅ Información del vehículo cargada desde connectivityState:', existingInfo.chassis)
        console.log('📊 Datos del vehículo:', existingInfo.selectedGeneration)
      } else {
        console.error('❌ No se pudo cargar la información del vehículo desde connectivityState')
        // Redirigir a NewHome si no hay información
        window.location.href = '/newhome'
      }
    })

    return {
      isDetecting,
      currentGeneration,
      detectedGenerations,
      selectedGeneration,
      isVehicleAlreadyConnected,
      existingVehicleInfo,
      collapsedSections,
      retryConnection,
      selectGeneration,
      disconnectDevice,
      toggleSection,
      connectToGeneration,
      backToSelection,
      disconnectGeneration,
      selectSoftwareVersion,
      getConfidenceClass,
      getRiskClass,
      getRiskText,
      getHintClass,
      getHintText,
      getActionText,
      handleTouchStart,
      handleTouchMove,
      handleTouchEnd
    }
  }
}
</script>

<style scoped>
.vehicle-connection {
  min-height: 100vh;
  background: #000;
  color: #fff;
  padding: 2rem 1rem;
}

.header {
  text-align: center;
  margin-bottom: 2rem;
}

.header h1 {
  font-size: 2rem;
  margin-bottom: 0.5rem;
  color: #fff;
}

.header p {
  color: #888;
  font-size: 0.8rem;
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  text-align: center;
}

.loading-spinner {
  width: 50px;
  height: 50px;
  border: 3px solid #333;
  border-top: 3px solid #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.no-generations {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 400px;
}

.no-generations-content {
  text-align: center;
  max-width: 400px;
  padding: 2rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.warning-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.no-generations-content h2 {
  color: #fff;
  margin-bottom: 1rem;
  font-size: 1.5rem;
}

.no-generations-content p {
  color: #888;
  margin-bottom: 2rem;
  line-height: 1.5;
}

.retry-btn {
  background: #3b82f6;
  color: white;
  border: none;
  padding: 0.75rem 2rem;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  transition: background 0.3s ease;
}

.retry-btn:hover {
  background: #2563eb;
}

.generations-container h2 {
  text-align: center;
  margin-bottom: 2rem;
  color: #fff;
  font-size: 1.2rem;
}

.generations-carousel {
  position: relative;
  overflow: hidden;
  max-width: 600px;
  margin: 0 auto;
}

.generations-wrapper {
  display: flex;
  transition: transform 0.3s ease;
}

.generation-card {
  min-width: 100%;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  padding: 1.5rem;
  margin: 0 0.5rem;
  backdrop-filter: blur(10px);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid rgba(0, 0, 0, 0.2);
}

.card-actions-top {
  display: flex;
  justify-content: center;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
}

.card-header h3 {
  color: #1f2937;
  font-size: 1.25rem;
  margin: 0;
  font-weight: 700;
  text-shadow: 0 1px 2px rgba(255, 255, 255, 0.3);
}

.generation-badge {
  background: #3b82f6;
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.875rem;
  font-weight: 600;
}

.card-body {
  margin-bottom: 1.5rem;
}

.info-section {
  margin-bottom: 1.25rem;
}

.info-section h4 {
  color: #60a5fa;
  font-size: 1rem;
  margin-bottom: 0.5rem;
  font-weight: 600;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
}

.info-section p {
  color: #ccc;
  margin: 0.25rem 0;
  font-size: 0.9rem;
}

.protocols {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.protocol-tag {
  background: rgba(59, 130, 246, 0.2);
  color: #3b82f6;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.8rem;
  border: 1px solid rgba(59, 130, 246, 0.3);
}

.capabilities {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.capability-tag {
  background: rgba(107, 114, 128, 0.2);
  color: #9ca3af;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.8rem;
  border: 1px solid rgba(107, 114, 128, 0.3);
}

.capability-tag.supported {
  background: rgba(16, 185, 129, 0.2);
  color: #10b981;
  border-color: rgba(16, 185, 129, 0.3);
}

.card-footer {
  text-align: center;
  padding-top: 1rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.select-btn {
  background: #3b82f6;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-size: 0.9rem;
  cursor: pointer;
  transition: background 0.3s ease;
  flex: 1;
}

.select-btn:hover {
  background: #2563eb;
}

.disconnect-btn {
  background: #ef4444;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-size: 0.9rem;
  cursor: pointer;
  transition: background 0.3s ease;
  flex: 1;
}

.disconnect-btn:hover {
  background: #dc2626;
}

.carousel-dots {
  display: flex;
  justify-content: center;
  gap: 0.5rem;
  margin-top: 1.5rem;
}

.dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.3);
  cursor: pointer;
  transition: background 0.3s ease;
}

.dot.active {
  background: #3b82f6;
}

/* Estilos para información del vehículo */
.vehicle-info {
  border-top: 2px solid rgba(59, 130, 246, 0.3);
  padding-top: 1rem;
  margin-top: 1rem;
}

.vehicle-details {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.vehicle-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.vehicle-row p {
  margin: 0.25rem 0;
  font-size: 0.85rem;
}

.vehicle-options {
  margin-top: 0.5rem;
}

.vehicle-options p {
  margin-bottom: 0.5rem;
  font-size: 0.9rem;
}

.options-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.option-tag {
  background: rgba(16, 185, 129, 0.2);
  color: #10b981;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.75rem;
  border: 1px solid rgba(16, 185, 129, 0.3);
}

/* Estilos para vista básica vs detallada */
.basic-card {
  max-height: 80vh;
  overflow-y: auto;
}

.detailed-card {
  max-height: 90vh;
  overflow-y: auto;
}

.selected-generation-view {
  max-width: 800px;
  margin: 0 auto;
}

.selected-header {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 1.5rem;
  padding: 1rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.back-btn {
  background: transparent;
  color: #3b82f6;
  border: 1px solid #3b82f6;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.back-btn:hover {
  background: #3b82f6;
  color: white;
}

.selected-header h3 {
  color: #fff;
  margin: 0;
  font-size: 1.25rem;
}

/* Confidence badges */
.confidence-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.875rem;
  font-weight: 600;
}

.high-confidence {
  background: rgba(16, 185, 129, 0.2);
  color: #10b981;
  border: 1px solid rgba(16, 185, 129, 0.3);
}

.medium-confidence {
  background: rgba(245, 158, 11, 0.2);
  color: #f59e0b;
  border: 1px solid rgba(245, 158, 11, 0.3);
}

.low-confidence {
  background: rgba(239, 68, 68, 0.2);
  color: #ef4444;
  border: 1px solid rgba(239, 68, 68, 0.3);
}

/* Risk badges */
.risk-level {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.risk-label {
  color: #ccc;
  font-size: 0.9rem;
}

.risk-badge {
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.8rem;
  font-weight: 600;
}

.risk-low {
  background: rgba(16, 185, 129, 0.2);
  color: #10b981;
  border: 1px solid rgba(16, 185, 129, 0.3);
}

.risk-medium {
  background: rgba(245, 158, 11, 0.2);
  color: #f59e0b;
  border: 1px solid rgba(245, 158, 11, 0.3);
}

.risk-high {
  background: rgba(239, 68, 68, 0.2);
  color: #ef4444;
  border: 1px solid rgba(239, 68, 68, 0.3);
}

/* Capability hints */
.capability-hints {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.hint-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.hint-label {
  color: #ccc;
  font-size: 0.9rem;
}

.hint-value {
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.8rem;
  font-weight: 600;
}

.hint-likely {
  background: rgba(16, 185, 129, 0.2);
  color: #10b981;
  border: 1px solid rgba(16, 185, 129, 0.3);
}

.hint-unknown {
  background: rgba(107, 114, 128, 0.2);
  color: #9ca3af;
  border: 1px solid rgba(107, 114, 128, 0.3);
}

.hint-unlikely {
  background: rgba(239, 68, 68, 0.2);
  color: #ef4444;
  border: 1px solid rgba(239, 68, 68, 0.3);
}

/* Short description */
.short-description {
  color: #e5e7eb;
  font-style: italic;
  font-size: 0.9rem;
  line-height: 1.4;
  margin: 0;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
}

/* Additional info */
.additional-info {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.additional-info p {
  margin: 0.25rem 0;
  font-size: 0.85rem;
}

.known-issues {
  color: #f59e0b !important;
  background: rgba(245, 158, 11, 0.1);
  padding: 0.5rem;
  border-radius: 4px;
  border: 1px solid rgba(245, 158, 11, 0.2);
}

/* Action buttons */

.disconnect-btn {
  background: #ef4444;
  color: white;
  border: none;
  padding: 0.75rem 2rem;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  transition: background 0.3s ease;
  width: 100%;
}

.disconnect-btn:hover {
  background: #dc2626;
}

.footer-buttons {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.select-software-btn {
  background: #10b981;
  color: white;
  border: none;
  padding: 0.75rem 2rem;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  transition: background 0.3s ease;
  width: 100%;
}

.select-software-btn:hover {
  background: #059669;
}

/* Responsive */
@media (max-width: 768px) {
  .vehicle-connection {
    padding: 1rem 0.5rem;
  }
  
  .header h1 {
    font-size: 1.5rem;
  }
  
  .generation-card {
    padding: 1rem;
  }
  
  .card-header h3 {
    font-size: 1.1rem;
  }
  
  .info-section h4 {
    font-size: 0.9rem;
  }
  
  .info-section p {
    font-size: 0.85rem;
  }
  
  .vehicle-row {
    grid-template-columns: 1fr;
    gap: 0.5rem;
  }
  
  .vehicle-row p {
    font-size: 0.8rem;
  }
  
  .option-tag {
    font-size: 0.7rem;
  }
  
  .footer-buttons {
    gap: 0.75rem;
  }
  
  .select-software-btn,
  .disconnect-btn {
    font-size: 0.9rem;
    padding: 0.6rem 1.5rem;
  }
}

/* Estilos para elementos duplicados */
.duplicated-content {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 15px;
  padding: 2rem;
  margin-bottom: 2rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
}

.duplicated-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  padding: 1rem;
  background: white;
  border-radius: 10px;
  width: 100%;
}

.duplicated-header h3 {
  color: #000000;
  font-size: 1.5rem;
  margin: 0;
  font-weight: 700;
}

.duplicated-actions {
  display: flex;
  justify-content: center;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
}

.duplicated-body {
  color: #374151;
}

.duplicated-body .info-section {
  margin-bottom: 1.5rem;
  padding: 1rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.duplicated-body .info-section h4 {
  color: #ffffff;
  font-size: 1.1rem;
  margin-bottom: 0.75rem;
  font-weight: 600;
}

.duplicated-body .info-section p {
  margin-bottom: 0.5rem;
  color: #6b7280;
  font-size: 0.9rem;
}

.duplicated-body .info-section strong {
  color: #e5e7eb;
  font-weight: 600;
}

.duplicated-body .protocols {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.duplicated-body .protocol-tag {
  background: #3b82f6;
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.875rem;
  font-weight: 500;
}

.duplicated-body .capabilities {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.duplicated-body .capability-tag {
  background: #6b7280;
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.875rem;
  font-weight: 500;
}

.duplicated-body .capability-tag.supported {
  background: #10b981;
}

.duplicated-body .vehicle-details {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.duplicated-body .vehicle-row {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
}

.duplicated-body .vehicle-row p {
  flex: 1;
  margin-bottom: 0;
}

.duplicated-body .additional-info p {
  margin-bottom: 0.5rem;
}

.duplicated-body .known-issues {
  color: #f59e0b;
  background: rgba(245, 158, 11, 0.1);
  padding: 0.5rem;
  border-radius: 5px;
  border: 1px solid rgba(245, 158, 11, 0.3);
}

/* Estilos para elementos collapsibles */
.collapsible-header {
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
  user-select: none;
  transition: all 0.2s ease;
}

.collapsible-header:hover {
  opacity: 0.8;
}

.collapse-icon {
  font-size: 0.8rem;
  transition: transform 0.2s ease;
}

.collapsible-content {
  margin-top: 0.75rem;
}
</style>
