import { initializeApp } from 'firebase/app'
import { getAI, getGenerativeModel, GoogleAIBackend } from 'firebase/ai'
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'firebase/app-check'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

const tieneConfigFirebase = Object.values(firebaseConfig).every(Boolean)
let modelo = null
let firebaseApp = null

if (tieneConfigFirebase) {
  firebaseApp = initializeApp(firebaseConfig)

  // En desarrollo local se habilita el token de depuración de App Check.
  // En producción se usa la misma clave pública de reCAPTCHA v3 sin modo debug.
  if (import.meta.env.DEV && import.meta.env.VITE_FIREBASE_APPCHECK_DEBUG === 'true') {
    self.FIREBASE_APPCHECK_DEBUG_TOKEN = true
  }

  const siteKey = import.meta.env.VITE_RECAPTCHA_V3_SITE_KEY
  if (siteKey) {
    initializeAppCheck(firebaseApp, {
      provider: new ReCaptchaEnterpriseProvider(siteKey),
      isTokenAutoRefreshEnabled: true,
    })
  }

  const ai = getAI(firebaseApp, { backend: new GoogleAIBackend() })
  modelo = getGenerativeModel(ai, {
    model: import.meta.env.VITE_FIREBASE_AI_MODEL || 'gemini-4-hydrogen',
  })
}

export const iaDisponible = Boolean(modelo)

export async function recomendarPeliculas(pedido, peliculas, favoritos) {
  if (!modelo) {
    throw new Error('Para activar el asistente, completá la configuración de Firebase y habilitá AI Logic. Encontrás los pasos en el README.')
  }

  const catalogo = [...peliculas, ...favoritos]
  const unicas = catalogo.filter((pelicula, index, lista) =>
    lista.findIndex((otra) => otra.id === pelicula.id) === index,
  )

  const contexto = unicas.slice(0, 35).map((pelicula) => ({
    id: pelicula.id,
    titulo: pelicula.title,
    sinopsis: pelicula.overview || 'Sin sinopsis disponible',
    generos: pelicula.genre_names || pelicula.genre_ids || [],
    puntuacion: pelicula.vote_average,
    estreno: pelicula.release_date,
  }))

  const prompt = `Sos CineBot, un asistente amable que recomienda películas en español rioplatense.
Usá exclusivamente el catálogo incluido abajo. No inventes películas ni datos.
Elegí hasta 3 opciones que coincidan con el pedido del usuario. Explicá brevemente por qué encajan y mencioná su título exacto.
Si ninguna película del catálogo sirve, decilo con honestidad y sugerí cambiar los filtros o cargar más resultados.

CATÁLOGO DISPONIBLE:
${JSON.stringify(contexto)}

PEDIDO DEL USUARIO:
${pedido}`

  try {
    const result = await modelo.generateContent(prompt)
    const respuesta = result.response.text()
    if (!respuesta) throw new Error('El asistente no devolvió una respuesta. Probá con otra consulta.')
    return respuesta
  } catch (error) {
    const mensaje = String(error?.message || '').toLowerCase()
    if (error?.code === 'resource-exhausted' || mensaje.includes('429') || mensaje.includes('quota') || mensaje.includes('resource_exhausted')) {
      throw new Error('Se alcanzó el límite de uso gratuito de Gemini por ahora. Esperá un rato y volvé a intentarlo.')
    }
    if (mensaje.includes('app check') || mensaje.includes('appcheck')) {
      throw new Error('Firebase App Check no autorizó la solicitud. Revisá la configuración de App Check indicada en el README.')
    }
    throw new Error('No se pudo conectar con el asistente. Revisá Firebase AI Logic y volvé a intentar.')
  }
}
