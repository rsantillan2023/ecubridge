# ECUBridge PWA - Mockups de Pantallas

## 1. Pantalla de Descubrimiento (Device Discovery)

### Layout Principal
```
┌─────────────────────────────────────────────────────────────┐
│                    ECUBridge Discovery                     │
│                                                             │
│  🔍 Conecta a tu dispositivo ECUBridge para comenzar      │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │                Descubrimiento Automático               │ │
│  │  ⭐ Escanear Dispositivos                             │ │
│  │                                                       │ │
│  │  Detecta automáticamente dispositivos ECUBridge      │ │
│  │  en tu red local                                      │ │
│  │                                                       │ │
│  │  [🔍 Iniciar Escaneo]                                 │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │                Conexión Manual                         │ │
│  │  🔧 Conectar Manualmente                               │ │
│  │                                                       │ │
│  │  Device ID: [ECUBRIDGE-0001        ]                  │ │
│  │  Token:     [**********************]                  │ │
│  │                                                       │ │
│  │  [🔗 Conectar]                                        │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │                Escáner QR                              │ │
│  │  📱 Escanear Código QR                                │ │
│  │                                                       │ │
│  │  Escanea el código QR en tu dispositivo ECUBridge     │ │
│  │                                                       │ │
│  │  [📷 Iniciar Escáner]                                 │ │
│  └─────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

### Estados de la Pantalla
- **Escaneando**: Spinner + "Escaneando dispositivos..."
- **Dispositivos Encontrados**: Lista de dispositivos con botón "Conectar"
- **Error**: Mensaje de error con botón "Reintentar"

## 2. Pantalla de Resumen del Dispositivo (Device Overview)

### Layout Principal
```
┌─────────────────────────────────────────────────────────────┐
│  ← ECUBridge Discovery    ECUBRIDGE-0001    🔌 Conectado   │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  📱 Dispositivo: ECUBRIDGE-0001                           │
│  🔢 Serial: SN0001                                        │
│  📅 Producción: 15/01/2025                                │
│  🏭 Fábrica: Factory A - Buenos Aires                     │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │                Estado del Dispositivo                  │ │
│  │                                                       │ │
│  │  💰 Créditos Disponibles: 25                          │ │
│  │  🔒 Créditos Reservados: 0                            │ │
│  │  📊 Total de Operaciones: 3                           │ │
│  │  🕒 Última Operación: 20/01/2025 15:45                │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │                Acciones Rápidas                        │ │
│  │                                                       │ │
│  │  [🚀 Iniciar Operación]  [📦 Comprar Créditos]       │ │
│  │  [📋 Ver Historial]      [⚙️ Configuración]           │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │                Operaciones Recientes                  │ │
│  │                                                       │ │
│  │  ✅ Remap Sport v1.0 - 20/01/2025 15:45              │ │
│  │  ✅ Stage 1 Performance - 18/01/2025 10:30            │ │
│  │  ❌ Remap Eco v1.0 - 15/01/2025 09:15                 │ │
│  └─────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

## 3. Pantalla de Flujo Guiado (Guided Flow)

### Paso 1: Preparación del Vehículo
```
┌─────────────────────────────────────────────────────────────┐
│  ← Device Overview    Flujo Guiado    Paso 1 de 6          │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  🚗 Preparación del Vehículo                              │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │                Checklist de Seguridad                 │ │
│  │                                                       │ │
│  │  ☑️ Motor apagado                                     │ │
│  │  ☑️ Llave en posición ON (no arrancar)               │ │
│  │  ☑️ Batería del vehículo > 12.4V                     │ │
│  │  ☑️ Conexión OBD-II limpia y segura                   │ │
│  │                                                       │ │
│  │  ⚠️  IMPORTANTE: Asegúrate de que el vehículo esté    │ │
│  │      completamente apagado antes de continuar        │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                             │
│  [⏭️ Continuar]                                            │
└─────────────────────────────────────────────────────────────┘
```

### Paso 2: Detección de ECU
```
┌─────────────────────────────────────────────────────────────┐
│  ← Device Overview    Flujo Guiado    Paso 2 de 6          │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  🔍 Detección de ECU                                      │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │                Conectando con ECU...                  │ │
│  │                                                       │ │
│  │  🔌 Leyendo información del vehículo...               │ │
│  │  ⏳ Por favor espera, esto puede tomar unos segundos   │ │
│  │                                                       │ │
│  │  [████████████████████████████████████████] 75%       │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │                Información Detectada                   │ │
│  │                                                       │ │
│  │  🆔 VIN: WBAFR9C50BC123456                            │ │
│  │  🏷️  ECU ID: 0x12345678                              │ │
│  │  🔧 Generación: Gen3                                  │ │
│  │  📱 Modelo: BMW F30 320i                              │ │
│  │  💾 HW Version: 1.2.3                                 │ │
│  │  🔄 SW Version: 2.1.0                                  │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                             │
│  [⏭️ Continuar]                                            │
└─────────────────────────────────────────────────────────────┘
```

