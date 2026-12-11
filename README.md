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
