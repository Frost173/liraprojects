import {
  FolderKanban,
  ListTodo,
  Clock3,
  TrendingUp,
  CalendarDays,
  Activity,
  Users,
} from "lucide-react";

import { obtenerUsuarioActual } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Topbar from "@/components/dashboard/Topbar";

export default async function DashboardPage() {
  const usuario = await obtenerUsuarioActual();

  if (!usuario) {
    return null;
  }

  // Proyectos donde el usuario participa
  const membresias = await prisma.miembrosProyecto.findMany({
    where: {
      id_usuario: usuario.id_usuario,
      estado: "ACTIVO",
    },
    select: {
      id_proyecto: true,
    },
  });

  const idsProyectos = membresias.map((m) => m.id_proyecto);

  // =========================
  // ESTADÍSTICAS
  // =========================

  const proyectosActivos =
    idsProyectos.length > 0
      ? await prisma.proyectos.count({
          where: {
            id_proyecto: {
              in: idsProyectos,
            },
            estado: "En Curso",
          },
        })
      : 0;

  const tareasPendientes =
    idsProyectos.length > 0
      ? await prisma.tareas.count({
          where: {
            id_proyecto: {
              in: idsProyectos,
            },
            estado: {
              in: ["Pendiente", "En Progreso", "En Revisión"],
            },
          },
        })
      : 0;

  const ahora = new Date();

  const tareasVencidas =
    idsProyectos.length > 0
      ? await prisma.tareas.count({
          where: {
            id_proyecto: {
              in: idsProyectos,
            },
            fecha_limite: {
              lt: ahora,
            },
            estado: {
              not: "Completada",
            },
          },
        })
      : 0;

  const avance =
    idsProyectos.length > 0
      ? await prisma.tareas.aggregate({
          where: {
            id_proyecto: {
              in: idsProyectos,
            },
          },
          _avg: {
            porcentaje_avance: true,
          },
        })
      : null;

  const avancePromedio = Math.round(
    Number(avance?._avg.porcentaje_avance ?? 0),
  );

  // =========================
  // PROYECTOS RECIENTES
  // =========================

  const proyectosRecientes =
    idsProyectos.length > 0
      ? await prisma.proyectos.findMany({
          where: {
            id_proyecto: {
              in: idsProyectos,
            },
          },
          orderBy: {
            fecha_creacion: "desc",
          },
          take: 4,
          select: {
            id_proyecto: true,
            nombre: true,
            estado: true,
            prioridad: true,
            fecha_fin: true,
            Tareas: {
              select: {
                estado: true,
              },
            },
          },
        })
      : [];

  // =========================
  // TAREAS PRÓXIMAS
  // =========================

  const tareasProximas =
    idsProyectos.length > 0
      ? await prisma.tareas.findMany({
          where: {
            id_proyecto: {
              in: idsProyectos,
            },
            fecha_limite: {
              not: null,
            },
            estado: {
              not: "Completada",
            },
          },
          orderBy: {
            fecha_limite: "asc",
          },
          take: 5,
          select: {
            id_tarea: true,
            titulo: true,
            fecha_limite: true,
            Proyectos: {
              select: {
                nombre: true,
              },
            },
            Usuarios_Tareas_id_responsableToUsuarios: {
              select: {
                nombre_completo: true,
              },
            },
          },
        })
      : [];

  // =========================
  // ACTIVIDAD RECIENTE
  // =========================

  const actividades =
    idsProyectos.length > 0
      ? await prisma.actividadProyecto.findMany({
          where: {
            id_proyecto: {
              in: idsProyectos,
            },
          },
          orderBy: {
            fecha_actividad: "desc",
          },
          take: 4,
        })
      : [];

      
  // =========================
  // CARGA DE TRABAJO DEL EQUIPO
  // =========================

  const tareasEquipo =
    idsProyectos.length > 0
      ? await prisma.tareas.findMany({
          where: {
            id_proyecto: {
              in: idsProyectos,
            },
            estado: {
              not: "Completada",
            },
          },
          select: {
            id_responsable: true,
            estado: true,
            Usuarios_Tareas_id_responsableToUsuarios: {
              select: {
                nombre_completo: true,
              },
            },
          },
        })
      : [];

  const cargaEquipo = Object.values(
    tareasEquipo.reduce<
      Record<
        number,
        {
          id: number;
          nombre: string;
          pendientes: number;
          enProgreso: number;
          enRevision: number;
          total: number;
        }
      >
    >((acumulador, tarea) => {
      if (tarea.id_responsable === null) {
        return acumulador;
      }

      const id = tarea.id_responsable;

      if (!acumulador[id]) {
        acumulador[id] = {
          id,
          nombre:
            tarea.Usuarios_Tareas_id_responsableToUsuarios
              ?.nombre_completo ?? "Sin nombre",
          pendientes: 0,
          enProgreso: 0,
          enRevision: 0,
          total: 0,
        };
      }

      if (tarea.estado === "Pendiente") {
        acumulador[id].pendientes++;
      } else if (tarea.estado === "En Progreso") {
        acumulador[id].enProgreso++;
      } else if (tarea.estado === "En Revisión") {
        acumulador[id].enRevision++;
      }

      acumulador[id].total++;

      return acumulador;
    }, {})
  ).sort((a, b) => b.total - a.total);


  return (
    <>
      <Topbar nombreUsuario={usuario.nombre_completo} />

      <main className="dashboard-content">
        {/* CARDS */}
        <section className="dashboard-stats">
          <StatCard
            titulo="Proyectos Activos"
            valor={proyectosActivos}
            descripcion="Proyectos actualmente en curso"
            icono={<FolderKanban size={28} />}
          />

          <StatCard
            titulo="Tareas Pendientes"
            valor={tareasPendientes}
            descripcion="Pendientes de completar"
            icono={<ListTodo size={28} />}
          />

          <StatCard
            titulo="Tareas Vencidas"
            valor={tareasVencidas}
            descripcion="Requieren atención"
            icono={<Clock3 size={28} />}
          />

          <StatCard
            titulo="Avance Promedio"
            valor={`${avancePromedio}%`}
            descripcion="Promedio de tus proyectos"
            icono={<TrendingUp size={28} />}
          />
        </section>

        {/* FILA CENTRAL */}
        <section className="dashboard-grid">
          <div className="dashboard-card">
            <div className="dashboard-card-header">
              <h2>Proyectos Recientes</h2>
              <a href="/proyectos">Ver todos</a>
            </div>

            {proyectosRecientes.length === 0 ? (
  <EmptyState
    icono={<FolderKanban size={30} />}
    titulo="Aún no tienes proyectos"
    descripcion="Crea tu primer proyecto para comenzar a organizar tu trabajo."
  />
) : (
  <div className="recent-projects">
                {proyectosRecientes.map((proyecto) => {
                  const totalTareas = proyecto.Tareas.length;

                  const tareasCompletadas = proyecto.Tareas.filter(
                    (tarea) => tarea.estado === "Completada",
                  ).length;

                  const porcentaje =
                    totalTareas > 0
                      ? Math.round((tareasCompletadas / totalTareas) * 100)
                      : 0;

                  const iniciales = proyecto.nombre
                    .split(" ")
                    .slice(0, 2)
                    .map((palabra) => palabra.charAt(0))
                    .join("")
                    .toUpperCase();

                  return (
                    <div
                      className="recent-project-row"
                      key={proyecto.id_proyecto}
                    >
                      <div className="project-letter">{iniciales}</div>

                      <div className="project-row-main">
                        <div className="project-row-top">
                          <strong>{proyecto.nombre}</strong>

                          <span className="project-status">
                            {proyecto.estado}
                          </span>
                        </div>

                        <div className="project-progress-row">
                          <div className="project-progress">
                            <div
                              className="project-progress-fill"
                              style={{ width: `${porcentaje}%` }}
                            />
                          </div>

                          <strong className="project-percentage">
                            {porcentaje}%
                          </strong>
                        </div>

                        <span className="project-task-count">
                          {tareasCompletadas}/{totalTareas} tareas
                        </span>
                      </div>

                      <div className="project-date">
                        <CalendarDays size={15} />

                        <span>
                          {proyecto.fecha_fin
                            ? proyecto.fecha_fin.toLocaleDateString("es-PE")
                            : "Sin fecha"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="dashboard-card">
            <div className="dashboard-card-header">
              <h2>Tareas Próximas a Vencer</h2>
            </div>

            {tareasProximas.length === 0 ? (
              <EmptyState
                icono={<ListTodo size={30} />}
                titulo="No hay tareas próximas"
                descripcion="Las tareas con fechas próximas aparecerán aquí."
              />
            ) : (
              <div className="dashboard-table">
                <div className="dashboard-table-head">
                  <span>Tarea</span>
                  <span>Proyecto</span>
                  <span>Responsable</span>
                  <span>Vencimiento</span>
                </div>

                {tareasProximas.map((tarea) => (
                  <div className="dashboard-table-row" key={tarea.id_tarea}>
                    <span>{tarea.titulo}</span>

                    <span>{tarea.Proyectos.nombre}</span>

                    <span>
                      {tarea.Usuarios_Tareas_id_responsableToUsuarios
                        ?.nombre_completo ?? "Sin asignar"}
                    </span>

                    <span>
                      {tarea.fecha_limite
                        ? tarea.fecha_limite.toLocaleDateString("es-PE")
                        : "-"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* FILA INFERIOR */}
        <section className="dashboard-grid dashboard-bottom-grid">
          <div className="dashboard-card">
            <div className="dashboard-card-header">
              <h2>Carga de trabajo del equipo</h2>
            </div>

            
{cargaEquipo.length === 0 ? (
  <EmptyState
    icono={<Users size={30} />}
    titulo="Sin tareas asignadas"
    descripcion="Las tareas de los integrantes aparecerán aquí."
  />
) : (
  <div className="dashboard-workload">
    {cargaEquipo.map((integrante) => (
      <div className="dashboard-workload-item" key={integrante.id}>
        <div className="dashboard-workload-info">
          <strong>{integrante.nombre}</strong>
          <span>{integrante.total} tareas</span>
        </div>

        <div className="dashboard-workload-bar">
          <div
            className="dashboard-workload-pending"
            style={{
              width: `${(integrante.pendientes / integrante.total) * 100}%`,
            }}
          />
          <div
            className="dashboard-workload-progress"
            style={{
              width: `${(integrante.enProgreso / integrante.total) * 100}%`,
            }}
          />
          <div
            className="dashboard-workload-review"
            style={{
              width: `${(integrante.enRevision / integrante.total) * 100}%`,
            }}
          />
        </div>

        <div className="dashboard-workload-detail">
          <span>Pendientes: {integrante.pendientes}</span>
          <span>En progreso: {integrante.enProgreso}</span>
          <span>En revisión: {integrante.enRevision}</span>
        </div>
      </div>
    ))}
  </div>
)}

          </div>

          <div className="dashboard-card">
            <div className="dashboard-card-header">
              <h2>Actividad Reciente</h2>
            </div>

            {actividades.length === 0 ? (
              <EmptyState
                icono={<Activity size={30} />}
                titulo="Todavía no hay actividad"
                descripcion="Los cambios realizados en tus proyectos aparecerán aquí."
              />
            ) : (
              <div className="activity-list">
                {actividades.map((actividad) => (
                  <div className="activity-row" key={actividad.id_actividad}>
                    <div className="activity-icon">
                      <Activity size={17} />
                    </div>

                    <div>
                      <strong>{actividad.descripcion}</strong>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
    </>
  );
}

function StatCard({
  titulo,
  valor,
  descripcion,
  icono,
}: {
  titulo: string;
  valor: number | string;
  descripcion: string;
  icono: React.ReactNode;
}) {
  return (
    <article className="stat-card">
      <div className="stat-icon">{icono}</div>

      <div>
        <span className="stat-title">{titulo}</span>
        <strong className="stat-value">{valor}</strong>
        <span className="stat-description">{descripcion}</span>
      </div>
    </article>
  );
}

function EmptyState({
  icono,
  titulo,
  descripcion,
}: {
  icono: React.ReactNode;
  titulo: string;
  descripcion: string;
}) {
  return (
    <div className="dashboard-empty">
      <div>{icono}</div>
      <strong>{titulo}</strong>
      <p>{descripcion}</p>
    </div>
  );
}
