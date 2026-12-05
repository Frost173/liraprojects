
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Sprint = {
  id_sprint: number;
  nombre: string;
  objetivo: string | null;
  fecha_inicio: string;
  fecha_fin: string;
};

type Props = {
  abierto: boolean;
  cerrar: () => void;
  idProyecto: number;
  sprint: Sprint;
};

function fechaParaInput(fecha: string) {
  return new Date(fecha).toISOString().slice(0, 10);
}

export default function EditSprintModal({
  abierto,
  cerrar,
  idProyecto,
  sprint,
}: Props) {
  const router = useRouter();

  const [nombre, setNombre] = useState(sprint.nombre);
  const [objetivo, setObjetivo] = useState(sprint.objetivo ?? "");
  const [fechaInicio, setFechaInicio] = useState(
    fechaParaInput(sprint.fecha_inicio),
  );
  const [fechaFin, setFechaFin] = useState(
    fechaParaInput(sprint.fecha_fin),
  );

  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  if (!abierto) return null;

  async function guardar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setError("");
    setGuardando(true);

    try {
      const respuesta = await fetch(
        `/api/proyectos/${idProyecto}/sprints/${sprint.id_sprint}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            nombre,
            objetivo,
            fecha_inicio: fechaInicio,
            fecha_fin: fechaFin,
          }),
        },
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        setError(datos.message ?? "No se pudo actualizar el sprint.");
        return;
      }

      cerrar();
      router.refresh();
    } catch {
      setError("No se pudo conectar con el servidor.");
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>Editar Sprint</h2>

        <form onSubmit={guardar}>
          <label htmlFor="editar-sprint-nombre">Nombre</label>
          <input
            id="editar-sprint-nombre"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            required
            minLength={3}
            maxLength={100}
          />

          <label htmlFor="editar-sprint-objetivo">Objetivo</label>
          <textarea
            id="editar-sprint-objetivo"
            value={objetivo}
            onChange={(e) => setObjetivo(e.target.value)}
            required
            minLength={5}
          />

          <label htmlFor="editar-sprint-inicio">Fecha de inicio</label>
          <input
            id="editar-sprint-inicio"
            type="date"
            value={fechaInicio}
            onChange={(e) => setFechaInicio(e.target.value)}
            required
          />

          <label htmlFor="editar-sprint-fin">Fecha de fin</label>
          <input
            id="editar-sprint-fin"
            type="date"
            value={fechaFin}
            onChange={(e) => setFechaFin(e.target.value)}
            required
          />

          {error && <p role="alert">{error}</p>}

          <div className="modal-actions">
            <button
              type="button"
              onClick={cerrar}
              disabled={guardando}
            >
              Cancelar
            </button>

            <button type="submit" disabled={guardando}>
              {guardando ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
