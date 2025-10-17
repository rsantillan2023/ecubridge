<template>
  <div class="help-page">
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
            <span class="badge-icon">❓</span>
            <span class="badge-text">Centro de Ayuda</span>
          </div>
          
          <h1 class="hero-title">
            <span class="title-main">¿Necesitas Ayuda?</span>
            <span class="title-sub">Encuentra respuestas y guías para usar FlashBox</span>
          </h1>
          
          <p class="hero-description">
            Guías completas, tutoriales paso a paso y soporte técnico especializado 
            para que puedas aprovechar al máximo tu dispositivo FlashBox.
          </p>
          
          <div class="hero-cta">
            <button class="cta-button" @click="scrollToContent">
              <span>Explorar ayuda</span>
              <span class="cta-arrow">↓</span>
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- Quick Start Guide -->
    <section class="quick-start">
      <div class="container">
        <div class="section-header">
          <h2>Guía de Inicio Rápido</h2>
          <p>Pasos esenciales para comenzar a usar FlashBox</p>
        </div>
        
        <div class="steps-grid">
          <div class="step-card">
            <div class="step-number">1</div>
            <div class="step-content">
              <h3>Conecta tu Dispositivo</h3>
              <p>Conecta tu FlashBox al puerto OBD-II del vehículo y enciéndelo. El dispositivo creará una red Wi-Fi propia.</p>
              <ul class="step-details">
                <li>Conectar cable OBD-II</li>
                <li>Encender dispositivo</li>
                <li>Esperar LED verde</li>
              </ul>
            </div>
          </div>
          
          <div class="step-card">
            <div class="step-number">2</div>
            <div class="step-content">
              <h3>Descubre y Conecta</h3>
              <p>Usa la función "Buscar Dispositivos" en la app para encontrar tu FlashBox automáticamente en la red.</p>
              <ul class="step-details">
                <li>Ir a "Dispositivos"</li>
                <li>Hacer clic en "Buscar"</li>
                <li>Seleccionar tu dispositivo</li>
              </ul>
            </div>
          </div>
          
          <div class="step-card">
            <div class="step-number">3</div>
            <div class="step-content">
              <h3>Compra Créditos</h3>
              <p>Adquiere créditos para realizar operaciones. Los créditos se compran de forma segura con MercadoPago.</p>
              <ul class="step-details">
                <li>Ir a "Créditos"</li>
                <li>Seleccionar paquete</li>
                <li>Pagar con MercadoPago</li>
              </ul>
            </div>
          </div>
          
          <div class="step-card">
            <div class="step-number">4</div>
            <div class="step-content">
              <h3>Selecciona Firmware</h3>
              <p>Elige el mapa optimizado que mejor se adapte a tus necesidades: rendimiento, economía o uso urbano.</p>
              <ul class="step-details">
                <li>Ir a "Firmware"</li>
                <li>Filtrar por modelo</li>
                <li>Seleccionar mapa</li>
              </ul>
            </div>
          </div>
          
          <div class="step-card">
            <div class="step-number">5</div>
            <div class="step-content">
              <h3>Aplica el Firmware</h3>
              <p>El proceso es automático y seguro. Se crea un backup antes de aplicar el nuevo firmware.</p>
              <ul class="step-details">
                <li>Verificar conexión</li>
                <li>Confirmar aplicación</li>
                <li>Monitorear progreso</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- FAQ Section -->
    <section class="faq-section">
      <div class="container">
        <div class="section-header">
          <h2>Preguntas Frecuentes</h2>
          <p>Respuestas a las dudas más comunes sobre FlashBox</p>
        </div>
        
        <div class="faq-list">
          <div 
            v-for="(faq, index) in faqs" 
            :key="index"
            class="faq-item"
            :class="{ active: activeFaq === index }"
          >
            <div class="faq-question" @click="toggleFaq(index)">
              <h3>{{ faq.question }}</h3>
              <span class="faq-icon">{{ activeFaq === index ? '−' : '+' }}</span>
            </div>
            <div class="faq-answer" v-show="activeFaq === index">
              <div v-html="faq.answer"></div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Troubleshooting Section -->
    <section class="troubleshooting">
      <div class="container">
        <div class="section-header">
          <h2>Solución de Problemas</h2>
          <p>Soluciones para problemas comunes</p>
        </div>
        
        <div class="troubleshooting-grid">
          <div class="trouble-card">
            <div class="trouble-icon">🔍</div>
            <h3>No Encuentro mi Dispositivo</h3>
            <div class="trouble-solutions">
              <p><strong>Causas posibles:</strong></p>
              <ul>
                <li>El dispositivo no está encendido</li>
                <li>No estás conectado a la red Wi-Fi del FlashBox</li>
                <li>El dispositivo está en modo de recuperación</li>
              </ul>
              <p><strong>Soluciones:</strong></p>
              <ol>
                <li>Verifica que el LED esté verde</li>
                <li>Conéctate a la red "FlashBox_XXXX"</li>
                <li>Usa la conexión manual con el token de provisión</li>
              </ol>
            </div>
          </div>
          
          <div class="trouble-card">
            <div class="trouble-icon">💳</div>
            <h3>Problemas con el Pago</h3>
            <div class="trouble-solutions">
              <p><strong>Causas posibles:</strong></p>
              <ul>
                <li>Pago pendiente en MercadoPago</li>
                <li>Error en el procesamiento</li>
                <li>Problemas de conectividad</li>
              </ul>
              <p><strong>Soluciones:</strong></p>
              <ol>
                <li>Verifica el estado en "Historial de Pagos"</li>
                <li>Espera hasta 10 minutos para la confirmación</li>
                <li>Contacta soporte si persiste el problema</li>
              </ol>
            </div>
          </div>
          
          <div class="trouble-card">
            <div class="trouble-icon">⚡</div>
            <h3>Error Durante el Flasheo</h3>
            <div class="trouble-solutions">
              <p><strong>Causas posibles:</strong></p>
              <ul>
                <li>Pérdida de conexión durante el proceso</li>
                <li>Voltaje insuficiente de la batería</li>
                <li>Interrupción del proceso</li>
              </ul>
              <p><strong>Soluciones:</strong></p>
              <ol>
                <li>El sistema activará automáticamente el modo recovery</li>
                <li>Se restaurará el firmware original</li>
                <li>Los créditos se liberarán automáticamente</li>
              </ol>
            </div>
          </div>
          
          <div class="trouble-card">
            <div class="trouble-icon">📱</div>
            <h3>Problemas de Conectividad</h3>
            <div class="trouble-solutions">
              <p><strong>Causas posibles:</strong></p>
              <ul>
                <li>Red Wi-Fi inestable</li>
                <li>Dispositivo fuera de rango</li>
                <li>Interferencias de señal</li>
              </ul>
              <p><strong>Soluciones:</strong></p>
              <ol>
                <li>Acércate al vehículo</li>
                <li>Reinicia el dispositivo FlashBox</li>
                <li>Verifica que no haya interferencias</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Safety Guidelines -->
    <section class="safety-guidelines">
      <div class="container">
        <div class="safety-content">
          <div class="safety-text">
            <h2>Guías de Seguridad</h2>
            <p>Importante: Sigue estas recomendaciones para un uso seguro de FlashBox</p>
            
            <div class="safety-rules">
              <div class="rule-item">
                <div class="rule-icon">🚗</div>
                <div class="rule-content">
                  <h4>Preparación del Vehículo</h4>
                  <ul>
                    <li>Motor completamente apagado</li>
                    <li>Llave en posición ON (no arrancar)</li>
                    <li>Batería del vehículo > 12.4V</li>
                    <li>No tocar controles durante el proceso</li>
                  </ul>
                </div>
              </div>
              
              <div class="rule-item">
                <div class="rule-icon">⚡</div>
                <div class="rule-content">
                  <h4>Durante la Operación</h4>
                  <ul>
                    <li>No interrumpir la conexión</li>
                    <li>Mantener estabilidad de voltaje</li>
                    <li>No usar otros dispositivos OBD</li>
                    <li>Monitorear el progreso constantemente</li>
                  </ul>
                </div>
              </div>
              
              <div class="rule-item">
                <div class="rule-icon">🛡️</div>
                <div class="rule-content">
                  <h4>Post-Operación</h4>
                  <ul>
                    <li>Esperar 30 segundos antes de arrancar</li>
                    <li>Verificar funcionamiento normal</li>
                    <li>El primer arranque puede ser más lento</li>
                    <li>Backup disponible para rollback</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Contact Section -->
    <section class="contact-section">
      <div class="container">
        <div class="contact-content">
          <h2>¿Necesitas Ayuda Personalizada?</h2>
          <p>Nuestro equipo de soporte técnico está disponible para ayudarte</p>
          
          <div class="contact-methods">
            <div class="contact-method">
              <div class="method-icon">📧</div>
              <h4>Email de Soporte</h4>
              <p>soporte@flashbox.com</p>
              <p class="method-detail">Respuesta en menos de 24 horas</p>
              <button class="btn btn-outline" @click="sendEmail">Enviar Email</button>
            </div>
            
            <div class="contact-method">
              <div class="method-icon">💬</div>
              <h4>Chat en Vivo</h4>
              <p>Disponible 24/7</p>
              <p class="method-detail">Soporte técnico inmediato</p>
              <button class="btn btn-outline" @click="startChat">Iniciar Chat</button>
            </div>
            
            <div class="contact-method">
              <div class="method-icon">📞</div>
              <h4>Teléfono de Emergencia</h4>
              <p>+54 11 1234-5678</p>
              <p class="method-detail">Solo para emergencias críticas</p>
              <button class="btn btn-outline" @click="makeCall">Llamar</button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Back to Home -->
    <section class="back-section">
      <div class="container">
        <button @click="goToHome" class="btn btn-secondary btn-large">
          🏠 Volver al Inicio
        </button>
      </div>
    </section>
  </div>
