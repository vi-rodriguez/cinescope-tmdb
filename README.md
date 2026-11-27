# CineScope

Aplicación web para descubrir, buscar y explorar películas. Permite consultar información de diferentes títulos, conocer sus detalles, guardar favoritos y recibir recomendaciones mediante un asistente de inteligencia artificial.

## Integrantes

- Rodríguez Subia Victoria

## Tema elegido

El proyecto consiste en el desarrollo de una plataforma web de exploración de películas. Su objetivo es facilitar la búsqueda y el descubrimiento de películas mediante filtros, información detallada, una sección de favoritos y un asistente inteligente.

## API elegida

**The Movie Database (TMDB)**

Se utiliza la API de TMDB para obtener información actualizada sobre películas, imágenes, géneros, descripciones y otros datos relacionados.

Sitio oficial: https://www.themoviedb.org/

## Tecnologías utilizadas

- Vue 3
- Vite
- JavaScript
- HTML5
- CSS3
- Vue Router
- TMDB API
- Firebase AI Logic
- Gemini
- Firebase App Check
- reCAPTCHA Enterprise
- Firebase Hosting

## Funcionalidades

- Visualización de películas.
- Búsqueda por título.
- Exploración y filtrado por género.
- Consulta de información y detalles de cada película.
- Sección de películas favoritas.
- Guardado de favoritos mediante `localStorage`.
- CineBot, un asistente de inteligencia artificial que responde consultas y ofrece recomendaciones de películas.
- Diseño adaptable a computadoras, tablets y celulares.
- Mensajes de carga y error durante las consultas.

## Instalación y ejecución

Para ejecutar el proyecto localmente se necesita tener instalado Node.js.

1. Clonar el repositorio:

   ```bash
   git clone https://github.com/vi-rodriguez/cinescope-tmdb
   ```

2. Ingresar a la carpeta:

   ```bash
   cd cinescope-tmdb
   ```

3. Instalar las dependencias:

   ```bash
   npm install
   ```

4. Crear un archivo `.env` en la raíz del proyecto, tomando como referencia `.env.example`.

5. Completar las variables de entorno necesarias.

6. Iniciar el servidor de desarrollo:

   ```bash
   npm run dev
   ```

7. Abrir en el navegador la dirección local que indique Vite, normalmente `http://localhost:5173/`.

## Configuración de variables de entorno

Para utilizar los servicios externos, es necesario configurar las credenciales correspondientes en un archivo `.env`, ubicado en la raíz del proyecto.

Las variables utilizadas son:

```env
VITE_TMDB_ACCESS_TOKEN=TU_TOKEN_TMDB

VITE_FIREBASE_API_KEY=TU_API_KEY
VITE_FIREBASE_AUTH_DOMAIN=TU_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID=TU_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET=TU_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID=TU_SENDER_ID
VITE_FIREBASE_APP_ID=TU_APP_ID

VITE_FIREBASE_AI_MODEL=gemini-4-hydrogen

VITE_RECAPTCHA_V3_SITE_KEY=TU_SITE_KEY
VITE_FIREBASE_APPCHECK_DEBUG=false
```

Los valores deben reemplazarse por las credenciales correspondientes de TMDB y Firebase.

**Importante:** El archivo `.env` está excluido del repositorio mediante `.gitignore`. Para compartir la configuración se incluye `.env.example` con valores de ejemplo.

La variable `VITE_RECAPTCHA_V3_SITE_KEY` conserva ese nombre en el proyecto, aunque utiliza la clave pública del sitio registrada con reCAPTCHA Enterprise.

Para desarrollo local, App Check puede requerir configurar el modo de depuración y registrar el token correspondiente en Firebase Console.

## Inteligencia artificial

Se eligió **Gemini**, integrado mediante **Firebase AI Logic**.

Esta herramienta permite incorporar CineBot a la aplicación para que los usuarios puedan realizar consultas relacionadas con películas y recibir recomendaciones.

Para proteger las solicitudes se utiliza Firebase App Check con el proveedor reCAPTCHA Enterprise.

## Publicación en Firebase

El proyecto está publicado mediante Firebase Hosting.

**URL pública:**

https://cinescopedw.web.app

Para generar una nueva versión y publicarla:

```bash
npm run build
firebase deploy --only hosting
```

## Capturas de pantalla

### Versión de escritorio

![Escritorio 1](docs/capturas/escritorio-1.png)

![Escritorio 2](docs/capturas/escritorio-2.png)

![Escritorio 3](docs/capturas/escritorio-3.png)

![Escritorio 4](docs/capturas/escritorio-4.png)

### Versión móvil

![Móvil 1](docs/capturas/movil-1.png)

![Móvil 2](docs/capturas/movil-2.png)

![Móvil 3](docs/capturas/movil-3.png)

![Móvil 4](docs/capturas/movil-4.png)
