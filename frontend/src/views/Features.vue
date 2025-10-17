<template>
  <div class="features-page">
    <!-- Hero Section -->
    <section class="hero">
      <div class="hero-background">
        <div class="gradient-orb orb-1"></div>
        <div class="gradient-orb orb-2"></div>
        <div class="gradient-orb orb-3"></div>
      </div>
      
      <div class="hero-container">
        <div class="hero-content">
          <div class="hero-badge">
            <span class="badge-icon">⚡</span>
            <span class="badge-text">Tecnología Avanzada</span>
          </div>
          
          <h1 class="hero-title">
            <span class="title-main">DataRacing FlashBox</span>
            <span class="title-sub">Dispositivo de flasheo OBD de última generación</span>
          </h1>
          
          <p class="hero-description">
            Actualiza, optimiza o restaura el firmware de tu vehículo directamente desde tu teléfono. 
            Control total sobre mapas, respaldos automáticos y verificación de estado en tiempo real.
          </p>
          
          <div class="hero-cta">
            <button class="cta-button" @click="scrollToContent">
              <span>Descubre las características</span>
              <span class="cta-arrow">↓</span>
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- Key Features Section -->
    <section class="key-features">
      <div class="container">
        <div class="section-header">
          <h2>Características Destacadas</h2>
          <p>Funcionalidades que hacen de FlashBox la solución más completa del mercado</p>
        </div>
        
        <div class="features-grid">
          <div class="feature-card">
            <div class="feature-icon">💾</div>
            <h3>Respaldo Automático</h3>
            <p>Respaldo automático del firmware original (stock) antes de cada operación para garantizar la seguridad total.</p>
            <ul class="feature-list">
              <li>Backup automático pre-flash</li>
              <li>Almacenamiento seguro</li>
              <li>Restauración garantizada</li>
            </ul>
          </div>
          
          <div class="feature-card">
            <div class="feature-icon">🗺️</div>
            <h3>Múltiples Mapas Optimizados</h3>
            <p>Diferentes mapas disponibles para distintos objetivos: rendimiento, economía, uso urbano y más.</p>
            <ul class="feature-list">
              <li>Mapas de rendimiento</li>
              <li>Mapas de economía</li>
              <li>Mapas urbanos</li>
              <li>Optimización personalizada</li>
            </ul>
          </div>
          
          <div class="feature-card">
            <div class="feature-icon">✅</div>
            <h3>Verificación de Integridad</h3>
            <p>Verificación de integridad post-flash para asegurar que el proceso fue exitoso y el vehículo funciona correctamente.</p>
            <ul class="feature-list">
              <li>Verificación automática</li>
              <li>Validación de checksums</li>
              <li>Confirmación de éxito</li>
            </ul>
          </div>
          
          <div class="feature-card">
            <div class="feature-icon">🔄</div>
            <h3>Control Bidireccional</h3>
            <p>Pruebas activas para actuar sobre actuadores y sensores, permitiendo diagnósticos avanzados.</p>
            <ul class="feature-list">
              <li>Pruebas de actuadores</li>
              <li>Diagnóstico de sensores</li>
              <li>Control en tiempo real</li>
            </ul>
          </div>
          
          <div class="feature-card">
            <div class="feature-icon">📱</div>
            <h3>Interfaz Intuitiva</h3>
            <p>App disponible para Android e iOS con alertas de voltaje y estado, interfaz moderna y fácil de usar.</p>
            <ul class="feature-list">
              <li>App Android / iOS</li>
              <li>Alertas de voltaje</li>
              <li>Monitoreo de estado</li>
              <li>Interfaz moderna</li>
            </ul>
          </div>
          
          <div class="feature-card">
            <div class="feature-icon">🔒</div>
            <h3>Seguridad Avanzada</h3>
            <p>Seguridad mediante licencia y token para evitar uso no autorizado y proteger tus operaciones.</p>
            <ul class="feature-list">
              <li>Autenticación por token</li>
              <li>Licencias seguras</li>
              <li>Protección anti-piratería</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <!-- Recovery Section -->
    <section class="recovery-section">
      <div class="container">
        <div class="recovery-content">
          <div class="recovery-text">
            <h2>Modo Recovery</h2>
            <p>En caso de interrupción o error durante el proceso, FlashBox incluye un modo recovery automático que permite restaurar el firmware original de forma segura.</p>
            <ul class="recovery-features">
              <li>Recovery automático</li>
              <li>Restauración segura</li>
              <li>Protección contra fallos</li>
              <li>Recuperación garantizada</li>
            </ul>
          </div>
          <div class="recovery-visual">
            <div class="recovery-icon">🛡️</div>
          </div>
        </div>
      </div>
    </section>

    <!-- How It Works Section -->
    <section class="how-it-works">
      <div class="container">
        <div class="section-header">
          <h2>Cómo Funciona</h2>
          <p>Proceso simple y seguro en solo 3 pasos</p>
        </div>
        
        <div class="steps">
          <div class="step">
            <div class="step-number">1</div>
            <div class="step-content">
              <h3>Conecta</h3>
              <p>Conecta tu dispositivo FlashBox al puerto OBD de tu vehículo y empareja con tu teléfono.</p>
            </div>
          </div>
          
          <div class="step">
            <div class="step-number">2</div>
            <div class="step-content">
              <h3>Selecciona</h3>
              <p>Elige el mapa optimizado que mejor se adapte a tus necesidades y objetivos.</p>
            </div>
          </div>
          
          <div class="step">
            <div class="step-number">3</div>
            <div class="step-content">
              <h3>Flashea</h3>
              <p>El proceso de flasheo se ejecuta automáticamente con respaldo y verificación incluidos.</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA Section -->
    <section class="cta-section">
      <div class="container">
        <div class="cta-content">
          <h2>¿Listo para optimizar tu vehículo?</h2>
          <p>Descubre el poder de FlashBox y lleva tu vehículo al siguiente nivel</p>
          <div class="cta-actions">
            <button @click="goToDevices" class="btn btn-primary">
              <span>📱 Ver Dispositivos</span>
            </button>
            <button @click="goToHome" class="btn btn-outline">
              <span>🏠 Volver al Inicio</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script>