</template>

<script>
import { ref } from 'vue';
import { useRouter } from 'vue-router';

export default {
  name: 'Help',
  setup() {
    const router = useRouter();
    const activeFaq = ref(null);

    const faqs = [
      {
        question: "¿Cómo conecto mi dispositivo FlashBox?",
        answer: `
          <p>El proceso de conexión es muy simple:</p>
          <ol>
            <li><strong>Conecta físicamente:</strong> Conecta tu FlashBox al puerto OBD-II del vehículo</li>
            <li><strong>Enciende el dispositivo:</strong> El LED debe estar verde</li>
            <li><strong>Conéctate a la red Wi-Fi:</strong> Busca la red "FlashBox_XXXX" en tu dispositivo</li>
            <li><strong>Descubre automáticamente:</strong> Ve a "Dispositivos" y haz clic en "Buscar"</li>
            <li><strong>Selecciona tu dispositivo:</strong> Aparecerá en la lista de dispositivos encontrados</li>
          </ol>
          <p>Si no aparece automáticamente, puedes usar la conexión manual con tu token de provisión.</p>
        `
      },
      {
        question: "¿Qué son los créditos y cómo los compro?",
        answer: `
          <p>Los créditos son la moneda virtual para realizar operaciones en FlashBox:</p>
          <ul>
            <li><strong>Compra segura:</strong> Usamos MercadoPago para procesar todos los pagos</li>
            <li><strong>Paquetes disponibles:</strong> Diferentes cantidades de créditos según tus necesidades</li>
            <li><strong>Confirmación automática:</strong> Los créditos se acreditan automáticamente al confirmarse el pago</li>
            <li><strong>Historial completo:</strong> Puedes ver todas tus transacciones en "Historial de Pagos"</li>
          </ul>
          <p>Los créditos se reservan automáticamente cuando inicias una operación y se descuentan solo si la operación es exitosa.</p>
        `
      },
      {
        question: "¿Es seguro actualizar el firmware?",
        answer: `
          <p>Sí, FlashBox está diseñado con múltiples capas de seguridad:</p>
          <ul>
            <li><strong>Backup automático:</strong> Se crea un respaldo completo antes de cualquier operación</li>
            <li><strong>Verificación de integridad:</strong> SHA256 para validar la integridad de todos los archivos</li>
            <li><strong>Modo recovery:</strong> Restauración automática en caso de interrupción</li>
            <li><strong>Validación pre-flash:</strong> Verificaciones de compatibilidad y estabilidad</li>
          </ul>
          <p>En caso de cualquier problema, el sistema restaurará automáticamente el firmware original.</p>
        `
      },
      {
        question: "¿Qué pasa si se interrumpe el proceso?",
        answer: `
          <p>FlashBox tiene protección automática contra interrupciones:</p>
          <ul>
            <li><strong>Detección inmediata:</strong> El sistema detecta cualquier interrupción</li>
            <li><strong>Modo recovery automático:</strong> Se activa la restauración automática</li>
            <li><strong>Restauración del backup:</strong> Se restaura el firmware original</li>
            <li><strong>Liberación de créditos:</strong> Los créditos reservados se liberan automáticamente</li>
          </ul>
          <p>Tu vehículo volverá al estado original y podrás intentar la operación nuevamente.</p>
        `
      },
      {
        question: "¿Qué navegadores son compatibles?",
        answer: `
          <p>FlashBox funciona en todos los navegadores modernos:</p>
          <ul>
            <li><strong>Chrome:</strong> Versión 90 o superior (recomendado)</li>
            <li><strong>Firefox:</strong> Versión 88 o superior</li>
            <li><strong>Safari:</strong> Versión 14 o superior</li>
            <li><strong>Edge:</strong> Versión 90 o superior</li>
          </ul>
          <p>También funciona como PWA (Progressive Web App) en dispositivos móviles para una experiencia nativa.</p>
        `
      },
      {
        question: "¿Puedo usar FlashBox sin conexión a internet?",
        answer: `
          <p>FlashBox requiere conexión a internet para:</p>
          <ul>
            <li><strong>Compra de créditos:</strong> Procesamiento de pagos con MercadoPago</li>
            <li><strong>Descarga de firmware:</strong> Acceso al catálogo de mapas</li>
            <li><strong>Sincronización:</strong> Actualización de estado y operaciones</li>
          </ul>
          <p>Una vez descargado el firmware, la operación de flasheo puede continuar incluso con conexión limitada.</p>
        `
      },
      {
        question: "¿Cómo contacto soporte técnico?",
        answer: `
          <p>Tenemos múltiples canales de soporte:</p>
          <ul>
            <li><strong>Email:</strong> soporte@flashbox.com (respuesta en 24h)</li>
            <li><strong>Chat en vivo:</strong> Disponible 24/7 en la aplicación</li>
            <li><strong>Teléfono de emergencia:</strong> +54 11 1234-5678 (solo emergencias críticas)</li>
          </ul>
          <p>Para problemas no urgentes, recomendamos usar el email o chat en vivo.</p>
        `
      }
    ];

    const toggleFaq = (index) => {
      activeFaq.value = activeFaq.value === index ? null : index;
    };

    const scrollToContent = () => {
      const quickStart = document.querySelector('.quick-start');
      if (quickStart) {
        quickStart.scrollIntoView({ 
          behavior: 'smooth',
          block: 'start'
        });
      }
    };

    const sendEmail = () => {
      window.location.href = 'mailto:soporte@flashbox.com?subject=Soporte FlashBox';
    };

    const startChat = () => {
      // Simulate chat opening
      console.log('Opening chat...');
    };

    const makeCall = () => {
      window.location.href = 'tel:+541112345678';
    };

    const goToHome = () => {
      router.push('/home');
    };

    return {
      activeFaq,
      faqs,
      toggleFaq,
      scrollToContent,
      sendEmail,
      startChat,
      makeCall,
      goToHome
    };
  }
};
</script>

