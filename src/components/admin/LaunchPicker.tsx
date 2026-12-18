"use client";
import type { ShopinPage } from "@/content/defaults";

type Service = ShopinPage["services"]["items"][number];

/**
 * «¿Te falta algo?» de la landing de Shopin: lista los servicios adicionales del catálogo y deja marcar
 * cuáles salen en el bloque debajo de los planes, con la frase de cada tarjeta. Escribe en los mismos
 * campos del servicio (launch y hook), así que el editor de abajo y este panel no se contradicen.
 */
export function LaunchPicker({ page, onChange }: { page: ShopinPage; onChange: (p: ShopinPage) => void }) {
  const items = page.services?.items ?? [];
  const set = (i: number, patch: Partial<Service>) =>
    onChange({ ...page, services: { ...page.services, items: items.map((x, j) => (j === i ? { ...x, ...patch } : x)) } });
  const shown = items.filter((x) => x.launch).length;
  return (
    <div className="adm-sec">
      <h2>«¿Te falta algo?» debajo de los planes</h2>
      <p className="adm-help">
        Marca los servicios adicionales que destraban el lanzamiento de una marca. Salen sin precio y cada tarjeta lleva a su
        servicio en «Servicios adicionales». {shown ? `Hoy se muestran ${shown}.` : "Sin ninguno marcado, el bloque no aparece."}
      </p>
      {items.length ? items.map((v, i) => (
        <div className="adm-sec" style={{ padding: 14 }} key={`${v.name}-${i}`}>
          <label className="adm-chk">
            <input type="checkbox" data-path="shopinPage.services.items.launch" checked={!!v.launch} onChange={(e) => set(i, { launch: e.target.checked })} />
            <b>{v.name || `Servicio ${i + 1}`}</b>
          </label>
          {v.launch ? (
            <div className="adm-f">
              <label htmlFor={`launch-hook-${i}`}>Frase de la tarjeta (vacío = el nombre del servicio)</label>
              <input id={`launch-hook-${i}`} data-path="shopinPage.services.items.hook" value={v.hook ?? ""} placeholder="¿No sabes qué títulos ponerles a tus productos?"
                onChange={(e) => set(i, { hook: e.target.value })} />
            </div>
          ) : null}
        </div>
      )) : <p className="adm-help">No hay servicios adicionales cargados. Agrégalos en «Servicios adicionales», más abajo.</p>}
    </div>
  );
}
