# ECUBridge - Especificación Técnica Completa

## 1. Resumen Ejecutivo

ECUBridge es una solución comercial completa compuesta por un dispositivo hardware y una aplicación PWA (Vue 3) + backend Node.js (Express) con MongoDB. Permite descubrir dispositivos por Wi-Fi, verificar y leer computadoras de vehículos (ECU), ofrecer y aplicar paquetes firmware de pago mediante créditos comprados con MercadoPago, y registrar historial y auditoría con garantía de rollback.

## 2. Arquitectura del Sistema

### 2.1 Componentes Principales

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   ECUBridge     │    │   PWA (Vue 3)   │    │  Backend API    │
│   Hardware      │◄──►│   Frontend      │◄──►│  (Node.js)      │
│                 │    │                 │    │                 │
│ - deviceId      │    │ - Discovery     │    │ - Express       │
│ - provisionToken│    │ - Guided Flow   │    │ - MongoDB       │
│ - Wi-Fi AP      │    │ - Real-time UI  │    │ - WebSocket     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │
                                ▼
                       ┌─────────────────┐
                       │   MercadoPago   │
                       │   Payment API   │
                       └─────────────────┘
```

### 2.2 Flujo de Datos

1. **Descubrimiento**: PWA detecta ECUBridge por Wi-Fi
2. **Autenticación**: Handshake con deviceId y provisionToken
3. **Consulta**: PWA obtiene metadatos y créditos del dispositivo
4. **Operación**: Guía paso a paso para flasheo de ECU
5. **Pago**: Integración con MercadoPago para compra de créditos
6. **Auditoría**: Registro completo de operaciones y transacciones

## 3. Modelo de Datos

### 3.1 Device (Dispositivo)

```json
{
  "deviceId": "ECUBRIDGE-0001",
  "serialNumber": "SN0001",
  "productionDate": "2025-10-01T10:00:00Z",
  "factorySite": "Factory A",
  "manufacturerEmail": "fab@you.com",
  "status": "available|en_cliente|maintenance",
  "credits": 10,
  "reservedCredits": 0,
  "provisionToken": "LONG_SECRET_TOKEN",
  "assignedAt": null,
  "createdAt": "2025-10-01T10:00:00Z",
  "updatedAt": "2025-10-01T10:00:00Z"
}
```

### 3.2 FirmwarePackage (Paquete de Firmware)

```json
{
  "packageId": "remap_sport_v1",
  "name": "Remap Sport v1.0",
  "description": "Optimización de motor para rendimiento deportivo",
  "filePath": "/firmware/remap_sport_v1.bin",
  "sha256": "abc123...",
  "costCredits": 5,
  "supportedGenerations": ["gen2", "gen3"],
  "supportedModels": ["BMW_E90", "BMW_F30"],
  "active": true,
  "createdAt": "2025-10-01T10:00:00Z",
  "createdBy": "admin@company.com"
}
```

### 3.3 CreditPackage (Paquete de Créditos)

```json
{
  "packageId": "pkg_basic_10",
  "name": "Pack 10 créditos",
  "price": 4990,
  "currency": "ARS",
  "credits": 10,
  "active": true,
  "createdAt": "2025-10-01T10:00:00Z"
}
```

### 3.4 Payment (Pago)

```json
{
  "paymentId": "pay_abc123",
  "preferenceId": "pref_abc",
  "deviceId": "ECUBRIDGE-0001",
  "packageId": "pkg_basic_10",
  "price": 4990,
  "currency": "ARS",
  "credits": 10,
  "status": "pending|confirmed|failed|cancelled",
  "mpPaymentId": "123456789",
  "idempotencyKey": "idem_abc123",
  "createdAt": "2025-10-08T12:00:00Z",
  "confirmedAt": null
}
```

### 3.5 CreditTransaction (Transacción de Créditos)

```json
{
  "transactionId": "tx_abc123",
  "deviceId": "ECUBRIDGE-0001",
  "paymentId": "pay_abc123",
  "type": "purchase|charge|refund",
  "creditsDelta": 10,
  "balanceBefore": 0,
  "balanceAfter": 10,
  "reason": "Compra Pack 10",
  "createdAt": "2025-10-08T12:00:00Z"
}
```

### 3.6 Operation (Operación)

```json
{
  "jobId": "job-0001",
  "deviceId": "ECUBRIDGE-0001",
  "packageId": "remap_sport_v1",
  "type": "flash|backup|verify",
  "operatorName": "Taller A",
  "startedAt": "2025-10-08T13:00:00Z",
  "finishedAt": null,
  "status": "pending|in_progress|success|failed|cancelled",
  "backupSha": "backup_sha256",
  "flashedSha": "flashed_sha256",
  "logsPath": "/logs/job-0001.log",
  "errorMessage": null,
  "createdAt": "2025-10-08T13:00:00Z"
}
```

## 4. API Endpoints

### 4.1 Device Management

#### GET /api/devices/:deviceId
Obtiene información del dispositivo por deviceId.

**Response:**
```json
{
  "deviceId": "ECUBRIDGE-0001",
  "serialNumber": "SN0001",
  "status": "available",
  "credits": 10,
  "reservedCredits": 0,
  "productionDate": "2025-10-01T10:00:00Z"
}
```

### 4.2 Catalog Management

#### GET /api/catalog
Obtiene catálogo de paquetes filtrado por generación y modelo.

**Query Parameters:**
- `generation`: gen2|gen3
- `model`: BMW_E90|BMW_F30
- `active`: true|false

**Response:**
```json
{
  "packages": [
    {
      "packageId": "remap_sport_v1",
      "name": "Remap Sport v1.0",
      "description": "Optimización de motor",
      "costCredits": 5,
      "supportedGenerations": ["gen2", "gen3"]
    }
  ]
}
```

#### GET /api/credit-packages
Obtiene paquetes de créditos disponibles.

**Response:**
```json
{
  "packages": [
    {
      "packageId": "pkg_basic_10",
      "name": "Pack 10 créditos",
      "price": 4990,
      "currency": "ARS",
      "credits": 10
    }
  ]
}
```

### 4.3 Payment Management

#### POST /api/payments/create
Crea un nuevo pago y genera preferencia de MercadoPago.

**Request:**
```json
{
  "deviceId": "ECUBRIDGE-0001",
  "packageId": "pkg_basic_10"
}
```

**Response:**
```json
{
  "paymentId": "pay_abc123",
  "checkoutUrl": "https://www.mercadopago.com.ar/checkout/v1/redirect?pref_id=pref_abc",
  "preferenceId": "pref_abc"
}
```

#### POST /api/payments/webhook
Webhook de MercadoPago para confirmar pagos.

**Request (MercadoPago):**
```json
{
  "id": 123456789,
  "live_mode": true,
  "type": "payment",
  "date_created": "2025-10-08T12:00:00Z",
  "data": {
    "id": "123456789"
  }
}
```

### 4.4 Operations Management

#### POST /api/operations/start
Inicia una nueva operación y reserva créditos.

**Request:**
```json
{
  "deviceId": "ECUBRIDGE-0001",
  "packageId": "remap_sport_v1",
  "type": "flash",
  "operatorName": "Taller A"
}
```

**Response:**
```json
{
  "jobId": "job-0001",
  "status": "pending",
  "reservedCredits": 5
}
```

#### GET /api/operations/:jobId/status
Obtiene el estado de una operación.

**Response:**
```json
{
  "jobId": "job-0001",
  "status": "in_progress",
  "progress": 45,
  "message": "Aplicando firmware..."
}
```

#### POST /api/operations/:jobId/result
Reporta el resultado de una operación.

**Request:**
```json
{
  "result": "success|failed",
  "logs": "Operación completada exitosamente",
  "backupSha": "backup_sha256",
  "flashedSha": "flashed_sha256"
}
```

### 4.5 Admin Management

#### POST /admin/login
Autenticación de administrador.

**Request:**
```json
{
  "email": "admin@company.com",
  "password": "secure_password"
}
```

**Response:**
```json
{
  "token": "jwt_token_here",
  "expiresIn": 3600
}
```

#### POST /api/catalog
Sube un nuevo paquete de firmware (Admin).

**Request (multipart/form-data):**
- `name`: Nombre del paquete
- `description`: Descripción
- `costCredits`: Costo en créditos
- `supportedGenerations`: Generaciones soportadas
- `supportedModels`: Modelos soportados
- `firmwareFile`: Archivo binario

#### GET /api/admin/devices
Lista todos los dispositivos (Admin).

**Response:**
```json
{
  "devices": [
    {
      "deviceId": "ECUBRIDGE-0001",
      "status": "en_cliente",
      "credits": 5,
      "assignedAt": "2025-10-08T12:00:00Z"
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 10
}
```

#### POST /api/admin/devices/:id/credits/adjust
Ajusta créditos de un dispositivo (Admin).

**Request:**
```json
{
  "creditsDelta": 10,
  "reason": "Ajuste manual por soporte"
}
```

## 5. Flujo de Operación

### 5.1 Descubrimiento y Conexión

1. **Detección Wi-Fi**: PWA escanea SSIDs disponibles
2. **Conexión Manual**: Usuario se conecta al SSID del ECUBridge
3. **Handshake**: PWA obtiene deviceId del dispositivo
4. **Autenticación**: Verificación con provisionToken
5. **Consulta**: PWA obtiene metadatos y créditos del servidor

### 5.2 Flujo Guiado

1. **Preparación**: Verificar batería/simulador encendido
2. **Detección ECU**: Identificar generación (gen2/gen3)
3. **Lectura ECU**: Obtener VIN, ID, versión HW/SW
4. **Catálogo**: Mostrar paquetes compatibles filtrados
5. **Selección**: Usuario elige paquete y confirma costo
6. **Reserva**: Sistema reserva créditos necesarios
7. **Operación**: Ejecutar backup → flash → verificación
8. **Resultado**: Confirmar éxito o aplicar rollback

### 5.3 Gestión de Créditos

1. **Reserva**: Al iniciar operación, se reservan créditos
2. **Confirmación**: Si operación exitosa, se descuentan créditos
3. **Liberación**: Si operación falla, se liberan créditos reservados
4. **Transacciones**: Registro auditado de todos los movimientos

## 6. Seguridad

### 6.1 Autenticación y Autorización

- **JWT Tokens**: Para autenticación de administradores
- **Device Tokens**: ProvisionToken embebido en hardware
- **Session Management**: Tokens de corta duración para PWA
- **Role-based Access**: Control de acceso basado en roles

### 6.2 Integridad de Datos

- **Firmware Signing**: Paquetes firmados con PKI
- **SHA256 Verification**: Verificación de integridad
- **Idempotency**: Operaciones idempotentes para webhooks
- **Atomic Transactions**: Transacciones atómicas para operaciones críticas

### 6.3 Auditoría

- **Complete Logging**: Registro de todas las operaciones
- **Audit Trail**: Rastro completo de cambios
- **Compliance**: Cumplimiento con regulaciones de seguridad
- **Data Privacy**: No almacenamiento de datos personales

## 7. Consideraciones Técnicas

### 7.1 Concurrencia

- **Optimistic Locking**: Para reserva de créditos
- **Transaction Isolation**: Aislamiento de transacciones
- **Race Condition Prevention**: Prevención de condiciones de carrera
- **Idempotency Keys**: Claves de idempotencia para webhooks

### 7.2 Recuperación de Errores

- **Automatic Rollback**: Rollback automático en caso de fallo
- **Backup Verification**: Verificación de backups antes de flash
- **Power Loss Recovery**: Recuperación ante pérdida de energía
- **Network Resilience**: Resiliencia ante fallos de red

### 7.3 Performance

- **Caching**: Cache de catálogos y metadatos
- **CDN**: Distribución de contenido estático
- **Database Optimization**: Optimización de consultas
- **Real-time Updates**: Actualizaciones en tiempo real via WebSocket

## 8. Deployment y DevOps

### 8.1 Infraestructura

- **Docker Containers**: Contenedores para todos los servicios
- **MongoDB Cluster**: Cluster de base de datos
- **Load Balancer**: Balanceador de carga
- **CDN**: Red de distribución de contenido

### 8.2 CI/CD Pipeline

- **Automated Testing**: Tests automáticos en pipeline
- **Code Quality**: Verificación de calidad de código
- **Security Scanning**: Escaneo de vulnerabilidades
- **Automated Deployment**: Despliegue automático

### 8.3 Monitoring

- **Application Metrics**: Métricas de aplicación
- **Database Monitoring**: Monitoreo de base de datos
- **Error Tracking**: Seguimiento de errores
- **Performance Monitoring**: Monitoreo de rendimiento

## 9. Testing Strategy

### 9.1 Unit Tests

- **Business Logic**: Lógica de negocio
- **API Endpoints**: Endpoints de API
- **Database Operations**: Operaciones de base de datos
- **Payment Processing**: Procesamiento de pagos

### 9.2 Integration Tests

- **Webhook Idempotency**: Idempotencia de webhooks
- **Credit Accounting**: Contabilidad de créditos
- **Transaction Atomicity**: Atomicidad de transacciones
- **Error Handling**: Manejo de errores

### 9.3 E2E Tests

- **Complete User Flow**: Flujo completo de usuario
- **Payment Integration**: Integración de pagos
- **Firmware Operations**: Operaciones de firmware
- **Error Scenarios**: Escenarios de error

### 9.4 Hardware Tests

- **Power Loss Simulation**: Simulación de pérdida de energía
- **Network Interruption**: Interrupción de red
- **Concurrent Operations**: Operaciones concurrentes
- **Recovery Procedures**: Procedimientos de recuperación

## 10. Roadmap de Desarrollo

### Sprint 0 - Especificación y Setup
- [ ] Documentación técnica completa
- [ ] OpenAPI specification
- [ ] Setup de proyecto y estructura
- [ ] Database seeds y ejemplos

### Sprint 1 - Discovery y Handshake
- [ ] Implementación de discovery Wi-Fi
- [ ] Handshake device ↔ PWA
- [ ] Autenticación con provisionToken
- [ ] Consulta de metadatos del dispositivo

### Sprint 2 - Operaciones de Firmware
- [ ] Flujo de backup de ECU
- [ ] Aplicación de firmware
- [ ] Verificación de integridad
- [ ] Sistema de rollback automático

### Sprint 3 - Integración de Pagos
- [ ] Integración con MercadoPago
- [ ] Webhook de confirmación
- [ ] Gestión de créditos
- [ ] Sistema de transacciones

### Sprint 4 - Admin Portal y Auditoría
- [ ] Portal de administración
- [ ] Gestión de paquetes
- [ ] Reportes y auditoría
- [ ] Sistema de conciliación

### Sprint 5 - Testing y Deployment
- [ ] Suite completa de tests
- [ ] Pipeline de CI/CD
- [ ] Documentación de deployment
- [ ] Guías operativas

## 11. Consideraciones de Negocio

### 11.1 Modelo de Negocio

- **Hardware Sales**: Venta de dispositivos ECUBridge
- **Credit Packages**: Paquetes de créditos prepagados
- **Firmware Packages**: Paquetes de firmware premium
- **Support Services**: Servicios de soporte técnico

### 11.2 Métricas de Negocio

- **Device Utilization**: Utilización de dispositivos
- **Credit Consumption**: Consumo de créditos
- **Success Rate**: Tasa de éxito de operaciones
- **Customer Satisfaction**: Satisfacción del cliente

### 11.3 Compliance y Legal

- **Data Protection**: Protección de datos personales
- **Payment Compliance**: Cumplimiento de pagos
- **Firmware Licensing**: Licenciamiento de firmware
- **Warranty Terms**: Términos de garantía

---

*Documento generado automáticamente - ECUBridge Technical Specification v1.0*
