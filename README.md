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
El pie de página muestra si el backend está conectado.

## Estructura (`src/app`)

- `core` – servicios compartidos (llamadas al backend)
- `pages` – páginas enrutadas (`inicio`)
