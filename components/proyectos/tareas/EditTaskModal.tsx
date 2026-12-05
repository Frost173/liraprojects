"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { useRouter } from "next/navigation";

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

type Sprint = {
  id_sprint: number;
  nombre: string;
};

type Props = {
  tarea: Tarea;
  nombreProyecto: string;
  sprints: Sprint[];
  cerrar: () => void;
};

export default function EditTaskModal({
  tarea,
  nombreProyecto,
  sprints,
  cerrar,
}: Props) {
  const router = useRouter();

  const [titulo, setTitulo] = useState(tarea.titulo);
  const [descripcion, setDescripcion] = useState(tarea.descripcion ?? "");
  const [idSprint, setIdSprint] = useState(
    tarea.sprint ? String(tarea.sprint.id_sprint) : "",
  );
  const [estado, setEstado] = useState(tarea.estado);
  const [prioridad, setPrioridad] = useState(tarea.prioridad);

  const [fechaInicio, setFechaInicio] = useState(
    obtenerFechaInput(tarea.fecha_inicio),
  );

  const [fechaLimite, setFechaLimite] = useState(
    obtenerFechaInput(tarea.fecha_limite),
  );

  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  async function guardarCambios(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");

    if (!titulo.trim()) {
      setError("El nombre de la tarea es obligatorio.");
      return;
    }

    if (!descripcion.trim()) {
      setError("La descripción es obligatoria.");
      return;
    }

    if (!idSprint) {
      setError("Selecciona un sprint.");
      return;
    }

    if (!fechaLimite) {
      setError("La fecha de fin es obligatoria.");
      return;
    }

    try {
      setGuardando(true);

      const response = await fetch(`/api/tareas/${tarea.id_tarea}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          titulo: titulo.trim(),
          descripcion: descripcion.trim(),
          id_sprint: Number(idSprint),
          estado,
          prioridad,
          fecha_inicio: fechaInicio || null,
          fecha_limite: fechaLimite,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "No se pudo actualizar la tarea.");
        return;
      }

      cerrar();
      router.refresh();
    } catch (error) {
      console.error("Error al editar tarea:", error);
      setError("Ocurrió un error al actualizar la tarea.");
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div className="task-modal-overlay" onMouseDown={cerrar}>
      <div className="task-modal task-edit-modal" onMouseDown={(e) => e.stopPropagation()}>
        <div className="task-modal-header">
          <h2>Editar Tarea</h2>

          <button type="button" onClick={cerrar}>
            <X size={21} />
          </button>
        </div>

        <form onSubmit={guardarCambios}>
          <div className="task-edit-field">
            <label>
              Nombre de la tarea<span>*</span>
            </label>

            <input
              type="text"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              maxLength={200}
              required
            />
          </div>

          <div className="task-edit-field">
            <label>
              Descripción<span>*</span>
            </label>

            <textarea
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              required
            />
          </div>

          <div className="task-edit-grid">
            <div className="task-edit-field">
              <label>Proyecto</label>

              <input type="text" value={nombreProyecto} disabled />
            </div>

            <div className="task-edit-field">
              <label>
                Sprint<span>*</span>
              </label>

              <select
                value={idSprint}
                onChange={(e) => setIdSprint(e.target.value)}
                required
              >
                <option value="">Seleccionar sprint</option>

                {sprints.map((sprint) => (
                  <option key={sprint.id_sprint} value={sprint.id_sprint}>
                    {sprint.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div className="task-edit-field">
              <label>
                Estado<span>*</span>
              </label>

              <select
                value={estado}
                onChange={(e) => setEstado(e.target.value)}
              >
                <option value="Pendiente">Pendiente</option>
                <option value="En Progreso">En Progreso</option>
                <option value="En Revisión">En Revisión</option>
                <option value="Completada">Completada</option>
              </select>
            </div>

            <div className="task-edit-field">
              <label>
                Prioridad<span>*</span>
              </label>

              <select
                value={prioridad}
                onChange={(e) => setPrioridad(e.target.value)}
              >
                <option value="Alta">Alta</option>
                <option value="Media">Media</option>
                <option value="Baja">Baja</option>
              </select>
            </div>

            <div className="task-edit-field">
              <label>Fecha de Inicio</label>

              <input
                type="date"
                value={fechaInicio}
                onChange={(e) => setFechaInicio(e.target.value)}
              />
            </div>

            <div className="task-edit-field">
              <label>
                Fecha de fin<span>*</span>
              </label>

              <input
                type="date"
                value={fechaLimite}
                onChange={(e) => setFechaLimite(e.target.value)}
                required
              />
            </div>
          </div>

          {error && <div className="task-modal-error">{error}</div>}

          <div className="task-edit-footer">
            <button
              type="button"
              className="task-modal-cancel"
              onClick={cerrar}
              disabled={guardando}
            >
              Cancelar
            </button>

            <button
              type="submit"
              className="task-modal-submit"
              disabled={guardando}
            >
              {guardando ? "Guardando..." : "Guardar Cambios"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function obtenerFechaInput(fecha: string | null) {
  if (!fecha) return "";

  return fecha.substring(0, 10);
}
