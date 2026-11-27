<script setup>
import { computed } from 'vue'
import MovieCard from '../components/MovieCard.vue'
import { useFavoritos } from '../composable/useFavoritos.js'

const { favoritos, quitarFavorito } = useFavoritos()
const cantidad = computed(() => favoritos.value.length)
</script>

<template>
  <section class="favorites-page">
    <div class="page-intro">
      <span class="eyebrow">TU COLECCIÓN PERSONAL</span>
      <h1>Mi <em>lista.</em></h1>
      <p>Las historias que elegiste guardar, todas en un mismo lugar.</p>
    </div>

    <div class="favorites-toolbar">
      <span>{{ cantidad }} {{ cantidad === 1 ? 'película guardada' : 'películas guardadas' }}</span>
      <span class="favorites-heart">♥</span>
    </div>

    <div v-if="favoritos.length" class="favorites-grid">
      <TransitionGroup name="list" appear>
        <article v-for="pelicula in favoritos" :key="pelicula.id" class="favorite-item">
          <MovieCard :pelicula="pelicula" />
          <button
            type="button"
            class="remove-favorite"
            :aria-label="`Quitar ${pelicula.title} de mi lista`"
            @click="quitarFavorito(pelicula.id)"
          >
            × Quitar
          </button>
        </article>
      </TransitionGroup>
    </div>

    <div v-else class="state-card empty-favorites">
      <span class="empty-heart">♡</span>
      <h2>Tu lista está esperando su primera película</h2>
      <p>Cuando encuentres una historia que te guste, guardala desde su página de detalles.</p>
      <RouterLink class="button-primary" to="/">Explorar películas</RouterLink>
    </div>
  </section>
</template>
