import { NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { obtenerUsuarioActual } from "@/lib/auth";

const proyectoSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(3, "El nombre debe tener al menos 3 caracteres")
    .max(150),

  descripcion: z.string().trim().min(5, "Ingresa una descripción").max(1000),

  objetivo: z.string().trim().max(1000).optional(),

  cliente: z.string().trim().max(150).optional(),

  fecha_inicio: z.string().min(1, "Selecciona una fecha de inicio"),

  fecha_fin: z.string().min(1, "Selecciona una fecha de fin"),

  prioridad: z.enum(["Alta", "Media", "Baja"]),

  etiquetas: z.array(z.string().trim().min(1).max(50)).max(10).optional(),
});

export async function POST(request: Request) {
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

    const body = await request.json();

    const resultado = proyectoSchema.safeParse(body);

    if (!resultado.success) {
      return NextResponse.json(
        {
          ok: false,
          message: "Datos del proyecto inválidos",
          errors: resultado.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const datos = resultado.data;

    const fechaInicio = new Date(`${datos.fecha_inicio}T00:00:00`);
    const fechaFin = new Date(`${datos.fecha_fin}T00:00:00`);

    if (fechaFin < fechaInicio) {
      return NextResponse.json(
        {
          ok: false,
          message: "La fecha de fin no puede ser anterior a la fecha de inicio",
        },
        { status: 400 },
      );
    }

    const proyecto = await prisma.$transaction(async (tx) => {
      const nuevoProyecto = await tx.proyectos.create({
        data: {
          nombre: datos.nombre,
          descripcion: datos.descripcion,
          objetivos: datos.objetivo || null,
          cliente: datos.cliente || null,
          fecha_inicio: fechaInicio,
          fecha_fin: fechaFin,
          prioridad: datos.prioridad,
          estado: "En Curso",
          id_creador: usuario.id_usuario,
        },
      });

      await tx.miembrosProyecto.create({
        data: {
          id_proyecto: nuevoProyecto.id_proyecto,
          id_usuario: usuario.id_usuario,
          rol_en_proyecto: "ADMINISTRADOR",
          estado: "ACTIVO",
        },
      });

      if (datos.etiquetas && datos.etiquetas.length > 0) {
        await tx.etiquetasProyecto.createMany({
          data: datos.etiquetas.map((etiqueta) => ({
            id_proyecto: proyecto.id_proyecto,
            nombre: etiqueta,
          })),
        });
      }

      return nuevoProyecto;
    });

    return NextResponse.json(
      {
        ok: true,
        message: "Proyecto creado correctamente",
        proyecto,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error al crear proyecto:", error);

    return NextResponse.json(
      {
        ok: false,
        message: "No se pudo crear el proyecto",
      },
      { status: 500 },
    );
  }
}
