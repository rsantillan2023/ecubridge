<template>
  <div class="splash-screen">
    <div class="splash-content">
      <!-- Logo Animation -->
      <div class="logo-container">
        <div class="logo-icon">🔧</div>
        <h1 class="logo-text">FlashBox</h1>
        <p class="logo-subtitle">by Dataracing Chiptunning</p>
        <p class="logo-tagline">Reprogramá tu ECU. Rápido. Seguro.</p>
      </div>

      <!-- Loading Animation -->
      <div class="loading-container">
        <div class="loading-spinner"></div>
        <p class="loading-text">Detectando dispositivo...</p>
      </div>

      <!-- Progress Bar -->
      <div class="progress-container">
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: progress + '%' }"></div>
        </div>
        <span class="progress-text">{{ Math.round(progress) }}%</span>
      </div>
    </div>

    <!-- Background Animation -->
    <div class="background-animation">
      <div class="floating-shape shape-1"></div>
      <div class="floating-shape shape-2"></div>
      <div class="floating-shape shape-3"></div>
      <div class="floating-shape shape-4"></div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';

export default {
  name: 'Splash',
  setup() {
    const router = useRouter();
    const progress = ref(0);

    // Detect if device is mobile or desktop
    const isMobileDevice = () => {
      const userAgent = navigator.userAgent || navigator.vendor || window.opera;
      
      // Check for mobile indicators
      const mobileRegex = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i;
      const isMobileUserAgent = mobileRegex.test(userAgent);
      
      // Check screen size
      const isMobileScreen = window.innerWidth <= 768;
      
      // Check for touch capability
      const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      
      // Consider it mobile if any of these conditions are true
      return isMobileUserAgent || (isMobileScreen && isTouchDevice);
    };

    // Simulate loading progress
    const simulateLoading = () => {
      const interval = setInterval(() => {
        progress.value += Math.random() * 15;
        if (progress.value >= 100) {
          progress.value = 100;
          clearInterval(interval);
          
          // Wait a bit more for smooth transition
          setTimeout(() => {
            const isMobile = isMobileDevice();
            const targetRoute = isMobile ? '/newhome' : '/admin';
            
            console.log('Splash - Device detection:', {
              isMobile,
              userAgent: navigator.userAgent,
              screenWidth: window.innerWidth,
              hasTouch: 'ontouchstart' in window,
              targetRoute
            });
            
            console.log(`Splash - Redirecting to ${targetRoute}`);
            router.push(targetRoute);
          }, 800);
        }
      }, 200);
    };

    onMounted(() => {
      console.log('Splash mounted - Starting device detection and loading simulation');
      // Marcar que se ha visto el splash
      localStorage.setItem('hasSeenSplash', 'true');
      // Start loading simulation with device detection
      simulateLoading();
    });

    return {
      progress
    };
  }
};
</script>

<style scoped>
.splash-screen {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: #000000;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  overflow: hidden;
}

.splash-content {
  text-align: center;
  color: white;
  z-index: 2;
  position: relative;
}

.logo-container {
  margin-bottom: 3rem;
  animation: fadeInUp 1s ease-out;
}

.logo-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
  animation: bounce 2s infinite;
}

.logo-text {
  font-size: 3rem;
  font-weight: 700;
  margin: 0 0 0.1rem 0;
  background: linear-gradient(45deg, #fff, #f0f0f0);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.logo-subtitle {
  font-size: 0.8rem;
  opacity: 0.7;
  margin: 0 0 0.8rem 0;
  font-weight: 300;
  color: #ccc;
}

.logo-tagline {
  font-size: 1.2rem;
  opacity: 0.9;
  margin: 0;
  font-weight: 300;
}

.loading-container {
  margin-bottom: 2rem;
  animation: fadeInUp 1s ease-out 0.5s both;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid rgba(255, 255, 255, 0.3);
  border-top: 3px solid white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 1rem;
}

.loading-text {
  font-size: 1rem;
  opacity: 0.8;
  margin: 0;
}

.progress-container {
  animation: fadeInUp 1s ease-out 1s both;
}

.progress-bar {
  width: 200px;
  height: 4px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 2px;
  overflow: hidden;
  margin: 0 auto 0.5rem;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #10b981, #34d399);
  border-radius: 2px;
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 0.9rem;
  opacity: 0.8;
  font-weight: 500;
}

/* Background Animation */
.background-animation {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1;
}

.floating-shape {
  position: absolute;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  animation: float 6s ease-in-out infinite;
}

.shape-1 {
  width: 80px;
  height: 80px;
  top: 20%;
  left: 10%;
  animation-delay: 0s;
}

.shape-2 {
  width: 120px;
  height: 120px;
  top: 60%;
  right: 15%;
  animation-delay: 2s;
}

.shape-3 {
  width: 60px;
  height: 60px;
  bottom: 30%;
  left: 20%;
  animation-delay: 4s;
}

.shape-4 {
  width: 100px;
  height: 100px;
  top: 10%;
  right: 30%;
  animation-delay: 1s;
}

/* Animations */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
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

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

@keyframes float {
  0%, 100% {
    transform: translateY(0px) rotate(0deg);
  }
  50% {
    transform: translateY(-20px) rotate(180deg);
  }
}

/* Responsive */
@media (max-width: 768px) {
  .logo-text {
    font-size: 2.5rem;
  }
  
  .logo-subtitle {
    font-size: 0.7rem;
  }
  
  .logo-tagline {
    font-size: 1rem;
  }
  
  .progress-bar {
    width: 150px;
  }
  
  .floating-shape {
    display: none;
  }
}
</style>
