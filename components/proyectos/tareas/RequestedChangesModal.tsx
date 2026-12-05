"use client";

import { AlertTriangle, CalendarDays, UserRound, X } from "lucide-react";

type Comentario = {
  comentario: string;
  fecha: string;

  usuario: {
    id_usuario: number;
    nombre: string;
    foto: string | null;
  };
};

type Props = {
  tareaTitulo: string;
  comentario: Comentario;
  cerrar: () => void;
};

export default function RequestedChangesModal({
  tareaTitulo,
  comentario,
  cerrar,
}: Props) {
  return (
    <div className="task-modal-overlay" onMouseDown={cerrar}>
      <div
        className="requested-changes-modal"
        onMouseDown={(e) => e.stopPropagation()}
      >
        {/* HEADER */}

        <div className="requested-changes-header">
          <div className="requested-changes-title">
            <div className="requested-changes-icon">
              <AlertTriangle size={20} />
            </div>

            <div>
              <h2>Cambios solicitados</h2>

              <p>
                El responsable del proyecto solicitó correcciones antes de
                aprobar la tarea.
              </p>
            </div>
          </div>

          <button
            type="button"
            className="requested-changes-close"
            onClick={cerrar}
          >
            <X size={21} />
          </button>
        </div>

        {/* BODY */}

        <div className="requested-changes-body">
          <div className="requested-changes-task">
            <span>Tarea</span>
            <strong>{tareaTitulo}</strong>
          </div>

          <div className="requested-changes-author">
            <div className="requested-changes-avatar">
              {comentario.usuario.foto ? (
                <img
                  src={comentario.usuario.foto}
                  alt={comentario.usuario.nombre}
                />
              ) : (
                <UserRound size={18} />
              )}
            </div>

            <div>
              <strong>{comentario.usuario.nombre}</strong>
              <span>Solicitó los siguientes cambios</span>
            </div>
          </div>

          <div className="requested-changes-comment">
            {comentario.comentario}
          </div>

          <div className="requested-changes-date">
            <CalendarDays size={15} />

            <span>{formatearFecha(comentario.fecha)}</span>
          </div>
        </div>

        {/* FOOTER */}

        <div className="requested-changes-footer">
          <button type="button" onClick={cerrar}>
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}

function formatearFecha(fecha: string) {
  return new Intl.DateTimeFormat("es-PE", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(fecha));
}
