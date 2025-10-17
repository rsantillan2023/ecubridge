<template>
  <div class="legal-page">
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
            <span class="badge-icon">⚖️</span>
            <span class="badge-text">Información Legal</span>
          </div>
          
          <h1 class="hero-title">
            <span class="title-main">Aspectos Legales</span>
            <span class="title-sub">Términos, condiciones y responsabilidades</span>
          </h1>
          
          <p class="hero-description">
            Información importante sobre términos de uso, limitaciones de responsabilidad, 
            advertencias de seguridad y aspectos legales del uso de FlashBox.
          </p>
          
          <div class="hero-cta">
            <button class="cta-button" @click="scrollToContent">
              <span>Leer información legal</span>
              <span class="cta-arrow">↓</span>
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- Important Warnings Section -->
    <section class="warnings-section">
      <div class="container">
        <div class="section-header">
          <h2>⚠️ Advertencias Importantes</h2>
          <p>Información crítica que debes conocer antes de usar FlashBox</p>
        </div>
        
        <div class="warning-cards">
          <div class="warning-card critical">
            <div class="warning-icon">🚨</div>
            <h3>Anulación de Garantías</h3>
            <p>La reprogramación de la ECU puede anular las garantías del fabricante del vehículo. DataRacing no se responsabiliza por modificaciones no autorizadas ni por la pérdida de garantías.</p>
            <ul class="warning-details">
              <li>Verificar estado de garantía antes de proceder</li>
              <li>Consultar con el concesionario si es necesario</li>
              <li>Considerar las implicaciones legales</li>
            </ul>
          </div>
          
          <div class="warning-card critical">
            <div class="warning-icon">🌍</div>
            <h3>Impacto en Emisiones</h3>
            <p>Las modificaciones del firmware pueden afectar las emisiones del vehículo y su cumplimiento con normativas ambientales locales.</p>
            <ul class="warning-details">
              <li>Verificar cumplimiento de normativas locales</li>
              <li>Considerar impacto ambiental</li>
              <li>Consultar regulaciones de emisiones</li>
            </ul>
          </div>
          
          <div class="warning-card critical">
            <div class="warning-icon">💾</div>
            <h3>Respaldo Obligatorio</h3>
            <p>Se recomienda encarecidamente realizar un respaldo completo del firmware original antes de cualquier modificación.</p>
            <ul class="warning-details">
              <li>Backup automático incluido en el proceso</li>
              <li>Almacenamiento seguro del respaldo</li>
              <li>Posibilidad de restauración en caso de problemas</li>
            </ul>
          </div>
          
          <div class="warning-card critical">
            <div class="warning-icon">⚡</div>
            <h3>Estabilidad del Proceso</h3>
            <p>Asegurar que el vehículo esté en voltaje estable y no interrumpir el proceso de flasheo bajo ninguna circunstancia.</p>
            <ul class="warning-details">
              <li>Voltaje mínimo: 12.4V</li>
              <li>No tocar controles durante el proceso</li>
              <li>Mantener conexión estable</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <!-- Terms and Conditions -->
    <section class="terms-section">
      <div class="container">
        <div class="section-header">
          <h2>Términos y Condiciones</h2>
          <p>Condiciones de uso del servicio FlashBox</p>
        </div>
        
        <div class="terms-content">
          <div class="term-item">
            <h3>1. Aceptación de Términos</h3>
            <p>Al utilizar FlashBox, aceptas estos términos y condiciones. Si no estás de acuerdo, no debes usar el servicio.</p>
          </div>
          
          <div class="term-item">
            <h3>2. Uso Autorizado</h3>
            <p>FlashBox está destinado únicamente para uso profesional y técnico autorizado. El usuario es responsable de cumplir con todas las leyes y regulaciones aplicables.</p>
          </div>
          
          <div class="term-item">
            <h3>3. Licencias y Tokens</h3>
            <p>Algunas funciones pueden estar sujetas a licencias o tokens específicos. El acceso a estas funciones requiere autorización previa y puede estar limitado por términos adicionales.</p>
          </div>
          
          <div class="term-item">
            <h3>4. Limitación de Responsabilidad</h3>
            <p>DataRacing no se responsabiliza por daños directos, indirectos, incidentales o consecuenciales que puedan resultar del uso de FlashBox, incluyendo pero no limitado a:</p>
            <ul>
              <li>Daños al vehículo o sus componentes</li>
              <li>Pérdida de garantías del fabricante</li>
              <li>Problemas de emisiones o cumplimiento normativo</li>
              <li>Interrupciones del servicio</li>
            </ul>
          </div>
          
          <div class="term-item">
            <h3>5. Modificaciones No Autorizadas</h3>
            <p>DataRacing no respalda ni se responsabiliza por modificaciones no autorizadas del firmware del vehículo. El usuario asume toda la responsabilidad por tales modificaciones.</p>
          </div>
          
          <div class="term-item">
            <h3>6. Propiedad Intelectual</h3>
            <p>FlashBox y todo su contenido están protegidos por derechos de autor y otras leyes de propiedad intelectual. No se permite la copia, distribución o modificación sin autorización.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Privacy and Data -->
    <section class="privacy-section">
      <div class="container">
        <div class="section-header">
          <h2>Privacidad y Protección de Datos</h2>
          <p>Cómo manejamos tu información personal</p>
        </div>
        
        <div class="privacy-content">
          <div class="privacy-card">
            <div class="privacy-icon">🔒</div>
            <h3>Recopilación de Datos</h3>
            <p>Recopilamos únicamente la información necesaria para proporcionar el servicio:</p>
            <ul>
              <li>Información del dispositivo (ID, estado, créditos)</li>
              <li>Datos de operaciones (firmware aplicado, fechas)</li>
              <li>Información de pagos (procesada por MercadoPago)</li>
              <li>Logs de sistema para diagnóstico</li>
            </ul>
          </div>
          
          <div class="privacy-card">
            <div class="privacy-icon">🛡️</div>
            <h3>Seguridad de Datos</h3>
            <p>Implementamos medidas de seguridad robustas para proteger tu información:</p>
            <ul>
              <li>Encriptación TLS para todas las comunicaciones</li>
              <li>Autenticación segura con tokens</li>
              <li>Almacenamiento encriptado de datos sensibles</li>
              <li>Acceso restringido a información personal</li>
            </ul>
          </div>
          
          <div class="privacy-card">
            <div class="privacy-icon">📊</div>
            <h3>Uso de Información</h3>
            <p>Utilizamos tu información únicamente para:</p>
            <ul>
              <li>Proporcionar y mejorar el servicio</li>
              <li>Procesar pagos y transacciones</li>
              <li>Ofrecer soporte técnico</li>
              <li>Cumplir con obligaciones legales</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <!-- Compliance and Regulations -->
    <section class="compliance-section">
      <div class="container">
        <div class="section-header">
          <h2>Cumplimiento Normativo</h2>
          <p>Regulaciones y estándares aplicables</p>
        </div>
        
        <div class="compliance-content">
          <div class="compliance-item">
            <h3>🌍 Normativas Ambientales</h3>
            <p>El usuario es responsable de asegurar que las modificaciones del vehículo cumplan con todas las normativas ambientales locales, incluyendo regulaciones de emisiones.</p>
          </div>
          
          <div class="compliance-item">
            <h3>🚗 Regulaciones Vehiculares</h3>
            <p>Las modificaciones deben cumplir con las regulaciones vehiculares locales. DataRacing no garantiza el cumplimiento con normativas específicas de cada jurisdicción.</p>
          </div>
          
          <div class="compliance-item">
            <h3>⚖️ Responsabilidad Legal</h3>
            <p>El usuario asume toda la responsabilidad legal por el uso de FlashBox y cualquier modificación resultante del vehículo, incluyendo consecuencias legales y regulatorias.</p>
          </div>
          
          <div class="compliance-item">
            <h3>🔧 Uso Profesional</h3>
            <p>FlashBox está diseñado para uso profesional. Los usuarios deben tener conocimientos técnicos adecuados y seguir todas las prácticas de seguridad recomendadas.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Contact Legal -->
    <section class="contact-legal">
      <div class="container">
        <div class="contact-content">
          <h2>Contacto Legal</h2>
          <p>Para consultas legales o regulatorias</p>
          
          <div class="legal-contact-info">
            <div class="contact-item">
              <h4>📧 Email Legal</h4>
              <p>legal@flashbox.com</p>
              <p class="contact-detail">Consultas legales y regulatorias</p>
            </div>
            
            <div class="contact-item">
              <h4>🏢 DataRacing</h4>
              <p>Empresa responsable del desarrollo y distribución de FlashBox</p>
              <p class="contact-detail">Cumplimiento normativo y responsabilidad legal</p>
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
import { useRouter } from 'vue-router';

