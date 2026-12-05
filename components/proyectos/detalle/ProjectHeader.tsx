"use client";
import { useState } from "react";
import EditProjectModal from "@/components/proyectos/EditProjectModal";
import { Box, Building2, CalendarDays, BarChart3 } from "lucide-react";

type Props = {
  proyecto: {
    id_proyecto: number;
    nombre: string;
    descripcion: string | null;
    objetivos: string | null;
    cliente: string | null;
    estado: string;
    prioridad: string;
    fecha_inicio: Date | null;
    fecha_fin: Date | null;
    EtiquetasProyecto: {
      id_etiqueta: number;
      nombre: string;
    }[];
  };

  responsable: string;
  rolActual: string;
};

export default function ProjectHeader({
  proyecto,
  responsable,
  rolActual,
}: Props) {
  const [editarAbierto, setEditarAbierto] = useState(false);

  return (
    <>
      <div className="project-detail-top">
        <span>Proyectos</span>
        <span>›</span>
        <strong>{proyecto.nombre}</strong>
      </div>

      <section className="project-detail-header">
        <div className="project-detail-title">
          <div className="project-detail-icon">
            <Box size={27} />
          </div>

          <div>
            <div className="project-detail-title-line">
              <h1>{proyecto.nombre}</h1>

              <span className="project-detail-state">{proyecto.estado}</span>
            </div>

            <p>{proyecto.descripcion ?? "Sin descripción"}</p>
          </div>
        </div>

        {rolActual === "ADMINISTRADOR" && (
          <div className="project-detail-actions">
            <button type="button" onClick={() => setEditarAbierto(true)}>
              Editar Proyecto
            </button>
            <button className="finish">Finalizar Proyecto</button>
          </div>
        )}
      </section>

      <section className="project-information">
        <div className="project-information-item">
          <Building2 size={25} />

          <div>
            <strong>{proyecto.cliente ?? "Sin cliente"}</strong>
            <span>Cliente</span>
          </div>
        </div>

        <div className="project-information-item">
          <div className="project-person-mini">
            {responsable.charAt(0).toUpperCase()}
          </div>

          <div>
            <strong>{responsable}</strong>
            <span>Responsable</span>
          </div>
        </div>

        <div className="project-information-item">
          <CalendarDays size={25} />

          <div>
            <strong>
              {formatearFecha(proyecto.fecha_inicio)}
              {" - "}
              {formatearFecha(proyecto.fecha_fin)}
            </strong>

            <span>Periodo del proyecto</span>
          </div>
        </div>

        <div className="project-information-item">
          <BarChart3 size={25} />

          <div>
            <strong className="project-priority">{proyecto.prioridad}</strong>

            <span>Prioridad</span>
          </div>
        </div>

        <div className="project-information-item project-labels">
          <div>
            <strong>Etiquetas</strong>

            <div className="project-label-list">
              {proyecto.EtiquetasProyecto.length > 0 ? (
                proyecto.EtiquetasProyecto.map((etiqueta) => (
                  <span key={etiqueta.id_etiqueta}>{etiqueta.nombre}</span>
                ))
              ) : (
                <span>Sin etiquetas</span>
              )}
            </div>
          </div>
        </div>
      </section>
      <EditProjectModal
        abierto={editarAbierto}
        cerrar={() => setEditarAbierto(false)}
        proyecto={{
          id_proyecto: proyecto.id_proyecto,
          nombre: proyecto.nombre,
          descripcion: proyecto.descripcion,
          objetivos: proyecto.objetivos,
          cliente: proyecto.cliente,

          fecha_inicio: proyecto.fecha_inicio
            ? proyecto.fecha_inicio.toISOString()
            : null,

          fecha_fin: proyecto.fecha_fin
            ? proyecto.fecha_fin.toISOString()
            : null,

          prioridad: proyecto.prioridad,
          estado: proyecto.estado,
        }}
      />
    </>
  );
}

function formatearFecha(fecha: Date | null) {
  if (!fecha) return "Sin fecha";

  return new Intl.DateTimeFormat("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(fecha);
}
