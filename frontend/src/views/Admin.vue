<template>
  <div class="admin">
    <!-- Header -->
    <div class="admin-header">
      <div class="header-content">
        <div class="header-left">
          <h1>Panel de Administración</h1>
          <div v-if="currentUser" class="user-info">
            <div class="user-avatar">
              <span class="avatar-icon">👤</span>
            </div>
            <div class="user-details">
              <div class="user-name">{{ currentUser.fullName || currentUser.username || 'Usuario' }}</div>
              <div class="user-role">
                <span :class="['role-badge', currentUser.role]">
                  {{ currentUser.role === 'super_admin' ? 'Super Admin' : currentUser.role === 'admin' ? 'Administrador' : 'Operador' }}
                </span>
              </div>
            </div>
          </div>
        </div>
        <div class="header-actions">
          <button @click="refreshData" class="btn btn-primary" :disabled="isLoading">
            <span v-if="isLoading" class="spinner"></span>
            <span v-else>🔄</span>
            Actualizar
          </button>
          <button @click="logout" class="btn btn-danger">
            🚪 Cerrar Sesión
          </button>
        </div>
      </div>
    </div>

    <!-- Dashboard Stats -->
    <div v-if="false" class="dashboard-stats">
      <div class="stats-header" @click="toggleStats">
        <h3>📊 Indicadores del Sistema</h3>
        <span class="toggle-icon" :class="{ 'expanded': showStats }">▼</span>
      </div>
      <div class="stats-grid" v-show="showStats">
        <div class="stat-card">
          <div class="stat-icon">📱</div>
          <div class="stat-content">
            <h3>{{ dashboardData.devices.total }}</h3>
            <p>Dispositivos</p>
            <div class="stat-details">
              <span class="available">{{ dashboardData.devices.available }} disponibles</span>
              <span class="in-use">{{ dashboardData.devices.enCliente }} en uso</span>
            </div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">💰</div>
          <div class="stat-content">
            <h3>${{ formatPrice(dashboardData.payments.totalAmount) }}</h3>
            <p>Ingresos Totales</p>
            <div class="stat-details">
              <span class="confirmed">{{ dashboardData.payments.confirmed }} confirmados</span>
              <span class="pending">{{ dashboardData.payments.pending }} pendientes</span>
            </div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">⚙️</div>
          <div class="stat-content">
            <h3>{{ dashboardData.operations.total }}</h3>
            <p>Operaciones</p>
            <div class="stat-details">
              <span class="completed">{{ dashboardData.operations.completed }} completadas</span>
              <span class="in-progress">{{ dashboardData.operations.inProgress }} en progreso</span>
            </div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">💳</div>
          <div class="stat-content">
            <h3>{{ dashboardData.devices.totalCredits }}</h3>
            <p>Créditos Totales</p>
            <div class="stat-details">
              <span class="available">{{ dashboardData.devices.totalCredits - dashboardData.devices.totalReservedCredits }} disponibles</span>
              <span class="reserved">{{ dashboardData.devices.totalReservedCredits }} reservados</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Navigation Tabs -->
    <div class="admin-navigation">
      <div class="nav-tabs">
        <button 
          v-for="tab in tabs" 
          :key="tab.id"
          @click="activeTab = tab.id"
          class="nav-tab"
          :class="{ active: activeTab === tab.id }"
        >
          <span class="tab-label">{{ tab.label }}</span>
        </button>
      </div>
    </div>

    <!-- Tab Content -->
    <div class="admin-content">
      <!-- Devices Tab -->
      <div v-if="activeTab === 'devices'" class="tab-content">
        <div class="content-header">
            <div class="section-title-with-search">
              <h2>Gestión de Dispositivos ({{ devices.length }})</h2>
              <input v-model="searchDevices" type="text" placeholder="Buscar..." class="search-input" />
              <button @click="searchDevicesData" class="btn btn-primary">Buscar</button>
            </div>
            <div class="header-actions">
            <button @click="exportToExcel" class="btn btn-primary">
              📊 Exportar a Excel
            </button>
            <button @click="importFromExcel" class="btn btn-primary">
              📥 Importar desde Excel
            </button>
          <button @click="openCreateDeviceModal" class="btn btn-primary">
            ➕ Nuevo Dispositivo
          </button>
          </div>
        </div>
        
        <div class="devices-table">
          <table>
            <thead>
              <tr>
                <th>Acciones</th>
                <th>ID</th>
                <th>Serial</th>
                <th>Estado</th>
                <th>Créditos</th>
                <th>Reservados</th>
                <th>Disponibles</th>
                <th>Fábrica</th>
                <th>Email</th>
                <th>Fecha Producción</th>
                <th>Asignado</th>
                <th>Último Pago</th>
                <th>Última Conexión</th>
                <th>Firmware</th>
                <th>Hardware</th>
                <th>Operaciones</th>
                <th>Última Actualización</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="devices.length === 0">
                <td colspan="17" class="text-center">Cargando dispositivos...</td>
              </tr>
              <tr v-for="device in devices" :key="device.deviceId">
                <td>
                  <button @click="editDevice(device)" class="btn btn-small btn-secondary" title="Editar dispositivo">
                    <svg class="action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                    </svg>
                  </button>
                  <button @click="deleteDevice(device)" class="btn btn-small btn-danger" title="Eliminar dispositivo">
                    <svg class="action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <polyline points="3,6 5,6 21,6"></polyline>
                      <path d="M19,6v14a2,2 0 0,1 -2,2H7a2,2 0 0,1 -2,-2V6m3,0V4a2,2 0 0,1 2,-2h4a2,2 0 0,1 2,2v2"></path>
                      <line x1="10" y1="11" x2="10" y2="17"></line>
                      <line x1="14" y1="11" x2="14" y2="17"></line>
                    </svg>
                  </button>
                </td>
                <td>{{ safeValue(device.deviceId) }}</td>
                <td>{{ safeValue(device.serialNumber) }}</td>
                <td>
                  <span class="status-badge" :class="device.status">
                    {{ getStatusText(device.status) }}
                  </span>
                </td>
                <td>{{ safeValue(device.credits, 0) }}</td>
                <td>{{ safeValue(device.reservedCredits, 0) }}</td>
                <td>{{ safeValue(device.availableCredits || (device.credits - device.reservedCredits), 0) }}</td>
                <td>{{ safeValue(device.factorySite) }}</td>
                <td>{{ safeValue(device.manufacturerEmail) }}</td>
                <td>{{ device.productionDate ? formatDate(device.productionDate) : 'N/A' }}</td>
                <td>{{ device.assignedAt ? formatDate(device.assignedAt) : 'N/A' }}</td>
                <td>{{ safeValue(device.lastPaymentRef) }}</td>
                <td>{{ device.lastSeen ? formatDate(device.lastSeen) : 'N/A' }}</td>
                <td>{{ safeValue(device.metadata?.firmwareVersion) }}</td>
                <td>{{ safeValue(device.metadata?.hardwareVersion) }}</td>
                <td>{{ safeValue(device.metadata?.totalOperations, 0) }}</td>
                <td>{{ formatDate(device.updatedAt) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Payments Tab -->
      <div v-if="activeTab === 'payments'" class="tab-content">
        <div class="content-header">
          <div class="section-title-with-search">
            <h2>Gestión de Pagos ({{ payments.length }})</h2>
            <input v-model="searchPayments" type="text" placeholder="Buscar..." class="search-input" />
            <button @click="searchPaymentsData" class="btn btn-primary">Buscar</button>
          </div>
          <div class="header-actions">
            <button @click="exportToExcel" class="btn btn-primary">
              📊 Exportar a Excel
            </button>
          </div>
        </div>
        
        <div class="payments-table">
          <table>
            <thead>
              <tr>
                <th>Acciones</th>
                <th>ID</th>
                <th>Preference ID</th>
                <th>Dispositivo</th>
                <th>Paquete</th>
                <th>Monto</th>
                <th>Moneda</th>
                <th>Créditos</th>
                <th>Estado</th>
                <th>MP Payment ID</th>
                <th>Confirmado</th>
                <th>Fallido</th>
                <th>Razón Fallo</th>
                <th>Fecha Creación</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="payments.length === 0">
                <td colspan="14" class="text-center">No hay pagos</td>
              </tr>
              <tr v-for="payment in payments" :key="payment.paymentId">
                <td>
                  <button @click="viewPayment(payment)" class="btn btn-small btn-primary" title="Ver detalles del pago">
                    <svg class="action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                      <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                  </button>
                </td>
                <td>{{ payment.paymentId }}</td>
                <td>{{ payment.preferenceId }}</td>
                <td>{{ payment.deviceId }}</td>
                <td>{{ payment.packageId }}</td>
                <td>${{ formatPrice(payment.price) }}</td>
                <td>{{ payment.currency }}</td>
                <td>{{ payment.credits }}</td>
                <td>
                  <span class="status-badge" :class="payment.status">
                    {{ getPaymentStatusText(payment.status) }}
                  </span>
                </td>
                <td>{{ payment.mpPaymentId || 'N/A' }}</td>
                <td>{{ payment.confirmedAt ? formatDate(payment.confirmedAt) : 'N/A' }}</td>
                <td>{{ payment.failedAt ? formatDate(payment.failedAt) : 'N/A' }}</td>
                <td>{{ payment.failureReason || 'N/A' }}</td>
                <td>{{ formatDate(payment.createdAt) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Operations Tab -->
      <div v-if="activeTab === 'operations'" class="tab-content">
        <div class="content-header">
          <div class="section-title-with-search">
            <h2>Gestión de Operaciones ({{ operations.length }})</h2>
            <input v-model="searchOperations" type="text" placeholder="Buscar..." class="search-input" />
            <button @click="searchOperationsData" class="btn btn-primary">Buscar</button>
          </div>
          <div class="header-actions">
            <button @click="exportToExcel" class="btn btn-primary">
              📊 Exportar a Excel
            </button>
          </div>
        </div>
        
        <div class="operations-table">
          <table>
            <thead>
              <tr>
                <th>Acciones</th>
                <th>Job ID</th>
                <th>Dispositivo</th>
                <th>Paquete</th>
                <th>Tipo</th>
                <th>Operador</th>
                <th>Estado</th>
                <th>Progreso</th>
                <th>Iniciado</th>
                <th>Finalizado</th>
                <th>Duración</th>
                <th>Backup SHA</th>
                <th>Flashed SHA</th>
                <th>Logs</th>
                <th>Error</th>
                <th>VIN</th>
                <th>ECU ID</th>
                <th>Generación</th>
                <th>Modelo</th>
                <th>IP</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="operations.length === 0">
                <td colspan="20" class="text-center">No hay operaciones</td>
              </tr>
              <tr v-for="operation in operations" :key="operation.jobId">
                <td>
                  <button @click="viewOperation(operation)" class="btn btn-small btn-primary" title="Ver detalles de la operación">
                    <svg class="action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                      <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                  </button>
                  <button 
                    v-if="['pending', 'in_progress'].includes(operation.status)"
                    @click="cancelOperation(operation)" 
                    class="btn btn-small btn-danger"
                    title="Cancelar operación"
                  >
                    <svg class="action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <circle cx="12" cy="12" r="10"></circle>
                      <line x1="15" y1="9" x2="9" y2="15"></line>
                      <line x1="9" y1="9" x2="15" y2="15"></line>
                    </svg>
                  </button>
                </td>
                <td>{{ operation.jobId }}</td>
                <td>{{ operation.deviceId }}</td>
                <td>{{ operation.packageId || 'N/A' }}</td>
                <td>{{ operation.type }}</td>
                <td>{{ operation.operatorName || 'N/A' }}</td>
                <td>
                  <span class="status-badge" :class="operation.status">
                    {{ getOperationStatusText(operation.status) }}
                  </span>
                </td>
                <td>
                  <div class="progress-bar">
                    <div class="progress" :style="{ width: `${operation.progress || 0}%` }"></div>
                  </div>
                  <span class="progress-text">{{ operation.progress || 0 }}%</span>
                </td>
                <td>{{ operation.startedAt ? formatDate(operation.startedAt) : 'N/A' }}</td>
                <td>{{ operation.finishedAt ? formatDate(operation.finishedAt) : 'N/A' }}</td>
                <td>{{ operation.duration ? `${operation.duration}s` : 'N/A' }}</td>
                <td>{{ operation.backupSha ? operation.backupSha.slice(0, 8) + '...' : 'N/A' }}</td>
                <td>{{ operation.flashedSha ? operation.flashedSha.slice(0, 8) + '...' : 'N/A' }}</td>
                <td>{{ operation.logsPath || 'N/A' }}</td>
                <td>{{ operation.errorMessage || 'N/A' }}</td>
                <td>{{ operation.metadata?.vin || 'N/A' }}</td>
                <td>{{ operation.metadata?.ecuId || 'N/A' }}</td>
                <td>{{ operation.metadata?.generation || 'N/A' }}</td>
                <td>{{ operation.metadata?.model || 'N/A' }}</td>
                <td>{{ operation.metadata?.ipAddress || 'N/A' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Analytics Tab -->
      <div v-if="activeTab === 'analytics'" class="tab-content">
        <div class="content-header">
          <h2>Analytics y Reportes</h2>
        </div>
        
        <div class="analytics-content">
          <div class="analytics-grid">
            <div class="analytics-card">
              <h3>Ingresos por Día</h3>
              <div class="chart-placeholder">
                📊 Gráfico de ingresos (en desarrollo)
              </div>
            </div>
            
            <div class="analytics-card">
              <h3>Operaciones por Tipo</h3>
              <div class="chart-placeholder">
                📊 Gráfico de operaciones (en desarrollo)
              </div>
            </div>
            
            <div class="analytics-card">
              <h3>Dispositivos por Estado</h3>
              <div class="chart-placeholder">
                📊 Gráfico de dispositivos (en desarrollo)
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Credit Packages Tab -->
      <div v-if="activeTab === 'credit-packages'" class="tab-content">
        <div class="content-header">
          <div class="section-title-with-search">
            <h2>Gestión de Paquetes de Crédito ({{ creditPackages.length }})</h2>
            <input v-model="searchCreditPackages" type="text" placeholder="Buscar..." class="search-input" />
            <button @click="searchCreditPackagesData" class="btn btn-primary">Buscar</button>
          </div>
          <div class="header-actions">
            <button @click="exportToExcel" class="btn btn-primary">
              📊 Exportar a Excel
            </button>
            <button @click="importFromExcel" class="btn btn-primary">
              📥 Importar desde Excel
            </button>
            <button @click="openCreateCreditPackageModal" class="btn btn-primary">
              ➕ Nuevo Paquete
            </button>
          </div>
        </div>
        
        <div class="packages-table">
          <table>
            <thead>
              <tr>
                <th>Acciones</th>
                <th>ID</th>
                <th>Nombre</th>
                <th>Descripción</th>
                <th>Precio</th>
                <th>Moneda</th>
                <th>Créditos</th>
                <th>Precio Efectivo</th>
                <th>Ahorro</th>
                <th>Precio/Crédito</th>
                <th>Categoría</th>
                <th>Descuento %</th>
                <th>Máx Compras</th>
                <th>Válido Hasta</th>
                <th>Estado</th>
                <th>Válido</th>
                <th>Características</th>
                <th>Fecha Creación</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="creditPackages.length === 0">
                <td colspan="19" class="text-center">Cargando paquetes de crédito...</td>
              </tr>
              <tr v-for="pkg in creditPackages" :key="pkg._id">
                <td>
                  <button @click="editCreditPackage(pkg)" class="btn btn-sm btn-secondary" title="Editar paquete de crédito">
                    <svg class="action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                    </svg>
                  </button>
                  <button @click="deleteCreditPackage(pkg.packageId)" class="btn btn-sm btn-danger" title="Eliminar paquete de crédito">
                    <svg class="action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <polyline points="3,6 5,6 21,6"></polyline>
                      <path d="M19,6v14a2,2 0 0,1 -2,2H7a2,2 0 0,1 -2,-2V6m3,0V4a2,2 0 0,1 2,-2h4a2,2 0 0,1 2,2v2"></path>
                      <line x1="10" y1="11" x2="10" y2="17"></line>
                      <line x1="14" y1="11" x2="14" y2="17"></line>
                    </svg>
                  </button>
                </td>
                <td>{{ pkg.packageId }}</td>
                <td>{{ pkg.name }}</td>
                <td>{{ pkg.description || 'N/A' }}</td>
                <td>${{ formatPrice(pkg.price) }}</td>
                <td>{{ pkg.currency }}</td>
                <td>{{ pkg.credits }}</td>
                <td>${{ formatPrice(pkg.effectivePrice || pkg.price) }}</td>
                <td>${{ formatPrice(pkg.savings || 0) }}</td>
                <td>${{ formatPrice(pkg.pricePerCredit || (pkg.price / pkg.credits)) }}</td>
                <td>{{ pkg.metadata?.category || 'N/A' }}</td>
                <td>{{ pkg.metadata?.discountPercentage || 0 }}%</td>
                <td>{{ pkg.metadata?.maxPurchases || 'Ilimitado' }}</td>
                <td>{{ pkg.metadata?.validUntil ? formatDate(pkg.metadata.validUntil) : 'N/A' }}</td>
                <td>
                  <span :class="['status-badge', pkg.active ? 'active' : 'inactive']">
                    {{ pkg.active ? 'Activo' : 'Inactivo' }}
                  </span>
                </td>
                <td>
                  <span :class="['status-badge', pkg.isValid ? 'active' : 'inactive']">
                    {{ pkg.isValid ? 'Válido' : 'Inválido' }}
                  </span>
                </td>
                <td>{{ pkg.metadata?.features?.join(', ') || 'N/A' }}</td>
                <td>{{ formatDate(pkg.createdAt) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Firmware Packages Tab -->
      <div v-if="activeTab === 'firmware-packages'" class="tab-content">
        <div class="content-header">
          <div class="section-title-with-search">
            <h2>Firmware ({{ firmwarePackages.length }})</h2>
            <input v-model="searchFirmwarePackages" type="text" placeholder="Buscar..." class="search-input" />
            <button @click="searchFirmwarePackagesData" class="btn btn-primary">Buscar</button>
          </div>
          <div class="header-actions">
            <button @click="exportToExcel" class="btn btn-primary">
              📊 Exportar a Excel
            </button>
            <button @click="importFromExcel" class="btn btn-primary">
              📥 Importar desde Excel
            </button>
            <button @click="openCreateFirmwarePackageModal" class="btn btn-primary">
              ➕ Nuevo Firmware
            </button>
          </div>
        </div>
        
        <div class="packages-table">
          <table>
            <thead>
              <tr>
                <th>Acciones</th>
                <th>ID</th>
                <th>Nombre</th>
                <th>Descripción</th>
                <th>Versión</th>
                <th>Créditos</th>
                <th>Tamaño</th>
                <th>SHA256</th>
                <th>Generaciones</th>
                <th>Modelos</th>
                <th>Estado</th>
                <th>Compatible</th>
                <th>Descargas</th>
                <th>Éxito</th>
                <th>Fallos</th>
                <th>% Éxito</th>
                <th>Rating</th>
                <th>Puntuación</th>
                <th>Compatibilidad</th>
                <th>Ganancia Potencia</th>
                <th>Ganancia Torque</th>
                <th>Ahorro Combustible</th>
                <th>Reducción Emisiones</th>
                <th>Requiere Mods</th>
                <th>Características</th>
                <th>Fecha Creación</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="firmwarePackages.length === 0">
                <td colspan="19" class="text-center">Cargando paquetes de firmware...</td>
              </tr>
              <tr v-for="pkg in firmwarePackages" :key="pkg._id">
                <td>
                  <button @click="editFirmwarePackage(pkg)" class="btn btn-sm btn-secondary" title="Editar paquete de firmware">
                    <svg class="action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                    </svg>
                  </button>
                  <button @click="deleteFirmwarePackage(pkg.packageId)" class="btn btn-sm btn-danger" title="Eliminar paquete de firmware">
                    <svg class="action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <polyline points="3,6 5,6 21,6"></polyline>
                      <path d="M19,6v14a2,2 0 0,1 -2,2H7a2,2 0 0,1 -2,-2V6m3,0V4a2,2 0 0,1 2,-2h4a2,2 0 0,1 2,2v2"></path>
                      <line x1="10" y1="11" x2="10" y2="17"></line>
                      <line x1="14" y1="11" x2="14" y2="17"></line>
                    </svg>
                  </button>
                </td>
                <td>{{ pkg.packageId }}</td>
                <td>{{ pkg.name }}</td>
                <td>{{ pkg.description || 'N/A' }}</td>
                <td>{{ pkg.metadata?.version || 'N/A' }}</td>
                <td>{{ pkg.costCredits }}</td>
                <td>{{ formatFileSize(pkg.metadata?.size) }}</td>
                <td>{{ pkg.sha256 ? pkg.sha256.slice(0, 8) + '...' : 'N/A' }}</td>
                <td>{{ pkg.supportedGenerations?.join(', ') || 'N/A' }}</td>
                <td>{{ pkg.supportedModels?.join(', ') || 'N/A' }}</td>
                <td>
                  <span :class="['status-badge', pkg.active ? 'active' : 'inactive']">
                    {{ pkg.active ? 'Activo' : 'Inactivo' }}
                  </span>
                </td>
                <td>
                  <span :class="['status-badge', pkg.isCompatible ? 'active' : 'inactive']">
                    {{ pkg.isCompatible ? 'Sí' : 'No' }}
                  </span>
                </td>
                <td>{{ pkg.statistics?.downloads || 0 }}</td>
                <td>{{ pkg.statistics?.successfulOperations || 0 }}</td>
                <td>{{ pkg.statistics?.failedOperations || 0 }}</td>
                <td>{{ pkg.successRate ? pkg.successRate.toFixed(1) + '%' : 'N/A' }}</td>
                <td>{{ pkg.statistics?.averageRating || 0 }}/5</td>
                <td>{{ pkg.popularityScore ? pkg.popularityScore.toFixed(1) : 'N/A' }}</td>
                <td>{{ pkg.metadata?.compatibility || 'N/A' }}</td>
                <td>{{ pkg.metadata?.powerGain || 'N/A' }}</td>
                <td>{{ pkg.metadata?.torqueGain || 'N/A' }}</td>
                <td>{{ pkg.metadata?.fuelSavings || 'N/A' }}</td>
                <td>{{ pkg.metadata?.emissionReduction || 'N/A' }}</td>
                <td>{{ pkg.metadata?.requiresMods ? 'Sí' : 'No' }}</td>
                <td>{{ pkg.metadata?.features?.join(', ') || 'N/A' }}</td>
                <td>{{ formatDate(pkg.createdAt) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Credit Transactions Tab -->
      <div v-if="activeTab === 'credit-transactions'" class="tab-content">
        <div class="content-header">
          <div class="section-title-with-search">
            <h2>Gestión de Transacciones de Crédito ({{ creditTransactions.length }})</h2>
            <input v-model="searchCreditTransactions" type="text" placeholder="Buscar..." class="search-input" />
            <button @click="searchCreditTransactionsData" class="btn btn-primary">Buscar</button>
          </div>
          <div class="header-actions">
            <button @click="exportToExcel" class="btn btn-primary">
              📊 Exportar a Excel
            </button>
          </div>
        </div>
        
        <div class="transactions-table">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Dispositivo</th>
                <th>Pago ID</th>
                <th>Tipo</th>
                <th>Créditos</th>
                <th>Saldo Antes</th>
                <th>Saldo Después</th>
                <th>Razón</th>
                <th>Operación ID</th>
                <th>Paquete ID</th>
                <th>Operador</th>
                <th>IP</th>
                <th>User Agent</th>
                <th>Edad (días)</th>
                <th>Reciente</th>
                <th>Fecha</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="creditTransactions.length === 0">
                <td colspan="12" class="text-center">No hay transacciones de crédito</td>
              </tr>
              <tr v-for="transaction in creditTransactions" :key="transaction._id">
                <td>{{ transaction.transactionId }}</td>
                <td>{{ transaction.deviceId }}</td>
                <td>{{ transaction.paymentId || 'N/A' }}</td>
                <td>
                  <span :class="['type-badge', transaction.type]">
                    {{ transaction.type === 'purchase' ? 'Compra' : transaction.type === 'charge' ? 'Cargo' : 'Reembolso' }}
                  </span>
                </td>
                <td :class="transaction.creditsDelta > 0 ? 'positive' : 'negative'">
                  {{ transaction.creditsDelta > 0 ? '+' : '' }}{{ transaction.creditsDelta }}
                </td>
                <td>{{ transaction.balanceBefore }}</td>
                <td>{{ transaction.balanceAfter }}</td>
                <td>{{ transaction.reason || 'N/A' }}</td>
                <td>{{ transaction.metadata?.operationId || 'N/A' }}</td>
                <td>{{ transaction.metadata?.packageId || 'N/A' }}</td>
                <td>{{ transaction.metadata?.operatorName || 'N/A' }}</td>
                <td>{{ transaction.metadata?.ipAddress || 'N/A' }}</td>
                <td>{{ transaction.metadata?.userAgent ? transaction.metadata.userAgent.slice(0, 20) + '...' : 'N/A' }}</td>
                <td>{{ transaction.ageInDays || 0 }}</td>
                <td>
                  <span :class="['status-badge', transaction.isRecent ? 'active' : 'inactive']">
                    {{ transaction.isRecent ? 'Sí' : 'No' }}
                  </span>
                </td>
                <td>{{ formatDate(transaction.createdAt) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Users Tab -->
      <div v-if="activeTab === 'users'" class="tab-content">
        <div class="content-header">
          <div class="section-title-with-search">
            <h2>Gestión de Usuarios ({{ users.length }})</h2>
            <input v-model="searchUsers" type="text" placeholder="Buscar..." class="search-input" />
            <button @click="searchUsersData" class="btn btn-primary">Buscar</button>
          </div>
          <div class="header-actions">
            <button @click="exportToExcel" class="btn btn-primary">
              📊 Exportar a Excel
            </button>
            <button @click="showCreateUser = true" class="btn btn-primary">
              ➕ Nuevo Usuario
            </button>
          </div>
        </div>
        
        <div class="users-table">
          <table>
            <thead>
              <tr>
                <th>Acciones</th>
                <th>ID</th>
                <th>Usuario</th>
                <th>Email</th>
                <th>Nombre Completo</th>
                <th>Rol</th>
                <th>Permisos</th>
                <th>Estado</th>
                <th>Bloqueado</th>
                <th>Último Acceso</th>
                <th>Intentos Login</th>
                <th>Bloqueado Hasta</th>
                <th>Nombre</th>
                <th>Apellido</th>
                <th>Teléfono</th>
                <th>Avatar</th>
                <th>Idioma</th>
                <th>Zona Horaria</th>
                <th>Notif Email</th>
                <th>Notif Push</th>
                <th>Fecha Creación</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="users.length === 0">
                <td colspan="19" class="text-center">Cargando usuarios...</td>
              </tr>
              <tr v-for="user in users" :key="user._id">
                <td>
                  <button @click="editUser(user)" class="btn btn-sm btn-secondary" title="Editar usuario">
                    <svg class="action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                    </svg>
                  </button>
                  <button @click="deleteUser(user._id)" class="btn btn-sm btn-danger" title="Desactivar usuario">
                    <svg class="action-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                      <circle cx="8.5" cy="7" r="4"></circle>
                      <line x1="18" y1="8" x2="23" y2="13"></line>
                      <line x1="23" y1="8" x2="18" y2="13"></line>
                    </svg>
                  </button>
                </td>
                <td>{{ safeValue(user._id, 'N/A').slice(-8) }}</td>
                <td>{{ safeValue(user.username) }}</td>
                <td>{{ safeValue(user.email) }}</td>
                <td>{{ safeValue(user.fullName) }}</td>
                <td>
                  <span :class="['role-badge', user.role]">
                    {{ user.role === 'super_admin' ? 'Super Admin' : user.role === 'admin' ? 'Admin' : 'Operador' }}
                  </span>
                </td>
                <td>{{ safeValue(user.permissions?.length, 0) }} permisos</td>
                <td>
                  <span :class="['status-badge', user.isActive ? 'active' : 'inactive']">
                    {{ user.isActive ? 'Activo' : 'Inactivo' }}
                  </span>
                </td>
                <td>
                  <span :class="['status-badge', user.isLocked ? 'inactive' : 'active']">
                    {{ user.isLocked ? 'Sí' : 'No' }}
                  </span>
                </td>
                <td>{{ user.lastLogin ? formatDate(user.lastLogin) : 'Nunca' }}</td>
                <td>{{ safeValue(user.loginAttempts, 0) }}</td>
                <td>{{ user.lockUntil ? formatDate(user.lockUntil) : 'N/A' }}</td>
                <td>{{ safeValue(user.profile?.firstName) }}</td>
                <td>{{ safeValue(user.profile?.lastName) }}</td>
                <td>{{ safeValue(user.profile?.phone) }}</td>
                <td>{{ user.profile?.avatar ? 'Sí' : 'No' }}</td>
                <td>{{ safeValue(user.preferences?.language, 'es') }}</td>
                <td>{{ safeValue(user.preferences?.timezone) }}</td>
                <td>
                  <span :class="['status-badge', user.preferences?.notifications?.email ? 'active' : 'inactive']">
                    {{ user.preferences?.notifications?.email ? 'Sí' : 'No' }}
                  </span>
                </td>
                <td>
                  <span :class="['status-badge', user.preferences?.notifications?.push ? 'active' : 'inactive']">
                    {{ user.preferences?.notifications?.push ? 'Sí' : 'No' }}
                  </span>
                </td>
                <td>{{ formatDate(user.createdAt) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="isLoading && !dashboardData" class="loading-state">
      <div class="spinner large"></div>
      <p>Cargando datos del panel...</p>
    </div>

    <!-- Error State -->
    <div v-if="error" class="error-state">
      <div class="error-icon">❌</div>
      <h3>Error al cargar los datos</h3>
      <p>{{ error }}</p>
      <button @click="refreshData" class="btn btn-primary">
        Reintentar
      </button>
    </div>

    <!-- Modal de Errores de Importación -->
    <div v-if="showImportErrorsModal" class="import-errors-modal" @click="showImportErrorsModal = false">
      <div class="import-errors-content" @click.stop>
        <div class="import-errors-header" :class="{ 'success-header': importErrors.type === 'exitoso' }">
          <div class="import-errors-title">
            <svg v-if="importErrors.type === 'exitoso'" class="import-errors-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color: #059669;">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="9,12 12,15 22,5"></polyline>
            </svg>
            <svg v-else class="import-errors-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
            <span>{{ importErrors.type === 'exitoso' ? 'Importación Exitosa' : (importErrors.errors.length > 0 && getSuccessfulImports() === 0 ? 'Errores de Validación' : 'Errores de Importación') }}</span>
          </div>
          <button @click="showImportErrorsModal = false" class="import-errors-close">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        
        <div class="import-errors-body">
          <div class="import-errors-summary">
            <div v-if="getSuccessfulImports() > 0" class="summary-item">
              <span class="summary-label">Inserté:</span>
              <span class="summary-value success-count">{{ getSuccessfulImports() }} filas</span>
            </div>
            <div v-if="importErrors.errors.length > 0" class="summary-item">
              <span class="summary-label">{{ importErrors.errors.length }} filas tienen problemas:</span>
              <span class="summary-value error-count">Ver detalles abajo</span>
            </div>
            <div v-if="importErrors.errors.length > 0 && getSuccessfulImports() === 0" class="summary-item error-message">
              <span class="summary-label">⚠️ Hay errores de validación:</span>
              <span class="summary-value">Corrige los errores y vuelve a intentar</span>
            </div>
          </div>
          
          <div class="import-errors-list">
            <div v-for="(error, index) in importErrors.errors" :key="index" class="import-error-item">
              <div class="import-error-row">
                <div class="import-error-info">
                  <div class="import-error-meta">
                    <span class="import-error-fila">Fila {{ error.row || '?' }}</span>
                    <span v-if="error.deviceId || error.name" class="import-error-id">
                      {{ error.deviceId || error.name }}
                    </span>
                    <span class="import-error-message">{{ error.error }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div class="import-errors-footer">
          <button @click="showImportErrorsModal = false" class="import-errors-btn">
            Cerrar
          </button>
        </div>
      </div>
    </div>

    <!-- Modal de Mensajes -->
    <div v-if="showMessageModal" class="import-errors-modal" @click="showMessageModal = false">
      <div class="import-errors-content" @click.stop>
        <div class="import-errors-header" :class="{ 'success-header': messageModal.type === 'success' }">
          <div class="import-errors-title">
            <svg v-if="messageModal.type === 'success'" class="import-errors-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color: #059669;">
              <circle cx="12" cy="12" r="10"></circle>
              <path d="m9 12 2 2 4-4"></path>
            </svg>
            <svg v-else class="import-errors-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color: #dc2626;">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="15" y1="9" x2="9" y2="15"></line>
              <line x1="9" y1="9" x2="15" y2="15"></line>
            </svg>
            <span>{{ messageModal.title }}</span>
          </div>
          <button @click="showMessageModal = false" class="import-errors-close">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        
        <div class="import-errors-body">
          <p>{{ messageModal.message }}</p>
        </div>
        
        <div class="import-errors-footer">
          <button @click="showMessageModal = false" class="import-errors-btn">
            Cerrar
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Nuevo Dispositivo -->
    <div v-if="showCreateDevice" class="modal-overlay" @click="showCreateDevice = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>{{ isEditingDevice ? 'Editar Dispositivo' : 'Nuevo Dispositivo' }}</h3>
          <button @click="showCreateDevice = false" class="modal-close">×</button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="createDevice">
            <div class="form-group">
              <label>ID Dispositivo:</label>
              <input v-model="newDevice.deviceId" type="text" placeholder="FLASHBOX-001" required :readonly="isEditingDevice" />
              <small class="form-help">Cualquier formato válido (ej: FLASHBOX-001, ECUBRIDGE-0001)</small>
              <small v-if="isEditingDevice" class="form-help" style="color: #dc2626;">⚠️ No se puede modificar al editar</small>
            </div>
            <div class="form-group">
              <label>Número de Serie:</label>
              <input v-model="newDevice.serialNumber" type="text" required :readonly="isEditingDevice" />
              <small v-if="isEditingDevice" class="form-help" style="color: #dc2626;">⚠️ No se puede modificar al editar</small>
            </div>
            <div class="form-group">
              <label>Estado:</label>
              <select v-model="newDevice.status">
                <option value="available">Disponible</option>
                <option value="en_cliente">En Cliente</option>
                <option value="maintenance">Mantenimiento</option>
              </select>
            </div>
            <div class="form-group">
              <label>Créditos:</label>
              <input v-model="newDevice.credits" type="number" min="0" required />
            </div>
            <div class="form-group">
              <label>Sitio de Fábrica:</label>
              <input v-model="newDevice.factorySite" type="text" required />
            </div>
            <div class="form-group">
              <label>Email Fabricante:</label>
              <input v-model="newDevice.manufacturerEmail" type="email" required />
            </div>
            <div class="form-group">
              <label>Fecha de Producción:</label>
              <input v-model="newDevice.productionDate" type="date" required />
            </div>
            <div class="form-group">
              <label>Token de Provisión:</label>
              <input v-model="newDevice.provisionToken" type="text" required />
            </div>
            <div class="form-actions">
              <button type="button" @click="showCreateDevice = false" class="btn btn-secondary">Cancelar</button>
              <button type="submit" class="btn btn-primary">{{ isEditingDevice ? 'Actualizar' : 'Crear' }}</button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Modal Nuevo Paquete de Crédito -->
    <div v-if="showCreateCreditPackage" class="modal-overlay" @click="showCreateCreditPackage = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>{{ isEditingCreditPackage ? 'Editar Paquete de Crédito' : 'Nuevo Paquete de Crédito' }}</h3>
          <button @click="showCreateCreditPackage = false" class="modal-close">×</button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="createCreditPackage">
            <div class="form-group">
              <label>ID Paquete:</label>
              <input v-model="newCreditPackage.packageId" type="text" placeholder="CREDIT-001" required :readonly="isEditingCreditPackage" />
              <small class="form-help">Cualquier formato válido (ej: CREDIT-001, PACKAGE-0001)</small>
              <small v-if="isEditingCreditPackage" class="form-help" style="color: #dc2626;">⚠️ No se puede modificar al editar</small>
            </div>
            <div class="form-group">
              <label>Nombre:</label>
              <input v-model="newCreditPackage.name" type="text" required maxlength="100" />
            </div>
            <div class="form-group">
              <label>Descripción:</label>
              <textarea v-model="newCreditPackage.description" maxlength="500"></textarea>
            </div>
            <div class="form-group">
              <label>Precio:</label>
              <input v-model="newCreditPackage.price" type="number" step="0.01" min="1" required />
            </div>
            <div class="form-group">
              <label>Créditos:</label>
              <input v-model="newCreditPackage.credits" type="number" min="1" required />
            </div>
            <div class="form-group">
              <label>Moneda:</label>
              <select v-model="newCreditPackage.currency" required>
                <option value="ARS">ARS</option>
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
              </select>
            </div>
            <div class="form-group">
              <label>Categoría:</label>
              <select v-model="newCreditPackage.metadata.category">
                <option value="basic">Básico</option>
                <option value="standard">Estándar</option>
                <option value="premium">Premium</option>
                <option value="professional">Profesional</option>
                <option value="enterprise">Empresarial</option>
              </select>
            </div>
            <div class="form-group">
              <label>Descuento (%):</label>
              <input v-model="newCreditPackage.metadata.discountPercentage" type="number" min="0" max="100" step="1" />
            </div>
            <div class="form-group">
              <label>Máximo de Compras:</label>
              <input v-model="newCreditPackage.metadata.maxPurchases" type="number" min="1" />
            </div>
            <div class="form-group">
              <label>Válido Hasta:</label>
              <input v-model="newCreditPackage.metadata.validUntil" type="date" />
            </div>
            <div class="form-group">
              <label>Características (separadas por comas):</label>
              <input v-model="newCreditPackage.metadata.features" type="text" placeholder="Soporte 24/7, Garantía extendida" />
            </div>
            <div class="form-group">
              <label>Activo:</label>
              <input v-model="newCreditPackage.active" type="checkbox" />
            </div>
            <div class="form-actions">
              <button type="button" @click="showCreateCreditPackage = false" class="btn btn-secondary">Cancelar</button>
              <button type="submit" class="btn btn-primary">{{ isEditingCreditPackage ? 'Actualizar' : 'Crear' }}</button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Modal Nuevo Paquete de Firmware -->
    <div v-if="showCreateFirmwarePackage" class="modal-overlay" @click="showCreateFirmwarePackage = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>{{ isEditingFirmwarePackage ? 'Editar Paquete de Firmware' : 'Nuevo Paquete de Firmware' }}</h3>
          <button @click="showCreateFirmwarePackage = false" class="modal-close">×</button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="createFirmwarePackage">
            <div class="form-group">
              <label>ID Paquete:</label>
              <input v-model="newFirmwarePackage.packageId" type="text" placeholder="FIRMWARE-001" required :readonly="isEditingFirmwarePackage" />
              <small class="form-help">Cualquier formato válido (ej: FIRMWARE-001, FW-0001)</small>
              <small v-if="isEditingFirmwarePackage" class="form-help" style="color: #dc2626;">⚠️ No se puede modificar al editar</small>
            </div>
            <div class="form-group">
              <label>Nombre:</label>
              <input v-model="newFirmwarePackage.name" type="text" required maxlength="100" />
            </div>
            <div class="form-group">
              <label>Descripción:</label>
              <textarea v-model="newFirmwarePackage.description" maxlength="1000"></textarea>
            </div>
            <div class="form-group">
              <label>Ruta del Archivo:</label>
              <input v-model="newFirmwarePackage.filePath" type="text" required />
            </div>
            <div class="form-group">
              <label>SHA256:</label>
              <input v-model="newFirmwarePackage.sha256" type="text" required pattern="^[a-f0-9]{64}$" />
              <small class="form-help">Hash SHA256 de 64 caracteres hexadecimales</small>
            </div>
            <div class="form-group">
              <label>Créditos:</label>
              <input v-model="newFirmwarePackage.costCredits" type="number" min="1" required />
            </div>
            <div class="form-group">
              <label>Generaciones Soportadas:</label>
              <input v-model="newFirmwarePackage.supportedGenerations" type="text" placeholder="gen1,gen2,gen3" required />
              <small class="form-help">Separadas por comas: gen1,gen2,gen3</small>
            </div>
            <div class="form-group">
              <label>Modelos Soportados:</label>
              <input v-model="newFirmwarePackage.supportedModels" type="text" placeholder="Golf,Jetta,Passat" />
              <small class="form-help">Separados por comas</small>
            </div>
            <div class="form-group">
              <label>Versión:</label>
              <input v-model="newFirmwarePackage.metadata.version" type="text" required />
            </div>
            <div class="form-group">
              <label>Tamaño del Archivo (bytes):</label>
              <input v-model="newFirmwarePackage.metadata.size" type="number" min="1" required />
            </div>
            <div class="form-group">
              <label>Compatibilidad:</label>
              <input v-model="newFirmwarePackage.metadata.compatibility" type="text" />
            </div>
            <div class="form-group">
              <label>Ganancia de Potencia:</label>
              <input v-model="newFirmwarePackage.metadata.powerGain" type="text" />
            </div>
            <div class="form-group">
              <label>Ganancia de Torque:</label>
              <input v-model="newFirmwarePackage.metadata.torqueGain" type="text" />
            </div>
            <div class="form-group">
              <label>Ahorro de Combustible:</label>
              <input v-model="newFirmwarePackage.metadata.fuelSavings" type="text" />
            </div>
            <div class="form-group">
              <label>Reducción de Emisiones:</label>
              <input v-model="newFirmwarePackage.metadata.emissionReduction" type="text" />
            </div>
            <div class="form-group">
              <label>Requiere Modificaciones:</label>
              <input v-model="newFirmwarePackage.metadata.requiresMods" type="checkbox" />
            </div>
            <div class="form-group">
              <label>Características (separadas por comas):</label>
              <input v-model="newFirmwarePackage.metadata.features" type="text" placeholder="Stage 1, Eco Mode, Sport Mode" />
            </div>
            <div class="form-group">
              <label>Activo:</label>
              <input v-model="newFirmwarePackage.active" type="checkbox" />
            </div>
            <div class="form-actions">
              <button type="button" @click="showCreateFirmwarePackage = false" class="btn btn-secondary">Cancelar</button>
              <button type="submit" class="btn btn-primary">{{ isEditingFirmwarePackage ? 'Actualizar' : 'Crear' }}</button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Modal Nuevo Usuario -->
    <div v-if="showCreateUser" class="modal-overlay" @click="showCreateUser = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>{{ newUser._id ? 'Editar Usuario' : 'Nuevo Usuario' }}</h3>
          <button @click="showCreateUser = false" class="modal-close">×</button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="createUser">
            <div class="form-group">
              <label>Usuario:</label>
              <input v-model="newUser.username" type="text" required />
            </div>
            <div class="form-group">
              <label>Email:</label>
              <input v-model="newUser.email" type="email" required />
            </div>
            <div class="form-group">
              <label>Contraseña:</label>
              <input v-model="newUser.password" type="password" required />
            </div>
            <div class="form-group">
              <label>Nombre Completo:</label>
              <input v-model="newUser.fullName" type="text" required />
            </div>
            <div class="form-group">
              <label>Rol:</label>
              <select v-model="newUser.role">
                <option value="admin">Admin</option>
                <option value="operator">Operador</option>
              </select>
            </div>
            <div class="form-actions">
              <button type="button" @click="showCreateUser = false" class="btn btn-secondary">Cancelar</button>
              <button type="submit" class="btn btn-primary">Crear</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useToast } from 'vue-toastification';
import axios from 'axios';

export default {
  name: 'Admin',
  setup() {
    const router = useRouter();
    const toast = useToast();

    // Reactive state
    const activeTab = ref('devices');
    const isLoading = ref(false);
    const error = ref(null);
    const dashboardData = ref(null);
    const showStats = ref(false);
    const currentUser = ref(null);
    const devices = ref([]);
    const payments = ref([]);
    const operations = ref([]);
    const creditPackages = ref([]);
    const firmwarePackages = ref([]);
    const creditTransactions = ref([]);
    const users = ref([]);

    // Modal states
    const showCreateDevice = ref(false);
    const showCreateCreditPackage = ref(false);
    const showCreateFirmwarePackage = ref(false);
    const showCreateUser = ref(false);
    const showImportErrorsModal = ref(false);
    const importErrors = ref({ type: '', errors: [] });
    
    // Modo del modal (crear vs editar)
    const isEditingDevice = ref(false);
    const isEditingCreditPackage = ref(false);
    const isEditingFirmwarePackage = ref(false);
    
    // Mensajes de éxito y error
    const showMessageModal = ref(false);
    const messageModal = ref({ type: 'success', title: '', message: '' });
    const searchDevices = ref('');
    const allDevices = ref([]);
    const searchPayments = ref('');
    const allPayments = ref([]);
    const searchOperations = ref('');
    const allOperations = ref([]);
    const searchCreditPackages = ref('');
    const allCreditPackages = ref([]);
    const searchFirmwarePackages = ref('');
    const allFirmwarePackages = ref([]);
    const searchCreditTransactions = ref('');
    const allCreditTransactions = ref([]);
    const searchUsers = ref('');
    const allUsers = ref([]);

    // Form data for new entities
    const newDevice = reactive({
      deviceId: '',
      serialNumber: '',
      status: 'available',
      credits: 10,
      factorySite: '',
      manufacturerEmail: '',
      productionDate: '',
      provisionToken: 'token-' + Date.now()
    });

    const newCreditPackage = reactive({
      packageId: '',
      name: '',
      description: '',
      price: 0,
      credits: 0,
      currency: 'ARS',
      active: true,
      metadata: {
        category: 'basic',
        features: '',
        discountPercentage: 0,
        maxPurchases: null,
        validUntil: ''
      }
    });

    const newFirmwarePackage = reactive({
      packageId: '',
      name: '',
      description: '',
      filePath: '',
      sha256: '',
      costCredits: 0,
      supportedGenerations: '',
      supportedModels: '',
      active: true,
      metadata: {
        version: '',
        size: 0,
        compatibility: '',
        powerGain: '',
        torqueGain: '',
        fuelSavings: '',
        emissionReduction: '',
        requiresMods: false,
        features: '',
        changelog: []
      }
    });

    const newUser = reactive({
      username: '',
      email: '',
      password: '',
      fullName: '',
      role: 'admin'
    });

    // Tabs configuration
    const tabs = [
      { id: 'devices', label: 'Dispositivos' },
      { id: 'payments', label: 'Pagos' },
      { id: 'operations', label: 'Operaciones' },
      { id: 'credit-packages', label: 'Paquetes de Crédito' },
      { id: 'firmware-packages', label: 'Catálogo de Firmware' },
      { id: 'credit-transactions', label: 'Transacciones de Crédito' },
      { id: 'users', label: 'Usuarios' }
      // { id: 'analytics', label: 'Analytics' } // Oculto temporalmente
    ];

    // Methods
    const showMessage = (type, title, message) => {
      messageModal.value = { type, title, message };
      showMessageModal.value = true;
    };

    const searchDevicesData = () => {
      if (!searchDevices.value.trim()) {
        devices.value = [...allDevices.value];
        return;
      }
      const searchTerm = searchDevices.value.toLowerCase();
      devices.value = allDevices.value.filter(device => 
        device.deviceId?.toLowerCase().includes(searchTerm) ||
        device.serialNumber?.toLowerCase().includes(searchTerm) ||
        device.status?.toLowerCase().includes(searchTerm) ||
        device.factorySite?.toLowerCase().includes(searchTerm) ||
        device.manufacturerEmail?.toLowerCase().includes(searchTerm) ||
        device.lastPaymentRef?.toLowerCase().includes(searchTerm) ||
        device.metadata?.firmwareVersion?.toLowerCase().includes(searchTerm) ||
        device.metadata?.hardwareVersion?.toLowerCase().includes(searchTerm) ||
        device.credits?.toString().includes(searchTerm) ||
        device.reservedCredits?.toString().includes(searchTerm) ||
        device.availableCredits?.toString().includes(searchTerm)
      );
    };

    const searchPaymentsData = () => {
      if (!searchPayments.value.trim()) {
        payments.value = [...allPayments.value];
        return;
      }
      const searchTerm = searchPayments.value.toLowerCase();
      payments.value = allPayments.value.filter(payment => 
        payment.paymentId?.toLowerCase().includes(searchTerm) ||
        payment.preferenceId?.toLowerCase().includes(searchTerm) ||
        payment.deviceId?.toLowerCase().includes(searchTerm) ||
        payment.packageId?.toLowerCase().includes(searchTerm) ||
        payment.status?.toLowerCase().includes(searchTerm) ||
        payment.mpPaymentId?.toLowerCase().includes(searchTerm) ||
        payment.failureReason?.toLowerCase().includes(searchTerm)
      );
    };

    const searchOperationsData = () => {
      if (!searchOperations.value.trim()) {
        operations.value = [...allOperations.value];
        return;
      }
      const searchTerm = searchOperations.value.toLowerCase();
      operations.value = allOperations.value.filter(operation => 
        operation.jobId?.toLowerCase().includes(searchTerm) ||
        operation.deviceId?.toLowerCase().includes(searchTerm) ||
        operation.packageId?.toLowerCase().includes(searchTerm) ||
        operation.type?.toLowerCase().includes(searchTerm) ||
        operation.status?.toLowerCase().includes(searchTerm) ||
        operation.operatorName?.toLowerCase().includes(searchTerm) ||
        operation.metadata?.vin?.toLowerCase().includes(searchTerm) ||
        operation.metadata?.ecuId?.toLowerCase().includes(searchTerm) ||
        operation.metadata?.generation?.toLowerCase().includes(searchTerm) ||
        operation.metadata?.model?.toLowerCase().includes(searchTerm)
      );
    };

    const searchCreditPackagesData = () => {
      if (!searchCreditPackages.value.trim()) {
        creditPackages.value = [...allCreditPackages.value];
        return;
      }
      const searchTerm = searchCreditPackages.value.toLowerCase();
      creditPackages.value = allCreditPackages.value.filter(pkg => 
        pkg.packageId?.toLowerCase().includes(searchTerm) ||
        pkg.name?.toLowerCase().includes(searchTerm) ||
        pkg.description?.toLowerCase().includes(searchTerm) ||
        pkg.metadata?.category?.toLowerCase().includes(searchTerm) ||
        pkg.metadata?.features?.join(' ').toLowerCase().includes(searchTerm)
      );
    };

    const searchFirmwarePackagesData = () => {
      if (!searchFirmwarePackages.value.trim()) {
        firmwarePackages.value = [...allFirmwarePackages.value];
        return;
      }
      const searchTerm = searchFirmwarePackages.value.toLowerCase();
      firmwarePackages.value = allFirmwarePackages.value.filter(pkg => 
        pkg.packageId?.toLowerCase().includes(searchTerm) ||
        pkg.name?.toLowerCase().includes(searchTerm) ||
        pkg.description?.toLowerCase().includes(searchTerm) ||
        pkg.metadata?.version?.toLowerCase().includes(searchTerm) ||
        pkg.supportedGenerations?.join(' ').toLowerCase().includes(searchTerm) ||
        pkg.supportedModels?.join(' ').toLowerCase().includes(searchTerm) ||
        pkg.metadata?.features?.join(' ').toLowerCase().includes(searchTerm)
      );
    };

    const searchCreditTransactionsData = () => {
      if (!searchCreditTransactions.value.trim()) {
        creditTransactions.value = [...allCreditTransactions.value];
        return;
      }
      const searchTerm = searchCreditTransactions.value.toLowerCase();
      creditTransactions.value = allCreditTransactions.value.filter(transaction => 
        transaction.transactionId?.toLowerCase().includes(searchTerm) ||
        transaction.deviceId?.toLowerCase().includes(searchTerm) ||
        transaction.paymentId?.toLowerCase().includes(searchTerm) ||
        transaction.type?.toLowerCase().includes(searchTerm) ||
        transaction.reason?.toLowerCase().includes(searchTerm) ||
        transaction.metadata?.operatorName?.toLowerCase().includes(searchTerm)
      );
    };

    const searchUsersData = () => {
      if (!searchUsers.value.trim()) {
        users.value = [...allUsers.value];
        return;
      }
      const searchTerm = searchUsers.value.toLowerCase();
      users.value = allUsers.value.filter(user => 
        user.username?.toLowerCase().includes(searchTerm) ||
        user.email?.toLowerCase().includes(searchTerm) ||
        user.fullName?.toLowerCase().includes(searchTerm) ||
        user.role?.toLowerCase().includes(searchTerm) ||
        user.profile?.firstName?.toLowerCase().includes(searchTerm) ||
        user.profile?.lastName?.toLowerCase().includes(searchTerm) ||
        user.profile?.phone?.toLowerCase().includes(searchTerm)
      );
    };

    const loadCurrentUser = async () => {
      try {
        // Obtener información del usuario desde localStorage
        const adminUser = localStorage.getItem('admin_user');
        if (adminUser) {
          currentUser.value = JSON.parse(adminUser);
          console.log('👤 Usuario logueado:', currentUser.value);
        } else {
          // Si no hay usuario en localStorage, intentar obtenerlo del token
          const token = localStorage.getItem('admin_token');
          if (token) {
            // Decodificar el token JWT para obtener información del usuario
            const payload = JSON.parse(atob(token.split('.')[1]));
            currentUser.value = {
              username: payload.username || 'Usuario',
              role: payload.role || 'admin',
              fullName: payload.fullName || 'Administrador'
            };
            console.log('👤 Usuario obtenido del token:', currentUser.value);
          }
        }
      } catch (err) {
        console.error('Error loading current user:', err);
        currentUser.value = {
          username: 'Usuario',
          role: 'admin',
          fullName: 'Administrador'
        };
      }
    };

    const loadDashboardData = async () => {
      try {
        error.value = null;

        // Usar datos mock por ahora
        dashboardData.value = {
          devices: { total: 5, available: 3, enCliente: 2, maintenance: 0, totalCredits: 500, totalReservedCredits: 50 },
          payments: { total: 10, confirmed: 8, pending: 1, failed: 1, totalAmount: 1500 },
          operations: { total: 25, completed: 20, failed: 3, inProgress: 2 }
        };

      } catch (err) {
        console.error('Error loading dashboard:', err);
        error.value = err.message || 'Error al cargar los datos';
        console.error('Error al cargar los datos del panel');
      }
    };

    const loadDevices = async () => {
      try {
        console.log('🔄 Cargando dispositivos...');
        const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
        const backendUrl = isLocalhost ? 'http://localhost:3001' : `http://${window.location.hostname}:3001`;
        
        console.log('🌐 URL:', `${backendUrl}/api/devices`);
        const response = await fetch(`${backendUrl}/api/devices`);

        if (!response.ok) {
          throw new Error(`Error ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        console.log('📱 Dispositivos recibidos:', data);
        
        // Verificar que los datos tengan la estructura correcta
        if (data && Array.isArray(data)) {
          devices.value = data;
          allDevices.value = [...data]; // Guardar copia de respaldo
          console.log('✅ Dispositivos cargados:', devices.value.length);
        } else if (data && data.devices && Array.isArray(data.devices)) {
          devices.value = data.devices;
          allDevices.value = [...data.devices]; // Guardar copia de respaldo
          console.log('✅ Dispositivos cargados:', devices.value.length);
        } else {
          console.error('❌ Formato de datos inválido:', data);
          devices.value = [];
          allDevices.value = [];
        }
      } catch (err) {
        console.error('❌ Error loading devices:', err);
        console.error('Error al cargar los dispositivos');
        devices.value = [];
      }
    };

    const loadPayments = async () => {
      try {
        console.log('🔄 Cargando pagos...');
        const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
        const backendUrl = isLocalhost ? 'http://localhost:3001' : `http://${window.location.hostname}:3001`;
        
        console.log('🌐 URL:', `${backendUrl}/api/admin/payments`);
        const response = await fetch(`${backendUrl}/api/admin/payments`);

        if (!response.ok) {
          throw new Error(`Error ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        console.log('💰 Pagos recibidos:', data);
        
        // Verificar que los datos tengan la estructura correcta
        if (data && Array.isArray(data)) {
          payments.value = data;
          allPayments.value = [...data];
          console.log('✅ Pagos cargados:', payments.value.length);
        } else {
          console.error('❌ Formato de datos inválido:', data);
          payments.value = [];
          allPayments.value = [];
        }
      } catch (err) {
        console.error('❌ Error loading payments:', err);
        console.error('Error al cargar los pagos');
        payments.value = [];
      }
    };

    const loadOperations = async () => {
      try {
        console.log('🔄 Cargando operaciones...');
        const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
        const backendUrl = isLocalhost ? 'http://localhost:3001' : `http://${window.location.hostname}:3001`;
        
        console.log('🌐 URL:', `${backendUrl}/api/admin/operations`);
        const response = await fetch(`${backendUrl}/api/admin/operations`);

        if (!response.ok) {
          throw new Error(`Error ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        console.log('⚙️ Operaciones recibidas:', data);
        
        // Verificar que los datos tengan la estructura correcta
        if (data && Array.isArray(data)) {
          operations.value = data;
          allOperations.value = [...data];
          console.log('✅ Operaciones cargadas:', operations.value.length);
        } else {
          console.error('❌ Formato de datos inválido:', data);
          operations.value = [];
          allOperations.value = [];
        }
      } catch (err) {
        console.error('❌ Error loading operations:', err);
        console.error('Error al cargar las operaciones');
        operations.value = [];
      }
    };

    const loadCreditPackages = async () => {
      try {
        console.log('🔄 Cargando paquetes de crédito...');
        const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
        const backendUrl = isLocalhost ? 'http://localhost:3001' : `http://${window.location.hostname}:3001`;
        
        console.log('🌐 URL:', `${backendUrl}/api/catalog/credits?active=true`);
        const response = await fetch(`${backendUrl}/api/catalog/credits?active=true`);

        if (!response.ok) {
          throw new Error(`Error ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        console.log('📦 Datos recibidos:', data);
        creditPackages.value = data.packages;
        allCreditPackages.value = [...data.packages];
        console.log('✅ Paquetes cargados:', creditPackages.value.length);
      } catch (err) {
        console.error('❌ Error loading credit packages:', err);
        console.error('Error al cargar los paquetes de crédito');
      }
    };

    const loadFirmwarePackages = async () => {
      try {
        console.log('🔄 Cargando paquetes de firmware...');
        const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
        const backendUrl = isLocalhost ? 'http://localhost:3001' : `http://${window.location.hostname}:3001`;
        
        console.log('🌐 URL:', `${backendUrl}/api/catalog/firmware`);
        const response = await fetch(`${backendUrl}/api/catalog/firmware`);

        if (!response.ok) {
          throw new Error(`Error ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        console.log('📦 Datos recibidos:', data);
        firmwarePackages.value = data.packages;
        allFirmwarePackages.value = [...data.packages];
        console.log('✅ Paquetes cargados:', firmwarePackages.value.length);
      } catch (err) {
        console.error('❌ Error loading firmware packages:', err);
        console.error('Error al cargar los paquetes de firmware');
      }
    };

    const loadCreditTransactions = async () => {
      try {
        console.log('🔄 Cargando transacciones de crédito...');
        const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
        const backendUrl = isLocalhost ? 'http://localhost:3001' : `http://${window.location.hostname}:3001`;
        
        console.log('🌐 URL:', `${backendUrl}/api/admin/credit-transactions`);
        const response = await fetch(`${backendUrl}/api/admin/credit-transactions`);

        if (!response.ok) {
          throw new Error(`Error ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        console.log('💸 Transacciones recibidas:', data);
        
        // Verificar que los datos tengan la estructura correcta
        if (data && Array.isArray(data)) {
          creditTransactions.value = data;
          allCreditTransactions.value = [...data];
          console.log('✅ Transacciones cargadas:', creditTransactions.value.length);
        } else {
          console.error('❌ Formato de datos inválido:', data);
          creditTransactions.value = [];
          allCreditTransactions.value = [];
        }
      } catch (err) {
        console.error('❌ Error loading credit transactions:', err);
        console.error('Error al cargar las transacciones de crédito');
        creditTransactions.value = [];
      }
    };

    const loadUsers = async () => {
      try {
        console.log('🔄 Cargando usuarios...');
        const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
        const backendUrl = isLocalhost ? 'http://localhost:3001' : `http://${window.location.hostname}:3001`;
        
        console.log('🌐 URL:', `${backendUrl}/api/admin/users`);
        const response = await fetch(`${backendUrl}/api/admin/users`);

        if (!response.ok) {
          throw new Error(`Error ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        console.log('👥 Usuarios recibidos:', data);
        console.log('🔍 Tipo de datos:', typeof data);
        console.log('🔍 Es array:', Array.isArray(data));
        
        // Verificar que los datos tengan la estructura correcta
        if (data && Array.isArray(data)) {
          users.value = data;
          allUsers.value = [...data];
          console.log('✅ Usuarios cargados:', users.value.length);
          console.log('📋 Primer usuario:', users.value[0]);
        console.log('🔍 Campos del usuario:', Object.keys(users.value[0]));
        } else {
          console.error('❌ Formato de datos inválido:', data);
          users.value = [];
          allUsers.value = [];
        }
      } catch (err) {
        console.error('❌ Error loading users:', err);
        console.error('Error al cargar los usuarios');
        users.value = [];
      }
    };

    const toggleStats = () => {
      showStats.value = !showStats.value;
    };

    const refreshData = async () => {
      try {
        isLoading.value = true;
      await loadDashboardData();
      
      if (activeTab.value === 'devices') {
        await loadDevices();
      } else if (activeTab.value === 'payments') {
        await loadPayments();
      } else if (activeTab.value === 'operations') {
        await loadOperations();
        } else if (activeTab.value === 'credit-packages') {
          await loadCreditPackages();
        } else if (activeTab.value === 'firmware-packages') {
          await loadFirmwarePackages();
        } else if (activeTab.value === 'credit-transactions') {
          await loadCreditTransactions();
        } else if (activeTab.value === 'users') {
          await loadUsers();
        }
        
        console.log('Datos actualizados');
      } catch (err) {
        console.error('Error al actualizar datos:', err);
      } finally {
        isLoading.value = false;
      }
    };

    const logout = () => {
      localStorage.removeItem('admin_token');
      localStorage.removeItem('admin_user');
      router.push('/login');
      console.log('Sesión cerrada');
    };

    const openCreateDeviceModal = () => {
      // Modo crear
      isEditingDevice.value = false;
      
      // Limpiar el formulario para crear un nuevo dispositivo
      Object.assign(newDevice, {
        deviceId: '',
        serialNumber: '',
        status: 'available',
        credits: 10,
        factorySite: '',
        manufacturerEmail: '',
        productionDate: '',
        provisionToken: 'token-' + Date.now()
      });
      showCreateDevice.value = true;
    };

    const openCreateCreditPackageModal = () => {
      // Modo crear
      isEditingCreditPackage.value = false;
      
      // Limpiar el formulario para crear un nuevo paquete de crédito
      Object.assign(newCreditPackage, {
        packageId: '',
        name: '',
        description: '',
        price: 0,
        credits: 0,
        currency: 'ARS',
        active: true,
        metadata: {
          category: 'basic',
          features: '',
          discountPercentage: 0,
          maxPurchases: null,
          validUntil: ''
        }
      });
      showCreateCreditPackage.value = true;
    };

    const openCreateFirmwarePackageModal = () => {
      // Modo crear
      isEditingFirmwarePackage.value = false;
      
      // Limpiar el formulario para crear un nuevo paquete de firmware
      Object.assign(newFirmwarePackage, {
        packageId: '',
        name: '',
        description: '',
        filePath: '',
        sha256: '',
        costCredits: 0,
        supportedGenerations: '',
        supportedModels: '',
        active: true,
        metadata: {
          version: '',
          size: 0,
          compatibility: '',
          powerGain: '',
          torqueGain: '',
          fuelSavings: '',
          emissionReduction: '',
          requiresMods: false,
          features: '',
          changelog: []
        }
      });
      showCreateFirmwarePackage.value = true;
    };

    const editDevice = (device) => {
      // Modo editar
      isEditingDevice.value = true;
      
      // Formatear la fecha de producción para el input date
      const formattedDevice = {
        ...device,
        productionDate: device.productionDate ? new Date(device.productionDate).toISOString().split('T')[0] : ''
      };
      
      Object.assign(newDevice, formattedDevice);
      showCreateDevice.value = true;
    };

    const deleteDevice = async (device) => {
      if (confirm(`¿Estás seguro de que quieres eliminar el dispositivo ${device.deviceId}?`)) {
        try {
          await axios.delete(`/api/devices/${device.deviceId}`);
          await loadDevices();
          console.log('Dispositivo eliminado');
        } catch (err) {
          console.error('Error deleting device:', err);
          console.error('Error al eliminar el dispositivo');
        }
      }
    };

    const viewPayment = (payment) => {
      console.log('Función de visualización en desarrollo');
    };

    const viewOperation = (operation) => {
      console.log('Función de visualización en desarrollo');
    };

    const cancelOperation = async (operation) => {
      if (confirm(`¿Estás seguro de que quieres cancelar la operación ${operation.operationId}?`)) {
        try {
          await axios.post(`/api/admin/operations/${operation.operationId}/cancel`);
          await loadOperations();
          console.log('Operación cancelada');
        } catch (err) {
          console.error('Error cancelling operation:', err);
          console.error('Error al cancelar la operación');
        }
      }
    };

    // Credit Packages functions
    const editCreditPackage = (pkg) => {
      // Modo editar
      isEditingCreditPackage.value = true;
      
      // Formatear los datos para el formulario
      const formattedPackage = {
        ...pkg,
        metadata: {
          ...pkg.metadata,
          features: pkg.metadata?.features?.join(', ') || '',
          validUntil: pkg.metadata?.validUntil ? new Date(pkg.metadata.validUntil).toISOString().split('T')[0] : ''
        }
      };
      
      Object.assign(newCreditPackage, formattedPackage);
      showCreateCreditPackage.value = true;
    };

    const deleteCreditPackage = async (packageId) => {
      if (confirm('¿Estás seguro de que quieres eliminar este paquete de crédito?')) {
        try {
          const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
          const backendUrl = isLocalhost ? 'http://localhost:3001' : `http://${window.location.hostname}:3001`;
          await fetch(`${backendUrl}/api/catalog/credits/${packageId}`, { method: 'DELETE' });
          await loadCreditPackages();
          console.log('Paquete de crédito eliminado');
        } catch (err) {
          console.error('Error deleting credit package:', err);
          console.error('Error al eliminar el paquete de crédito');
        }
      }
    };

    // Firmware Packages functions
    const editFirmwarePackage = (pkg) => {
      // Modo editar
      isEditingFirmwarePackage.value = true;
      
      // Formatear los datos para el formulario
      const formattedPackage = {
        ...pkg,
        supportedGenerations: pkg.supportedGenerations?.join(', ') || '',
        supportedModels: pkg.supportedModels?.join(', ') || '',
        metadata: {
          ...pkg.metadata,
          features: pkg.metadata?.features?.join(', ') || ''
        }
      };
      
      Object.assign(newFirmwarePackage, formattedPackage);
      showCreateFirmwarePackage.value = true;
    };

    const deleteFirmwarePackage = async (packageId) => {
      if (confirm('¿Estás seguro de que quieres eliminar este paquete de firmware?')) {
        try {
          const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
          const backendUrl = isLocalhost ? 'http://localhost:3001' : `http://${window.location.hostname}:3001`;
          await fetch(`${backendUrl}/api/catalog/firmware/${packageId}`, { method: 'DELETE' });
          await loadFirmwarePackages();
          console.log('Paquete de firmware eliminado');
        } catch (err) {
          console.error('Error deleting firmware package:', err);
          console.error('Error al eliminar el paquete de firmware');
        }
      }
    };

    // Users functions
    const editUser = (user) => {
      Object.assign(newUser, {
        ...user,
        password: '' // No mostrar contraseña existente
      });
      showCreateUser.value = true;
    };

    const deleteUser = async (userId) => {
      if (confirm('¿Estás seguro de que quieres desactivar este usuario?')) {
        try {
          await axios.delete(`/api/admin/users/${userId}`);
          await loadUsers();
          console.log('Usuario desactivado');
        } catch (err) {
          console.error('Error deactivating user:', err);
          console.error('Error al desactivar el usuario');
        }
      }
    };

    // Create functions
    const createDevice = async () => {
      try {
        const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
        const backendUrl = isLocalhost ? 'http://localhost:3001' : `http://${window.location.hostname}:3001`;
        
        const isEdit = newDevice._id; // Si tiene _id, es edición
        const method = isEdit ? 'PUT' : 'POST';
        const url = isEdit ? `${backendUrl}/api/devices/${newDevice.deviceId}` : `${backendUrl}/api/devices`;
        
        // Preparar datos con valores por defecto como en el importador
        const deviceData = {
          ...newDevice,
          reservedCredits: 0,
          productionDate: newDevice.productionDate ? new Date(newDevice.productionDate) : new Date('2024-01-01'),
          factorySite: newDevice.factorySite || 'Factory Site A',
          manufacturerEmail: newDevice.manufacturerEmail || 'manufacturer@dataracing.com',
          provisionToken: newDevice.provisionToken || `token_${newDevice.deviceId}_${Date.now()}`,
          metadata: {
            model: 'Unknown',
            manufacturer: 'Unknown',
            firmwareVersion: '1.0.0',
            lastMaintenance: null,
            notes: '',
            totalOperations: 0
          }
        };

        console.log('📤 Enviando datos del dispositivo:', deviceData);
        console.log('📤 ProvisionToken:', deviceData.provisionToken);
        
        const response = await fetch(url, {
          method: method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(deviceData)
        });
        
        if (response.ok) {
          showCreateDevice.value = false;
          Object.assign(newDevice, {
            deviceId: '',
            serialNumber: '',
            status: 'available',
            credits: 10,
            factorySite: '',
            manufacturerEmail: '',
            productionDate: '',
            provisionToken: 'token-' + Date.now()
          });
          await loadDevices();
          showMessage('success', 'Éxito', isEdit ? 'Dispositivo actualizado correctamente' : 'Dispositivo creado correctamente');
        } else {
          const errorData = await response.json();
          showMessage('error', 'Error', `Error ${response.status}: ${errorData.message || 'Error desconocido'}`);
        }
      } catch (err) {
        console.error('Error creating/updating device:', err);
        showMessage('error', 'Error', 'Error de conexión: ' + err.message);
      }
    };

    const createCreditPackage = async () => {
      try {
        const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
        const backendUrl = isLocalhost ? 'http://localhost:3001' : `http://${window.location.hostname}:3001`;
        
        const isEdit = isEditingCreditPackage.value;
        const method = isEdit ? 'PUT' : 'POST';
        const url = isEdit ? `${backendUrl}/api/catalog/credits/${newCreditPackage.packageId}` : `${backendUrl}/api/catalog/credits`;
        
        // Preparar datos con formato correcto
        const packageData = {
          ...newCreditPackage,
          metadata: {
            ...newCreditPackage.metadata,
            features: newCreditPackage.metadata.features ? newCreditPackage.metadata.features.split(',').map(f => f.trim()).filter(f => f) : [],
            validUntil: newCreditPackage.metadata.validUntil ? new Date(newCreditPackage.metadata.validUntil) : null
          }
        };
        
        console.log('📤 Enviando datos del paquete de crédito:', packageData);
        
        const response = await fetch(url, {
          method: method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(packageData)
        });
        
        if (response.ok) {
          showCreateCreditPackage.value = false;
          await loadCreditPackages();
          showMessage('success', 'Éxito', isEdit ? 'Paquete de crédito actualizado correctamente' : 'Paquete de crédito creado correctamente');
        } else {
          const errorData = await response.json();
          showMessage('error', 'Error', `Error ${response.status}: ${errorData.message || 'Error desconocido'}`);
        }
      } catch (err) {
        console.error('Error creating/updating credit package:', err);
        showMessage('error', 'Error', 'Error de conexión: ' + err.message);
      }
    };

    const createFirmwarePackage = async () => {
      try {
        const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
        const backendUrl = isLocalhost ? 'http://localhost:3001' : `http://${window.location.hostname}:3001`;
        
        const isEdit = isEditingFirmwarePackage.value;
        const method = isEdit ? 'PUT' : 'POST';
        const url = isEdit ? `${backendUrl}/api/catalog/firmware/${newFirmwarePackage.packageId}` : `${backendUrl}/api/catalog/firmware`;
        
        // Preparar datos con formato correcto
        const packageData = {
          ...newFirmwarePackage,
          supportedGenerations: newFirmwarePackage.supportedGenerations ? newFirmwarePackage.supportedGenerations.split(',').map(g => g.trim()).filter(g => g) : [],
          supportedModels: newFirmwarePackage.supportedModels ? newFirmwarePackage.supportedModels.split(',').map(m => m.trim()).filter(m => m) : [],
          metadata: {
            ...newFirmwarePackage.metadata,
            features: newFirmwarePackage.metadata.features ? newFirmwarePackage.metadata.features.split(',').map(f => f.trim()).filter(f => f) : []
          }
        };
        
        console.log('📤 Enviando datos del paquete de firmware:', packageData);
        
        const response = await fetch(url, {
          method: method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(packageData)
        });
        
        if (response.ok) {
          showCreateFirmwarePackage.value = false;
          await loadFirmwarePackages();
          showMessage('success', 'Éxito', isEdit ? 'Paquete de firmware actualizado correctamente' : 'Paquete de firmware creado correctamente');
        } else {
          const errorData = await response.json();
          showMessage('error', 'Error', `Error ${response.status}: ${errorData.message || 'Error desconocido'}`);
        }
      } catch (err) {
        console.error('Error creating/updating firmware package:', err);
        showMessage('error', 'Error', 'Error de conexión: ' + err.message);
      }
    };

    const createUser = async () => {
      try {
        const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
        const backendUrl = isLocalhost ? 'http://localhost:3001' : `http://${window.location.hostname}:3001`;
        
        const isEdit = newUser._id;
        const method = isEdit ? 'PUT' : 'POST';
        const url = isEdit ? `${backendUrl}/api/admin/users/${newUser._id}` : `${backendUrl}/api/admin/users`;
        
        const response = await fetch(url, {
          method: method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newUser)
        });
        
        if (response.ok) {
          showCreateUser.value = false;
          Object.assign(newUser, {
            username: '',
            email: '',
            password: '',
            fullName: '',
            role: 'admin'
          });
          await loadUsers();
          showMessage('success', 'Éxito', isEdit ? 'Usuario actualizado correctamente' : 'Usuario creado correctamente');
        } else {
          const errorData = await response.json();
          showMessage('error', 'Error', `Error ${response.status}: ${errorData.message || 'Error desconocido'}`);
        }
      } catch (err) {
        console.error('Error creating/updating user:', err);
        showMessage('error', 'Error', 'Error de conexión: ' + err.message);
      }
    };

    const exportToExcel = () => {
      console.log('📊 Exportando datos a Excel...');
      
      // Importar XLSX dinámicamente
      import('xlsx').then(XLSX => {
        let data = [];
        let filename = '';
        
        switch (activeTab.value) {
          case 'devices':
            data = devices.value.map(device => ({
              'ID Dispositivo': device.deviceId,
              'Número de Serie': device.serialNumber,
              'Estado': getStatusText(device.status),
              'Créditos': device.credits,
              'Créditos Reservados': device.reservedCredits,
              'Créditos Disponibles': device.availableCredits,
              'Sitio de Fábrica': device.factorySite,
              'Email Fabricante': device.manufacturerEmail,
              'Fecha de Producción': device.productionDate ? formatDate(device.productionDate) : 'N/A',
              'Asignado En': device.assignedAt ? formatDate(device.assignedAt) : 'N/A',
              'Último Pago': device.lastPaymentRef,
              'Última Conexión': device.lastSeen ? formatDate(device.lastSeen) : 'N/A',
              'Versión Firmware': device.metadata?.firmwareVersion || 'N/A',
              'Versión Hardware': device.metadata?.hardwareVersion || 'N/A',
              'Total Operaciones': device.metadata?.totalOperations || 0,
              'Actualizado': formatDate(device.updatedAt)
            }));
            filename = 'dispositivos.xlsx';
            break;
            
          case 'payments':
            data = payments.value.map(payment => ({
              'ID Pago': payment.paymentId,
              'ID Preferencia': payment.preferenceId,
              'ID Dispositivo': payment.deviceId,
              'ID Paquete': payment.packageId,
              'Precio': `$${formatPrice(payment.price)}`,
              'Moneda': payment.currency,
              'Créditos': payment.credits,
              'Estado': getPaymentStatusText(payment.status),
              'Creado': formatDate(payment.createdAt),
              'Actualizado': formatDate(payment.updatedAt)
            }));
            filename = 'pagos.xlsx';
            break;
            
          case 'operations':
            data = operations.value.map(operation => ({
              'ID Trabajo': operation.jobId,
              'ID Dispositivo': operation.deviceId,
              'ID Paquete': operation.packageId || 'N/A',
              'Tipo': operation.type,
              'Estado': getOperationStatusText(operation.status),
              'Progreso': `${operation.progress || 0}%`,
              'Iniciado': operation.startedAt ? formatDate(operation.startedAt) : 'N/A',
              'Finalizado': operation.finishedAt ? formatDate(operation.finishedAt) : 'N/A',
              'Duración': operation.duration || 'N/A',
              'SHA Backup': operation.backupSha || 'N/A',
              'SHA Flasheado': operation.flashedSha || 'N/A',
              'Logs': operation.logs || 'N/A',
              'Error': operation.error || 'N/A',
              'VIN': operation.vin || 'N/A',
              'ID ECU': operation.ecuId || 'N/A',
              'Generación': operation.generation || 'N/A',
              'Modelo': operation.model || 'N/A',
              'IP': operation.ip || 'N/A',
              'Creado': formatDate(operation.createdAt),
              'Actualizado': formatDate(operation.updatedAt)
            }));
            filename = 'operaciones.xlsx';
            break;
            
          case 'credit-packages':
            data = creditPackages.value.map(pkg => ({
              'ID Paquete': pkg.packageId,
              'Nombre': pkg.name,
              'Descripción': pkg.description || 'N/A',
              'Precio': `$${formatPrice(pkg.price)}`,
              'Moneda': pkg.currency,
              'Créditos': pkg.credits,
              'Precio Efectivo': `$${formatPrice(pkg.effectivePrice || pkg.price)}`,
              'Ahorros': `$${formatPrice(pkg.savings || 0)}`,
              'Precio por Crédito': `$${formatPrice(pkg.pricePerCredit || (pkg.price / pkg.credits))}`,
              'Categoría': pkg.metadata?.category || 'N/A',
              'Descuento %': pkg.metadata?.discountPercentage || 0,
              'Máx. Compras': pkg.metadata?.maxPurchases || 'Ilimitado',
              'Válido Hasta': pkg.metadata?.validUntil ? formatDate(pkg.metadata.validUntil) : 'N/A',
              'Activo': pkg.isActive ? 'Sí' : 'No',
              'Características': pkg.metadata?.features?.join(', ') || 'N/A',
              'Creado': formatDate(pkg.createdAt)
            }));
            filename = 'paquetes_credito.xlsx';
            break;
            
          case 'firmware-packages':
            data = firmwarePackages.value.map(pkg => ({
              'ID Paquete': pkg.packageId,
              'Nombre': pkg.name,
              'Descripción': pkg.description || 'N/A',
              'Versión': pkg.metadata?.version || 'N/A',
              'SHA256': pkg.sha256,
              'Generaciones': pkg.metadata?.generations?.join(', ') || 'N/A',
              'Modelos': pkg.metadata?.models?.join(', ') || 'N/A',
              'Compatible': pkg.metadata?.compatible ? 'Sí' : 'No',
              'Descargas': pkg.metadata?.downloads || 0,
              'Éxitos': pkg.metadata?.successes || 0,
              'Fallos': pkg.metadata?.failures || 0,
              '% Éxito': pkg.metadata?.successRate || 0,
              'Rating': pkg.metadata?.rating || 0,
              'Puntuación': pkg.metadata?.score || 0,
              'Compatibilidad': pkg.metadata?.compatibility || 'N/A',
              'Ganancia Potencia': pkg.metadata?.powerGain || 0,
              'Ganancia Torque': pkg.metadata?.torqueGain || 0,
              'Ahorro Combustible': pkg.metadata?.fuelSavings || 0,
              'Reducción Emisiones': pkg.metadata?.emissionReduction || 0,
              'Requiere Mods': pkg.metadata?.requiresMods ? 'Sí' : 'No',
              'Características': pkg.metadata?.features?.join(', ') || 'N/A',
              'Creado': formatDate(pkg.createdAt)
            }));
            filename = 'paquetes_firmware.xlsx';
            break;
            
          case 'credit-transactions':
            data = creditTransactions.value.map(transaction => ({
              'ID Transacción': transaction._id,
              'ID Pago': transaction.paymentId,
              'Balance Antes': transaction.balanceBefore,
              'Balance Después': transaction.balanceAfter,
              'ID Operación': transaction.operationId || 'N/A',
              'ID Paquete': transaction.packageId || 'N/A',
              'Operador': transaction.operator || 'N/A',
              'IP': transaction.ip || 'N/A',
              'User Agent': transaction.userAgent || 'N/A',
              'Edad (días)': transaction.age || 0,
              'Reciente': transaction.isRecent ? 'Sí' : 'No',
              'Creado': formatDate(transaction.createdAt)
            }));
            filename = 'transacciones_credito.xlsx';
            break;
            
          case 'users':
            data = users.value.map(user => ({
              'ID': user._id.slice(-8),
              'Usuario': user.username,
              'Email': user.email,
              'Nombre Completo': user.fullName,
              'Rol': user.role === 'super_admin' ? 'Super Admin' : user.role === 'admin' ? 'Admin' : 'Operador',
              'Permisos': user.permissions?.length || 0,
              'Activo': user.isActive ? 'Sí' : 'No',
              'Último Login': user.lastLogin ? formatDate(user.lastLogin) : 'Nunca',
              'Intentos Login': user.loginAttempts || 0,
              'Bloqueado Hasta': user.lockUntil ? formatDate(user.lockUntil) : 'N/A',
              'Nombre': user.profile?.firstName || 'N/A',
              'Apellido': user.profile?.lastName || 'N/A',
              'Teléfono': user.profile?.phone || 'N/A',
              'Avatar': user.profile?.avatar ? 'Sí' : 'No',
              'Idioma': user.preferences?.language || 'es',
              'Zona Horaria': user.preferences?.timezone || 'N/A',
              'Notif. Email': user.preferences?.notifications?.email ? 'Sí' : 'No',
              'Notif. Push': user.preferences?.notifications?.push ? 'Sí' : 'No',
              'Creado': formatDate(user.createdAt)
            }));
            filename = 'usuarios.xlsx';
            break;
            
          default:
            alert('Sección no válida para exportar');
            return;
        }
        
        // Crear libro de trabajo
        const ws = XLSX.utils.json_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Datos');
        
        // Descargar archivo
        XLSX.writeFile(wb, filename);
        
        console.log(`✅ Archivo ${filename} generado exitosamente`);
        console.log(`Archivo ${filename} descargado exitosamente`);
      }).catch(error => {
        console.error('❌ Error generando Excel:', error);
        console.error('Error al generar el archivo Excel');
      });
    };

    const importFromExcel = () => {
      console.log('📥 Importando datos desde Excel...');
      
      // Crear input file oculto
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.xlsx,.xls';
      input.style.display = 'none';
      
      input.onchange = async (event) => {
        const file = event.target.files[0];
        if (!file) return;
        
        try {
          // Importar XLSX dinámicamente
          const XLSX = await import('xlsx');
          const reader = new FileReader();
          
          reader.onload = async (e) => {
            try {
              const data = new Uint8Array(e.target.result);
              const workbook = XLSX.read(data, { type: 'array' });
              const worksheet = workbook.Sheets[workbook.SheetNames[0]];
              const jsonData = XLSX.utils.sheet_to_json(worksheet);
              
              console.log('📊 Datos leídos del Excel:', jsonData);
              
              // Determinar qué tipo de datos importar según la pestaña activa
              let importResult;
              switch (activeTab.value) {
                case 'devices':
                  importResult = await importDevices(jsonData);
                  break;
                case 'credit-packages':
                  importResult = await importCreditPackages(jsonData);
                  break;
                case 'firmware-packages':
                  importResult = await importFirmwarePackages(jsonData);
                  break;
                default:
                  console.error('Importación no disponible para esta sección');
                  return;
              }
              
              // Mostrar resultado
              showImportResult(importResult);
              
            } catch (error) {
              console.error('❌ Error procesando archivo:', error);
              console.error(`Error al procesar el archivo Excel: ${error.message || 'Error desconocido'}`);
            }
          };
          
          reader.readAsArrayBuffer(file);
          
        } catch (error) {
          console.error('❌ Error importando Excel:', error);
          console.error(`Error al importar el archivo: ${error.message || 'Error desconocido'}`);
        }
      };
      
      document.body.appendChild(input);
      input.click();
      document.body.removeChild(input);
    };

    const importDevices = async (data) => {
      console.log('📱 Importando dispositivos...');
      
      try {
        const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
        const backendUrl = isLocalhost ? 'http://localhost:3001' : `http://${window.location.hostname}:3001`;
        
        const response = await fetch(`${backendUrl}/api/devices/import`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ devices: data })
        });
        
        if (!response.ok) {
          const errorData = await response.json();
          console.error('❌ Error de API:', errorData);
          
          // Si hay errores detallados, mostrarlos
          if (errorData.errors && errorData.errors.length > 0) {
            showDetailedErrors(errorData.errors, 'API');
            throw new Error(`Importación falló: ${errorData.message || 'Error en la importación'}`);
          }
          
          throw new Error(errorData.message || 'Error en la importación');
        }
        
        const result = await response.json();
        console.log('✅ Resultado importación dispositivos:', result);
        return result;
        
      } catch (error) {
        console.error('❌ Error importando dispositivos:', error);
        throw error;
      }
    };

    const importCreditPackages = async (data) => {
      console.log('💳 Importando paquetes de crédito...');
      
      try {
        const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
        const backendUrl = isLocalhost ? 'http://localhost:3001' : `http://${window.location.hostname}:3001`;
        
        const response = await fetch(`${backendUrl}/api/admin/credit-packages/import`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ packages: data })
        });
        
        if (!response.ok) {
          const errorData = await response.json();
          console.error('❌ Error de API:', errorData);
          
          // Si hay errores detallados, mostrarlos
          if (errorData.errors && errorData.errors.length > 0) {
            showDetailedErrors(errorData.errors, 'API');
            throw new Error(`Importación falló: ${errorData.message || 'Error en la importación'}`);
          }
          
          throw new Error(errorData.message || 'Error en la importación');
        }
        
        const result = await response.json();
        console.log('✅ Resultado importación paquetes de crédito:', result);
        return result;
        
      } catch (error) {
        console.error('❌ Error importando paquetes de crédito:', error);
        throw error;
      }
    };

    const importFirmwarePackages = async (data) => {
      console.log('🔧 Importando paquetes de firmware...');
      
      try {
        const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
        const backendUrl = isLocalhost ? 'http://localhost:3001' : `http://${window.location.hostname}:3001`;
        
        const response = await fetch(`${backendUrl}/api/admin/firmware-packages/import`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ packages: data })
        });
        
        if (!response.ok) {
          const errorData = await response.json();
          console.error('❌ Error de API:', errorData);
          
          // Si hay errores detallados, mostrarlos
          if (errorData.errors && errorData.errors.length > 0) {
            showDetailedErrors(errorData.errors, 'API');
            throw new Error(`Importación falló: ${errorData.message || 'Error en la importación'}`);
          }
          
          throw new Error(errorData.message || 'Error en la importación');
        }
        
        const result = await response.json();
        console.log('✅ Resultado importación paquetes de firmware:', result);
        return result;
        
      } catch (error) {
        console.error('❌ Error importando paquetes de firmware:', error);
        throw error;
      }
    };

    const showImportResult = (result) => {
      const { success, total, imported, failed, errors } = result;
      
      if (success) {
        if (imported === total) {
          console.log(`✅ Importación exitosa: ${imported}/${total} registros importados`);
        } else {
          console.log(`⚠️ Importación parcial: ${imported}/${total} registros importados, ${failed} fallaron`);
        }
        
        // Mostrar modal con resultado (exitoso o con errores)
        showDetailedErrors(errors || [], success ? 'exitoso' : 'parcial', total);
        
        // Recargar datos
        refreshData();
        
      } else {
        console.log(`❌ Importación falló: ${failed}/${total} registros fallaron`);
        console.error('📋 Errores detallados:', errors);
        showDetailedErrors(errors, 'completa', total);
      }
    };

    const showDetailedErrors = (errors, type, total = 0) => {
      console.log('🔍 showDetailedErrors called:', { errors, type, total });
      
      console.log('✅ Setting modal to show');
      showImportErrorsModal.value = true;
      importErrors.value = {
        type: type,
        errors: errors || [],
        total: total
      };
      
      console.log('📊 Modal state:', {
        showImportErrorsModal: showImportErrorsModal.value,
        importErrors: importErrors.value
      });
    };

    const getStatusText = (status) => {
      const statusMap = {
        'available': 'Disponible',
        'en_cliente': 'En Uso',
        'maintenance': 'Mantenimiento'
      };
      return statusMap[status] || 'Desconocido';
    };

    const getImportResultText = () => {
      const total = importErrors.value.total || 0;
      const errors = importErrors.value.errors.length;
      const successful = total - errors;
      
      if (total === 0) return 'Sin datos';
      if (errors === 0) return 'Perfecto';
      if (successful === 0) return 'Totalmente fallido';
      return 'Parcialmente exitoso';
    };

    const getSuccessfulImports = () => {
      const total = importErrors.value.total || 0;
      const errors = importErrors.value.errors.length;
      return Math.max(0, total - errors);
    };

    const getPaymentStatusText = (status) => {
      const statusMap = {
        'pending': 'Pendiente',
        'confirmed': 'Confirmado',
        'failed': 'Fallido',
        'cancelled': 'Cancelado'
      };
      return statusMap[status] || 'Desconocido';
    };

    const getOperationStatusText = (status) => {
      const statusMap = {
        'pending': 'Pendiente',
        'in_progress': 'En Progreso',
        'completed': 'Completada',
        'failed': 'Fallida',
        'cancelled': 'Cancelada'
      };
      return statusMap[status] || 'Desconocido';
    };

    const formatPrice = (price) => {
      return (price / 100).toFixed(2);
    };

    const formatDate = (date) => {
      const d = new Date(date);
      const day = d.getDate().toString().padStart(2, '0');
      const month = (d.getMonth() + 1).toString().padStart(2, '0');
      const year = d.getFullYear().toString().slice(-2);
      const hours = d.getHours().toString().padStart(2, '0');
      const minutes = d.getMinutes().toString().padStart(2, '0');
      return `${day}/${month}/${year} ${hours}:${minutes}`;
    };

    const formatFileSize = (bytes) => {
      if (!bytes) return 'N/A';
      const sizes = ['Bytes', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(1024));
      return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
    };

    const safeValue = (value, defaultValue = 'N/A') => {
      if (value === null || value === undefined || value === '') {
        return defaultValue;
      }
      return value;
    };

    // Lifecycle
    onMounted(async () => {
      console.log('🚀 Iniciando carga de datos del admin...');
      // Load current user first
      await loadCurrentUser();
      // Load data
      await loadDashboardData();
      await loadDevices();
      await loadCreditPackages();
      await loadFirmwarePackages();
      await loadUsers();
      console.log('✅ Datos iniciales cargados');
    });

    return {
      activeTab,
      isLoading,
      error,
      dashboardData,
      showStats,
      currentUser,
      devices,
      payments,
      operations,
      creditPackages,
      firmwarePackages,
      creditTransactions,
      users,
      showCreateDevice,
      showCreateCreditPackage,
      showCreateFirmwarePackage,
      showCreateUser,
      showImportErrorsModal,
      importErrors,
      isEditingDevice,
      showMessageModal,
      messageModal,
      tabs,
      searchDevices,
      allDevices,
      searchDevicesData,
      searchPayments,
      allPayments,
      searchPaymentsData,
      searchOperations,
      allOperations,
      searchOperationsData,
      searchCreditPackages,
      allCreditPackages,
      searchCreditPackagesData,
      searchFirmwarePackages,
      allFirmwarePackages,
      searchFirmwarePackagesData,
      searchCreditTransactions,
      allCreditTransactions,
      searchCreditTransactionsData,
      searchUsers,
      allUsers,
      searchUsersData,
      newDevice,
      newCreditPackage,
      newFirmwarePackage,
      newUser,
      createDevice,
      createCreditPackage,
      createFirmwarePackage,
      createUser,
      showMessage,
      loadCurrentUser,
      loadDashboardData,
      loadDevices,
      loadPayments,
      loadOperations,
      loadCreditPackages,
      loadFirmwarePackages,
      loadCreditTransactions,
      loadUsers,
      refreshData,
      toggleStats,
      logout,
      openCreateDeviceModal,
      openCreateCreditPackageModal,
      openCreateFirmwarePackageModal,
      editDevice,
      deleteDevice,
      editCreditPackage,
      deleteCreditPackage,
      editFirmwarePackage,
      deleteFirmwarePackage,
      editUser,
      deleteUser,
      exportToExcel,
      importFromExcel,
      viewPayment,
      viewOperation,
      cancelOperation,
      getStatusText,
      getPaymentStatusText,
      getOperationStatusText,
      formatPrice,
      formatDate,
      formatFileSize,
      safeValue,
      getImportResultText,
      getSuccessfulImports
    };
  }
};
</script>

<style scoped>
.admin {
  min-height: 100vh;
  background: #f8fafc;
}

.admin-header {
  background: white;
  border-bottom: 1px solid #e5e7eb;
  padding: 1.5rem 2rem;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1200px;
  margin: 0 auto;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 2rem;
}

.header-content h1 {
  margin: 0;
  font-size: 2rem;
  color: #1f2937;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  background: #f8fafc;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

.user-avatar {
  width: 40px;
  height: 40px;
  background: #e2e8f0;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-icon {
  font-size: 1.2rem;
  color: #6b7280;
}

.user-details {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.user-name {
  font-weight: 600;
  font-size: 0.9rem;
  color: #1f2937;
}

.user-role {
  font-size: 0.8rem;
}

.user-role .role-badge {
  padding: 0.2rem 0.5rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.user-role .role-badge.super_admin {
  background: #fbbf24;
  color: #92400e;
}

.user-role .role-badge.admin {
  background: #10b981;
  color: #064e3b;
}

.user-role .role-badge.operator {
  background: #3b82f6;
  color: #1e3a8a;
}

.header-actions {
  display: flex;
  gap: 1rem;
}

.btn {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  text-decoration: none;
  font-size: 0.8rem;
}

.btn-primary {
  background: #3b82f6;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #2563eb;
}

.btn-secondary {
  background: #6b7280;
  color: white;
}

.btn-secondary:hover:not(:disabled) {
  background: #4b5563;
}

.btn-danger {
  background: #ef4444;
  color: white;
}

.btn-danger:hover:not(:disabled) {
  background: #dc2626;
}

.btn-small,
.btn-sm {
  padding: 0.15rem 0.3rem;
  font-size: 0.5rem;
  min-width: auto;
  line-height: 1;
  background: transparent;
  border: none;
  box-shadow: none;
}

.btn-sm .action-icon {
  width: 16px;
  height: 16px;
  display: inline-block;
  transition: all 0.2s ease;
  color: #6b7280;
}

.btn-sm:hover .action-icon {
  transform: scale(1.1);
  color: #374151;
}

.btn-small .action-icon {
  width: 16px;
  height: 16px;
  display: inline-block;
  transition: all 0.2s ease;
  color: #6b7280;
}

.btn-small:hover .action-icon {
  transform: scale(1.1);
  color: #374151;
}

/* Colores específicos para cada tipo de acción */
.btn-sm.btn-secondary .action-icon,
.btn-small.btn-secondary .action-icon {
  color: #3b82f6;
}

.btn-sm.btn-secondary:hover .action-icon,
.btn-small.btn-secondary:hover .action-icon {
  color: #2563eb;
}

.btn-sm.btn-danger .action-icon,
.btn-small.btn-danger .action-icon {
  color: #ef4444;
}

.btn-sm.btn-danger:hover .action-icon,
.btn-small.btn-danger:hover .action-icon {
  color: #dc2626;
}

.btn-sm.btn-primary .action-icon,
.btn-small.btn-primary .action-icon {
  color: #10b981;
}

.btn-sm.btn-primary:hover .action-icon,
.btn-small.btn-primary:hover .action-icon {
  color: #059669;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top: 2px solid white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.spinner.large {
  width: 40px;
  height: 40px;
  border-width: 4px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.dashboard-stats {
  padding: 1rem;
  max-width: 1200px;
  margin: 0 auto;
}

.stats-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  cursor: pointer;
  margin-bottom: 1rem;
  transition: background-color 0.2s;
}

.stats-header:hover {
  background: #f1f5f9;
}

.stats-header h3 {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
  color: #374151;
}

.toggle-icon {
  font-size: 0.8rem;
  color: #6b7280;
  transition: transform 0.2s;
}

.toggle-icon.expanded {
  transform: rotate(180deg);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.stat-card {
  background: white;
  border-radius: 8px;
  padding: 1rem;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.stat-icon {
  font-size: 1.5rem;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f3f4f6;
  border-radius: 8px;
}

.stat-content h3 {
  margin: 0 0 0.25rem 0;
  font-size: 1.5rem;
  font-weight: 700;
  color: #1f2937;
}

.stat-content p {
  margin: 0 0 0.25rem 0;
  color: #6b7280;
  font-weight: 500;
  font-size: 0.9rem;
}

.stat-details {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

.stat-details span {
  font-size: 0.75rem;
  color: #6b7280;
}

.admin-navigation {
  background: white;
  border-bottom: 1px solid #e5e7eb;
  padding: 0 2rem;
}

.nav-tabs {
  display: flex;
  max-width: 1200px;
  margin: 0 auto;
}

.nav-tab {
  padding: 1rem 1.5rem;
  border: none;
  background: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  color: #6b7280;
  font-weight: 700;
  font-size: 1.1rem;
  border-bottom: 2px solid transparent;
  transition: all 0.2s;
}

.nav-tab:hover {
  color: #3b82f6;
}

.nav-tab.active {
  color: #3b82f6;
  border-bottom-color: #3b82f6;
}

.admin-content {
  padding: 1rem;
  max-width: 1200px;
  margin: 0 auto;
}

.content-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  padding: 0.5rem 0;
}

.header-actions {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.content-header h2 {
  margin: 0;
  font-size: 1.2rem;
  color: #1f2937;
  font-weight: 600;
}

.devices-table,
.payments-table,
.operations-table,
.packages-table,
.transactions-table,
.users-table {
  background: white;
  border-radius: 8px;
  overflow-x: auto;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  max-height: 70vh;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th,
td {
  padding: 0.3rem 0.5rem;
  text-align: left;
  border-bottom: 1px solid #e5e7eb;
  font-size: 0.7rem;
}

th {
  background: #f9fafb;
  font-weight: 600;
  color: #374151;
  font-size: 0.65rem;
  padding: 0.25rem 0.5rem;
  position: sticky;
  top: 0;
  z-index: 10;
  border-bottom: 2px solid #e5e7eb;
}

.status-badge {
  padding: 0.15rem 0.4rem;
  border-radius: 10px;
  font-size: 0.6rem;
  font-weight: 500;
  text-transform: uppercase;
}

.status-badge.available {
  background: #d1fae5;
  color: #065f46;
}

.status-badge.en_cliente {
  background: #fef3c7;
  color: #92400e;
}

.status-badge.maintenance {
  background: #fee2e2;
  color: #dc2626;
}

.status-badge.pending {
  background: #fef3c7;
  color: #92400e;
}

.status-badge.confirmed {
  background: #d1fae5;
  color: #065f46;
}

.status-badge.failed {
  background: #fee2e2;
  color: #dc2626;
}

.status-badge.cancelled {
  background: #f3f4f6;
  color: #374151;
}

.status-badge.in_progress {
  background: #dbeafe;
  color: #1e40af;
}

.status-badge.completed {
  background: #d1fae5;
  color: #065f46;
}

.status-badge.active {
  background: #d1fae5;
  color: #065f46;
}

.status-badge.inactive {
  background: #f3f4f6;
  color: #374151;
}

.type-badge {
  padding: 0.15rem 0.5rem;
  border-radius: 15px;
  font-size: 0.6rem;
  font-weight: 500;
  text-transform: uppercase;
}

.type-badge.purchase {
  background: #dbeafe;
  color: #1e40af;
}

.type-badge.usage {
  background: #fef3c7;
  color: #92400e;
}

.role-badge {
  padding: 0.15rem 0.5rem;
  border-radius: 15px;
  font-size: 0.6rem;
  font-weight: 500;
  text-transform: uppercase;
}

.role-badge.admin {
  background: #fef3c7;
  color: #92400e;
}

.role-badge.user {
  background: #dbeafe;
  color: #1e40af;
}

.positive {
  color: #065f46;
  font-weight: 600;
}

.negative {
  color: #dc2626;
  font-weight: 600;
}

.progress-bar {
  width: 100px;
  height: 8px;
  background: #e5e7eb;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 0.25rem;
}

.progress {
  height: 100%;
  background: #3b82f6;
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 0.8rem;
  color: #6b7280;
}

.analytics-content {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.analytics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
}

.analytics-card {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 1.5rem;
}

.analytics-card h3 {
  margin: 0 0 1rem 0;
  color: #1f2937;
}

.chart-placeholder {
  height: 200px;
  background: #f9fafb;
  border: 2px dashed #d1d5db;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6b7280;
  font-size: 1.1rem;
}

.loading-state,
.error-state {
  text-align: center;
  padding: 4rem 2rem;
}

.error-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.loading-state p,
.error-state p {
  color: #6b7280;
  margin: 1rem 0;
}

/* Responsive design */
@media (max-width: 768px) {
  .admin-header,
  .admin-navigation,
  .admin-content {
    padding: 1rem;
  }
  
  .header-content {
    flex-direction: column;
    gap: 1rem;
    text-align: center;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .nav-tabs {
    flex-wrap: wrap;
  }
  
  .content-header {
    flex-direction: column;
    gap: 1rem;
    align-items: flex-start;
  }
  
  table {
    font-size: 0.9rem;
  }
  
  th,
  td {
    padding: 0.75rem 0.5rem;
  }
}

/* Modal de Errores de Importación - Diseño Moderno */
.import-errors-modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
  padding: 1rem;
}

.import-errors-content {
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
  width: 100%;
  max-width: 800px;
  max-height: 85vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.import-errors-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 1.25rem 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.success-header {
  background: linear-gradient(135deg, #059669 0%, #047857 100%) !important;
}

.import-errors-title {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 1.1rem;
  font-weight: 600;
}

.import-errors-icon {
  width: 20px;
  height: 20px;
  stroke: currentColor;
}

.import-errors-close {
  background: rgba(255, 255, 255, 0.2);
  border: none;
  color: white;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s;
}

.import-errors-close:hover {
  background: rgba(255, 255, 255, 0.3);
}

.import-errors-close svg {
  width: 16px;
  height: 16px;
}

.import-errors-body {
  padding: 1.5rem;
  overflow-y: auto;
  flex: 1;
}

.import-errors-summary {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 1.5rem;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.summary-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.summary-label {
  font-size: 0.7rem;
  color: #64748b;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.summary-value {
  font-size: 0.85rem;
  color: #1e293b;
  font-weight: 600;
}

.error-count {
  color: #dc2626;
}

.error-message {
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 6px;
  padding: 0.75rem;
  margin-top: 0.5rem;
}

.error-message .summary-label {
  color: #dc2626;
  font-weight: 600;
}

.error-message .summary-value {
  color: #991b1b;
  font-weight: 500;
}

.success-count {
  color: #059669;
}

.import-errors-list {
  max-height: 400px;
  overflow-y: auto;
}

.import-error-item {
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  margin-bottom: 0.5rem;
  background: #ffffff;
  transition: all 0.2s;
}

.import-error-item:hover {
  border-color: #cbd5e1;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.import-error-row {
  padding: 0.75rem;
}

.import-error-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.import-error-meta {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.import-error-fila {
  background: #3b82f6;
  color: white;
  padding: 0.2rem 0.4rem;
  border-radius: 3px;
  font-size: 0.65rem;
  font-weight: 500;
}

.import-error-id {
  background: #6b7280;
  color: white;
  padding: 0.2rem 0.4rem;
  border-radius: 3px;
  font-size: 0.65rem;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
}

.import-error-message {
  color: #dc2626;
  font-size: 0.75rem;
  line-height: 1.3;
  font-weight: 500;
}

.import-errors-footer {
  background: #f8fafc;
  padding: 1rem 1.5rem;
  border-top: 1px solid #e2e8f0;
  display: flex;
  justify-content: flex-end;
}

.import-errors-btn {
  background: #3b82f6;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 6px;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
}

.import-errors-btn:hover {
  background: #2563eb;
}

/* Responsive */
@media (max-width: 768px) {
  .import-errors-modal {
    padding: 0.5rem;
  }
  
  .import-errors-content {
    max-height: 90vh;
  }
  
  .import-errors-header,
  .import-errors-body,
  .import-errors-footer {
    padding: 1rem;
  }
  
  .import-errors-summary {
    grid-template-columns: 1fr;
    gap: 0.75rem;
  }
  
  .import-error-meta {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
}

/* Section search styles */
.section-title-with-search {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.search-input {
  padding: 0.5rem 1rem;
  border: 1px solid #ddd;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  width: 200px;
  background: white;
}

.search-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

/* Modal styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  padding: 1rem;
}

.modal-content {
  background: white;
  border-radius: 12px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
  width: 100%;
  max-width: 500px;
  max-height: 90vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.modal-header {
  background: #3b82f6;
  color: white;
  padding: 1rem 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-header h3 {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 600;
}

.modal-close {
  background: rgba(255, 255, 255, 0.2);
  border: none;
  color: white;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 6px;
  font-size: 1.2rem;
  line-height: 1;
}

.modal-close:hover {
  background: rgba(255, 255, 255, 0.3);
}

.modal-body {
  padding: 1.5rem;
  overflow-y: auto;
  flex: 1;
}

.form-group {
  margin-bottom: 1rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #374151;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 0.5rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 0.9rem;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.form-group textarea {
  resize: vertical;
  min-height: 80px;
}

.form-help {
  display: block;
  margin-top: 0.25rem;
  font-size: 0.75rem;
  color: #6b7280;
}

.form-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 1.5rem;
  padding-top: 1rem;
  border-top: 1px solid #e5e7eb;
}
</style>
