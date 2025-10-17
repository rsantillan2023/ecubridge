<template>
  <div class="payment-failure">
    <h1>❌ Pago Fallido</h1>
    <p>Hubo un problema con tu pago. Intenta nuevamente.</p>
    <router-link to="/" class="btn btn-primary">Volver al Inicio</router-link>
  </div>
</template>

<script>
export default {
  name: 'PaymentFailure'
};
</script>
