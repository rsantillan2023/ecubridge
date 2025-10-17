# ECUBridge - Arquitectura de Almacenamiento de Archivos

## 📁 Estructura de Almacenamiento

```
ecubridge-storage/
├── 📁 firmware/                    # Paquetes de firmware
│   ├── remap_sport_v1.bin         # 2.1 MB
│   ├── remap_eco_v1.bin           # 1.8 MB
│   ├── stage1_performance_v2.bin  # 2.6 MB
│   └── diagnostic_advanced_v1.bin # 1.0 MB
│
├── 📁 backups/                     # Backups de ECU por dispositivo
│   ├── ECUBRIDGE-0001/
│   │   ├── backup_2025-01-20T15-45-00_job-0001.bin
│   │   ├── backup_2025-01-18T10-30-00_job-0002.bin
│   │   └── backup_2025-01-15T09-15-00_job-0003.bin
│   ├── ECUBRIDGE-0002/
│   │   └── backup_2025-01-22T10-30-00_job-0004.bin
│   └── ECUBRIDGE-0005/
│       └── backup_2025-01-22T10-30-00_job-0005.bin
│
├── 📁 logs/                        # Logs de operaciones
│   ├── job-0001.log               # 1.2 KB
│   ├── job-0002.log               # 0.8 KB
│   ├── job-0003.log               # 2.1 KB
│   └── job-0004.log               # 1.5 KB
│
└── 📁 uploads/                      # Archivos temporales
    ├── temp_upload_001.bin        # Archivos temporales
    └── temp_upload_002.bin        # (se eliminan automáticamente)
```

## 🗄️ Modelos de Datos - Almacenamiento

### 1. FirmwarePackage
```javascript
{
  packageId: "remap_sport_v1",
  name: "Remap Sport v1.0",
  filePath: "/firmware/remap_sport_v1.bin",  // ← Ruta del archivo
  sha256: "a1b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef123456",
  costCredits: 5,
  metadata: {
    size: 2048576,  // ← Tamaño en bytes
    version: "1.0.0",
    compression: "none",
    encryption: "sha256_signature"
  }
}
```

### 2. Operation (Backups)
```javascript
{
  jobId: "job-0001",
  deviceId: "ECUBRIDGE-0001",
  backupSha: "backup_sha256_hash_here",     // ← Hash del backup
  flashedSha: "flashed_sha256_hash_here",   // ← Hash del firmware aplicado
  logsPath: "/logs/job-0001.log",           // ← Ruta de los logs
  metadata: {
    backupPath: "/backups/ECUBRIDGE-0001/backup_2025-01-20T15-45-00_job-0001.bin",
    backupSize: 1048576,
    logSize: 1024
  }
}
```

### 3. Device (Backups por dispositivo)
```javascript
{
  deviceId: "ECUBRIDGE-0001",
  serialNumber: "SN0001",
  metadata: {
    totalBackups: 3,
    totalBackupSize: 3145728,  // 3 MB total
    lastBackupDate: "2025-01-20T15:45:00Z",
    backupRetentionDays: 30
  }
}
```

## 🔧 Servicios de Gestión de Archivos

### FileService.js
```javascript
class FileService {
  // Firmware Management
  async saveFirmwarePackage(file, packageId)
  async getFirmwarePackage(packageId)
  async deleteFirmwarePackage(packageId)
  
  // Backup Management
  async saveBackup(deviceId, backupData, operationId)
  async getBackup(deviceId, backupPath)
  async listDeviceBackups(deviceId)
  
  // Logs Management
  async saveOperationLog(jobId, logData)
  async getOperationLog(jobId)
  async appendToLog(jobId, message)
  
  // Utility Methods
  async calculateSHA256(data)
  async verifyFileIntegrity(filePath, expectedSHA256)
  async cleanupOldBackups(deviceId, maxAge)
  async cleanupOldLogs(maxAge)
}
```

## 📊 API Endpoints para Archivos

### Firmware
- `POST /api/files/firmware/upload` - Subir paquete de firmware
- `GET /api/files/firmware/:packageId` - Descargar paquete de firmware
- `DELETE /api/files/firmware/:packageId` - Eliminar paquete de firmware

### Backups
- `GET /api/files/backups/:deviceId` - Listar backups del dispositivo
- `GET /api/files/backups/:deviceId/:backupFile` - Descargar backup
- `POST /api/files/backups/:deviceId/cleanup` - Limpiar backups antiguos

### Logs
- `GET /api/files/logs/:jobId` - Obtener logs de operación
- `GET /api/files/logs/:jobId/download` - Descargar archivo de log
- `POST /api/files/logs/:jobId/append` - Agregar entrada al log

