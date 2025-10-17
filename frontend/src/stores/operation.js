import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import axios from 'axios';
import { useToast } from 'vue-toastification';

export const useOperationStore = defineStore('operation', () => {
  const toast = useToast();
  
  // State
  const currentOperation = ref(null);
  const operationHistory = ref([]);
  const isOperationRunning = ref(false);
  const operationProgress = ref(0);
  const operationStatus = ref('idle');
  const operationLogs = ref([]);
  
  // Computed
  const hasActiveOperation = computed(() => isOperationRunning.value && currentOperation.value);
  const operationType = computed(() => currentOperation.value?.type || null);
  const operationJobId = computed(() => currentOperation.value?.jobId || null);
  
  // Actions
  const startOperation = async (deviceId, packageId, type, operatorName) => {
    try {
      isOperationRunning.value = true;
      operationStatus.value = 'starting';
      operationProgress.value = 0;
      operationLogs.value = [];
      
      const response = await axios.post('/api/operations/start', {
        deviceId,
        packageId,
        type,
        operatorName
      });
      
      currentOperation.value = {
        jobId: response.data.jobId,
        deviceId,
        packageId,
        type,
        operatorName,
        startedAt: new Date(),
        status: 'pending',
        reservedCredits: response.data.reservedCredits
      };
      
      operationStatus.value = 'pending';
      toast.success('Operation started successfully');
      
      return response.data;
    } catch (error) {
      console.error('Failed to start operation:', error);
      isOperationRunning.value = false;
      operationStatus.value = 'failed';
      toast.error('Failed to start operation');
      throw new Error(`Failed to start operation: ${error.message}`);
    }
  };
  
  const getOperationStatus = async (jobId) => {
    try {
      const response = await axios.get(`/api/operations/${jobId}/status`);
      
      if (currentOperation.value && currentOperation.value.jobId === jobId) {
        currentOperation.value.status = response.data.status;
        operationProgress.value = response.data.progress || 0;
        operationStatus.value = response.data.status;
        
        if (response.data.message) {
          operationLogs.value.push({
            timestamp: new Date(),
            message: response.data.message,
            type: 'info'
          });
        }
      }
      
      return response.data;
    } catch (error) {
      console.error('Failed to get operation status:', error);
      throw new Error('Failed to get operation status');
    }
  };
  
  const reportOperationResult = async (jobId, result, logs, backupSha, flashedSha) => {
    try {
      const response = await axios.post(`/api/operations/${jobId}/result`, {
        result,
        logs,
        backupSha,
        flashedSha
      });
      
      if (currentOperation.value && currentOperation.value.jobId === jobId) {
        currentOperation.value.status = result;
        currentOperation.value.finishedAt = new Date();
        currentOperation.value.result = result;
        currentOperation.value.logs = logs;
        currentOperation.value.backupSha = backupSha;
        currentOperation.value.flashedSha = flashedSha;
        
        // Add to history
        operationHistory.value.unshift({
          ...currentOperation.value,
          id: Date.now()
        });
        
        // Update status
        operationStatus.value = result;
        isOperationRunning.value = false;
        
        if (result === 'success') {
          toast.success('Operation completed successfully');
        } else {
          toast.error('Operation failed');
        }
      }
      
      return response.data;
    } catch (error) {
      console.error('Failed to report operation result:', error);
      throw new Error('Failed to report operation result');
    }
  };
  
  const cancelOperation = async (jobId) => {
    try {
      const response = await axios.post(`/api/operations/${jobId}/cancel`);
      
      if (currentOperation.value && currentOperation.value.jobId === jobId) {
        currentOperation.value.status = 'cancelled';
        currentOperation.value.finishedAt = new Date();
        operationStatus.value = 'cancelled';
        isOperationRunning.value = false;
        
        toast.info('Operation cancelled');
      }
      
      return response.data;
    } catch (error) {
      console.error('Failed to cancel operation:', error);
      throw new Error('Failed to cancel operation');
    }
  };
  
  const getOperationHistory = async (deviceId) => {
    try {
      const response = await axios.get(`/api/operations/device/${deviceId}`);
      operationHistory.value = response.data.operations;
      return response.data;
    } catch (error) {
      console.error('Failed to get operation history:', error);
      throw new Error('Failed to get operation history');
    }
  };
  
  const clearCurrentOperation = () => {
    currentOperation.value = null;
    isOperationRunning.value = false;
    operationProgress.value = 0;
    operationStatus.value = 'idle';
    operationLogs.value = [];
  };
  
  const updateOperationProgress = (progressData) => {
    if (currentOperation.value && currentOperation.value.jobId === progressData.jobId) {
      operationProgress.value = progressData.progress || 0;
      operationStatus.value = progressData.status || operationStatus.value;
      
      if (progressData.message) {
        operationLogs.value.push({
          timestamp: new Date(progressData.timestamp),
          message: progressData.message,
          type: 'update'
        });
      }
    }
  };
  
  const addOperationLog = (message, type = 'info') => {
    operationLogs.value.push({
      timestamp: new Date(),
      message,
      type
    });
  };
  
  const getOperationLogs = () => {
    return operationLogs.value;
  };
  
  const getOperationSummary = () => {
    if (!currentOperation.value) return null;
    
    return {
      jobId: currentOperation.value.jobId,
      type: currentOperation.value.type,
      status: operationStatus.value,
      progress: operationProgress.value,
      startedAt: currentOperation.value.startedAt,
      duration: currentOperation.value.startedAt ? 
        Date.now() - new Date(currentOperation.value.startedAt).getTime() : 0,
      logsCount: operationLogs.value.length
    };
  };
  
  return {
    // State
    currentOperation,
    operationHistory,
    isOperationRunning,
    operationProgress,
    operationStatus,
    operationLogs,
    
    // Computed
    hasActiveOperation,
    operationType,
    operationJobId,
    
    // Actions
    startOperation,
    getOperationStatus,
    reportOperationResult,
    cancelOperation,
    getOperationHistory,
    clearCurrentOperation,
    updateOperationProgress,
    addOperationLog,
    getOperationLogs,
    getOperationSummary
  };
});