export default {
  name: 'Legal',
  setup() {
    const router = useRouter();

    const scrollToContent = () => {
      const warningsSection = document.querySelector('.warnings-section');
      if (warningsSection) {
        warningsSection.scrollIntoView({ 
          behavior: 'smooth',
          block: 'start'
        });
      }
    };

    const goToHome = () => {
      router.push('/home');
    };

    return {
      scrollToContent,
      goToHome
    };
  }
};
</script>

<style scoped>
.legal-page {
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

/* Warnings Section */
.warnings-section {
  padding: 6rem 0;
  background: linear-gradient(180deg, transparent 0%, rgba(15, 15, 35, 0.8) 100%);
}

.warning-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 2rem;
}

.warning-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 1.5rem;
  padding: 2rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
  transition: all 0.3s ease;
  position: relative;
}

.warning-card.critical {
  border-left: 4px solid #ef4444;
  background: rgba(239, 68, 68, 0.05);
}

.warning-card:hover {
  transform: translateY(-4px);
  background: rgba(255, 255, 255, 0.08);
}

.warning-icon {
  font-size: 3rem;
  margin-bottom: 1.5rem;
  text-align: center;
}

.warning-card h3 {
  font-size: 1.5rem;
  font-weight: 600;
  color: white;
  margin-bottom: 1rem;
  text-align: center;
}

