# Proyecto – Super Motos de Occidente

Documento de referencia del producto: objetivo, cliente, alcance y principios.

---

## 1. Objetivo del proyecto

Tener una **aplicación web única** que permita al taller:

- Gestionar **ingresos** (órdenes de trabajo) de motos con búsqueda por placa, historial por vehículo y estados (en espera, en reparación, listo para entrega, entregado).
- Gestionar **inventario de repuestos** (alta, edición, stock) y vincular repuestos a cada ingreso, con registro de salidas (cuándo salió y en qué orden se usó).
- Registrar **mano de obra** y **costos reales**, dar salida al vehículo y generar **factura PDF** y **orden de trabajo PDF** con imagen seria y profesional.
- Consultar un **dashboard** (ingresos hoy/semana, motos en taller, últimos ingresos) y exportar datos (CSV/PDF).

Todo con un stack gratuito (Supabase + Netlify), un solo usuario en la práctica y uso en PC y móvil (responsive).

---

## 2. Cliente y usuario

| Concepto | Descripción |
|----------|-------------|
| **Cliente del proyecto** | Taller **SúperMotos de Occidente** (Pereira, Risaralda, Colombia). |
| **Usuario de la app** | El dueño del taller (una persona). |
| **Contexto de uso** | PC en el taller; opcionalmente celular. Internet estable. Volumen aproximado: ~30 motos/mes. |
| **Datos del negocio** | Definidos en `src/lib/datos-taller.ts` (nombre, dirección, teléfono, horario, etc.) para PDFs y textos. |

No hay multi-usuario ni roles; la contraseña se recupera desde el panel de Supabase si hace falta.

---

## 3. Qué hace el producto (alcance actual)

- **Buscar por placa** → dar ingreso a moto existente o registrar moto nueva (placa, propietario, teléfono, cédula, chasis, marca, modelo, color, kilometraje, email).
- **Nuevo ingreso** → categoría de servicio, descripción, costo estimado, estado.
- **Detalle del ingreso** → añadir/quitar repuestos a la orden (descuento/devuelta de stock), ver subtotal.
- **Dar salida** → costo real, mano de obra, estado; guardar y cerrar el ingreso.
- **Historial por moto** → listado de ingresos, botones Factura PDF, Orden de trabajo PDF, Notificar (mailto).
- **Inventario** → listado de repuestos, búsqueda por código o nombre, crear/editar, stock; **registro de salidas** con filtros por fecha, repuesto y placa.
- **Dashboard** → ingresos hoy, ingresos semana, motos en taller, últimos ingresos; exportar PDF.
- **Login** con Supabase Auth (email + contraseña); rutas protegidas.

---

## 4. Qué no hace (fuera de alcance actual)

- Búsqueda por cédula o chasis (solo placa).
- Recuperar contraseña desde la app (se hace desde Supabase).
- Envío real de email al cliente (solo mailto).
- Soporte offline / PWA / cola en IndexedDB (pospuesto; taller con internet estable).
- Otros tipos de vehículo (solo motos).
- Múltiples usuarios o permisos.

---

## 5. Principios de diseño y restricciones

- **Interfaz:** minimalista, colores suaves, responsive (PC y móvil).
- **Coste:** solo uso de servicios con plan gratuito (Supabase, Netlify).
- **Documentación:** mantener todo documentado en la carpeta `docs/` y el contexto en `CLAUDE.md` en la raíz para asistentes de código.

---

*Documento vivo; se actualiza según cambios de alcance o decisiones de producto.*
