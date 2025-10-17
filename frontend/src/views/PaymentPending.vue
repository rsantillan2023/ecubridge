<template>
  <div class="payment-pending">
    <h1>⏳ Pago Pendiente</h1>
    <p>Tu pago está siendo procesado. Te notificaremos cuando esté listo.</p>
    <router-link to="/" class="btn btn-primary">Volver al Inicio</router-link>
  </div>
</template>

<script>
export default {
  name: 'PaymentPending'
};
</script>
