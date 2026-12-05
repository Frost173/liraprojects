import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { obtenerUsuarioActual } from "@/lib/auth";

export async function PATCH(
  request: Request,
  context: {
    params: Promise<{ id: string }>;
  },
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

    const { id } = await context.params;
    const idTarea = Number(id);

    if (!Number.isInteger(idTarea)) {
      return NextResponse.json(
        {
          ok: false,
          message: "Tarea inválida.",
        },
        { status: 400 },
      );
    }

    const tareaActual = await prisma.tareas.findUnique({
      where: {
        id_tarea: idTarea,
      },
    });

    if (!tareaActual) {
      return NextResponse.json(
        {
          ok: false,
          message: "La tarea no existe.",
        },
        { status: 404 },
      );
    }

    // IMPORTANTE:
    // Solo el JEFE_PROYECTO puede administrar las tareas.
    const membresia = await prisma.miembrosProyecto.findFirst({
      where: {
        id_proyecto: tareaActual.id_proyecto,
        id_usuario: usuario.id_usuario,
        estado: "ACTIVO",
        rol_en_proyecto: "JEFE_PROYECTO",
      },
    });

    if (!membresia) {
      return NextResponse.json(
        {
          ok: false,
          message: "No tienes permisos para editar esta tarea.",
        },
        { status: 403 },
      );
    }

    const body = await request.json();

    const {
      titulo,
      descripcion,
      id_sprint,
      estado,
      prioridad,
      fecha_inicio,
      fecha_limite,
    } = body;

    if (!titulo?.trim()) {
      return NextResponse.json(
        {
          ok: false,
          message: "El nombre de la tarea es obligatorio.",
        },
        { status: 400 },
      );
    }

    if (!descripcion?.trim()) {
      return NextResponse.json(
        {
          ok: false,
          message: "La descripción es obligatoria.",
        },
        { status: 400 },
      );
    }

    if (!id_sprint) {
      return NextResponse.json(
        {
          ok: false,
          message: "Selecciona un sprint.",
        },
        { status: 400 },
      );
    }

    const sprint = await prisma.sprints.findFirst({
      where: {
        id_sprint: Number(id_sprint),
        id_proyecto: tareaActual.id_proyecto,
      },
    });

    if (!sprint) {
      return NextResponse.json(
        {
          ok: false,
          message: "El sprint seleccionado no pertenece al proyecto.",
        },
        { status: 400 },
      );
    }

    await prisma.$transaction(async (tx) => {
      await tx.tareas.update({
        where: {
          id_tarea: idTarea,
        },

        data: {
          titulo: titulo.trim(),
          descripcion: descripcion.trim(),
          id_sprint: Number(id_sprint),
          estado,
          prioridad,

          fecha_inicio: fecha_inicio
            ? new Date(`${fecha_inicio}T00:00:00.000Z`)
            : null,

          fecha_limite: fecha_limite
            ? new Date(`${fecha_limite}T00:00:00.000Z`)
            : null,

          fecha_actualizacion: new Date(),
        },
      });

      await tx.actividadProyecto.create({
        data: {
          id_proyecto: tareaActual.id_proyecto,
          id_usuario: usuario.id_usuario,
          tipo: "TAREA_EDITADA",
          descripcion: `${usuario.nombre_completo} editó la tarea "${titulo.trim()}".`,
          entidad: "TAREA",
          id_entidad: BigInt(idTarea),
        },
      });
    });

    return NextResponse.json({
      ok: true,
      message: "Tarea actualizada correctamente.",
    });
  } catch (error) {
    console.error("Error al editar tarea:", error);

    return NextResponse.json(
      {
        ok: false,
        message: "Ocurrió un error al actualizar la tarea.",
      },
      { status: 500 },
    );
  }
}
