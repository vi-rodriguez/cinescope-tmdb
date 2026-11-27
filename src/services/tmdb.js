const API_URL = 'https://api.themoviedb.org/3'
const ACCESS_TOKEN = import.meta.env.VITE_TMDB_ACCESS_TOKEN

async function solicitar(endpoint, signal) {
  if (!ACCESS_TOKEN || ACCESS_TOKEN === 'pega_tu_access_token_de_tmdb') {
    throw new Error('Falta configurar VITE_TMDB_ACCESS_TOKEN en el archivo .env.')
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    headers: {
      accept: 'application/json',
      Authorization: `Bearer ${ACCESS_TOKEN}`,
    },
    signal,
  })

  let data
  try {
    data = await response.json()
  } catch {
    throw new Error('TMDB devolvió una respuesta que no se pudo leer.')
  }

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('TMDB rechazó la credencial. Revisá el Access Token en tu archivo .env.')
    }
    if (response.status === 429) {
      throw new Error('TMDB recibió demasiadas solicitudes. Esperá un momento y volvé a intentar.')
    }
    throw new Error(data?.status_message || `Error al consultar TMDB (${response.status}).`)
  }

  return data
}

export function getTendencias(page = 1, signal) {
  return solicitar(`/trending/movie/week?language=es-AR&page=${page}`, signal)
}

export function buscarPeliculas(query, page = 1, signal) {
  const params = new URLSearchParams({
    query,
    include_adult: 'false',
    language: 'es-AR',
    page: String(page),
  })
  return solicitar(`/search/movie?${params}`, signal)
}

export function descubrirPorGenero(genreId, page = 1, signal) {
  const params = new URLSearchParams({
    with_genres: String(genreId),
    sort_by: 'popularity.desc',
    language: 'es-AR',
    page: String(page),
  })
  return solicitar(`/discover/movie?${params}`, signal)
}

export function getGeneros(signal) {
  return solicitar('/genre/movie/list?language=es-AR', signal)
}

export function getDetallePelicula(id, signal) {
  return solicitar(`/movie/${id}?language=es-AR&append_to_response=credits,videos,similar`, signal)
}

export function getImagen(ruta, medida = 'w500') {
  if (!ruta) return ''
  return `https://image.tmdb.org/t/p/${medida}${ruta}`
}

export function getCalificacion(valor) {
  return Number(valor || 0).toFixed(1)
}
