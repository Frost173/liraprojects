"use client";

import { useParams, usePathname, useRouter } from "next/navigation";

export default function ProjectTabs() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();

  const idProyecto = params.id as string;

  const tabs = [
    {
      nombre: "Resumen",
      ruta: `/proyectos/${idProyecto}`,
    },
    {
      nombre: "Tareas",
      ruta: `/proyectos/${idProyecto}/tareas`,
    },
    {
      nombre: "Sprints",
      ruta: `/proyectos/${idProyecto}/sprints`,
    },
    {
      nombre: "Gantt",
      ruta: `/proyectos/${idProyecto}/gantt`,
    },
    {
      nombre: "Equipo",
      ruta: `/proyectos/${idProyecto}/equipo`,
    },
    {
      nombre: "Incidencias",
      ruta: `/proyectos/${idProyecto}/incidencias`,
    },
    {
      nombre: "Archivos",
      ruta: `/proyectos/${idProyecto}/archivos`,
    },
    {
      nombre: "Actividad",
      ruta: `/proyectos/${idProyecto}/actividad`,
    },
  ];

  return (
    <nav className="project-tabs">
      {tabs.map((tab) => {
        const activo =
          tab.nombre === "Resumen"
            ? pathname === `/proyectos/${idProyecto}`
            : pathname === tab.ruta;

        return (
          <button
            key={tab.nombre}
            type="button"
            className={activo ? "active" : ""}
            onClick={() => router.push(tab.ruta)}
          >
            {tab.nombre}
          </button>
        );
      })}
    </nav>
  );
}
