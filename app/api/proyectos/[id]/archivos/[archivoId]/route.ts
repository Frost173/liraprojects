
import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { obtenerUsuarioActual } from "@/lib/auth";
import { BUCKET_EVIDENCIAS, getSupabaseAdmin } from "@/lib/supabase";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  {
    params,
  }: {
    params: Promise<{
      id: string;
      archivoId: string;
    }>;
  },
) {
  try {
    const usuario = await obtenerUsuarioActual();

    if (!usuario) {
      return NextResponse.json(
        { message: "Debes iniciar sesión." },
        { status: 401 },
      );
    }

    const { id, archivoId } = await params;
    const idProyecto = Number(id);

    if (!Number.isSafeInteger(idProyecto) || idProyecto <= 0) {
      return NextResponse.json(
        { message: "Proyecto inválido." },
        { status: 400 },
      );
    }

    if (!/^[1-9]\d*$/.test(archivoId)) {
      return NextResponse.json(
        { message: "Archivo inválido." },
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
        { message: "No tienes acceso a este proyecto." },
        { status: 403 },
      );
    }

    // Solo recuperar archivos del usuario autenticado.
    const archivo = await prisma.archivos.findFirst({
      where: {
        id_archivo: BigInt(archivoId),
        id_proyecto: idProyecto,
        id_usuario_subida: usuario.id_usuario,
        estado: "ACTIVO",
      },
    });

    if (!archivo) {
      return NextResponse.json(
        { message: "Archivo no encontrado." },
        { status: 404 },
      );
    }

    // Normalizar la ruta registrada en la base de datos.
    const rutaRegistrada = archivo.ruta_archivo.replace(/\\/g, "/");

    // Admitir rutas de Supabase Storage y rutas heredadas.
    const coincidencia = rutaRegistrada.match(
      /^(?:\/(?:uploads|storage)\/)?tareas\/([1-9]\d*)\/([a-zA-Z0-9._-]+)$/,
    );

    if (!coincidencia || coincidencia[2] !== archivo.nombre_almacenado) {
      return NextResponse.json(
        { message: "Ruta de archivo no válida." },
        { status: 400 },
      );
    }

    const idTarea = coincidencia[1];
    const rutaStorage = `tareas/${idTarea}/${archivo.nombre_almacenado}`;

    const { data: blob, error: downloadError } = await getSupabaseAdmin()
      .storage.from(BUCKET_EVIDENCIAS)
      .download(rutaStorage);

    if (downloadError || !blob) {
      return NextResponse.json(
        { message: "No se encontró el archivo físico." },
        { status: 404 },
      );
    }

    const contenido = await blob.arrayBuffer();

    const nombreDescarga = archivo.nombre_archivo.replace(
      /[\r\n"\\]/g,
      "_",
    );

    return new NextResponse(new Uint8Array(contenido), {
      status: 200,
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(nombreDescarga)}`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Error al descargar evidencia:", error);

    return NextResponse.json(
      { message: "No se pudo descargar el archivo." },
      { status: 500 },
    );
  }
}
