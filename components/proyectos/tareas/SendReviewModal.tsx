"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { X, Upload, Link as LinkIcon, FileText, Trash2 } from "lucide-react";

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
};

export default function SendReviewModal({ tarea, cerrar }: Props) {
  const router = useRouter();

  const [trabajoRealizado, setTrabajoRealizado] = useState("");
  const [enlace, setEnlace] = useState("");
  const [archivos, setArchivos] = useState<File[]>([]);
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  function seleccionarArchivos(e: React.ChangeEvent<HTMLInputElement>) {
    const nuevosArchivos = Array.from(e.target.files ?? []);

    if (nuevosArchivos.length === 0) {
      return;
    }

    const total = archivos.length + nuevosArchivos.length;

    if (total > 5) {
      setError("Puedes adjuntar como máximo 5 archivos.");
      e.target.value = "";
      return;
    }

    const tamanoMaximo = 4 * 1024 * 1024;

    const archivoMuyGrande = nuevosArchivos.find(
      (archivo) => archivo.size > tamanoMaximo,
    );

    if (archivoMuyGrande) {
      setError(`El archivo "${archivoMuyGrande.name}" supera los 4 MB.`);

      e.target.value = "";
      return;
    }

    const tamanoTotal = [...archivos, ...nuevosArchivos].reduce(
      (acumulado, archivo) => acumulado + archivo.size,
      0,
    );

    if (tamanoTotal > tamanoMaximo) {
      setError(
        "El tamaño total de los archivos adjuntos no puede superar los 4 MB.",
      );

      e.target.value = "";
      return;
    }

    setError("");
    setArchivos((actuales) => [...actuales, ...nuevosArchivos]);

    e.target.value = "";
  }

  function eliminarArchivo(indice: number) {
    setArchivos((actuales) => actuales.filter((_, i) => i !== indice));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");

    if (trabajoRealizado.trim().length < 10) {
      setError("Describe con mayor detalle el trabajo realizado.");
      return;
    }

    if (archivos.length === 0 && enlace.trim() === "") {
      setError(
        "Debes adjuntar al menos un archivo o proporcionar un enlace de evidencia.",
      );
      return;
    }

    try {
      setEnviando(true);

      const formData = new FormData();

      formData.append("trabajo_realizado", trabajoRealizado.trim());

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

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "No se pudo enviar la tarea a revisión.");
        return;
      }

      cerrar();
      router.refresh();
    } catch (error) {
      console.error("Error al enviar tarea a revisión:", error);

      setError("No se pudo conectar con el servidor.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="task-modal-overlay">
      <div className="task-modal task-review-modal">
        {/* HEADER */}

        <div className="task-modal-header">
          <div>
            <h2>Enviar tarea a revisión</h2>

            <p>
              Registra el trabajo realizado y adjunta las evidencias necesarias.
            </p>
          </div>

          <button
            type="button"
            className="task-modal-close"
            onClick={cerrar}
            disabled={enviando}
          >
            <X size={21} />
          </button>
        </div>

        {/* FORMULARIO */}

        <form onSubmit={handleSubmit}>
          {/* INFORMACIÓN TAREA */}

          <div className="task-review-task-info">
            <div>
              <span>Tarea</span>
              <strong>{tarea.titulo}</strong>
            </div>

            {tarea.sprint && (
              <span className="task-sprint">{tarea.sprint.nombre}</span>
            )}
          </div>

          {/* TRABAJO REALIZADO */}

          <div className="task-form-group">
            <label htmlFor="trabajo_realizado">
              Trabajo realizado <span>*</span>
            </label>

            <textarea
              id="trabajo_realizado"
              value={trabajoRealizado}
              onChange={(e) => setTrabajoRealizado(e.target.value)}
              placeholder="Describe qué realizaste, cambios implementados, pruebas realizadas..."
              disabled={enviando}
              required
            />
          </div>

          {/* EVIDENCIAS */}

          <div className="task-form-group">
            <label>Evidencias</label>

            <label htmlFor="archivos-evidencia" className="task-review-upload">
              <Upload size={22} />

              <div>
                <strong>Seleccionar archivos</strong>

                <span>
                  Imágenes, PDF, documentos u otros archivos de evidencia
                </span>
              </div>
            </label>

            <input
              id="archivos-evidencia"
              type="file"
              multiple
              onChange={seleccionarArchivos}
              disabled={enviando}
              hidden
            />

            {archivos.length > 0 && (
              <div className="task-review-files">
                {archivos.map((archivo, indice) => (
                  <div
                    className="task-review-file"
                    key={`${archivo.name}-${indice}`}
                  >
                    <FileText size={18} />

                    <div>
                      <strong>{archivo.name}</strong>

                      <span>{formatearTamano(archivo.size)}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => eliminarArchivo(indice)}
                      disabled={enviando}
                      title="Eliminar archivo"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ENLACE */}

          <div className="task-form-group">
            <label htmlFor="enlace_evidencia">
              <LinkIcon size={16} />
              Enlace de evidencia
            </label>

            <input
              id="enlace_evidencia"
              type="url"
              value={enlace}
              onChange={(e) => setEnlace(e.target.value)}
              placeholder="https://github.com/... o enlace de evidencia"
              disabled={enviando}
            />
          </div>

          {/* ERROR */}

          {error && <div className="task-modal-error">{error}</div>}

          {/* FOOTER */}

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
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
