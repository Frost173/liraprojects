
import { NextResponse } from "next/server";
import path from "node:path";

import { prisma } from "@/lib/prisma";
import { obtenerUsuarioActual } from "@/lib/auth";
import { BUCKET_EVIDENCIAS, getSupabaseAdmin } from "@/lib/supabase";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const usuario = await obtenerUsuarioActual();

    if (!usuario) {
      return NextResponse.json(
        { ok: false, message: "No autorizado." },
        { status: 401 },
      );
    }

    const { id } = await params;

    if (!/^[1-9]\d*$/.test(id)) {
      return NextResponse.json(
        { ok: false, message: "Archivo inválido." },
        { status: 400 },
      );
    }

    const archivo = await prisma.archivos.findUnique({
      where: {
        id_archivo: BigInt(id),
      },
      select: {
        id_proyecto: true,
        id_usuario_subida: true,
        nombre_archivo: true,
        nombre_almacenado: true,
        estado: true,
        ArchivosTarea: {
          select: {
            id_tarea: true,
          },
        },
      },
    });

    if (!archivo || archivo.estado !== "ACTIVO") {
      return NextResponse.json(
        { ok: false, message: "Archivo no encontrado." },
        { status: 404 },
      );
    }

    const membresia = await prisma.miembrosProyecto.findFirst({
      where: {
        id_proyecto: archivo.id_proyecto,
        id_usuario: usuario.id_usuario,
        estado: "ACTIVO",
      },
      select: {
        rol_en_proyecto: true,
      },
    });

    if (!membresia) {
      return NextResponse.json(
        { ok: false, message: "Acceso denegado." },
        { status: 403 },
      );
    }

    const esPropietario =
      archivo.id_usuario_subida === usuario.id_usuario;

    // El jefe o administrador puede revisar evidencias
    // vinculadas a tareas del proyecto.
    const puedeRevisar =
      membresia.rol_en_proyecto === "JEFE_PROYECTO" ||
      membresia.rol_en_proyecto === "ADMINISTRADOR";

    if (!esPropietario && !puedeRevisar) {
      return NextResponse.json(
        { ok: false, message: "No puedes acceder a esta evidencia." },
        { status: 403 },
      );
    }

    const relacion = archivo.ArchivosTarea[0];

    if (!relacion) {
      return NextResponse.json(
        { ok: false, message: "Archivo sin tarea asociada." },
        { status: 404 },
      );
    }

    const nombre = archivo.nombre_almacenado;

    if (
      !nombre ||
      nombre !== path.basename(nombre) ||
      nombre === "." ||
      nombre === ".."
    ) {
      return NextResponse.json(
        { ok: false, message: "Nombre de archivo inválido." },
        { status: 400 },
      );
    }

    const rutaStorage = `tareas/${relacion.id_tarea}/${nombre}`;

    const { data: blob, error: downloadError } = await getSupabaseAdmin()
      .storage.from(BUCKET_EVIDENCIAS)
      .download(rutaStorage);

    if (downloadError || !blob) {
      return NextResponse.json(
        { ok: false, message: "El archivo físico no existe." },
        { status: 404 },
      );
    }

    const contenido = await blob.arrayBuffer();

    const nombreDescarga = archivo.nombre_archivo.replace(
      /[\r\n"\\]/g,
      "_",
    );

    return new NextResponse(new Uint8Array(contenido), {
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Disposition":
          `attachment; filename*=UTF-8''${encodeURIComponent(nombreDescarga)}`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Error al descargar evidencia:", error);

    return NextResponse.json(
      {
        ok: false,
        message: "Ocurrió un error al descargar el archivo.",
      },
      { status: 500 },
    );
  }
}
