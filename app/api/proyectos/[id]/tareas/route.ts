import { NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { obtenerUsuarioActual } from "@/lib/auth";

const tareaSchema = z.object({
  titulo: z.string().trim().min(3).max(200),

  descripcion: z.string().trim().min(3),

  id_sprint: z.number().int().positive(),

  estado: z.enum(["Pendiente", "En Progreso", "En Revisión"]),

  prioridad: z.enum(["Alta", "Media", "Baja"]),

  id_responsable: z.number().int().positive(),

  fecha_limite: z.string().min(1),
});

export async function POST(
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
    const idProyecto = Number(id);

    if (!Number.isInteger(idProyecto)) {
      return NextResponse.json(
        {
          ok: false,
          message: "Proyecto inválido.",
        },
        { status: 400 },
      );
    }

    // Jordan debe ser JEFE_PROYECTO
    const membresia = await prisma.miembrosProyecto.findFirst({
      where: {
        id_proyecto: idProyecto,
        id_usuario: usuario.id_usuario,
        estado: "ACTIVO",
      },
    });

    if (!membresia || membresia.rol_en_proyecto !== "JEFE_PROYECTO") {
      return NextResponse.json(
        {
          ok: false,
          message: "No tienes permisos para crear tareas.",
        },
        { status: 403 },
      );
    }

    const body = await request.json();
    const resultado = tareaSchema.safeParse(body);

    if (!resultado.success) {
      return NextResponse.json(
        {
          ok: false,
          message: resultado.error.issues[0]?.message ?? "Datos inválidos.",
        },
        { status: 400 },
      );
    }

    const datos = resultado.data;

    // Comprobar que el Sprint pertenece a ESTE proyecto
    const sprint = await prisma.sprints.findFirst({
      where: {
        id_sprint: datos.id_sprint,
        id_proyecto: idProyecto,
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

    // Comprobar que el responsable pertenece al proyecto
    const responsable = await prisma.miembrosProyecto.findFirst({
      where: {
        id_proyecto: idProyecto,
        id_usuario: datos.id_responsable,
        estado: "ACTIVO",
      },

      include: {
        Usuarios: {
          select: {
            nombre_completo: true,
          },
        },
      },
    });

    if (!responsable) {
      return NextResponse.json(
        {
          ok: false,
          message: "El responsable seleccionado no pertenece al proyecto.",
        },
        { status: 400 },
      );
    }

    const fechaLimite = new Date(`${datos.fecha_limite}T00:00:00.000Z`);

    if (Number.isNaN(fechaLimite.getTime())) {
  return NextResponse.json(
    {
      ok: false,
      message: "La fecha límite de la tarea no es válida.",
    },
    { status: 400 },
  );
}

    // La tarea debe terminar dentro del Sprint
    if (fechaLimite > sprint.fecha_fin) {
      return NextResponse.json(
        {
          ok: false,
          message:
            "La fecha límite de la tarea no puede superar la fecha de fin del sprint.",
        },
        { status: 400 },
      );
    }

    if (fechaLimite < sprint.fecha_inicio) {
      return NextResponse.json(
        {
          ok: false,
          message:
            "La fecha límite de la tarea no puede ser anterior al inicio del sprint.",
        },
        { status: 400 },
      );
    }

    const tarea = await prisma.$transaction(async (tx) => {
      // 1. Crear tarea
      const nuevaTarea = await tx.tareas.create({
        data: {
          id_proyecto: idProyecto,
          id_sprint: datos.id_sprint,

          titulo: datos.titulo,
          descripcion: datos.descripcion,

          prioridad: datos.prioridad,
          estado: datos.estado,

          porcentaje_avance: 0,

          fecha_limite: fechaLimite,

          id_responsable: datos.id_responsable,
          creado_por: usuario.id_usuario,
        },
      });

      // 2. Notificación para el responsable
      await tx.notificaciones.create({
        data: {
          id_usuario: datos.id_responsable,

          tipo: "TAREA_ASIGNADA",

          titulo: "Nueva tarea asignada",

          mensaje: `${usuario.nombre_completo} te asignó la tarea "${datos.titulo}".`,

          id_proyecto: idProyecto,

          id_tarea: nuevaTarea.id_tarea,
        },
      });

      // 3. Actividad del proyecto
      await tx.actividadProyecto.create({
        data: {
          id_proyecto: idProyecto,

          id_usuario: usuario.id_usuario,

          tipo: "TAREA_CREADA",

          descripcion: `${usuario.nombre_completo} creó la tarea "${datos.titulo}" y la asignó a ${responsable.Usuarios.nombre_completo}.`,

          entidad: "TAREA",

          id_entidad: BigInt(nuevaTarea.id_tarea),
        },
      });

      return nuevaTarea;
    });

    return NextResponse.json(
      {
        ok: true,
        message: "Tarea creada correctamente.",

        tarea: {
          id_tarea: tarea.id_tarea,
          titulo: tarea.titulo,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error al crear tarea:", error);

    return NextResponse.json(
      {
        ok: false,
        message: "Error al crear la tarea.",
      },
      { status: 500 },
    );
  }
}
