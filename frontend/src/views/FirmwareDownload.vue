<template>
  <div class="firmware-download">
    <!-- Header con información del paquete -->
    <div class="header">
      <h1>Descarga de Firmware</h1>
      <div class="package-info">
        <h3>{{ selectedPackage.name }}</h3>
        <p>{{ selectedPackage.metadata.version }} • {{ formatFileSize(selectedPackage.metadata.size) }}</p>
      </div>
    </div>

    <!-- Estado de descarga -->
    <div class="download-container">
      <div v-if="!downloadStarted" class="download-ready">
        <div class="download-icon">📦</div>
        <h2>Listo para Descargar</h2>
        <p>El paquete de firmware está listo para ser descargado desde el servidor.</p>
        <div class="package-details">
          <div class="detail-item">
            <span class="detail-label">Costo:</span>
            <span class="detail-value">{{ selectedPackage.costCredits }} créditos</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Tamaño:</span>
            <span class="detail-value">{{ formatFileSize(selectedPackage.metadata.size) }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Versión:</span>
            <span class="detail-value">{{ selectedPackage.metadata.version }}</span>
          </div>
        </div>
        <button @click="startDownload" class="download-btn">
          Iniciar Descarga
        </button>
      </div>

      <div v-else-if="downloadStarted && !downloadComplete" class="download-progress">
        <div class="progress-icon">
          <div class="spinner"></div>
        </div>
        <h2>Descargando Firmware</h2>
        <p>Descargando paquete desde el servidor...</p>
        
        <div class="progress-container">
          <div class="progress-bar">
            <div 
              class="progress-fill" 
              :style="{ width: downloadProgress + '%' }"
            ></div>
          </div>
          <div class="progress-text">{{ downloadProgress }}%</div>
        </div>

        <div class="download-stats">
          <div class="stat-item">
            <span class="stat-label">Velocidad:</span>
            <span class="stat-value">{{ downloadSpeed }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">Tiempo restante:</span>
            <span class="stat-value">{{ timeRemaining }}</span>
          </div>
        </div>
      </div>

      <div v-else class="download-complete">
        <div class="success-icon">✅</div>
        <h2>Descarga Completada</h2>
        <p>El paquete de firmware se ha descargado exitosamente y está listo para aplicar.</p>
        
        <div class="verification-info">
          <div class="verification-item">
            <span class="verification-label">SHA256:</span>
            <span class="verification-value">{{ selectedPackage.sha256 }}</span>
          </div>
          <div class="verification-item">
            <span class="verification-label">Verificación:</span>
            <span class="verification-value success">✓ Verificado</span>
          </div>
        </div>

        <div class="warning-section">
          <div class="warning-header">
            <span class="warning-icon">⚠️</span>
            <h3>Advertencias Importantes</h3>
          </div>
          <div class="warnings-list">
            <div class="warning-item">
              <span class="warning-bullet">•</span>
              <span>Esta operación modificará permanentemente el software de su ECU</span>
            </div>
            <div class="warning-item">
              <span class="warning-bullet">•</span>
              <span>Se creará un backup automático antes de aplicar los cambios</span>
            </div>
            <div class="warning-item">
              <span class="warning-bullet">•</span>
              <span>No apague el vehículo durante el proceso de aplicación</span>
            </div>
            <div class="warning-item">
              <span class="warning-bullet">•</span>
              <span>Mantenga el voltaje de la batería por encima de 12V</span>
            </div>
            <div class="warning-item">
              <span class="warning-bullet">•</span>
              <span>El proceso puede tomar entre 3-10 minutos</span>
            </div>
            <div class="warning-item">
              <span class="warning-bullet">•</span>
              <span>En caso de fallo, se restaurará automáticamente el backup</span>
            </div>
          </div>
        </div>

        <div class="action-buttons">
          <button @click="goBack" class="back-btn">
            Cancelar
          </button>
          <button @click="proceedToApply" class="apply-btn">
            Aplicar Cambios en su Vehículo
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

export default {
  name: 'FirmwareDownload',
  setup() {
    const router = useRouter()
    const selectedPackage = ref({})
    const downloadStarted = ref(false)
    const downloadComplete = ref(false)
    const downloadProgress = ref(0)
    const downloadSpeed = ref('0 KB/s')
    const timeRemaining = ref('Calculando...')

    const formatFileSize = (bytes) => {
      if (bytes === 0) return '0 Bytes'
      const k = 1024
      const sizes = ['Bytes', 'KB', 'MB', 'GB']
      const i = Math.floor(Math.log(bytes) / Math.log(k))
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
    }

    const startDownload = () => {
      downloadStarted.value = true
      simulateDownload()
    }

    const simulateDownload = () => {
      const totalSize = selectedPackage.value.metadata.size
      let downloaded = 0
      const startTime = Date.now()

      const downloadInterval = setInterval(() => {
        // Simular descarga con velocidad variable
        const speed = Math.random() * 500 + 200 // 200-700 KB/s
        const chunkSize = speed * 1024 // Convertir a bytes
        
        downloaded += chunkSize
        downloadProgress.value = Math.min(Math.round((downloaded / totalSize) * 100), 100)
        
        // Calcular velocidad y tiempo restante
        const elapsed = (Date.now() - startTime) / 1000
        const currentSpeed = downloaded / elapsed / 1024 // KB/s
        downloadSpeed.value = `${Math.round(currentSpeed)} KB/s`
        
        const remaining = (totalSize - downloaded) / (currentSpeed * 1024)
        if (remaining > 0) {
          timeRemaining.value = `${Math.round(remaining)}s`
        } else {
          timeRemaining.value = 'Completando...'
        }

        if (downloadProgress.value >= 100) {
          clearInterval(downloadInterval)
          downloadComplete.value = true
          downloadSpeed.value = 'Completado'
          timeRemaining.value = '0s'
        }
      }, 100)
    }

    const goBack = () => {
      router.push('/firmware-selection')
    }

    const proceedToApply = () => {
      // Guardar estado de descarga completada
      localStorage.setItem('firmware-downloaded', JSON.stringify(selectedPackage.value))
      router.push('/firmware-application')
    }

    onMounted(() => {
      // Obtener el paquete seleccionado del localStorage
      const stored = localStorage.getItem('selected-firmware-package')
      if (stored) {
        selectedPackage.value = JSON.parse(stored)
      } else {
        // Si no hay paquete seleccionado, volver a selección
        router.push('/firmware-selection')
      }
    })

    return {
      selectedPackage,
      downloadStarted,
      downloadComplete,
      downloadProgress,
      downloadSpeed,
      timeRemaining,
      formatFileSize,
      startDownload,
      goBack,
      proceedToApply
    }
  }
}
</script>

<style scoped>
.firmware-download {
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

.download-container {
  max-width: 600px;
  margin: 0 auto;
}

.download-ready,
.download-progress,
.download-complete {
  text-align: center;
  padding: 2rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.download-icon,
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

.download-ready h2,
.download-progress h2,
.download-complete h2 {
  color: #fff;
  font-size: 1.5rem;
  margin-bottom: 1rem;
}

.download-ready p,
.download-progress p,
.download-complete p {
  color: #888;
  margin-bottom: 1.5rem;
  line-height: 1.5;
}

.package-details {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 2rem;
  padding: 1rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.detail-label {
  color: #ccc;
  font-size: 0.9rem;
}

.detail-value {
  color: #fff;
  font-weight: 600;
}

.download-btn {
  background: #3b82f6;
  color: white;
  border: none;
  padding: 1rem 2rem;
  border-radius: 8px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.3s ease;
}

.download-btn:hover {
  background: #2563eb;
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
  background: linear-gradient(90deg, #3b82f6, #10b981);
  transition: width 0.3s ease;
}

.progress-text {
  color: #3b82f6;
  font-weight: 600;
  font-size: 1.1rem;
}

.download-stats {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  margin-top: 1.5rem;
}

.stat-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.stat-label {
  color: #888;
  font-size: 0.9rem;
}

.stat-value {
  color: #fff;
  font-weight: 600;
}

.verification-info {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin: 1.5rem 0;
  padding: 1rem;
  background: rgba(16, 185, 129, 0.1);
  border-radius: 8px;
  border: 1px solid rgba(16, 185, 129, 0.2);
}

.verification-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.verification-label {
  color: #10b981;
  font-size: 0.9rem;
}

.verification-value {
  color: #fff;
  font-weight: 600;
  font-size: 0.9rem;
}

.verification-value.success {
  color: #10b981;
}

.warning-section {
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

.warnings-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.warning-item {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  color: #f59e0b;
  line-height: 1.4;
}

.warning-bullet {
  color: #f59e0b;
  font-weight: bold;
  margin-top: 0.1rem;
}

.action-buttons {
  display: flex;
  gap: 1rem;
  margin-top: 2rem;
}

.back-btn {
  background: transparent;
  color: #6b7280;
  border: 1px solid #6b7280;
  padding: 1rem 2rem;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  flex: 1;
}

.back-btn:hover {
  background: #6b7280;
  color: white;
}

.apply-btn {
  background: #ef4444;
  color: white;
  border: none;
  padding: 1rem 2rem;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.3s ease;
  flex: 2;
}

.apply-btn:hover {
  background: #dc2626;
}

/* Responsive */
@media (max-width: 768px) {
  .firmware-download {
    padding: 0.5rem;
  }
  
  .download-stats {
    grid-template-columns: 1fr;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .back-btn,
  .apply-btn {
    flex: none;
  }
}
</style>
