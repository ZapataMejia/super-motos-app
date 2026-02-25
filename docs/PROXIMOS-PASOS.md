# Próximos pasos de desarrollo

Orden sugerido para implementar la app después de tener la base documentada y el esqueleto Astro.

---

## 1. Supabase ✅

- Crear proyecto en [supabase.com](https://supabase.com) (plan gratis).
- Tablas y seed: **`supabase/schema.sql`** (motos, categorias_servicio, ingresos).
- Auth y “Recuperar contraseña”: *pendiente*.
- Variables: **`.env.example`** y **`docs/SUPABASE-SETUP.md`**. Cliente: **`src/lib/supabase.ts`** + tipos en `src/lib/types.ts` y `src/lib/database.types.ts`.

---

## 2. Flujo “Buscar por placa” ✅

- **BuscarPlacaFlow** en `/buscar`: busca por placa; si no existe → **FormRegistrarMoto**; si existe → ficha con “Dar ingreso” y “Ver historial”.

---

## 3. Formulario “Nuevo ingreso” ✅

- **FormNuevoIngreso** en `/ingresos/nuevo?moto_id=...`: categoría (lista + “Otra”), descripción, costos, estado, kilometraje. Guardar en `ingresos`.

---

## 4. Dashboard

- Ingresos de hoy y de la semana (consultas por `fecha_ingreso`).
- Motos “en taller”: ingresos con estado distinto de `entregado` (agrupar por moto si aplica).
- Últimos ingresos / últimas placas.
- Opcional: resumen por categoría de servicio.

---

## 5. Historial por placa ✅

- **`/historial?moto_id=...`**: **HistorialMoto** lista todos los ingresos de esa moto ordenados por fecha.
- Enlace “Ver historial” en la ficha de la moto (Buscar placa).

---

## 6. Exportar e imprimir ✅

- **PDF:** ficha de ingreso o historial (usar **Imprimir** del navegador → "Guardar como PDF").
- **Imprimir:** botón "Imprimir" en Historial; estilos `@media print` ocultan nav y pie.
- **Excel/CSV:** "Exportar CSV" en Historial (por placa) y en Dashboard (últimos ingresos).

---

## 7. Offline (PWA + cola)

- Configurar PWA (manifest + Service Worker) para que la app sea instalable y cacheable.
- Detección de conexión (online/offline); mostrar mensaje “Sin conexión”.
- Cola en IndexedDB (idb o Dexie): al crear/editar moto o ingreso sin conexión, guardar en la cola.
- Al volver online: sincronizar cola con Supabase (en orden) y limpiar o marcar como sincronizado.

---

## 8. Auth y recuperar contraseña

- Página de login (Supabase Auth).
- Ruta protegida: solo usuarios autenticados pueden ver dashboard, buscar, etc.
- Opcional: “¿Olvidaste tu contraseña?” usando el flujo de Supabase.

---

## 9. Ajustes finales

- Revisar responsive (móvil y PC).
- Probar en Netlify: conectar repo, build, revisar que las variables de entorno estén en el panel de Netlify.

---

*Ir tachando o actualizando este documento según se vaya implementando.*