### Paso 3: Selección de Paquete
```
┌─────────────────────────────────────────────────────────────┐
│  ← Device Overview    Flujo Guiado    Paso 3 de 6          │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  📦 Selección de Paquete                                  │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │                Paquetes Compatibles                    │ │
│  │                                                       │ │
│  │  🏎️  Remap Sport v1.0                    💰 5 créditos │ │
│  │     Optimización deportiva +25HP                       │ │
│  │     [Seleccionar]                                      │ │
│  │                                                       │ │
│  │  🌱 Remap Eco v1.0                       💰 4 créditos │ │
│  │     Eficiencia de combustible +15%                     │ │
│  │     [Seleccionar]                                      │ │
│  │                                                       │ │
│  │  ⚡ Stage 1 Performance v2.0           💰 8 créditos   │ │
│  │     Mejora de rendimiento +35HP                       │ │
│  │     [Seleccionar]                                      │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                             │
│  [⏭️ Continuar]                                            │
└─────────────────────────────────────────────────────────────┘
```

## 4. Pantalla de Progreso de Operación

### Layout Principal
```
┌─────────────────────────────────────────────────────────────┐
│  ← Device Overview    Operación en Progreso                 │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ⚙️ Aplicando Remap Sport v1.0                            │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │                Progreso de la Operación               │ │
│  │                                                       │ │
│  │  📊 Progreso: 65%                                      │ │
│  │  [████████████████████████████████████████████████]   │ │
│  │                                                       │ │
│  │  🔄 Estado: Aplicando firmware...                     │ │
│  │  ⏱️  Tiempo estimado restante: 2 minutos            │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │                Log de Operación                        │ │
│  │                                                       │ │
│  │  15:30:45 - Iniciando operación                        │ │
│  │  15:30:50 - Creando backup del firmware actual        │ │
│  │  15:31:15 - Backup completado (SHA256: abc123...)    │ │
│  │  15:31:20 - Aplicando nuevo firmware...               │ │
│  │  15:32:45 - Verificando integridad...                 │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                             │
│  ⚠️  NO DESCONECTAR EL DISPOSITIVO DURANTE LA OPERACIÓN   │
│                                                             │
│  [🛑 Cancelar Operación]                                  │
└─────────────────────────────────────────────────────────────┘
```

## 5. Pantalla de Compra de Créditos

### Layout Principal
```
┌─────────────────────────────────────────────────────────────┐
│  ← Device Overview    Comprar Créditos                     │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  💰 Comprar Créditos                                      │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │                Paquetes Disponibles                    │ │
│  │                                                       │ │
│  │  ┌─────────────────────────────────────────────────────┐ │ │
│  │  │ Pack Básico - 10 créditos          $4.990 ARS     │ │ │
│  │  │ Ideal para operaciones simples                    │ │ │
│  │  │ [Seleccionar]                                     │ │ │
│  │  └─────────────────────────────────────────────────────┘ │ │
│  │                                                       │ │
│  │  ┌─────────────────────────────────────────────────────┐ │ │
│  │  │ Pack Estándar - 25 créditos        $11.990 ARS     │ │ │
│  │  │ Para uso regular                                   │ │ │
│  │  │ [Seleccionar]                                     │ │ │
│  │  └─────────────────────────────────────────────────────┘ │ │
│  │                                                       │ │
│  │  ┌─────────────────────────────────────────────────────┐ │ │
│  │  │ Pack Premium - 50 créditos         $22.990 ARS     │ │ │
│  │  │ Para uso intensivo                                 │ │ │
│  │  │ [Seleccionar]                                     │ │ │
│  │  └─────────────────────────────────────────────────────┘ │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │                Resumen de Compra                       │ │
│  │                                                       │ │
│  │  Paquete seleccionado: Pack Estándar - 25 créditos    │ │
│  │  Precio: $11.990 ARS                                  │ │
│  │  Créditos actuales: 25                                │ │
│  │  Créditos después: 50                                 │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                             │
│  [💳 Proceder al Pago]                                    │
└─────────────────────────────────────────────────────────────┘
```

## 6. Pantalla de Historial

