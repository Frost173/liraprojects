import { NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { obtenerUsuarioActual } from "@/lib/auth";

const editarProyectoSchema = z.object({
  nombre: z.string().trim().min(3).max(150),

  descripcion: z.string().trim().min(5).max(1000),

  objetivos: z.string().trim().max(1000).optional(),

  cliente: z.string().trim().max(150).optional(),

  fecha_inicio: z.string().min(1),

  fecha_fin: z.string().min(1),

  prioridad: z.enum(["Alta", "Media", "Baja"]),

  estado: z.enum([
    "En Curso",
    "En Planificación",
    "En Pausa",
    "Finalizado",
    "Cancelado",
  ]),
});

export async function PUT(
  request: Request,
  context: {
    params: Promise<{
      id: string;
    }>;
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
        {
          status: 401,
        },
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
        {
          status: 400,
        },
      );
    }

    const body = await request.json();

    const resultado = editarProyectoSchema.safeParse(body);

    if (!resultado.success) {
      return NextResponse.json(
        {
          ok: false,
          message: "Los datos ingresados no son válidos.",
        },
        {
          status: 400,
        },
      );
    }

    const datos = resultado.data;

    const fechaInicio = new Date(`${datos.fecha_inicio}T00:00:00.000Z`);

    const fechaFin = new Date(`${datos.fecha_fin}T00:00:00.000Z`);

    if (fechaFin < fechaInicio) {
      return NextResponse.json(
        {
          ok: false,
          message:
            "La fecha de fin no puede ser anterior a la fecha de inicio.",
        },
        {
          status: 400,
        },
      );
    }

    const membresia = await prisma.miembrosProyecto.findFirst({
      where: {
        id_proyecto: idProyecto,
        id_usuario: usuario.id_usuario,
        estado: "ACTIVO",
        rol_en_proyecto: "ADMINISTRADOR",
      },
    });

    if (!membresia) {
      return NextResponse.json(
        {
          ok: false,
          message: "No tienes permisos para editar este proyecto.",
        },
        {
          status: 403,
        },
      );
    }

    const proyecto = await prisma.proyectos.update({
      where: {
        id_proyecto: idProyecto,
      },

      data: {
        nombre: datos.nombre,
        descripcion: datos.descripcion,
        objetivos: datos.objetivos || null,
        cliente: datos.cliente || null,
        fecha_inicio: fechaInicio,
        fecha_fin: fechaFin,
        prioridad: datos.prioridad,
        estado: datos.estado,
      },

      select: {
        id_proyecto: true,
        nombre: true,
        estado: true,
      },
    });

    return NextResponse.json({
      ok: true,
      message: "Proyecto actualizado correctamente.",
      proyecto,
    });
  } catch (error) {
    console.error("Error al editar proyecto:", error);

    return NextResponse.json(
      {
        ok: false,
        message: "Error interno del servidor.",
      },
      {
        status: 500,
      },
    );
  }
}
