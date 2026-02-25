# Stack técnico y arquitectura

Recomendación pensada en: gratis, fácil de mantener, un solo usuario, ~30 motos/mes, y soporte offline.

---

## Stack propuesto

| Capa | Tecnología | Motivo |
|------|------------|--------|
| **Frontend** | Astro + islas (React o Vue) | Astro pedido; islas para formularios, búsqueda y dashboard interactivos. |
| **Estilos** | Tailwind CSS | Rápido, minimalista, colores suaves fáciles de definir. |
| **Hosting** | Netlify | Gratis, despliegue desde Git, ya lo usas. |
| **Base de datos** | Supabase (PostgreSQL) | Plan gratis generoso; auth incluido; API REST y Realtime. |
| **Auth** | Supabase Auth | Gratis; recuperar contraseña incluido. |
| **Offline** | PWA + Service Worker + IndexedDB | Guardar operaciones pendientes offline y sincronizar al volver online. |

Todo el stack tiene plan gratuito suficiente para este uso.

---

## Alternativas consideradas

- **Vercel / Cloudflare Pages:** igualmente válidos para Astro; Netlify se mantiene por preferencia.
- **Firebase:** otra opción gratis; elegimos Supabase por SQL y por ser más sencillo para reportes y exportar.
- **Base de datos solo local (IndexedDB):** permitiría offline total pero sin backup en la nube ni uso desde otro dispositivo; no recomendado como única base.

---

## Offline: cómo lo abordamos

1. **PWA:** la app se puede “instalar” y abrir sin depender del navegador.
2. **Service Worker:** cache de la app y detección de conexión (online/offline).
3. **Cola de sincronización:** cuando no hay internet, las altas/ediciones se guardan en **IndexedDB** (cola de operaciones pendientes).
4. **Al volver online:** se envían esas operaciones a Supabase y se vacía la cola. Opcional: indicador “Sincronizando…” / “Sin conexión”.

Librerías que pueden ayudar (todas en entorno gratuito):

- **idb** o **Dexie.js** para IndexedDB sencillo.
- **Workbox** (opcional) para el Service Worker y cache.

---

## Responsive

- Diseño mobile-first o al menos adaptable: mismo código para PC y celular, con breakpoints en Tailwind (p. ej. `md:`, `lg:`).

---

## Exportación (PDF / Excel)

- **PDF:** generación en el navegador (ej. **jsPDF** o **window.print()** con CSS de impresión) para fichas o historial por moto.
- **Excel:** exportar tablas a **CSV** (descargable como .csv y abrible en Excel) sin servicios de pago.

---

## Resumen de dependencias (idea inicial)

- `astro`
- `@astrojs/react` o `@astrojs/vue` (islas)
- `tailwindcss`
- `@supabase/supabase-js`
- `idb` o `dexie` (cola offline)
- Opcional: `jspdf` (PDF), Workbox (SW)

---

*Se puede ajustar según lo que prefieras para islas (React vs Vue) y nombres de librerías concretas.*
