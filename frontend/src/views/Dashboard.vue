<template>
  <div class="dashboard-page">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-content">
        <h1>Panel de Control</h1>
        <p>Accede a todas las funciones principales de FlashBox</p>
      </div>
    </div>

    <!-- Quick Actions Section -->
    <section class="quick-actions">
      <div class="section-header">
        <h2>Acciones Rápidas</h2>
        <p>Funciones más utilizadas para gestionar tu sistema</p>
      </div>
      
      <div class="actions-grid">
        <div class="action-card primary" @click="goToDevices">
          <div class="card-header">
            <div class="action-icon">📱</div>
            <div class="card-badge">Popular</div>
          </div>
          <h3>Gestionar Dispositivos</h3>
          <p>Conecta y administra tus dispositivos ECU Bridge de forma centralizada</p>
          <div class="card-footer">
            <span class="card-arrow">→</span>
          </div>
        </div>
        
        <div class="action-card" @click="goToFeatures">
          <div class="card-header">
            <div class="action-icon">⭐</div>
          </div>
          <h3>Características</h3>
          <p>Descubre todas las funcionalidades y capacidades del sistema</p>
          <div class="card-footer">
            <span class="card-arrow">→</span>
          </div>
        </div>
        
        <div class="action-card" @click="goToHelp">
          <div class="card-header">
            <div class="action-icon">❓</div>
          </div>
          <h3>Centro de Ayuda</h3>
          <p>Documentación, tutoriales y soporte técnico especializado</p>
          <div class="card-footer">
            <span class="card-arrow">→</span>
          </div>
        </div>
      </div>
    </section>

    <!-- System Status Section -->
    <section class="system-status">
      <div class="section-header">
        <h2>Estado del Sistema</h2>
        <p>Información en tiempo real sobre tu infraestructura</p>
      </div>
      
      <div class="status-grid">
        <div class="status-card">
          <div class="status-header">
            <div class="status-icon online">📡</div>
            <div class="status-info">
              <h4>Conectividad</h4>
              <span class="status-text online">Conectado</span>
            </div>
          </div>
          <div class="status-details">
            <p>Red local estable</p>
            <p>Latencia: 12ms</p>
          </div>
        </div>

        <div class="status-card">
          <div class="status-header">
            <div class="status-icon warning">⚠️</div>
            <div class="status-info">
              <h4>Dispositivos</h4>
              <span class="status-text warning">2 Activos</span>
            </div>
          </div>
          <div class="status-details">
            <p>1 en uso</p>
            <p>1 disponible</p>
          </div>
        </div>

        <div class="status-card">
          <div class="status-header">
            <div class="status-icon info">💰</div>
            <div class="status-info">
              <h4>Créditos</h4>
              <span class="status-text info">40 Total</span>
            </div>
          </div>
          <div class="status-details">
            <p>25 disponibles</p>
            <p>15 reservados</p>
          </div>
        </div>

        <div class="status-card">
          <div class="status-header">
            <div class="status-icon success">✅</div>
            <div class="status-info">
              <h4>Operaciones</h4>
              <span class="status-text success">12 Completadas</span>
            </div>
          </div>
          <div class="status-details">
            <p>0 en progreso</p>
            <p>Última: hace 2h</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Recent Activity -->
    <section class="recent-activity">
      <div class="section-header">
        <h2>Actividad Reciente</h2>
        <p>Últimas operaciones y eventos del sistema</p>
      </div>
      
      <div class="activity-list">
        <div class="activity-item">
          <div class="activity-icon success">✅</div>
          <div class="activity-content">
            <h4>Firmware actualizado</h4>
            <p>ECU-BRIDGE-001 actualizado a v2.1.0</p>
            <span class="activity-time">Hace 2 horas</span>
          </div>
        </div>

        <div class="activity-item">
          <div class="activity-icon info">💰</div>
          <div class="activity-content">
            <h4>Créditos comprados</h4>
            <p>Paquete Medium - 50 créditos</p>
            <span class="activity-time">Hace 4 horas</span>
          </div>
        </div>

        <div class="activity-item">
          <div class="activity-icon warning">⚠️</div>
          <div class="activity-content">
            <h4>Dispositivo desconectado</h4>
            <p>ECU-BRIDGE-002 perdió conexión</p>
            <span class="activity-time">Hace 6 horas</span>
          </div>
        </div>

        <div class="activity-item">
          <div class="activity-icon success">🔧</div>
          <div class="activity-content">
            <h4>Diagnóstico completado</h4>
            <p>ECU-BRIDGE-001 - Sin errores detectados</p>
            <span class="activity-time">Ayer</span>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script>
import { useRouter } from 'vue-router';

export default {
  name: 'Dashboard',
  setup() {
    const router = useRouter();

    const goToDevices = () => {
      router.push('/devices');
    };

    const goToFeatures = () => {
      router.push('/features');
    };

    const goToHelp = () => {
      router.push('/help');
    };

    return {
      goToDevices,
      goToFeatures,
      goToHelp
    };
  }
};
</script>

