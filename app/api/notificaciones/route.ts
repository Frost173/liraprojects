import { NextResponse } from "next/server";
import { obtenerUsuarioActual } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const usuario = await obtenerUsuarioActual();

    if (!usuario) {
      return NextResponse.json(
        {
          ok: false,
          message: "No autorizado",
        },
        { status: 401 },
      );
    }

    const notificaciones = await prisma.notificaciones.findMany({
      where: {
        id_usuario: usuario.id_usuario,
      },
      orderBy: {
        fecha_creacion: "desc",
      },
      take: 10,
    });

    const noLeidas = await prisma.notificaciones.count({
      where: {
        id_usuario: usuario.id_usuario,
        leida: false,
      },
    });

    // BigInt no puede enviarse directamente como JSON.
    const notificacionesFormateadas = notificaciones.map((notificacion) => ({
      ...notificacion,

      id_notificacion: notificacion.id_notificacion.toString(),

      id_invitacion: notificacion.id_invitacion?.toString() ?? null,
    }));

    return NextResponse.json({
      ok: true,
      noLeidas,
      notificaciones: notificacionesFormateadas,
    });
  } catch (error) {
    console.error("Error al obtener notificaciones:", error);

    return NextResponse.json(
      {
        ok: false,
        message: "Error al obtener las notificaciones",
      },
      { status: 500 },
    );
  }
}
