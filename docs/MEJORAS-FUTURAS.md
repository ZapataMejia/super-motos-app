# Mejoras futuras al producto

Ideas de mejoras para priorizar más adelante. No son compromisos; son opciones para evolución del producto.

---

## 1. Experiencia de usuario (UX)

| Idea | Descripción | Esfuerzo |
|------|-------------|----------|
| Atajos de teclado | Por ejemplo Enter en búsqueda de placa, atajos en formularios. | Bajo |
| Confirmaciones antes de borrar | Evitar quitar repuesto de una orden o dar salida por error. | Bajo |
| Mensajes de éxito | Toast o mensaje breve tras guardar (“Guardado correctamente”). | Bajo |
| Carga progresiva / skeletons | Mejorar percepción de velocidad en listados grandes. | Medio |
| Búsqueda con sugerencias | Al escribir placa, sugerir coincidencias antes de enviar (autocompletado). | Medio |

---

## 2. Reportes y datos

| Idea | Descripción | Esfuerzo |
|------|-------------|----------|
| Reporte de ingresos por período | Filtrar por rango de fechas y exportar CSV/PDF (ingresos, totales, por categoría). | Medio |
| Resumen por categoría de servicio | En dashboard o reporte: cuántos ingresos por “Cambio de aceite”, “Frenos”, etc. | Bajo |
| Gráficos simples | Ingresos por semana/mes, repuestos más usados (chart.js o similar). | Medio |
| Alertas de stock bajo | Avisar cuando un repuesto esté por debajo de X unidades. | Bajo–medio |

---

## 3. Notificaciones

| Idea | Descripción | Esfuerzo |
|------|-------------|----------|
| Email real al cliente | Enviar correo desde servidor (Edge Function + Resend/SendGrid) al marcar “Listo para entrega”. | Medio (servicio externo) |
| WhatsApp / SMS | Notificar por WhatsApp o SMS cuando la moto esté lista (API de pago). | Alto |
| Recordatorios | Recordar ingresos “en espera” o “en reparación” con mucho tiempo sin actualizar. | Medio |

---

## 4. Inventario

| Idea | Descripción | Esfuerzo |
|------|-------------|----------|
| Entradas de stock | Registrar compras o entradas de repuestos (cantidad que entra) además de las salidas. | Medio |
| Código de barras con escáner | Usar cámara o escáner para buscar repuesto por código de barras. | Medio–alto |
| Mínimos por repuesto | Campo “stock mínimo” y aviso o bloqueo cuando baje de ese valor. | Bajo |

---

## 5. Integraciones y técnico

| Idea | Descripción | Esfuerzo |
|------|-------------|----------|
| PWA + soporte offline | App instalable y cola de operaciones en IndexedDB; sincronizar al volver online. | Alto |
| Recuperar contraseña en la app | Enlace “¿Olvidaste tu contraseña?” y flujo con Supabase (resetPasswordForEmail). | Bajo |
| RLS en Supabase | Activar Row Level Security y políticas por usuario si en el futuro hay más de un usuario. | Medio |
| Backup automático | Export periódico de datos (Supabase backup o script) para el dueño. | Medio |

---

## 6. Otros

| Idea | Descripción | Esfuerzo |
|------|-------------|----------|
| Múltiples talleres | Si en el futuro hay más de un local, multi-tenant por taller. | Alto |
| Fotos de la moto/orden | Adjuntar fotos al ingreso o a la moto. | Medio–alto |
| Recordatorio de mantenimiento | Avisar al cliente por kilometraje o tiempo desde último servicio. | Alto |

---

## Cómo usar este documento

- Revisar con el cliente/dueño del taller qué priorizar.
- Al elegir una mejora, moverla a un sprint o a PROXIMOS-PASOS.md y tacharla aquí cuando esté hecha.
- Añadir nuevas ideas según feedback o necesidades del negocio.

---

*Última actualización: refleja estado actual del producto (búsqueda solo placa, sin recuperar contraseña en app, sin offline, notificación por mailto).*
