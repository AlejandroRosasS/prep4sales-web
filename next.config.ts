import type { NextConfig } from "next";

/**
 * Tienda demo de Shopin (y ambiente UAT): www.prep4sales.com/shopin/demo la sirve otro proyecto de Vercel
 * (TheSquishBox con TENANT de la marca demo y NEXT_PUBLIC_BASE_PATH=/shopin/demo). SHOPIN_DEMO_ORIGIN es su
 * dirección propia (p. ej. https://shopin-demo.vercel.app). Sin la variable, /shopin/demo no existe.
 */
function shopinDemoOrigin(): string | null {
  const raw = process.env.SHOPIN_DEMO_ORIGIN?.trim();
  if (!raw) return null;
  try {
    return new URL(raw).origin;
  } catch {
    return null;
  }
}

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    // El WordPress anterior en este dominio: cualquier ruta suya que Google tenga indexada vuelve a la portada.
    return [
      { source: "/wp-admin/:path*", destination: "/", permanent: true },
      { source: "/wp-login.php", destination: "/", permanent: true },
    ];
  },
  async rewrites() {
    const demo = shopinDemoOrigin();
    if (!demo) return [];
    return {
      // Antes que las páginas propias: /shopin/demo/… es entero de la tienda demo, aunque /shopin sea la landing.
      beforeFiles: [
        { source: "/shopin/demo", destination: `${demo}/shopin/demo` },
        { source: "/shopin/demo/:path*", destination: `${demo}/shopin/demo/:path*` },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;
