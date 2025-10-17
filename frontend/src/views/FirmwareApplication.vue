<template>
  <div class="firmware-application">
    <!-- Header con información del paquete -->
    <div class="header">
      <h1>Aplicación de Firmware</h1>
      <div class="package-info">
        <h3>{{ selectedPackage.name }}</h3>
        <p>{{ selectedPackage.metadata.version }} • {{ formatFileSize(selectedPackage.metadata.size) }}</p>
      </div>
    </div>

    <!-- Estado de aplicación -->
    <div class="application-container">
      <div v-if="!applicationStarted" class="application-ready">
        <div class="ready-icon">🔧</div>
        <h2>Listo para Aplicar</h2>
        <p>El firmware está listo para ser aplicado a su vehículo.</p>
        
        <div class="pre-application-checks">
          <h3>Verificaciones Previas</h3>
          <div class="check-item" :class="{ success: checks.voltage }">
            <span class="check-icon">{{ checks.voltage ? '✅' : '⏳' }}</span>
            <span class="check-text">Voltaje de batería: {{ voltage }}V</span>
          </div>
          <div class="check-item" :class="{ success: checks.connection }">
            <span class="check-icon">{{ checks.connection ? '✅' : '⏳' }}</span>
            <span class="check-text">Conexión ECU estable</span>
          </div>
          <div class="check-item" :class="{ success: checks.backup }">
            <span class="check-icon">{{ checks.backup ? '✅' : '⏳' }}</span>
            <span class="check-text">Backup creado exitosamente</span>
          </div>
        </div>

        <div class="final-warning">
          <div class="warning-header">
            <span class="warning-icon">⚠️</span>
            <h3>Advertencia Final</h3>
          </div>
          <p>Esta operación modificará permanentemente el software de su ECU. Asegúrese de que:</p>
          <ul>
            <li>El vehículo esté en posición de estacionamiento</li>
            <li>No haya interrupciones de energía</li>
            <li>El motor esté apagado</li>
            <li>No toque ningún control durante el proceso</li>
          </ul>
        </div>

        <button 
          @click="startApplication" 
          class="apply-btn"
          :disabled="!allChecksPassed"
        >
          {{ allChecksPassed ? 'Aplicar Firmware' : 'Verificando...' }}
        </button>
      </div>

      <div v-else-if="applicationStarted && !applicationComplete" class="application-progress">
        <div class="progress-icon">
          <div class="spinner"></div>
        </div>
        <h2>Aplicando Firmware</h2>
        <p>{{ currentStep }}</p>
        
        <div class="progress-container">
          <div class="progress-bar">
            <div 
              class="progress-fill" 
              :style="{ width: applicationProgress + '%' }"
            ></div>
          </div>
          <div class="progress-text">{{ applicationProgress }}%</div>
        </div>

        <div class="application-steps">
          <div 
            v-for="(step, index) in applicationSteps" 
            :key="index"
            class="step-item"
            :class="{ 
              active: index === currentStepIndex,
              completed: index < currentStepIndex,
              pending: index > currentStepIndex
            }"
          >
            <span class="step-icon">
              {{ index < currentStepIndex ? '✅' : index === currentStepIndex ? '⏳' : '⭕' }}
            </span>
            <span class="step-text">{{ step }}</span>
          </div>
        </div>

        <div class="critical-warning">
          <span class="warning-icon">🚨</span>
          <span class="warning-text">NO APAGUE EL VEHÍCULO DURANTE ESTE PROCESO</span>
        </div>
      </div>

      <div v-else class="application-complete">
        <div class="success-icon">🎉</div>
        <h2>Firmware Aplicado Exitosamente</h2>
        <p>El firmware se ha aplicado correctamente a su vehículo.</p>
        
        <div class="completion-info">
          <div class="info-item">
            <span class="info-label">Tiempo total:</span>
            <span class="info-value">{{ totalTime }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Verificación:</span>
            <span class="info-value success">✓ Exitosa</span>
          </div>
          <div class="info-item">
            <span class="info-label">Backup guardado:</span>
            <span class="info-value success">✓ Disponible</span>
          </div>
        </div>

        <div class="post-application-notes">
          <h3>Instrucciones Post-Aplicación</h3>
          <ul>
            <li>Espere 30 segundos antes de encender el motor</li>
            <li>El primer arranque puede tomar más tiempo</li>
            <li>Verifique que todas las funciones del vehículo operen correctamente</li>
            <li>El backup está disponible para rollback si es necesario</li>
          </ul>
        </div>

        <div class="action-buttons">
          <button @click="goToHome" class="home-btn">
            Volver al Inicio
          </button>
          <button @click="viewBackup" class="backup-btn">
            Ver Backup
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'

export default {
  name: 'FirmwareApplication',
  setup() {
    const router = useRouter()
    const selectedPackage = ref({})
    const applicationStarted = ref(false)
    const applicationComplete = ref(false)
    const applicationProgress = ref(0)
    const currentStep = ref('')
    const currentStepIndex = ref(0)
    const voltage = ref(12.4)
    const totalTime = ref('0:00')
    const startTime = ref(0)

    const checks = ref({
      voltage: false,
      connection: false,
      backup: false
    })

    const applicationSteps = [
      'Verificando conexión ECU',
      'Creando backup del firmware actual',
      'Validando integridad del nuevo firmware',
      'Preparando modo de programación',
      'Aplicando nuevo firmware',
      'Verificando integridad',
      'Reiniciando ECU',
      'Verificación final'
    ]

    const allChecksPassed = computed(() => {
      return checks.value.voltage && checks.value.connection && checks.value.backup
    })

    const formatFileSize = (bytes) => {
      if (bytes === 0) return '0 Bytes'
      const k = 1024
      const sizes = ['Bytes', 'KB', 'MB', 'GB']
      const i = Math.floor(Math.log(bytes) / Math.log(k))
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
    }

    const performPreChecks = () => {
      // Simular verificaciones previas
      setTimeout(() => {
        checks.value.voltage = voltage.value >= 12.0
      }, 1000)

      setTimeout(() => {
        checks.value.connection = true
      }, 2000)

      setTimeout(() => {
        checks.value.backup = true
      }, 3000)
    }

    const startApplication = () => {
      if (!allChecksPassed.value) return
      
      applicationStarted.value = true
      startTime.value = Date.now()
      simulateApplication()
    }

    const simulateApplication = () => {
      let stepIndex = 0
      const stepDuration = 2000 // 2 segundos por paso

      const stepInterval = setInterval(() => {
        if (stepIndex < applicationSteps.length) {
          currentStepIndex.value = stepIndex
          currentStep.value = applicationSteps[stepIndex]
          applicationProgress.value = Math.round(((stepIndex + 1) / applicationSteps.length) * 100)
          stepIndex++
        } else {
          clearInterval(stepInterval)
          applicationComplete.value = true
          applicationProgress.value = 100
          
          // Calcular tiempo total
          const elapsed = (Date.now() - startTime.value) / 1000
          const minutes = Math.floor(elapsed / 60)
          const seconds = Math.floor(elapsed % 60)
          totalTime.value = `${minutes}:${seconds.toString().padStart(2, '0')}`
        }
      }, stepDuration)
    }

    const goToHome = () => {
      console.log('goToHome called')
      // Limpiar datos temporales
      localStorage.removeItem('selected-firmware-package')
      localStorage.removeItem('firmware-downloaded')
      console.log('Navigating to /home')
      
      // Usar router.push con catch para manejar errores
      router.push('/home').then(() => {
        console.log('Navigation successful')
      }).catch(err => {
        console.error('Navigation failed:', err)
        // Fallback: usar window.location
        window.location.href = '/home'
      })
    }

    const viewBackup = () => {
      // Navegar a vista de backup/rollback
      router.push('/backup-management')
    }

    onMounted(() => {
      // Obtener el paquete descargado del localStorage
      const stored = localStorage.getItem('firmware-downloaded')
      if (stored) {
        selectedPackage.value = JSON.parse(stored)
        performPreChecks()
      } else {
        // Si no hay paquete descargado, volver a selección
        router.push('/firmware-selection')
      }
    })

    return {
      selectedPackage,
      applicationStarted,
      applicationComplete,
      applicationProgress,
      currentStep,
      currentStepIndex,
      voltage,
      totalTime,
      checks,
      applicationSteps,
      allChecksPassed,
      formatFileSize,
      startApplication,
      goToHome,
      viewBackup
    }
  }
}
</script>

<style scoped>
.firmware-application {
  min-height: 100vh;
  background: #000;
  color: #fff;
  padding: 1rem;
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

.package-info h3 {
  color: #3b82f6;
  font-size: 1.25rem;
  margin-bottom: 0.25rem;
}

.package-info p {
  color: #888;
  font-size: 1rem;
}

.application-container {
  max-width: 600px;
  margin: 0 auto;
}

.application-ready,
.application-progress,
.application-complete {
  text-align: center;
  padding: 2rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.ready-icon,
.success-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.progress-icon {
  margin-bottom: 1rem;
}

.spinner {
  width: 50px;
  height: 50px;
  border: 3px solid #333;
  border-top: 3px solid #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.application-ready h2,
.application-progress h2,
.application-complete h2 {
  color: #fff;
  font-size: 1.5rem;
  margin-bottom: 1rem;
}

.application-ready p,
.application-progress p,
.application-complete p {
  color: #888;
  margin-bottom: 1.5rem;
  line-height: 1.5;
}

.pre-application-checks {
  margin: 2rem 0;
  padding: 1.5rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  text-align: left;
}

.pre-application-checks h3 {
  color: #3b82f6;
  margin-bottom: 1rem;
  text-align: center;
}

.check-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.check-item:last-child {
  border-bottom: none;
}

.check-item.success {
  color: #10b981;
}

.check-icon {
  font-size: 1.2rem;
}

.check-text {
  font-size: 1rem;
}

.final-warning {
  margin: 2rem 0;
  padding: 1.5rem;
  background: rgba(245, 158, 11, 0.1);
  border-radius: 8px;
  border: 1px solid rgba(245, 158, 11, 0.2);
  text-align: left;
}

.warning-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.warning-icon {
  font-size: 1.5rem;
}

.warning-header h3 {
  color: #f59e0b;
  margin: 0;
  font-size: 1.25rem;
}

.final-warning p {
  color: #f59e0b;
  margin-bottom: 1rem;
}

.final-warning ul {
  color: #f59e0b;
  padding-left: 1.5rem;
}

.final-warning li {
  margin-bottom: 0.5rem;
}

.apply-btn {
  background: #ef4444;
  color: white;
  border: none;
  padding: 1rem 2rem;
  border-radius: 8px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.3s ease;
  margin-top: 1rem;
}

.apply-btn:hover:not(:disabled) {
  background: #dc2626;
}

.apply-btn:disabled {
  background: #6b7280;
  cursor: not-allowed;
}

.progress-container {
  margin: 1.5rem 0;
}

.progress-bar {
  width: 100%;
  height: 8px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 0.5rem;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #ef4444, #f59e0b);
  transition: width 0.3s ease;
}

.progress-text {
  color: #ef4444;
  font-weight: 600;
  font-size: 1.1rem;
}

.application-steps {
  margin: 2rem 0;
  text-align: left;
}

.step-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.step-item:last-child {
  border-bottom: none;
}

.step-item.completed {
  color: #10b981;
}

.step-item.active {
  color: #f59e0b;
}

.step-item.pending {
  color: #6b7280;
}

.step-icon {
  font-size: 1.2rem;
}

.step-text {
  font-size: 1rem;
}

.critical-warning {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  margin: 2rem 0;
  padding: 1rem;
  background: rgba(239, 68, 68, 0.1);
  border-radius: 8px;
  border: 1px solid rgba(239, 68, 68, 0.2);
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}

.critical-warning .warning-icon {
  font-size: 1.5rem;
}

.critical-warning .warning-text {
  color: #ef4444;
  font-weight: 600;
  font-size: 1.1rem;
}

.completion-info {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin: 1.5rem 0;
  padding: 1rem;
  background: rgba(16, 185, 129, 0.1);
  border-radius: 8px;
  border: 1px solid rgba(16, 185, 129, 0.2);
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.info-label {
  color: #10b981;
  font-size: 0.9rem;
}

.info-value {
  color: #fff;
  font-weight: 600;
  font-size: 0.9rem;
}

.info-value.success {
  color: #10b981;
}

.post-application-notes {
  margin: 2rem 0;
  padding: 1.5rem;
  background: rgba(59, 130, 246, 0.1);
  border-radius: 8px;
  border: 1px solid rgba(59, 130, 246, 0.2);
  text-align: left;
}

.post-application-notes h3 {
  color: #3b82f6;
  margin-bottom: 1rem;
  text-align: center;
}

.post-application-notes ul {
  color: #3b82f6;
  padding-left: 1.5rem;
}

.post-application-notes li {
  margin-bottom: 0.5rem;
}

.action-buttons {
  display: flex;
  gap: 1rem;
  margin-top: 2rem;
}

.home-btn {
  background: #3b82f6;
  color: white;
  border: none;
  padding: 1rem 2rem;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.3s ease;
  flex: 1;
}

.home-btn:hover {
  background: #2563eb;
}

.backup-btn {
  background: transparent;
  color: #10b981;
  border: 1px solid #10b981;
  padding: 1rem 2rem;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  flex: 1;
}

.backup-btn:hover {
  background: #10b981;
  color: white;
}

/* Responsive */
@media (max-width: 768px) {
  .firmware-application {
    padding: 0.5rem;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .home-btn,
  .backup-btn {
    flex: none;
  }
}
</style>
