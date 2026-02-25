# Requerimientos nuevos – Taller de motos

Documento de evaluación, orden de implementación y plan de pruebas para las ideas acordadas con el usuario del taller.

---

## 1. Evaluación por requerimiento

| # | Requerimiento | ¿Se puede? | Complejidad | Notas |
|---|----------------|------------|-------------|--------|
| **R1** | **Inventario de repuestos** (registro, código de barras, búsqueda por código, descuento al vender) | ✅ Sí | **Media** | Nuevas tablas `repuestos` y relación con ingresos (`ingreso_repuestos`). Búsqueda por código de barras es un filtro simple. Descontar stock al “vender/usar” en una orden. |
| **R2** | **Órdenes de entrada** con búsqueda por **chasis, cédula o placa** | ✅ Sí | **Baja** | Hoy ya hay ingreso por placa. Falta: campos `numero_chasis` y `propietario_cedula` en motos, y una búsqueda unificada que consulte por cualquiera de los tres. |
| **R3** | **Historial y facturación**: repuestos, mano de obra, factura detallada | ✅ Sí | **Media** | Historial ya existe. Añadir: ítems de repuestos por ingreso, concepto de “mano de obra” por ingreso, y generación de factura (PDF) con repuestos + mano de obra + totales. |
| **R4** | **Búsqueda flexible** (placa, cédula o chasis; tolerar un dato mal digitado) | ✅ Sí | **Baja** | Un solo campo de búsqueda que consulte en los tres campos (OR). “Tolerar mal digitado” = búsqueda parcial (ILIKE) o sugerencias; no es necesario fuzzy complejo al inicio. |
| **R5** | **Orden de trabajo imprimible** (imprimir y colgar en la moto) | ✅ Sí | **Baja–Media** | Nueva vista/PDF “Orden de trabajo” con: datos del cliente, datos de la moto, lista de trabajos a realizar. Botón Imprimir/Descargar PDF. Reutiliza datos que ya tenemos. |
| **R6** | **Notificación al cliente** cuando la moto esté lista (WhatsApp / SMS / Email) | ⚠️ Parcial | **Alta (WhatsApp/SMS)** / **Media (Email)** | **Email:** viable con Edge Function + Resend/SendGrid (o SMTP). **WhatsApp:** requiere API de WhatsApp Business o Twilio (coste, verificación). **SMS:** Twilio u otro (coste). Recomendación: empezar por **email**; WhatsApp/SMS como fase posterior si hay presupuesto. |
| **R7** | **Flujo general** (entrada → diagnóstico → orden imprimible → repuestos → mano de obra → factura → finalizado → notificar) | ✅ Sí | **Media** | Es la orquestación de R1–R6. No exige tecnología nueva; sí definir bien estados y pantallas para que el flujo sea claro. |

---

## 2. Orden de implementación recomendado

El orden prioriza base de datos y flujo core, luego impresión/facturación, y al final notificaciones.

## 2. Orden de implementación recomendado

| Fase | Alcance | Dependencias | Estado |
|------|---------|--------------|--------|
| **Fase 1 – Datos y búsqueda** | R2 + R4: Campos chasis y cédula en motos, búsqueda unificada por placa/cédula/chasis. | Ninguna (schema + UI). | ✅ Implementado |
| **Fase 2 – Inventario** | R1: Tabla repuestos, búsqueda por código de barras, pantalla de inventario y stock. | Ninguna. | ✅ Implementado |
| **Fase 3 – Repuestos en la orden** | Vincular repuestos al ingreso (tabla `ingreso_repuestos`), descontar stock al asignar/usar. | Fase 1 y 2. | ✅ Implementado |
| **Fase 4 – Mano de obra y factura** | R3: Mano de obra por ingreso, factura PDF (repuestos + mano de obra + totales). | Fase 3. | ✅ Implementado |
| **Fase 5 – Orden de trabajo** | R5: PDF/vista “Orden de trabajo” imprimible para colgar en la moto. | Fase 1. | ✅ Implementado |
| **Fase 6 – Notificación** | R6: Al marcar “Listo para entrega” (o “Entregado”), enviar email al cliente. Opcional después: WhatsApp/SMS. | Fase 1 (email del cliente); servicio externo. | ✅ Implementado |

**Fase 1 implementada:** Schema en `supabase/schema.sql` (columnas `propietario_cedula`, `numero_chasis`). Si ya tenías la BD creada, ejecuta `supabase/migrations/001_add_cedula_chasis_motos.sql` en el SQL Editor de Supabase. Búsqueda en “Buscar” por placa, cédula o chasis (parcial con ILIKE); múltiples resultados muestran lista para elegir; formulario de alta incluye cédula y chasis.

**Fase 2 implementada:** Tabla `repuestos` en `supabase/schema.sql` y migración `supabase/migrations/002_repuestos.sql`. Página **Inventario** (`/inventario`): listado con código de barras, nombre, descripción, precio, stock; búsqueda por código o nombre; formulario nuevo repuesto y edición inline. Stock en cero se muestra como “(sin stock)”; el bloqueo de uso/venta con 0 stock se aplica en Fase 3.

**Fases 3–6:** Tabla `ingreso_repuestos` y migración `003_ingreso_repuestos_mano_obra.sql`. Detalle del ingreso (`/ingresos/detalle`) para repuestos; mano de obra en Dar salida; botones Factura, Orden de trabajo y Notificar al cliente en historial. Notificación abre cliente de correo (mailto) con email del propietario.

---

## 3. Plan de pruebas

### 3.1 Fase 1 – Búsqueda por placa, cédula y chasis (R2, R4)

