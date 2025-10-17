@echo off
echo 🚀 Iniciando Backend ECUBridge...

REM Crear directorio de uploads si no existe
if not exist uploads mkdir uploads

REM Crear archivo .env si no existe
if not exist .env (
    echo 📝 Creando archivo .env...
    (
        echo # Database
        echo MONGODB_URI=mongodb://localhost:27017/ecubridge
        echo MONGODB_TEST_URI=mongodb://localhost:27017/ecubridge_test
        echo.
        echo # JWT
        echo JWT_SECRET=dev_jwt_secret_change_in_production_12345
        echo JWT_EXPIRES_IN=24h
        echo.
        echo # MercadoPago (usar sandbox para desarrollo)
        echo MERCADOPAGO_ACCESS_TOKEN=TEST-1234567890-123456-abcdef1234567890abcdef1234567890-12345678
        echo MERCADOPAGO_PUBLIC_KEY=TEST-12345678-1234-1234-1234-123456789012
        echo MERCADOPAGO_WEBHOOK_SECRET=dev_webhook_secret
        echo.
        echo # Server
        echo PORT=3000
        echo NODE_ENV=development
        echo API_URL=http://localhost:3000
        echo.
        echo # File Storage
        echo UPLOAD_PATH=./uploads
        echo MAX_FILE_SIZE=104857600
        echo.
        echo # Rate Limiting
        echo RATE_LIMIT_WINDOW_MS=900000
        echo RATE_LIMIT_MAX_REQUESTS=100
        echo.
        echo # CORS
        echo CORS_ORIGIN=http://localhost:8080
        echo.
        echo # Logging
        echo LOG_LEVEL=debug
    ) > .env
)

REM Instalar dependencias si no están instaladas
if not exist node_modules (
    echo 📦 Instalando dependencias...
    npm install
)

REM Poblar la base de datos con datos de prueba
echo 🌱 Poblando base de datos con datos de prueba...
node scripts/seed.js

echo ✅ Backend iniciado correctamente
echo 🌐 API disponible en: http://localhost:3000
echo 📚 Documentación: http://localhost:3000/api-docs
echo.
echo 🔑 Credenciales de prueba:
echo - Usuario admin: admin
echo - Contraseña: admin123
echo.

REM Iniciar el servidor
npm run dev
