# Super Motos de Occidente

Aplicación web para gestionar ingresos, inventario de repuestos y seguimiento de motos en un taller mecánico. Un solo usuario (dueño del taller), búsqueda por placa, historial por moto, dashboard, facturas y órdenes de trabajo en PDF.

---

## Documentación

- **[CLAUDE.md](CLAUDE.md)** – Contexto del proyecto para asistentes de código: de qué va el taller, cliente, objetivo, stack y decisiones.
- **[docs/INDICE.md](docs/INDICE.md)** – Índice de toda la documentación en `docs/`.

### Documentos principales en `docs/`

| Documento | Contenido |
|-----------|------------|
| [PROYECTO.md](docs/PROYECTO.md) | Objetivo, cliente, alcance y principios del producto. |
| [REQUISITOS.md](docs/REQUISITOS.md) | Requisitos originales (usuarios, flujos, dashboard, estilo). |
| [STACK-Y-ARQUITECTURA.md](docs/STACK-Y-ARQUITECTURA.md) | Astro, Tailwind, Supabase, Netlify. |
| [MODELO-DE-DATOS.md](docs/MODELO-DE-DATOS.md) | Tablas y flujos de datos. |
| [SUPABASE-SETUP.md](docs/SUPABASE-SETUP.md) | Configuración de Supabase y variables de entorno. |
| [DEPLOY-NETLIFY.md](docs/DEPLOY-NETLIFY.md) | Despliegue en Netlify y variables para la base de datos. |
| [MEJORAS-FUTURAS.md](docs/MEJORAS-FUTURAS.md) | Ideas de mejoras al producto. |

---

## Stack

- **Astro** + islas React
- **Tailwind CSS**
- **Supabase** (Auth + PostgreSQL)
- **Netlify** (deploy)
- **jsPDF** (facturas y órdenes de trabajo)

---

## Desarrollo

```bash
npm install
npm run dev
```

Abrir la URL que indique el servidor (p. ej. `http://localhost:4321`). Variables de entorno en `.env` (ver `.env.example` y [SUPABASE-SETUP.md](docs/SUPABASE-SETUP.md)).

## Build y tests

```bash
npm run build    # Genera dist/
npm test         # Vitest + React Testing Library
npm run test:run # Tests una sola vez
```

## Deploy

Conectar el repositorio a Netlify. Build: `npm run build`, publicar: `dist`. Configurar en Netlify las variables `PUBLIC_SUPABASE_URL` y `PUBLIC_SUPABASE_ANON_KEY`. Ver [DEPLOY-NETLIFY.md](docs/DEPLOY-NETLIFY.md).

---

## Estilo

Interfaz minimalista, colores suaves; diseño responsive (PC y móvil).
