"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useRouter } from "next/navigation";

type ProyectoEditar = {
  id_proyecto: number;
  nombre: string;
  descripcion: string | null;
  objetivos: string | null;
  cliente: string | null;
  fecha_inicio: string | null;
  fecha_fin: string | null;
  prioridad: string;
  estado: string;
};

type Props = {
  abierto: boolean;
  cerrar: () => void;
  proyecto: ProyectoEditar | null;
};

export default function EditProjectModal({ abierto, cerrar, proyecto }: Props) {
  const router = useRouter();

  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [objetivos, setObjetivos] = useState("");
  const [cliente, setCliente] = useState("");
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [prioridad, setPrioridad] = useState("Media");
  const [estado, setEstado] = useState("En Curso");

  useEffect(() => {
    if (!proyecto) return;

    setNombre(proyecto.nombre);
    setDescripcion(proyecto.descripcion ?? "");
    setObjetivos(proyecto.objetivos ?? "");
    setCliente(proyecto.cliente ?? "");

    setFechaInicio(
      proyecto.fecha_inicio ? proyecto.fecha_inicio.substring(0, 10) : "",
    );

    setFechaFin(proyecto.fecha_fin ? proyecto.fecha_fin.substring(0, 10) : "");

    setPrioridad(proyecto.prioridad);
    setEstado(proyecto.estado);
    setError("");
  }, [proyecto]);

  if (!abierto || !proyecto) {
    return null;
  }

  const guardarCambios = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");

    if (fechaInicio && fechaFin && fechaFin < fechaInicio) {
      setError("La fecha de fin no puede ser anterior a la fecha de inicio.");
      return;
    }

    try {
      setGuardando(true);

      const response = await fetch(`/api/proyectos/${proyecto.id_proyecto}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nombre,
          descripcion,
          objetivos,
          cliente,
          fecha_inicio: fechaInicio,
          fecha_fin: fechaFin,
          prioridad,
          estado,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "No se pudo actualizar el proyecto.");
        return;
      }

      cerrar();
      router.refresh();
    } catch (error) {
      console.error("Error al editar proyecto:", error);

      setError("No se pudo conectar con el servidor.");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="project-modal-overlay">
      <div className="project-modal">
        <div className="project-modal-header">
          <div>
            <h2>Editar proyecto</h2>
            <p>Actualiza la información general del proyecto.</p>
          </div>

          <button
            type="button"
            className="project-modal-close"
            onClick={cerrar}
          >
            <X size={20} />
          </button>
        </div>

        <form className="project-modal-form" onSubmit={guardarCambios}>
          <div className="project-modal-field">
            <label>Nombre del proyecto</label>

            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
              minLength={3}
              maxLength={150}
            />
          </div>

          <div className="project-modal-field">
            <label>Descripción</label>

            <textarea
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              rows={3}
              required
            />
          </div>

          <div className="project-modal-field">
            <label>Objetivo</label>

            <textarea
              value={objetivos}
              onChange={(e) => setObjetivos(e.target.value)}
              rows={2}
            />
          </div>

          <div className="project-modal-row">
            <div className="project-modal-field">
              <label>Cliente</label>

              <input
                type="text"
                value={cliente}
                onChange={(e) => setCliente(e.target.value)}
              />
            </div>

            <div className="project-modal-field">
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
          </div>

          <div className="project-modal-row">
            <div className="project-modal-field">
              <label>Fecha de inicio</label>

              <input
                type="date"
                value={fechaInicio}
                onChange={(e) => setFechaInicio(e.target.value)}
                required
              />
            </div>

            <div className="project-modal-field">
              <label>Fecha de fin</label>

              <input
                type="date"
                value={fechaFin}
                onChange={(e) => setFechaFin(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="project-modal-field">
            <label>Estado</label>

            <select value={estado} onChange={(e) => setEstado(e.target.value)}>
              <option value="En Curso">En Curso</option>
              <option value="En Planificación">En Planificación</option>
              <option value="En Pausa">En Pausa</option>
              <option value="Finalizado">Finalizado</option>
              <option value="Cancelado">Cancelado</option>
            </select>
          </div>

          {error && <div className="project-modal-error">{error}</div>}

          <div className="project-modal-actions">
            <button
              type="button"
              className="project-modal-cancel"
              onClick={cerrar}
              disabled={guardando}
            >
              Cancelar
            </button>

            <button
              type="submit"
              className="project-modal-submit"
              disabled={guardando}
            >
              {guardando ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
