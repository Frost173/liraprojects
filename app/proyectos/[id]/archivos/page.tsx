
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { obtenerUsuarioActual } from "@/lib/auth";

import Sidebar from "@/components/dashboard/Sidebar";
import ProjectHeader from "@/components/proyectos/detalle/ProjectHeader";
import ProjectTabs from "@/components/proyectos/detalle/ProjectTabs";
import ArchivosView from "@/components/proyectos/archivos/ArchivosView";

export default async function ArchivosProyectoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const usuario = await obtenerUsuarioActual();

  if (!usuario) redirect("/login");

  const { id } = await params;
  const idProyecto = Number(id);

  if (!Number.isSafeInteger(idProyecto) || idProyecto <= 0) {
    notFound();
  }

  // Verificar que el usuario pertenezca al proyecto.
  const membresia = await prisma.miembrosProyecto.findFirst({
    where: {
      id_proyecto: idProyecto,
      id_usuario: usuario.id_usuario,
      estado: "ACTIVO",
    },
  });

  if (!membresia) notFound();

  const proyecto = await prisma.proyectos.findUnique({
    where: {
      id_proyecto: idProyecto,
    },
    include: {
      MiembrosProyecto: {
        where: {
          estado: "ACTIVO",
        },
        select: {
          rol_en_proyecto: true,
          cargo: true,
          Usuarios: {
            select: {
              id_usuario: true,
              nombre_completo: true,
              email: true,
              foto_perfil: true,
            },
          },
        },
      },
      EtiquetasProyecto: true,
    },
  });

  if (!proyecto) notFound();

  const jefe =
    proyecto.MiembrosProyecto.find(
      (miembro) => miembro.rol_en_proyecto === "JEFE_PROYECTO",
    ) ??
    proyecto.MiembrosProyecto.find(
      (miembro) => miembro.rol_en_proyecto === "ADMINISTRADOR",
    );

  // PRIVACIDAD:
  // Solo consultar los archivos subidos por el usuario actual.
  const archivosBD = await prisma.archivos.findMany({
    where: {
      id_proyecto: idProyecto,
      id_usuario_subida: usuario.id_usuario,
      estado: "ACTIVO",
    },
    select: {
      id_archivo: true,
      nombre_archivo: true,
      extension: true,
      tipo_mime: true,
      tamano_bytes: true,
      fecha_subida: true,
      ArchivosTarea: {
        select: {
          Tareas: {
            select: {
              id_tarea: true,
              titulo: true,
            },
          },
        },
      },
    },
    orderBy: {
      fecha_subida: "desc",
    },
  });

  // Convertir BigInt y Date antes de enviarlos
  // a un componente de cliente.
  const archivos = archivosBD.map((archivo) => ({
    id_archivo: archivo.id_archivo.toString(),
    nombre_archivo: archivo.nombre_archivo,
    extension: archivo.extension,
    tipo_mime: archivo.tipo_mime,
    tamano_bytes: archivo.tamano_bytes?.toString() ?? null,
    fecha_subida: archivo.fecha_subida.toISOString(),
    tareas: archivo.ArchivosTarea.map((relacion) => ({
      id_tarea: relacion.Tareas.id_tarea,
      titulo: relacion.Tareas.titulo,
    })),
  }));

  return (
    <div className="dashboard-layout">
      <Sidebar usuario={usuario} />

      <div className="dashboard-main">
        <ProjectHeader
          proyecto={proyecto}
          responsable={
            jefe?.Usuarios.nombre_completo ?? "Sin responsable"
          }
          rolActual={membresia.rol_en_proyecto}
        />

        <main className="project-detail-page">
          <ProjectTabs />

          <ArchivosView
            archivos={archivos}
            nombreProyecto={proyecto.nombre}
            idProyecto={idProyecto}
          />
        </main>
      </div>
    </div>
  );
}
