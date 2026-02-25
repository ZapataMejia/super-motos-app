# Plan de pruebas – Taller de motos

Plan de pruebas para la aplicación. Se ejecuta en cada iteración y se amplía según nuevas funcionalidades.

---

## 1. Alcance

| Área | Qué se prueba |
|------|----------------|
| **Build y entorno** | `npm run build`, `npm run dev` sin errores. |
| **Utilidades** | Normalización de placa, validaciones reutilizables. |
| **Componentes UI** | BuscadorPlaca y futuros formularios (render, interacción, accesibilidad básica). |
| **Páginas** | Que carguen y muestren contenido esperado (Astro). |
| **Flujos (cuando existan)** | Buscar placa → registrar/dar ingreso; dashboard; historial. |
| **Offline (fase posterior)** | Cola de operaciones y sincronización. |

---

## 2. Tipos de prueba

### 2.1 Automatizadas (Vitest + React Testing Library)

- **Unitarias:** funciones puras (ej. `normalizarPlaca`).
- **Componentes:** render, cambio de input, submit del formulario, que no se envíe con placa vacía.

### 2.2 Build y smoke

- `npm run build` → exit 0, carpeta `dist/` generada.
- `npm run dev` → servidor arranca en el puerto esperado.

### 2.3 Manual / checklist (cuando haya backend)

- Buscar placa inexistente → formulario registrar moto.
- Buscar placa existente → opción dar ingreso.
- Nuevo ingreso: categoría, descripción, estado, guardar.
- Dashboard: ingresos hoy/semana, motos en taller.
- Historial por placa.
- Exportar CSV/PDF.
- Responsive en móvil y PC.

---

## 3. Casos de prueba actuales (ejecutables)

### 3.1 Utilidad `normalizarPlaca`

| ID | Descripción | Entrada | Resultado esperado |
|----|-------------|---------|--------------------|
| U1 | Mayúsculas | `"ldv25g"` | `"LDV25G"` |
| U2 | Sin espacios | `" LDV 25 G "` | `"LDV25G"` |
| U3 | Vacío | `""` | `""` |
| U4 | Solo espacios | `"   "` | `""` |

### 3.2 Componente BuscadorPlaca

| ID | Descripción | Acción | Resultado esperado |
|----|-------------|--------|--------------------|
| C1 | Render inicial | Montar componente | Input vacío, label "Placa", botón "Buscar". |
| C2 | Normalización al escribir | Escribir "ldv25g" | Input muestra "LDV25G". |
| C3 | Submit con placa vacía | Submit sin escribir | No se llama callback/acción de búsqueda. |
| C4 | Submit con placa | Escribir "ABC123" y submit | Se dispara búsqueda con valor normalizado. |

### 3.3 Build

| ID | Descripción | Comando | Resultado esperado |
|----|-------------|---------|--------------------|
| B1 | Build producción | `npm run build` | Exit 0, `dist/` con index.html y assets. |

---

## 4. Ejecución

```bash
# Tests unitarios y de componentes
npm test

# Build (incluido en CI o pre-deploy)
npm run build
```

---

## 5. Criterios de éxito

- Todos los tests automatizados en verde.
- Build sin errores.
- Nuevas funcionalidades añaden tests o casos en este plan antes de darlas por cerradas.

---

## 6. Resultados de la última ejecución

| Ejecución | Resultado |
|-----------|-----------|
| `npm run test:run` | 2 archivos, 8 tests pasando (placa.test.ts: 4, BuscadorPlaca.test.tsx: 4). |
| `npm run build` | OK; 3 páginas estáticas generadas en `dist/`. |

*Última actualización: tras añadir Vitest, utilidad normalizarPlaca y tests de BuscadorPlaca.*
