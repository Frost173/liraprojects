"use client";

import { Search, X } from "lucide-react";
import { useMemo, useState } from "react";

type Miembro = {
  id_usuario: number;
  nombre: string;
  foto: string | null;
  cargo: string | null;
};

type Props = {
  tarea: {
    id_tarea: number;
    titulo: string;
    responsable: {
      id_usuario: number;
      nombre: string;
      foto: string | null;
    } | null;
  };

  miembros: Miembro[];
  cerrar: () => void;
  actualizado: () => void;
};

export default function ChangeResponsibleModal({
  tarea,
  miembros,
  cerrar,
  actualizado,
}: Props) {
  const [busqueda, setBusqueda] = useState("");

  const [seleccionado, setSeleccionado] = useState<number | null>(
    tarea.responsable?.id_usuario ?? null,
  );

  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  const miembrosFiltrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();

    if (!texto) {
      return miembros;
    }

    return miembros.filter(
      (miembro) =>
        miembro.nombre.toLowerCase().includes(texto) ||
        miembro.cargo?.toLowerCase().includes(texto),
    );
  }, [busqueda, miembros]);

  const guardarResponsable = async () => {
    if (!seleccionado) {
      setError("Selecciona un miembro del proyecto.");
      return;
    }

    try {
      setGuardando(true);
      setError("");

      const response = await fetch(
        `/api/tareas/${tarea.id_tarea}/responsable`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            id_responsable: seleccionado,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "No se pudo cambiar el responsable.");
        return;
      }

      actualizado();
      cerrar();
    } catch (error) {
      console.error("Error al cambiar responsable:", error);

      setError("Ocurrió un error al cambiar el responsable.");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="task-modal-overlay" onMouseDown={cerrar}>
      <div
        className="task-modal responsible-modal"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="task-modal-header">
          <h2>Cambiar Responsable</h2>

          <button type="button" onClick={cerrar}>
            <X size={22} />
          </button>
        </div>

        <div className="responsible-modal-content">
          <label>Nombre del Proyecto</label>

          <div className="responsible-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Buscar miembro..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>

          <div className="responsible-list">
            {miembrosFiltrados.length === 0 ? (
              <div className="responsible-empty">
                No se encontraron miembros.
              </div>
            ) : (
              miembrosFiltrados.map((miembro) => (
                <label
                  className={`responsible-member ${
                    seleccionado === miembro.id_usuario ? "selected" : ""
                  }`}
                  key={miembro.id_usuario}
                >
                  <input
                    type="radio"
                    name="responsable"
                    checked={seleccionado === miembro.id_usuario}
                    onChange={() => setSeleccionado(miembro.id_usuario)}
                  />

                  <div className="responsible-avatar">
                    {miembro.foto ? (
                      <img src={miembro.foto} alt={miembro.nombre} />
                    ) : (
                      miembro.nombre.charAt(0).toUpperCase()
                    )}
                  </div>

                  <div>
                    <strong>{miembro.nombre}</strong>

                    <span>{miembro.cargo ?? "Miembro del proyecto"}</span>
                  </div>
                </label>
              ))
            )}
          </div>

          {error && <div className="task-modal-error">{error}</div>}

          <div className="responsible-modal-footer">
            <button
              type="button"
              className="task-modal-cancel"
              onClick={cerrar}
              disabled={guardando}
            >
              Cancelar
            </button>

            <button
              type="button"
              className="task-modal-submit"
              onClick={guardarResponsable}
              disabled={guardando || !seleccionado}
            >
              {guardando ? "Asignando..." : "Asignar Responsable"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
