import { NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { obtenerUsuarioActual } from "@/lib/auth";

const sprintSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(3, "El nombre debe tener al menos 3 caracteres.")
    .max(100),

  objetivo: z.string().trim().min(5, "Ingresa un objetivo para el sprint."),

  fecha_inicio: z.string().min(1, "Selecciona la fecha de inicio."),

  fecha_fin: z.string().min(1, "Selecciona la fecha de fin."),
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

    // Solo el JEFE DE PROYECTO administra sprints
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
          message: "No tienes permisos para crear sprints.",
        },
        { status: 403 },
      );
    }

    const body = await request.json();
    const resultado = sprintSchema.safeParse(body);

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

    // Evitamos problemas de zona horaria
    const fechaInicio = new Date(`${datos.fecha_inicio}T00:00:00.000Z`);

    const fechaFin = new Date(`${datos.fecha_fin}T00:00:00.000Z`);

    if (fechaFin < fechaInicio) {
      return NextResponse.json(
        {
          ok: false,
          message:
            "La fecha de fin no puede ser anterior a la fecha de inicio.",
        },
        { status: 400 },
      );
    }

    const proyecto = await prisma.proyectos.findUnique({
      where: {
        id_proyecto: idProyecto,
      },
      select: {
        id_proyecto: true,
        nombre: true,
        fecha_inicio: true,
        fecha_fin: true,
      },
    });

    if (!proyecto) {
      return NextResponse.json(
        {
          ok: false,
          message: "El proyecto no existe.",
        },
        { status: 404 },
      );
    }

    // El sprint debe estar dentro del periodo del proyecto
    if (proyecto.fecha_inicio && fechaInicio < proyecto.fecha_inicio) {
      return NextResponse.json(
        {
          ok: false,
          message: "El sprint no puede iniciar antes que el proyecto.",
        },
        { status: 400 },
      );
    }

    if (proyecto.fecha_fin && fechaFin > proyecto.fecha_fin) {
      return NextResponse.json(
        {
          ok: false,
          message: "El sprint no puede finalizar después del proyecto.",
        },
        { status: 400 },
      );
    }

    const sprintExistente = await prisma.sprints.findFirst({
      where: {
        id_proyecto: idProyecto,
        nombre: datos.nombre,
      },
    });

    if (sprintExistente) {
      return NextResponse.json(
        {
          ok: false,
          message: "Ya existe un sprint con ese nombre.",
        },
        { status: 409 },
      );
    }

    const sprint = await prisma.$transaction(async (tx) => {
      const nuevoSprint = await tx.sprints.create({
        data: {
          id_proyecto: idProyecto,
          nombre: datos.nombre,
          objetivo: datos.objetivo,
          fecha_inicio: fechaInicio,
          fecha_fin: fechaFin,
          estado: "NO_INICIADO",
          creado_por: usuario.id_usuario,
        },
      });

      await tx.actividadProyecto.create({
        data: {
          id_proyecto: idProyecto,
          id_usuario: usuario.id_usuario,
          tipo: "SPRINT_CREADO",
          descripcion: `${usuario.nombre_completo} creó el sprint "${datos.nombre}".`,
          entidad: "SPRINT",
          id_entidad: BigInt(nuevoSprint.id_sprint),
        },
      });

      return nuevoSprint;
    });

    return NextResponse.json(
      {
        ok: true,
        message: "Sprint creado correctamente.",
        sprint: {
          id_sprint: sprint.id_sprint,
          nombre: sprint.nombre,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error al crear sprint:", error);

    return NextResponse.json(
      {
        ok: false,
        message: "Error al crear el sprint.",
      },
      { status: 500 },
    );
  }
}
