"use client";
import type { Content } from "@/content/defaults";
import type { ShopinService } from "@/lib/shopin-services";

type Pick = Content["shopinLaunch"]["picks"][number];

/**
 * «¿Te falta algo?» de la landing de Shopin. Lista los servicios ACTIVOS del panel de Shopin (la misma
 * fuente que la web) y deja marcar cuáles salen en el bloque debajo de los planes, con la frase de cada
 * tarjeta. Se guarda por id del servicio: renombrarlo en Shopin no lo saca del bloque.
 */
export function LaunchPicker({ services, picks, onChange }: { services: ShopinService[]; picks: Pick[]; onChange: (p: Pick[]) => void }) {
  const byId = new Map(picks.map((p) => [p.id, p]));
  const toggle = (s: ShopinService, on: boolean) =>
    onChange(on ? [...picks, { id: s.id, hook: "" }] : picks.filter((p) => p.id !== s.id));
  const setHook = (id: string, hook: string) => onChange(picks.map((p) => (p.id === id ? { ...p, hook } : p)));
  const shown = services.filter((s) => byId.has(s.id)).length;
  return (
    <div className="adm-sec">
      <h2>Servicios adicionales y «¿Te falta algo?»</h2>
      <p className="adm-help">
        Los servicios adicionales de la landing salen en vivo del panel de Shopin: solo aparecen los <b>activos</b>, con su
        descripción y precio. Para sumar, quitar o cambiar uno, hazlo en Shopin › Servicios. Aquí marcas cuáles salen también
        en «¿Te falta algo?», debajo de los planes, sin precio. {shown ? `Hoy se muestran ${shown}.` : "Sin ninguno marcado, ese bloque no aparece."}
      </p>
      {services.length ? services.map((s) => {
        const p = byId.get(s.id);
        return (
          <div className="adm-sec" style={{ padding: 14 }} key={s.id}>
            <label className="adm-chk">
              <input type="checkbox" checked={!!p} onChange={(e) => toggle(s, e.target.checked)} />
              <b>{s.name}</b>
            </label>
            {p ? (
              <div className="adm-f">
                <label htmlFor={`launch-hook-${s.id}`}>Frase de la tarjeta (vacío = el nombre del servicio)</label>
                <input id={`launch-hook-${s.id}`} value={p.hook} placeholder="¿Todavía no tienes logo ni colores de marca?"
                  onChange={(e) => setHook(s.id, e.target.value)} />
              </div>
            ) : null}
          </div>
        );
      }) : <p className="adm-help">No hay servicios activos en Shopin (o no se pudieron leer). Mientras tanto, la sección de servicios no sale en la web.</p>}
    </div>
  );
}
