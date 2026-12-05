
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";

type Incidencia = {
  id_incidencia: number;
  titulo: string;
  descripcion: string;
  posible_causa: string | null;
  solucion_propuesta: string | null;
  prioridad: string;
  estado: string;
  id_responsable: number | null;
};

type Props = {
  idProyecto: number;
  incidencia: Incidencia;
  miembros: { id_usuario: number; nombre: string }[];
  cerrar: () => void;
};

const transiciones: Record<string, string[]> = {
  Abierta: ["Abierta", "En Proceso"],
  "En Proceso": ["En Proceso", "Resuelta", "Abierta"],
  Resuelta: ["Resuelta", "Cerrada", "En Proceso"],
  Cerrada: ["Cerrada", "En Proceso"],
};

export default function EditIncidenciaModal({
  idProyecto,
  incidencia,
  miembros,
  cerrar,
}: Props) {
  const router = useRouter();

  const [titulo, setTitulo] = useState(incidencia.titulo);
  const [descripcion, setDescripcion] = useState(incidencia.descripcion);
  const [prioridad, setPrioridad] = useState(incidencia.prioridad);
  const [estado, setEstado] = useState(incidencia.estado);
  const [responsable, setResponsable] = useState(
    incidencia.id_responsable?.toString() ?? "",
  );
  const [causa, setCausa] = useState(incidencia.posible_causa ?? "");
  const [solucion, setSolucion] = useState(
    incidencia.solucion_propuesta ?? "",
  );
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  async function guardar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (estado === "Resuelta" && !solucion.trim()) {
      setError("Debes registrar una solución para resolver la incidencia.");
      return;
    }

    try {
      setGuardando(true);

      const response = await fetch(
        `/api/proyectos/${idProyecto}/incidencias/${incidencia.id_incidencia}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            titulo: titulo.trim(),
            descripcion: descripcion.trim(),
            prioridad,
            estado,
            id_responsable: responsable ? Number(responsable) : null,
            posible_causa: causa.trim() || null,
            solucion_propuesta: solucion.trim() || null,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "No se pudo actualizar la incidencia.");
        return;
      }

      cerrar();
      router.refresh();
    } catch (error) {
      console.error("Error al editar incidencia:", error);
      setError("Ocurrió un error al guardar los cambios.");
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
          <h2>Editar Incidencia</h2>
          <button type="button" onClick={cerrar}>
            <X size={21} />
          </button>
        </div>

        <form onSubmit={guardar} className="incidencia-modal-form">
          <div className="task-edit-field">
            <label>Título *</label>
            <input
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              minLength={3}
              maxLength={200}
              required
            />
          </div>

          <div className="task-edit-field">
            <label>Descripción *</label>
            <textarea
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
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
              <label>Estado</label>
              <select
                value={estado}
                onChange={(e) => setEstado(e.target.value)}
              >
                {(transiciones[incidencia.estado] ?? [
                  incidencia.estado,
                ]).map((opcion) => (
                  <option key={opcion} value={opcion}>
                    {opcion}
                  </option>
                ))}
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
          </div>

          <div className="task-edit-field">
            <label>Posible causa</label>
            <textarea
              value={causa}
              onChange={(e) => setCausa(e.target.value)}
              placeholder="¿Qué originó el problema?"
            />
          </div>

          <div className="task-edit-field">
            <label>Solución aplicada o propuesta</label>
            <textarea
              value={solucion}
              onChange={(e) => setSolucion(e.target.value)}
              placeholder="Describe cómo se solucionó o se solucionará..."
            />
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
