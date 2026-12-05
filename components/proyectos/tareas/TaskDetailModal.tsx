"use client";

import { X, CalendarDays, UserRound } from "lucide-react";

type Tarea = {
  id_tarea: number;
  titulo: string;
  descripcion: string | null;
  prioridad: string;
  estado: string;
  porcentaje_avance: number;
  fecha_inicio: string | null;
  fecha_limite: string | null;

  responsable: {
    id_usuario: number;
    nombre: string;
    foto: string | null;
  } | null;

  sprint: {
    id_sprint: number;
    nombre: string;
  } | null;
};

type Props = {
  tarea: Tarea;
  nombreProyecto: string;
  cerrar: () => void;
};

export default function TaskDetailModal({
  tarea,
  nombreProyecto,
  cerrar,
}: Props) {
  return (
    <div className="task-modal-overlay" onMouseDown={cerrar}>
      <div
        className="task-detail-modal"
        onMouseDown={(e) => e.stopPropagation()}
      >
        {/* =====================================================
            HEADER
        ===================================================== */}

        <div className="task-detail-header">
          <h2>{tarea.titulo}</h2>

          <button
            type="button"
            className="task-detail-close"
            onClick={cerrar}
            title="Cerrar"
          >
            <X size={22} />
          </button>
        </div>

        {/* =====================================================
            CONTENIDO
        ===================================================== */}

        <div className="task-detail-content">
          <h3>Información General</h3>

          {/* NOMBRE */}

          <div className="task-detail-field full">
            <label>
              Nombre de la tarea<span>*</span>
            </label>

            <div className="task-detail-value">{tarea.titulo}</div>
          </div>

          {/* DESCRIPCIÓN */}

          <div className="task-detail-field full">
            <label>
              Descripción<span>*</span>
            </label>

            <div className="task-detail-description">
              {tarea.descripcion || "Sin descripción"}
            </div>
          </div>

          {/* PROYECTO / SPRINT / ESTADO */}

          <div className="task-detail-grid-three">
            <div className="task-detail-field">
              <label>Proyecto</label>

              <div className="task-detail-value disabled">{nombreProyecto}</div>
            </div>

            <div className="task-detail-field">
              <label>Sprint</label>

              <div className="task-detail-value">
                {tarea.sprint?.nombre ?? "Sin sprint"}
              </div>
            </div>

            <div className="task-detail-field">
              <label>Estado</label>

              <div>
                <span
                  className={`task-detail-status ${obtenerClaseEstado(
                    tarea.estado,
                  )}`}
                >
                  {tarea.estado}
                </span>
              </div>
            </div>
          </div>

          {/* PRIORIDAD / RESPONSABLE */}

          <div className="task-detail-grid-three">
            <div className="task-detail-field">
              <label>Prioridad</label>

              <div>
                <span
                  className={`task-detail-priority ${tarea.prioridad.toLowerCase()}`}
                >
                  {tarea.prioridad}
                </span>
              </div>
            </div>

            <div className="task-detail-field">
              <label>Asignado a</label>

              {tarea.responsable ? (
                <div className="task-detail-user">
                  <div className="task-detail-avatar">
                    {tarea.responsable.foto ? (
                      <img
                        src={tarea.responsable.foto}
                        alt={tarea.responsable.nombre}
                      />
                    ) : (
                      tarea.responsable.nombre.charAt(0).toUpperCase()
                    )}
                  </div>

                  <span>{tarea.responsable.nombre}</span>
                </div>
              ) : (
                <div className="task-detail-user">
                  <div className="task-detail-avatar">
                    <UserRound size={17} />
                  </div>

                  <span>Sin asignar</span>
                </div>
              )}
            </div>
          </div>

          {/* FECHAS / PROGRESO */}

          <div className="task-detail-grid-three">
            <div className="task-detail-field">
              <label>Fecha de Inicio</label>

              <div className="task-detail-date">
                <CalendarDays size={17} />
                {formatearFecha(tarea.fecha_inicio)}
              </div>
            </div>

            <div className="task-detail-field">
              <label>Fecha de fin</label>

              <div className="task-detail-date">
                <CalendarDays size={17} />
                {formatearFecha(tarea.fecha_limite)}
              </div>
            </div>

            <div className="task-detail-field">
              <label>Progreso</label>

              <div className="task-detail-progress">
                <div className="task-detail-progress-track">
                  <div
                    className="task-detail-progress-value"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(0, tarea.porcentaje_avance),
                      )}%`,
                    }}
                  />
                </div>

                <span>{tarea.porcentaje_avance}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* =====================================================
            FOOTER
        ===================================================== */}

        <div className="task-detail-footer">
          <button type="button" className="task-detail-accept" onClick={cerrar}>
            Aceptar
          </button>
        </div>
      </div>
    </div>
  );
}

function formatearFecha(fecha: string | null) {
  if (!fecha) return "Sin fecha";

  return new Intl.DateTimeFormat("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(fecha));
}

function obtenerClaseEstado(estado: string) {
  if (estado === "Pendiente") return "pending";
  if (estado === "En Progreso") return "progress";
  if (estado === "En Revisión") return "review";
  if (estado === "Completada") return "completed";

  return "";
}