| ID | Caso de prueba | Pasos | Resultado esperado |
|----|----------------|-------|--------------------|
| 1.1 | Alta de moto con chasis y cédula | Registrar moto nueva con placa, propietario, cédula, chasis. | Se guarda y se muestra en historial. |
| 1.2 | Búsqueda por placa | En “Buscar”, escribir una placa existente. | Aparece la moto (y se puede crear ingreso). |
| 1.3 | Búsqueda por cédula | Escribir cédula de un propietario existente. | Aparece(n) la(s) moto(s) de ese propietario. |
| 1.4 | Búsqueda por chasis | Escribir número de chasis de una moto existente. | Aparece la moto asociada. |
| 1.5 | Búsqueda parcial | Escribir parte de placa/cédula/chasis. | Se listan coincidencias (según criterio ILIKE definido). |
| 1.6 | Sin resultados | Buscar con un valor que no existe. | Mensaje claro “Sin resultados” y opción de registrar nueva moto si aplica. |

---

### 3.2 Fase 2 – Inventario de repuestos (R1)

| ID | Caso de prueba | Pasos | Resultado esperado |
|----|----------------|-------|--------------------|
| 2.1 | Crear repuesto con código de barras | Dar de alta repuesto con código, nombre, precio, stock inicial. | Aparece en listado de inventario con stock correcto. |
| 2.2 | Búsqueda por código de barras | En pantalla de inventario/venta, buscar por código. | Se muestra el repuesto y su stock. |
| 2.3 | Listado de inventario | Abrir vista de inventario. | Se ven todos los repuestos con código, nombre, stock, precio (según diseño). |
| 2.4 | Editar repuesto | Cambiar nombre, precio o stock de un repuesto. | Cambios guardados y visibles. |
| 2.5 | Stock en cero | Dejar stock en 0 (por edición o por descuentos). | No se permite usar/vender más unidades de ese repuesto hasta que se aumente stock (o se define política explícita). |

---

### 3.3 Fase 3 – Repuestos en la orden (R1 continuado, R3 parcial)

| ID | Caso de prueba | Pasos | Resultado esperado |
|----|----------------|-------|--------------------|
| 3.1 | Añadir repuesto a un ingreso | En un ingreso existente, agregar repuesto X, cantidad N. | Queda registrado en la orden; stock de X disminuye en N. |
| 3.2 | Quitar repuesto de la orden | Quitar un repuesto ya agregado a un ingreso. | Stock del repuesto vuelve a aumentar en la cantidad quitada. |
| 3.3 | Varios repuestos en un ingreso | Añadir varios repuestos y cantidades. | Todos se guardan; stock de cada uno se descuenta correctamente. |
| 3.4 | Stock insuficiente | Intentar añadir más unidades de las que hay en inventario. | Sistema avisa y no permite (o permite con advertencia, según regla de negocio). |

---

### 3.4 Fase 4 – Mano de obra y factura (R3)

| ID | Caso de prueba | Pasos | Resultado esperado |
|----|----------------|-------|--------------------|
| 4.1 | Registrar mano de obra | En el ingreso, indicar monto de mano de obra. | Se guarda y se muestra en detalle del ingreso. |
| 4.2 | Generar factura PDF | Solicitar “Generar factura” para un ingreso con repuestos y mano de obra. | PDF con: datos del taller, cliente, moto, ítems (repuestos + cantidades + precios), mano de obra, total. |
| 4.3 | Factura sin repuestos | Generar factura de un ingreso solo con mano de obra. | PDF correcto con mano de obra y total. |
| 4.4 | Factura solo repuestos | Generar factura con solo repuestos, sin mano de obra. | PDF con repuestos y total. |

---

### 3.5 Fase 5 – Orden de trabajo imprimible (R5)

| ID | Caso de prueba | Pasos | Resultado esperado |
|----|----------------|-------|--------------------|
| 5.1 | Imprimir orden de trabajo | Desde un ingreso, elegir “Imprimir orden de trabajo”. | Se abre vista/PDF con: cliente, moto, lista de trabajos a realizar, fecha. |
| 5.2 | Contenido de la orden | Revisar PDF generado. | Incluye todos los datos necesarios para colgar en la moto (sin necesidad de pantalla). |
| 5.3 | Impresión desde navegador | Usar “Imprimir” del navegador sobre la orden. | Se imprime correctamente (márgenes, una hoja razonable). |

---

### 3.6 Fase 6 – Notificación al cliente (R6)

| ID | Caso de prueba | Pasos | Resultado esperado |
|----|----------------|-------|--------------------|
| 6.1 | Email con correo del cliente | Tener moto con propietario y correo; marcar ingreso como “Listo para entrega”. | Se envía email (o se encola) con mensaje tipo “Su moto está lista”. |
| 6.2 | Sin correo del cliente | Moto sin email; marcar “Listo para entrega”. | No se envía email; mensaje opcional “No hay correo para notificar”. |
| 6.3 | No reenviar si ya notificado | Volver a marcar mismo ingreso como listo. | No se envía correo duplicado (o se controla por estado/flag). |

---

## 4. Resumen de viabilidad

- **Totalmente viables con complejidad baja o media:** R1, R2, R3, R4, R5 y el flujo R7.
- **Viabilidad parcial (depende de servicio externo):** R6 — recomendable empezar por **email**; WhatsApp/SMS en una segunda etapa si hay presupuesto y necesidad.

Cuando indiques por cuál fase quieres empezar (recomendación: Fase 1), se puede bajar a tareas concretas de código y empezar a ejecutar.
