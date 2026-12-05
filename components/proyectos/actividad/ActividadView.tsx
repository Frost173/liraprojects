
"use client";

import { useMemo, useState } from "react";
import {
  Activity,
  Search,
  Clock3,
  UserRound,
  ListFilter,
  ClipboardList,
  CheckCircle2,
  AlertTriangle,
  FolderKanban,
  Users,
  FileText,
  CalendarDays,
} from "lucide-react";

type Actividad = {
  id: string;
  tipo: string;
  descripcion: string;
  entidad: string | null;
  fecha: string;
  usuario: string;
  foto: string | null;
};

type Props = {
  actividades: Actividad[];
  nombreProyecto: string;
};

type Filtro = "TODOS" | "TAREA" | "PROYECTO" | "INCIDENCIA" | "OTROS";

export default function ActividadView({
  actividades,
  nombreProyecto,
}: Props) {
  const [busqueda, setBusqueda] = useState("");
  const [filtro, setFiltro] = useState<Filtro>("TODOS");

  const actividadesFiltradas = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();

    return actividades.filter((actividad) => {
      const coincideTexto =
        actividad.descripcion.toLowerCase().includes(texto) ||
        actividad.usuario.toLowerCase().includes(texto) ||
        actividad.tipo.toLowerCase().includes(texto);

      const categoria = obtenerCategoria(actividad);

      const coincideFiltro =
        filtro === "TODOS" ||
        (filtro === "OTROS"
          ? !["TAREA", "PROYECTO", "INCIDENCIA"].includes(categoria)
          : categoria === filtro);

      return coincideTexto && coincideFiltro;
    });
  }, [actividades, busqueda, filtro]);

  const usuariosUnicos = new Set(
    actividades.map((actividad) => actividad.usuario),
  ).size;

  const hoy = new Date().toLocaleDateString("en-CA", {
    timeZone: "America/Lima",
  });

  const eventosHoy = actividades.filter(
    (actividad) =>
      new Date(actividad.fecha).toLocaleDateString("en-CA", {
        timeZone: "America/Lima",
      }) === hoy,
  ).length;

  return (
    <section style={{ padding: "24px 0" }}>
      {/* ENCABEZADO */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 16,
          flexWrap: "wrap",
          marginBottom: 24,
        }}
      >
        <div>
          <h2 style={{ fontSize: 24, fontWeight: 700 }}>
            Actividad del proyecto
          </h2>

          <p
            style={{
              marginTop: 6,
              fontSize: 14,
              color: "#64748b",
            }}
          >
            Historial de acciones registradas en{" "}
            <strong>{nombreProyecto}</strong>.
          </p>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "10px 14px",
            background: "#f1f5f9",
            borderRadius: 9,
            color: "#475569",
            fontSize: 13,
          }}
        >
          <Activity size={17} />
          Historial del equipo
        </div>
      </div>

      {/* RESUMEN */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(180px, 1fr))",
          gap: 16,
          marginBottom: 24,
        }}
      >
        <Estadistica
          icono={<Activity size={21} />}
          titulo="Eventos registrados"
          valor={String(actividades.length)}
        />

        <Estadistica
          icono={<Users size={21} />}
          titulo="Usuarios participantes"
          valor={String(usuariosUnicos)}
        />

        <Estadistica
          icono={<CalendarDays size={21} />}
          titulo="Eventos de hoy"
          valor={String(eventosHoy)}
        />
      </div>

      {/* HISTORIAL */}
      <div
        style={{
          background: "#ffffff",
          border: "1px solid #e2e8f0",
          borderRadius: 14,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            padding: 20,
            borderBottom: "1px solid #e2e8f0",
          }}
        >
          <h3
            style={{
              fontSize: 17,
              fontWeight: 700,
              marginBottom: 14,
            }}
          >
            Registro de actividad
          </h3>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 12,
            }}
          >
            <div
              style={{
                flex: "1 1 220px",
                display: "flex",
                alignItems: "center",
                gap: 8,
                border: "1px solid #cbd5e1",
                borderRadius: 9,
                padding: "9px 12px",
              }}
            >
              <Search size={17} color="#64748b" />

              <input
                type="text"
                placeholder="Buscar actividad o usuario..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                style={{
                  border: "none",
                  outline: "none",
                  background: "transparent",
                  width: "100%",
                  fontSize: 13,
                  color: "#0f172a",
                }}
              />
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                border: "1px solid #cbd5e1",
                borderRadius: 9,
                padding: "9px 12px",
              }}
            >
              <ListFilter size={16} color="#64748b" />

              <select
                value={filtro}
                onChange={(e) =>
                  setFiltro(e.target.value as Filtro)
                }
                style={{
                  border: "none",
                  outline: "none",
                  background: "transparent",
                  fontSize: 13,
                  color: "#334155",
                  cursor: "pointer",
                }}
              >
                <option value="TODOS">Todas las actividades</option>
                <option value="TAREA">Tareas</option>
                <option value="PROYECTO">Proyectos</option>
                <option value="INCIDENCIA">Incidencias</option>
                <option value="OTROS">Otras actividades</option>
              </select>
            </div>
          </div>
        </div>

        {actividadesFiltradas.length === 0 ? (
          <div
            style={{
              padding: "65px 20px",
              textAlign: "center",
              color: "#64748b",
            }}
          >
            <Activity
              size={44}
              style={{
                margin: "0 auto 14px",
                opacity: 0.5,
              }}
            />

            <h3
              style={{
                fontSize: 16,
                fontWeight: 600,
                color: "#334155",
                marginBottom: 8,
              }}
            >
              No hay actividades para mostrar
            </h3>

            <p style={{ fontSize: 13 }}>
              {busqueda || filtro !== "TODOS"
                ? "Prueba con otros criterios de búsqueda."
                : "Las acciones registradas en este proyecto aparecerán aquí."}
            </p>
          </div>
        ) : (
          <div style={{ padding: "10px 20px" }}>
            {actividadesFiltradas.map((actividad, index) => {
              const categoria = obtenerCategoria(actividad);

              return (
                <div
                  key={actividad.id}
                  style={{
                    display: "flex",
                    gap: 15,
                    padding: "20px 0",
                    borderBottom:
                      index < actividadesFiltradas.length - 1
                        ? "1px solid #f1f5f9"
                        : "none",
                  }}
                >
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 12,
                      background: "#fef2f2",
                      color: "#b91c1c",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <IconoActividad categoria={categoria} />
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p
                      style={{
                        fontSize: 14,
                        color: "#0f172a",
                        lineHeight: 1.6,
                        overflowWrap: "anywhere",
                      }}
                    >
                      {actividad.descripcion}
                    </p>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 14,
                        flexWrap: "wrap",
                        marginTop: 9,
                        color: "#64748b",
                        fontSize: 12,
                      }}
                    >
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 5,
                        }}
                      >
                        <UserRound size={14} />
                        {actividad.usuario}
                      </span>

                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 5,
                        }}
                      >
                        <Clock3 size={14} />
                        {formatearFecha(actividad.fecha)}
                      </span>

                      <span
                        style={{
                          padding: "3px 8px",
                          borderRadius: 6,
                          background: "#f1f5f9",
                          color: "#475569",
                          fontSize: 11,
                        }}
                      >
                        {nombreCategoria(categoria)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <p
        style={{
          marginTop: 14,
          color: "#64748b",
          fontSize: 12,
        }}
      >
        Se muestran los últimos 200 eventos registrados
        en el proyecto.
      </p>
    </section>
  );
}

