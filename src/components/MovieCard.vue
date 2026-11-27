<script setup>
import { getImagen, getCalificacion } from '../services/tmdb.js'

defineProps({
  pelicula: { type: Object, required: true },
})
</script>

<template>
  <RouterLink class="movie-card" :to="`/detalle/${pelicula.id}`">
    <div class="movie-poster-wrap">
      <img
        v-if="pelicula.poster_path"
        class="movie-poster"
        :src="getImagen(pelicula.poster_path)"
        :alt="`Póster de ${pelicula.title || pelicula.original_title}`"
        loading="lazy"
      />
      <div v-else class="poster-placeholder">SIN PÓSTER</div>
      <span class="movie-rating">★ {{ getCalificacion(pelicula.vote_average) }}</span>
      <span class="movie-card-open">Ver película ↗</span>
    </div>
    <div class="movie-card-info">
      <h3>{{ pelicula.title || pelicula.original_title }}</h3>
      <p>{{ (pelicula.release_date || '').slice(0, 4) || 'Año sin datos' }}</p>
    </div>
  </RouterLink>
</template>
