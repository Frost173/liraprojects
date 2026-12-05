import { NextResponse } from "next/server";
import path from "path";

import { prisma } from "@/lib/prisma";
import { obtenerUsuarioActual } from "@/lib/auth";
import { BUCKET_EVIDENCIAS, getSupabaseAdmin } from "@/lib/supabase";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    // =========================================================
    // 1. USUARIO ACTUAL
    // =========================================================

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

    // =========================================================
    // 2. ID DE LA TAREA
    // =========================================================

    const { id } = await params;
    const idTarea = Number(id);

    if (!Number.isInteger(idTarea)) {
      return NextResponse.json(
        {
          ok: false,
          message: "La tarea no es válida.",
        },
        { status: 400 },
      );
    }

    // =========================================================
    // 3. OBTENER FORM DATA
    // =========================================================

    const formData = await request.formData();

    const trabajoRealizado = String(
      formData.get("trabajo_realizado") ?? "",
    ).trim();

    const enlaceEvidencia = String(
      formData.get("enlace_evidencia") ?? "",
    ).trim();

    const archivos = formData
      .getAll("archivos")
      .filter((archivo): archivo is File => archivo instanceof File);

    if (trabajoRealizado.length < 10) {
      return NextResponse.json(
        {
          ok: false,
          message: "Describe con mayor detalle el trabajo realizado.",
        },
        { status: 400 },
      );
    }

    // =========================================================
    // 4. BUSCAR TAREA
    // =========================================================

    const tarea = await prisma.tareas.findUnique({
      where: {
        id_tarea: idTarea,
      },

      select: {
        id_tarea: true,
        id_proyecto: true,
        titulo: true,
        estado: true,
        id_responsable: true,
      },
    });

    if (!tarea) {
      return NextResponse.json(
        {
          ok: false,
          message: "La tarea no existe.",
        },
        { status: 404 },
      );
    }

    // =========================================================
    // 5. VALIDAR RESPONSABLE
    // =========================================================

    if (tarea.id_responsable !== usuario.id_usuario) {
      return NextResponse.json(
        {
          ok: false,
          message: "Solo el responsable puede enviar esta tarea a revisión.",
        },
        { status: 403 },
      );
    }

    const membresia = await prisma.miembrosProyecto.findFirst({
  where: {
    id_proyecto: tarea.id_proyecto,
    id_usuario: usuario.id_usuario,
    estado: "ACTIVO",
    rol_en_proyecto: "COLABORADOR",
  },
  select: {
    id_usuario: true,
  },
});

if (!membresia) {
  return NextResponse.json(
    {
      ok: false,
      message:
        "Debes ser un colaborador activo del proyecto para enviar esta tarea a revisión.",
    },
    { status: 403 },
  );
}

    if (tarea.estado !== "En Progreso") {
      return NextResponse.json(
        {
          ok: false,
          message: "Solo una tarea en progreso puede enviarse a revisión.",
        },
        { status: 400 },
      );
    }

    // =========================================================
    // 6. VALIDAR EVIDENCIA
    // =========================================================

    if (archivos.length === 0 && enlaceEvidencia === "") {
      return NextResponse.json(
        {
          ok: false,
          message:
            "Debes adjuntar al menos un archivo o proporcionar un enlace de evidencia.",
        },
        { status: 400 },
      );
    }

    // Extensiones permitidas para evidencias
const EXTENSIONES_PERMITIDAS = new Set([
  ".pdf",
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".doc",
  ".docx",
  ".xls",
  ".xlsx",
  ".txt",
  ".zip",
]);

