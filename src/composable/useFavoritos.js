import { ref } from 'vue'

const CLAVE = 'cinescope-favoritos'

function leerFavoritos() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE)) || []
  } catch {
    return []
  }
}

const favoritos = ref(typeof window !== 'undefined' ? leerFavoritos() : [])

function guardar() {
  localStorage.setItem(CLAVE, JSON.stringify(favoritos.value))
}

function esFavorito(id) {
  return favoritos.value.some((pelicula) => Number(pelicula.id) === Number(id))
}

function alternarFavorito(pelicula) {
  if (esFavorito(pelicula.id)) {
    favoritos.value = favoritos.value.filter((item) => Number(item.id) !== Number(pelicula.id))
  } else {
    favoritos.value.push(pelicula)
  }
  guardar()
}

function quitarFavorito(id) {
  favoritos.value = favoritos.value.filter((pelicula) => Number(pelicula.id) !== Number(id))
  guardar()
}

export function useFavoritos() {
  return { favoritos, esFavorito, alternarFavorito, quitarFavorito }
}
