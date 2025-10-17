# 🚀 ECUBridge - Inicio Rápido

## 📋 Prerrequisitos

1. **Node.js** (v16 o superior)
2. **MongoDB** (v4.4 o superior)
3. **npm** o **yarn**

## ⚡ Inicio Rápido (3 comandos)

### 1. Instalar dependencias
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configurar base de datos
```bash
# Volver al directorio raíz
cd ..

# Crear archivos .env (se crean automáticamente)
chmod +x start-dev.sh
./start-dev.sh
```

### 3. Iniciar servicios

**Terminal 1 - MongoDB:**
```bash
mongod
```

**Terminal 2 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 3 - Frontend:**
```bash
cd frontend
npm run serve
```

## 🌐 URLs de Acceso

- **PWA Frontend:** http://localhost:8080
- **Backend API:** http://localhost:3000
- **Admin Panel:** http://localhost:8080/login
- **API Docs:** http://localhost:3000/api-docs

## 🔑 Credenciales de Prueba

- **Usuario:** admin
- **Contraseña:** admin123

## 📱 Dispositivos de Prueba

- **ECUBRIDGE-0001** - 25 créditos (disponible)
- **ECUBRIDGE-0002** - 15 créditos (en uso)
- **ECUBRIDGE-0003** - 0 créditos (mantenimiento)

## 🛠️ Comandos Útiles

```bash
# Resetear base de datos
cd backend
npm run reset-db

# Poblar datos de prueba
npm run seed

# Ejecutar tests
npm test

# Linting
npm run lint
```

## 🐳 Alternativa con Docker

```bash
# Iniciar todo con Docker
docker-compose up -d

# Ver logs
docker-compose logs -f

# Parar servicios
docker-compose down
```

## 🔧 Solución de Problemas

### MongoDB no inicia
```bash
# Crear directorio de datos
mkdir -p data/db

# Iniciar MongoDB
mongod --dbpath ./data/db
```

### Puerto ocupado
```bash
# Cambiar puerto del backend (backend/.env)
PORT=3001

# Cambiar puerto del frontend (frontend/.env)
VUE_APP_API_URL=http://localhost:3001/api
```

### Error de permisos (Linux/Mac)
```bash
chmod +x *.sh
```

## 📚 Próximos Pasos

1. **Explorar la PWA** - Navegar por las funcionalidades
2. **Probar Admin Panel** - Gestionar dispositivos y operaciones
3. **Revisar API** - Documentación en http://localhost:3000/api-docs
4. **Configurar MercadoPago** - Para pagos reales
5. **Personalizar** - Modificar según necesidades

## 🆘 Soporte

Si tienes problemas:
1. Verificar que MongoDB esté corriendo
2. Revisar logs en las terminales
3. Verificar archivos .env
4. Ejecutar `npm run reset-db` para limpiar
