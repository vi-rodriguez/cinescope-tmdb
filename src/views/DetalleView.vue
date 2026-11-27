<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import MovieCard from '../components/MovieCard.vue'
import { useFavoritos } from '../composable/useFavoritos.js'
import { getDetallePelicula, getImagen, getCalificacion } from '../services/tmdb.js'

const route = useRoute()
const pelicula = ref(null)
const loading = ref(true)
const error = ref('')
let solicitudActiva
const { esFavorito, alternarFavorito } = useFavoritos()

const guardada = computed(() => pelicula.value ? esFavorito(pelicula.value.id) : false)
const trailer = computed(() => {
  const videos = pelicula.value?.videos?.results || []
  const video = videos.find((item) => item.site === 'YouTube' && item.type === 'Trailer')
    || videos.find((item) => item.site === 'YouTube')
  return video ? `https://www.youtube.com/watch?v=${video.key}` : ''
})
const duracion = computed(() => {
  const minutos = pelicula.value?.runtime
  if (!minutos) return 'No disponible'
  const horas = Math.floor(minutos / 60)
  const resto = minutos % 60
  return horas ? `${horas} h ${resto} min` : `${resto} min`
})

async function cargarDetalle() {
  solicitudActiva?.abort()
  const controller = new AbortController()
  solicitudActiva = controller
  loading.value = true
  error.value = ''
  pelicula.value = null

  try {
    pelicula.value = await getDetallePelicula(route.params.id, controller.signal)
  } catch (requestError) {
    if (requestError.name === 'AbortError') return
    error.value = requestError.message || 'No se pudo cargar el detalle de la película.'
  } finally {
    if (solicitudActiva === controller) {
      solicitudActiva = null
      loading.value = false
    }
  }
}

function alternarGuardado() {
  if (!pelicula.value) return
  const peliculaParaGuardar = {
    ...pelicula.value,
    genre_ids: (pelicula.value.genres || []).map((genero) => genero.id),
    genre_names: (pelicula.value.genres || []).map((genero) => genero.name),
  }
  alternarFavorito(peliculaParaGuardar)
}

function traducirEstado(estado) {
  const estados = {
    Released: 'Estrenada',
    'Post Production': 'Posproducción',
    'In Production': 'En producción',
    Planned: 'Planeada',
    Canceled: 'Cancelada',
    Rumored: 'Se rumorea',
  }
  return estados[estado] || estado || 'No disponible'
}

function fechaLarga(fecha) {
  if (!fecha) return 'Fecha no disponible'
  const date = new Date(`${fecha}T12:00:00`)
  return new Intl.DateTimeFormat('es-AR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

watch(() => route.params.id, cargarDetalle, { immediate: true })
onBeforeUnmount(() => solicitudActiva?.abort())
</script>

<template>
  <div v-if="loading" class="detail-loading">
    <div class="loading-spinner"></div>
    <p>Cargando información de la película…</p>
  </div>

  <section v-else-if="error || !pelicula" class="state-card detail-error" role="alert">
    <span class="state-icon">!</span>
    <h2>No pudimos abrir esta película</h2>
    <p>{{ error || 'No encontramos información para este título.' }}</p>
    <div class="state-actions">
      <button class="button-primary" type="button" @click="cargarDetalle">Reintentar</button>
      <RouterLink class="button-secondary" to="/">Volver al catálogo</RouterLink>
    </div>
  </section>

  <template v-else>
    <section
      class="detail-hero"
      :style="pelicula.backdrop_path ? { backgroundImage: `linear-gradient(90deg, #101018 7%, rgba(16,16,24,.9) 42%, rgba(16,16,24,.3)), linear-gradient(0deg, #101018 0%, transparent 60%), url('${getImagen(pelicula.backdrop_path, 'original')}')` } : {}"
    >
      <div class="detail-hero-inner">
        <RouterLink class="back-link" to="/">← Volver a explorar</RouterLink>
        <div class="detail-main">
          <div class="detail-poster-wrap">
            <img
              v-if="pelicula.poster_path"
              :src="getImagen(pelicula.poster_path, 'w500')"
              :alt="`Póster de ${pelicula.title}`"
              class="detail-poster"
            />
            <div v-else class="detail-poster poster-placeholder">SIN PÓSTER</div>
          </div>
          <div class="detail-copy">
            <span class="eyebrow">DETALLE DE PELÍCULA</span>
            <h1>{{ pelicula.title }}</h1>
            <p v-if="pelicula.tagline" class="detail-tagline">“{{ pelicula.tagline }}”</p>

            <div class="detail-meta">
              <span class="rating-pill">★ {{ getCalificacion(pelicula.vote_average) }} / 10</span>
              <span>{{ (pelicula.release_date || '').slice(0, 4) || 'Año no disponible' }}</span>
              <span>{{ duracion }}</span>
              <span v-if="pelicula.adult">+18</span>
            </div>

            <div class="genre-tags">
              <span v-for="genero in pelicula.genres" :key="genero.id">{{ genero.name }}</span>
            </div>

            <div class="detail-actions">
              <button class="button-primary favorite-action" type="button" @click="alternarGuardado">
                <span>{{ guardada ? '♥' : '♡' }}</span>
                {{ guardada ? 'En mi lista' : 'Agregar a mi lista' }}
              </button>
              <a v-if="trailer" class="button-outline" :href="trailer" target="_blank" rel="noreferrer">
                ▶ Ver tráiler
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="detail-content">
      <div class="detail-description">
        <span class="eyebrow">LA HISTORIA</span>
        <h2>Sinopsis</h2>
        <p>{{ pelicula.overview || 'Todavía no hay una sinopsis disponible en español para esta película.' }}</p>
      </div>

      <aside class="detail-facts">
        <div class="fact-item"><span>Fecha de estreno</span><strong>{{ fechaLarga(pelicula.release_date) }}</strong></div>
        <div class="fact-item"><span>Idioma original</span><strong>{{ (pelicula.original_language || '—').toUpperCase() }}</strong></div>
        <div class="fact-item"><span>Estado</span><strong>{{ traducirEstado(pelicula.status) }}</strong></div>
        <div class="fact-item"><span>Popularidad</span><strong>{{ Math.round(pelicula.popularity || 0).toLocaleString('es-AR') }}</strong></div>
      </aside>
    </section>

    <section v-if="pelicula.credits?.cast?.length" class="cast-section">
      <div class="section-heading">
        <div><span class="eyebrow">QUIÉNES ESTÁN</span><h2>Reparto principal</h2></div>
      </div>
      <div class="cast-list">
        <article v-for="persona in pelicula.credits.cast.slice(0, 8)" :key="persona.cast_id || persona.id" class="cast-person">
          <img
            v-if="persona.profile_path"
            :src="getImagen(persona.profile_path, 'w185')"
            :alt="`Foto de ${persona.name}`"
            loading="lazy"
          />
          <div v-else class="cast-placeholder">{{ persona.name?.slice(0, 1) || '?' }}</div>
          <strong>{{ persona.name }}</strong>
          <span>{{ persona.character || 'Reparto' }}</span>
        </article>
      </div>
    </section>

    <section v-if="pelicula.similar?.results?.length" class="similar-section">
      <div class="section-heading">
        <div><span class="eyebrow">SEGUÍ EXPLORANDO</span><h2>También te puede gustar</h2></div>
      </div>
      <div class="movie-grid">
        <MovieCard
          v-for="similar in pelicula.similar.results.slice(0, 5)"
          :key="similar.id"
          :pelicula="similar"
        />
      </div>
    </section>
  </template>
</template>
