import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import axios from 'axios';
import { useToast } from 'vue-toastification';

export const useDeviceStore = defineStore('device', () => {
  const toast = useToast();
  
  // State
  const currentDevice = ref(null);
  const deviceInfo = ref(null);
  const isConnected = ref(false);
  const connectionStatus = ref('disconnected');
  const lastSeen = ref(null);
  
  // Computed
  const deviceId = computed(() => currentDevice.value?.deviceId || null);
  const credits = computed(() => deviceInfo.value?.credits || 0);
  const reservedCredits = computed(() => deviceInfo.value?.reservedCredits || 0);
  const availableCredits = computed(() => credits.value - reservedCredits.value);
  const deviceStatus = computed(() => deviceInfo.value?.status || 'unknown');
  
  // Actions
  const connect = async (deviceId, provisionToken = null) => {
    try {
      connectionStatus.value = 'connecting';
      
      // If provisionToken is provided, it's a manual connection
      if (provisionToken && provisionToken !== 'auto-discovery') {
        await authenticateDevice(deviceId, provisionToken);
      } else {
        // Auto-discovery connection
        await discoverDevice(deviceId);
      }
      
      // Get device information
      await fetchDeviceInfo(deviceId);
      
      currentDevice.value = {
        deviceId,
        connectedAt: new Date(),
        connectionType: provisionToken ? 'manual' : 'auto'
      };
      
      isConnected.value = true;
      connectionStatus.value = 'connected';
      
      // Save to localStorage
      localStorage.setItem('ecubridge-device', JSON.stringify(currentDevice.value));
      
      toast.success(`Connected to ${deviceId}`);
      
    } catch (error) {
      console.error('Device connection error:', error);
      connectionStatus.value = 'disconnected';
      throw new Error(`Failed to connect to device: ${error.message}`);
    }
  };
  
  const disconnect = async () => {
    try {
      // Clear device data
      currentDevice.value = null;
      deviceInfo.value = null;
      isConnected.value = false;
      connectionStatus.value = 'disconnected';
      lastSeen.value = null;
      
      // Remove from localStorage
      localStorage.removeItem('ecubridge-device');
      
      toast.info('Disconnected from device');
      
    } catch (error) {
      console.error('Device disconnection error:', error);
      throw new Error(`Failed to disconnect from device: ${error.message}`);
    }
  };
  
  const fetchDeviceInfo = async (deviceId) => {
    try {
      const response = await axios.get(`/api/devices/${deviceId}`);
      deviceInfo.value = response.data;
      lastSeen.value = new Date();
      
      return response.data;
    } catch (error) {
      console.error('Failed to fetch device info:', error);
      throw new Error('Failed to fetch device information');
    }
  };
  
  const updateCredits = async (deviceId) => {
    try {
      const response = await axios.get(`/api/devices/${deviceId}`);
      deviceInfo.value = response.data;
      lastSeen.value = new Date();
      
      return response.data;
    } catch (error) {
      console.error('Failed to update credits:', error);
      throw new Error('Failed to update device credits');
    }
  };
  
  const reserveCredits = async (deviceId, credits) => {
    try {
      const response = await axios.post(`/api/operations/start`, {
        deviceId,
        credits,
        type: 'reserve'
      });
      
      // Update local state
      if (deviceInfo.value) {
        deviceInfo.value.reservedCredits += credits;
      }
      
      return response.data;
    } catch (error) {
      console.error('Failed to reserve credits:', error);
      throw new Error('Failed to reserve credits');
    }
  };
  
  const releaseCredits = async (deviceId, credits) => {
    try {
      const response = await axios.post(`/api/operations/cancel`, {
        deviceId,
        credits,
        type: 'release'
      });
      
      // Update local state
      if (deviceInfo.value) {
        deviceInfo.value.reservedCredits = Math.max(0, deviceInfo.value.reservedCredits - credits);
      }
      
      return response.data;
    } catch (error) {
      console.error('Failed to release credits:', error);
      throw new Error('Failed to release credits');
    }
  };
  
  const setCurrentDevice = (device) => {
    currentDevice.value = device;
    isConnected.value = true;
    connectionStatus.value = 'connected';
  };
  
  const updateDeviceStatus = (statusData) => {
    if (deviceInfo.value) {
      deviceInfo.value = { ...deviceInfo.value, ...statusData };
    }
  };
  
  // Private methods
  const authenticateDevice = async (deviceId, provisionToken) => {
    try {
      // This would be a local handshake with the device
      // For now, we'll simulate the authentication
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // In a real implementation, this would:
      // 1. Connect to device's local API
      // 2. Send provisionToken for authentication
      // 3. Receive device confirmation
      
      return true;
    } catch (error) {
      throw new Error('Device authentication failed');
    }
  };
  
  const discoverDevice = async (deviceId) => {
    try {
      // This would be automatic discovery via Wi-Fi
      // For now, we'll simulate the discovery
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // In a real implementation, this would:
      // 1. Scan for ECUBridge SSIDs
      // 2. Connect to device's local network
      // 3. Perform handshake to get deviceId
      
      return true;
    } catch (error) {
      throw new Error('Device discovery failed');
    }
  };
  
  return {
    // State
    currentDevice,
    deviceInfo,
    isConnected,
    connectionStatus,
    lastSeen,
    
    // Computed
    deviceId,
    credits,
    reservedCredits,
    availableCredits,
    deviceStatus,
    
    // Actions
    connect,
    disconnect,
    fetchDeviceInfo,
    updateCredits,
    reserveCredits,
    releaseCredits,
    setCurrentDevice,
    updateDeviceStatus
  };
});