### Layout Principal
```
┌─────────────────────────────────────────────────────────────┐
│  ← Device Overview    Historial de Operaciones             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  📋 Historial de Operaciones                              │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │                Filtros                                │ │
│  │                                                       │ │
│  │  📅 Desde: [15/01/2025]  Hasta: [22/01/2025]        │ │
│  │  📦 Tipo: [Todos]  🔄 Estado: [Todos]                │ │
│  │  [🔍 Filtrar]                                          │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │                Operaciones                            │ │
│  │                                                       │ │
│  │  ✅ Remap Sport v1.0                   20/01/2025     │ │
│  │     Operador: Taller ABC                              │ │
│  │     Duración: 15 minutos                              │ │
│  │     Costo: 5 créditos                                 │ │
│  │     [Ver Detalles]                                     │ │
│  │                                                       │ │
│  │  ✅ Stage 1 Performance v2.0          18/01/2025     │ │
│  │     Operador: Taller XYZ                              │ │
│  │     Duración: 20 minutos                              │ │
│  │     Costo: 8 créditos                                 │ │
│  │     [Ver Detalles]                                     │ │
│  │                                                       │ │
│  │  ❌ Remap Eco v1.0                    15/01/2025     │ │
│  │     Operador: Taller DEF                              │ │
│  │     Duración: 5 minutos (falló)                      │ │
│  │     Costo: 0 créditos (rollback)                     │ │
│  │     [Ver Detalles]                                     │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                             │
│  [📊 Exportar Historial]                                    │
└─────────────────────────────────────────────────────────────┘
```

## 7. Pantalla de Resultado de Operación

### Operación Exitosa
```
┌─────────────────────────────────────────────────────────────┐
│  ← Device Overview    Operación Completada                 │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ✅ Operación Completada Exitosamente                      │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │                Resumen de la Operación                │ │
│  │                                                       │ │
│  │  📦 Paquete: Remap Sport v1.0                         │ │
│  │  ⏱️  Duración: 15 minutos                             │ │
│  │  💰 Costo: 5 créditos                                 │ │
│  │  📊 Créditos restantes: 20                            │ │
│  │                                                       │ │
│  │  🔒 Backup creado: SHA256 abc123...                   │ │
│  │  🔄 Firmware aplicado: SHA256 def456...               │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │                Próximos Pasos                          │ │
│  │                                                       │ │
│  │  1. Arranca el vehículo para verificar funcionamiento │ │
│  │  2. Revisa que no haya códigos de error               │ │
│  │  3. Realiza una prueba de manejo                       │ │
│  │                                                       │ │
│  │  ⚠️  Guarda el backup en un lugar seguro              │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                             │
│  [🏠 Volver al Inicio]  [📋 Ver Historial]                │
└─────────────────────────────────────────────────────────────┘
```

### Operación Fallida
```
┌─────────────────────────────────────────────────────────────┐
│  ← Device Overview    Operación Fallida                    │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ❌ Operación Fallida                                      │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │                Detalles del Error                      │ │
│  │                                                       │ │
│  │  📦 Paquete: Remap Eco v1.0                           │ │
│  │  ⏱️  Duración: 5 minutos (falló)                     │ │
│  │  💰 Costo: 0 créditos (rollback aplicado)           │ │
│  │                                                       │ │
│  │  🔄 Rollback automático completado                    │ │
│  │  🔒 Firmware original restaurado                      │ │
│  │                                                       │ │
│  │  📝 Error: Connection lost during flash process       │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │                Recomendaciones                        │ │
│  │                                                       │ │
│  │  1. Verifica la conexión del cable OBD-II             │ │
│  │  2. Asegúrate de que el vehículo esté apagado        │ │
│  │  3. Intenta la operación nuevamente                   │ │
│  │                                                       │ │
│  │  📞 Si el problema persiste, contacta soporte          │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                             │
│  [🔄 Reintentar]  [🏠 Volver al Inicio]  [📞 Soporte]     │
└─────────────────────────────────────────────────────────────┘
```

## 8. Pantalla de Admin Portal

