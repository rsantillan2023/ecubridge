@echo off
echo 🚀 Iniciando ECUBridge en modo desarrollo...

REM Crear archivos .env si no existen
if not exist backend\.env (
    echo 📝 Creando archivo .env para backend...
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
    ) > backend\.env
)

if not exist frontend\.env (
    echo 📝 Creando archivo .env para frontend...
    (
        echo # API Configuration
        echo VUE_APP_API_URL=http://localhost:3000/api
        echo VUE_APP_WS_URL=ws://localhost:3000
        echo.
        echo # MercadoPago
        echo VUE_APP_MERCADOPAGO_PUBLIC_KEY=TEST-12345678-1234-1234-1234-123456789012
        echo.
        echo # App Configuration
        echo VUE_APP_TITLE=ECUBridge
        echo VUE_APP_VERSION=1.0.0
        echo.
        echo # Development
        echo VUE_APP_DEBUG=true
    ) > frontend\.env
)

echo ✅ Archivos de configuración creados
echo.
echo 🔧 Para iniciar el sistema:
echo 1. Inicia MongoDB: mongod
echo 2. Inicia el backend: cd backend ^&^& npm run dev
echo 3. Inicia el frontend: cd frontend ^&^& npm run serve
echo.
echo 🌐 URLs:
echo - Frontend: http://localhost:8080
echo - Backend API: http://localhost:3000
echo - Admin: http://localhost:8080/login
echo.
echo 📚 Documentación API: http://localhost:3000/api-docs
pause
