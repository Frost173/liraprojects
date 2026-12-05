"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";

type Sprint = {
  id_sprint: number;
  nombre: string;
};

type Miembro = {
  id_usuario: number;
  nombre: string;
  cargo: string | null;
  rol: string;
};

type Props = {
  abierto: boolean;
  cerrar: () => void;
  idProyecto: number;
  nombreProyecto: string;
  sprints: Sprint[];
  miembros: Miembro[];
};

export default function CreateTaskModal({
  abierto,
  cerrar,
  idProyecto,
  nombreProyecto,
  sprints,
  miembros,
}: Props) {
  const router = useRouter();

  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  if (!abierto) return null;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setGuardando(true);

    const form = e.currentTarget;
    const formData = new FormData(form);

    const datos = {
      titulo: formData.get("titulo"),
      descripcion: formData.get("descripcion"),
      id_sprint: Number(formData.get("id_sprint")),
      estado: formData.get("estado"),
      prioridad: formData.get("prioridad"),
      id_responsable: Number(formData.get("id_responsable")),
      fecha_limite: formData.get("fecha_limite"),
    };

    try {
      const response = await fetch(`/api/proyectos/${idProyecto}/tareas`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(datos),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "No se pudo crear la tarea.");
        return;
      }

      form.reset();
      cerrar();
      router.refresh();
    } catch (error) {
      console.error("Error al crear tarea:", error);

      setError("Ocurrió un error al comunicarse con el servidor.");
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div className="task-modal-overlay" onMouseDown={cerrar}>
      <div className="task-modal" onMouseDown={(e) => e.stopPropagation()}>
        <div className="task-modal-header">
          <h2>Nueva Tarea</h2>

          <button type="button" onClick={cerrar} className="task-modal-close">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="task-modal-body">
            {/* NOMBRE */}

            <div className="task-form-group">
              <label>
                Nombre de la tarea
                <span>*</span>
              </label>

              <input
                name="titulo"
                type="text"
                placeholder="Ej. Implementar validación de usuarios"
                maxLength={200}
                required
              />
            </div>

            {/* DESCRIPCIÓN */}

            <div className="task-form-group">
              <label>
                Descripción
                <span>*</span>
              </label>

              <textarea
                name="descripcion"
                placeholder="Describe la tarea..."
                rows={4}
                required
              />
            </div>

            {/* PROYECTO + SPRINT */}

            <div className="task-form-row">
              <div className="task-form-group">
                <label>Proyecto</label>

                <input
                  value={nombreProyecto}
                  disabled
                  className="task-input-disabled"
                />
              </div>

              <div className="task-form-group">
                <label>
                  Sprint
                  <span>*</span>
                </label>

                <select name="id_sprint" defaultValue="" required>
                  <option value="" disabled>
                    Seleccionar sprint
                  </option>

                  {sprints.map((sprint) => (
                    <option key={sprint.id_sprint} value={sprint.id_sprint}>
                      {sprint.nombre}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* ESTADO + PRIORIDAD */}

            <div className="task-form-row">
              <div className="task-form-group">
                <label>
                  Estado
                  <span>*</span>
                </label>

                <select name="estado" defaultValue="Pendiente" required>
                  <option value="Pendiente">Pendiente</option>

                  <option value="En Progreso">En Progreso</option>

                  <option value="En Revisión">En Revisión</option>
                </select>
              </div>

              <div className="task-form-group">
                <label>
                  Prioridad
                  <span>*</span>
                </label>

                <select name="prioridad" defaultValue="Media" required>
                  <option value="Alta">Alta</option>
                  <option value="Media">Media</option>
                  <option value="Baja">Baja</option>
                </select>
              </div>
            </div>

            {/* RESPONSABLE + FECHA */}

            <div className="task-form-row">
              <div className="task-form-group">
                <label>
                  Asignado a<span>*</span>
                </label>

                <select name="id_responsable" defaultValue="" required>
                  <option value="" disabled>
                    Seleccionar miembro
                  </option>

                  {miembros.map((miembro) => (
                    <option key={miembro.id_usuario} value={miembro.id_usuario}>
                      {miembro.nombre}
                      {miembro.cargo ? ` - ${miembro.cargo}` : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div className="task-form-group">
                <label>
                  Fecha de fin
                  <span>*</span>
                </label>

                <input name="fecha_limite" type="date" required />
              </div>
            </div>

            {error && <div className="task-form-error">{error}</div>}
          </div>

          <div className="task-modal-footer">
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
              {guardando ? "Creando..." : "Crear Tarea"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
