<template>
  <div class="not-found">
    <h1>404 - Página No Encontrada</h1>
    <p>La página que buscas no existe.</p>
    <router-link to="/" class="btn btn-primary">Volver al Inicio</router-link>
  </div>
</template>

<script>
export default {
  name: 'NotFound'
};
</script>
