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
    // 1. BUSCAR TAREA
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
    // 2. VERIFICAR QUE SEA JEFE DEL PROYECTO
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
          message: "No tienes permisos para aprobar esta tarea.",
        },
        { status: 403 },
      );
    }

    // =========================================================
    // 3. VALIDAR ESTADO
    // =========================================================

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
    // 4. ACTUALIZAR TAREA + HISTORIAL
    // =========================================================

    await prisma.$transaction(async (tx) => {
      const actualizacion = await tx.tareas.updateMany({
  where: {
    id_tarea: tarea.id_tarea,
    estado: "En Revisión",
  },
  data: {
    estado: "Completada",
    porcentaje_avance: 100,
    fecha_actualizacion: new Date(),
  },
});

if (actualizacion.count !== 1) {
  throw new Error("TAREA_YA_PROCESADA");
}

      await tx.historialTareas.create({
        data: {
          id_tarea: tarea.id_tarea,
          id_usuario: usuario.id_usuario,

          // IMPORTANTE:
          // Este valor sí está permitido por
          // CK_HistorialTareas_Evento
          tipo_evento: "CAMBIO_ESTADO",

          campo_modificado: "estado",
          valor_anterior: "En Revisión",
          valor_nuevo: "Completada",
          comentario: "La entrega fue revisada y aprobada.",
        },
      });
    });

    return NextResponse.json({
      ok: true,
      message: "Tarea aprobada correctamente.",
    });
} catch (error) {
  if (
    error instanceof Error &&
    error.message === "TAREA_YA_PROCESADA"
  ) {
    return NextResponse.json(
      {
        ok: false,
        message:
          "La tarea ya fue procesada o cambió de estado. Actualiza la página.",
      },
      { status: 409 },
    );
  }

  console.error("Error al aprobar tarea:", error);

    return NextResponse.json(
      {
        ok: false,
        message: "Ocurrió un error al aprobar la tarea.",
      },
      { status: 500 },
    );
  }
}
