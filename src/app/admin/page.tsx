import { AdminApp } from "@/components/admin/AdminApp";

// «Sincronizar ahora» de Google por producto puede tardar (carga inicial de 16 meses).
export const maxDuration = 300;

export default function AdminPage() {
  return <AdminApp />;
}
