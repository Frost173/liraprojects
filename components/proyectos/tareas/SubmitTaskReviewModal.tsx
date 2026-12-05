"use client";

import { useRef, useState } from "react";
import { X, Upload, FileText, Link as LinkIcon, Trash2 } from "lucide-react";

type Tarea = {
  id_tarea: number;
  titulo: string;

  sprint: {
    id_sprint: number;
    nombre: string;
  } | null;
};

type Props = {
  tarea: Tarea;
  cerrar: () => void;
  actualizado: () => void;
};

export default function SubmitTaskReviewModal({
  tarea,
  cerrar,
  actualizado,
}: Props) {
  const inputArchivo = useRef<HTMLInputElement>(null);

  const [comentario, setComentario] = useState("");
  const [enlace, setEnlace] = useState("");
  const [archivos, setArchivos] = useState<File[]>([]);

  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");

  function seleccionarArchivos(e: React.ChangeEvent<HTMLInputElement>) {
    if (!e.target.files) return;

    const nuevos = Array.from(e.target.files);

    setArchivos((actuales) => [...actuales, ...nuevos]);

    e.target.value = "";
  }

  function eliminarArchivo(indice: number) {
    setArchivos((actuales) => actuales.filter((_, index) => index !== indice));
  }

  async function enviarRevision(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");

    if (!comentario.trim()) {
      setError("Describe el trabajo realizado.");
      return;
    }

    try {
      setEnviando(true);

      const formData = new FormData();

      formData.append("trabajo_realizado", comentario.trim());

      if (enlace.trim()) {
        formData.append("enlace_evidencia", enlace.trim());
      }

      archivos.forEach((archivo) => {
        formData.append("archivos", archivo);
      });

      const response = await fetch(
        `/api/tareas/${tarea.id_tarea}/enviar-revision`,
        {
          method: "POST",
          body: formData,
        },
      );

      const texto = await response.text();

      let data: { message?: string } = {};

      if (texto) {
        try {
          data = JSON.parse(texto);
        } catch {
          console.error("Respuesta no válida del servidor:", texto);
        }
      }

      if (!response.ok) {
        setError(
          data.message ||
            `No se pudo enviar la tarea a revisión. Error ${response.status}.`,
        );
        return;
      }

      actualizado();
      cerrar();
    } catch (error) {
      console.error("Error al enviar tarea a revisión:", error);

      setError("Ocurrió un error al enviar la tarea.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="task-modal-overlay">
      <div className="task-modal task-review-modal">
        <div className="task-modal-header">
          <div>
            <h2>Enviar tarea a revisión</h2>
            <p>
              Registra el trabajo realizado y adjunta las evidencias necesarias.
            </p>
          </div>

          <button type="button" onClick={cerrar}>
            <X size={21} />
          </button>
        </div>

        <form onSubmit={enviarRevision}>
          <div className="task-review-task-info">
            <div>
              <span>Tarea</span>
              <strong>{tarea.titulo}</strong>
            </div>

            {tarea.sprint && (
              <span className="task-sprint">{tarea.sprint.nombre}</span>
            )}
          </div>

          <div className="task-form-group">
            <label htmlFor="comentarioRevision">
              Trabajo realizado <span>*</span>
            </label>

            <textarea
              id="comentarioRevision"
              value={comentario}
              onChange={(e) => setComentario(e.target.value)}
              placeholder="Describe qué realizaste, cambios implementados, pruebas realizadas..."
              rows={5}
              required
            />
          </div>

          <div className="task-form-group">
            <label>Evidencias</label>

            <input
              ref={inputArchivo}
              type="file"
              multiple
              hidden
              onChange={seleccionarArchivos}
              accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.txt,.zip"
            />

            <button
              type="button"
              className="task-review-upload"
              onClick={() => inputArchivo.current?.click()}
            >
              <Upload size={22} />

              <div>
                <strong>Seleccionar archivos</strong>
                <span>
                  Imágenes, PDF, documentos u otros archivos de evidencia
                </span>
              </div>
            </button>

            {archivos.length > 0 && (
              <div className="task-review-files">
                {archivos.map((archivo, index) => (
                  <div
                    className="task-review-file"
                    key={`${archivo.name}-${index}`}
                  >
                    <FileText size={18} />

                    <div>
                      <strong>{archivo.name}</strong>
                      <span>{formatearTamano(archivo.size)}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => eliminarArchivo(index)}
                      title="Eliminar archivo"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="task-form-group">
            <label htmlFor="enlaceRevision">
              <LinkIcon size={16} />
              Enlace de evidencia
            </label>

            <input
              id="enlaceRevision"
              type="url"
              value={enlace}
              onChange={(e) => setEnlace(e.target.value)}
              placeholder="https://github.com/... o enlace de evidencia"
            />
          </div>

          {error && <div className="task-modal-error">{error}</div>}

          <div className="task-modal-footer">
            <button
              type="button"
              className="task-modal-cancel"
              onClick={cerrar}
              disabled={enviando}
            >
              Cancelar
            </button>

            <button
              type="submit"
              className="task-modal-submit"
              disabled={enviando}
            >
              {enviando ? "Enviando..." : "Enviar a revisión"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function formatearTamano(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