### Layout Principal
```
┌─────────────────────────────────────────────────────────────┐
│  ECUBridge Admin Portal    👤 admin@ecubridge.com    🚪   │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │                Dashboard                               │ │
│  │                                                       │ │
│  │  📊 Estadísticas Generales                            │ │
│  │  • Dispositivos activos: 45                           │ │
│  │  • Operaciones hoy: 23                                │ │
│  │  • Ingresos del mes: $125,430                         │ │
│  │  • Créditos vendidos: 1,250                           │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │                Gestión de Dispositivos                │ │
│  │                                                       │ │
│  │  [📱 Ver Dispositivos]  [➕ Agregar Dispositivo]      │ │
│  │  [📊 Reportes]         [⚙️ Configuración]           │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │                Gestión de Paquetes                     │ │
│  │                                                       │ │
│  │  [📦 Firmware]        [💰 Créditos]                  │ │
│  │  [📤 Subir Paquete]   [📋 Catálogo]                  │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │                Operaciones                            │ │
│  │                                                       │ │
│  │  [📋 Historial]       [🔍 Buscar]                     │ │
│  │  [📊 Analytics]       [📤 Exportar]                   │ │
│  └─────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

## 9. Pantalla de Lista de Dispositivos (Admin)

### Layout Principal
```
┌─────────────────────────────────────────────────────────────┐
│  ← Admin Dashboard    Gestión de Dispositivos              │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  📱 Dispositivos Registrados                               │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │                Filtros y Búsqueda                      │ │
│  │                                                       │ │
│  │  🔍 Buscar: [ECUBRIDGE-0001        ] [🔍]              │ │
│  │  📊 Estado: [Todos ▼]  📅 Fecha: [Último mes ▼]       │ │
│  │  [🔍 Filtrar]  [📤 Exportar]  [➕ Agregar]            │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │                Lista de Dispositivos                   │ │
│  │                                                       │ │
│  │  ECUBRIDGE-0001  📱  SN0001  ✅ Disponible  💰 10     │ │
│  │  Fábrica A - 15/01/2025                              │ │
│  │  [👁️ Ver] [✏️ Editar] [⚙️ Configurar]                │ │
│  │                                                       │ │
│  │  ECUBRIDGE-0002  📱  SN0002  🔵 En Cliente  💰 25    │ │
│  │  Fábrica A - 15/01/2025                              │ │
│  │  [👁️ Ver] [✏️ Editar] [⚙️ Configurar]                │ │
│  │                                                       │ │
│  │  ECUBRIDGE-0003  📱  SN0003  ✅ Disponible  💰 10     │ │
│  │  Fábrica A - 15/01/2025                              │ │
│  │  [👁️ Ver] [✏️ Editar] [⚙️ Configurar]                │ │
│  │                                                       │ │
│  │  ECUBRIDGE-0004  📱  SN0004  🔧 Mantenimiento  💰 0    │ │
│  │  Fábrica B - 15/01/2025                              │ │
│  │  [👁️ Ver] [✏️ Editar] [⚙️ Configurar]                │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                             │
│  [◀️ Anterior] 1 2 3 4 5 [Siguiente ▶️]                   │
└─────────────────────────────────────────────────────────────┘
```

## 10. Pantalla de Gestión de Paquetes (Admin)

### Layout Principal
```
┌─────────────────────────────────────────────────────────────┐
│  ← Admin Dashboard    Gestión de Paquetes                  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  📦 Paquetes de Firmware                                   │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │                Acciones                               │ │
│  │                                                       │ │
│  │  [📤 Subir Paquete]  [📋 Ver Todos]  [🔍 Buscar]     │ │
│  │  [📊 Estadísticas]  [📤 Exportar]  [🗑️ Eliminar]     │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │                Lista de Paquetes                      │ │
│  │                                                       │ │
│  │  🏎️  Remap Sport v1.0                    💰 5 créditos │ │
│  │  Compatible: Gen2, Gen3 | BMW E90, F30, G20          │ │
│  │  Descargas: 45 | Última actualización: 01/01/2025     │ │
│  │  [👁️ Ver] [✏️ Editar] [📊 Estadísticas] [🗑️ Eliminar] │ │
│  │                                                       │ │
│  │  🌱 Remap Eco v1.0                       💰 4 créditos │ │
│  │  Compatible: Gen2, Gen3 | BMW, Audi A4/A6            │ │
│  │  Descargas: 32 | Última actualización: 01/01/2025     │ │
│  │  [👁️ Ver] [✏️ Editar] [📊 Estadísticas] [🗑️ Eliminar] │ │
│  │                                                       │ │
│  │  ⚡ Stage 1 Performance v2.0           💰 8 créditos   │ │
│  │  Compatible: Gen3 | BMW F30, G20, Audi A4/A6         │ │
│  │  Descargas: 28 | Última actualización: 01/01/2025     │ │
│  │  [👁️ Ver] [✏️ Editar] [📊 Estadísticas] [🗑️ Eliminar] │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                             │
│  [◀️ Anterior] 1 2 3 4 5 [Siguiente ▶️]                   │
└─────────────────────────────────────────────────────────────┘
```

## 11. Pantalla de Subida de Paquete (Admin)

### Layout Principal
```
┌─────────────────────────────────────────────────────────────┐
│  ← Gestión de Paquetes    Subir Nuevo Paquete              │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  📤 Subir Nuevo Paquete de Firmware                        │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │                Información del Paquete                │ │
│  │                                                       │ │
│  │  Nombre: [Remap Sport v2.0                    ]       │ │
│  │  Descripción: [Optimización deportiva mejorada...]   │ │
│  │  Versión: [2.0.0]                                     │ │
│  │  Costo en créditos: [5]                               │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │                Compatibilidad                          │ │
│  │                                                       │ │
│  │  Generaciones: ☑️ Gen2  ☑️ Gen3  ☐ Gen1              │ │
│  │  Modelos: ☑️ BMW E90  ☑️ BMW F30  ☑️ BMW G20        │ │
│  │           ☐ Audi A4  ☐ Audi A6  ☐ Mercedes C200     │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │                Archivo de Firmware                    │ │
│  │                                                       │ │
│  │  📁 Arrastra y suelta el archivo aquí                 │ │
│  │  o [📤 Seleccionar Archivo]                           │ │
│  │                                                       │ │
│  │  Archivo seleccionado: remap_sport_v2.bin (2.1 MB)   │ │
│  │  SHA256: a1b2c3d4e5f6789012345678901234567890abcdef   │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │                Configuración Avanzada                 │ │
│  │                                                       │ │
│  │  ☑️ Firmar digitalmente el paquete                    │ │
│  │  ☑️ Verificar integridad automáticamente              │ │
│  │  ☐ Requiere modificaciones del vehículo               │ │
│  │  ☐ Solo para uso profesional                           │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                             │
│  [💾 Guardar Paquete]  [❌ Cancelar]                      │
└─────────────────────────────────────────────────────────────┘
```

## 12. Pantalla de Analytics (Admin)

### Layout Principal
```
┌─────────────────────────────────────────────────────────────┐
│  ← Admin Dashboard    Analytics y Reportes                 │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  📊 Analytics y Reportes                                  │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │                Métricas Generales                     │ │
│  │                                                       │ │
│  │  📱 Dispositivos Activos: 45                         │ │
│  │  ⚙️  Operaciones Hoy: 23                             │ │
│  │  💰 Ingresos del Mes: $125,430                        │ │
│  │  📦 Paquetes Más Populares: Remap Sport v1.0          │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │                Gráficos de Rendimiento                │ │
│  │                                                       │ │
│  │  📈 Operaciones por Día                               │ │
│  │  [Gráfico de líneas mostrando tendencia]              │ │
│  │                                                       │ │
│  │  💰 Ingresos por Mes                                  │ │
│  │  [Gráfico de barras mostrando ingresos]              │ │
│  │                                                       │ │
│  │  📦 Paquetes Más Descargados                          │ │
│  │  [Gráfico de pastel mostrando distribución]          │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                             │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │                Reportes Detallados                    │ │
│  │                                                       │ │
│  │  [📊 Reporte de Operaciones]  [💰 Reporte de Ingresos] │ │
│  │  [📱 Reporte de Dispositivos] [📦 Reporte de Paquetes] │ │
│  │  [👥 Reporte de Usuarios]     [🔍 Reporte de Errores]  │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                             │
│  [📤 Exportar Todos los Reportes]                          │
└─────────────────────────────────────────────────────────────┘
```

## Consideraciones de Diseño

### Colores y Temas
- **Primario**: Azul (#667eea) - Confianza y tecnología
- **Secundario**: Púrpura (#764ba2) - Premium y exclusividad
- **Éxito**: Verde (#10b981) - Operaciones exitosas
- **Error**: Rojo (#ef4444) - Errores y advertencias
- **Advertencia**: Amarillo (#f59e0b) - Alertas importantes
- **Info**: Azul claro (#3b82f6) - Información general

### Iconografía
- 📱 Dispositivos y hardware
- ⚙️ Operaciones y procesos
- 💰 Créditos y pagos
- 📦 Paquetes y firmware
- 🔍 Búsqueda y filtros
- 📊 Analytics y reportes
- ✅ Éxito y confirmación
- ❌ Error y fallo
- ⚠️ Advertencia y alerta
- 🔒 Seguridad y backup

### Responsive Design
- **Mobile First**: Diseño optimizado para móviles
- **Breakpoints**: 320px, 768px, 1024px, 1440px
- **Touch Friendly**: Botones y elementos táctiles
- **Gestos**: Swipe, pinch, tap para navegación

### Accesibilidad
- **Contraste**: Cumplimiento WCAG AA
- **Navegación**: Soporte para teclado
- **Screen Readers**: Etiquetas y descripciones
- **Tamaños**: Texto legible en todos los dispositivos
