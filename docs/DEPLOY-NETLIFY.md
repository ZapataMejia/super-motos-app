# Desplegar en Netlify

Sí, el proyecto se puede subir a Netlify y todo queda funcionando. Es un sitio estático (Astro `output: 'static'`).

## 1. Subir el proyecto a Netlify

- **Opción A – Desde Git:** Conecta el repositorio (GitHub, GitLab, Bitbucket) en [netlify.com](https://netlify.com) → **Add new site** → **Import an existing project**. Netlify detecta Astro y usará `npm run build` y carpeta `dist` (o el `netlify.toml` del proyecto).
- **Opción B – Arrastrar carpeta:** Ejecuta `npm run build` en tu máquina y en Netlify → **Sites** → **Add new site** → **Deploy manually**; arrastra la carpeta **`dist`**.

## 2. Variables de entorno en Netlify

En el sitio → **Site configuration** → **Environment variables** añade:

| Variable | Valor |
|----------|--------|
| `PUBLIC_SUPABASE_URL` | La URL de tu proyecto Supabase (ej. `https://xxxx.supabase.co`) |
| `PUBLIC_SUPABASE_ANON_KEY` | La clave anónima (anon key) del proyecto en Supabase |

Sin estas variables, la app en Netlify no podrá conectar con la base de datos ni con el login.

Después de guardar, haz un **Trigger deploy** (redeploy) para que el build use las nuevas variables.

## 3. Configurar Supabase para el dominio de Netlify

Para que el **login** funcione en la URL de Netlify:

1. En Supabase → **Authentication** → **URL Configuration**.
2. **Site URL:** pon la URL de tu sitio en Netlify (ej. `https://tu-sitio.netlify.app`).
3. En **Redirect URLs** añade también `https://tu-sitio.netlify.app/**` (o la URL exacta que te dé Netlify).

Así Supabase acepta las peticiones de login desde tu dominio en Netlify.

## 4. Resumen

- **Build:** `npm run build`
- **Carpeta publicada:** `dist`
- **Variables obligatorias:** `PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_ANON_KEY`
- **Supabase:** Site URL y Redirect URLs con la URL de Netlify

Con esto, la app en Netlify queda bien: login, datos en Supabase, inventario, PDFs, etc.
