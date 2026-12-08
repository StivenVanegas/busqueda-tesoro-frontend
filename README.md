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
El encabezado muestra el servidor de Minecraft al estilo de la lista de multijugador del juego:
ícono, nombre, descripción con colores y jugadores conectados. Se actualiza cada minuto.

## Flujo

1. **`/ingresar`**: el jugador escribe su nombre de Minecraft. El backend lo valida con Mojang.
   El jugador (UUID y nombre) queda guardado en el navegador (`localStorage`), así que no
   tiene que volver a escribirlo. No hay contraseñas: "No soy yo" permite cambiar de jugador.
2. **`/`**: muestra la pista actual, el progreso (X / N pistas) y el campo para la siguiente
   palabra clave. Las pistas anteriores quedan en un historial desplegable.

## Estructura (`src/app`)

- `core` – API del backend, sesión del jugador, guards de rutas, modelos y manejo de errores
- `pages/ingresar` – ingreso con el nombre de Minecraft
- `pages/inicio` – la búsqueda: pista actual, progreso y palabras clave
- `pages/_formularios.scss` – estilos compartidos de tarjetas y formularios