for (const archivo of archivos) {
  const extension = path.extname(archivo.name).toLowerCase();

  if (!EXTENSIONES_PERMITIDAS.has(extension)) {
    return NextResponse.json(
      {
        ok: false,
        message: `El archivo "${archivo.name}" tiene un formato no permitido.`,
      },
      { status: 400 },
    );
  }
}

    // Máximo 5 archivos
    if (archivos.length > 5) {
      return NextResponse.json(
        {
          ok: false,
          message: "Puedes adjuntar como máximo 5 archivos.",
        },
        { status: 400 },
      );
    }

    // Máximo 4 MB en total (límite seguro para Vercel Serverless)
    const TAMANO_MAXIMO = 4 * 1024 * 1024;
    let tamanoTotal = 0;

    for (const archivo of archivos) {
      if (archivo.size > TAMANO_MAXIMO) {
        return NextResponse.json(
          {
            ok: false,
            message: `El archivo "${archivo.name}" supera los 4 MB.`,
          },
          { status: 400 },
        );
      }

      tamanoTotal += archivo.size;
    }

    if (tamanoTotal > TAMANO_MAXIMO) {
      return NextResponse.json(
        {
          ok: false,
          message:
            "El tamaño total de los archivos adjuntos no puede superar los 4 MB.",
        },
        { status: 400 },
      );
    }

    // =========================================================
    // 7. SUBIR ARCHIVOS A SUPABASE STORAGE
    // =========================================================

    const supabase = archivos.length > 0 ? getSupabaseAdmin() : null;

    const archivosGuardados: {
      nombreOriginal: string;
      nombreGuardado: string;
      ruta: string;
      tipoMime: string;
      extension: string;
      tamano: number;
    }[] = [];

    for (const archivo of archivos) {
      const bytes = await archivo.arrayBuffer();
      const buffer = Buffer.from(bytes);

      const extension = path.extname(archivo.name).toLowerCase();

      const nombreBase = path
        .basename(archivo.name, extension)
        .replace(/[^a-zA-Z0-9-_]/g, "_");

      const nombreGuardado = `${Date.now()}-${crypto.randomUUID()}-${nombreBase}${extension}`;

      const rutaStorage = `tareas/${idTarea}/${nombreGuardado}`;

      const { error: uploadError } = await supabase!.storage
        .from(BUCKET_EVIDENCIAS)
        .upload(rutaStorage, buffer, {
          contentType: archivo.type || "application/octet-stream",
          upsert: false,
        });

      if (uploadError) {
        if (archivosGuardados.length > 0) {
          await supabase!.storage
            .from(BUCKET_EVIDENCIAS)
            .remove(archivosGuardados.map((a) => a.ruta))
            .catch(() => {});
        }

        console.error(
          "Error al subir evidencia a Supabase Storage:",
          uploadError,
        );

        return NextResponse.json(
          {
            ok: false,
            message: "No se pudieron subir los archivos de evidencia.",
          },
          { status: 500 },
        );
      }

      archivosGuardados.push({
        nombreOriginal: archivo.name,
        nombreGuardado,
        ruta: rutaStorage,
        tipoMime: archivo.type || "application/octet-stream",
        extension: extension.replace(".", ""),
        tamano: archivo.size,
      });
    }

    // =========================================================
    // 8. GUARDAR TODO EN POSTGRESQL (SUPABASE)
    // =========================================================

    try {
      await prisma.$transaction(async (tx) => {
      // ---------------------------------------------------------
      // Comentario del colaborador
      // ---------------------------------------------------------

      let comentarioCompleto = trabajoRealizado;

      if (enlaceEvidencia) {
        comentarioCompleto += `\n\nEnlace de evidencia: ${enlaceEvidencia}`;
      }

      await tx.comentariosTarea.create({
        data: {
          id_tarea: tarea.id_tarea,
          id_usuario: usuario.id_usuario,
          comentario: comentarioCompleto,
        },
      });

      // ---------------------------------------------------------
      // Archivos
      // ---------------------------------------------------------

      for (const archivo of archivosGuardados) {
        const archivoCreado = await tx.archivos.create({
          data: {
            id_proyecto: tarea.id_proyecto,
            nombre_archivo: archivo.nombreOriginal,
            nombre_almacenado: archivo.nombreGuardado,
            ruta_archivo: archivo.ruta,
            tipo_mime: archivo.tipoMime,
            extension: archivo.extension || null,

            // Prisma BigInt
            tamano_bytes: BigInt(archivo.tamano),

            id_usuario_subida: usuario.id_usuario,
          },
        });

        await tx.archivosTarea.create({
          data: {
            id_archivo: archivoCreado.id_archivo,
            id_tarea: tarea.id_tarea,
          },
        });
      }

      // ---------------------------------------------------------
      // Cambiar estado
      // ---------------------------------------------------------

      const actualizacion = await tx.tareas.updateMany({
  where: {
    id_tarea: tarea.id_tarea,
    id_responsable: usuario.id_usuario,
    estado: "En Progreso",
  },
  data: {
    estado: "En Revisión",
    porcentaje_avance: 80,
    fecha_actualizacion: new Date(),
  },
});

if (actualizacion.count !== 1) {
  throw new Error("TAREA_REVISION_DUPLICADA");
}

      // ---------------------------------------------------------
      // Historial
      // ---------------------------------------------------------

      await tx.historialTareas.create({
        data: {
          id_tarea: tarea.id_tarea,
          id_usuario: usuario.id_usuario,
          tipo_evento: "CAMBIO_ESTADO",
          campo_modificado: "estado",
          valor_anterior: "En Progreso",
          valor_nuevo: "En Revisión",
          comentario: trabajoRealizado,
        },
      });

      // ---------------------------------------------------------
      // Actividad del proyecto
      // ---------------------------------------------------------

      await tx.actividadProyecto.create({
        data: {
          id_proyecto: tarea.id_proyecto,
          id_usuario: usuario.id_usuario,

          tipo: "TAREA_REVISION",

          descripcion: `${usuario.nombre_completo} envió la tarea "${tarea.titulo}" a revisión.`,

          entidad: "TAREA",

          id_entidad: BigInt(tarea.id_tarea),
        },
      });

      // ---------------------------------------------------------
      // Notificar al Jefe de Proyecto
      // ---------------------------------------------------------

      const jefe = await tx.miembrosProyecto.findFirst({
        where: {
          id_proyecto: tarea.id_proyecto,
          rol_en_proyecto: "JEFE_PROYECTO",
          estado: "ACTIVO",
        },

        select: {
          id_usuario: true,
        },
      });

      if (jefe && jefe.id_usuario !== usuario.id_usuario) {
        await tx.notificaciones.create({
          data: {
            id_usuario: jefe.id_usuario,

            tipo: "TAREA_REVISION",

            titulo: "Tarea enviada a revisión",

            mensaje: `${usuario.nombre_completo} envió la tarea "${tarea.titulo}" a revisión.`,
          },
        });
      }
    });
    } catch (txError) {
      if (supabase && archivosGuardados.length > 0) {
        await supabase.storage
          .from(BUCKET_EVIDENCIAS)
          .remove(archivosGuardados.map((a) => a.ruta))
          .catch(() => {});
      }

      throw txError;
    }

    // =========================================================
    // 10. RESPUESTA
    // =========================================================

    return NextResponse.json({
      ok: true,
      message: "La tarea fue enviada a revisión correctamente.",
    });
  } catch (error) {
  if (
    error instanceof Error &&
    error.message === "TAREA_REVISION_DUPLICADA"
  ) {
    return NextResponse.json(
      {
        ok: false,
        message:
          "La tarea ya fue enviada a revisión o cambió de estado. Actualiza la página.",
      },
      { status: 409 },
    );
  }

  console.error("Error al enviar tarea a revisión:", error);

  return NextResponse.json(
    {
      ok: false,
      message: "Ocurrió un error al enviar la tarea a revisión.",
    },
    { status: 500 },
  );
}
}