function obtenerCategoria(actividad: Actividad) {
  const texto = `${actividad.entidad ?? ""} ${actividad.tipo}`.toUpperCase();

  if (texto.includes("INCIDENCIA")) return "INCIDENCIA";
  if (texto.includes("TAREA")) return "TAREA";
  if (texto.includes("PROYECTO")) return "PROYECTO";

  return "OTROS";
}

function nombreCategoria(categoria: string) {
  switch (categoria) {
    case "TAREA":
      return "Tarea";
    case "INCIDENCIA":
      return "Incidencia";
    case "PROYECTO":
      return "Proyecto";
    default:
      return "General";
  }
}

function IconoActividad({
  categoria,
}: {
  categoria: string;
}) {
  if (categoria === "TAREA") {
    return <ClipboardList size={21} />;
  }

  if (categoria === "INCIDENCIA") {
    return <AlertTriangle size={21} />;
  }

  if (categoria === "PROYECTO") {
    return <FolderKanban size={21} />;
  }

  return <FileText size={21} />;
}

function Estadistica({
  icono,
  titulo,
  valor,
}: {
  icono: React.ReactNode;
  titulo: string;
  valor: string;
}) {
  return (
    <div
      style={{
        background: "#ffffff",
        border: "1px solid #e2e8f0",
        borderRadius: 12,
        padding: 19,
        display: "flex",
        alignItems: "center",
        gap: 14,
      }}
    >
      <div
        style={{
          padding: 11,
          background: "#fef2f2",
          color: "#b91c1c",
          borderRadius: 10,
          display: "flex",
        }}
      >
        {icono}
      </div>

      <div>
        <p
          style={{
            color: "#64748b",
            fontSize: 12,
          }}
        >
          {titulo}
        </p>

        <strong
          style={{
            fontSize: 22,
            color: "#0f172a",
          }}
        >
          {valor}
        </strong>
      </div>
    </div>
  );
}

function formatearFecha(fecha: string) {
  return new Intl.DateTimeFormat("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Lima",
  }).format(new Date(fecha));
}
