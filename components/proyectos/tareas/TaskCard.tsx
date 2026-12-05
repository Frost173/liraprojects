"use client";

import { useState } from "react";
import TaskDetailModal from "./TaskDetailModal";
import EditTaskModal from "./EditTaskModal";
import ChangeResponsibleModal from "./ChangeResponsibleModal";
import DeleteTaskModal from "./DeleteTaskModal";
import AcceptTaskModal from "./AcceptTaskModal";
import SubmitTaskReviewModal from "./SubmitTaskReviewModal";
import ReviewTaskModal from "./ReviewTaskModal";
import RequestedChangesModal from "./RequestedChangesModal";
import { useRouter } from "next/navigation";

import {
  AlertTriangle,
  CalendarDays,
  Flag,
  MoreVertical,
  UserRound,
  Eye,
  Pencil,
  Users,
  Trash2,
} from "lucide-react";

type Tarea = {
  id_tarea: number;
  titulo: string;
  descripcion: string | null;
  prioridad: string;
  estado: string;
  porcentaje_avance: number;
  fecha_inicio: string | null;
  fecha_limite: string | null;

  ultimoComentario: {
    comentario: string;
    fecha: string;

    usuario: {
      id_usuario: number;
      nombre: string;
      foto: string | null;
    };
  } | null;

  responsable: {
    id_usuario: number;
    nombre: string;
    foto: string | null;
  } | null;

  sprint: {
    id_sprint: number;
    nombre: string;
  } | null;

  entrega: {
    comentario: string;
    fecha: string;
  } | null;

  evidencias: {
    id_archivo: string;
    nombre_archivo: string;
    ruta_archivo: string;
    tamano_bytes: string | null;
  }[];
};

type Sprint = {
  id_sprint: number;
  nombre: string;
};

type Miembro = {
  id_usuario: number;
  nombre: string;
  foto: string | null;
  cargo: string | null;
};

type Props = {
  idUsuarioActual: number;
  tarea: Tarea;
  puedeAdministrar: boolean;
  puedeVerRevision: boolean;
  nombreProyecto: string;
  sprints: Sprint[];
  miembros: Miembro[];
  rolActual: string;
};