<style scoped>
.help-page {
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

/* Container */
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 2rem;
}

/* Section Headers */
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

/* Quick Start */
.quick-start {
  padding: 6rem 0;
  background: linear-gradient(180deg, transparent 0%, rgba(15, 15, 35, 0.8) 100%);
}

.steps-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
}

.step-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 1.5rem;
  padding: 2rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
  transition: all 0.3s ease;
  position: relative;
}

.step-card:hover {
  transform: translateY(-4px);
  background: rgba(255, 255, 255, 0.08);
}

.step-number {
  position: absolute;
  top: -15px;
  left: 2rem;
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
  font-weight: 700;
}

.step-content h3 {
  font-size: 1.25rem;
  font-weight: 600;
  color: white;
  margin-bottom: 1rem;
  margin-top: 1rem;
}

.step-content p {
  color: #cbd5e1;
  line-height: 1.6;
  margin-bottom: 1rem;
}

.step-details {
  list-style: none;
  padding: 0;
  margin: 0;
}

.step-details li {
  padding: 0.25rem 0;
  color: #94a3b8;
  position: relative;
  padding-left: 1.5rem;
  font-size: 0.875rem;
}

.step-details li::before {
  content: '✓';
  position: absolute;
  left: 0;
  color: #10b981;
  font-weight: bold;
}

