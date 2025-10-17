#!/bin/bash

echo "🚀 Iniciando Backend ECUBridge..."

# Verificar que MongoDB esté corriendo
if ! pgrep -x "mongod" > /dev/null; then
    echo "⚠️  MongoDB no está corriendo. Iniciando MongoDB..."
    mongod --dbpath ./data/db &
    sleep 3
fi

# Crear directorio de uploads si no existe
mkdir -p uploads

# Crear archivo .env si no existe
if [ ! -f .env ]; then
    echo "📝 Creando archivo .env..."
    cat > .env << EOF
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

# Instalar dependencias si no están instaladas
if [ ! -d "node_modules" ]; then
    echo "📦 Instalando dependencias..."
    npm install
fi

# Poblar la base de datos con datos de prueba
echo "🌱 Poblando base de datos con datos de prueba..."
node scripts/seed.js

echo "✅ Backend iniciado correctamente"
echo "🌐 API disponible en: http://localhost:3000"
echo "📚 Documentación: http://localhost:3000/api-docs"
echo ""
echo "🔑 Credenciales de prueba:"
echo "- Usuario admin: admin"
echo "- Contraseña: admin123"
echo ""

# Iniciar el servidor
npm run dev
