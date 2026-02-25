# Deploy en Netlify

Esta carpeta no se sube a Netlify. Netlify publica la carpeta **`dist`**, que se genera al hacer el build.

## Qué hacer

1. **Generar la carpeta para subir** (desde la raíz del proyecto):
   ```bash
   npm run build
   ```
   Se crea/actualiza la carpeta **`dist`** en la raíz del proyecto.

2. **Subir a Netlify**:
   - **Opción A (recomendada):** Conecta el repo de Git en Netlify. Netlify hará `npm run build` y publicará `dist` en cada push (según `netlify.toml`).
   - **Opción B (manual):** En Netlify → **Deploys** → **Drag and drop**: arrastra el **contenido** de la carpeta `dist` (o la carpeta `dist` entera, según lo que pida Netlify).

3. **Para que funcione la base de datos** en el sitio desplegado, configura en Netlify las mismas variables que en tu `.env` local. Ver **`docs/DEPLOY-NETLIFY.md`** (sección “Variables de entorno para la base de datos”).

---

Resumen: la “carpeta para subir” es **`dist`**; lo que “tienes que mover” para la base de datos son las **variables de entorno** en el panel de Netlify, no archivos.
