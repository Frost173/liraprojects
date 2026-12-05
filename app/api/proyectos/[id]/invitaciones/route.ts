import { NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { obtenerUsuarioActual } from "@/lib/auth";

const schema = z.object({
  email: z.string().email(),
  rol: z.enum(["JEFE_PROYECTO", "COLABORADOR"]),
  cargo: z.string().trim().max(100).optional(),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const usuarioActual = await obtenerUsuarioActual();

    if (!usuarioActual) {
      return NextResponse.json({ message: "No autorizado." }, { status: 401 });
    }

    const { id } = await params;
    const idProyecto = Number(id);

    if (!Number.isInteger(idProyecto)) {
      return NextResponse.json(
        { message: "Proyecto inválido." },
        { status: 400 },
      );
    }

    const body = await request.json();
    const resultado = schema.safeParse(body);

    if (!resultado.success) {
      return NextResponse.json(
        {
          message: "Datos de invitación inválidos.",
          errors: resultado.error.flatten(),
        },
        { status: 400 },
      );
    }

    const email = resultado.data.email.trim().toLowerCase();
    const { rol, cargo } = resultado.data;

    // Comprobamos el rol de quien está invitando.
    const membresiaActual = await prisma.miembrosProyecto.findFirst({
      where: {
        id_proyecto: idProyecto,
        id_usuario: usuarioActual.id_usuario,
        estado: "ACTIVO",
      },
    });

    if (!membresiaActual) {
      return NextResponse.json(
        { message: "No perteneces a este proyecto." },
        { status: 403 },
      );
    }

    /*
      ADMINISTRADOR:
      puede invitar JEFE_PROYECTO o COLABORADOR.

      JEFE_PROYECTO:
      solo puede invitar COLABORADOR.
    */
    if (membresiaActual.rol_en_proyecto === "COLABORADOR") {
      return NextResponse.json(
        { message: "No tienes permisos para invitar miembros." },
        { status: 403 },
      );
    }

    if (
      membresiaActual.rol_en_proyecto === "JEFE_PROYECTO" &&
      rol !== "COLABORADOR"
    ) {
      return NextResponse.json(
        {
          message: "Un jefe de proyecto solo puede agregar colaboradores.",
        },
        { status: 403 },
      );
    }

    const proyecto = await prisma.proyectos.findUnique({
      where: {
        id_proyecto: idProyecto,
      },
      select: {
        id_proyecto: true,
        nombre: true,
      },
    });

    if (!proyecto) {
      return NextResponse.json(
        { message: "El proyecto no existe." },
        { status: 404 },
      );
    }

    const invitado = await prisma.usuarios.findUnique({
      where: {
        email,
      },
      select: {
        id_usuario: true,
        nombre_completo: true,
        email: true,
        estado: true,
      },
    });

    if (!invitado) {
      return NextResponse.json(
        {
          message: "No existe un usuario registrado con ese correo.",
        },
        { status: 404 },
      );
    }

    if (invitado.estado !== "ACTIVO") {
      return NextResponse.json(
        { message: "El usuario no se encuentra activo." },
        { status: 400 },
      );
    }

    if (invitado.id_usuario === usuarioActual.id_usuario) {
      return NextResponse.json(
        { message: "No puedes invitarte a ti mismo." },
        { status: 400 },
      );
    }

    const yaEsMiembro = await prisma.miembrosProyecto.findFirst({
      where: {
        id_proyecto: idProyecto,
        id_usuario: invitado.id_usuario,
        estado: "ACTIVO",
      },
    });

    if (yaEsMiembro) {
      return NextResponse.json(
        { message: "Este usuario ya pertenece al proyecto." },
        { status: 409 },
      );
    }

    // Verificar si ya existe una invitación pendiente.
    const invitacionPendiente = await prisma.invitacionesProyecto.findFirst({
      where: {
        id_proyecto: idProyecto,
        id_invitado: invitado.id_usuario,
        estado: "PENDIENTE",
      },
    });

    if (invitacionPendiente) {
      return NextResponse.json(
        {
          message:
            "Este usuario ya tiene una invitación pendiente para este proyecto.",
        },
        { status: 409 },
      );
    }

    // Invitación + notificación deben crearse juntas.
    const invitacion = await prisma.$transaction(async (tx) => {
      const nuevaInvitacion = await tx.invitacionesProyecto.create({
        data: {
          id_proyecto: idProyecto,
          id_invitado: invitado.id_usuario,
          id_invitado_por: usuarioActual.id_usuario,
          rol_propuesto: rol,
          cargo_propuesto: cargo || null,
          mensaje: `${usuarioActual.nombre_completo} te invitó a participar en el proyecto ${proyecto.nombre}.`,
          estado: "PENDIENTE",
        },
      });

      await tx.notificaciones.create({
        data: {
          id_usuario: invitado.id_usuario,
          tipo: "INVITACION_PROYECTO",
          titulo: "Invitación a proyecto",
          mensaje: `${usuarioActual.nombre_completo} te invitó al proyecto "${proyecto.nombre}" como ${
            rol === "JEFE_PROYECTO"
              ? "Jefe de Proyecto"
              : cargo || "Colaborador"
          }.`,
          id_proyecto: idProyecto,
          id_invitacion: nuevaInvitacion.id_invitacion,
        },
      });

      await tx.actividadProyecto.create({
        data: {
          id_proyecto: idProyecto,
          id_usuario: usuarioActual.id_usuario,
          tipo: "INVITACION_ENVIADA",
          descripcion: `${usuarioActual.nombre_completo} invitó a ${invitado.nombre_completo} al proyecto como ${
            rol === "JEFE_PROYECTO"
              ? "Jefe de Proyecto"
              : cargo || "Colaborador"
          }.`,
          entidad: "INVITACION",
          id_entidad: nuevaInvitacion.id_invitacion,
        },
      });

      return nuevaInvitacion;
    });

    return NextResponse.json(
      {
        ok: true,
        message: `Invitación enviada correctamente a ${invitado.nombre_completo}.`,
        invitacion: {
          id_invitacion: invitacion.id_invitacion.toString(),
          estado: invitacion.estado,
        },
      },
      { status: 201 },
    );
    return NextResponse.json({
      ok: true,
      usuario: invitado,
      proyecto,
      rol,
      cargo: cargo || null,
    });
  } catch (error) {
    console.error("Error al invitar miembro:", error);

    return NextResponse.json(
      { message: "No se pudo procesar la invitación." },
      { status: 500 },
    );
  }
}
