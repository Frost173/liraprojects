import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { obtenerUsuarioActual } from "@/lib/auth";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const usuario = await obtenerUsuarioActual();

    if (!usuario) {
      return NextResponse.json(
        {
          ok: false,
          message: "No autorizado.",
        },
        { status: 401 },
      );
    }

    const { id } = await params;
    const idTarea = Number(id);

    if (!Number.isInteger(idTarea)) {
      return NextResponse.json(
        {
          ok: false,
          message: "La tarea no es válida.",
        },
        { status: 400 },
      );
    }

    // Obtener la tarea
    const tarea = await prisma.tareas.findUnique({
      where: {
        id_tarea: idTarea,
      },
      select: {
        id_tarea: true,
        id_proyecto: true,
        id_responsable: true,
        titulo: true,
        estado: true,
      },
    });

    if (!tarea) {
      return NextResponse.json(
        {
          ok: false,
          message: "La tarea no existe.",
        },
        { status: 404 },
      );
    }

    // Solo el responsable asignado puede aceptar la tarea
    if (tarea.id_responsable !== usuario.id_usuario) {
      return NextResponse.json(
        {
          ok: false,
          message: "Esta tarea no está asignada a tu usuario.",
        },
        { status: 403 },
      );
    }

    // Verificar que siga perteneciendo al proyecto
    const membresia = await prisma.miembrosProyecto.findFirst({
      where: {
        id_proyecto: tarea.id_proyecto,
        id_usuario: usuario.id_usuario,
        estado: "ACTIVO",
      },
    });

    if (!membresia) {
      return NextResponse.json(
        {
          ok: false,
          message: "Ya no perteneces a este proyecto.",
        },
        { status: 403 },
      );
    }

    if (membresia.rol_en_proyecto !== "COLABORADOR") {
      return NextResponse.json(
        {
          ok: false,
          message: "Solo el colaborador responsable puede aceptar la tarea.",
        },
        { status: 403 },
      );
    }

    // Solo una tarea pendiente puede ser aceptada
    if (tarea.estado !== "Pendiente") {
      return NextResponse.json(
        {
          ok: false,
          message: "La tarea ya fue aceptada o cambió de estado.",
        },
        { status: 409 },
      );
    }

    // Buscar al Jefe de Proyecto para notificarlo
    const jefeProyecto = await prisma.miembrosProyecto.findFirst({
      where: {
        id_proyecto: tarea.id_proyecto,
        rol_en_proyecto: "JEFE_PROYECTO",
        estado: "ACTIVO",
      },
      select: {
        id_usuario: true,
      },
    });

    // Actualizamos todo en una transacción
    await prisma.$transaction(async (tx) => {
      const actualizacion = await tx.tareas.updateMany({
  where: {
    id_tarea: tarea.id_tarea,
    id_responsable: usuario.id_usuario,
    estado: "Pendiente",
  },
  data: {
  estado: "En Progreso",
  porcentaje_avance: 0,
  fecha_actualizacion: new Date(),
},
});

if (actualizacion.count !== 1) {
  throw new Error("TAREA_YA_ACEPTADA");
}

      // Registrar actividad del proyecto
      await tx.actividadProyecto.create({
        data: {
          id_proyecto: tarea.id_proyecto,
          id_usuario: usuario.id_usuario,
          tipo: "TAREA_ACEPTADA",
          descripcion: `${usuario.nombre_completo} aceptó la tarea "${tarea.titulo}".`,
          entidad: "TAREA",
          id_entidad: BigInt(tarea.id_tarea),
        },
      });

      // Notificar al Jefe de Proyecto
      if (jefeProyecto && jefeProyecto.id_usuario !== usuario.id_usuario) {
        await tx.notificaciones.create({
          data: {
            id_usuario: jefeProyecto.id_usuario,
            tipo: "TAREA_ACEPTADA",
            titulo: "Tarea aceptada",
            mensaje: `${usuario.nombre_completo} aceptó la tarea "${tarea.titulo}".`,
            id_proyecto: tarea.id_proyecto,
            id_tarea: tarea.id_tarea,
          },
        });
      }
    });

    return NextResponse.json({
      ok: true,
      message: "Tarea aceptada correctamente.",
    });
  } catch (error) {
  if (
    error instanceof Error &&
    error.message === "TAREA_YA_ACEPTADA"
  ) {
    return NextResponse.json(
      {
        ok: false,
        message:
          "La tarea ya fue aceptada o cambió de estado. Actualiza la página.",
      },
      { status: 409 },
    );
  }

  console.error("Error al aceptar tarea:", error);

    return NextResponse.json(
      {
        ok: false,
        message: "Ocurrió un error al aceptar la tarea.",
      },
      { status: 500 },
    );
  }
}
