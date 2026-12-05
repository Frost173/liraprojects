
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { obtenerUsuarioActual } from "@/lib/auth";
import { z } from "zod";

const esquema = z.object({
  titulo: z.string().trim().min(3).max(200),
  descripcion: z.string().trim().min(3),
  prioridad: z.enum(["Alta", "Media", "Baja"]),
  estado: z.enum(["Abierta", "En Proceso", "Resuelta", "Cerrada"]),
  id_responsable: z.number().int().positive().nullable(),
  posible_causa: z.string().trim().nullable(),
  solucion_propuesta: z.string().trim().nullable(),
});

export async function PATCH(
  request: NextRequest,
  {
    params,
  }: {
    params: Promise<{ id: string; incidenciaId: string }>;
  },
) {
  try {
    const usuario = await obtenerUsuarioActual();

    if (!usuario) {
      return NextResponse.json(
        { message: "No autorizado." },
        { status: 401 },
      );
    }

    const { id, incidenciaId } = await params;
    const idProyecto = Number(id);
    const idIncidencia = Number(incidenciaId);

    if (
      !Number.isSafeInteger(idProyecto) ||
      idProyecto <= 0 ||
      !Number.isSafeInteger(idIncidencia) ||
      idIncidencia <= 0
    ) {
      return NextResponse.json(
        { message: "Identificador inválido." },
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
        { message: "No perteneces al proyecto." },
        { status: 403 },
      );
    }

    const incidencia = await prisma.incidencias.findFirst({
      where: {
        id_incidencia: idIncidencia,
        id_proyecto: idProyecto,
      },
    });

    if (!incidencia) {
      return NextResponse.json(
        { message: "Incidencia no encontrada." },
        { status: 404 },
      );
    }

    const esJefe = ["JEFE_PROYECTO", "ADMINISTRADOR"].includes(
      membresia.rol_en_proyecto,
    );

    const puedeEditar =
      esJefe ||
      incidencia.id_reportador === usuario.id_usuario ||
      incidencia.id_responsable === usuario.id_usuario;

    if (!puedeEditar) {
      return NextResponse.json(
        { message: "No tienes permisos para editar esta incidencia." },
        { status: 403 },
      );
    }

    const validacion = esquema.safeParse(await request.json());

    if (!validacion.success) {
      return NextResponse.json(
        { message: "Verifica los datos de la incidencia." },
        { status: 400 },
      );
    }

    const datos = validacion.data;

    if (datos.id_responsable !== null) {
      const responsable = await prisma.miembrosProyecto.findFirst({
        where: {
          id_proyecto: idProyecto,
          id_usuario: datos.id_responsable,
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

    if (
      datos.estado === "Resuelta" &&
      !datos.solucion_propuesta?.trim()
    ) {
      return NextResponse.json(
        { message: "Indica la solución antes de resolver la incidencia." },
        { status: 400 },
      );
    }

    const estadosPermitidos: Record<string, string[]> = {
      Abierta: ["Abierta", "En Proceso"],
      "En Proceso": ["En Proceso", "Resuelta", "Abierta"],
      Resuelta: ["Resuelta", "Cerrada", "En Proceso"],
      Cerrada: ["Cerrada", "En Proceso"],
    };

    if (
      !estadosPermitidos[incidencia.estado]?.includes(datos.estado)
    ) {
      return NextResponse.json(
        {
          message: `No se puede pasar de ${incidencia.estado} a ${datos.estado}.`,
        },
        { status: 400 },
      );
    }

    const cambioEstado = incidencia.estado !== datos.estado;

    await prisma.$transaction(async (tx) => {
      await tx.incidencias.update({
        where: { id_incidencia: idIncidencia },
        data: {
          titulo: datos.titulo,
          descripcion: datos.descripcion,
          prioridad: datos.prioridad,
          estado: datos.estado,
          id_responsable: datos.id_responsable,
          posible_causa: datos.posible_causa,
          solucion_propuesta: datos.solucion_propuesta,
          fecha_resolucion:
            datos.estado === "Resuelta" || datos.estado === "Cerrada"
              ? incidencia.fecha_resolucion ?? new Date()
              : null,
          fecha_actualizacion: new Date(),
        },
      });

      await tx.historialIncidencias.create({
        data: {
          id_incidencia: idIncidencia,
          id_usuario: usuario.id_usuario,
          tipo_evento: cambioEstado ? "CAMBIO_ESTADO" : "EDICION",
          estado_anterior: incidencia.estado,
          estado_nuevo: datos.estado,
          comentario: cambioEstado
            ? `Estado cambiado de ${incidencia.estado} a ${datos.estado}.`
            : "Datos de la incidencia actualizados.",
        },
      });

      await tx.actividadProyecto.create({
        data: {
          id_proyecto: idProyecto,
          id_usuario: usuario.id_usuario,
          tipo: cambioEstado
            ? "INCIDENCIA_ESTADO"
            : "INCIDENCIA_EDITADA",
          descripcion: cambioEstado
            ? `Cambió el estado de la incidencia "${datos.titulo}" a ${datos.estado}.`
            : `Actualizó la incidencia: ${datos.titulo}`,
          entidad: "INCIDENCIA",
          id_entidad: BigInt(idIncidencia),
        },
      });
    });

    return NextResponse.json({
      message: "Incidencia actualizada correctamente.",
    });
  } catch (error) {
    console.error("Error al actualizar incidencia:", error);

    return NextResponse.json(
      { message: "No se pudo actualizar la incidencia." },
      { status: 500 },
    );
  }
}
