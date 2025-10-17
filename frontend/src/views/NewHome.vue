<template>
  <div class="new-home" style="padding: 1rem 2.5rem;">
    <div class="header">
      <h1>Flashbox</h1>
      <p>Empareja la app con el dispositivo</p>
    </div>

    <!-- Estado conectado (solo si ya está conectado) -->
    <div v-if="isCurrentlyConnected && connectedStateData" class="connected-state">
      <div class="connected-header">
        <div class="device-status">
          <span class="status-label">Dispositivo:</span>
          <span class="status-value">{{ connectedStateData.flashboxData.deviceId }}</span>
        </div>
        <div class="device-status">
          <span class="status-label">Generación:</span>
          <span class="status-value">{{ connectedStateData.flashboxData.generationLabel }}</span>
        </div>
      </div>

      <!-- Información del dispositivo Flashbox -->
      <div class="device-info-card collapsible">
        <h4 class="card-title collapsible-header" @click="toggleSection('connectedFlashbox')">
          Flashbox
          <span class="collapse-icon">{{ collapsedSections.connectedFlashbox ? '▼' : '▲' }}</span>
        </h4>
        <div v-show="!collapsedSections.connectedFlashbox" class="collapsible-content">
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">Device ID:</span>
              <span class="info-value">{{ connectedStateData.flashboxData.deviceId }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Familia:</span>
              <span class="info-value">{{ connectedStateData.flashboxData.generationLabel }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Generación:</span>
              <span class="info-value">{{ connectedStateData.flashboxData.generation }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">ECU ID:</span>
              <span class="info-value">{{ connectedStateData.flashboxData.ecuId }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Información del vehículo (si hay datos del vehículo) -->
      <div v-if="connectedStateData.vehicleData && connectedStateData.vehicleData !== null" class="vehicle-info-card collapsible">
        <h4 class="collapsible-header" @click="toggleSection('connectedVehicle')">
          Información del Vehículo
          <span class="collapse-icon">{{ collapsedSections.connectedVehicle ? '▼' : '▲' }}</span>
        </h4>
        <div v-show="!collapsedSections.connectedVehicle" class="collapsible-content">
          <div class="vehicle-details">
            <div class="vehicle-row">
              <p><strong>VIN:</strong> {{ connectedStateData.vehicleData.vin }}</p>
              <p><strong>Marca:</strong> {{ connectedStateData.vehicleData.make }}</p>
            </div>
            <div class="vehicle-row">
              <p><strong>Modelo:</strong> {{ connectedStateData.vehicleData.model }}</p>
              <p><strong>Año:</strong> {{ connectedStateData.vehicleData.year }}</p>
            </div>
            <div class="vehicle-row">
              <p><strong>Motor:</strong> {{ connectedStateData.vehicleData.engineCode }}</p>
              <p><strong>Combustible:</strong> {{ connectedStateData.vehicleData.fuelType }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Información de créditos -->
      <div v-if="connectedStateData.mongoData" class="device-info-card collapsible">
        <h4 class="card-title collapsible-header" @click="toggleSection('connectedCredits')">
          Crédito en Dispositivo
          <span class="collapse-icon">{{ collapsedSections.connectedCredits ? '▼' : '▲' }}</span>
        </h4>
        <div v-show="!collapsedSections.connectedCredits" class="collapsible-content">
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">Serial Number:</span>
              <span class="info-value">{{ connectedStateData.mongoData.serialNumber }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Estado:</span>
              <span class="info-value">{{ connectedStateData.mongoData.status }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Créditos:</span>
              <span class="info-value">{{ connectedStateData.mongoData.availableCredits }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Botón de desconexión -->
      <div class="action-buttons">
        <button @click="disconnectDevice" class="action-btn disconnect-btn">
          Desconectar Dispositivo
        </button>
        <button @click="goToFirmwareSelection" class="action-btn primary">
          Catálogo de Servicios
        </button>
      </div>

      <!-- JSON del dispositivo Flashbox (Primer JSON) -->
      <div class="json-section collapsible">
        <h4 @click="toggleSection('flashboxJson')" class="collapsible-header">
          Datos Técnicos Flashbox
          <span class="collapse-icon">{{ collapsedSections.flashboxJson ? '▼' : '▲' }}</span>
        </h4>
        <div v-show="!collapsedSections.flashboxJson" class="collapsible-content">
          <pre class="json-display">{{ JSON.stringify(connectedStateData.flashboxData, null, 2) }}</pre>
        </div>
      </div>

      <!-- JSON de MongoDB Device (Segundo JSON) -->
      <div v-if="connectedStateData.mongoData" class="json-section collapsible">
        <h4 @click="toggleSection('mongoJson')" class="collapsible-header">
          Datos Administ. Flashbox
          <span class="collapse-icon">{{ collapsedSections.mongoJson ? '▼' : '▲' }}</span>
        </h4>
        <div v-show="!collapsedSections.mongoJson" class="collapsible-content">
          <pre class="json-display">{{ JSON.stringify(connectedStateData.mongoData, null, 2) }}</pre>
        </div>
      </div>
    </div>

    <!-- Instrucciones de conexión (solo si no está conectado) -->
    <div v-if="!isCurrentlyConnected" class="instructions-card">
      <h2>Instrucciones</h2>
      <div class="instructions-list">
        <div class="instruction-item">
          <span class="step-number">1</span>
          <span class="step-text">Abrí Ajustes → Wi-Fi</span>
        </div>
        <div class="instruction-item">
          <span class="step-number">2</span>
          <span class="step-text">Conectá a la red Flashbox_xxx</span>
        </div>
        <div class="instruction-item">
          <span class="step-number">3</span>
          <span class="step-text">Regresar aquí y seguir</span>
        </div>
      </div>
    </div>

    <!-- Checkboxes de confirmación (solo si no está conectado) -->
    <div v-if="!isCurrentlyConnected" class="confirmation-section">
      <div class="wifi-confirmation">
        <label class="checkbox-container">
          <input 
            type="checkbox" 
            v-model="wifiConnected"
            :disabled="isDetecting"
          >
          <span class="checkmark"></span>
          <span class="checkbox-text">Ya me conecté al wifi de Flashbox</span>
        </label>
      </div>

      <div class="vehicle-confirmation">
        <label class="checkbox-container">
          <input 
            type="checkbox" 
            v-model="vehicleConnected"
            :disabled="isDetecting"
          >
          <span class="checkmark"></span>
          <span class="checkbox-text">Ya puse en contacto el vehículo</span>
        </label>
      </div>
    </div>

    <!-- Botones de detección (solo si no está conectado) -->
    <div v-if="!isCurrentlyConnected" class="detection-section">
      <div class="detection-buttons">
        <!-- Botón oculto temporalmente -->
        <button 
          v-if="false"
          @click="detectFlashbox" 
          class="detect-btn"
          :disabled="!wifiConnected || isDetecting"
          :class="{ 'detecting': isDetecting }"
        >
          <span v-if="!isDetecting">Detectar Flashbox</span>
          <span v-else>Detectando...</span>
        </button>

        <button 
          @click="detectFlashboxAndConnect" 
          class="detect-btn connect-btn full-width"
          :disabled="!wifiConnected || !vehicleConnected || isDetecting"
          :class="{ 'detecting': isDetecting }"
        >
          <span v-if="!isDetecting">Conectar a ECU del vehículo</span>
          <span v-else>Detectando y conectando...</span>
        </button>
      </div>
    </div>

    <!-- Estados de detección -->
    <div v-if="isDetecting" class="detection-state">
      <div class="loading-spinner"></div>
      <p class="detection-message">Detectando Flashbox… Por favor asegúrate de estar conectado a la red Wi-Fi del Flashbox.</p>
      <div class="scroll-indicator">
        <div class="scroll-arrow">↓</div>
        <p class="scroll-text">Los resultados aparecerán abajo</p>
      </div>
    </div>

    <!-- Estado de éxito (solo si no está conectado) -->
    <div v-else-if="detectionResult && detectionResult.success && !isCurrentlyConnected" class="success-state" ref="successResult">
      <h3 class="success-title">Flashbox detectado {{ detectionResult.deviceName }}</h3>
      
      <!-- Información del dispositivo Flashbox detectado -->
      <div class="device-info-card">
        <h4 class="card-title">Flashbox</h4>
        <div class="info-grid">
          <div class="info-item">
            <span class="info-label">Device ID:</span>
            <span class="info-value">{{ detectionResult.deviceId }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Generación:</span>
            <span class="info-value">{{ detectionResult.flashboxData.generation }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Familia:</span>
            <span class="info-value">{{ detectionResult.flashboxData.familyLabel }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">ECU ID:</span>
            <span class="info-value">{{ detectionResult.flashboxData.ecuId }}</span>
          </div>
        </div>
      </div>


      <!-- Información del vehículo (solo si se conectó al vehículo) -->
      <div v-if="detectionType === 'flashboxAndConnect'" class="vehicle-info-card">
        <h4>Información del Vehículo</h4>
        <div class="vehicle-details">
          <div class="vehicle-row">
            <p><strong>VIN:</strong> {{ detectionResult.flashboxData.vehicle.vin }}</p>
            <p><strong>Marca:</strong> {{ detectionResult.flashboxData.vehicle.make }}</p>
          </div>
          <div class="vehicle-row">
            <p><strong>Modelo:</strong> {{ detectionResult.flashboxData.vehicle.model }}</p>
            <p><strong>Año:</strong> {{ detectionResult.flashboxData.vehicle.year }}</p>
          </div>
          <div class="vehicle-row">
            <p><strong>Motor:</strong> {{ detectionResult.flashboxData.vehicle.engineCode }}</p>
            <p><strong>Generación:</strong> {{ detectionResult.flashboxData.generation }}</p>
          </div>
        </div>
      </div>

      <!-- Información de MongoDB Device -->
      <div v-if="detectionResult.mongoData" class="device-info-card">
        <h4 class="card-title">Crédito en Dispositivo</h4>
        <div class="info-grid">
          <div class="info-item">
            <span class="info-label">Serial Number:</span>
            <span class="info-value">{{ detectionResult.mongoData.serialNumber }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Estado:</span>
            <span class="info-value">{{ detectionResult.mongoData.status }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Créditos:</span>
            <span class="info-value">{{ detectionResult.mongoData.availableCredits }}</span>
          </div>
        </div>
      </div>


      <!-- Botones de acción -->
      <div class="action-buttons">
        <button @click="disconnectDevice" class="action-btn disconnect-btn">
          Desconectar Dispositivo
        </button>
        <button @click="goToFirmwareSelection" class="action-btn primary">
          Catálogo de Servicios
        </button>
        <button @click="resetDetection" class="action-btn secondary">
          Detectar Otro Dispositivo
        </button>
      </div>

      <!-- JSON del dispositivo Flashbox (Primer JSON) -->
      <div class="json-section collapsible">
        <h4 @click="toggleSection('flashboxJson')" class="collapsible-header">
          Datos del Dispositivo Flashbox (JSON)
          <span class="collapse-icon">{{ collapsedSections.flashboxJson ? '▼' : '▲' }}</span>
        </h4>
        <div v-show="!collapsedSections.flashboxJson" class="collapsible-content">
          <pre class="json-display">{{ JSON.stringify(detectionResult.flashboxData, null, 2) }}</pre>
        </div>
      </div>

      <!-- JSON de MongoDB Device (Segundo JSON) -->
      <div v-if="detectionResult.mongoData" class="json-section collapsible">
        <h4 @click="toggleSection('mongoJson')" class="collapsible-header">
          Datos del Dispositivo MongoDB (JSON)
          <span class="collapse-icon">{{ collapsedSections.mongoJson ? '▼' : '▲' }}</span>
        </h4>
        <div v-show="!collapsedSections.mongoJson" class="collapsible-content">
          <pre class="json-display">{{ JSON.stringify(detectionResult.mongoData, null, 2) }}</pre>
        </div>
      </div>
    </div>

    <!-- Estado de error (solo si no está conectado) -->
    <div v-else-if="detectionResult && !detectionResult.success && !isCurrentlyConnected" class="error-state" ref="errorResult">
      <h3>Falla de conectividad</h3>
      
      <div class="troubleshooting">
        <h4>Acciones sugeridas:</h4>
        <ul>
          <li>Conecte el dispositivo al vehículo</li>
          <li>Verifique la conexión Wi-Fi de la app</li>
          <li>Asegúrese que el auto esté en contacto</li>
          <li>Reinicie el dispositivo Flashbox</li>
        </ul>
      </div>

      <button @click="retryDetection" class="retry-btn">
        Intentar Nuevamente
      </button>
    </div>

    <!-- Estado de seguridad (solo si no está conectado) -->
    <div v-else-if="detectionResult && detectionResult.security && !isCurrentlyConnected" class="security-state" ref="securityResult">
      <div class="security-icon">🔒</div>
      <h3>Esta ECU requiere autenticación OEM (seed/key)</h3>
      <p class="security-message">Contactá soporte para obtener las credenciales necesarias.</p>
      
      <button @click="resetDetection" class="action-btn secondary">
        Detectar Otro Dispositivo
      </button>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useDeviceStore } from '../stores/device'

export default {
  name: 'NewHome',
  setup() {
    const router = useRouter()
    const wifiConnected = ref(false)
    const vehicleConnected = ref(false)
    const isDetecting = ref(false)
    const detectionResult = ref(null)
    const detectionType = ref(null) // 'flashbox' o 'flashboxAndConnect'
    
    // Estado de conexión existente
    const isCurrentlyConnected = ref(false)
    const connectedStateData = ref(null)
    
    // Referencias para hacer scroll automático
    const successResult = ref(null)
    const errorResult = ref(null)
    const securityResult = ref(null)
    
    // Estado para secciones collapsibles (JSONs cerrados por defecto)
    const collapsedSections = ref({
      flashboxJson: true,
      mongoJson: true,
      connectedFlashbox: true,
      connectedVehicle: true,
      connectedCredits: true
    })

    // PRIMER JSON: Datos del dispositivo Flashbox detectado (generación del vehículo)
    const mockFlashboxDeviceData = {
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
      
      // Información detallada (como en VehicleConnection cuando está seleccionada)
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
      },
      // DeviceId extraído para consulta a MongoDB
      deviceId: 'ECUBRIDGE-0001'
    }

    const detectFlashbox = async () => {
      if (!wifiConnected.value) return

      detectionType.value = 'flashbox'
      isDetecting.value = true
      detectionResult.value = null

      // Simular tiempo de detección
      await new Promise(resolve => setTimeout(resolve, 3000))

      // Simulación aleatoria 50/50
      const randomValue = Math.random()
      const success = randomValue < 0.5

      if (success) {
        detectionResult.value = {
          success: true,
          deviceId: mockFlashboxDeviceData.deviceId,
          deviceName: mockFlashboxDeviceData.familyLabel,
          flashboxData: mockFlashboxDeviceData,
          message: 'Flashbox detectado correctamente'
        }

        // Obtener datos reales del dispositivo desde MongoDB
        await fetchDeviceData()

        // Guardar estado de conectividad
        saveConnectivityState()

        // Ocultar instrucciones y checkboxes, mostrar datos del dispositivo
        isCurrentlyConnected.value = true
        connectedStateData.value = getConnectedStateData()
      } else {
        detectionResult.value = {
          success: false,
          message: 'No se detectó ninguna generación compatible. Verificá conexión Wi-Fi y que el Flashbox esté encendido.'
        }
      }

      isDetecting.value = false
      
      // Hacer scroll automático al resultado después de que termine la detección
      await nextTick()
      scrollToResult()
    }

    const detectFlashboxAndConnect = async () => {
      if (!wifiConnected.value || !vehicleConnected.value) return

      detectionType.value = 'flashboxAndConnect'
      isDetecting.value = true
      detectionResult.value = null

      // Simular tiempo de detección
      await new Promise(resolve => setTimeout(resolve, 3000))

      // Simulación aleatoria 50/50
      const randomValue = Math.random()
      const success = randomValue < 0.5

      if (success) {
        // 10% de probabilidad de requerir autenticación OEM
        const requiresAuth = Math.random() < 0.1

        if (requiresAuth) {
          detectionResult.value = {
            success: false,
            security: true,
            message: 'Esta ECU requiere autenticación OEM (seed/key). Contactá soporte.'
          }
        } else {
          detectionResult.value = {
            success: true,
            deviceId: mockFlashboxDeviceData.deviceId,
            deviceName: mockFlashboxDeviceData.familyLabel,
            flashboxData: mockFlashboxDeviceData,
            message: 'Flashbox detectado y conectado al vehículo correctamente'
          }

          // Obtener datos reales del dispositivo desde MongoDB
          await fetchDeviceData()

          // Guardar estado de conectividad
          saveConnectivityState()

          // Ocultar instrucciones y checkboxes, mostrar datos del dispositivo
          isCurrentlyConnected.value = true
          connectedStateData.value = getConnectedStateData()
        }
      } else {
        detectionResult.value = {
          success: false,
          message: 'No se detectó ninguna generación compatible. Verificá conexión Wi-Fi y que el Flashbox esté encendido.'
        }
      }

      isDetecting.value = false
      
      // Hacer scroll automático al resultado después de que termine la detección
      await nextTick()
      scrollToResult()
    }

    const fetchDeviceData = async () => {
      try {
        // Obtener el deviceId del resultado de detección
        const deviceId = detectionResult.value?.deviceId
        if (!deviceId) {
          console.error('❌ No hay deviceId para hacer la consulta')
          return
        }

        console.log('🔄 Consultando datos del dispositivo:', deviceId)
        
        // Detectar automáticamente la URL del backend
        const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
        const backendUrl = isLocalhost ? 'http://localhost:3001' : `http://${window.location.hostname}:3001`
        
        console.log('🌐 Usando backend URL:', backendUrl)
        
        // Hacer llamada real al endpoint GET /api/devices/:deviceId
        const response = await fetch(`${backendUrl}/api/devices/${deviceId}`)
        
        if (!response.ok) {
          throw new Error(`Error ${response.status}: ${response.statusText}`)
        }
        
        const responseData = await response.json()
        console.log('✅ Respuesta del backend:', responseData)
        
        // El backend devuelve { device: {...} }, extraer solo los datos del dispositivo
        const mongoDeviceData = responseData.device
        console.log('✅ Datos del dispositivo obtenidos:', mongoDeviceData)
        
        // Agregar datos del backend al resultado
        if (detectionResult.value && detectionResult.value.success) {
          detectionResult.value.mongoData = mongoDeviceData
          
          // Hacer scroll al resultado después de cargar los datos de MongoDB
          await nextTick()
          scrollToResult()
        }
        
      } catch (error) {
        console.error('❌ Error obteniendo datos del dispositivo:', error)
        
        // En caso de error, usar datos mock como fallback
        const fallbackData = {
          _id: '507f1f77bcf86cd799439011',
          deviceId: detectionResult.value?.deviceId || 'ECUBRIDGE-0001',
          serialNumber: 'FB-2024-001234',
          productionDate: '2024-01-15T00:00:00.000Z',
          factorySite: 'Buenos Aires',
          manufacturerEmail: 'manufacturing@dataracing.com',
          status: 'en_cliente',
          credits: 150,
          reservedCredits: 25,
          assignedAt: '2024-02-01T10:30:00.000Z',
          lastPaymentRef: 'PAY-2024-001234',
          lastSeen: new Date().toISOString(),
          metadata: {
            firmwareVersion: '2.1.4',
            hardwareVersion: 'v1.2',
            lastOperation: '2024-03-15T14:30:00.000Z',
            totalOperations: 45
          },
          availableCredits: 125,
          createdAt: '2024-01-15T10:30:00.000Z',
          updatedAt: new Date().toISOString()
        }
        
        console.log('🔄 Usando datos de fallback:', fallbackData)
        
        if (detectionResult.value && detectionResult.value.success) {
          detectionResult.value.mongoData = fallbackData
          
          await nextTick()
          scrollToResult()
        }
      }
    }

    const scrollToResult = () => {
      // Si es resultado exitoso, hacer scroll al principio de la página
      if (detectionResult.value && detectionResult.value.success) {
        window.scrollTo({ 
          top: 0, 
          behavior: 'smooth' 
        })
        return
      }
      
      // Para errores y seguridad, hacer scroll al resultado específico
      let targetElement = null
      
      if (detectionResult.value && !detectionResult.value.success && detectionResult.value.security) {
        targetElement = securityResult.value
      } else if (detectionResult.value && !detectionResult.value.success) {
        targetElement = errorResult.value
      }
      
      if (targetElement) {
        // Hacer scroll suave al elemento
        targetElement.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'start',
          inline: 'nearest'
        })
        
        // Agregar un pequeño delay para asegurar que el scroll se complete
        setTimeout(() => {
          // Opcional: agregar un efecto visual para destacar el resultado
          targetElement.style.transform = 'scale(1.02)'
          setTimeout(() => {
            targetElement.style.transform = 'scale(1)'
          }, 200)
        }, 500)
      }
    }

    const toggleSection = (sectionName) => {
      collapsedSections.value[sectionName] = !collapsedSections.value[sectionName]
    }

    const retryDetection = () => {
      detectionResult.value = null
      detectFlashbox()
    }

    const resetDetection = () => {
      detectionResult.value = null
      wifiConnected.value = false
      vehicleConnected.value = false
      detectionType.value = null
      
      // Limpiar estado de conectividad
      clearConnectivityState()
    }

    // Función para guardar estado de conectividad en localStorage
    const saveConnectivityState = () => {
      const connectivityState = {
        flashboxConnected: true,
        vehicleConnected: detectionType.value === 'flashboxAndConnect',
        flashboxData: detectionResult.value.flashboxData,
        vehicleData: detectionResult.value.flashboxData?.vehicle || null,
        mongoData: detectionResult.value.mongoData,
        timestamp: new Date().toISOString()
      }
      
      localStorage.setItem('connectivityState', JSON.stringify(connectivityState))
      console.log('Estado de conectividad guardado:', connectivityState)
    }

    // Función para limpiar estado de conectividad
    const clearConnectivityState = () => {
      localStorage.removeItem('connectivityState')
      console.log('Estado de conectividad limpiado')
    }

    // Función para validar si la conexión ha expirado (4 horas)
    const isConnectionExpired = (timestamp) => {
      if (!timestamp) return true
      
      const connectionTime = new Date(timestamp)
      const currentTime = new Date()
      const timeDifference = currentTime - connectionTime
      const fourHoursInMs = 4 * 60 * 60 * 1000 // 4 horas en milisegundos
      
      return timeDifference > fourHoursInMs
    }

    // Función para validar y limpiar estado expirado
    const validateAndCleanExpiredState = () => {
      const connectivityState = localStorage.getItem('connectivityState')
      if (!connectivityState) return false
      
      try {
        const state = JSON.parse(connectivityState)
        if (isConnectionExpired(state.timestamp)) {
          console.log('Conexión expirada (más de 4 horas), limpiando estado')
          clearConnectivityState()
          return true // Estado expirado
        }
        return false // Estado válido
      } catch (error) {
        console.error('Error validando estado de conectividad:', error)
        clearConnectivityState()
        return true // Error, limpiar estado
      }
    }

    // Función para verificar si ya está conectado
    const isAlreadyConnected = () => {
      const connectivityState = localStorage.getItem('connectivityState')
      if (!connectivityState) return false
      
      try {
        const state = JSON.parse(connectivityState)
        // Verificar que no esté expirado
        if (isConnectionExpired(state.timestamp)) {
          return false
        }
        return state.flashboxConnected === true
      } catch (error) {
        console.error('Error verificando estado de conexión:', error)
        return false
      }
    }

    // Función para obtener datos del estado conectado
    const getConnectedStateData = () => {
      const connectivityState = localStorage.getItem('connectivityState')
      if (!connectivityState) return null
      
      try {
        const state = JSON.parse(connectivityState)
        if (isConnectionExpired(state.timestamp)) {
          return null
        }
        return state
      } catch (error) {
        console.error('Error obteniendo datos del estado conectado:', error)
        return null
      }
    }

    // Función para desconectar el dispositivo
    const disconnectDevice = () => {
      console.log('Desconectando dispositivo...')
      clearConnectivityState()
      
      // Disparar evento para notificar a Navigation.vue
      window.dispatchEvent(new CustomEvent('device-disconnected', { 
        detail: { 
          reason: 'user-disconnect'
        } 
      }))
      
      console.log('Dispositivo desconectado, recargando página...')
      
      // Recargar la página para mostrar las instrucciones de conexión
      window.location.reload()
    }

    const goToVehicleConnection = () => {
      // Guardar datos del dispositivo detectado
      if (detectionResult.value && detectionResult.value.success) {
        localStorage.setItem('ecubridge-device-name', detectionResult.value.deviceName)
        localStorage.setItem('ecubridge-device-id', detectionResult.value.deviceId)
        localStorage.setItem('ecubridge-device', JSON.stringify(detectionResult.value.flashboxData))
        
        // Guardar datos del vehículo del primer JSON
        if (detectionResult.value.flashboxData.vehicle) {
          localStorage.setItem('vehicle-connected', 'true')
          localStorage.setItem('vehicle-chassis', detectionResult.value.flashboxData.vehicle.vin)
          localStorage.setItem('vehicle-generation', detectionResult.value.flashboxData.generation)
          localStorage.setItem('selected-generation', JSON.stringify(detectionResult.value.flashboxData))
        }

        // Guardar estado de conectividad
        saveConnectivityState()

        // Disparar eventos de conexión
        window.dispatchEvent(new CustomEvent('device-connected', { 
          detail: { 
            deviceId: detectionResult.value.deviceId,
            deviceName: detectionResult.value.deviceName
          } 
        }))

        if (detectionResult.value.flashboxData.vehicle) {
          window.dispatchEvent(new CustomEvent('vehicle-connected', { 
            detail: { 
              chassis: detectionResult.value.flashboxData.vehicle.vin,
              make: detectionResult.value.flashboxData.vehicle.make,
              model: detectionResult.value.flashboxData.vehicle.model,
              year: detectionResult.value.flashboxData.vehicle.year
            } 
          }))
        }
      }

      // Navegar a VehicleConnection
      router.push('/vehicle-connection')
    }

    const goToFirmwareSelection = () => {
      // Configurar el dispositivo en el store para que la navegación funcione
      const deviceStore = useDeviceStore()
      
      // Obtener datos del localStorage
      const connectivityState = localStorage.getItem('connectivityState')
      if (connectivityState) {
        const state = JSON.parse(connectivityState)
        if (state.flashboxData && state.flashboxData.deviceId) {
          // Configurar el dispositivo en el store
          deviceStore.setCurrentDevice({
            deviceId: state.flashboxData.deviceId,
            connectedAt: new Date(),
            connectionType: 'flashbox'
          })
        }
      }
      
      // Navegar a firmware-selection
      router.push('/firmware-selection')
    }

    onMounted(() => {
      console.log('NewHome mounted - Vista de detección de Flashbox')
      
      // Si se accede directamente a NewHome (sin pasar por splash), ir al splash primero
      const hasSeenSplash = localStorage.getItem('hasSeenSplash')
      if (!hasSeenSplash) {
        console.log('NewHome: No ha pasado por splash, redirigiendo al splash')
        router.push('/splash')
        return
      }
      
      // Limpiar el flag después de usarlo
      localStorage.removeItem('hasSeenSplash')
      
      // Validar si hay estado expirado al cargar la página
      validateAndCleanExpiredState()
      
      // Verificar si ya está conectado
      if (isAlreadyConnected()) {
        console.log('NewHome: Ya está conectado, cargando datos existentes')
        isCurrentlyConnected.value = true
        connectedStateData.value = getConnectedStateData()
      } else {
        console.log('NewHome: No está conectado, mostrando instrucciones')
        isCurrentlyConnected.value = false
      }
    })

    return {
      wifiConnected,
      vehicleConnected,
      isDetecting,
      detectionResult,
      detectionType,
      successResult,
      errorResult,
      securityResult,
      collapsedSections,
      isCurrentlyConnected,
      connectedStateData,
      detectFlashbox,
      detectFlashboxAndConnect,
      retryDetection,
      resetDetection,
      goToVehicleConnection,
      goToFirmwareSelection,
      toggleSection,
      saveConnectivityState,
      clearConnectivityState,
      validateAndCleanExpiredState,
      isConnectionExpired,
      isAlreadyConnected,
      getConnectedStateData,
      disconnectDevice
    }
  }
}
</script>

<style scoped>
.new-home {
  min-height: 100vh;
  background: linear-gradient(135deg, #1e293b 0%, #334155 100%);
  color: #fff;
  padding: 1rem 3rem;
}

.header {
  text-align: center;
  margin-bottom: 1.5rem;
}

.header h1 {
  font-size: 1.5rem;
  margin-bottom: 0.5rem;
  color: #fef3c7;
  font-weight: 700;
}

.header p {
  color: #94a3b8;
  font-size: 0.8rem;
}

/* Estado conectado */
.connected-state {
  margin-bottom: 2rem;
}

.connected-header {
  text-align: center;
  margin-bottom: 1.5rem;
  padding: 1rem;
  background: rgba(16, 185, 129, 0.1);
  border-radius: 8px;
  border: 1px solid rgba(16, 185, 129, 0.3);
}

.device-status {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.device-status:last-child {
  margin-bottom: 0;
}

.status-label {
  color: #10b981;
  font-size: 0.9rem;
  font-weight: 600;
}

.status-value {
  color: #ffffff;
  font-size: 0.9rem;
  font-weight: 500;
}

.disconnect-btn {
  background: #ef4444 !important;
  color: white !important;
}

.disconnect-btn:hover:not(:disabled) {
  background: #dc2626 !important;
  transform: translateY(-2px);
}

.instructions-card {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
}

.instructions-card h2 {
  color: #fef3c7;
  margin-bottom: 1rem;
  font-size: 1.2rem;
  text-align: center;
}

.instructions-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.instruction-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.step-number {
  background: #3b82f6;
  color: white;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 0.9rem;
  flex-shrink: 0;
  min-width: 30px;
  min-height: 30px;
}

.step-text {
  color: #e2e8f0;
  font-size: 0.85rem;
  font-weight: 500;
}

.confirmation-section {
  margin-bottom: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  align-items: center;
}

.wifi-confirmation,
.vehicle-confirmation {
  display: flex;
  justify-content: center;
  width: 100%;
  max-width: 400px;
}

.checkbox-container {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  cursor: pointer;
  padding: 0.75rem 1.5rem;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  transition: all 0.3s ease;
  width: 100%;
  min-height: 50px;
}

.checkbox-container:hover {
  background: rgba(255, 255, 255, 0.15);
}

.checkbox-container input[type="checkbox"] {
  display: none;
}

.checkmark {
  width: 20px;
  height: 20px;
  border: 2px solid #3b82f6;
  border-radius: 4px;
  position: relative;
  transition: all 0.3s ease;
}

.checkbox-container input[type="checkbox"]:checked + .checkmark {
  background: #3b82f6;
}

.checkbox-container input[type="checkbox"]:checked + .checkmark::after {
  content: '✓';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: white;
  font-size: 12px;
  font-weight: bold;
}

.checkbox-container input[type="checkbox"]:disabled + .checkmark {
  opacity: 0.5;
  cursor: not-allowed;
}

.checkbox-text {
  color: #e2e8f0;
  font-size: 0.85rem;
  font-weight: 500;
}

.detection-section {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 1.5rem;
  margin-top: 0.5rem;
}

.detection-buttons {
  display: flex !important;
  flex-direction: row !important;
  gap: 0.5rem;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-width: none;
  flex-wrap: nowrap;
}

.detect-btn {
  background: #3b82f6;
  color: white;
  border: none;
  padding: 0.5rem 0.25rem;
  border-radius: 6px;
  font-size: 0.7rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  min-width: 80px;
  max-width: 150px;
  height: 40px;
  flex: 1;
  text-align: center;
  line-height: 1.2;
  white-space: nowrap;
}

.detect-btn:hover:not(:disabled) {
  background: #2563eb;
  transform: translateY(-2px);
}

.detect-btn:disabled {
  background: #64748b;
  cursor: not-allowed;
  transform: none;
}

.detect-btn.detecting {
  background: #f59e0b;
  animation: pulse 2s infinite;
}

.connect-btn {
  background: #10b981;
}

.connect-btn:hover:not(:disabled) {
  background: #059669;
}

.full-width {
  width: 100%;
  min-width: 100%;
  flex: 1;
  max-width: none;
  padding: 1rem 2rem;
  font-size: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1.2;
}

.connect-btn.detecting {
  background: #f59e0b;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}

.detection-state {
  text-align: center;
  padding: 2rem;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  margin-bottom: 2rem;
}

.loading-spinner {
  width: 50px;
  height: 50px;
  border: 3px solid rgba(255, 255, 255, 0.3);
  border-top: 3px solid #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.detection-message {
  color: #e2e8f0;
  font-size: 1rem;
  line-height: 1.5;
  margin: 0 0 1.5rem 0;
}

.scroll-indicator {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  margin-top: 1rem;
  padding: 1rem;
  background: rgba(59, 130, 246, 0.1);
  border-radius: 8px;
  border: 1px solid rgba(59, 130, 246, 0.3);
}

.scroll-arrow {
  font-size: 2rem;
  color: #3b82f6;
  animation: bounce 2s infinite;
}

.scroll-text {
  color: #3b82f6;
  font-size: 0.9rem;
  font-weight: 500;
  margin: 0;
}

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

.success-state {
  text-align: center;
  padding: 2rem;
  background: rgba(16, 185, 129, 0.1);
  border-radius: 12px;
  border: 1px solid rgba(16, 185, 129, 0.3);
  margin-bottom: 2rem;
  transition: transform 0.3s ease;
}

.success-icon {
  font-size: 2rem;
  margin-bottom: 0.75rem;
}

.success-state h3 {
  color: #10b981;
  margin-bottom: 1rem;
  font-size: 1.5rem;
}

.success-title {
  color: #10b981;
  margin-bottom: 1rem;
  font-size: 0.9rem;
  font-weight: 600;
}

.card-title {
  font-size: 0.85rem;
  font-weight: 600;
  margin-bottom: 1rem;
  color: #e2e8f0;
}

.results-indicator {
  margin-bottom: 1.5rem;
  padding: 0.75rem 1rem;
  background: rgba(16, 185, 129, 0.1);
  border-radius: 8px;
  border: 1px solid rgba(16, 185, 129, 0.3);
}

.results-text {
  color: #10b981;
  font-size: 1rem;
  font-weight: 600;
  margin: 0;
}

.device-info-card,
.vehicle-info-card {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 0.5rem 1rem;
  margin: 0.5rem 0;
  border: 1px solid rgba(255, 255, 255, 0.2);
  text-align: left;
}

.device-info-card h4,
.vehicle-info-card h4 {
  color: #fff;
  margin-bottom: 0;
  font-size: 1rem;
}

.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.info-label {
  color: #94a3b8;
  font-weight: 500;
}

.info-value {
  color: #e2e8f0;
  font-weight: 600;
}

.status-connected {
  color: #10b981;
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
  font-size: 0.9rem;
  color: #e2e8f0;
}

.vehicle-row strong {
  color: #94a3b8;
}

.json-section {
  background: rgba(0, 0, 0, 0.3);
  border-radius: 8px;
  padding: 1.5rem;
  margin: 1.5rem 0;
  border: 1px solid rgba(255, 255, 255, 0.1);
  text-align: left;
}

.json-section h4 {
  color: #fff;
  margin-bottom: 1rem;
  font-size: 1.1rem;
}

/* Estilos para elementos collapsibles */
.collapsible-header {
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
  user-select: none;
  transition: all 0.2s ease;
  padding: 0.25rem 0;
  margin-bottom: 0;
}

.collapsible-header:hover {
  opacity: 0.8;
}

.collapse-icon {
  font-size: 0.8rem;
  transition: transform 0.2s ease;
  color: #94a3b8;
}

.collapsible-content {
  margin-top: 0.5rem;
}

.json-display {
  background: #1e293b;
  color: #e2e8f0;
  padding: 1rem;
  border-radius: 6px;
  font-family: 'Courier New', monospace;
  font-size: 0.85rem;
  line-height: 1.4;
  overflow-x: auto;
  white-space: pre-wrap;
  word-break: break-word;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.action-buttons {
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-top: 2rem;
}

.action-btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  min-width: 180px;
}

.action-btn.primary {
  background: #3b82f6;
  color: white;
}

.action-btn.primary:hover {
  background: #2563eb;
  transform: translateY(-2px);
}

.action-btn.secondary {
  background: transparent;
  color: #94a3b8;
  border: 1px solid #64748b;
}

.action-btn.secondary:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #e2e8f0;
  border-color: #94a3b8;
}

.error-state {
  text-align: center;
  padding: 2rem;
  background: rgba(239, 68, 68, 0.1);
  border-radius: 12px;
  border: 1px solid rgba(239, 68, 68, 0.3);
  margin-bottom: 2rem;
  transition: transform 0.3s ease;
}

.error-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.error-state h3 {
  color: #ef4444;
  margin-bottom: 1rem;
  font-size: 1.2rem;
}

.error-message {
  color: #fca5a5;
  font-size: 1rem;
  line-height: 1.5;
  margin-bottom: 1rem;
}

.error-indicator {
  margin-bottom: 1.5rem;
  padding: 0.75rem 1rem;
  background: rgba(239, 68, 68, 0.1);
  border-radius: 8px;
  border: 1px solid rgba(239, 68, 68, 0.3);
}

.error-results-text {
  color: #ef4444;
  font-size: 1rem;
  font-weight: 600;
  margin: 0;
}

.troubleshooting {
  background: rgba(0, 0, 0, 0.2);
  border-radius: 8px;
  padding: 1.5rem;
  margin: 1.5rem 0;
  text-align: left;
}

.troubleshooting h4 {
  color: #fff;
  margin-bottom: 1rem;
  font-size: 1rem;
}

.troubleshooting ul {
  color: #e2e8f0;
  padding-left: 1.5rem;
}

.troubleshooting li {
  margin-bottom: 0.5rem;
  line-height: 1.4;
  font-size: 0.75rem;
}

.retry-btn {
  background: #3b82f6;
  color: white;
  border: none;
  padding: 0.75rem 2rem;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.retry-btn:hover {
  background: #2563eb;
  transform: translateY(-2px);
}

.security-state {
  text-align: center;
  padding: 2rem;
  background: rgba(245, 158, 11, 0.1);
  border-radius: 12px;
  border: 1px solid rgba(245, 158, 11, 0.3);
  margin-bottom: 2rem;
  transition: transform 0.3s ease;
}

.security-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.security-state h3 {
  color: #f59e0b;
  margin-bottom: 1rem;
  font-size: 1.5rem;
}

.security-message {
  color: #fbbf24;
  font-size: 1rem;
  line-height: 1.5;
  margin-bottom: 1.5rem;
}

/* Responsive */
@media (max-width: 600px) {
  .new-home {
    padding: 1rem 0.5rem;
  }
  
  .header h1 {
    font-size: 2rem;
  }
  
  .instructions-card,
  .device-info-card,
  .vehicle-info-card,
  .json-section {
    padding: 1rem;
  }
  
  .info-grid {
    grid-template-columns: 1fr;
  }
  
  .vehicle-row {
    grid-template-columns: 1fr;
  }
  
  .action-buttons {
    flex-direction: column;
    align-items: center;
  }
  
  .action-btn {
    width: 100%;
    max-width: 300px;
  }
  
  .json-display {
    font-size: 0.75rem;
  }
  
  .detection-buttons {
    flex-direction: column;
    max-width: none;
  }
  
  .detect-btn {
    width: 100%;
    min-width: auto;
    flex: none;
  }
}
</style>
