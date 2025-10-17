<template>
  <div class="device-discovery">
    <!-- Header Section -->
    <div class="header">
      <div class="header-content">
        <h1>ECUBridge Discovery</h1>
        <p>Connect to your ECUBridge device to begin ECU operations</p>
      </div>
    </div>

    <!-- Discovery Methods -->
    <div class="discovery-methods">
      <!-- Auto Discovery -->
      <div class="discovery-section">
        <h2>Automatic Discovery</h2>
        <div class="discovery-card">
          <div class="card-header">
            <div class="icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
              </svg>
            </div>
            <h3>Scan for Devices</h3>
          </div>
          <p>Automatically detect ECUBridge devices on your network</p>
          <button 
            @click="startScan" 
            :disabled="isScanning"
            class="btn btn-primary"
          >
            <span v-if="isScanning" class="spinner"></span>
            {{ isScanning ? 'Scanning...' : 'Start Scan' }}
          </button>
        </div>
      </div>

      <!-- Manual Connection -->
      <div class="discovery-section">
        <h2>Manual Connection</h2>
        <div class="discovery-card">
          <div class="card-header">
            <div class="icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M9 12l2 2 4-4"/>
                <path d="M21 12c-1 0-3-1-3-3s2-3 3-3 3 1 3 3-2 3-3 3"/>
                <path d="M3 12c1 0 3-1 3-3s-2-3-3-3-3 1-3 3 2 3 3 3"/>
                <path d="M12 3c0 1-1 3-3 3s-3-2-3-3 1-3 3-3 3 2 3 3"/>
                <path d="M12 21c0-1 1-3 3-3s3 2 3 3-1 3-3 3-3-2-3-3"/>
              </svg>
            </div>
            <h3>Connect Manually</h3>
          </div>
          <p>Enter device details manually or scan QR code</p>
          
          <div class="manual-connection">
            <div class="input-group">
              <label for="deviceId">Device ID</label>
              <input 
                id="deviceId"
                v-model="manualDeviceId"
                type="text"
                placeholder="ECUBRIDGE-0001"
                :class="{ 'error': deviceIdError }"
              />
              <span v-if="deviceIdError" class="error-message">{{ deviceIdError }}</span>
            </div>
            
            <div class="input-group">
              <label for="provisionToken">Provision Token</label>
              <input 
                id="provisionToken"
                v-model="manualProvisionToken"
                type="password"
                placeholder="Enter provision token"
                :class="{ 'error': tokenError }"
              />
              <span v-if="tokenError" class="error-message">{{ tokenError }}</span>
            </div>
            
            <button 
              @click="connectManually" 
              :disabled="!canConnectManually"
              class="btn btn-primary"
            >
              Connect
            </button>
          </div>
        </div>
      </div>

      <!-- QR Code Scanner -->
      <div class="discovery-section">
        <h2>QR Code Scanner</h2>
        <div class="discovery-card">
          <div class="card-header">
            <div class="icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="5" height="5"/>
                <rect x="16" y="3" width="5" height="5"/>
                <rect x="3" y="16" width="5" height="5"/>
                <path d="M21 16h-3"/>
                <path d="M16 21v-3"/>
                <path d="M21 21v.01"/>
                <path d="M12 7v3"/>
                <path d="M7 12h3"/>
                <path d="M12 12h.01"/>
              </svg>
            </div>
            <h3>Scan QR Code</h3>
          </div>
          <p>Scan the QR code on your ECUBridge device</p>
          
          <div class="qr-scanner">
            <div v-if="!isScanningQR" class="qr-placeholder">
              <button @click="startQRScan" class="btn btn-secondary">
                Start QR Scanner
              </button>
            </div>
            
            <div v-else class="qr-camera">
              <div class="camera-container">
                <video ref="qrVideo" autoplay playsinline></video>
                <div class="scan-overlay">
                  <div class="scan-frame"></div>
                </div>
              </div>
              <button @click="stopQRScan" class="btn btn-danger">
                Stop Scanner
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Discovered Devices -->
    <div v-if="discoveredDevices.length > 0" class="discovered-devices">
      <h2>Discovered Devices</h2>
      <div class="devices-grid">
        <div 
          v-for="device in discoveredDevices" 
          :key="device.deviceId"
          class="device-card"
          @click="selectDevice(device)"
        >
          <div class="device-info">
            <h3>{{ device.deviceId }}</h3>
            <p>{{ device.serialNumber }}</p>
            <div class="device-status">
              <span class="status-badge" :class="device.status">
                {{ device.status }}
              </span>
            </div>
          </div>
          <div class="device-actions">
            <button @click.stop="connectToDevice(device)" class="btn btn-primary">
              Connect
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Connection Instructions -->
    <div class="instructions">
      <h2>Connection Instructions</h2>
      <div class="instructions-content">
        <div class="instruction-step">
          <div class="step-number">1</div>
          <div class="step-content">
            <h3>Power On Device</h3>
            <p>Ensure your ECUBridge device is powered on and in range</p>
          </div>
        </div>
        
        <div class="instruction-step">
          <div class="step-number">2</div>
          <div class="step-content">
            <h3>Connect to Wi-Fi</h3>
            <p>Connect your device to the ECUBridge Wi-Fi network</p>
          </div>
        </div>
        
        <div class="instruction-step">
          <div class="step-number">3</div>
          <div class="step-content">
            <h3>Start Discovery</h3>
            <p>Use the automatic scan or manual connection methods above</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Error Messages -->
    <div v-if="errorMessage" class="error-message">
      <div class="error-content">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/>
          <line x1="15" y1="9" x2="9" y2="15"/>
          <line x1="9" y1="9" x2="15" y2="15"/>
        </svg>
        <span>{{ errorMessage }}</span>
        <button @click="clearError" class="btn-close">×</button>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { useDeviceStore } from '../stores/device';
