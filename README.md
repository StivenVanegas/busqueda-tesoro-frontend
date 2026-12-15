# Búsqueda del Tesoro – Frontend

Parte de la **Búsqueda del Tesoro – Minecraft**: página web donde los jugadores ingresan las palabras clave que encuentran explorando el mundo y reciben el mensaje con la siguiente pista.

Aplicación web en Angular 22. Consume la API del backend (Spring Boot), que vive en otro repositorio y debe estar corriendo en el puerto 8080.

Requisitos: **Node 24 LTS** y Angular CLI 22.

```powershell
npm install                    # solo la primera vez
npm start                      # http://localhost:4200
npm test                       # pruebas unitarias (Vitest)
npm run build                  # compila a dist/frontend
```

En desarrollo, `proxy.conf.json` redirige `/api/**` a `http://localhost:8080`, así que
el frontend llama a rutas relativas (`/api/...`) y no hay problemas de CORS.
El encabezado tiene dos tarjetas que se consultan al abrir la página y otra vez solo si el jugador
vuelve a la pestaña después de 5 minutos (no se consultan sin parar, para ahorrar peticiones al backend):

- **Servidor de Minecraft**, al estilo de la lista de multijugador: ícono, nombre, descripción con colores y jugadores conectados.
- **Canal de Twitch**: foto, nombre, si está en vivo u offline, y el título y juego del stream (o del último stream si está offline). En vivo también muestra los espectadores. Lleva al canal.

## Flujo

1. **`/ingresar`**: el jugador escribe su nombre de Minecraft. El backend lo valida con Mojang.
   El jugador (UUID y nombre) queda guardado en el navegador (`localStorage`), así que no
   tiene que volver a escribirlo. No hay contraseñas: "No soy yo" permite cambiar de jugador.
2. **`/`**: muestra la pista actual, el progreso (X / N pistas) y el campo para la siguiente
   palabra clave. El campo solo acepta letras (con tildes y ñ): números, espacios y símbolos se
   quitan al escribir o pegar. Las pistas anteriores quedan en un historial desplegable. Debajo del campo se
   ven los intentos que quedan antes de la penalización; si el jugador está penalizado, el campo
   se reemplaza por una cuenta regresiva y vuelve a aparecer cuando termina.

3. **`/ranking`** (pestaña *Ranking*, pública): top 10 de jugadores. Cada uno tiene un stepper con un
   paso por pista: los resueltos en verde y el siguiente resaltado. Si el jugador que mira la página
   no está en el top, aparece al final con su puesto real. Se actualiza cada 30 s mientras la
   pestaña está visible (oculta o minimizada no consulta).

4. **`/penalizacion`** (pestaña *Penalización*, pública): jugadores penalizados ahora, con su
   cuenta regresiva, y jugadores con al menos un error (p. ej. 2 / 3). Se actualiza cada 30 s
   mientras la pestaña está visible.

5. **`/reglas`** (pestaña *Reglas*, pública): reglas del evento agrupadas por sección.
   Para cambiarlas, edita `src/app/pages/reglas/reglas.datos.ts`; la numeración es automática.

## Desplegar en Vercel

Publicado en <https://busqueda-tesoro-qt.vercel.app>. La configuración está en `vercel.json`:

- compila con `npm run build` y publica `dist/frontend/browser`;
- reenvía `/api/*` al backend en Render (lo mismo que hace `proxy.conf.json` en desarrollo), así el
  navegador solo habla con Vercel y no hace falta CORS;
- cualquier otra ruta sirve `index.html`, para que `/ranking` o `/reglas` funcionen al recargar.

Si cambia la URL del backend en Render, actualízala en `vercel.json`.

## Estructura (`src/app`)

- `core` – API del backend, sesión del jugador, guards de rutas, modelos, consultas periódicas y manejo de errores
- `encabezado` – tarjetas del servidor de Minecraft y de Twitch
- `pages/ingresar` – ingreso con el nombre de Minecraft
- `pages/inicio` – la búsqueda: pista actual, progreso y palabras clave
- `pages/ranking` – top 10 con el avance de cada jugador
- `pages/penalizacion` – jugadores penalizados y con errores
- `pages/reglas` – reglas del evento (contenido en `reglas.datos.ts`)
- `pages/_formularios.scss` – estilos compartidos de tarjetas y formularios
