
import { notFound, redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { obtenerUsuarioActual } from "@/lib/auth";

import Sidebar from "@/components/dashboard/Sidebar";
import ProjectHeader from "@/components/proyectos/detalle/ProjectHeader";
import ProjectTabs from "@/components/proyectos/detalle/ProjectTabs";
import IncidenciasView from "@/components/proyectos/incidencias/IncidenciasView";

export default async function IncidenciasProyectoPage({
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

  const [incidencias, sprints, tareas] = await Promise.all([
    prisma.incidencias.findMany({
      where: { id_proyecto: idProyecto },
      orderBy: { fecha_reporte: "desc" },
      select: {
        id_incidencia: true,
        titulo: true,
        descripcion: true,
        posible_causa: true,
        solucion_propuesta: true,
        prioridad: true,
        estado: true,
        fecha_reporte: true,
        fecha_resolucion: true,
        id_responsable: true,
        id_sprint: true,
        id_tarea: true,
        Usuarios_Incidencias_id_reportadorToUsuarios: {
          select: {
            id_usuario: true,
            nombre_completo: true,
          },
        },
        Usuarios_Incidencias_id_responsableToUsuarios: {
          select: {
            id_usuario: true,
            nombre_completo: true,
          },
        },
      },
    }),
    prisma.sprints.findMany({
      where: { id_proyecto: idProyecto },
      select: {
        id_sprint: true,
        nombre: true,
      },
      orderBy: { fecha_inicio: "asc" },
    }),
    prisma.tareas.findMany({
      where: { id_proyecto: idProyecto },
      select: {
        id_tarea: true,
        titulo: true,
        id_sprint: true,
      },
      orderBy: { titulo: "asc" },
    }),
  ]);

  const jefe =
    proyecto.MiembrosProyecto.find(
      (miembro) => miembro.rol_en_proyecto === "JEFE_PROYECTO",
    ) ??
    proyecto.MiembrosProyecto.find(
      (miembro) => miembro.rol_en_proyecto === "ADMINISTRADOR",
    );

  const incidenciasFormateadas = incidencias.map((incidencia) => ({
    id_incidencia: incidencia.id_incidencia,
    titulo: incidencia.titulo,
    descripcion: incidencia.descripcion,
    posible_causa: incidencia.posible_causa,
    solucion_propuesta: incidencia.solucion_propuesta,
    prioridad: incidencia.prioridad,
    estado: incidencia.estado,
    fecha_reporte: incidencia.fecha_reporte.toISOString(),
    fecha_resolucion:
      incidencia.fecha_resolucion?.toISOString() ?? null,
    id_responsable: incidencia.id_responsable,
    id_sprint: incidencia.id_sprint,
    id_tarea: incidencia.id_tarea,
    id_reportador:
  incidencia.Usuarios_Incidencias_id_reportadorToUsuarios
    .id_usuario,
reportador:
  incidencia.Usuarios_Incidencias_id_reportadorToUsuarios
    .nombre_completo,
    responsable:
      incidencia.Usuarios_Incidencias_id_responsableToUsuarios
        ?.nombre_completo ?? null,
  }));

  const miembros = proyecto.MiembrosProyecto.map((miembro) => ({
    id_usuario: miembro.Usuarios.id_usuario,
    nombre: miembro.Usuarios.nombre_completo,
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

          <IncidenciasView
            idProyecto={idProyecto}
            incidencias={incidenciasFormateadas}
            miembros={miembros}
            sprints={sprints}
            tareas={tareas}
            usuarioActual={usuario.id_usuario}
            rolActual={membresia.rol_en_proyecto}
          />
        </main>
      </div>
    </div>
  );
}
