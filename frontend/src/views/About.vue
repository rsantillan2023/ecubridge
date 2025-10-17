<template>
  <div class="about-page">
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
            <span class="badge-text">Sistema Profesional</span>
          </div>
          
          <h1 class="hero-title">
            <span class="title-main">FlashBox</span>
            <span class="title-sub">Reprogramá tu vehículo. Rápido. Seguro.</span>
          </h1>
          
          <p class="hero-description">
            Descubre, conecta y gestiona dispositivos FlashBox de forma segura y eficiente.
            Actualiza firmware, realiza diagnósticos y mantén tus vehículos al día.
          </p>
          
          <div class="hero-cta">
            <button class="cta-button" @click="scrollToContent">
              <span>Descubre más</span>
              <span class="cta-arrow">↓</span>
            </button>
          </div>
        </div>
        
        <!-- Device card hidden as requested -->
      </div>
    </section>

    <!-- Company Info Section -->
    <section class="company-info">
      <div class="container">
        <div class="info-grid">
          <div class="info-card">
            <div class="info-icon">🎯</div>
            <h3>Misión</h3>
            <p>Proporcionar soluciones tecnológicas avanzadas para la gestión y actualización de sistemas de vehículos, garantizando eficiencia, seguridad y confiabilidad en cada operación.</p>
          </div>
          
          <div class="info-card">
            <div class="info-icon">👁️</div>
            <h3>Visión</h3>
            <p>Ser la plataforma líder en Latinoamérica para la gestión profesional de dispositivos FlashBox, facilitando el trabajo de técnicos y talleres especializados.</p>
          </div>
          
          <div class="info-card">
            <div class="info-icon">⭐</div>
            <h3>Valores</h3>
            <p>Innovación, calidad, seguridad y soporte técnico excepcional. Nos comprometemos a ofrecer herramientas que simplifiquen el trabajo técnico especializado.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Technology Section -->
    <section class="technology">
      <div class="container">
        <div class="section-header">
          <h2>Tecnología de Vanguardia</h2>
          <p>Utilizamos las últimas tecnologías para garantizar el mejor rendimiento</p>
        </div>
        
        <div class="tech-grid">
          <div class="tech-item">
            <div class="tech-icon">🔒</div>
            <h4>Seguridad Avanzada</h4>
            <p>Encriptación de extremo a extremo y validación de integridad SHA256</p>
          </div>
          
          <div class="tech-item">
            <div class="tech-icon">⚡</div>
            <h4>Alta Velocidad</h4>
            <p>Procesamiento optimizado para operaciones rápidas y eficientes</p>
          </div>
          
          <div class="tech-item">
            <div class="tech-icon">🔄</div>
            <h4>Actualizaciones Automáticas</h4>
            <p>Sistema de actualización automática de firmware y software</p>
          </div>
          
          <div class="tech-item">
            <div class="tech-icon">📊</div>
            <h4>Monitoreo en Tiempo Real</h4>
            <p>Seguimiento continuo del estado y rendimiento de dispositivos</p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script>
export default {
  name: 'About',
  methods: {
    scrollToContent() {
      const companyInfo = document.querySelector('.company-info');
      if (companyInfo) {
        companyInfo.scrollIntoView({ 
          behavior: 'smooth',
          block: 'start'
        });
      }
    }
  }
};
</script>

<style scoped>
.about-page {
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
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4rem;
  align-items: center;
  width: 100%;
}

.hero-content {
  max-width: 600px;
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
  max-width: 500px;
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

/* Hero Visual */
.hero-visual {
  display: flex;
  justify-content: center;
  align-items: center;
}

.device-showcase {
  perspective: 1000px;
}

.device-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 1.5rem;
  padding: 2rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
  transform: rotateY(-5deg) rotateX(5deg);
  transition: transform 0.3s ease;
  width: 300px;
}

.device-card:hover {
  transform: rotateY(0deg) rotateX(0deg);
}

.device-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.device-status {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.25rem 0.75rem;
  border-radius: 1rem;
  font-size: 0.75rem;
  font-weight: 600;
}

.device-status.online {
  background: rgba(16, 185, 129, 0.2);
  color: #10b981;
  border: 1px solid rgba(16, 185, 129, 0.3);
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.device-battery {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.75rem;
  color: #94a3b8;
}

.device-body {
  text-align: center;
}

.device-logo {
  margin-bottom: 1rem;
}

.logo-icon {
  font-size: 2.5rem;
  display: block;
}

.device-name {
  font-size: 1.25rem;
  font-weight: 700;
  color: white;
  margin-bottom: 0.5rem;
}

.device-version {
  font-size: 0.875rem;
  color: #94a3b8;
  margin-bottom: 1.5rem;
}

.device-stats {
  display: flex;
  justify-content: space-around;
  gap: 1rem;
}

.stat-item {
  text-align: center;
}

.stat-label {
  display: block;
  font-size: 0.75rem;
  color: #94a3b8;
  margin-bottom: 0.25rem;
}

.stat-value {
  display: block;
  font-size: 1.25rem;
  font-weight: 700;
  color: white;
}

/* Company Info */
.company-info {
  padding: 6rem 2rem;
  background: linear-gradient(180deg, transparent 0%, rgba(15, 15, 35, 0.8) 100%);
}

.container {
  max-width: 1200px;
  margin: 0 auto;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 3rem;
}

.info-card {
  text-align: center;
  padding: 2rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 1.5rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
}

.info-icon {
  font-size: 3rem;
  margin-bottom: 1.5rem;
}

.info-card h3 {
  font-size: 1.5rem;
  font-weight: 700;
  color: white;
  margin-bottom: 1rem;
}

.info-card p {
  color: #cbd5e1;
  line-height: 1.6;
}

/* Technology */
.technology {
  padding: 6rem 2rem;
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

.tech-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
}

.tech-item {
  text-align: center;
  padding: 2rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 1rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
  transition: all 0.3s ease;
}

.tech-item:hover {
  transform: translateY(-4px);
  background: rgba(255, 255, 255, 0.08);
}

.tech-icon {
  font-size: 2.5rem;
  margin-bottom: 1rem;
}

.tech-item h4 {
  font-size: 1.25rem;
  font-weight: 600;
  color: white;
  margin-bottom: 1rem;
}

.tech-item p {
  color: #cbd5e1;
  line-height: 1.6;
  font-size: 0.875rem;
}

/* Responsive Design */
@media (max-width: 1024px) {
  .hero-container {
    grid-template-columns: 1fr;
    gap: 3rem;
    text-align: center;
  }
  
  .title-main {
    font-size: 3rem;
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
  
  .device-card {
    width: 280px;
    padding: 1.5rem;
  }
  
  .company-info,
  .technology {
    padding: 4rem 1rem;
  }
  
  .info-grid,
  .tech-grid {
    grid-template-columns: 1fr;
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
  
  .device-card {
    width: 260px;
    padding: 1.25rem;
  }
}
</style>