export default function TaskCard({
  tarea,
  puedeAdministrar,
  puedeVerRevision,
  nombreProyecto,
  sprints,
  miembros,
  rolActual,
  idUsuarioActual,
}: Props) {
  const router = useRouter();

  // =========================================================
  // ESTADOS
  // =========================================================

  const [menuAbierto, setMenuAbierto] = useState(false);

  const [modalDetalle, setModalDetalle] = useState(false);
  const [modalEditar, setModalEditar] = useState(false);
  const [modalResponsable, setModalResponsable] = useState(false);
  const [modalEliminar, setModalEliminar] = useState(false);
  const [modalRevision, setModalRevision] = useState(false);
  const [modalRevisarEntrega, setModalRevisarEntrega] = useState(false);

  const esColaborador = rolActual === "COLABORADOR";

  const esResponsable = tarea.responsable?.id_usuario === idUsuarioActual;

  const puedeAceptar =
    esColaborador && esResponsable && tarea.estado === "Pendiente";

  const [modalAceptar, setModalAceptar] = useState(false);

  const puedeEnviarRevision =
    !puedeAdministrar && esResponsable && tarea.estado === "En Progreso";

  const [modalCambiosSolicitados, setModalCambiosSolicitados] = useState(false);

  return (
    <>
      <article className="task-card">
        {/* =====================================================
            ENCABEZADO
        ===================================================== */}

        <div className="task-card-header">
          <strong>{tarea.titulo}</strong>

          {tarea.sprint && (
            <span className="task-sprint">{tarea.sprint.nombre}</span>
          )}
        </div>

        {/* =====================================================
            INFORMACIÓN
        ===================================================== */}

        <div className="task-card-info">
          <div>
            <CalendarDays size={16} />

            <span>{formatearFecha(tarea.fecha_limite)}</span>
          </div>

          <div>
            <Flag size={16} />

            <span>{tarea.prioridad}</span>
          </div>
        </div>

        {/* =====================================================
            RESPONSABLE + ACCIONES
        ===================================================== */}

        <div className="task-card-footer">
          <div className="task-card-user">
            {tarea.responsable ? (
              <>
                <div className="task-user-avatar">
                  {tarea.responsable.foto ? (
                    <img
                      src={tarea.responsable.foto}
                      alt={tarea.responsable.nombre}
                    />
                  ) : (
                    tarea.responsable.nombre.charAt(0).toUpperCase()
                  )}
                </div>

                <span>{tarea.responsable.nombre}</span>
              </>
            ) : (
              <>
                <div className="task-user-avatar empty">
                  <UserRound size={15} />
                </div>

                <span>Sin asignar</span>
              </>
            )}
            {puedeAceptar && (
              <button
                type="button"
                className="task-accept-button"
                onClick={() => setModalAceptar(true)}
              >
                Aceptar tarea
              </button>
            )}

            {rolActual === "COLABORADOR" &&
              tarea.estado === "En Progreso" &&
              tarea.ultimoComentario && (
                <button
                  type="button"
                  className="task-changes-requested-button"
                  onClick={() => setModalCambiosSolicitados(true)}
                >
                  <AlertTriangle size={14} />
                  Cambios solicitados
                </button>
              )}

            {puedeEnviarRevision && (
              <button
                type="button"
                className="task-send-review-button"
                onClick={() => setModalRevision(true)}
              >
                Enviar a revisión
              </button>
            )}
          </div>

          {/* ===================================================
              MENÚ DE LOS TRES PUNTOS
          =================================================== */}

          <div className="task-actions-wrapper">
            <button
              type="button"
              className="task-options-button"
              title="Opciones de la tarea"
              onClick={() => setMenuAbierto((actual) => !actual)}
            >
              <MoreVertical size={19} />
            </button>

            {menuAbierto && (
              <div className="task-actions-menu">
                {/* TODOS PUEDEN VER EL DETALLE */}

                <button
                  type="button"
                  onClick={() => {
                    setMenuAbierto(false);
                    setModalDetalle(true);
                  }}
                >
                  <Eye size={17} />

                  <span>Ver detalle</span>
                </button>

                {tarea.estado === "En Revisión" && puedeVerRevision && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuAbierto(false);
                      setModalRevisarEntrega(true);
                    }}
                  >
                    <Eye size={17} />
                    <span>Revisar entrega</span>
                  </button>
                )}

                {/* SOLO JEFE DE PROYECTO */}

                {puedeAdministrar && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuAbierto(false);
                        setModalEditar(true);
                      }}
                    >
                      <Pencil size={17} />

                      <span>Editar tarea</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setMenuAbierto(false);
                        setModalResponsable(true);
                      }}
                    >
                      <Users size={17} />

                      <span>Cambiar responsable</span>
                    </button>

                    <div className="task-actions-divider" />

                    <button
                      type="button"
                      className="delete"
                      onClick={() => {
                        setMenuAbierto(false);
                        setModalEliminar(true);
                      }}
                    >
                      <Trash2 size={17} />

                      <span>Eliminar tarea</span>
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </article>

      {modalRevision && (
        <SubmitTaskReviewModal
          tarea={tarea}
          cerrar={() => setModalRevision(false)}
          actualizado={() => {
            setModalRevision(false);
            router.refresh();
          }}
        />
      )}

      {/* =========================================================
          MODALES
          Por ahora dejamos los estados preparados.
          Los construiremos a continuación.
      ========================================================= */}

      {modalDetalle && (
        <TaskDetailModal
          tarea={tarea}
          nombreProyecto={nombreProyecto}
          cerrar={() => setModalDetalle(false)}
        />
      )}

      {modalEditar && (
        <EditTaskModal
          tarea={tarea}
          nombreProyecto={nombreProyecto}
          sprints={sprints}
          cerrar={() => setModalEditar(false)}
        />
      )}

      {modalResponsable && (
        <ChangeResponsibleModal
          tarea={tarea}
          miembros={miembros}
          cerrar={() => setModalResponsable(false)}
          actualizado={() => window.location.reload()}
        />
      )}

      {modalEliminar && (
        <DeleteTaskModal tarea={tarea} cerrar={() => setModalEliminar(false)} />
      )}

      {modalAceptar && (
        <AcceptTaskModal
          tarea={tarea}
          cerrar={() => setModalAceptar(false)}
          actualizado={() => window.location.reload()}
        />
      )}

      {modalCambiosSolicitados && tarea.ultimoComentario && (
        <RequestedChangesModal
          tareaTitulo={tarea.titulo}
          comentario={tarea.ultimoComentario}
          cerrar={() => setModalCambiosSolicitados(false)}
        />
      )}

      {modalRevisarEntrega && (
        <ReviewTaskModal
          tarea={tarea}
          cerrar={() => setModalRevisarEntrega(false)}
          puedeRevisar={puedeVerRevision}
        />
      )}
    </>
  );
}

// =========================================================
// FORMATEAR FECHA
// =========================================================

function formatearFecha(fecha: string | null) {
  if (!fecha) {
    return "Sin fecha";
  }

  const date = new Date(fecha);

  return new Intl.DateTimeFormat("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}
