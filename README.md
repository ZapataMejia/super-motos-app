# Taller de motos – App web

Aplicación para gestionar ingresos y seguimiento de motos en un taller. Un solo usuario (dueño), búsqueda por placa, historial por moto, dashboard y soporte offline.

## Documentación

- [Requisitos](docs/REQUISITOS.md) – Qué hace la app y restricciones
- [Stack y arquitectura](docs/STACK-Y-ARQUITECTURA.md) – Astro, Supabase, Netlify, PWA
- [Modelo de datos](docs/MODELO-DE-DATOS.md) – Tablas, flujos y cola offline

## Stack

- **Astro** + islas (React)
- **Tailwind CSS**
- **Supabase** (auth + PostgreSQL)
- **Netlify** (deploy)
- PWA + cola offline (IndexedDB)

## Desarrollo

```bash
npm install
npm run dev
```

## Build y deploy

```bash
npm run build
```

Despliegue en Netlify conectando el repo (build command: `npm run build`, publish: `dist`).

## Estilo

Interfaz minimalista y colores suaves; responsive (PC y móvil).
