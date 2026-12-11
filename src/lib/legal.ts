import type { Content } from "@/content/defaults";

/** «Free S/ 0, Pro S/ 19.90 y Deluxe S/ 69.90 al mes», desde los planes del bloque Shopin. */
function plansText(c: Content) {
  const list = c.shopinBlock.plans.filter((p) => p.name && p.price).map((p) => `${p.name} ${p.price}`);
  if (!list.length) return "los que se muestran en la web de Shopin";
  const joined = list.length > 1 ? `${list.slice(0, -1).join(", ")} y ${list[list.length - 1]}` : list[0];
  return `${joined} al mes`;
}

/** Reemplaza {legalName}, {ruc}, {address}, {email}, {phone}, {hours} y {shopinPlans}. Una variable desconocida queda tal cual. */
export function fillLegal(text: string, c: Content) {
  const vars: Record<string, string> = { ...c.company, email: c.site.email, shopinPlans: plansText(c) };
  return text.replace(/\{(\w+)\}/g, (m, k: string) => vars[k] ?? m);
}
