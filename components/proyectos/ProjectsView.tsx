"use client";

import { useMemo, useState } from "react";
import { Search, Eye, Pencil, CalendarDays } from "lucide-react";
import { useRouter } from "next/navigation";
import CreateProjectModal from "@/components/dashboard/CreateProjectModal";

import EditProjectModal from "@/components/proyectos/EditProjectModal";

type Proyecto = {
  rolActual: string;
  id_proyecto: number;
  nombre: string;
  descripcion: string | null;
  objetivos: string | null;
  cliente: string | null;
  estado: string;
  prioridad: string;
  fecha_inicio: string | null;
  fecha_fin: string | null;
  totalTareas: number;
  tareasCompletadas: number;
  porcentaje: number;
  responsable: string;
  miembros: {
    id_usuario: number;
    nombre: string;
    foto: string | null;
  }[];
};

export default function ProjectsView({ proyectos }: { proyectos: Proyecto[] }) {
  const router = useRouter();

  const [buscar, setBuscar] = useState("");
  const [estado, setEstado] = useState("");
  const [cliente, setCliente] = useState("");
  const [prioridad, setPrioridad] = useState("");
  const [modalAbierto, setModalAbierto] = useState(false);

  const [proyectoEditar, setProyectoEditar] = useState<Proyecto | null>(null);

  const clientes = useMemo(() => {
    return Array.from(
      new Set(
        proyectos
          .map((proyecto) => proyecto.cliente)
          .filter((valor): valor is string => Boolean(valor)),
      ),
    ).sort();
  }, [proyectos]);

  const proyectosFiltrados = useMemo(() => {
    return proyectos.filter((proyecto) => {
      const coincideBusqueda =
        proyecto.nombre.toLowerCase().includes(buscar.toLowerCase()) ||
        (proyecto.cliente ?? "").toLowerCase().includes(buscar.toLowerCase());

      const coincideEstado = !estado || proyecto.estado === estado;

      const coincideCliente = !cliente || proyecto.cliente === cliente;

      const coincidePrioridad = !prioridad || proyecto.prioridad === prioridad;

      return (
        coincideBusqueda &&
        coincideEstado &&
        coincideCliente &&
        coincidePrioridad
      );
    });
  }, [proyectos, buscar, estado, cliente, prioridad]);

  const limpiarFiltros = () => {
    setBuscar("");
    setEstado("");
    setCliente("");
    setPrioridad("");
  };

  return (
    <>
      <header className="projects-topbar">
        <div>
          <h1>Proyectos</h1>
          <p>Gestiona y realiza seguimiento de todos tus proyectos.</p>
        </div>

        <button
          className="projects-new-button"
          onClick={() => setModalAbierto(true)}
        >
          <span>+</span>
          Nuevo Proyecto
        </button>
      </header>

      <main className="projects-page">
        <section className="projects-filters">
          <div className="projects-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Buscar proyecto..."
              value={buscar}
              onChange={(e) => setBuscar(e.target.value)}
            />
          </div>

          <select value={estado} onChange={(e) => setEstado(e.target.value)}>
            <option value="">Estado</option>
            <option value="En Curso">En Curso</option>
            <option value="En Planificación">En Planificación</option>
            <option value="Finalizado">Finalizado</option>
            <option value="En Pausa">En Pausa</option>
            <option value="Cancelado">Cancelado</option>
          </select>

          <select value={cliente} onChange={(e) => setCliente(e.target.value)}>
            <option value="">Cliente</option>

            {clientes.map((nombreCliente) => (
              <option key={nombreCliente} value={nombreCliente}>
                {nombreCliente}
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

          <button className="projects-clear-button" onClick={limpiarFiltros}>
            Limpiar
          </button>
        </section>

        <section className="projects-table-card">
          <div className="projects-table-scroll">
            <table className="projects-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Nombre del Proyecto</th>
                  <th>Cliente</th>
                  <th>Estado</th>
                  <th>Avance</th>
                  <th>Fecha Inicio</th>
                  <th>Fecha Fin</th>
                  <th>Responsable</th>
                  <th>Miembros</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {proyectosFiltrados.length === 0 ? (
                  <tr>
                    <td colSpan={10}>
                      <div className="projects-empty">
                        <strong>No se encontraron proyectos</strong>
                        <span>
                          Prueba modificando los filtros o crea un nuevo
                          proyecto.
                        </span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  proyectosFiltrados.map((proyecto, index) => (
                    <tr key={proyecto.id_proyecto}>
                      <td>{index + 1}</td>

                      <td>
                        <button
                          className="project-name-button"
                          onClick={() =>
                            router.push(`/proyectos/${proyecto.id_proyecto}`)
                          }
                        >
                          {proyecto.nombre}
                        </button>
                      </td>

                      <td>{proyecto.cliente ?? "Sin cliente"}</td>

                      <td>
                        <span
                          className={`projects-status projects-status-${normalizarClase(
                            proyecto.estado,
                          )}`}
                        >
                          {proyecto.estado}
                        </span>
                      </td>

                      <td>
                        <div className="projects-progress-info">
                          <strong>{proyecto.porcentaje}%</strong>

                          <div className="projects-progress-track">
                            <div
                              className="projects-progress-value"
                              style={{
                                width: `${proyecto.porcentaje}%`,
                              }}
                            />
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className="projects-date-cell">
                          <CalendarDays size={14} />
                          {formatearFecha(proyecto.fecha_inicio)}
                        </div>
                      </td>

                      <td>
                        <div className="projects-date-cell">
                          <CalendarDays size={14} />
                          {formatearFecha(proyecto.fecha_fin)}
                        </div>
                      </td>

                      <td>{proyecto.responsable}</td>

                      <td>
                        <div className="projects-members">
                          {proyecto.miembros.slice(0, 2).map((miembro) =>
                            miembro.foto ? (
                              <img
                                key={miembro.id_usuario}
                                src={miembro.foto}
                                alt={miembro.nombre}
                                title={miembro.nombre}
                              />
                            ) : (
                              <div
                                key={miembro.id_usuario}
                                className="projects-member-avatar"
                                title={miembro.nombre}
                              >
                                {obtenerIniciales(miembro.nombre)}
                              </div>
                            ),
                          )}

                          {proyecto.miembros.length > 2 && (
                            <div className="projects-member-more">
                              +{proyecto.miembros.length - 2}
                            </div>
                          )}
                        </div>
                      </td>

                      <td>
                        <div className="projects-actions">
                          <button
                            type="button"
                            onClick={() =>
                              router.push(`/proyectos/${proyecto.id_proyecto}`)
                            }
                            title="Ver proyecto"
                          >
                            <Eye size={16} />
                          </button>

                          {proyecto.rolActual === "ADMINISTRADOR" && (
                            <button
                              type="button"
                              onClick={() => setProyectoEditar(proyecto)}
                              title="Editar proyecto"
                            >
                              <Pencil size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <div className="projects-footer">
          <span>
            Mostrando {proyectosFiltrados.length} de {proyectos.length}{" "}
            proyectos
          </span>
        </div>
      </main>

      <CreateProjectModal
        abierto={modalAbierto}
        cerrar={() => setModalAbierto(false)}
      />

      <EditProjectModal
        abierto={proyectoEditar !== null}
        proyecto={proyectoEditar}
        cerrar={() => setProyectoEditar(null)}
      />
    </>
  );
}

function formatearFecha(fecha: string | null) {
  if (!fecha) {
    return "Sin fecha";
  }

  return new Intl.DateTimeFormat("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(fecha));
}

function obtenerIniciales(nombre: string) {
  return nombre
    .split(" ")
    .slice(0, 2)
    .map((palabra) => palabra.charAt(0))
    .join("")
    .toUpperCase();
}

function normalizarClase(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, "-");
}
