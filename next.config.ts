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

/**
 * Página de pago de los planes de Shopin: www.prep4sales.com/shopin/pagar es la URL afiliada a Culqi, y la sirve
 * el despliegue de Shopin (TheSquishBox, misma ruta /shopin/pagar). SHOPIN_PAY_ORIGIN la cambia (por defecto,
 * https://shopin.prep4sales.com).
 */
function shopinPayOrigin(): string {
  try {
    return new URL(process.env.SHOPIN_PAY_ORIGIN?.trim() || "https://shopin.prep4sales.com").origin;
  } catch {
    return "https://shopin.prep4sales.com";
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
    const pay = shopinPayOrigin();
    return {
      // Antes que las páginas propias: /shopin/demo/… y /shopin/pagar son de Shopin, aunque /shopin sea la landing.
      beforeFiles: [
        { source: "/shopin/pagar", destination: `${pay}/shopin/pagar` },
        ...(demo
          ? [
              { source: "/shopin/demo", destination: `${demo}/shopin/demo` },
              { source: "/shopin/demo/:path*", destination: `${demo}/shopin/demo/:path*` },
            ]
          : []),
      ],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;
