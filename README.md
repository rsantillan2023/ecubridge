# ECUBridge - Sistema Comercial Completo

## 🚀 Descripción del Proyecto

ECUBridge es una solución comercial completa compuesta por un dispositivo hardware y una aplicación PWA (Vue 3) + backend Node.js (Express) con MongoDB. Permite descubrir dispositivos por Wi-Fi, verificar y leer computadoras de vehículos (ECU), ofrecer y aplicar paquetes firmware de pago mediante créditos comprados con MercadoPago, y registrar historial y auditoría con garantía de rollback.

## 📁 Estructura del Proyecto

```
ecubridge/
├── backend/                 # Backend Node.js + Express
│   ├── src/
│   │   ├── models/          # Modelos de MongoDB
│   │   ├── routes/          # Rutas de la API
│   │   ├── middleware/      # Middleware personalizado
│   │   └── app.js           # Aplicación principal
│   ├── package.json
│   └── Dockerfile
├── frontend/                # PWA Vue 3
│   ├── src/
│   │   ├── components/     # Componentes Vue
│   │   ├── stores/         # Stores de Pinia
│   │   ├── views/          # Vistas de la aplicación
│   │   └── main.js         # Punto de entrada
│   ├── package.json
│   └── Dockerfile
├── database/                # Datos de ejemplo
│   └── seeds/              # Archivos JSON de seed
├── docs/                   # Documentación
│   ├── technical-specification.md
│   ├── operational-checklist.md
│   └── architecture-diagram.txt
├── api/                    # Especificación OpenAPI
│   └── openapi.yaml
├── tests/                  # Suite de tests
│   ├── webhook.test.js
│   └── credit-accounting.test.js
├── mockups/                # Mockups de UI
│   └── pwa-screens.md
├── scripts/                # Scripts de utilidad
│   └── seed.js
├── samples/                # Ejemplos de código
│   └── webhook.js
├── docker-compose.yml      # Configuración Docker
└── README.md
```

## 🛠️ Tecnologías Utilizadas

### Backend
- **Node.js 18+** - Runtime de JavaScript
- **Express.js** - Framework web
- **MongoDB** - Base de datos NoSQL
- **Mongoose** - ODM para MongoDB
- **Socket.io** - Comunicación en tiempo real
- **JWT** - Autenticación
- **MercadoPago SDK** - Integración de pagos
- **Redis** - Cache y sesiones

### Frontend
- **Vue 3** - Framework JavaScript
- **Pinia** - Gestión de estado
- **Vue Router** - Enrutamiento
- **Axios** - Cliente HTTP
- **Socket.io Client** - Comunicación en tiempo real
- **PWA** - Aplicación web progresiva

### DevOps
- **Docker** - Contenedores
- **Docker Compose** - Orquestación
- **Nginx** - Load balancer
- **Prometheus** - Monitoreo
- **Grafana** - Dashboards

## 🚀 Instalación y Configuración

### Prerrequisitos
- Node.js 18+
- MongoDB 7.0+
- Redis 7.0+
- Docker y Docker Compose

### Instalación Local

1. **Clonar el repositorio**
```bash
git clone https://github.com/ecubridge/ecubridge.git
cd ecubridge
```

2. **Instalar dependencias del backend**
```bash
cd backend
npm install
```

3. **Instalar dependencias del frontend**
```bash
cd ../frontend
npm install
```

4. **Configurar variables de entorno**
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

5. **Iniciar servicios**
```bash
# MongoDB
mongod --dbpath ./data

# Redis
redis-server

# Backend
cd backend
npm run dev

# Frontend
cd frontend
npm run serve
```

### Instalación con Docker

1. **Clonar el repositorio**
```bash
git clone https://github.com/ecubridge/ecubridge.git
cd ecubridge
```

2. **Configurar variables de entorno**
```bash
cp .env.example .env
```

3. **Iniciar servicios**
```bash
docker-compose up -d
```

4. **Poblar la base de datos**
```bash
docker-compose exec backend npm run seed
```

## 📊 Base de Datos

### Modelos Principales

#### Device (Dispositivo)
```json
{
  "deviceId": "ECUBRIDGE-0001",
  "serialNumber": "SN0001",
  "status": "available|en_cliente|maintenance",
  "credits": 10,
  "reservedCredits": 0,
  "provisionToken": "LONG_SECRET_TOKEN"
}
```

#### FirmwarePackage (Paquete de Firmware)
```json
{
  "packageId": "remap_sport_v1",
  "name": "Remap Sport v1.0",
  "costCredits": 5,
  "supportedGenerations": ["gen2", "gen3"],
  "supportedModels": ["BMW_E90", "BMW_F30"]
}
```

#### Payment (Pago)
```json
{
  "paymentId": "pay_abc123",
  "deviceId": "ECUBRIDGE-0001",
  "status": "pending|confirmed|failed",
  "mpPaymentId": "123456789",
  "idempotencyKey": "idem_abc123"
}
```

