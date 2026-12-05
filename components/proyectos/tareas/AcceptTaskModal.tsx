"use client";

import { CheckCircle2, X } from "lucide-react";
import { useState } from "react";

type Props = {
  tarea: {
    id_tarea: number;
    titulo: string;
    prioridad: string;

    sprint: {
      id_sprint: number;
      nombre: string;
    } | null;
  };

  cerrar: () => void;
  actualizado: () => void;
};

export default function AcceptTaskModal({ tarea, cerrar, actualizado }: Props) {
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  const aceptarTarea = async () => {
    try {
      setGuardando(true);
      setError("");

      const response = await fetch(`/api/tareas/${tarea.id_tarea}/aceptar`, {
        method: "PATCH",
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "No se pudo aceptar la tarea.");
        return;
      }

      actualizado();
      cerrar();
    } catch (error) {
      console.error("Error al aceptar tarea:", error);
      setError("Ocurrió un error al aceptar la tarea.");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="task-modal-overlay" onMouseDown={cerrar}>
      <div
        className="accept-task-modal"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="accept-task-header">
          <div>
            <div className="accept-task-icon">
              <CheckCircle2 size={22} />
            </div>

            <div>
              <h2>Aceptar tarea</h2>
              <p>Confirma que comenzarás a trabajar en esta tarea.</p>
            </div>
          </div>

          <button type="button" onClick={cerrar}>
            <X size={21} />
          </button>
        </div>

        <div className="accept-task-content">
          <div className="accept-task-info">
            <strong>{tarea.titulo}</strong>

            <div>
              {tarea.sprint && <span>{tarea.sprint.nombre}</span>}

              <span>Prioridad {tarea.prioridad}</span>
            </div>
          </div>

          <p>
            Al aceptar esta tarea, su estado cambiará de{" "}
            <strong>Pendiente</strong> a <strong>En Progreso</strong>.
          </p>

          {error && <div className="task-modal-error">{error}</div>}
        </div>

        <div className="accept-task-footer">
          <button
            type="button"
            className="accept-task-cancel"
            onClick={cerrar}
            disabled={guardando}
          >
            Cancelar
          </button>

          <button
            type="button"
            className="accept-task-confirm"
            onClick={aceptarTarea}
            disabled={guardando}
          >
            {guardando ? "Aceptando..." : "Aceptar tarea"}
          </button>
        </div>
      </div>
    </div>
  );
}
