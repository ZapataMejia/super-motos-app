# Requisitos del proyecto – Taller de motos

Documento de requisitos para la aplicación web del taller. Solo motos, un usuario (dueño), uso en PC y móvil, con soporte offline.

---

## 1. Usuarios y acceso

| Requisito | Detalle |
|-----------|---------|
| **Quién usa** | Solo el dueño del taller; un PC en el taller. |
| **Login** | Un solo usuario (dueño). Autenticación necesaria. |
| **Recuperar contraseña** | Deseable pero recomendable (“¿Olvidaste tu contraseña?”). |

---

## 2. Vehículos

- **Solo motos** (no otros tipos de vehículo).
- **Datos a guardar por moto:**
  - Placa (identificador principal).
  - Nombre del propietario.
  - Teléfono del propietario.
  - Marca.
  - Modelo.
  - Color.
  - Kilometraje (actualizable en cada ingreso si se desea).

---

## 3. Ingresos al taller

- Cada ingreso es “una visita” de una moto al taller.
- **Datos por ingreso:**
  - Fecha y hora.
  - Tipo de servicio (categoría).
  - Descripción breve.
  - Costo estimado/real (opcional).
- **Categorías de servicio:**
  - Lista predefinida (Cambio de aceite, Problemas eléctricos, Frenos, etc.).
  - Opción **custom** para escribir una categoría propia.
- **Estados del ingreso:**
  - En espera.
  - En reparación.
  - Listo para entrega.
  - Entregado.

---

## 4. Flujos principales

### 4.1 Buscar moto por placa

1. Usuario busca por placa (ej: `LDV25G`).
2. **Si no está registrada:**  
   Dar de alta el vehículo (placa, propietario, teléfono, marca, modelo, color, kilometraje) y luego registrar el ingreso.
3. **Si ya está registrada:**  
   Registrar directamente un nuevo ingreso (motivo, descripción, costo opcional, estado).

### 4.2 Registro de trabajo

- Poder guardar todo lo hecho en esa visita: categoría, descripción, costo, estado.
- Historial por placa: ver todos los ingresos pasados de esa moto.

---

## 5. Dashboard

- Ingresos de hoy / de la semana.
- Motos actualmente en taller (por estado).
- Últimas placas / últimos ingresos.
- Resumen por tipo de servicio (opcional).

---

## 6. Exportación e impresión

- Exportar datos (para cliente o contabilidad): **PDF** y **Excel/CSV**.
- Imprimir (por ejemplo ficha de ingreso o historial por moto).

---

## 7. Dispositivos y uso

- **Principal:** PC del taller.
- **Requisito:** Que también funcione bien en **celular** (diseño responsive).

---

## 8. Offline

- Poder usar la app **sin conexión** (al menos para consultar y anotar).
- Al recuperar conexión: **reconectar y guardar/sincronizar** lo hecho offline.
- Experiencia: mensaje tipo “Sin conexión – los cambios se guardarán cuando haya internet”.

---

## 9. Restricciones

- **Solo servicios gratuitos** (proyecto personal / taller de un amigo).
- Volumen estimado: **~30 motos al mes** (poco tráfico).

---

## 10. Estilo de interfaz

- **Minimalista.**
- **Colores suaves.**

---

*Documento vivo: se puede ajustar según feedback del dueño del taller.*