import { useRouter } from 'vue-router';

export default {
  name: 'Features',
  setup() {
    const router = useRouter();

    const goToDevices = () => {
      router.push('/devices');
    };

    const goToHome = () => {
      router.push('/home');
    };

    const scrollToContent = () => {
      const keyFeatures = document.querySelector('.key-features');
      if (keyFeatures) {
        keyFeatures.scrollIntoView({ 
          behavior: 'smooth',
          block: 'start'
        });
      }
    };

    return {
      goToDevices,
      goToHome,
      scrollToContent
    };
  }
};
</script>

<style scoped>
.features-page {
  min-height: 100vh;
  background: #0f0f23;
  color: white;
  overflow-x: hidden;
}

/* Hero Section */
.hero {
  position: relative;
  min-height: 80vh;
  display: flex;
  align-items: center;
  padding: 2rem;
  overflow: hidden;
}

.hero-background {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1;
}

.gradient-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(100px);
  opacity: 0.3;
  animation: float 6s ease-in-out infinite;
}

.orb-1 {
  width: 400px;
  height: 400px;
  background: linear-gradient(45deg, #667eea, #764ba2);
  top: -200px;
  left: -200px;
  animation-delay: 0s;
}

.orb-2 {
  width: 300px;
  height: 300px;
  background: linear-gradient(45deg, #f093fb, #f5576c);
  top: 50%;
  right: -150px;
  animation-delay: 2s;
}

.orb-3 {
  width: 250px;
  height: 250px;
  background: linear-gradient(45deg, #4facfe, #00f2fe);
  bottom: -125px;
  left: 50%;
  animation-delay: 4s;
}

@keyframes float {
  0%, 100% { transform: translateY(0px) rotate(0deg); }
  50% { transform: translateY(-20px) rotate(180deg); }
}

.hero-container {
  position: relative;
  z-index: 2;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
  text-align: center;
}

.hero-content {
  max-width: 800px;
  margin: 0 auto;
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  background: rgba(255, 255, 255, 0.1);
  padding: 0.5rem 1rem;
  border-radius: 2rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  margin-bottom: 2rem;
  backdrop-filter: blur(10px);
}

.badge-icon {
  font-size: 1rem;
}

.badge-text {
  font-size: 0.875rem;
  font-weight: 500;
  color: #e2e8f0;
}

.hero-title {
  margin-bottom: 1.5rem;
}

.title-main {
  display: block;
  font-size: 4rem;
  font-weight: 800;
  background: linear-gradient(135deg, #ffffff 0%, #e2e8f0 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  line-height: 1.1;
  margin-bottom: 0.5rem;
}

.title-sub {
  display: block;
  font-size: 1.5rem;
  font-weight: 400;
  color: #94a3b8;
  line-height: 1.4;
}

.hero-description {
  font-size: 1.125rem;
  line-height: 1.7;
  color: #cbd5e1;
  margin-bottom: 2.5rem;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
}

.hero-cta {
  margin-top: 3rem;
}

.cta-button {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 1rem 2rem;
  border-radius: 2rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
}

.cta-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4);
}

.cta-arrow {
  font-size: 1.25rem;
  animation: bounce 2s infinite;
}

@keyframes bounce {
  0%, 20%, 50%, 80%, 100% {
    transform: translateY(0);
  }
  40% {
    transform: translateY(-5px);
  }
  60% {
    transform: translateY(-3px);
  }
}

/* Key Features */
.key-features {
  padding: 6rem 2rem;
  background: linear-gradient(180deg, transparent 0%, rgba(15, 15, 35, 0.8) 100%);
}

.container {
  max-width: 1200px;
  margin: 0 auto;
}

.section-header {
  text-align: center;
  margin-bottom: 4rem;
}

.section-header h2 {
  font-size: 2.5rem;
  font-weight: 700;
  color: white;
  margin-bottom: 1rem;
}

.section-header p {
  font-size: 1.125rem;
  color: #94a3b8;
  max-width: 600px;
  margin: 0 auto;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 2rem;
}

.feature-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 1.5rem;
  padding: 2rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
  transition: all 0.3s ease;
}

.feature-card:hover {
  transform: translateY(-4px);
  background: rgba(255, 255, 255, 0.08);
}

.feature-icon {
  font-size: 3rem;
  margin-bottom: 1.5rem;
  text-align: center;
}

.feature-card h3 {
  font-size: 1.5rem;
  font-weight: 600;
  color: white;
  margin-bottom: 1rem;
  text-align: center;
}

.feature-card p {
  color: #cbd5e1;
  line-height: 1.6;
  margin-bottom: 1.5rem;
  text-align: center;
}

.feature-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.feature-list li {
  padding: 0.5rem 0;
  color: #94a3b8;
  position: relative;
  padding-left: 1.5rem;
  font-size: 0.875rem;
}

.feature-list li::before {
  content: '✓';
  position: absolute;
  left: 0;
  color: #10b981;
  font-weight: bold;
}

/* Recovery Section */
.recovery-section {
  padding: 6rem 2rem;
  background: rgba(255, 255, 255, 0.02);
}

.recovery-content {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 4rem;
  align-items: center;
}

.recovery-text h2 {
  font-size: 2.5rem;
  font-weight: 700;
  color: white;
  margin-bottom: 1.5rem;
}

.recovery-text p {
  font-size: 1.125rem;
  color: #cbd5e1;
  line-height: 1.7;
  margin-bottom: 2rem;
}

.recovery-features {
  list-style: none;
  padding: 0;
  margin: 0;
}

.recovery-features li {
  padding: 0.75rem 0;
  color: #94a3b8;
  position: relative;
  padding-left: 2rem;
  font-size: 1rem;
}

.recovery-features li::before {
  content: '🛡️';
  position: absolute;
  left: 0;
  font-size: 1.25rem;
}

.recovery-visual {
  display: flex;
  justify-content: center;
  align-items: center;
}

.recovery-icon {
  font-size: 8rem;
  opacity: 0.3;
}

/* How It Works */
.how-it-works {
  padding: 6rem 2rem;
}

.steps {
  display: flex;
  justify-content: space-between;
  gap: 2rem;
  max-width: 1000px;
  margin: 0 auto;
}

.step {
  flex: 1;
  text-align: center;
  position: relative;
}

.step:not(:last-child)::after {
  content: '';
  position: absolute;
  top: 30px;
  right: -1rem;
  width: 2rem;
  height: 2px;
  background: rgba(255, 255, 255, 0.2);
  z-index: 1;
}

.step-number {
  width: 60px;
  height: 60px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  font-weight: 700;
  margin: 0 auto 1.5rem;
  position: relative;
  z-index: 2;
}

.step-content h3 {
  font-size: 1.3rem;
  font-weight: 600;
  color: white;
  margin-bottom: 1rem;
}

.step-content p {
  color: #cbd5e1;
  line-height: 1.6;
}

/* CTA Section */
.cta-section {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 6rem 2rem;
  text-align: center;
}

.cta-content h2 {
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 1rem;
  color: white;
}

.cta-content p {
  font-size: 1.2rem;
  opacity: 0.9;
  margin-bottom: 2rem;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
  color: white;
}

.cta-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
  flex-wrap: wrap;
}

