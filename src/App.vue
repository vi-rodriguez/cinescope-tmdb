<script setup>
import { computed } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import { useFavoritos } from './composable/useFavoritos.js'

const route = useRoute()
const { favoritos } = useFavoritos()
const cantidadFavoritos = computed(() => favoritos.value.length)
</script>

<template>
  <div class="app-shell">
    <header class="site-header">
      <div class="header-inner">
        <RouterLink class="brand" to="/" aria-label="CineScope, ir al inicio">
          <span class="brand-mark">C</span>
          <span>CINE<span class="brand-light">SCOPE</span></span>
        </RouterLink>

        <nav class="main-nav" aria-label="Navegación principal">
          <RouterLink to="/" exact-active-class="active">Explorar</RouterLink>
          <RouterLink to="/favoritos" active-class="active" class="favorites-link">
            Mi lista <span class="nav-count">{{ cantidadFavoritos }}</span>
          </RouterLink>
          <RouterLink to="/acerca" active-class="active">Acerca</RouterLink>
        </nav>
      </div>
    </header>

    <main class="main-content">
      <RouterView v-slot="{ Component }">
        <Transition name="page" mode="out-in">
          <component :is="Component" :key="route.path" />
        </Transition>
      </RouterView>
    </main>

    <footer class="site-footer">
      <div class="footer-inner">
        <RouterLink class="footer-brand" to="/">CINESCOPE</RouterLink>
        <p>Historias para cada estado de ánimo.</p>
        <small>Este producto utiliza la API de TMDB y no está respaldado ni certificado por TMDB.</small>
      </div>
    </footer>
  </div>
</template>