/* FAQ Section */
.faq-section {
  padding: 6rem 0;
  background: rgba(255, 255, 255, 0.02);
}

.faq-list {
  max-width: 800px;
  margin: 0 auto;
}

.faq-item {
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 1rem;
  margin-bottom: 1rem;
  overflow: hidden;
  transition: all 0.3s ease;
  background: rgba(255, 255, 255, 0.05);
}

.faq-item.active {
  border-color: #667eea;
  box-shadow: 0 4px 20px rgba(102, 126, 234, 0.2);
}

.faq-question {
  padding: 1.5rem;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: rgba(255, 255, 255, 0.05);
  transition: background 0.3s ease;
}

.faq-item.active .faq-question {
  background: rgba(102, 126, 234, 0.1);
}

.faq-question h3 {
  font-size: 1.1rem;
  font-weight: 600;
  color: white;
  margin: 0;
}

.faq-icon {
  font-size: 1.5rem;
  color: #667eea;
  font-weight: bold;
  transition: transform 0.3s ease;
}

.faq-item.active .faq-icon {
  transform: rotate(180deg);
}

.faq-answer {
  padding: 0 1.5rem 1.5rem;
  background: rgba(255, 255, 255, 0.02);
}

.faq-answer p {
  color: #cbd5e1;
  line-height: 1.6;
  margin: 0 0 1rem 0;
}

