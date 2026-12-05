"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import CreateSprintModal from "./CreateSprintModal";

import EditSprintModal from "./EditSprintModal";

import { CalendarDays, CheckCircle2, Clock3, Plus, Target } from "lucide-react";

type Sprint = {
  id_sprint: number;
  nombre: string;
  objetivo: string | null;
  estado: string;

  fecha_inicio: string;
  fecha_fin: string;

  creado_por: string;

  totalTareas: number;
  tareasCompletadas: number;
  porcentaje: number;
};

type Props = {
  idProyecto: number;
  sprints: Sprint[];
  rolActual: string;
};

export default function SprintsView({ idProyecto, sprints, rolActual }: Props) {
  const [modalAbierto, setModalAbierto] = useState(false);

  const router = useRouter();
const [procesandoSprint, setProcesandoSprint] = useState<number | null>(null);

async function cambiarEstadoSprint(
  idSprint: number,
  nuevoEstado: "EN_CURSO" | "COMPLETADO",
) {
  const accion = nuevoEstado === "EN_CURSO" ? "iniciar" : "finalizar";

  if (!window.confirm(`¿Estás seguro de que deseas ${accion} este sprint?`)) {
    return;
  }

  setProcesandoSprint(idSprint);

  try {
    const respuesta = await fetch(
      `/api/proyectos/${idProyecto}/sprints/${idSprint}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ estado: nuevoEstado }),
      },
    );

    const datos = await respuesta.json();

    if (!respuesta.ok) {
      alert(datos.message ?? "No se pudo actualizar el sprint.");
      return;
    }

    router.refresh();
  } catch {
    alert("No se pudo conectar con el servidor.");
  } finally {
    setProcesandoSprint(null);
  }
}

  const [sprintEditar, setSprintEditar] = useState<Sprint | null>(null);

  const puedeAdministrar = rolActual === "JEFE_PROYECTO";

  return (
    <section className="sprints-page">
      <div className="sprints-page-header">
        <div>
          <h2>Sprints del Proyecto</h2>
          <p>Organiza el trabajo del proyecto en periodos definidos.</p>
        </div>

        {puedeAdministrar && (
          <button
            type="button"
            className="new-sprint-button"
            onClick={() => setModalAbierto(true)}
          >
            <Plus size={18} />
            Nuevo Sprint
          </button>
        )}
      </div>

      {sprints.length === 0 ? (
        <div className="sprints-empty">
          <div className="sprints-empty-icon">
            <CalendarDays size={28} />
          </div>

          <h3>Todavía no hay sprints</h3>

          <p>Los sprints creados para este proyecto aparecerán aquí.</p>

          {puedeAdministrar && (
            <button
              type="button"
              className="new-sprint-button"
              onClick={() => setModalAbierto(true)}
            >
              <Plus size={18} />
              Crear primer Sprint
            </button>
          )}
        </div>
      ) : (
        <div className="sprints-list">
          {sprints.map((sprint) => (
            <article className="sprint-card" key={sprint.id_sprint}>
              <div className="sprint-card-top">
                <div>
                  <div className="sprint-title-row">
                    <h3>{sprint.nombre}</h3>

                    <span
                      className={`sprint-status ${obtenerClaseEstado(
                        sprint.estado,
                      )}`}
                    >
                      {formatearEstado(sprint.estado)}
                    </span>
                  </div>

                  <p>{sprint.objetivo ?? "Sin objetivo definido."}</p>
                </div>

                {puedeAdministrar && (
  <div className="sprint-actions">
    {sprint.estado !== "COMPLETADO" && (
      <button
        type="button"
        className="sprint-edit-button"
        onClick={() => setSprintEditar(sprint)}
      >
        Editar
      </button>
    )}

    {sprint.estado === "NO_INICIADO" && (
      <button
        type="button"
        className="sprint-edit-button"
        disabled={procesandoSprint === sprint.id_sprint}
        onClick={() => cambiarEstadoSprint(sprint.id_sprint, "EN_CURSO")}
      >
        {procesandoSprint === sprint.id_sprint
          ? "Procesando..."
          : "Iniciar Sprint"}
      </button>
    )}

    {sprint.estado === "EN_CURSO" && (
      <button
        type="button"
        className="sprint-edit-button"
        disabled={procesandoSprint === sprint.id_sprint}
        onClick={() => cambiarEstadoSprint(sprint.id_sprint, "COMPLETADO")}
      >
        {procesandoSprint === sprint.id_sprint
          ? "Procesando..."
          : "Finalizar Sprint"}
      </button>
    )}
  </div>
)}
              </div>

              <div className="sprint-data">
                <div>
                  <CalendarDays size={18} />

                  <span>
                    <small>Periodo</small>

                    <strong>
                      {formatearFecha(sprint.fecha_inicio)}
                      {" - "}
                      {formatearFecha(sprint.fecha_fin)}
                    </strong>
                  </span>
                </div>

                <div>
                  <Target size={18} />

                  <span>
                    <small>Tareas</small>

                    <strong>
                      {sprint.tareasCompletadas}/{sprint.totalTareas}{" "}
                      completadas
                    </strong>
                  </span>
                </div>

                <div>
                  {sprint.estado === "COMPLETADO" ? (
                    <CheckCircle2 size={18} />
                  ) : (
                    <Clock3 size={18} />
                  )}

                  <span>
                    <small>Creado por</small>
                    <strong>{sprint.creado_por}</strong>
                  </span>
                </div>
              </div>

              <div className="sprint-progress-section">
                <div className="sprint-progress-label">
                  <span>Progreso</span>

                  <strong>{sprint.porcentaje}%</strong>
                </div>

                <div className="sprint-progress">
                  <div
                    style={{
                      width: `${sprint.porcentaje}%`,
                    }}
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
      <CreateSprintModal
        abierto={modalAbierto}
        cerrar={() => setModalAbierto(false)}
        idProyecto={idProyecto}
      />

      {sprintEditar && (
  <EditSprintModal
    key={sprintEditar.id_sprint}
    abierto={true}
    cerrar={() => setSprintEditar(null)}
    idProyecto={idProyecto}
    sprint={sprintEditar}
  />
)}

    </section>
  );
}

function formatearFecha(fecha: string) {
  return new Intl.DateTimeFormat("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(fecha));
}

function formatearEstado(estado: string) {
  if (estado === "NO_INICIADO") {
    return "No iniciado";
  }

  if (estado === "EN_CURSO") {
    return "En curso";
  }

  if (estado === "COMPLETADO") {
    return "Completado";
  }

  return estado;
}

function obtenerClaseEstado(estado: string) {
  if (estado === "COMPLETADO") {
    return "completed";
  }

  if (estado === "EN_CURSO") {
    return "progress";
  }

  return "pending";
}
