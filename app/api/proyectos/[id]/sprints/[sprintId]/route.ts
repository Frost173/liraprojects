
import { NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { obtenerUsuarioActual } from "@/lib/auth";

const editarSprintSchema = z.object({
  nombre: z.string().trim().min(3).max(100),
  objetivo: z.string().trim().min(5),
  fecha_inicio: z.iso.date(),
  fecha_fin: z.iso.date(),
});

export async function PATCH(
  request: Request,
  context: {
    params: Promise<{ id: string; sprintId: string }>;
  },
) {
  try {
    const usuario = await obtenerUsuarioActual();

    if (!usuario) {
      return NextResponse.json(
        { ok: false, message: "No autorizado." },
        { status: 401 },
      );
    }

    const { id, sprintId } = await context.params;
    const idProyecto = Number(id);
    const idSprint = Number(sprintId);

    if (
      !Number.isSafeInteger(idProyecto) ||
      idProyecto <= 0 ||
      !Number.isSafeInteger(idSprint) ||
      idSprint <= 0
    ) {
      return NextResponse.json(
        { ok: false, message: "Identificadores inválidos." },
        { status: 400 },
      );
    }

    const membresia = await prisma.miembrosProyecto.findFirst({
      where: {
        id_proyecto: idProyecto,
        id_usuario: usuario.id_usuario,
        estado: "ACTIVO",
        rol_en_proyecto: "JEFE_PROYECTO",
      },
    });

    if (!membresia) {
      return NextResponse.json(
        { ok: false, message: "No tienes permisos para editar sprints." },
        { status: 403 },
      );
    }

    const resultado = editarSprintSchema.safeParse(await request.json());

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
    const fechaInicio = new Date(`${datos.fecha_inicio}T00:00:00.000Z`);
    const fechaFin = new Date(`${datos.fecha_fin}T00:00:00.000Z`);

    if (fechaFin < fechaInicio) {
      return NextResponse.json(
        { ok: false, message: "La fecha de fin no puede ser anterior al inicio." },
        { status: 400 },
      );
    }

    const proyecto = await prisma.proyectos.findUnique({
      where: { id_proyecto: idProyecto },
      select: { fecha_inicio: true, fecha_fin: true },
    });

    if (!proyecto) {
      return NextResponse.json(
        { ok: false, message: "El proyecto no existe." },
        { status: 404 },
      );
    }

    if (
      (proyecto.fecha_inicio && fechaInicio < proyecto.fecha_inicio) ||
      (proyecto.fecha_fin && fechaFin > proyecto.fecha_fin)
    ) {
      return NextResponse.json(
        { ok: false, message: "Las fechas deben estar dentro del periodo del proyecto." },
        { status: 400 },
      );
    }

    const sprint = await prisma.sprints.findFirst({
      where: { id_sprint: idSprint, id_proyecto: idProyecto },
    });

    if (!sprint) {
      return NextResponse.json(
        { ok: false, message: "Sprint no encontrado." },
        { status: 404 },
      );
    }

    if (sprint.estado === "COMPLETADO") {
      return NextResponse.json(
        { ok: false, message: "No se puede editar un sprint completado." },
        { status: 409 },
      );
    }

    const duplicado = await prisma.sprints.findFirst({
      where: {
        id_proyecto: idProyecto,
        nombre: datos.nombre,
        NOT: { id_sprint: idSprint },
      },
    });

    if (duplicado) {
      return NextResponse.json(
        { ok: false, message: "Ya existe otro sprint con ese nombre." },
        { status: 409 },
      );
    }

    await prisma.$transaction(async (tx) => {
      await tx.sprints.update({
        where: { id_sprint: idSprint },
        data: {
          nombre: datos.nombre,
          objetivo: datos.objetivo,
          fecha_inicio: fechaInicio,
          fecha_fin: fechaFin,
          fecha_actualizacion: new Date(),
        },
      });

      await tx.actividadProyecto.create({
        data: {
          id_proyecto: idProyecto,
          id_usuario: usuario.id_usuario,
          tipo: "SPRINT_EDITADO",
          descripcion: `${usuario.nombre_completo} editó el sprint "${datos.nombre}".`,
          entidad: "SPRINT",
          id_entidad: BigInt(idSprint),
        },
      });
    });

    return NextResponse.json({
      ok: true,
      message: "Sprint actualizado correctamente.",
    });
  } catch (error) {
    console.error("Error al editar sprint:", error);

    return NextResponse.json(
      { ok: false, message: "Error al editar el sprint." },
      { status: 500 },
    );
  }
}


const cambiarEstadoSchema = z.object({
  estado: z.enum(["EN_CURSO", "COMPLETADO"]),
});

export async function POST(
  request: Request,
  context: {
    params: Promise<{ id: string; sprintId: string }>;
  },
) {
  try {
    const usuario = await obtenerUsuarioActual();

    if (!usuario) {
      return NextResponse.json(
        { ok: false, message: "No autorizado." },
        { status: 401 },
      );
    }

    const { id, sprintId } = await context.params;
    const idProyecto = Number(id);
    const idSprint = Number(sprintId);

    if (
      !Number.isSafeInteger(idProyecto) ||
      idProyecto <= 0 ||
      !Number.isSafeInteger(idSprint) ||
      idSprint <= 0
    ) {
      return NextResponse.json(
        { ok: false, message: "Identificadores inválidos." },
        { status: 400 },
      );
    }

    const membresia = await prisma.miembrosProyecto.findFirst({
      where: {
        id_proyecto: idProyecto,
        id_usuario: usuario.id_usuario,
        estado: "ACTIVO",
        rol_en_proyecto: "JEFE_PROYECTO",
      },
    });

    if (!membresia) {
      return NextResponse.json(
        { ok: false, message: "No tienes permisos para administrar sprints." },
        { status: 403 },
      );
    }

    const resultado = cambiarEstadoSchema.safeParse(await request.json());

    if (!resultado.success) {
      return NextResponse.json(
        { ok: false, message: "Estado inválido." },
        { status: 400 },
      );
    }

    const sprint = await prisma.sprints.findFirst({
      where: {
        id_sprint: idSprint,
        id_proyecto: idProyecto,
      },
    });

    if (!sprint) {
      return NextResponse.json(
        { ok: false, message: "Sprint no encontrado." },
        { status: 404 },
      );
    }

    const nuevoEstado = resultado.data.estado;

    const transicionValida =
      (sprint.estado === "NO_INICIADO" && nuevoEstado === "EN_CURSO") ||
      (sprint.estado === "EN_CURSO" && nuevoEstado === "COMPLETADO");

    if (!transicionValida) {
      return NextResponse.json(
        {
          ok: false,
          message: "No se permite este cambio de estado.",
        },
        { status: 409 },
      );
    }

    const actualizado = await prisma.$transaction(async (tx) => {
      const cambio = await tx.sprints.updateMany({
        where: {
          id_sprint: idSprint,
          id_proyecto: idProyecto,
          estado: sprint.estado,
        },
        data: {
          estado: nuevoEstado,
          fecha_actualizacion: new Date(),
        },
      });

      if (cambio.count !== 1) return false;

      await tx.actividadProyecto.create({
        data: {
          id_proyecto: idProyecto,
          id_usuario: usuario.id_usuario,
          tipo:
            nuevoEstado === "EN_CURSO"
              ? "SPRINT_INICIADO"
              : "SPRINT_COMPLETADO",
          descripcion: `${usuario.nombre_completo} ${
            nuevoEstado === "EN_CURSO" ? "inició" : "finalizó"
          } el sprint "${sprint.nombre}".`,
          entidad: "SPRINT",
          id_entidad: BigInt(idSprint),
        },
      });

      return true;
    });

    if (!actualizado) {
      return NextResponse.json(
        {
          ok: false,
          message: "El sprint cambió de estado. Actualiza la página.",
        },
        { status: 409 },
      );
    }

    return NextResponse.json({
      ok: true,
      message:
        nuevoEstado === "EN_CURSO"
          ? "Sprint iniciado correctamente."
          : "Sprint finalizado correctamente.",
    });
  } catch (error) {
    console.error("Error al cambiar estado del sprint:", error);

    return NextResponse.json(
      { ok: false, message: "No se pudo cambiar el estado del sprint." },
      { status: 500 },
    );
  }
}
