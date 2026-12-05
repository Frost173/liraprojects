
import { redirect } from "next/navigation";

import { obtenerUsuarioActual } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import ReportesView from "@/components/reportes/ReportesView";
import Sidebar from "@/components/dashboard/Sidebar";

export default async function ReportesPage() {
  const usuario = await obtenerUsuarioActual();

  if (!usuario) redirect("/login");

  const membresias = await prisma.miembrosProyecto.findMany({
    where: {
      id_usuario: usuario.id_usuario,
      estado: "ACTIVO",
    },
    select: { id_proyecto: true },
  });

  const idsProyectos = membresias.map((m) => m.id_proyecto);

  const [proyectos, tareas, incidencias] = await Promise.all([
    prisma.proyectos.findMany({
      where: { id_proyecto: { in: idsProyectos } },
      select: {
        id_proyecto: true,
        nombre: true,
        estado: true,
      },
      orderBy: { nombre: "asc" },
    }),

    prisma.tareas.findMany({
      where: {
        id_responsable: usuario.id_usuario,
        id_proyecto: { in: idsProyectos },
      },
      select: {
        id_proyecto: true,
        estado: true,
        prioridad: true,
        porcentaje_avance: true,
        fecha_limite: true,
      },
    }),

    prisma.incidencias.findMany({
      where: {
        id_proyecto: { in: idsProyectos },
      },
      select: {
        id_proyecto: true,
        estado: true,
        prioridad: true,
        id_reportador: true,
        id_responsable: true,
      },
    }),
  ]);

  
return (
  <div className="dashboard-layout">
    <Sidebar usuario={usuario} />

    <div className="dashboard-main">
      <ReportesView
        proyectos={proyectos}
        tareas={tareas.map((t) => ({
          proyectoId: t.id_proyecto,
          estado: t.estado,
          prioridad: t.prioridad,
          avance: Number(t.porcentaje_avance),
          fechaLimite: t.fecha_limite?.toISOString() ?? null,
        }))}
        incidencias={incidencias
          .filter(
            (i) =>
              i.id_reportador === usuario.id_usuario ||
              i.id_responsable === usuario.id_usuario,
          )
          .map((i) => ({
            proyectoId: i.id_proyecto,
            estado: i.estado,
            prioridad: i.prioridad,
          }))}
      />
    </div>
  </div>
);

}
