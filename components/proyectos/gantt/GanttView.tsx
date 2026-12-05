
"use client";

import { useMemo, useState } from "react";
import { CalendarDays, ChevronDown, ChevronRight } from "lucide-react";

type Tarea = {
  id_tarea: number;
  titulo: string;
  estado: string;
  prioridad: string;
  porcentaje: number;
  fecha_inicio: string | null;
  fecha_fin: string | null;
};

type Sprint = {
  id_sprint: number;
  nombre: string;
  estado: string;
  fecha_inicio: string;
  fecha_fin: string;
  tareas: Tarea[];
};

type Props = {
  sprints: Sprint[];
};

const DIA = 38;
const ANCHO_NOMBRE = 250;

function fechaUTC(valor: string) {
  const partes = valor.slice(0, 10).split("-").map(Number);
  return Date.UTC(partes[0], partes[1] - 1, partes[2]);
}

function sumarDias(fecha: number, dias: number) {
  return fecha + dias * 86400000;
}

function formatoFecha(fecha: number) {
  return new Intl.DateTimeFormat("es-PE", {
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(fecha));
}

function colorEstado(estado: string) {
  if (estado === "Completada" || estado === "COMPLETADO") {
    return "#16a34a";
  }
  if (estado === "En Progreso" || estado === "EN_CURSO") {
    return "#2563eb";
  }
  if (estado === "En Revisión") {
    return "#f59e0b";
  }
  return "#94a3b8";
}

export default function GanttView({ sprints }: Props) {
  const [colapsados, setColapsados] = useState<number[]>([]);

  const calendario = useMemo(() => {
    if (sprints.length === 0) return null;

    const fechas = sprints.flatMap((sprint) => [
      fechaUTC(sprint.fecha_inicio),
      fechaUTC(sprint.fecha_fin),
    ]);

    const inicio = sumarDias(Math.min(...fechas), -2);
    const fin = sumarDias(Math.max(...fechas), 3);
    const totalDias = Math.round((fin - inicio) / 86400000) + 1;

    return {
      inicio,
      totalDias,
      ancho: totalDias * DIA,
    };
  }, [sprints]);

  if (!calendario) {
    return (
      <section className="gantt-page">
        <h2>Diagrama de Gantt</h2>
        <p>Organiza y visualiza la planificación de tu proyecto.</p>
        <div className="gantt-empty">
          <CalendarDays size={30} />
          <h3>Aún no hay sprints para mostrar</h3>
          <p>Crea un sprint para visualizar su cronograma.</p>
        </div>
      </section>
    );
  }

  const dias = Array.from(
    { length: calendario.totalDias },
    (_, indice) => sumarDias(calendario.inicio, indice),
  );

  function posicion(fecha: number) {
  return ((fecha - calendario!.inicio) / 86400000) * DIA;
}

  function barra(inicio: number, fin: number, color: string, progreso: number) {
    const izquierda = posicion(inicio);
    const ancho = Math.max(DIA, posicion(fin) - izquierda + DIA);
    const avance = Math.max(0, Math.min(100, progreso));

    return (
      <div
        className="gantt-bar"
        style={{
          left: izquierda + 3,
          width: ancho - 6,
          background: color,
        }}
        title={`${formatoFecha(inicio)} - ${formatoFecha(fin)} · ${avance}%`}
      >
        <div
          className="gantt-bar-progress"
          style={{ width: `${avance}%` }}
        />
        <span>{avance}%</span>
      </div>
    );
  }

  return (
    <section className="gantt-page">
      <div className="gantt-page-heading">
        <div>
          <h2>Diagrama de Gantt</h2>
          <p>Planificación de sprints y tareas del proyecto.</p>
        </div>
        <span>{sprints.length} sprints</span>
      </div>

      <div className="gantt-legend">
        <span><i style={{ background: "#94a3b8" }} /> Pendiente</span>
        <span><i style={{ background: "#2563eb" }} /> En progreso</span>
        <span><i style={{ background: "#f59e0b" }} /> En revisión</span>
        <span><i style={{ background: "#16a34a" }} /> Completado</span>
      </div>

      <div className="gantt-scroll">
        <div
          className="gantt-board"
          style={{ width: ANCHO_NOMBRE + calendario.ancho }}
        >
          <div className="gantt-header-row">
            <div className="gantt-name-column">Sprint / Tarea</div>
            <div
              className="gantt-timeline"
              style={{ width: calendario.ancho }}
            >
              {dias.map((dia) => (
                <div className="gantt-day" key={dia} style={{ width: DIA }}>
                  {formatoFecha(dia)}
                </div>
              ))}
            </div>
          </div>

          {sprints.map((sprint) => {
            const cerrado = colapsados.includes(sprint.id_sprint);
            const completadas = sprint.tareas.filter(
              (tarea) => tarea.estado === "Completada",
            ).length;

            const progreso = sprint.tareas.length
              ? Math.round((completadas / sprint.tareas.length) * 100)
              : 0;

            return (
              <div key={sprint.id_sprint}>
                <div className="gantt-data-row gantt-sprint-row">
                  <button
                    type="button"
                    className="gantt-name-column gantt-toggle"
                    onClick={() =>
                      setColapsados((actual) =>
                        cerrado
                          ? actual.filter((id) => id !== sprint.id_sprint)
                          : [...actual, sprint.id_sprint],
                      )
                    }
                  >
                    {cerrado
                      ? <ChevronRight size={16} />
                      : <ChevronDown size={16} />}
                    <strong title={sprint.nombre}>{sprint.nombre}</strong>
                  </button>

                  <div
                    className="gantt-timeline gantt-row-timeline"
                    style={{ width: calendario.ancho }}
                  >
                    {barra(
                      fechaUTC(sprint.fecha_inicio),
                      fechaUTC(sprint.fecha_fin),
                      colorEstado(sprint.estado),
                      progreso,
                    )}
                  </div>
                </div>

                {!cerrado && sprint.tareas.map((tarea) => {
                  // Si la tarea aún no tiene fecha de inicio,
                  // utilizamos el inicio del sprint para representarla.
                  const inicio = tarea.fecha_inicio
                    ? fechaUTC(tarea.fecha_inicio)
                    : fechaUTC(sprint.fecha_inicio);

                  const limite = tarea.fecha_fin
                    ? fechaUTC(tarea.fecha_fin)
                    : fechaUTC(sprint.fecha_fin);

                  const fin = Math.max(inicio, limite);

                  return (
                    <div className="gantt-data-row" key={tarea.id_tarea}>
                      <div
                        className="gantt-name-column gantt-task-name"
                        title={tarea.titulo}
                      >
                        {tarea.titulo}
                      </div>

                      <div
                        className="gantt-timeline gantt-row-timeline"
                        style={{ width: calendario.ancho }}
                      >
                        {barra(
                          inicio,
                          fin,
                          colorEstado(tarea.estado),
                          tarea.porcentaje,
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
      <p className="gantt-footnote">
        Las tareas sin fecha de inicio se muestran desde el comienzo de su sprint.
      </p>
    </section>
  );
}