import { useToast } from 'vue-toastification';

export default {
  name: 'DeviceDiscovery',
  setup() {
    const router = useRouter();
    const deviceStore = useDeviceStore();
    const toast = useToast();

    // Reactive state
    const isScanning = ref(false);
    const isScanningQR = ref(false);
    const discoveredDevices = ref([]);
    const manualDeviceId = ref('');
    const manualProvisionToken = ref('');
    const errorMessage = ref('');
    const qrVideo = ref(null);
    const qrCodeReader = ref(null);

    // Computed properties
    const canConnectManually = computed(() => {
      return manualDeviceId.value && manualProvisionToken.value;
    });

    const deviceIdError = computed(() => {
      if (!manualDeviceId.value) return '';
      if (!manualDeviceId.value.match(/^ECUBRIDGE-\d{4}$/)) {
        return 'Invalid device ID format';
      }
      return '';
    });

    const tokenError = computed(() => {
      if (!manualProvisionToken.value) return '';
      if (manualProvisionToken.value.length < 10) {
        return 'Token too short';
      }
      return '';
    });

    // Methods
    const startScan = async () => {
      isScanning.value = true;
      discoveredDevices.value = [];
      
      try {
        // Simulate device discovery
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Mock discovered devices
        discoveredDevices.value = [
          {
            deviceId: 'ECUBRIDGE-0001',
            serialNumber: 'SN0001',
            status: 'available',
            signalStrength: 'strong'
          },
          {
            deviceId: 'ECUBRIDGE-0002',
            serialNumber: 'SN0002',
            status: 'en_cliente',
            signalStrength: 'medium'
          }
        ];
        
        toast.success(`Found ${discoveredDevices.value.length} devices`);
      } catch (error) {
        console.error('Scan error:', error);
        toast.error('Failed to scan for devices');
        errorMessage.value = 'Failed to scan for devices. Please try again.';
      } finally {
        isScanning.value = false;
      }
    };

    const connectToDevice = async (device) => {
      try {
        await deviceStore.connect(device.deviceId, 'auto-discovery');
        toast.success(`Connected to ${device.deviceId}`);
        router.push({ 
          name: 'DeviceOverview', 
          params: { deviceId: device.deviceId } 
        });
      } catch (error) {
        console.error('Connection error:', error);
        toast.error('Failed to connect to device');
        errorMessage.value = 'Failed to connect to device. Please check your connection.';
      }
    };

    const connectManually = async () => {
      if (!canConnectManually.value) return;
      
      try {
        await deviceStore.connect(manualDeviceId.value, manualProvisionToken.value);
        toast.success(`Connected to ${manualDeviceId.value}`);
        router.push({ 
          name: 'DeviceOverview', 
          params: { deviceId: manualDeviceId.value } 
        });
      } catch (error) {
        console.error('Manual connection error:', error);
        toast.error('Failed to connect to device');
        errorMessage.value = 'Failed to connect to device. Please verify your credentials.';
      }
    };

    const selectDevice = (device) => {
      console.log('Selected device:', device);
    };

    const startQRScan = () => {
      isScanningQR.value = true;
      
      // Request camera access
      navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
        .then(stream => {
          if (qrVideo.value) {
            qrVideo.value.srcObject = stream;
          }
        })
        .catch(error => {
          console.error('Camera access error:', error);
          toast.error('Camera access denied');
          isScanningQR.value = false;
        });
    };

    const stopQRScan = () => {
      isScanningQR.value = false;
      if (qrVideo.value && qrVideo.value.srcObject) {
        const tracks = qrVideo.value.srcObject.getTracks();
        tracks.forEach(track => track.stop());
        qrVideo.value.srcObject = null;
      }
    };

    const clearError = () => {
      errorMessage.value = '';
    };

    // Lifecycle hooks
    onMounted(() => {
      // Initialize any required services
    });

    onUnmounted(() => {
      stopQRScan();
    });

    return {
      isScanning,
      isScanningQR,
      discoveredDevices,
      manualDeviceId,
      manualProvisionToken,
      errorMessage,
      qrVideo,
      canConnectManually,
      deviceIdError,
      tokenError,
      startScan,
      connectToDevice,
      connectManually,
      selectDevice,
      startQRScan,
      stopQRScan,
      clearError
    };
  }
};
</script>