### Administración
- `GET /api/files/stats` - Estadísticas de almacenamiento
- `POST /api/files/cleanup` - Limpieza general de archivos
- `POST /api/files/verify/:filePath` - Verificar integridad de archivo

## 🐳 Configuración Docker

### Volúmenes de Almacenamiento
```yaml
# docker-compose.yml
services:
  backend:
    volumes:
      - firmware_storage:/app/firmware      # ← Volumen para firmware
      - backups_storage:/app/backups        # ← Volumen para backups
      - logs_storage:/app/logs              # ← Volumen para logs
      - uploads_storage:/app/uploads        # ← Volumen para uploads

volumes:
  firmware_storage:
    driver: local
  backups_storage:
    driver: local
  logs_storage:
    driver: local
  uploads_storage:
    driver: local
```

### Variables de Entorno
```bash
# Almacenamiento
FILES_BASE_PATH=/app
FIRMWARE_PATH=/app/firmware
BACKUPS_PATH=/app/backups
LOGS_PATH=/app/logs
UPLOADS_PATH=/app/uploads

# Límites de archivos
MAX_FIRMWARE_SIZE=50MB
MAX_BACKUP_SIZE=10MB
MAX_LOG_SIZE=1MB
MAX_UPLOAD_SIZE=50MB

# Retención
BACKUP_RETENTION_DAYS=30
LOG_RETENTION_DAYS=7
UPLOAD_RETENTION_HOURS=24
```

## 🔒 Seguridad y Integridad

### Verificación de Integridad
```javascript
// SHA256 para todos los archivos
const sha256 = crypto.createHash('sha256').update(fileData).digest('hex');

// Verificación automática
const isValid = await fileService.verifyFileIntegrity(filePath, expectedSHA256);
```

### Firmas Digitales
```javascript
// Firmware packages firmados
const signature = crypto.createSign('RSA-SHA256')
  .update(firmwareData)
  .sign(privateKey, 'hex');
```

### Encriptación
```javascript
// Backups encriptados (opcional)
const encrypted = crypto.createCipher('aes-256-cbc', encryptionKey)
  .update(backupData)
  .final();
```

## 📈 Monitoreo y Estadísticas

### Métricas de Almacenamiento
```javascript
{
  "storage": {
    "firmware": {
      "fileCount": 6,
      "totalSize": 10485760,  // 10 MB
      "totalSizeMB": 10.0
    },
    "backups": {
      "fileCount": 15,
      "totalSize": 52428800,  // 50 MB
      "totalSizeMB": 50.0
    },
    "logs": {
      "fileCount": 25,
      "totalSize": 2621440,   // 2.5 MB
      "totalSizeMB": 2.5
    },
    "uploads": {
      "fileCount": 3,
      "totalSize": 1048576,   // 1 MB
      "totalSizeMB": 1.0
    }
  }
}
```

### Limpieza Automática
```javascript
// Limpieza programada
setInterval(async () => {
  await fileService.cleanupOldBackups(null, 30 * 24 * 60 * 60 * 1000); // 30 días
  await fileService.cleanupOldLogs(7 * 24 * 60 * 60 * 1000);           // 7 días
}, 24 * 60 * 60 * 1000); // Cada 24 horas
```

## 🚀 Flujo de Almacenamiento

### 1. Upload de Firmware
```
Admin → POST /api/files/firmware/upload
      → FileService.saveFirmwarePackage()
      → /app/firmware/packageId.bin
      → FirmwarePackage.create()
```

### 2. Operación de Backup
```
Operation → FileService.saveBackup()
         → /app/backups/deviceId/backup_timestamp.bin
         → Operation.update({ backupSha, logsPath })
```

### 3. Descarga de Firmware
```
Client → GET /api/files/firmware/:packageId
       → FileService.getFirmwarePackage()
       → Stream file data
```

### 4. Limpieza Automática
```
Scheduler → FileService.cleanupOldBackups()
          → Delete files older than retention period
          → Update statistics
```

## 📋 Consideraciones de Producción

### Escalabilidad
- **CDN**: Para distribución de firmware
- **Object Storage**: S3/MinIO para backups
- **Database**: Metadatos en MongoDB
- **Cache**: Redis para archivos frecuentes

### Backup y Recuperación
- **Backup Strategy**: 3-2-1 rule
- **Disaster Recovery**: RTO < 4 hours
- **Data Integrity**: SHA256 verification
- **Geographic Replication**: Multi-region

### Monitoreo
- **Storage Usage**: Alertas por espacio
- **File Integrity**: Verificación automática
- **Access Patterns**: Analytics de descarga
- **Performance**: Latencia de acceso

---

**Nota**: Esta arquitectura de almacenamiento está diseñada para ser escalable, segura y eficiente, con soporte completo para todas las operaciones de ECUBridge.
