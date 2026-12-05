"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";

type Props = {
  abierto: boolean;
  cerrar: () => void;
};

export default function CreateProjectModal({ abierto, cerrar }: Props) {
  const router = useRouter();

  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  if (!abierto) {
    return null;
  }

  const crearProyecto = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");

    const form = e.currentTarget;
    const formData = new FormData(form);

    const datos = {
      nombre: formData.get("nombre"),
      descripcion: formData.get("descripcion"),
      objetivo: formData.get("objetivo"),
      cliente: formData.get("cliente"),
      fecha_inicio: formData.get("fecha_inicio"),
      fecha_fin: formData.get("fecha_fin"),
      prioridad: formData.get("prioridad"),
      etiqueta: formData.get("etiqueta"),
    };

    try {
      setCargando(true);

      const response = await fetch("/api/proyectos", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(datos),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "No se pudo crear el proyecto.");
        return;
      }

      cerrar();

      router.refresh();
    } catch (error) {
      console.error(error);

      setError("No se pudo conectar con el servidor.");
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="project-modal-overlay">
      <div className="project-modal">
        <div className="project-modal-header">
          <div>
            <h2>Crear nuevo proyecto</h2>
            <p>Completa la información principal del proyecto.</p>
          </div>

          <button type="button" onClick={cerrar}>
            <X size={21} />
          </button>
        </div>

        <form onSubmit={crearProyecto}>
          <div className="project-modal-body">
            <div className="project-field project-field-full">
              <label>Nombre del proyecto *</label>

              <input
                name="nombre"
                type="text"
                placeholder="Ej. Sistema de Administración Escolar"
                required
              />
            </div>

            <div className="project-field project-field-full">
              <label>Descripción *</label>

              <textarea
                name="descripcion"
                placeholder="Describe brevemente el proyecto"
                required
              />
            </div>

            <div className="project-field project-field-full">
              <label>Objetivo</label>

              <textarea
                name="objetivo"
                placeholder="Objetivo principal del proyecto"
              />
            </div>

            <div className="project-fields-row">
              <div className="project-field">
                <label>Cliente</label>

                <input
                  name="cliente"
                  type="text"
                  placeholder="Nombre del cliente"
                />
              </div>

              <div className="project-field">
                <label>Etiqueta</label>

                <input
                  type="text"
                  name="etiquetas"
                  placeholder="Ej. Desarrollo Web, Educación, Laravel"
                />
              </div>
            </div>

            <div className="project-fields-row">
              <div className="project-field">
                <label>Fecha de inicio *</label>

                <input name="fecha_inicio" type="date" required />
              </div>

              <div className="project-field">
                <label>Fecha de fin *</label>

                <input name="fecha_fin" type="date" required />
              </div>
            </div>

            <div className="project-field project-field-half">
              <label>Prioridad *</label>

              <select name="prioridad" defaultValue="Media" required>
                <option value="Alta">Alta</option>
                <option value="Media">Media</option>
                <option value="Baja">Baja</option>
              </select>
            </div>

            {error && <p className="project-modal-error">{error}</p>}
          </div>

          <div className="project-modal-footer">
            <button
              type="button"
              className="project-cancel-button"
              onClick={cerrar}
              disabled={cargando}
            >
              Cancelar
            </button>

            <button
              type="submit"
              className="project-create-button"
              disabled={cargando}
            >
              {cargando ? "Creando..." : "Crear proyecto"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