.btn {
  padding: 1rem 2rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  font-size: 1.1rem;
  cursor: pointer;
  transition: all 0.2s;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  text-decoration: none;
}

.btn-primary {
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: 2px solid rgba(255, 255, 255, 0.3);
}

.btn-primary:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: translateY(-2px);
}

.btn-outline {
  background: transparent;
  color: white;
  border: 2px solid rgba(255, 255, 255, 0.5);
}

.btn-outline:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.8);
}

/* Responsive Design */
@media (max-width: 1024px) {
  .hero-container {
    text-align: center;
  }
  
  .title-main {
    font-size: 3rem;
  }
  
  .recovery-content {
    grid-template-columns: 1fr;
    text-align: center;
  }
}

@media (max-width: 768px) {
  .hero {
    padding: 1rem;
    min-height: 70vh;
  }
  
  .title-main {
    font-size: 2.5rem;
  }
  
  .title-sub {
    font-size: 1.25rem;
  }
  
  .key-features,
  .recovery-section,
  .how-it-works,
  .cta-section {
    padding: 4rem 1rem;
  }
  
  .features-grid {
    grid-template-columns: 1fr;
  }
  
  .steps {
    flex-direction: column;
  }
  
  .step:not(:last-child)::after {
    display: none;
  }
  
  .cta-actions {
    flex-direction: column;
    align-items: center;
  }
  
  .btn {
    width: 100%;
    max-width: 300px;
  }
  
  .section-header h2 {
    font-size: 2rem;
  }
}

@media (max-width: 480px) {
  .title-main {
    font-size: 2rem;
  }
  
  .hero-description {
    font-size: 1rem;
  }
}
</style>