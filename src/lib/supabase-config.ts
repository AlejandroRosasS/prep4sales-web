// Proyecto Supabase compartido de Prep4Sales. La URL y la clave publicable son públicas por diseño
// (viajan al navegador); la seguridad la ponen las políticas RLS de web_docs. Se pueden sobrescribir por entorno.
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://zfuauxcppeiqfdpjobxk.supabase.co";
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_HZo6aHetnr88wRpzE1vr6Q_epunxiRo";
export const CONTENT_TAG = "web-content";