### Seed de Datos

```bash
# Poblar base de datos con datos de ejemplo
npm run seed

# O usando Docker
docker-compose exec backend npm run seed
```

## 🔌 API Endpoints

### Device Management
- `GET /api/devices/:deviceId` - Obtener información del dispositivo
- `POST /api/devices/:deviceId/connect` - Conectar al dispositivo

### Catalog Management
- `GET /api/catalog` - Obtener catálogo de paquetes
- `GET /api/credit-packages` - Obtener paquetes de créditos

### Payment Management
- `POST /api/payments/create` - Crear pago
- `POST /api/payments/webhook` - Webhook de MercadoPago
- `GET /api/payments/status/:paymentId` - Estado del pago

### Operations Management
- `POST /api/operations/start` - Iniciar operación
- `GET /api/operations/:jobId/status` - Estado de la operación
- `POST /api/operations/:jobId/result` - Reportar resultado

### Admin Management
- `POST /admin/login` - Login de administrador
- `GET /api/admin/devices` - Listar dispositivos
- `POST /api/admin/devices/:id/credits/adjust` - Ajustar créditos

## 🧪 Testing

### Ejecutar Tests
```bash
# Tests unitarios
npm test

# Tests de integración
npm run test:integration

# Tests E2E
npm run test:e2e

# Coverage
npm run test:coverage
```

### Tests Incluidos
- **Webhook Tests** - Idempotencia y transacciones
- **Credit Accounting** - Gestión de créditos
- **Device Operations** - Operaciones de firmware
- **Payment Processing** - Procesamiento de pagos

## 📱 PWA Features

### Funcionalidades Principales
- **Device Discovery** - Descubrimiento automático de dispositivos
- **Guided Flow** - Flujo guiado paso a paso
- **Real-time Updates** - Actualizaciones en tiempo real
- **Offline Support** - Funcionamiento offline
- **Push Notifications** - Notificaciones push

### Componentes Vue
- `DeviceDiscovery` - Descubrimiento de dispositivos
- `DeviceOverview` - Resumen del dispositivo
- `GuidedFlow` - Flujo guiado
- `CatalogView` - Catálogo de paquetes
- `PaymentView` - Compra de créditos
- `OperationProgress` - Progreso de operación
- `HistoryView` - Historial de operaciones

## 🔒 Seguridad

### Autenticación
- **JWT Tokens** - Autenticación de administradores
- **Device Tokens** - ProvisionToken embebido
- **Session Management** - Gestión de sesiones

### Integridad
- **Firmware Signing** - Paquetes firmados digitalmente
- **SHA256 Verification** - Verificación de integridad
- **Idempotency** - Operaciones idempotentes

### Auditoría
- **Complete Logging** - Registro completo
- **Audit Trail** - Rastro de auditoría
- **Compliance** - Cumplimiento de regulaciones

## 📊 Monitoreo

### Métricas
- **Application Metrics** - Métricas de aplicación
- **Database Performance** - Rendimiento de base de datos
- **Error Tracking** - Seguimiento de errores
- **User Analytics** - Analytics de usuarios

### Dashboards
- **Grafana** - Dashboards de monitoreo
- **Prometheus** - Métricas de sistema
- **Custom Dashboards** - Dashboards personalizados

## 🚀 Deployment

### Producción
```bash
# Build para producción
docker-compose -f docker-compose.prod.yml up -d

# Verificar servicios
docker-compose ps

# Logs
docker-compose logs -f
```

### Staging
```bash
# Deploy a staging
docker-compose -f docker-compose.staging.yml up -d
```

## 📚 Documentación

### Especificación Técnica
- [Especificación Completa](docs/technical-specification.md)
- [OpenAPI Specification](api/openapi.yaml)
- [Diagrama de Arquitectura](docs/architecture-diagram.txt)

### Guías Operativas
- [Checklist Operativo](docs/operational-checklist.md)
- [Mockups de UI](mockups/pwa-screens.md)
- [Guía de Deployment](docs/deployment-guide.md)

## 🤝 Contribución

### Desarrollo
1. Fork el repositorio
2. Crear feature branch
3. Commit cambios
4. Push a branch
5. Crear Pull Request

### Estándares
- **ESLint** - Linting de código
- **Prettier** - Formateo de código
- **Conventional Commits** - Estándar de commits
- **Code Review** - Revisión de código

## 📞 Soporte

### Contacto
- **Email**: soporte@ecubridge.com
- **Teléfono**: +54 11 1234-5678
- **Portal**: https://support.ecubridge.com

### Documentación
- **API Docs**: https://api.ecubridge.com/docs
- **User Guide**: https://docs.ecubridge.com
- **Developer Guide**: https://dev.ecubridge.com

## 📄 Licencia

Este proyecto es propietario y confidencial. Todos los derechos reservados.

---

**ECUBridge Team** - 2025
