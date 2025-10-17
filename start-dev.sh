#!/bin/bash

echo "🚀 Iniciando ECUBridge en modo desarrollo..."

# Crear archivos .env si no existen
if [ ! -f backend/.env ]; then
    echo "📝 Creando archivo .env para backend..."
    cat > backend/.env << EOF
# Database
MONGODB_URI=mongodb://localhost:27017/ecubridge
MONGODB_TEST_URI=mongodb://localhost:27017/ecubridge_test

# JWT
JWT_SECRET=dev_jwt_secret_change_in_production_12345
JWT_EXPIRES_IN=24h

# MercadoPago (usar sandbox para desarrollo)
MERCADOPAGO_ACCESS_TOKEN=TEST-1234567890-123456-abcdef1234567890abcdef1234567890-12345678
MERCADOPAGO_PUBLIC_KEY=TEST-12345678-1234-1234-1234-123456789012
MERCADOPAGO_WEBHOOK_SECRET=dev_webhook_secret

# Server
PORT=3000
NODE_ENV=development
API_URL=http://localhost:3000

# File Storage
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=104857600

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# CORS
CORS_ORIGIN=http://localhost:8080

# Logging
LOG_LEVEL=debug
EOF
fi

if [ ! -f frontend/.env ]; then
    echo "📝 Creando archivo .env para frontend..."
    cat > frontend/.env << EOF
# API Configuration
VUE_APP_API_URL=http://localhost:3000/api
VUE_APP_WS_URL=ws://localhost:3000

# MercadoPago
VUE_APP_MERCADOPAGO_PUBLIC_KEY=TEST-12345678-1234-1234-1234-123456789012

# App Configuration
VUE_APP_TITLE=ECUBridge
VUE_APP_VERSION=1.0.0

# Development
VUE_APP_DEBUG=true
EOF
fi

# Instalar dependencias del backend
echo "📦 Instalando dependencias del backend..."
cd backend
npm install

# Instalar dependencias del frontend
echo "📦 Instalando dependencias del frontend..."
cd ../frontend
npm install

# Volver al directorio raíz
cd ..

echo "✅ Dependencias instaladas correctamente"
echo ""
echo "🔧 Para iniciar el sistema:"
echo "1. Inicia MongoDB: mongod"
echo "2. Inicia el backend: cd backend && npm run dev"
echo "3. Inicia el frontend: cd frontend && npm run serve"
echo ""
echo "🌐 URLs:"
echo "- Frontend: http://localhost:8080"
echo "- Backend API: http://localhost:3000"
echo "- Admin: http://localhost:8080/login"
echo ""
echo "📚 Documentación API: http://localhost:3000/api-docs"
