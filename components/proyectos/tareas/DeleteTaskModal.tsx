"use client";

import { AlertCircle, CalendarDays, Flag, X } from "lucide-react";

type Tarea = {
  id_tarea: number;
  titulo: string;
  prioridad: string;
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
  cerrar: () => void;
};

export default function DeleteTaskModal({ tarea, cerrar }: Props) {
  return (
    <div className="task-modal-overlay" onMouseDown={cerrar}>
      <div
        className="delete-task-modal"
        onMouseDown={(e) => e.stopPropagation()}
      >
        {/* HEADER */}

        <div className="delete-task-header">
          <div className="delete-task-title">
            <div className="delete-task-warning-icon">
              <AlertCircle size={22} />
            </div>

            <div>
              <h2>Eliminar Tarea</h2>
              <p>¿Estás seguro de que deseas eliminar esta tarea?</p>
            </div>
          </div>

          <button type="button" className="delete-task-close" onClick={cerrar}>
            <X size={21} />
          </button>
        </div>

        {/* CONTENIDO */}

        <div className="delete-task-content">
          <p className="delete-task-warning">
            Esta acción no se puede deshacer. Se perderán todos los datos
            relacionados con la tarea, incluyendo comentarios y archivos
            adjuntos.
          </p>

          <div className="delete-task-info">
            <div className="delete-task-info-header">
              <strong>{tarea.titulo}</strong>

              {tarea.sprint && (
                <span className="task-sprint">{tarea.sprint.nombre}</span>
              )}
            </div>

            <div className="delete-task-meta">
              <div>
                <CalendarDays size={16} />
                <span>{formatearFecha(tarea.fecha_inicio)}</span>
              </div>

              <div>
                <CalendarDays size={16} />
                <span>{formatearFecha(tarea.fecha_limite)}</span>
              </div>

              <div>
                <Flag size={16} />
                <span>{tarea.prioridad}</span>
              </div>
            </div>

            {tarea.responsable && (
              <div className="delete-task-user">
                <div className="delete-task-avatar">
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
            )}
          </div>
        </div>

        {/* BOTONES */}

        <div className="delete-task-footer">
          <button type="button" className="delete-task-cancel" onClick={cerrar}>
            Cancelar
          </button>

          <button type="button" className="delete-task-confirm">
            Eliminar Tarea
          </button>
        </div>
      </div>
    </div>
  );
}

function formatearFecha(fecha: string | null) {
  if (!fecha) {
    return "Sin fecha";
  }

  return new Intl.DateTimeFormat("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(fecha));
}
