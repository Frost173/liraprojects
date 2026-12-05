import { NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { obtenerUsuarioActual } from "@/lib/auth";

const schema = z.object({
  respuesta: z.enum(["ACEPTAR", "RECHAZAR"]),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const usuario = await obtenerUsuarioActual();

    if (!usuario) {
      return NextResponse.json({ message: "No autorizado." }, { status: 401 });
    }

    const { id } = await params;
    const idInvitacion = BigInt(id);

    const body = await request.json();
    const resultado = schema.safeParse(body);

    if (!resultado.success) {
      return NextResponse.json(
        { message: "Respuesta inválida." },
        { status: 400 },
      );
    }

    const invitacion = await prisma.invitacionesProyecto.findUnique({
      where: {
        id_invitacion: idInvitacion,
      },

      include: {
        Proyectos: {
          select: {
            id_proyecto: true,
            nombre: true,
          },
        },

        Usuarios_InvitacionesProyecto_id_invitado_porToUsuarios: {
          select: {
            id_usuario: true,
            nombre_completo: true,
          },
        },
      },
    });

    if (!invitacion) {
      return NextResponse.json(
        { message: "La invitación no existe." },
        { status: 404 },
      );
    }

    // Solo el usuario invitado puede responder.
    if (invitacion.id_invitado !== usuario.id_usuario) {
      return NextResponse.json(
        { message: "No puedes responder esta invitación." },
        { status: 403 },
      );
    }

    if (invitacion.estado !== "PENDIENTE") {
      return NextResponse.json(
        { message: "Esta invitación ya fue respondida." },
        { status: 409 },
      );
    }

    const aceptar = resultado.data.respuesta === "ACEPTAR";

    await prisma.$transaction(async (tx) => {
      // 1. Actualizar invitación
      await tx.invitacionesProyecto.update({
        where: {
          id_invitacion: invitacion.id_invitacion,
        },
        data: {
          estado: aceptar ? "ACEPTADA" : "RECHAZADA",
          fecha_respuesta: new Date(),
        },
      });

      if (aceptar) {
        // 2. Crear membresía
        await tx.miembrosProyecto.create({
          data: {
            id_proyecto: invitacion.id_proyecto,
            id_usuario: usuario.id_usuario,
            rol_en_proyecto: invitacion.rol_propuesto,
            cargo: invitacion.cargo_propuesto,
            estado: "ACTIVO",
          },
        });

        // 3. Registrar actividad del proyecto
        await tx.actividadProyecto.create({
          data: {
            id_proyecto: invitacion.id_proyecto,
            id_usuario: usuario.id_usuario,
            tipo: "MIEMBRO_AGREGADO",
            descripcion: `${usuario.nombre_completo} se unió al proyecto como ${
              invitacion.cargo_propuesto ||
              (invitacion.rol_propuesto === "JEFE_PROYECTO"
                ? "Jefe de Proyecto"
                : "Colaborador")
            }.`,
            entidad: "INVITACION",
            id_entidad: invitacion.id_invitacion,
          },
        });
      }

      // 4. Avisar a Omar / usuario que envió la invitación
      await tx.notificaciones.create({
        data: {
          id_usuario: invitacion.id_invitado_por,

          tipo: aceptar ? "INVITACION_ACEPTADA" : "INVITACION_RECHAZADA",

          titulo: aceptar ? "Invitación aceptada" : "Invitación rechazada",

          mensaje: aceptar
            ? `${usuario.nombre_completo} aceptó tu invitación al proyecto "${invitacion.Proyectos.nombre}".`
            : `${usuario.nombre_completo} rechazó tu invitación al proyecto "${invitacion.Proyectos.nombre}".`,

          id_proyecto: invitacion.id_proyecto,
          id_invitacion: invitacion.id_invitacion,
        },
      });

      // 5. Marcar la notificación de Jordan como leída
      await tx.notificaciones.updateMany({
        where: {
          id_usuario: usuario.id_usuario,
          id_invitacion: invitacion.id_invitacion,
        },
        data: {
          leida: true,
          fecha_lectura: new Date(),
        },
      });
    });

    return NextResponse.json({
      ok: true,
      message: aceptar
        ? `Ahora formas parte de "${invitacion.Proyectos.nombre}".`
        : "Invitación rechazada.",
    });
  } catch (error) {
    console.error("Error al responder invitación:", error);

    return NextResponse.json(
      {
        message: "No se pudo responder la invitación.",
      },
      { status: 500 },
    );
  }
}
