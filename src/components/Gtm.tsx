import Script from "next/script";

/**
 * Etiqueta de Google. Solo en el sitio público (no en /admin), para no ensuciar la analítica.
 * Acepta un contenedor de Tag Manager (GTM-XXXX) o una etiqueta de Google (G-XXXX / AW-XXXX),
 * que es lo que muestra Tag Manager cuando el contenedor es de tipo «etiqueta de Google».
 */
export function Gtm({ id }: { id: string }) {
  const tag = id.trim().toUpperCase();
  if (/^GTM-[A-Z0-9]+$/.test(tag)) {
    return (
      <>
        <Script id="gtm" strategy="afterInteractive">{`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${tag}');`}</Script>
        <noscript><iframe src={`https://www.googletagmanager.com/ns.html?id=${tag}`} height="0" width="0" style={{ display: "none", visibility: "hidden" }} /></noscript>
      </>
    );
  }
  if (/^(G|AW)-[A-Z0-9]+$/.test(tag)) {
    return (
      <>
        <Script id="gtag-src" strategy="afterInteractive" src={`https://www.googletagmanager.com/gtag/js?id=${tag}`} />
        <Script id="gtag" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${tag}');`}</Script>
      </>
    );
  }
  return null;
}
