
import { notFound, redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { obtenerUsuarioActual } from "@/lib/auth";

import Sidebar from "@/components/dashboard/Sidebar";
import ProjectHeader from "@/components/proyectos/detalle/ProjectHeader";
import ProjectTabs from "@/components/proyectos/detalle/ProjectTabs";
import ActividadView from "@/components/proyectos/actividad/ActividadView";

export default async function ActividadProyectoPage({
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

  // Verificar acceso al proyecto.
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

  // Consultar los últimos 200 eventos del proyecto.
  const registros = await prisma.actividadProyecto.findMany({
    where: {
      id_proyecto: idProyecto,
    },
    orderBy: [
      { fecha_actividad: "desc" },
      { id_actividad: "desc" },
    ],
    take: 200,
    select: {
      id_actividad: true,
      tipo: true,
      descripcion: true,
      entidad: true,
      fecha_actividad: true,
      Usuarios: {
        select: {
          nombre_completo: true,
          foto_perfil: true,
        },
      },
    },
  });

  const actividades = registros.map((registro) => ({
    id: registro.id_actividad.toString(),
    tipo: registro.tipo,
    descripcion: registro.descripcion,
    entidad: registro.entidad,
    fecha: registro.fecha_actividad.toISOString(),
    usuario: registro.Usuarios?.nombre_completo ?? "Sistema",
    foto: registro.Usuarios?.foto_perfil ?? null,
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

          <ActividadView
            actividades={actividades}
            nombreProyecto={proyecto.nombre}
          />
        </main>
      </div>
    </div>
  );
}
