# Estado vs plan de pruebas – ¿Qué falta por integrar?

Resumen frente al **plan de pruebas** (docs/REQUISITOS-NUEVOS.md) y a **Próximos pasos** (docs/PROXIMOS-PASOS.md).

---

## ✅ Ya cubierto por el plan (Fases 1–6)

| Fase | Qué dice el plan | Estado actual |
|------|------------------|----------------|
| **Fase 1** | Búsqueda placa/cédula/chasis | **Solo placa** (decisión de producto: búsqueda únicamente por placa; cédula y chasis siguen en el formulario de la moto y en la ficha). |
| **Fase 2** | Inventario, código de barras, stock | ✅ Listado, búsqueda, crear/editar repuesto, stock en cero, registro de salidas con filtros. |
| **Fase 3** | Repuestos en la orden, descontar stock | ✅ Añadir/quitar repuesto al ingreso, stock se actualiza, validación stock insuficiente. |
| **Fase 4** | Mano de obra y factura PDF | ✅ Mano de obra en “Dar salida”, factura PDF con repuestos + mano de obra + totales. |
| **Fase 5** | Orden de trabajo imprimible | ✅ PDF “Orden de trabajo” con cliente, moto, trabajos a realizar. |
| **Fase 6** | Notificación al cliente | **Parcial:** solo **mailto** (abre el cliente de correo con asunto y cuerpo). No hay envío real de email ni cola. |

---

## No aplicable o delegado

- **Recuperar contraseña:** No se implementa en la app; se gestiona desde el panel de Supabase (Authentication → Users → Send password recovery / Reset password).
- **Búsqueda por cédula/chasis:** No se integra; se mantiene solo búsqueda por placa.

---

## Pendiente de integrar (opcional)

### Notificación por email real (R6 completo)

- **Plan 6.1:** “Se envía email (o se encola) con mensaje tipo ‘Su moto está lista’.”
- **Estado:** Solo mailto. Para envío real haría falta Edge Function + Resend/SendGrid (u otro) y opcionalmente flag “ya notificado”.

### PWA y soporte offline

- **Complejidad:** **Alta** (cola + sincronización); media-baja si solo PWA instalable + cache.
- **Decisión:** **Dejado para más adelante.** El taller cuenta con internet estable, por lo que no es prioritario. Cuando se retome: se puede empezar por manifest + Service Worker (app instalable y cache estático) y luego valorar la cola en IndexedDB si hace falta.

---

## Complejidad del soporte offline (PWA + cola)

| Parte | Qué implica | Complejidad |
|-------|-------------|-------------|
| **Manifest** | `manifest.json`: nombre, iconos, colores, “instalable”. | Baja |
| **Service Worker** | Registrar SW, cachear HTML/JS/CSS (y opcionalmente datos) para que la app cargue sin red. | Media |
| **Detección online/offline** | `navigator.onLine` + evento `online`/`offline`; mostrar mensaje “Sin conexión”. | Baja |
| **Cola en IndexedDB** | Cuando no hay red: guardar en IndexedDB cada operación (crear moto, crear ingreso, añadir repuesto, dar salida, etc.) en lugar de llamar a Supabase. | **Alta** |
| **Sincronización al volver online** | Al detectar conexión: leer cola, reenviar operaciones a Supabase en orden, resolver conflictos (ej. mismo ingreso editado en dos sitios), marcar como sincronizado. | **Alta** |
| **Conflictos** | Si se creó una moto offline y otra con la misma placa online, o el stock de un repuesto cambió, hay que definir reglas (último gana, merge, avisar al usuario). | Media–alta |

**En resumen:** Hacer solo la app “instalable” y que abra sin red (cache estático) es **medio día**. Tener **cola de operaciones offline y sincronización fiable** son **varios días** de trabajo y pruebas (especialmente repuestos/stock e ingresos). Si el taller suele tener internet estable, se puede **dejar el offline para más adelante** y priorizar otras mejoras.

---

## Resumen ejecutivo

- **Búsqueda:** Solo placa (definitivo). Cédula/chasis no en el buscador.
- **Recuperar contraseña:** No implementado en la app; se maneja desde la base de datos (Supabase).
- **Soporte offline:** No implementado. **Dejado para más adelante** (el taller tiene internet estable). Si en el futuro se requiere: primero PWA instalable + cache, luego opcionalmente cola offline.
