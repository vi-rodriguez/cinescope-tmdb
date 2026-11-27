<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import MovieCard from '../components/MovieCard.vue'
import Recomendador from '../components/Recomendador.vue'
import { buscarPeliculas, descubrirPorGenero, getGeneros, getTendencias } from '../services/tmdb.js'

const route = useRoute()
const router = useRouter()
const busqueda = ref(typeof route.query.q === 'string' ? route.query.q : '')
const generoSeleccionado = ref(typeof route.query.genero === 'string' ? route.query.genero : '')
const peliculas = ref([])
const generos = ref([])
const loading = ref(false)
const loadingGeneros = ref(false)
const errorGeneros = ref('')
const error = ref('')
const pagina = ref(Number(route.query.page) || 1)
const totalPaginas = ref(1)
const totalResultados = ref(0)
const tituloSeccion = computed(() => {
  if (busqueda.value.trim()) return `Resultados para “${busqueda.value.trim()}”`
  if (generoSeleccionado.value) return 'Películas por género'
  return 'Tendencias de la semana'
})

// computed: cuando la búsqueda y el género están combinados, filtra los resultados cargados.
const peliculasFiltradas = computed(() => {
  if (!generoSeleccionado.value) return peliculas.value
  return peliculas.value.filter((pelicula) =>
    (pelicula.genre_ids || []).map(String).includes(String(generoSeleccionado.value)),
  )
})

let temporizadorBusqueda
let solicitudActiva
let actualizandoDesdeUrl = false
let vistaMontada = false

async function cargarPeliculas() {
  solicitudActiva?.abort()
  const controller = new AbortController()
  solicitudActiva = controller
  loading.value = true
  error.value = ''

  try {
    let data
    const texto = busqueda.value.trim()

    if (texto) {
      data = await buscarPeliculas(texto, pagina.value, controller.signal)
    } else if (generoSeleccionado.value) {
      data = await descubrirPorGenero(generoSeleccionado.value, pagina.value, controller.signal)
    } else {
      data = await getTendencias(pagina.value, controller.signal)
    }

    if (!Array.isArray(data?.results)) {
      throw new Error('TMDB no devolvió una lista de películas válida.')
    }

    peliculas.value = data.results
    totalPaginas.value = Math.max(1, Math.min(data.total_pages || 1, 500))
    totalResultados.value = data.total_results || 0
  } catch (requestError) {
    if (requestError.name === 'AbortError') return
    peliculas.value = []
    totalPaginas.value = 1
    totalResultados.value = 0
    error.value = requestError.message || 'Ocurrió un error al cargar las películas.'
  } finally {
    if (solicitudActiva === controller) {
      solicitudActiva = null
      loading.value = false
    }
  }
}

async function cargarGeneros() {
  loadingGeneros.value = true
  errorGeneros.value = ''
  try {
    const data = await getGeneros()
    generos.value = data.genres || []
  } catch (requestError) {
    // La lista principal sigue funcionando aunque falle la carga de géneros.
    generos.value = []
    errorGeneros.value = requestError.message || 'No se pudieron cargar los géneros.'
  } finally {
    loadingGeneros.value = false
  }
}

// watch: la URL es la fuente de verdad para recuperar búsqueda, género y página.
watch(
  () => [route.query.q, route.query.genero, route.query.page],
  async ([q, genero, page]) => {
    actualizandoDesdeUrl = true
    busqueda.value = typeof q === 'string' ? q : ''
    generoSeleccionado.value = typeof genero === 'string' ? genero : ''
    pagina.value = Math.max(1, Number(page) || 1)
    actualizandoDesdeUrl = false
    if (vistaMontada) await cargarPeliculas()
  },
  { immediate: true },
)

// Debounce: espera a que el usuario termine de escribir antes de consultar la API.
watch([busqueda, generoSeleccionado], () => {
  if (actualizandoDesdeUrl) return
  clearTimeout(temporizadorBusqueda)
  temporizadorBusqueda = setTimeout(() => {
    const query = {}
    if (busqueda.value.trim()) query.q = busqueda.value.trim()
    if (generoSeleccionado.value) query.genero = generoSeleccionado.value
    router.replace({ name: 'inicio', query })
  }, 450)
}, { flush: 'sync' })

function enviarBusqueda() {
  clearTimeout(temporizadorBusqueda)
  const query = {}
  if (busqueda.value.trim()) query.q = busqueda.value.trim()
  if (generoSeleccionado.value) query.genero = generoSeleccionado.value
  router.push({ name: 'inicio', query })
}

function cambiarPagina(nuevaPagina) {
  if (nuevaPagina < 1 || nuevaPagina > totalPaginas.value || loading.value) return
  router.push({
    name: 'inicio',
    query: {
      ...(busqueda.value.trim() ? { q: busqueda.value.trim() } : {}),
      ...(generoSeleccionado.value ? { genero: generoSeleccionado.value } : {}),
      page: String(nuevaPagina),
    },
  })
}