<style scoped>
.device-discovery {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

.header {
  text-align: center;
  margin-bottom: 3rem;
}

.header-content h1 {
  font-size: 2.5rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 1rem;
}

.header-content p {
  font-size: 1.1rem;
  color: #6b7280;
  max-width: 600px;
  margin: 0 auto;
}

.discovery-methods {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 2rem;
  margin-bottom: 3rem;
}

.discovery-section h2 {
  font-size: 1.5rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 1rem;
}

.discovery-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  border: 1px solid #e5e7eb;
  transition: all 0.2s;
}

.discovery-card:hover {
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}

.icon {
  width: 48px;
  height: 48px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.card-header h3 {
  font-size: 1.2rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
}

.discovery-card p {
  color: #6b7280;
  margin-bottom: 1.5rem;
  line-height: 1.6;
}

.manual-connection {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.input-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.input-group label {
  font-weight: 500;
  color: #374151;
}

.input-group input {
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.2s;
}

.input-group input:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.input-group input.error {
  border-color: #ef4444;
}

.error-message {
  color: #ef4444;
  font-size: 0.875rem;
}

.qr-scanner {
  margin-top: 1rem;
}

.qr-placeholder {
  text-align: center;
  padding: 2rem;
  background: #f9fafb;
  border-radius: 8px;
  border: 2px dashed #d1d5db;
}

.camera-container {
  position: relative;
  width: 100%;
  max-width: 400px;
  margin: 0 auto;
}

.camera-container video {
  width: 100%;
  height: 300px;
  object-fit: cover;
  border-radius: 8px;
}

.scan-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.scan-frame {
  width: 200px;
  height: 200px;
  border: 2px solid #667eea;
  border-radius: 8px;
  position: relative;
}

.scan-frame::before,
.scan-frame::after {
  content: '';
  position: absolute;
  width: 20px;
  height: 20px;
  border: 3px solid #667eea;
}

.scan-frame::before {
  top: -3px;
  left: -3px;
  border-right: none;
  border-bottom: none;
}

.scan-frame::after {
  bottom: -3px;
  right: -3px;
  border-left: none;
  border-top: none;
}

.discovered-devices {
  margin-bottom: 3rem;
}

.discovered-devices h2 {
  font-size: 1.5rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 1.5rem;
}

.devices-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
}

.device-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  border: 1px solid #e5e7eb;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.device-card:hover {
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.device-info h3 {
  font-size: 1.1rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 0.5rem 0;
}

.device-info p {
  color: #6b7280;
  margin: 0 0 0.5rem 0;
  font-size: 0.9rem;
}

.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 500;
  text-transform: uppercase;
}

.status-badge.available {
  background: #dcfce7;
  color: #166534;
}

.status-badge.en_cliente {
  background: #dbeafe;
  color: #1e40af;
}

.instructions {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  border: 1px solid #e5e7eb;
}

.instructions h2 {
  font-size: 1.5rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 1.5rem;
}

.instructions-content {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.instruction-step {
  display: flex;
  gap: 1rem;
  align-items: flex-start;
}

.step-number {
  width: 32px;
  height: 32px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  flex-shrink: 0;
}

.step-content h3 {
  font-size: 1.1rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 0.5rem 0;
}

.step-content p {
  color: #6b7280;
  margin: 0;
  line-height: 1.6;
}

.error-message {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #dc2626;
  padding: 1rem;
  border-radius: 8px;
  margin-top: 1rem;
}

.error-content {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.btn-close {
  background: none;
  border: none;
  color: #dc2626;
  font-size: 1.5rem;
  cursor: pointer;
  margin-left: auto;
}

.btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}

.btn-secondary {
  background: #f3f4f6;
  color: #374151;
  border: 1px solid #d1d5db;
}

.btn-secondary:hover {
  background: #e5e7eb;
}

.btn-danger {
  background: #ef4444;
  color: white;
}

.btn-danger:hover {
  background: #dc2626;
}

.spinner {
  width: 16px;
  height: 16px;
  border: 2px solid transparent;
  border-top: 2px solid currentColor;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* Responsive design */
@media (max-width: 768px) {
  .device-discovery {
    padding: 1rem;
  }
  
  .discovery-methods {
    grid-template-columns: 1fr;
  }
  
  .devices-grid {
    grid-template-columns: 1fr;
  }
  
  .device-card {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .device-actions {
    width: 100%;
  }
  
  .btn {
    width: 100%;
  }
}
</style>
