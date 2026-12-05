import { notFound, redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { obtenerUsuarioActual } from "@/lib/auth";

import Sidebar from "@/components/dashboard/Sidebar";
import ProjectHeader from "@/components/proyectos/detalle/ProjectHeader";
import ProjectTabs from "@/components/proyectos/detalle/ProjectTabs";
import SprintsView from "@/components/proyectos/sprints/SprintsView";

export default async function SprintsProyectoPage({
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

  // Verificar membresía del usuario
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

  // Obtener información del proyecto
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

  if (!proyecto) {
    notFound();
  }

  // Obtener sprints reales
  const sprints = await prisma.sprints.findMany({
    where: {
      id_proyecto: idProyecto,
    },

    orderBy: {
      fecha_inicio: "asc",
    },

    include: {
      Tareas: {
        select: {
          id_tarea: true,
          estado: true,
        },
      },

      Usuarios: {
        select: {
          id_usuario: true,
          nombre_completo: true,
        },
      },
    },
  });

  const jefe =
    proyecto.MiembrosProyecto.find(
      (miembro) => miembro.rol_en_proyecto === "JEFE_PROYECTO",
    ) ??
    proyecto.MiembrosProyecto.find(
      (miembro) => miembro.rol_en_proyecto === "ADMINISTRADOR",
    );

  const sprintsFormateados = sprints.map((sprint) => {
    const totalTareas = sprint.Tareas.length;

    const tareasCompletadas = sprint.Tareas.filter(
      (tarea) => tarea.estado === "Completada",
    ).length;

    const porcentaje =
      totalTareas > 0 ? Math.round((tareasCompletadas / totalTareas) * 100) : 0;

    return {
      id_sprint: sprint.id_sprint,
      nombre: sprint.nombre,
      objetivo: sprint.objetivo,
      estado: sprint.estado,

      fecha_inicio: sprint.fecha_inicio.toISOString(),
      fecha_fin: sprint.fecha_fin.toISOString(),

      creado_por: sprint.Usuarios.nombre_completo,

      totalTareas,
      tareasCompletadas,
      porcentaje,
    };
  });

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

          <SprintsView
            idProyecto={idProyecto}
            sprints={sprintsFormateados}
            rolActual={membresia.rol_en_proyecto}
          />
        </main>
      </div>
    </div>
  );
}
