<template>
  <div class="login">
    <div class="login-container">
      <div class="login-header">
        <h1>FlashBox App</h1>
        <p>Panel de Administración</p>
      </div>
      
      <form @submit.prevent="handleLogin" class="login-form">
        <div class="form-group">
          <label for="username">Usuario</label>
          <input
            id="username"
            v-model="form.username"
            type="text"
            required
            :disabled="isLoading"
            placeholder="Ingresa tu usuario"
            autocomplete="username"
          />
        </div>
        
        <div class="form-group">
          <label for="password">Contraseña</label>
          <input
            id="password"
            v-model="form.password"
            type="password"
            required
            :disabled="isLoading"
            placeholder="Ingresa tu contraseña"
            autocomplete="current-password"
          />
        </div>
        
        <button 
          type="submit" 
          class="btn btn-primary btn-large"
          :disabled="isLoading || !form.username || !form.password"
        >
          <span v-if="isLoading" class="spinner"></span>
          <span v-else>🔐</span>
          {{ isLoading ? 'Iniciando sesión...' : 'Iniciar Sesión' }}
        </button>
      </form>
      
      <div v-if="error" class="error-message">
        <span class="error-icon">❌</span>
        <span>{{ error }}</span>
      </div>
      
      <div class="login-footer">
        <p>¿Problemas para acceder?</p>
        <a href="#" @click.prevent="showHelp">Contactar soporte</a>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useToast } from 'vue-toastification';
import axios from 'axios';

export default {
  name: 'Login',
  setup() {
    const router = useRouter();
    const toast = useToast();

    // Reactive state
    const form = reactive({
      username: '',
      password: ''
    });
    const isLoading = ref(false);
    const error = ref('');

    // Methods
    const handleLogin = async () => {
      try {
        isLoading.value = true;
        error.value = '';

        const response = await axios.post('/admin/login', {
          username: form.username,
          password: form.password
        });

        // Store tokens and user data
        localStorage.setItem('admin_token', response.data.token);
        localStorage.setItem('admin_user', JSON.stringify(response.data.user));

        // Set default authorization header
        axios.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;

        toast.success('Sesión iniciada correctamente');
        
        // Redirect to admin dashboard
        router.push('/admin');

      } catch (err) {
        console.error('Login error:', err);
        
        if (err.response?.status === 401) {
          error.value = 'Usuario o contraseña incorrectos';
        } else if (err.response?.status === 423) {
          error.value = 'Cuenta bloqueada temporalmente por intentos fallidos';
        } else {
          error.value = 'Error al iniciar sesión. Intenta nuevamente.';
        }
        
        toast.error('Error al iniciar sesión');
      } finally {
        isLoading.value = false;
      }
    };

    const showHelp = () => {
      toast.info('Función de ayuda en desarrollo');
    };

    return {
      form,
      isLoading,
      error,
      handleLogin,
      showHelp
    };
  }
};
</script>

<style scoped>
.login {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
}

.login-container {
  background: white;
  border-radius: 16px;
  padding: 3rem;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 400px;
}

.login-header {
  text-align: center;
  margin-bottom: 2rem;
}

.login-header h1 {
  font-size: 2.5rem;
  font-weight: 700;
  color: #1f2937;
  margin: 0 0 0.5rem 0;
}

.login-header p {
  color: #6b7280;
  margin: 0;
  font-size: 1.1rem;
}

.login-form {
  margin-bottom: 2rem;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #374151;
}

.form-group input {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.2s;
  box-sizing: border-box;
}

.form-group input:focus {
  outline: none;
  border-color: #3b82f6;
}

.form-group input:disabled {
  background: #f9fafb;
  cursor: not-allowed;
}

.btn {
  width: 100%;
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.btn-primary {
  background: #3b82f6;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #2563eb;
}

.btn-large {
  padding: 1rem 1.5rem;
  font-size: 1.1rem;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.spinner {
  width: 20px;
  height: 20px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top: 2px solid white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.error-message {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 1rem;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 8px;
  color: #dc2626;
  margin-bottom: 1rem;
}

.error-icon {
  font-size: 1.2rem;
}

.login-footer {
  text-align: center;
  color: #6b7280;
}

.login-footer p {
  margin: 0 0 0.5rem 0;
}

.login-footer a {
  color: #3b82f6;
  text-decoration: none;
  font-weight: 500;
}

.login-footer a:hover {
  text-decoration: underline;
}

/* Responsive design */
@media (max-width: 480px) {
  .login {
    padding: 1rem;
  }
  
  .login-container {
    padding: 2rem;
  }
  
  .login-header h1 {
    font-size: 2rem;
  }
}
</style>
