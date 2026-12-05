import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { obtenerUsuarioActual } from "@/lib/auth";

export async function PATCH(
  request: NextRequest,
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
          message: "Tarea no válida.",
        },
        { status: 400 },
      );
    }

    // =========================================================
    // 1. LEER COMENTARIO DEL JEFE
    // =========================================================

    const body = await request.json();

    const comentario = String(body.comentario ?? "").trim();

    if (comentario.length < 5) {
      return NextResponse.json(
        {
          ok: false,
          message: "Escribe una observación para el colaborador.",
        },
        { status: 400 },
      );
    }

    // =========================================================
    // 2. BUSCAR TAREA
    // =========================================================

    const tarea = await prisma.tareas.findUnique({
      where: {
        id_tarea: idTarea,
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

    // =========================================================
    // 3. VERIFICAR JEFE DE PROYECTO
    // =========================================================

    const membresia = await prisma.miembrosProyecto.findFirst({
      where: {
        id_proyecto: tarea.id_proyecto,
        id_usuario: usuario.id_usuario,
        estado: "ACTIVO",
        rol_en_proyecto: "JEFE_PROYECTO",
      },
    });

    if (!membresia) {
      return NextResponse.json(
        {
          ok: false,
          message: "No tienes permisos para solicitar cambios.",
        },
        { status: 403 },
      );
    }

    if (tarea.estado !== "En Revisión") {
      return NextResponse.json(
        {
          ok: false,
          message: "La tarea no se encuentra en revisión.",
        },
        { status: 400 },
      );
    }

    // =========================================================
    // 4. DEVOLVER A EN PROGRESO
    // =========================================================

    await prisma.$transaction(async (tx) => {
      await tx.tareas.update({
        where: {
          id_tarea: tarea.id_tarea,
        },

        data: {
          estado: "En Progreso",
          fecha_actualizacion: new Date(),
        },
      });

      // Guardamos la observación para que Luis pueda verla.
      await tx.comentariosTarea.create({
        data: {
          id_tarea: tarea.id_tarea,
          id_usuario: usuario.id_usuario,
          comentario,
        },
      });

      // Historial
      await tx.historialTareas.create({
        data: {
          id_tarea: tarea.id_tarea,
          id_usuario: usuario.id_usuario,
          tipo_evento: "CAMBIO_ESTADO",
          campo_modificado: "estado",
          valor_anterior: "En Revisión",
          valor_nuevo: "En Progreso",
          comentario,
        },
      });
    });

    return NextResponse.json({
      ok: true,
      message: "Se solicitaron cambios correctamente.",
    });
  } catch (error) {
    console.error("Error al solicitar cambios:", error);

    return NextResponse.json(
      {
        ok: false,
        message: "Ocurrió un error al solicitar cambios.",
      },
      { status: 500 },
    );
  }
}
