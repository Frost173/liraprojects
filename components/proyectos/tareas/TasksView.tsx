"use client";

import { Search, Plus } from "lucide-react";
import { useMemo, useState } from "react";

import TaskCard from "./TaskCard";
import CreateTaskModal from "./CreateTaskModal";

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
  estado: string;
};

type Miembro = {
  id_usuario: number;
  nombre: string;
  foto: string | null;
  cargo: string | null;
  rol: string;
};

type Props = {
  idUsuarioActual: number;
  idProyecto: number;
  nombreProyecto: string;
  tareas: Tarea[];
  sprints: Sprint[];
  miembros: Miembro[];
  rolActual: string;
};

const columnas = [
  {
    estado: "Pendiente",
    titulo: "Pendiente",
  },
  {
    estado: "En Progreso",
    titulo: "En Progreso",
  },
  {
    estado: "En Revisión",
    titulo: "En Revisión",
  },
  {
    estado: "Completada",
    titulo: "Completada",
  },
];

export default function TasksView({
  idProyecto,
  nombreProyecto,
  tareas,
  sprints,
  miembros,
  rolActual,
  idUsuarioActual,
}: Props) {
  const [busqueda, setBusqueda] = useState("");
  const [prioridad, setPrioridad] = useState("");
  const [estado, setEstado] = useState("");
  const [modalAbierto, setModalAbierto] = useState(false);
  const [estadoInicial, setEstadoInicial] = useState("Pendiente");

  const [sprintFiltro, setSprintFiltro] = useState("");
  const [responsableFiltro, setResponsableFiltro] = useState("");

  // Solo el Jefe de Proyecto administra tareas.
  const puedeAdministrar = rolActual === "JEFE_PROYECTO";

  // El Jefe y el Administrador pueden visualizar una entrega en revisión.
  const puedeVerRevision =
    rolActual === "JEFE_PROYECTO" || rolActual === "ADMINISTRADOR";

  const tareasFiltradas = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();

    return tareas.filter((tarea) => {
      const coincideBusqueda =
        texto === "" ||
        tarea.titulo.toLowerCase().includes(texto) ||
        tarea.responsable?.nombre.toLowerCase().includes(texto);

      const coincidePrioridad =
        prioridad === "" || tarea.prioridad === prioridad;

      const coincideEstado = estado === "" || tarea.estado === estado;

      const coincideSprint =
        sprintFiltro === "" || tarea.sprint?.id_sprint === Number(sprintFiltro);

      const coincideResponsable =
        responsableFiltro === "" ||
        tarea.responsable?.id_usuario === Number(responsableFiltro);

      return (
        coincideBusqueda &&
        coincidePrioridad &&
        coincideEstado &&
        coincideSprint &&
        coincideResponsable
      );
    });
  }, [tareas, busqueda, prioridad, estado, sprintFiltro, responsableFiltro]);

  return (
    <section className="tasks-page">
      {/* FILTROS */}

      <div className="tasks-toolbar">
        <div className="tasks-search">
          <Search size={19} />

          <input
            type="text"
            placeholder="Buscar tarea..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>

        <select
          value={sprintFiltro}
          onChange={(e) => setSprintFiltro(e.target.value)}
        >
          <option value="">Sprint</option>

          {sprints.map((sprint) => (
            <option key={sprint.id_sprint} value={sprint.id_sprint}>
              {sprint.nombre}
            </option>
          ))}
        </select>

        <select
          value={responsableFiltro}
          onChange={(e) => setResponsableFiltro(e.target.value)}
        >
          <option value="">Asignado a</option>

          {miembros.map((miembro) => (
            <option key={miembro.id_usuario} value={miembro.id_usuario}>
              {miembro.nombre}
            </option>
          ))}
        </select>

        <select
          value={prioridad}
          onChange={(e) => setPrioridad(e.target.value)}
        >
          <option value="">Prioridad</option>
          <option value="Alta">Alta</option>
          <option value="Media">Media</option>
          <option value="Baja">Baja</option>
        </select>

        <select value={estado} onChange={(e) => setEstado(e.target.value)}>
          <option value="">Estado</option>
          <option value="Pendiente">Pendiente</option>
          <option value="En Progreso">En Progreso</option>
          <option value="En Revisión">En Revisión</option>
          <option value="Completada">Completada</option>
        </select>
      </div>

      {/* KANBAN */}

      <div className="tasks-board">
        {columnas.map((columna) => {
          const tareasColumna = tareasFiltradas.filter(
            (tarea) => tarea.estado === columna.estado,
          );

          return (
            <div
              className={`tasks-column ${obtenerClaseColumna(columna.estado)}`}
              key={columna.estado}
            >
              <div className="tasks-column-header">
                <div>
                  <span className="tasks-column-dot" />

                  <strong>{columna.titulo}</strong>

                  <span className="tasks-column-count">
                    {tareasColumna.length}
                  </span>
                </div>

                {puedeAdministrar && columna.estado === "Pendiente" && (
                  <button
                    type="button"
                    className="tasks-add-button"
                    title="Crear nueva tarea"
                    onClick={() => setModalAbierto(true)}
                  >
                    <Plus size={21} />
                  </button>
                )}
              </div>

              <div className="tasks-column-content">
                {tareasColumna.length === 0 ? (
                  <div className="tasks-empty">
                    <span>No hay tareas</span>
                  </div>
                ) : (
                  tareasColumna.map((tarea) => (
                    <TaskCard
                      key={tarea.id_tarea}
                      tarea={tarea}
                      puedeAdministrar={puedeAdministrar}
                      puedeVerRevision={puedeVerRevision}
                      rolActual={rolActual}
                      idUsuarioActual={idUsuarioActual}
                      nombreProyecto={nombreProyecto}
                      sprints={sprints}
                      miembros={miembros}
                    />
                  ))
                )}
              </div>
            </div>
          );
        })}

        <CreateTaskModal
          abierto={modalAbierto}
          cerrar={() => setModalAbierto(false)}
          idProyecto={idProyecto}
          nombreProyecto={nombreProyecto}
          sprints={sprints}
          miembros={miembros}
        />
      </div>
    </section>
  );
}

function obtenerClaseColumna(estado: string) {
  if (estado === "Pendiente") {
    return "pending";
  }

  if (estado === "En Progreso") {
    return "progress";
  }

  if (estado === "En Revisión") {
    return "review";
  }

  return "completed";
}
