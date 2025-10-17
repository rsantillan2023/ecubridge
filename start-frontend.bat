@echo off
echo 🚀 Iniciando Frontend ECUBridge...

REM Crear archivo .env si no existe
if not exist .env (
    echo 📝 Creando archivo .env...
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
    ) > .env
)

REM Instalar dependencias si no están instaladas
if not exist node_modules (
    echo 📦 Instalando dependencias...
    npm install
)

echo ✅ Frontend iniciado correctamente
echo 🌐 PWA disponible en: http://localhost:8080
echo 👨‍💼 Admin: http://localhost:8080/login
echo.
echo 🔑 Credenciales de prueba:
echo - Usuario: admin
echo - Contraseña: admin123
echo.

REM Iniciar el servidor de desarrollo
npm run serve