.faq-answer ul, .faq-answer ol {
  color: #cbd5e1;
  line-height: 1.6;
  margin: 0 0 1rem 0;
  padding-left: 1.5rem;
}

.faq-answer li {
  margin-bottom: 0.5rem;
}

/* Troubleshooting */
.troubleshooting {
  padding: 6rem 0;
  background: linear-gradient(180deg, transparent 0%, rgba(15, 15, 35, 0.8) 100%);
}

.troubleshooting-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 2rem;
}

.trouble-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 1.5rem;
  padding: 2rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
  transition: all 0.3s ease;
}

.trouble-card:hover {
  transform: translateY(-4px);
  background: rgba(255, 255, 255, 0.08);
}

.trouble-icon {
  font-size: 3rem;
  margin-bottom: 1.5rem;
  text-align: center;
}

.trouble-card h3 {
  font-size: 1.25rem;
  font-weight: 600;
  color: white;
  margin-bottom: 1.5rem;
  text-align: center;
}

.trouble-solutions p {
  color: #cbd5e1;
  line-height: 1.6;
  margin-bottom: 1rem;
}

.trouble-solutions ul, .trouble-solutions ol {
  color: #94a3b8;
  line-height: 1.6;
  margin-bottom: 1rem;
  padding-left: 1.5rem;
}

