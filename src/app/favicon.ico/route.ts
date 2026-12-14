import { NextResponse } from "next/server";
import { getContent } from "@/lib/content";

// Los navegadores piden /favicon.ico por su cuenta: lleva al ícono vigente (editable en /admin › Imágenes).
export async function GET(req: Request) {
  const c = await getContent();
  return NextResponse.redirect(new URL(c.images.favicon, req.url), 307);
}
