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
- El panel dibuja los campos desde `src/content/defaults.ts`, pero cada grupo tiene que estar listado en una pestaña de `src/components/admin/AdminApp.tsx` (`TEXT_GROUPS` o su propia pestaña) para aparecer; ponle nombre en `src/components/admin/labels.ts`.

## Páginas legales y Libro de reclamaciones (requisitos de Culqi e INDECOPI)

- `/terminos`, `/cancelacion-y-reembolsos` y `/privacidad` salen de `legal` en `src/content/defaults.ts` (textos en `src/content/legal.ts`) y se editan en /admin. Los datos de la empresa (razón social, RUC, dirección, teléfono, horario) están en `company` y aparecen en el pie, en Contacto y en los textos vía `{legalName}`, `{ruc}`, `{address}`, `{email}`, `{phone}`, `{hours}` y `{shopinPlans}`.
- `/libro-de-reclamaciones`: la hoja se registra con número correlativo del año (`000001-2026`) en `web_complaints` del Supabase compartido mediante `web_file_complaint()` (`supabase/web_complaints.sql`), llega por correo a `COMPLAINTS_TO` (o `CONTACT_TO`) y se envía copia al consumidor. Plazo de respuesta: 15 días hábiles.

## Ilustraciones (/admin › Ilustraciones)

Las ilustraciones de la portada y de las landings (ventanas de Qoti y Shopin, forecast, objetivos, aprobaciones, tienda) se pueden reemplazar desde el panel por un HTML + CSS propio. La versión subida se guarda en `web_piece_versions` (historial, solo editores) y la activa va en `pieces` del contenido publicado; la web la muestra en un iframe aislado sin JavaScript. Vacío = la ilustración original en React.

`public/pieces/*.html` son las originales para descargar. Si cambias una ilustración en el código, regenéralas con el sitio corriendo: `npm run build && npx next start -p 3000` y en otra terminal `node scripts/extract-pieces.js` (usa Playwright).
