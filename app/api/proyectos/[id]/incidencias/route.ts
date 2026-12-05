
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { obtenerUsuarioActual } from "@/lib/auth";
import { z } from "zod";

const esquemaIncidencia = z.object({
  titulo: z.string().trim().min(3).max(200),
  descripcion: z.string().trim().min(3),
  prioridad: z.enum(["Alta", "Media", "Baja"]),
  id_responsable: z.number().int().positive().nullable(),
  id_sprint: z.number().int().positive().nullable(),
  id_tarea: z.number().int().positive().nullable(),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const usuario = await obtenerUsuarioActual();

    if (!usuario) {
      return NextResponse.json(
        { message: "No autorizado." },
        { status: 401 },
      );
    }

    const { id } = await params;
    const idProyecto = Number(id);

    if (!Number.isSafeInteger(idProyecto) || idProyecto <= 0) {
      return NextResponse.json(
        { message: "Proyecto inválido." },
        { status: 400 },
      );
    }

    const membresia = await prisma.miembrosProyecto.findFirst({
      where: {
        id_proyecto: idProyecto,
        id_usuario: usuario.id_usuario,
        estado: "ACTIVO",
      },
    });

    if (!membresia) {
      return NextResponse.json(
        { message: "No perteneces a este proyecto." },
        { status: 403 },
      );
    }

    const cuerpo = await request.json();
    const validacion = esquemaIncidencia.safeParse(cuerpo);

    if (!validacion.success) {
      return NextResponse.json(
        { message: "Verifica los datos de la incidencia." },
        { status: 400 },
      );
    }

    const {
      titulo,
      descripcion,
      prioridad,
      id_responsable,
      id_sprint,
      id_tarea,
    } = validacion.data;

    if (id_responsable !== null) {
      const responsable = await prisma.miembrosProyecto.findFirst({
        where: {
          id_proyecto: idProyecto,
          id_usuario: id_responsable,
          estado: "ACTIVO",
        },
      });

      if (!responsable) {
        return NextResponse.json(
          { message: "El responsable no pertenece al proyecto." },
          { status: 400 },
        );
      }
    }

    if (id_sprint !== null) {
      const sprint = await prisma.sprints.findFirst({
        where: {
          id_sprint,
          id_proyecto: idProyecto,
        },
      });

      if (!sprint) {
        return NextResponse.json(
          { message: "El sprint seleccionado no pertenece al proyecto." },
          { status: 400 },
        );
      }
    }

    if (id_tarea !== null) {
      const tarea = await prisma.tareas.findFirst({
        where: {
          id_tarea,
          id_proyecto: idProyecto,
        },
        select: {
          id_sprint: true,
        },
      });

      if (!tarea) {
        return NextResponse.json(
          { message: "La tarea seleccionada no pertenece al proyecto." },
          { status: 400 },
        );
      }

      if (id_sprint !== null && tarea.id_sprint !== id_sprint) {
        return NextResponse.json(
          { message: "La tarea no pertenece al sprint seleccionado." },
          { status: 400 },
        );
      }
    }

    const incidencia = await prisma.$transaction(async (tx) => {
      const nueva = await tx.incidencias.create({
        data: {
          id_proyecto: idProyecto,
          titulo,
          descripcion,
          prioridad,
          estado: "Abierta",
          id_reportador: usuario.id_usuario,
          id_responsable,
          id_sprint,
          id_tarea,
        },
      });

      await tx.historialIncidencias.create({
        data: {
          id_incidencia: nueva.id_incidencia,
          id_usuario: usuario.id_usuario,
          tipo_evento: "CREACION",
          estado_nuevo: "Abierta",
          comentario: "Incidencia registrada.",
        },
      });

      await tx.actividadProyecto.create({
        data: {
          id_proyecto: idProyecto,
          id_usuario: usuario.id_usuario,
          tipo: "INCIDENCIA_CREADA",
          descripcion: `Registró la incidencia: ${titulo}`,
          entidad: "INCIDENCIA",
          id_entidad: BigInt(nueva.id_incidencia),
        },
      });

      return nueva;
    });

    return NextResponse.json(
      {
        message: "Incidencia registrada correctamente.",
        id_incidencia: incidencia.id_incidencia,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error al registrar incidencia:", error);

    return NextResponse.json(
      { message: "Ocurrió un error al registrar la incidencia." },
      { status: 500 },
    );
  }
}
