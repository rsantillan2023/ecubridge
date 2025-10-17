#!/bin/bash

echo "🚀 Iniciando Frontend ECUBridge..."

# Crear archivo .env si no existe
if [ ! -f .env ]; then
    echo "📝 Creando archivo .env..."
    cat > .env << EOF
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

# Instalar dependencias si no están instaladas
if [ ! -d "node_modules" ]; then
    echo "📦 Instalando dependencias..."
    npm install
fi

echo "✅ Frontend iniciado correctamente"
echo "🌐 PWA disponible en: http://localhost:8080"
echo "👨‍💼 Admin: http://localhost:8080/login"
echo ""
echo "🔑 Credenciales de prueba:"
echo "- Usuario: admin"
echo "- Contraseña: admin123"
echo ""

# Iniciar el servidor de desarrollo
npm run serve
