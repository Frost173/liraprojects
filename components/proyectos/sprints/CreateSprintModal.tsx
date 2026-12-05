"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";

type Props = {
  abierto: boolean;
  cerrar: () => void;
  idProyecto: number;
};

export default function CreateSprintModal({
  abierto,
  cerrar,
  idProyecto,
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
      nombre: formData.get("nombre"),
      objetivo: formData.get("objetivo"),
      fecha_inicio: formData.get("fecha_inicio"),
      fecha_fin: formData.get("fecha_fin"),
    };

    try {
      const response = await fetch(`/api/proyectos/${idProyecto}/sprints`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(datos),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "No se pudo crear el sprint.");
        return;
      }

      form.reset();
      cerrar();

      router.refresh();
    } catch (error) {
      console.error("Error al crear sprint:", error);

      setError("Ocurrió un error al comunicarse con el servidor.");
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div className="sprint-modal-overlay" onMouseDown={cerrar}>
      <div className="sprint-modal" onMouseDown={(e) => e.stopPropagation()}>
        <div className="sprint-modal-header">
          <div>
            <h2>Nuevo Sprint</h2>
            <p>Define el periodo y objetivo del nuevo sprint.</p>
          </div>

          <button type="button" className="sprint-modal-close" onClick={cerrar}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="sprint-modal-body">
            <div className="sprint-form-group">
              <label htmlFor="nombre">
                Nombre del Sprint
                <span>*</span>
              </label>

              <input
                id="nombre"
                name="nombre"
                type="text"
                placeholder="Ej. Sprint 1"
                maxLength={100}
                required
              />
            </div>

            <div className="sprint-form-group">
              <label htmlFor="objetivo">
                Objetivo
                <span>*</span>
              </label>

              <textarea
                id="objetivo"
                name="objetivo"
                placeholder="Describe el objetivo principal del sprint..."
                rows={4}
                required
              />
            </div>

            <div className="sprint-form-row">
              <div className="sprint-form-group">
                <label htmlFor="fecha_inicio">
                  Fecha de inicio
                  <span>*</span>
                </label>

                <input
                  id="fecha_inicio"
                  name="fecha_inicio"
                  type="date"
                  required
                />
              </div>

              <div className="sprint-form-group">
                <label htmlFor="fecha_fin">
                  Fecha de fin
                  <span>*</span>
                </label>

                <input id="fecha_fin" name="fecha_fin" type="date" required />
              </div>
            </div>

            {error && <div className="sprint-form-error">{error}</div>}
          </div>

          <div className="sprint-modal-footer">
            <button
              type="button"
              className="sprint-modal-cancel"
              onClick={cerrar}
              disabled={guardando}
            >
              Cancelar
            </button>

            <button
              type="submit"
              className="sprint-modal-submit"
              disabled={guardando}
            >
              {guardando ? "Creando..." : "Crear Sprint"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