.warning-card p {
  color: #cbd5e1;
  line-height: 1.6;
  margin-bottom: 1.5rem;
  text-align: center;
}

.warning-details {
  list-style: none;
  padding: 0;
  margin: 0;
}

.warning-details li {
  padding: 0.5rem 0;
  color: #94a3b8;
  position: relative;
  padding-left: 1.5rem;
  font-size: 0.875rem;
}

.warning-details li::before {
  content: '⚠️';
  position: absolute;
  left: 0;
  font-size: 0.875rem;
}

/* Terms Section */
.terms-section {
  padding: 6rem 0;
  background: rgba(255, 255, 255, 0.02);
}

.terms-content {
  max-width: 800px;
  margin: 0 auto;
}

.term-item {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 1rem;
  padding: 2rem;
  margin-bottom: 2rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
}

.term-item h3 {
  font-size: 1.25rem;
  font-weight: 600;
  color: white;
  margin-bottom: 1rem;
}

.term-item p {
  color: #cbd5e1;
  line-height: 1.6;
  margin-bottom: 1rem;
}

.term-item ul {
  color: #94a3b8;
  line-height: 1.6;
  margin: 0;
  padding-left: 1.5rem;
}

.term-item li {
  margin-bottom: 0.5rem;
}

/* Privacy Section */
.privacy-section {
  padding: 6rem 0;
  background: linear-gradient(180deg, transparent 0%, rgba(15, 15, 35, 0.8) 100%);
}

.privacy-content {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 2rem;
}

.privacy-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 1.5rem;
  padding: 2rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
  transition: all 0.3s ease;
}

.privacy-card:hover {
  transform: translateY(-4px);
  background: rgba(255, 255, 255, 0.08);
}

.privacy-icon {
  font-size: 3rem;
  margin-bottom: 1.5rem;
  text-align: center;
}

.privacy-card h3 {
  font-size: 1.5rem;
  font-weight: 600;
  color: white;
  margin-bottom: 1rem;
  text-align: center;
}

.privacy-card p {
  color: #cbd5e1;
  line-height: 1.6;
  margin-bottom: 1.5rem;
  text-align: center;
}

.privacy-card ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.privacy-card li {
  padding: 0.5rem 0;
  color: #94a3b8;
  position: relative;
  padding-left: 1.5rem;
  font-size: 0.875rem;
}

.privacy-card li::before {
  content: '✓';
  position: absolute;
  left: 0;
  color: #10b981;
  font-weight: bold;
}

/* Compliance Section */
.compliance-section {
  padding: 6rem 0;
  background: rgba(255, 255, 255, 0.02);
}

.compliance-content {
  max-width: 800px;
  margin: 0 auto;
}

.compliance-item {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 1rem;
  padding: 2rem;
  margin-bottom: 2rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
  transition: all 0.3s ease;
}

.compliance-item:hover {
  transform: translateY(-2px);
  background: rgba(255, 255, 255, 0.08);
}

.compliance-item h3 {
  font-size: 1.25rem;
  font-weight: 600;
  color: white;
  margin-bottom: 1rem;
}

.compliance-item p {
  color: #cbd5e1;
  line-height: 1.6;
  margin: 0;
}

/* Contact Legal */
.contact-legal {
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

.legal-contact-info {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
  max-width: 800px;
  margin: 0 auto;
}

.contact-item {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 1rem;
  padding: 2rem;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.contact-item h4 {
  font-size: 1.3rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: white;
}

.contact-item p {
  opacity: 0.9;
  margin-bottom: 0.5rem;
  color: white;
}

.contact-detail {
  font-size: 0.875rem;
  opacity: 0.7;
  margin-bottom: 0 !important;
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
  
  .warnings-section,
  .terms-section,
  .privacy-section,
  .compliance-section,
  .contact-legal {
    padding: 4rem 0;
  }
  
  .container {
    padding: 0 1rem;
  }
  
  .warning-cards,
  .privacy-content {
    grid-template-columns: 1fr;
  }
  
  .legal-contact-info {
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
  
  .warning-card,
  .privacy-card,
  .term-item,
  .compliance-item {
    padding: 1.5rem;
  }
}
</style>