<style scoped>
.dashboard-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #0f0f23 0%, #1a1a2e 100%);
  color: white;
}

.page-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 4rem 2rem;
  text-align: center;
}

.header-content h1 {
  font-size: 3rem;
  font-weight: 700;
  margin-bottom: 1rem;
}

.header-content p {
  font-size: 1.2rem;
  opacity: 0.9;
  max-width: 600px;
  margin: 0 auto;
}

.quick-actions,
.system-status,
.recent-activity {
  padding: 4rem 2rem;
  max-width: 1200px;
  margin: 0 auto;
}

.section-header {
  text-align: center;
  margin-bottom: 3rem;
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

/* Quick Actions */
.actions-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 2rem;
}

.action-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 1.5rem;
  padding: 2rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.action-card.primary {
  border-color: rgba(102, 126, 234, 0.3);
  background: rgba(102, 126, 234, 0.1);
}

.action-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.action-card:hover::before {
  opacity: 1;
}

.action-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
  border-color: rgba(102, 126, 234, 0.3);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  position: relative;
  z-index: 1;
}

.action-icon {
  font-size: 2.5rem;
}

.card-badge {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 1rem;
  font-size: 0.75rem;
  font-weight: 600;
}

.action-card h3 {
  font-size: 1.25rem;
  font-weight: 600;
  color: white;
  margin-bottom: 1rem;
  position: relative;
  z-index: 1;
}

.action-card p {
  color: #cbd5e1;
  line-height: 1.6;
  margin-bottom: 1.5rem;
  position: relative;
  z-index: 1;
}

.card-footer {
  display: flex;
  justify-content: flex-end;
  position: relative;
  z-index: 1;
}

.card-arrow {
  font-size: 1.5rem;
  color: #667eea;
  transition: transform 0.3s ease;
}

.action-card:hover .card-arrow {
  transform: translateX(4px);
}

/* System Status */
.status-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 2rem;
}

.status-card {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 1rem;
  padding: 1.5rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
}

.status-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}

.status-icon {
  width: 3rem;
  height: 3rem;
  border-radius: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
}

.status-icon.online {
  background: rgba(16, 185, 129, 0.2);
  color: #10b981;
}

.status-icon.warning {
  background: rgba(245, 158, 11, 0.2);
  color: #f59e0b;
}

.status-icon.info {
  background: rgba(59, 130, 246, 0.2);
  color: #3b82f6;
}

.status-icon.success {
  background: rgba(16, 185, 129, 0.2);
  color: #10b981;
}

.status-info h4 {
  font-size: 1rem;
  font-weight: 600;
  color: white;
  margin-bottom: 0.25rem;
}

.status-text {
  font-size: 0.875rem;
  font-weight: 500;
}

.status-text.online {
  color: #10b981;
}

.status-text.warning {
  color: #f59e0b;
}

.status-text.info {
  color: #3b82f6;
}

.status-text.success {
  color: #10b981;
}

.status-details {
  color: #94a3b8;
  font-size: 0.875rem;
  line-height: 1.5;
}

.status-details p {
  margin-bottom: 0.25rem;
}

/* Recent Activity */
.activity-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.activity-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 1rem;
  padding: 1.5rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
  transition: all 0.3s ease;
}

.activity-item:hover {
  background: rgba(255, 255, 255, 0.08);
  transform: translateX(4px);
}

.activity-icon {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
  flex-shrink: 0;
}

.activity-icon.success {
  background: rgba(16, 185, 129, 0.2);
  color: #10b981;
}

.activity-icon.info {
  background: rgba(59, 130, 246, 0.2);
  color: #3b82f6;
}

.activity-icon.warning {
  background: rgba(245, 158, 11, 0.2);
  color: #f59e0b;
}

.activity-content {
  flex: 1;
}

.activity-content h4 {
  font-size: 1rem;
  font-weight: 600;
  color: white;
  margin-bottom: 0.25rem;
}

.activity-content p {
  color: #cbd5e1;
  font-size: 0.875rem;
  margin-bottom: 0.25rem;
}

.activity-time {
  color: #94a3b8;
  font-size: 0.75rem;
  font-weight: 500;
}

/* Responsive Design */
@media (max-width: 768px) {
  .page-header {
    padding: 2rem 1rem;
  }
  
  .header-content h1 {
    font-size: 2rem;
  }
  
  .quick-actions,
  .system-status,
  .recent-activity {
    padding: 2rem 1rem;
  }
  
  .actions-grid,
  .status-grid {
    grid-template-columns: 1fr;
  }
  
  .section-header h2 {
    font-size: 2rem;
  }
  
  .activity-item {
    padding: 1rem;
  }
}
</style>
