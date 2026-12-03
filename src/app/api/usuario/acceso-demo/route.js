import { NextResponse } from "next/server";
import prisma from "../../../../lib/prisma";
import { createSessionToken, SESSION_COOKIE, SESSION_MAX_AGE } from "../../../../lib/auth/session";

// Acceso exclusivo para la presentación del 3 de diciembre de 2026 (hora de Chile).
const FIN_DEMO = Date.parse("2026-12-04T03:00:00Z") / 1000;
const RUT_DEMO = "107654321";

export async function POST(request) {
  const now = Math.floor(Date.now() / 1000);
  if (now >= FIN_DEMO) return NextResponse.json({ message: "El acceso de demostración ya finalizó." }, { status: 403 });

  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return NextResponse.json({ message: "Origen no permitido." }, { status: 403 });

  try {
    const usuario = await prisma.usuario.findUnique({
      where: { rut: RUT_DEMO },
      select: { usuario_id: true, estudiante: { select: { nombre: true, apellido: true } }, docente: { select: { usuario_id: true } }, administrador: { select: { usuario_id: true } } },
    });
    if (!usuario?.estudiante || usuario.docente || usuario.administrador) {
      return NextResponse.json({ message: "La cuenta de demostración no está disponible." }, { status: 503 });
    }

    const token = createSessionToken({ usuario_id: usuario.usuario_id, role: "estudiante", nombre: usuario.estudiante.nombre, apellido: usuario.estudiante.apellido, demo: true, expiraEn: FIN_DEMO });
    const response = NextResponse.json({ message: "Acceso de demostración iniciado." });
    response.cookies.set(SESSION_COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: Math.min(SESSION_MAX_AGE, FIN_DEMO - now) });
    return response;
  } catch (error) {
    console.error("No fue posible iniciar el acceso de demostración:", error);
    return NextResponse.json({ message: "No fue posible iniciar la demostración." }, { status: 503 });
  }
}
