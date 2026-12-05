"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import {
  CalendarDays,
  FileText,
  Link as LinkIcon,
  RotateCcw,
  CheckCircle2,
  X,
} from "lucide-react";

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

  entrega: {
    comentario: string;
    fecha: string;
  } | null;

  evidencias: {
    id_archivo: string;
    nombre_archivo: string;
    ruta_archivo: string;
    tamano_bytes: string | null;
  }[];
};

type Props = {
  tarea: Tarea;
  cerrar: () => void;
  puedeRevisar: boolean;
};

export default function ReviewTaskModal({
  tarea,
  cerrar,
  puedeRevisar,
}: Props) {
  const router = useRouter();

  const [solicitandoCambios, setSolicitandoCambios] = useState(false);
  const [comentarioCambios, setComentarioCambios] = useState("");

  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState("");

  async function aprobarTarea() {
    const confirmar = window.confirm(
      "¿Confirmas que la tarea fue revisada y está correctamente completada?",
    );

    if (!confirmar) {
      return;
    }

    try {
      setProcesando(true);
      setError("");

      const response = await fetch(`/api/tareas/${tarea.id_tarea}/aprobar`, {
        method: "PATCH",
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "No se pudo aprobar la tarea.");
        return;
      }

      cerrar();
      router.refresh();
    } catch (error) {
      console.error("Error al aprobar tarea:", error);

      setError("Ocurrió un error al aprobar la tarea.");
    } finally {
      setProcesando(false);
    }
  }

  async function solicitarCambios() {
    if (comentarioCambios.trim().length < 5) {
      setError("Escribe la observación que debe corregir el colaborador.");
      return;
    }

    try {
      setProcesando(true);
      setError("");

      const response = await fetch(
        `/api/tareas/${tarea.id_tarea}/solicitar-cambios`,
        {
          method: "PATCH",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            comentario: comentarioCambios.trim(),
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "No se pudieron solicitar los cambios.");
        return;
      }

      cerrar();
      router.refresh();
    } catch (error) {
      console.error("Error al solicitar cambios:", error);

      setError("Ocurrió un error al solicitar los cambios.");
    } finally {
      setProcesando(false);
    }
  }

  return (
    <div className="task-modal-overlay" onMouseDown={cerrar}>
      <div
        className="review-task-modal"
        onMouseDown={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="review-task-header">
          <div>
            <h2>Revisar entrega</h2>
            <p>
              Revisa el trabajo y las evidencias enviadas por el colaborador.
            </p>
          </div>

          <button type="button" className="review-task-close" onClick={cerrar}>
            <X size={22} />
          </button>
        </div>

        {/* CONTENIDO */}
        <div className="review-task-body">
          <div className="review-task-summary">
            <div>
              <span className="review-task-label">Tarea</span>
              <strong>{tarea.titulo}</strong>
            </div>

            {tarea.sprint && (
              <span className="review-task-sprint">{tarea.sprint.nombre}</span>
            )}
          </div>

          <div className="review-task-section">
            <h3>Trabajo realizado</h3>

            <div className="review-task-description">
              {tarea.entrega?.comentario || "Sin descripción de la entrega."}
            </div>
          </div>

          <div className="review-task-section">
            <h3>Evidencias adjuntas</h3>

            {tarea.evidencias.length === 0 ? (
              <div className="review-task-empty">
                No se adjuntaron archivos.
              </div>
            ) : (
              <div className="review-task-files">
                {tarea.evidencias.map((archivo) => (
                  <a
                    key={archivo.id_archivo}
href={`/api/archivos/${archivo.id_archivo}/descargar`}                    target="_blank"
                    rel="noreferrer"
                    className="review-task-file"
                  >
                    <FileText size={20} />

                    <div>
                      <strong>{archivo.nombre_archivo}</strong>
                      <span>Ver archivo</span>
                    </div>
                  </a>
                ))}
              </div>
            )}
          </div>

          {tarea.entrega && (
            <div className="review-task-date">
              <CalendarDays size={17} />
              Enviado el {formatearFecha(tarea.entrega.fecha)}
            </div>
          )}
        </div>

        {solicitandoCambios && (
          <div className="review-task-changes">
            <label htmlFor="comentario-cambios">
              Observaciones para el colaborador <span>*</span>
            </label>

            <textarea
              id="comentario-cambios"
              value={comentarioCambios}
              onChange={(e) => setComentarioCambios(e.target.value)}
              placeholder="Ej. La implementación funciona, pero debes corregir la validación del correo y adjuntar evidencia de las pruebas realizadas."
              rows={4}
            />

            <div className="review-task-changes-actions">
              <button
                type="button"
                className="review-task-cancel-change"
                onClick={() => {
                  setSolicitandoCambios(false);
                  setComentarioCambios("");
                  setError("");
                }}
                disabled={procesando}
              >
                Cancelar
              </button>

              <button
                type="button"
                className="review-task-confirm-change"
                onClick={solicitarCambios}
                disabled={procesando}
              >
                <RotateCcw size={16} />

                {procesando ? "Enviando..." : "Confirmar cambios"}
              </button>
            </div>
          </div>
        )}

        {error && <div className="review-task-error">{error}</div>}

        {/* FOOTER */}
        <div className="review-task-footer">
          <button type="button" className="review-task-cancel" onClick={cerrar}>
            Cerrar
          </button>

          {puedeRevisar && (
            <div className="review-task-actions">
              <button
                type="button"
                className="review-task-return"
                onClick={() => {
                  setError("");
                  setSolicitandoCambios(true);
                }}
                disabled={procesando}
              >
                <RotateCcw size={17} />
                Solicitar cambios
              </button>

              <button
                type="button"
                className="review-task-approve"
                onClick={aprobarTarea}
                disabled={procesando}
              >
                <CheckCircle2 size={17} />

                {procesando ? "Procesando..." : "Aprobar tarea"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function formatearFecha(fecha: string) {
  return new Intl.DateTimeFormat("es-PE", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(fecha));
}
