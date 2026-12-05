
"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { useRouter } from "next/navigation";

type Props = {
  idProyecto: number;
  miembros: { id_usuario: number; nombre: string }[];
  sprints: { id_sprint: number; nombre: string }[];
  tareas: {
    id_tarea: number;
    titulo: string;
    id_sprint: number | null;
  }[];
  cerrar: () => void;
};

export default function CreateIncidenciaModal({
  idProyecto,
  miembros,
  sprints,
  tareas,
  cerrar,
}: Props) {
  const router = useRouter();

  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [prioridad, setPrioridad] = useState("Media");
  const [responsable, setResponsable] = useState("");
  const [sprint, setSprint] = useState("");
  const [tarea, setTarea] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  const tareasDisponibles = sprint
    ? tareas.filter((item) => item.id_sprint === Number(sprint))
    : tareas;

  async function guardar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    try {
      setGuardando(true);

      const response = await fetch(
        `/api/proyectos/${idProyecto}/incidencias`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            titulo: titulo.trim(),
            descripcion: descripcion.trim(),
            prioridad,
            id_responsable: responsable ? Number(responsable) : null,
            id_sprint: sprint ? Number(sprint) : null,
            id_tarea: tarea ? Number(tarea) : null,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "No se pudo registrar la incidencia.");
        return;
      }

      cerrar();
      router.refresh();
    } catch (error) {
      console.error("Error al crear incidencia:", error);
      setError("Ocurrió un error al registrar la incidencia.");
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div className="task-modal-overlay" onMouseDown={cerrar}>
      <div
        className="task-modal incidencia-modal"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="task-modal-header">
          <h2>Nueva Incidencia</h2>
          <button type="button" onClick={cerrar}>
            <X size={21} />
          </button>
        </div>

        <form onSubmit={guardar} className="incidencia-modal-form">
          <div className="task-edit-field">
            <label>
              Título <span>*</span>
            </label>
            <input
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ej. Error al iniciar sesión"
              minLength={3}
              maxLength={200}
              required
            />
          </div>

          <div className="task-edit-field">
            <label>
              Descripción <span>*</span>
            </label>
            <textarea
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Describe el problema encontrado..."
              minLength={3}
              required
            />
          </div>

          <div className="task-edit-grid">
            <div className="task-edit-field">
              <label>Prioridad</label>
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
              <label>Responsable</label>
              <select
                value={responsable}
                onChange={(e) => setResponsable(e.target.value)}
              >
                <option value="">Sin asignar</option>
                {miembros.map((miembro) => (
                  <option
                    key={miembro.id_usuario}
                    value={miembro.id_usuario}
                  >
                    {miembro.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div className="task-edit-field">
              <label>Sprint relacionado</label>
              <select
                value={sprint}
                onChange={(e) => {
                  setSprint(e.target.value);
                  setTarea("");
                }}
              >
                <option value="">Sin sprint</option>
                {sprints.map((item) => (
                  <option key={item.id_sprint} value={item.id_sprint}>
                    {item.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div className="task-edit-field">
              <label>Tarea relacionada</label>
              <select
                value={tarea}
                onChange={(e) => setTarea(e.target.value)}
              >
                <option value="">Sin tarea</option>
                {tareasDisponibles.map((item) => (
                  <option key={item.id_tarea} value={item.id_tarea}>
                    {item.titulo}
                  </option>
                ))}
              </select>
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
              {guardando ? "Registrando..." : "Registrar Incidencia"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
