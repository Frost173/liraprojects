
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { obtenerUsuarioActual } from "@/lib/auth";

export const dynamic = "force-dynamic";

function idValido(valor: unknown): valor is number {
  return (
    typeof valor === "number" &&
    Number.isSafeInteger(valor) &&
    valor > 0
  );
}

async function esMiembroActivo(
  proyectoId: number,
  usuarioId: number
) {
  const miembro = await prisma.miembrosProyecto.findFirst({
    where: {
      id_proyecto: proyectoId,
      id_usuario: usuarioId,
      estado: "ACTIVO",
    },
    select: { id_miembro: true },
  });

  return Boolean(miembro);
}

// GET: consultar mensajes grupales o privados
export async function GET(request: NextRequest) {
  try {
    const usuario = await obtenerUsuarioActual();

    if (!usuario) {
      return NextResponse.json(
        { error: "No autorizado" },
        { status: 401 }
      );
    }

    const proyectoId = Number(
      request.nextUrl.searchParams.get("proyectoId")
    );

    const destinatarioParametro =
      request.nextUrl.searchParams.get("destinatarioId");

    if (!idValido(proyectoId)) {
      return NextResponse.json(
        { error: "Proyecto inválido" },
        { status: 400 }
      );
    }

    if (
      !(await esMiembroActivo(proyectoId, usuario.id_usuario))
    ) {
      return NextResponse.json(
        { error: "No perteneces a este proyecto" },
        { status: 403 }
      );
    }

    // Sin destinatario = conversación grupal.
    // Con destinatario = conversación privada entre dos usuarios.
    let filtroConversacion;

    if (
      destinatarioParametro === null ||
      destinatarioParametro === ""
    ) {
      filtroConversacion = {
        id_proyecto: proyectoId,
        id_destinatario: null,
      };
    } else {
      const destinatarioId = Number(destinatarioParametro);

      if (
        !idValido(destinatarioId) ||
        destinatarioId === usuario.id_usuario
      ) {
        return NextResponse.json(
          { error: "Destinatario inválido" },
          { status: 400 }
        );
      }

      if (!(await esMiembroActivo(proyectoId, destinatarioId))) {
        return NextResponse.json(
          { error: "El destinatario no pertenece al proyecto" },
          { status: 403 }
        );
      }

      filtroConversacion = {
        id_proyecto: proyectoId,
        OR: [
          {
            id_usuario: usuario.id_usuario,
            id_destinatario: destinatarioId,
          },
          {
            id_usuario: destinatarioId,
            id_destinatario: usuario.id_usuario,
          },
        ],
      };
    }

    const registros = await prisma.mensajesProyecto.findMany({
      where: filtroConversacion,
      include: {
        Usuarios: {
          select: {
            id_usuario: true,
            nombre_completo: true,
          },
        },
      },
      orderBy: [
        { fecha_envio: "desc" },
        { id_mensaje: "desc" },
      ],
      take: 100,
    });

    const mensajes = registros.reverse().map((mensaje) => ({
      id_mensaje: mensaje.id_mensaje,
      id_usuario: mensaje.id_usuario,
      nombre_usuario: mensaje.Usuarios.nombre_completo,
      contenido: mensaje.contenido,
      fecha_envio: mensaje.fecha_envio.toISOString(),
    }));

    return NextResponse.json(
      { mensajes },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("Error al consultar mensajes:", error);

    return NextResponse.json(
      { error: "No se pudieron obtener los mensajes" },
      { status: 500 }
    );
  }
}

// POST: enviar mensaje grupal o privado
export async function POST(request: NextRequest) {
  try {
    const usuario = await obtenerUsuarioActual();

    if (!usuario) {
      return NextResponse.json(
        { error: "No autorizado" },
        { status: 401 }
      );
    }

    const body = await request.json();

    const proyectoId = body.proyectoId;
    const contenido = body.contenido;
    const destinatarioId = body.destinatarioId ?? null;

    if (!idValido(proyectoId)) {
      return NextResponse.json(
        { error: "Proyecto inválido" },
        { status: 400 }
      );
    }

    if (
      typeof contenido !== "string" ||
      !contenido.trim() ||
      contenido.trim().length > 2000
    ) {
      return NextResponse.json(
        { error: "El mensaje debe tener entre 1 y 2000 caracteres" },
        { status: 400 }
      );
    }

    if (
      !(await esMiembroActivo(proyectoId, usuario.id_usuario))
    ) {
      return NextResponse.json(
        { error: "No perteneces a este proyecto" },
        { status: 403 }
      );
    }

    if (destinatarioId !== null) {
      if (
        !idValido(destinatarioId) ||
        destinatarioId === usuario.id_usuario
      ) {
        return NextResponse.json(
          { error: "Destinatario inválido" },
          { status: 400 }
        );
      }

      if (!(await esMiembroActivo(proyectoId, destinatarioId))) {
        return NextResponse.json(
          { error: "El destinatario no pertenece al proyecto" },
          { status: 403 }
        );
      }
    }

    const mensaje = await prisma.mensajesProyecto.create({
      data: {
        id_proyecto: proyectoId,
        id_usuario: usuario.id_usuario,
        id_destinatario: destinatarioId,
        contenido: contenido.trim(),
      },
    });

    return NextResponse.json(
      {
        mensaje: {
          id_mensaje: mensaje.id_mensaje,
          id_usuario: mensaje.id_usuario,
          id_destinatario: mensaje.id_destinatario,
          contenido: mensaje.contenido,
          fecha_envio: mensaje.fecha_envio.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error al enviar mensaje:", error);

    return NextResponse.json(
      { error: "No se pudo enviar el mensaje" },
      { status: 500 }
    );
  }
}