.trouble-solutions li {
  margin-bottom: 0.5rem;
}

/* Safety Guidelines */
.safety-guidelines {
  padding: 6rem 0;
  background: rgba(255, 255, 255, 0.02);
}

.safety-content {
  max-width: 1000px;
  margin: 0 auto;
}

.safety-text h2 {
  font-size: 2.5rem;
  font-weight: 700;
  color: white;
  margin-bottom: 1rem;
  text-align: center;
}

.safety-text > p {
  font-size: 1.125rem;
  color: #94a3b8;
  text-align: center;
  margin-bottom: 3rem;
}

.safety-rules {
  display: grid;
  gap: 2rem;
}

.rule-item {
  display: flex;
  gap: 1.5rem;
  align-items: flex-start;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 1rem;
  padding: 2rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.rule-icon {
  font-size: 2.5rem;
  flex-shrink: 0;
}

.rule-content h4 {
  font-size: 1.25rem;
  font-weight: 600;
  color: white;
  margin-bottom: 1rem;
}

.rule-content ul {
  color: #cbd5e1;
  line-height: 1.6;
  margin: 0;
  padding-left: 1.5rem;
}

.rule-content li {
  margin-bottom: 0.5rem;
}

/* Contact Section */
.contact-section {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 6rem 0;
  text-align: center;
}

.contact-content h2 {
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 1rem;
  color: white;
}

.contact-content > p {
  font-size: 1.2rem;
  opacity: 0.9;
  margin-bottom: 3rem;
  color: white;
}

.contact-methods {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
  max-width: 800px;
  margin: 0 auto;
}

.contact-method {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 1rem;
  padding: 2rem;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.method-icon {
  font-size: 2.5rem;
  margin-bottom: 1rem;
}

.contact-method h4 {
  font-size: 1.3rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: white;
}

.contact-method p {
  opacity: 0.9;
  margin-bottom: 0.5rem;
  color: white;
}

.method-detail {
  font-size: 0.875rem;
  opacity: 0.7;
  margin-bottom: 1.5rem !important;
}

/* Back Section */
.back-section {
  padding: 4rem 0;
  text-align: center;
  background: rgba(255, 255, 255, 0.02);
}

/* Buttons */
.btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.2s;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  text-decoration: none;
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

.btn-secondary {
  background: #6b7280;
  color: white;
}

.btn-secondary:hover {
  background: #4b5563;
  transform: translateY(-2px);
}

.btn-large {
  padding: 1rem 2rem;
  font-size: 1.1rem;
}

/* Responsive Design */
@media (max-width: 1024px) {
  .hero-container {
    text-align: center;
  }
  
  .title-main {
    font-size: 3rem;
  }
  
  .rule-item {
    flex-direction: column;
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
  
  .quick-start,
  .faq-section,
  .troubleshooting,
  .safety-guidelines,
  .contact-section {
    padding: 4rem 0;
  }
  
  .container {
    padding: 0 1rem;
  }
  
  .steps-grid,
  .troubleshooting-grid {
    grid-template-columns: 1fr;
  }
  
  .contact-methods {
    grid-template-columns: 1fr;
  }
  
  .section-header h2 {
    font-size: 2rem;
  }
  
  .faq-question {
    padding: 1rem;
  }
  
  .faq-answer {
    padding: 0 1rem 1rem;
  }
}

@media (max-width: 480px) {
  .title-main {
    font-size: 2rem;
  }
  
  .hero-description {
    font-size: 1rem;
  }
  
  .step-card,
  .trouble-card,
  .rule-item {
    padding: 1.5rem;
  }
}
</style>