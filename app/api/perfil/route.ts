import { NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { obtenerUsuarioActual } from "@/lib/auth";
import { BUCKET_PERFILES, getSupabaseAdmin } from "@/lib/supabase";

function extraerPathFotoPerfil(url: string | null): string | null {
  if (!url) return null;

  const marcador = `/storage/v1/object/public/${BUCKET_PERFILES}/`;
  const indice = url.indexOf(marcador);

  if (indice === -1) return null;

  return decodeURIComponent(url.slice(indice + marcador.length));
}

const perfilSchema = z.object({
  nombre_completo: z
    .string()
    .trim()
    .min(3, "El nombre debe tener al menos 3 caracteres.")
    .max(120),

  telefono: z
    .string()
    .trim()
    .regex(/^\d{9}$/, "El teléfono debe contener 9 dígitos."),
});

export async function PATCH(request: Request) {
  try {
    const usuario = await obtenerUsuarioActual();

    if (!usuario) {
      return NextResponse.json(
        { ok: false, message: "No autorizado." },
        { status: 401 },
      );
    }

    const body = await request.json();

    const validacion = perfilSchema.safeParse(body);

    if (!validacion.success) {
      return NextResponse.json(
        {
          ok: false,
          message:
            validacion.error.issues[0]?.message ??
            "Los datos ingresados no son válidos.",
        },
        { status: 400 },
      );
    }

    const usuarioActualizado = await prisma.usuarios.update({
      where: {
        id_usuario: usuario.id_usuario,
      },
      data: {
        nombre_completo: validacion.data.nombre_completo,
        telefono: validacion.data.telefono,
      },
      select: {
        id_usuario: true,
        nombre_completo: true,
        telefono: true,
        foto_perfil: true,
      },
    });

    return NextResponse.json({
      ok: true,
      message: "Perfil actualizado correctamente.",
      usuario: usuarioActualizado,
    });
  } catch (error) {
    console.error("Error al actualizar perfil:", error);

    return NextResponse.json(
      {
        ok: false,
        message: "Ocurrió un error al actualizar el perfil.",
      },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const usuario = await obtenerUsuarioActual();

    if (!usuario) {
      return NextResponse.json(
        { ok: false, message: "No autorizado." },
        { status: 401 },
      );
    }

    const formData = await request.formData();
    const archivo = formData.get("foto");

    if (!(archivo instanceof File)) {
      return NextResponse.json(
        { ok: false, message: "Selecciona una imagen." },
        { status: 400 },
      );
    }

    const tiposPermitidos = ["image/jpeg", "image/png", "image/webp"];

    if (!tiposPermitidos.includes(archivo.type)) {
      return NextResponse.json(
        {
          ok: false,
          message: "Solo se permiten imágenes JPG, PNG o WEBP.",
        },
        { status: 400 },
      );
    }

    if (archivo.size > 4 * 1024 * 1024) {
      return NextResponse.json(
        {
          ok: false,
          message: "La imagen no puede superar los 4 MB.",
        },
        { status: 400 },
      );
    }

    const extension =
      archivo.type === "image/png"
        ? "png"
        : archivo.type === "image/webp"
          ? "webp"
          : "jpg";

    const nombreArchivo = `usuario-${usuario.id_usuario}-${Date.now()}.${extension}`;

    const bytes = await archivo.arrayBuffer();
    const supabase = getSupabaseAdmin();

    const { error: uploadError } = await supabase.storage
      .from(BUCKET_PERFILES)
      .upload(nombreArchivo, Buffer.from(bytes), {
        contentType: archivo.type,
        upsert: true,
      });

    if (uploadError) {
      console.error("Error al subir foto a Supabase Storage:", uploadError);

      return NextResponse.json(
        {
          ok: false,
          message: "No se pudo subir la foto de perfil.",
        },
        { status: 500 },
      );
    }

    const { data: publicUrlData } = supabase.storage
      .from(BUCKET_PERFILES)
      .getPublicUrl(nombreArchivo);

    const rutaFoto = publicUrlData.publicUrl;
    const fotoAnterior = extraerPathFotoPerfil(usuario.foto_perfil);

    const usuarioActualizado = await prisma.usuarios.update({
      where: {
        id_usuario: usuario.id_usuario,
      },
      data: {
        foto_perfil: rutaFoto,
      },
      select: {
        foto_perfil: true,
      },
    });

    if (fotoAnterior && fotoAnterior !== nombreArchivo) {
      await supabase.storage
        .from(BUCKET_PERFILES)
        .remove([fotoAnterior])
        .catch(() => {});
    }

    return NextResponse.json({
      ok: true,
      message: "Foto de perfil actualizada.",
      foto_perfil: usuarioActualizado.foto_perfil,
    });
  } catch (error) {
    console.error("Error al actualizar foto:", error);

    return NextResponse.json(
      {
        ok: false,
        message: "No se pudo actualizar la foto.",
      },
      { status: 500 },
    );
  }
}

export async function DELETE() {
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

    const fotoAnterior = extraerPathFotoPerfil(usuario.foto_perfil);

    await prisma.usuarios.update({
      where: {
        id_usuario: usuario.id_usuario,
      },
      data: {
        foto_perfil: null,
      },
    });

    if (fotoAnterior) {
      await getSupabaseAdmin()
        .storage.from(BUCKET_PERFILES)
        .remove([fotoAnterior])
        .catch(() => {});
    }

    return NextResponse.json({
      ok: true,
      message: "Foto de perfil eliminada correctamente.",
    });
  } catch (error) {
    console.error("Error al eliminar foto de perfil:", error);

    return NextResponse.json(
      {
        ok: false,
        message: "No se pudo eliminar la foto de perfil.",
      },
      { status: 500 },
    );
  }
}
