
"use client";

import { useState } from "react";
import { AlertCircle, Plus, Search, Pencil } from "lucide-react";
import CreateIncidenciaModal from "./CreateIncidenciaModal";
import EditIncidenciaModal from "./EditIncidenciaModal";

type Incidencia = {
    id_reportador: number;
  id_incidencia: number;
  titulo: string;
  descripcion: string;
  posible_causa: string | null;
  solucion_propuesta: string | null;
  prioridad: string;
  estado: string;
  fecha_reporte: string;
  fecha_resolucion: string | null;
  id_responsable: number | null;
  id_sprint: number | null;
  id_tarea: number | null;
  reportador: string;
  responsable: string | null;
};

type Props = {
  idProyecto: number;
  incidencias: Incidencia[];
  miembros: { id_usuario: number; nombre: string }[];
  sprints: { id_sprint: number; nombre: string }[];
  tareas: {
    id_tarea: number;
    titulo: string;
    id_sprint: number | null;
  }[];
  usuarioActual: number;
  rolActual: string;
};

export default function IncidenciasView({
  idProyecto,
  incidencias,
  miembros,
  sprints,
  tareas,
  usuarioActual,
  rolActual,
}: Props) {
  const [mostrarCrear, setMostrarCrear] = useState(false);
  const [incidenciaEditar, setIncidenciaEditar] =
  useState<Incidencia | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("Todos");
  const [filtroPrioridad, setFiltroPrioridad] = useState("Todas");

  const abiertas = incidencias.filter(
    (incidencia) => incidencia.estado === "Abierta",
  ).length;

  const resueltas = incidencias.filter(
    (incidencia) => incidencia.estado === "Resuelta",
  ).length;

  const incidenciasFiltradas = incidencias.filter((incidencia) => {
    const coincideBusqueda =
      incidencia.titulo.toLowerCase().includes(busqueda.toLowerCase()) ||
      incidencia.descripcion.toLowerCase().includes(busqueda.toLowerCase());

    const coincideEstado =
      filtroEstado === "Todos" || incidencia.estado === filtroEstado;

    const coincidePrioridad =
      filtroPrioridad === "Todas" ||
      incidencia.prioridad === filtroPrioridad;

    return coincideBusqueda && coincideEstado && coincidePrioridad;
  });

  function colorPrioridad(prioridad: string) {
    if (prioridad === "Alta") return "incidencia-prioridad-alta";
    if (prioridad === "Media") return "incidencia-prioridad-media";
    return "incidencia-prioridad-baja";
  }

  function colorEstado(estado: string) {
    if (estado === "Resuelta") return "incidencia-estado-resuelta";
    if (estado === "Abierta") return "incidencia-estado-abierta";
    return "incidencia-estado-proceso";
  }

  return (
    <section className="incidencias-page">
      <div className="incidencias-header">
        <div>
          <h2>Gestión de Incidencias</h2>
          <p>
            Registra y realiza el seguimiento de los problemas
            identificados durante el proyecto.
          </p>
        </div>

        <button
          type="button"
          className="incidencias-crear-btn"
          onClick={() => setMostrarCrear(true)}
        >
          <Plus size={17} />
          Nueva Incidencia
        </button>
      </div>

      <div className="incidencias-resumen">
        <div className="incidencias-resumen-card">
          <span>Total de incidencias</span>
          <strong>{incidencias.length}</strong>
        </div>

        <div className="incidencias-resumen-card">
          <span>Incidencias abiertas</span>
          <strong>{abiertas}</strong>
        </div>

        <div className="incidencias-resumen-card">
          <span>Incidencias resueltas</span>
          <strong>{resueltas}</strong>
        </div>
      </div>

      <div className="incidencias-filtros">
        <div className="incidencias-busqueda">
          <Search size={17} />
          <input
            type="text"
            placeholder="Buscar incidencias..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>

        <select
          value={filtroEstado}
          onChange={(e) => setFiltroEstado(e.target.value)}
        >
          <option value="Todos">Todos los estados</option>
          <option value="Abierta">Abierta</option>
          <option value="En Proceso">En Proceso</option>
          <option value="Resuelta">Resuelta</option>
          <option value="Cerrada">Cerrada</option>
        </select>

        <select
          value={filtroPrioridad}
          onChange={(e) => setFiltroPrioridad(e.target.value)}
        >
          <option value="Todas">Todas las prioridades</option>
          <option value="Alta">Alta</option>
          <option value="Media">Media</option>
          <option value="Baja">Baja</option>
        </select>
      </div>

      {incidenciasFiltradas.length === 0 ? (
        <div className="incidencias-vacio">
          <AlertCircle size={34} />
          <h3>
            {incidencias.length === 0
              ? "No hay incidencias registradas"
              : "No se encontraron incidencias"}
          </h3>
          <p>
            {incidencias.length === 0
              ? "Registra la primera incidencia de este proyecto."
              : "Prueba cambiando los filtros de búsqueda."}
          </p>
        </div>
      ) : (
        <div className="incidencias-lista">
          {incidenciasFiltradas.map((incidencia) => (
            <div
              key={incidencia.id_incidencia}
              className="incidencia-item"
            >
              <div className="incidencia-item-info">
                <span className="incidencia-codigo">
                  INC-{String(incidencia.id_incidencia).padStart(3, "0")}
                </span>

                <h3>{incidencia.titulo}</h3>

                <p>{incidencia.descripcion}</p>

                <div className="incidencia-meta">
                  <span>Reportado por: {incidencia.reportador}</span>
                  <span>
                    Responsable: {incidencia.responsable ?? "Sin asignar"}
                  </span>
                  <span>
                    {new Date(incidencia.fecha_reporte).toLocaleDateString(
                      "es-PE",
                    )}
                  </span>
                </div>
              </div>

              
<div className="incidencia-item-acciones">
  <div className="incidencia-item-etiquetas">
    <span className={colorPrioridad(incidencia.prioridad)}>
      {incidencia.prioridad}
    </span>

    <span className={colorEstado(incidencia.estado)}>
      {incidencia.estado}
    </span>
  </div>

  {(
  ["JEFE_PROYECTO", "ADMINISTRADOR"].includes(rolActual) ||
  incidencia.id_reportador === usuarioActual ||
  incidencia.id_responsable === usuarioActual
) && (
  <button
    type="button"
    className="incidencia-editar-btn"
    onClick={() => setIncidenciaEditar(incidencia)}
  >
    <Pencil size={14} />
    Editar
  </button>
)}
</div>

            </div>
          ))}
        </div>
      )}

      {mostrarCrear && (
        <CreateIncidenciaModal
          idProyecto={idProyecto}
          miembros={miembros}
          sprints={sprints}
          tareas={tareas}
          cerrar={() => setMostrarCrear(false)}
        />
      )}

      {incidenciaEditar && (
  <EditIncidenciaModal
    idProyecto={idProyecto}
    incidencia={incidenciaEditar}
    miembros={miembros}
    cerrar={() => setIncidenciaEditar(null)}
  />
)}
    </section>
  );
}
