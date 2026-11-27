<script setup>
import { ref } from 'vue'
import { iaDisponible, recomendarPeliculas } from '../services/firebase.js'
import { useFavoritos } from '../composable/useFavoritos.js'

const props = defineProps({
  peliculas: { type: Array, default: () => [] },
})

const { favoritos } = useFavoritos()
const abierto = ref(false)
const consulta = ref('')
const cargando = ref(false)
const mensajes = ref([
  {
    role: 'assistant',
    content: '¡Hola! Soy CineBot. Contame qué tipo de película tenés ganas de ver y te recomiendo opciones del catálogo.',
  },
])
const error = ref('')

async function enviarConsulta() {
  const pedido = consulta.value.trim()
  if (!pedido || cargando.value) return

  mensajes.value.push({ role: 'user', content: pedido })
  consulta.value = ''
  error.value = ''
  cargando.value = true

  try {
    const respuesta = await recomendarPeliculas(pedido, props.peliculas, favoritos.value)
    mensajes.value.push({ role: 'assistant', content: respuesta })
  } catch (requestError) {
    error.value = requestError.message || 'No se pudo obtener una recomendación.'
  } finally {
    cargando.value = false
  }
}
</script>

<template>
  <div class="assistant-widget">
    <button
      v-if="!abierto"
      class="assistant-launcher"
      type="button"
      aria-label="Abrir CineBot, asistente de películas"
      @click="abierto = true"
    >
      <span class="assistant-spark">✦</span>
      <span>CineBot</span>
    </button>

    <section v-else class="assistant-panel" aria-label="Asistente de recomendaciones">
      <header class="assistant-header">
        <div>
          <span class="assistant-spark">✦</span>
          <strong>CineBot</strong>
          <small>Tu recomendador de películas</small>
        </div>
        <button class="assistant-close" type="button" aria-label="Cerrar asistente" @click="abierto = false">×</button>
      </header>

      <div class="assistant-status" :class="{ unavailable: !iaDisponible }">
        <span class="status-dot"></span>
        {{ iaDisponible ? 'Asistente conectado' : 'Falta configurar Firebase AI Logic' }}
      </div>

      <div class="assistant-messages" aria-live="polite">
        <div
          v-for="(mensaje, index) in mensajes"
          :key="index"
          class="assistant-message"
          :class="mensaje.role"
        >
          {{ mensaje.content }}
        </div>
        <div v-if="cargando" class="assistant-message assistant-loading">CineBot está pensando…</div>
      </div>

      <p v-if="error" class="assistant-error" role="alert">{{ error }}</p>

      <form class="assistant-form" @submit.prevent="enviarConsulta">
        <input
          v-model="consulta"
          type="text"
          maxlength="300"
          placeholder="Ej.: una comedia para ver hoy…"
          aria-label="Escribí qué película estás buscando"
          :disabled="!iaDisponible || cargando"
        />
        <button type="submit" :disabled="!consulta.trim() || !iaDisponible || cargando" aria-label="Enviar consulta">➜</button>
      </form>
      <p class="assistant-note">Las recomendaciones se basan en las películas cargadas y tus favoritos.</p>
    </section>
  </div>
</template>
