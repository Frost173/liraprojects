
import { notFound, redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { obtenerUsuarioActual } from "@/lib/auth";

import Sidebar from "@/components/dashboard/Sidebar";
import ProjectHeader from "@/components/proyectos/detalle/ProjectHeader";
import ProjectTabs from "@/components/proyectos/detalle/ProjectTabs";
import GanttView from "@/components/proyectos/gantt/GanttView";

export default async function GanttProyectoPage({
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

  const membresia = await prisma.miembrosProyecto.findFirst({
    where: {
      id_proyecto: idProyecto,
      id_usuario: usuario.id_usuario,
      estado: "ACTIVO",
    },
  });

  if (!membresia) notFound();

  const proyecto = await prisma.proyectos.findUnique({
    where: { id_proyecto: idProyecto },
    include: {
      MiembrosProyecto: {
        where: { estado: "ACTIVO" },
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

  const sprints = await prisma.sprints.findMany({
    where: { id_proyecto: idProyecto },
    orderBy: { fecha_inicio: "asc" },
    select: {
      id_sprint: true,
      nombre: true,
      estado: true,
      fecha_inicio: true,
      fecha_fin: true,
      Tareas: {
        orderBy: { fecha_limite: "asc" },
        select: {
          id_tarea: true,
          titulo: true,
          estado: true,
          prioridad: true,
          porcentaje_avance: true,
          fecha_inicio: true,
          fecha_limite: true,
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

  const datosGantt = sprints.map((sprint) => ({
    id_sprint: sprint.id_sprint,
    nombre: sprint.nombre,
    estado: sprint.estado,
    fecha_inicio: sprint.fecha_inicio.toISOString(),
    fecha_fin: sprint.fecha_fin.toISOString(),
    tareas: sprint.Tareas.map((tarea) => ({
      id_tarea: tarea.id_tarea,
      titulo: tarea.titulo,
      estado: tarea.estado,
      prioridad: tarea.prioridad,
      porcentaje: Number(tarea.porcentaje_avance),
      fecha_inicio: tarea.fecha_inicio?.toISOString() ?? null,
      fecha_fin: tarea.fecha_limite?.toISOString() ?? null,
    })),
  }));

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

          <GanttView sprints={datosGantt} />
        </main>
      </div>
    </div>
  );
}
