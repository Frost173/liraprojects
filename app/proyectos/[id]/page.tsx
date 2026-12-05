import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { obtenerUsuarioActual } from "@/lib/auth";
import Sidebar from "@/components/dashboard/Sidebar";
import ProjectHeader from "@/components/proyectos/detalle/ProjectHeader";
import ProjectTabs from "@/components/proyectos/detalle/ProjectTabs";
import ProjectSummary from "@/components/proyectos/detalle/ProjectSummary";

export default async function ProyectoDetallePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const usuario = await obtenerUsuarioActual();

  if (!usuario) {
    redirect("/login");
  }

  const { id } = await params;
  const idProyecto = Number(id);

  if (!Number.isInteger(idProyecto)) {
    notFound();
  }

  // Verificamos que el usuario realmente pertenezca al proyecto.
  const membresia = await prisma.miembrosProyecto.findFirst({
    where: {
      id_proyecto: idProyecto,
      id_usuario: usuario.id_usuario,
      estado: "ACTIVO",
    },
  });

  if (!membresia) {
    notFound();
  }

  const proyecto = await prisma.proyectos.findUnique({
    where: {
      id_proyecto: idProyecto,
    },
    include: {
      Tareas: {
        select: {
          estado: true,
        },
      },

      Sprints: {
        select: {
          id_sprint: true,
        },
      },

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

      ActividadProyecto: {
        orderBy: {
          fecha_actividad: "desc",
        },
        take: 4,
      },
    },
  });

  if (!proyecto) {
    notFound();
  }

  const totalTareas = proyecto.Tareas.length;

  const tareasCompletadas = proyecto.Tareas.filter(
    (tarea) => tarea.estado === "Completada",
  ).length;

  const tareasEnProgreso = proyecto.Tareas.filter(
    (tarea) => tarea.estado === "En Progreso",
  ).length;

  const tareasRevision = proyecto.Tareas.filter(
    (tarea) => tarea.estado === "En Revisión",
  ).length;

  const porcentaje =
    totalTareas > 0 ? Math.round((tareasCompletadas / totalTareas) * 100) : 0;

  const jefe =
    proyecto.MiembrosProyecto.find(
      (miembro) => miembro.rol_en_proyecto === "JEFE_PROYECTO",
    ) ??
    proyecto.MiembrosProyecto.find(
      (miembro) => miembro.rol_en_proyecto === "ADMINISTRADOR",
    );

  return (
    <div className="dashboard-layout">
      <Sidebar usuario={usuario} />

      <div className="dashboard-main">
        <ProjectHeader
          proyecto={proyecto}
          responsable={jefe?.Usuarios.nombre_completo ?? "Sin responsable"}
          rolActual={membresia.rol_en_proyecto}
        />

        <main className="project-detail-page">
          <ProjectTabs />

          <ProjectSummary
            proyecto={proyecto}
            totalTareas={totalTareas}
            tareasCompletadas={tareasCompletadas}
            tareasEnProgreso={tareasEnProgreso}
            tareasRevision={tareasRevision}
            porcentaje={porcentaje}
          />
        </main>
      </div>
    </div>
  );
}
