# CineScope — Explorador de películas

Aplicación web desarrollada para el Segundo Parcial. Permite explorar y buscar películas, consultar sus detalles, filtrar por género, guardar favoritos y recibir recomendaciones mediante inteligencia artificial.

## Datos del trabajo

- **Integrantes:** completar con los nombres del grupo.
- **Tema:** películas / cine.
- **API pública:** [The Movie Database (TMDB)](https://developer.themoviedb.org/docs).
- **Framework:** Vue 3.
- **Herramienta de desarrollo:** Vite.
- **Navegación:** Vue Router.
- **Almacenamiento de favoritos:** localStorage.
- **Inteligencia artificial:** Gemini mediante Firebase AI Logic (proveedor Gemini Developer API).
- **Hosting:** Firebase Hosting.

## Requisitos

- Node.js 22.12 o superior.
- npm.
- Una cuenta gratuita de TMDB para generar el API Read Access Token.
- Un proyecto Firebase para activar Gemini y publicar la aplicación.

## Instalación y ejecución

1. Descargá o cloná el repositorio.
2. Abrí una terminal en la carpeta del proyecto.
3. Instalá las dependencias:

   ```bash
   npm install
   ```

4. Creá el archivo `.env` copiando `.env.example`.
5. Completá las variables de TMDB y Firebase indicadas más abajo.
6. Iniciá el servidor de desarrollo:

   ```bash
   npm run dev
   ```

7. Abrí en el navegador la dirección que muestra Vite (normalmente `http://localhost:5173`).

Para generar la versión de producción:

```bash
npm run build
```

Para probar esa versión localmente:

```bash
npm run preview
```

## Configuración de TMDB

1. Creá una cuenta en [The Movie Database](https://www.themoviedb.org/).
2. Entrá a la configuración de tu cuenta y luego a la sección **API**.
3. Solicitá acceso para uso de desarrollador y copiá el **API Read Access Token**.
4. Pegalo en el archivo `.env`:

   ```env
   VITE_TMDB_ACCESS_TOKEN=TU_API_READ_ACCESS_TOKEN
   ```

La aplicación utiliza el token como `Authorization: Bearer ...` en las solicitudes a la API. No subas el archivo `.env` a GitHub. Como esta entrega es una aplicación frontend, el token usado por el navegador puede observarse en las herramientas de desarrollo; para un servicio público con requisitos de seguridad más altos conviene trasladar las solicitudes a un backend.

### Endpoints utilizados

- `/trending/movie/week`: tendencias semanales para la portada.
- `/search/movie`: búsqueda por título.
- `/discover/movie`: listado filtrado por género.
- `/genre/movie/list`: listado de géneros.
- `/movie/{movie_id}`: detalle de una película.
- `append_to_response=credits,videos,similar`: reparto, tráileres y películas similares en la pantalla de detalle.

Las solicitudes usan el idioma `es-AR`. Las imágenes se muestran desde el servicio de imágenes de TMDB.

## Configuración de Firebase AI Logic (Gemini)

El asistente CineBot usa Firebase AI Logic para recomendar títulos a partir de las películas que ya están cargadas en la aplicación y de la lista de favoritos. No se incluye una API key de Gemini en el código.

1. Entrá a [Firebase Console](https://console.firebase.google.com/) y creá un proyecto.
2. En la configuración del proyecto, registrá una aplicación web y copiá los datos de configuración de Firebase.
3. En Firebase Console, abrí **AI Services → AI Logic** y seleccioná **Get started**.
4. Elegí **Gemini Developer API** como proveedor. Es la opción recomendada por la guía oficial para empezar sin configurar facturación de Vertex AI.
5. Completá la configuración y habilitá Firebase AI Logic.
6. Copiá los datos de la aplicación web en el archivo `.env`:

   ```env
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_STORAGE_BUCKET=...
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   VITE_FIREBASE_AI_MODEL=gemini-4-hydrogen
   ```

   El modelo se puede cambiar con `VITE_FIREBASE_AI_MODEL` si Firebase AI Logic habilita otro modelo para el proyecto.

### App Check en desarrollo local y producción

Firebase AI Logic exige App Check para proteger las solicitudes a Gemini. El proyecto está preparado para usar reCAPTCHA v3 tanto en `localhost` como en el sitio publicado.

1. En [Google reCAPTCHA Admin](https://www.google.com/recaptcha/admin/create), registrá un sitio nuevo y elegí **reCAPTCHA v3**. Como dominio, agregá el dominio de Hosting que vas a usar (`ID_DEL_PROYECTO.web.app`). No agregues `localhost`: para probar localmente se usa el token de depuración de Firebase.
2. En Firebase Console, entrá en **Security → App Check → Apps**, registrá la aplicación web con el proveedor **reCAPTCHA v3** y completá la clave secreta que te dio reCAPTCHA.
3. Copiá la **site key** (clave del sitio, no la secreta) y pegala en `.env` en `VITE_RECAPTCHA_V3_SITE_KEY`.
4. Para probar desde tu computadora, dejá `VITE_FIREBASE_APPCHECK_DEBUG=true` en `.env`, reiniciá `npm run dev` y abrí la consola del navegador (F12 → Console). Firebase va a mostrar un mensaje `AppCheck debug token: ...`.
5. En Firebase Console, en **App Check → Apps**, abrí el menú de la aplicación web y elegí **Manage debug tokens**. Registrá ahí el token que apareció en la consola. No lo compartas ni lo subas a GitHub.
6. Volvé a cargar la web y probá CineBot. Para el sitio publicado se usa reCAPTCHA v3 normal; el modo debug solo se activa cuando Vite está en desarrollo.

El código inicializa App Check también en producción cuando existe `VITE_RECAPTCHA_V3_SITE_KEY`. Para publicar, conservá esa variable en `.env` y dejá `VITE_FIREBASE_APPCHECK_DEBUG=false`. No publiques un token de depuración.

La guía oficial advierte que no se debe agregar `localhost` a los dominios permitidos de reCAPTCHA; se debe usar el proveedor debug para desarrollo local. Si se alcanza la cuota gratuita de Gemini, CineBot muestra un mensaje para volver a intentar más tarde.

## Firebase Hosting

El archivo `firebase.json` ya incluye la carpeta `dist` como destino y una regla rewrite hacia `index.html`. Esa regla permite recargar directamente rutas como `/detalle/123` o `/favoritos` sin recibir un error 404 del servidor.

1. Instalá Firebase CLI si todavía no lo tenés:

   ```bash
   npm install -g firebase-tools
   ```

2. Iniciá sesión:

   ```bash
   firebase login
   ```

3. En `.firebaserc`, reemplazá `REEMPLAZAR_POR_ID_DEL_PROYECTO` por el ID de tu proyecto Firebase. También podés ejecutar `firebase use --add` para vincularlo.
4. Generá la versión de producción:

   ```bash
   npm run build
   ```

5. Publicá:

   ```bash
   firebase deploy --only hosting
   ```

6. Copiá la URL pública que devuelve Firebase y completá este README:

   **URL pública de Firebase:** pegar aquí la URL real del proyecto publicado.

> La URL pública no puede completarse hasta que el grupo publique el proyecto en su propia cuenta de Firebase.

## Funcionalidades implementadas

- Portada con películas en tendencia obtenidas con `fetch`.
- Búsqueda por título en TMDB con debounce.
- Filtro por género y combinación de búsqueda + género.
- Paginación de los resultados.
- Query params (`q`, `genero` y `page`) para conservar la búsqueda, los filtros y la página al recargar o compartir la URL.
- Ruta propia `/detalle/:id` con sinopsis, póster, géneros, puntuación, fecha, duración, reparto, tráiler y películas similares.
- Favoritos en `localStorage` y ruta `/favoritos` para listarlos y quitarlos.
- Animación con `<TransitionGroup>` al quitar favoritos.
- Estados de carga, error, reintento y resultados vacíos en las vistas que consultan datos.
- Interfaz responsive mobile first, adaptada a 375 px y escritorio.
- Enlaces activos en la navegación y transiciones entre rutas con `<Transition>`.
- Ruta no encontrada que redirige al inicio.
- Uso de `computed`, `watch`, `onMounted` y debounce.
- Asistente CineBot con Gemini por medio de Firebase AI Logic. Usa como contexto el catálogo cargado y los favoritos.

## Correspondencia con la consigna del parcial

| Consigna | Cómo se resuelve en CineScope |
|---|---|
| 1. Listado inicial con `fetch` | `HomeView.vue` carga tendencias semanales desde TMDB. |
| 2. Búsqueda por título | Buscador de la portada conectado a `/search/movie`. |
| 3. Detalle en `/detalle/:id` | `DetalleView.vue` consulta los datos completos de cada película. |
| 4. Filtro por categoría o género | Selector de géneros que consulta TMDB y filtra resultados combinados. |
| 5. Favoritos y ruta `/favoritos` | `useFavoritos.js` guarda y elimina películas con `localStorage`. |
| 6. Diseño mobile first | Hoja `styles.css` con ajustes responsive para móvil, tablet y escritorio. |
| 7. Carga, error y reintento | Estados en portada, carga de géneros, detalle y CineBot. |
| 8. Firebase Hosting | `firebase.json` configura `dist` y el rewrite para las rutas SPA. |
| 9. Inteligencia artificial | CineBot usa Firebase AI Logic y Gemini con contexto del catálogo y favoritos. |
| 10. Vue Router avanzado | Query params, rutas desconocidas, enlaces activos y transición entre vistas. |
| 11. Vue y paginación | `computed`, `watch`, `onMounted`, debounce de 450 ms y paginación. |
| 12. Animación de favoritos | `<TransitionGroup>` anima el agregado o la eliminación de tarjetas. |

## Capturas para la entrega

Agregar las capturas reales del proyecto una vez configuradas las credenciales y ejecutada la aplicación:

- `docs/capturas/escritorio.png` — pantalla de inicio a 1366 px o más.
- `docs/capturas/movil.png` — pantalla de inicio a 375 px.

Se pueden tomar desde las herramientas de desarrollo del navegador, usando el modo dispositivo para la captura móvil. No se incluyen capturas simuladas porque deben corresponder a la versión final que publique el grupo.

## Fuentes y documentación

- [Documentación oficial de TMDB](https://developer.themoviedb.org/docs)
- [Autenticación de TMDB](https://developer.themoviedb.org/docs/authentication-application)
- [Búsqueda y consulta de detalles de TMDB](https://developer.themoviedb.org/docs/search-and-query-for-details)
- [Documentación de Vue 3](https://vuejs.org/guide/introduction.html)
- [Documentación de Vue Router](https://router.vuejs.org/)
- [Firebase AI Logic — guía de inicio](https://firebase.google.com/docs/ai-logic/get-started)
- [Firebase Hosting](https://firebase.google.com/docs/hosting)

---

Este producto utiliza la API de TMDB, pero no está respaldado ni certificado por TMDB.