function limpiarFiltros() {
  busqueda.value = ''
  generoSeleccionado.value = ''
  clearTimeout(temporizadorBusqueda)
  router.push({ name: 'inicio' })
}

onMounted(() => {
  vistaMontada = true
  cargarGeneros()
  cargarPeliculas()
})
onBeforeUnmount(() => {
  clearTimeout(temporizadorBusqueda)
  solicitudActiva?.abort()
})
</script>

<template>
  <section class="hero-section">
    <div class="hero-copy">
      <span class="eyebrow"><span class="eyebrow-line"></span> TU PRÓXIMA HISTORIA EMPIEZA ACÁ</span>
      <h1>El cine que<br /><em>te encuentra.</em></h1>
      <p>Explorá miles de películas, descubrí nuevas historias y armá una lista con las que no te querés perder.</p>

      <form class="search-form" role="search" @submit.prevent="enviarBusqueda">
        <span class="search-icon" aria-hidden="true">⌕</span>
        <input
          v-model="busqueda"
          type="search"
          placeholder="Buscá una película…"
          aria-label="Buscar película por título"
          maxlength="100"
        />
        <button type="submit">Buscar</button>
      </form>
      <div class="hero-hint">Probá con el nombre de una película, una saga o un título original.</div>
    </div>
    <div class="hero-art" aria-hidden="true">
      <div class="art-circle"></div>
      <div class="art-ticket"><span>✦</span><b>CINE</b><small>UNA HISTORIA<br />POR DESCUBRIR</small><i>ADMIT ONE</i></div>
      <div class="art-orbit orbit-one"></div>
      <div class="art-orbit orbit-two"></div>
      <span class="art-star star-one">✦</span>
      <span class="art-star star-two">✧</span>
    </div>
  </section>

  <section class="catalog-section" aria-labelledby="catalog-title">
    <div class="section-heading">
      <div>
        <span class="eyebrow">EXPLORÁ EL CATÁLOGO</span>
        <h2 id="catalog-title">{{ tituloSeccion }}</h2>
        <p v-if="!loading && !error" class="results-count">
          {{ generoSeleccionado ? peliculasFiltradas.length : totalResultados.toLocaleString('es-AR') }} {{ generoSeleccionado ? 'películas en esta página' : 'películas encontradas' }}
        </p>
      </div>
      <label class="genre-filter">
        <span>Género</span>
        <select v-model="generoSeleccionado" :disabled="loadingGeneros" aria-label="Filtrar por género">
          <option value="">Todos los géneros</option>
          <option v-for="genero in generos" :key="genero.id" :value="String(genero.id)">
            {{ genero.name }}
          </option>
        </select>
      </label>
    </div>
    <p v-if="errorGeneros && !error" class="genre-error" role="alert">{{ errorGeneros }} <button type="button" @click="cargarGeneros">Volver a intentar</button></p>

    <div v-if="loading" class="movie-grid" aria-label="Cargando películas" aria-live="polite">
      <div v-for="n in 8" :key="n" class="movie-skeleton">
        <div class="skeleton-poster"></div>
        <div class="skeleton-line"></div>
        <div class="skeleton-short"></div>
      </div>
    </div>

    <div v-else-if="error" class="state-card error-state" role="alert">
      <span class="state-icon">!</span>
      <h3>No pudimos cargar las películas</h3>
      <p>{{ error }}</p>
      <button class="button-primary" type="button" @click="cargarPeliculas">Reintentar</button>
    </div>

    <div v-else-if="!peliculasFiltradas.length" class="state-card">
      <span class="state-icon">⌕</span>
      <h3>No encontramos películas</h3>
      <p>Probá con otro título o quitá algún filtro para ampliar la búsqueda.</p>
      <button class="button-secondary" type="button" @click="limpiarFiltros">Limpiar filtros</button>
    </div>

    <div v-else class="movie-grid">
      <MovieCard v-for="pelicula in peliculasFiltradas" :key="pelicula.id" :pelicula="pelicula" />
    </div>

    <nav v-if="!loading && !error && totalPaginas > 1" class="pagination" aria-label="Paginación de películas">
      <button type="button" :disabled="pagina <= 1" @click="cambiarPagina(pagina - 1)">← Anterior</button>
      <span>Página <strong>{{ pagina }}</strong> de {{ totalPaginas }}</span>
      <button type="button" :disabled="pagina >= totalPaginas" @click="cambiarPagina(pagina + 1)">Siguiente →</button>
    </nav>
  </section>

  <section class="ai-promo">
    <div class="ai-promo-icon">✦</div>
    <div>
      <span class="eyebrow">RECOMENDACIONES CON IA</span>
      <h2>¿No sabés qué mirar?</h2>
      <p>Contale a CineBot qué tenés ganas de ver y encontrá una película que vaya con tu momento.</p>
    </div>
    <span class="ai-promo-arrow">↘</span>
  </section>

  <Recomendador :peliculas="peliculasFiltradas" />
</template>
