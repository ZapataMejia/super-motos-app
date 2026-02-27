# Contexto del proyecto – Super Motos de Occidente

Este documento da contexto a asistentes de código (p. ej. Claude) sobre el proyecto: qué es, para quién es, qué hace y cómo está organizado.

---

## ¿De qué va el proyecto?

**Super Motos de Occidente** es una aplicación web para gestionar un **taller mecánico de motocicletas** en Pereira (Risaralda, Colombia). El objetivo es que el dueño del taller pueda:

- Buscar motos por **placa**, registrar nuevas si no existen, y dar **ingreso** (orden de trabajo).
- Llevar el **historial** de cada moto (ingresos, reparaciones, costos).
- Gestionar **inventario de repuestos** (alta, edición, stock) y asignar repuestos a cada ingreso (descuento de stock).
- Registrar **mano de obra** y **costos reales**, dar **salida** al vehículo y generar **factura PDF** y **orden de trabajo PDF**.
- Ver un **dashboard** (ingresos hoy/semana, motos en taller, últimos ingresos).
- **Notificar** al cliente vía mailto (abre el cliente de correo) cuando la moto está lista.

Solo motos (no otros vehículos). Un solo usuario en la práctica (el dueño); la contraseña se gestiona desde Supabase si hace falta recuperarla.

---

## ¿Quién es el cliente?

- **Usuario principal:** el dueño del taller (una persona).
- **Negocio:** SúperMotos de Occidente – taller especializado en mantenimiento y reparación de motos en Pereira. Dirección: Cra 16 #19-25 local 2. Teléfono: +57 314 791 7658. Horario: L-V 8:00–18:00, Sáb 8:00–14:30.
- **Volumen estimado:** ~30 motos/mes. Uso principal en PC del taller; la app es responsive para móvil.
- **Internet:** estable en el taller; el soporte offline (PWA + cola) está dejado para más adelante.

---

## Objetivos del producto

1. **Centralizar** la información de motos, ingresos e inventario en una sola app web.
2. **Acelerar** el flujo: buscar por placa → dar ingreso o registrar moto → repuestos y mano de obra → factura y orden de trabajo.
3. **Dejar registro** de qué repuestos salieron, cuándo y en qué orden (registro de salidas en Inventario).
4. **Profesionalizar** la imagen: facturas y órdenes de trabajo en PDF con logo y formato claro.
5. Mantener **costo cero** en servicios (Supabase, Netlify en planes gratuitos).

---

## Stack técnico

| Capa        | Tecnología        |
|------------|-------------------|
| Frontend   | Astro 5 + islas React |
| Estilos    | Tailwind CSS      |
| Base de datos / Auth | Supabase (PostgreSQL + Auth) |
| Hosting    | Netlify (build: `npm run build`, publish: `dist`) |
| PDF        | jsPDF + jspdf-autotable |

Variables de entorno: `PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_ANON_KEY` (en `.env` local y en Netlify).

---

## Decisiones de producto importantes

- **Búsqueda:** solo por **placa** (no por cédula ni chasis en el buscador). Cédula y chasis siguen en el formulario de la moto y en la ficha.
- **Recuperar contraseña:** no está en la app; el dueño lo hace desde Supabase (Authentication → Users).
- **Notificación al cliente:** por ahora solo **mailto** (abre el correo); no hay envío real de email desde servidor.
- **Soporte offline:** pospuesto; el taller tiene internet estable.

---

## Estructura del código (resumen)

- **`src/pages/`** – Rutas Astro: `index.astro`, `buscar.astro`, `inventario.astro`, `dashboard.astro`, `historial.astro`, `login.astro`, `ingresos/nuevo.astro`, `ingresos/dar-salida.astro`, `ingresos/detalle.astro`.
- **`src/components/`** – React (islas): `BuscarPlacaFlow`, `BuscadorPlaca`, `FormRegistrarMoto`, `FormNuevoIngreso`, `FormDarSalida`, `DetalleIngreso`, `InventarioRepuestos`, `FormRepuesto`, `HistorialMoto`, `Dashboard`, `LoginForm`, `AuthGuard`, `LogoutButton`.
- **`src/lib/`** – Lógica compartida: `supabase.ts`, `types.ts`, `database.types.ts`, `datos-taller.ts`, `generar-pdf.ts`.
- **`supabase/`** – `schema.sql` (tablas motos, categorias_servicio, ingresos, repuestos, ingreso_repuestos) y migraciones en `migrations/`.
- **`docs/`** – Toda la documentación del proyecto; ver `docs/INDICE.md` para el listado.

---

## Cómo trabajar en el proyecto

- **Desarrollo:** `npm run dev` (Astro en `http://localhost:4321` o el puerto que indique).
- **Build:** `npm run build` → genera `dist/`.
- **Tests:** `npm test` o `npm run test:run` (Vitest + React Testing Library).
- **Deploy:** Conectar el repo a Netlify; las variables de entorno deben estar en el panel de Netlify. No subir `.env` a git.

Para más detalle sobre requisitos, modelo de datos, deploy, estado vs plan de pruebas y mejoras futuras, ver la documentación en **`docs/`** (índice en `docs/INDICE.md`).
