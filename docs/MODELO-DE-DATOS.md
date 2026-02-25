# Modelo de datos y flujos

Esquema pensado para Supabase (PostgreSQL) y para la cola offline (IndexedDB).

---

## Entidades

### 1. `profiles` (opcional, si usas perfil extendido de Supabase)

- `id` (uuid, FK a auth.users)
- `display_name`, `updated_at`, etc.

Para un solo usuario podría no ser necesario; Supabase Auth ya guarda el usuario.

---

### 2. `motos` (vehículos)

| Campo | Tipo | Notas |
|-------|------|--------|
| `id` | uuid | PK, default gen_random_uuid() |
| `placa` | text | UNIQUE, no null |
| `propietario_nombre` | text | |
| `propietario_telefono` | text | |
| `marca` | text | |
| `modelo` | text | |
| `color` | text | |
| `kilometraje` | integer | opcional |
| `created_at` | timestamptz | |
| `updated_at` | timestamptz | |

- Índice único en `placa` para búsqueda y evitar duplicados.

---

### 3. `categorias_servicio`

Categorías predefinidas + custom (guardadas como filas).

| Campo | Tipo | Notas |
|-------|------|--------|
| `id` | uuid | PK |
| `nombre` | text | ej. "Cambio de aceite", "Problemas eléctricos", "Frenos" |
| `es_custom` | boolean | true si el usuario la creó |
| `orden` | integer | para ordenar en listas (opcional) |
| `created_at` | timestamptz | |

- Seed inicial: Cambio de aceite, Problemas eléctricos, Frenos, Transmisión, Suspensión, Pintura, General, etc.
- El usuario puede agregar custom; en el formulario de ingreso: selector + opción “Otra: [input]” que crea una categoría con `es_custom = true`.

---

### 4. `ingresos` (cada visita de una moto al taller)

| Campo | Tipo | Notas |
|-------|------|--------|
| `id` | uuid | PK |
| `moto_id` | uuid | FK → motos.id |
| `categoria_servicio_id` | uuid | FK → categorias_servicio.id (nullable si guardamos “custom” como texto) |
| `descripcion_custom` | text | texto libre por si elige “Otra” |
| `descripcion` | text | descripción breve del trabajo |
| `costo_estimado` | numeric(10,2) | opcional |
| `costo_real` | numeric(10,2) | opcional |
| `estado` | text | 'en_espera' \| 'en_reparacion' \| 'listo_entrega' \| 'entregado' |
| `kilometraje_ingreso` | integer | opcional, para historial |
| `fecha_ingreso` | timestamptz | |
| `fecha_entrega` | timestamptz | opcional, cuando estado = entregado |
| `created_at` | timestamptz | |
| `updated_at` | timestamptz | |

- Índices: `moto_id`, `fecha_ingreso`, `estado` (para dashboard y listados).

---

## Flujos de datos

### Buscar por placa

1. Input placa (normalizada: mayúsculas, sin espacios).
2. `GET /motos?placa=eq.LDV25G` (o función `buscar_por_placa(placa)`).
3. Si no hay resultado → flujo “Registrar moto nueva”.
4. Si hay resultado → flujo “Nuevo ingreso” con `moto_id` ya conocido.

### Registrar moto nueva

1. Formulario: placa, propietario_nombre, propietario_telefono, marca, modelo, color, kilometraje.
2. `POST /motos` (o insert vía Supabase).
3. Redirigir o abrir directamente el formulario de “Nuevo ingreso” para esa moto.

### Nuevo ingreso

1. Si se viene desde “buscar placa”, ya se tiene `moto_id`.
2. Formulario: categoría (selector + “Otra”), descripción, costo estimado/real, estado, kilometraje al ingreso (opcional).
3. `POST /ingresos` con `moto_id` y demas campos.

### Historial por placa

1. Dada una placa o `moto_id`: `GET /ingresos?moto_id=eq.xxx&order=fecha_ingreso.desc`.
2. Mostrar lista (y opcionalmente exportar PDF/CSV).

### Dashboard

- **Hoy:** `ingresos` donde `fecha_ingreso::date = today`.
- **Semana:** `fecha_ingreso >= start_of_week` y `<= end_of_week`.
- **En taller:** `ingresos` con `estado` distinto de `entregado`, agrupado por moto (o por ingreso si una moto puede tener varios ingresos abiertos; definir si es 1 ingreso “activo” por moto o varios).
- **Por categoría:** contar o listar por `categoria_servicio_id`.

---

## Cola offline (IndexedDB)

Estructura sugerida para la cola de sincronización:

- **Tabla/Store:** `pending_operations`
  - `id`, `action` ('create_moto' | 'create_ingreso' | 'update_ingreso' | …), `payload` (JSON), `created_at`, `synced_at` (null hasta que se suba).

Al volver online:

1. Leer todas las filas con `synced_at = null`.
2. En orden, llamar a Supabase (insert/update) con `payload`.
3. Si todo va bien, marcar `synced_at = now()` o borrar la fila.

---

## Políticas Supabase (RLS)

- Un solo usuario: todas las tablas `motos`, `categorias_servicio`, `ingresos` pueden tener RLS con condición `auth.uid() = user_id` si agregas `user_id` a cada tabla (recomendado para multi-tenant futuro).
- Para un solo dueño: incluso podrías dejar solo `auth.role() = 'authenticated'` y que todo usuario autenticado vea todo (más simple).

---

*Cuando definamos si una moto puede tener varios ingresos “abiertos” a la vez, se puede refinar el dashboard (“motos en taller” = motos con al menos un ingreso no entregado).*
