# Índice de la documentación

Toda la documentación del proyecto está en esta carpeta (`docs/`). Este índice describe cada documento y cuándo usarlo.

---

## Visión y proyecto

| Documento | Descripción |
|-----------|-------------|
| [PROYECTO.md](PROYECTO.md) | **Objetivo del proyecto**, quién es el cliente, qué hace y qué no hace el producto, principios y alcance. |
| [REQUISITOS.md](REQUISITOS.md) | Requisitos originales: usuarios, vehículos (solo motos), ingresos, flujos, dashboard, exportación, offline, restricciones, estilo. |
| [REQUISITOS-NUEVOS.md](REQUISITOS-NUEVOS.md) | Requerimientos ampliados (inventario, facturación, orden de trabajo, notificación) y plan de implementación por fases. |

---

## Arquitectura y datos

| Documento | Descripción |
|-----------|-------------|
| [STACK-Y-ARQUITECTURA.md](STACK-Y-ARQUITECTURA.md) | Stack técnico (Astro, Tailwind, Supabase, Netlify), alternativas consideradas y enfoque offline (referencia; offline pospuesto). |
| [MODELO-DE-DATOS.md](MODELO-DE-DATOS.md) | Modelo de datos: tablas (motos, categorias_servicio, ingresos, repuestos, ingreso_repuestos), flujos y cola offline. |

---

## Configuración y despliegue

| Documento | Descripción |
|-----------|-------------|
| [SUPABASE-SETUP.md](SUPABASE-SETUP.md) | Cómo crear el proyecto en Supabase, ejecutar el schema SQL y configurar variables de entorno (.env y Netlify). |
| [DEPLOY-NETLIFY.md](DEPLOY-NETLIFY.md) | Cómo desplegar en Netlify (conectar repo o drag-and-drop), carpeta `dist` y variables para la base de datos. |
| [AUTH-SETUP.md](AUTH-SETUP.md) | Login con Supabase Auth: crear usuario en el panel, URL de login, cerrar sesión; opcional RLS. |

---

## Calidad y estado

| Documento | Descripción |
|-----------|-------------|
| [TEST-PLAN.md](TEST-PLAN.md) | Plan de pruebas: alcance, tipos de prueba (unitarias, componentes, build), casos actuales y criterios de éxito. |
| [ESTADO-VS-PLAN-PRUEBAS.md](ESTADO-VS-PLAN-PRUEBAS.md) | Estado actual frente al plan de pruebas: qué está implementado, qué se dejó fuera (recuperar contraseña, offline, búsqueda solo placa) y complejidad del soporte offline. |
| [PROXIMOS-PASOS.md](PROXIMOS-PASOS.md) | Próximos pasos de desarrollo (Supabase, flujos, dashboard, exportar, offline, Auth, ajustes); se va tachando según se implemente. |

---

## Mejoras y evolución

| Documento | Descripción |
|-----------|-------------|
| [MEJORAS-FUTURAS.md](MEJORAS-FUTURAS.md) | Ideas de mejoras al producto (UX, reportes, notificaciones, integraciones, etc.) para priorizar más adelante. |

---

## Contexto para asistentes de código

En la **raíz del repositorio** existe **`CLAUDE.md`**: resume de qué va el taller, quién es el cliente, objetivo del proyecto, stack, decisiones de producto y estructura del código. Está pensado para que un asistente (p. ej. Claude) tenga contexto rápido sin leer toda la documentación.

---

*Para cualquier duda sobre el proyecto, empezar por PROYECTO.md y CLAUDE.md; para implementación concreta, por STACK-Y-ARQUITECTURA.md, MODELO-DE-DATOS.md y los archivos de configuración (SUPABASE-SETUP, DEPLOY-NETLIFY, AUTH-SETUP).*
