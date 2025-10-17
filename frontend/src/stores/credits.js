import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import axios from 'axios';
import { useToast } from 'vue-toastification';

export const useCreditsStore = defineStore('credits', () => {
  const toast = useToast();
  
  // State
  const packages = ref([]);
  const selectedPackage = ref(null);
  const currentPayment = ref(null);
  const transactions = ref([]);
  const isLoading = ref(false);
  const isProcessing = ref(false);
  
  // Computed
  const availablePackages = computed(() => 
    packages.value.filter(pkg => pkg.active && pkg.isValid)
  );
  
  const recentTransactions = computed(() => 
    transactions.value.slice(0, 10)
  );
  
  const totalCredits = computed(() => {
    if (transactions.value.length === 0) return 0;
    return transactions.value[0].balanceAfter;
  });
  
  // Actions
  const loadPackages = async () => {
    try {
      isLoading.value = true;
      const response = await axios.get('/api/credits/packages');
      packages.value = response.data.packages;
    } catch (error) {
      console.error('Error loading packages:', error);
      toast.error('Error al cargar los paquetes');
      throw error;
    } finally {
      isLoading.value = false;
    }
  };

  // Mock data for development
  const mockPackages = [
    {
      packageId: 'CP001',
      name: 'Paquete Básico',
      description: 'Perfecto para empezar con operaciones básicas',
      price: 5000, // en centavos
      currency: 'ARS',
      credits: 10,
      active: true,
      metadata: {
        category: 'basic',
        features: ['Soporte básico', 'Operaciones estándar'],
        discountPercentage: 0
      },
      effectivePrice: 5000,
      savings: 0,
      pricePerCredit: 500,
      isValid: true
    },
    {
      packageId: 'CP002',
      name: 'Paquete Estándar',
      description: 'Ideal para uso regular con mejor valor',
      price: 12000,
      currency: 'ARS',
      credits: 30,
      active: true,
      metadata: {
        category: 'standard',
        features: ['Soporte prioritario', 'Operaciones avanzadas', 'Backup automático'],
        discountPercentage: 10
      },
      effectivePrice: 10800,
      savings: 1200,
      pricePerCredit: 360,
      isValid: true
    },
    {
      packageId: 'CP003',
      name: 'Paquete Premium',
      description: 'Para profesionales que necesitan más créditos',
      price: 20000,
      currency: 'ARS',
      credits: 60,
      active: true,
      metadata: {
        category: 'premium',
        features: ['Soporte 24/7', 'Todas las operaciones', 'Backup premium', 'Análisis avanzado'],
        discountPercentage: 15
      },
      effectivePrice: 17000,
      savings: 3000,
      pricePerCredit: 283,
      isValid: true
    },
    {
      packageId: 'CP004',
      name: 'Paquete Profesional',
      description: 'Para talleres y profesionales con alto volumen',
      price: 35000,
      currency: 'ARS',
      credits: 120,
      active: true,
      metadata: {
        category: 'professional',
        features: ['Soporte dedicado', 'Operaciones ilimitadas', 'Backup empresarial', 'Reportes detallados'],
        discountPercentage: 20
      },
      effectivePrice: 28000,
      savings: 7000,
      pricePerCredit: 233,
      isValid: true
    }
  ];

  const fetchPackages = async () => {
    try {
      isLoading.value = true;
      console.log('🔄 Cargando paquetes de crédito desde el backend...');
      
      // Detectar automáticamente la URL del backend
      const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
      const backendUrl = isLocalhost ? 'http://localhost:3001' : `http://${window.location.hostname}:3001`;
      
      console.log('🌐 Usando backend URL:', backendUrl);
      
      // Hacer llamada real al endpoint GET /api/catalog/credits
      const response = await fetch(`${backendUrl}/api/catalog/credits?active=true`);
      
      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('✅ Paquetes de crédito obtenidos:', data);
      
      packages.value = data.packages || [];
      
    } catch (error) {
      console.error('❌ Error cargando paquetes desde el backend:', error);
      console.log('🔄 Usando datos mock como fallback...');
      
      // En caso de error, usar datos mock como fallback
      packages.value = mockPackages;
      
      toast.warning('Usando datos de prueba - Backend no disponible');
    } finally {
      isLoading.value = false;
    }
  };

  const fetchTransactions = async () => {
    try {
      // Mock transactions
      transactions.value = [
        {
          _id: 'tx001',
          type: 'purchase',
          amount: 30,
          balanceAfter: 25,
          status: 'completed',
          description: 'Compra de paquete Estándar',
          createdAt: new Date(Date.now() - 86400000) // 1 día atrás
        },
        {
          _id: 'tx002',
          type: 'consumption',
          amount: 15,
          balanceAfter: 10,
          status: 'completed',
          description: 'Aplicación de firmware Stage 1',
          createdAt: new Date(Date.now() - 172800000) // 2 días atrás
        }
      ];
    } catch (error) {
      console.error('Error loading transactions:', error);
      throw error;
    }
  };
  
  const loadTransactions = async (deviceId) => {
    try {
      const response = await axios.get(`/api/credits/device/${deviceId}`);
      transactions.value = response.data.transactions;
    } catch (error) {
      console.error('Error loading transactions:', error);
      throw error;
    }
  };
  
  const selectPackage = (pkg) => {
    selectedPackage.value = pkg;
  };
  
  const createPayment = async (deviceId, packageId) => {
    try {
      isProcessing.value = true;
      
      const response = await axios.post('/api/credits/payments/create', {
        deviceId,
        packageId
      });
      
      currentPayment.value = response.data;
      return response.data;
    } catch (error) {
      console.error('Error creating payment:', error);
      toast.error('Error al crear el pago');
      throw error;
    } finally {
      isProcessing.value = false;
    }
  };
  
  const getPaymentStatus = async (paymentId) => {
    try {
      const response = await axios.get(`/api/credits/payments/status/${paymentId}`);
      return response.data;
    } catch (error) {
      console.error('Error getting payment status:', error);
      throw error;
    }
  };
  
  const reserveCredits = async (deviceId, credits) => {
    try {
      const response = await axios.post('/api/credits/reserve', {
        deviceId,
        credits
      });
      
      toast.success(`${credits} créditos reservados`);
      return response.data;
    } catch (error) {
      console.error('Error reserving credits:', error);
      toast.error('Error al reservar créditos');
      throw error;
    }
  };
  
  const commitCredits = async (deviceId, credits, operationId) => {
    try {
      const response = await axios.post('/api/credits/commit', {
        deviceId,
        credits,
        operationId
      });
      
      toast.success(`${credits} créditos consumidos`);
      return response.data;
    } catch (error) {
      console.error('Error committing credits:', error);
      toast.error('Error al consumir créditos');
      throw error;
    }
  };
  
  const releaseCredits = async (deviceId, credits) => {
    try {
      const response = await axios.post('/api/credits/release', {
        deviceId,
        credits
      });
      
      toast.info(`${credits} créditos liberados`);
      return response.data;
    } catch (error) {
      console.error('Error releasing credits:', error);
      toast.error('Error al liberar créditos');
      throw error;
    }
  };
  
  const checkCreditsSufficient = (requiredCredits) => {
    return totalCredits.value >= requiredCredits;
  };
  
  const getRecommendedPackage = (requiredCredits) => {
    if (requiredCredits <= 0) return null;
    
    // Find the smallest package that covers the required credits
    const suitablePackages = availablePackages.value.filter(
      pkg => pkg.credits >= requiredCredits
    );
    
    if (suitablePackages.length === 0) return null;
    
    // Return the package with the best value (lowest price per credit)
    return suitablePackages.reduce((best, current) => 
      current.pricePerCredit < best.pricePerCredit ? current : best
    );
  };
  
  const formatPrice = (price) => {
    return (price / 100).toFixed(2);
  };
  
  const formatCredits = (credits) => {
    return credits.toLocaleString('es-AR');
  };
  
  const clearSelection = () => {
    selectedPackage.value = null;
    currentPayment.value = null;
  };
  
  const reset = () => {
    packages.value = [];
    selectedPackage.value = null;
    currentPayment.value = null;
    transactions.value = [];
    isLoading.value = false;
    isProcessing.value = false;
  };
  
  return {
    // State
    packages,
    selectedPackage,
    currentPayment,
    transactions,
    isLoading,
    isProcessing,
    
    // Computed
    availablePackages,
    recentTransactions,
    totalCredits,
    
    // Actions
    loadPackages,
    fetchPackages,
    fetchTransactions,
    loadTransactions,
    selectPackage,
    createPayment,
    getPaymentStatus,
    reserveCredits,
    commitCredits,
    releaseCredits,
    checkCreditsSufficient,
    getRecommendedPackage,
    formatPrice,
    formatCredits,
    clearSelection,
    reset
  };
});
