# prep4sales-web

Web corporativa de **prep4sales.com** (Next.js 16, App Router) desplegada en Vercel. Push a `main` = deploy a producción.

- Todo el texto vive en `src/content/site.ts` (en la fase 2 lo sobrescribe el gestor de contenido).
- `src/app/api/contacto/route.ts`: el formulario envía el lead por correo con Resend.
- `robots.txt` solo permite indexar el host de `NEXT_PUBLIC_SITE_URL`; los previews quedan con `Disallow: /`.

## Variables de entorno

Ver `.env.example`. Sin `RESEND_API_KEY` el formulario responde error y muestra el correo de contacto.

## Local

```
npm install
npm run dev
```

## Gestor de contenido (/admin)

- Ruta oculta `/admin` (no enlazada, `noindex`, bloqueada en robots). Entra un admin de plataforma de Prep4Sales (`platform_admins`, rol owner/support) con contraseña y 2FA (TOTP).
- Datos en el Supabase compartido: `web_docs (site, stage draft|published, body)` y `web_doc_versions` (historial), bucket `web-media`. Escribir exige `is_web_editor()` (admin + `aal2`); el público solo lee lo publicado.
- Al publicar, la Server Action `refreshSite()` llama `updateTag("web-content")` y la web se actualiza al instante.
- El panel se arma solo desde `src/content/defaults.ts`: una clave nueva ahí aparece en el panel (ponle nombre en `src/components/admin/labels.ts`).
