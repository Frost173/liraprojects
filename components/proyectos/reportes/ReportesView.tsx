
"use client";

import {
  BarChart3,
  ClipboardList,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  CalendarDays,
  Layers3,
} from "lucide-react";

type Tarea = {
  estado: string;
  prioridad: string;
  avance: number;
  fechaLimite: string | null;
  responsable: number | null;
};

type Sprint = {
  id: number;
  nombre: string;
  estado: string;
};

type Incidencia = {
  estado: string;
  prioridad: string;
};

type Props = {
  proyecto: {
    nombre: string;
    estado: string;
    fechaInicio: string;
    fechaFin: string;
  };
  tareas: Tarea[];
  sprints: Sprint[];
  incidencias: Incidencia[];
};

export default function ReportesView({
  proyecto,
  tareas,
  sprints,
  incidencias,
}: Props) {
  const total = tareas.length;

  const aprobadas = tareas.filter(
    (t) => t.estado.toLowerCase() === "aprobada",
  ).length;

  const pendientes = tareas.filter(
    (t) => t.estado.toLowerCase() === "pendiente",
  ).length;

  const enProgreso = tareas.filter(
    (t) => t.estado.toLowerCase() === "en progreso",
  ).length;

  const enRevision = tareas.filter(
    (t) => t.estado.toLowerCase() === "en revisión",
  ).length;

  const avance =
    total > 0
      ? Math.round(
          tareas.reduce((suma, t) => suma + t.avance, 0) / total,
        )
      : 0;

  const incidenciasAbiertas = incidencias.filter(
    (i) =>
      !["resuelta", "cerrada"].includes(i.estado.toLowerCase()),
  ).length;

  const vencidas = tareas.filter(
    (t) =>
      t.fechaLimite &&
      new Date(t.fechaLimite) < new Date() &&
      t.estado.toLowerCase() !== "aprobada",
  ).length;

  const distribucion = [
    { nombre: "Aprobadas", cantidad: aprobadas, color: "#16a34a" },
    { nombre: "En progreso", cantidad: enProgreso, color: "#2563eb" },
    { nombre: "En revisión", cantidad: enRevision, color: "#eab308" },
    { nombre: "Pendientes", cantidad: pendientes, color: "#94a3b8" },
  ];

  const prioridades = ["Alta", "Media", "Baja"].map((nombre) => ({
    nombre,
    cantidad: tareas.filter(
      (t) => t.prioridad.toLowerCase() === nombre.toLowerCase(),
    ).length,
  }));

  return (
    <main
      style={{
        padding: 24,
        maxWidth: 1250,
        margin: "0 auto",
      }}
    >
      <div style={{ marginBottom: 26 }}>
        <h1
          style={{
            fontSize: 26,
            fontWeight: 700,
            marginBottom: 7,
          }}
        >
          Reportes del proyecto
        </h1>
        <p style={{ color: "#64748b", fontSize: 14 }}>
          Indicadores de rendimiento y seguimiento de{" "}
          <strong>{proyecto.nombre}</strong>.
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(210px, 1fr))",
          gap: 16,
          marginBottom: 24,
        }}
      >
        <Tarjeta
          titulo="Total de tareas"
          valor={total}
          icono={<ClipboardList size={22} />}
        />
        <Tarjeta
          titulo="Tareas aprobadas"
          valor={aprobadas}
          icono={<CheckCircle2 size={22} />}
        />
        <Tarjeta
          titulo="Avance promedio"
          valor={`${avance}%`}
          icono={<TrendingUp size={22} />}
        />
        <Tarjeta
          titulo="Incidencias abiertas"
          valor={incidenciasAbiertas}
          icono={<AlertTriangle size={22} />}
        />
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(300px, 1fr))",
          gap: 20,
          marginBottom: 24,
        }}
      >
        <Panel titulo="Distribución de tareas">
          {distribucion.map((item) => (
            <Barra
              key={item.nombre}
              nombre={item.nombre}
              cantidad={item.cantidad}
              total={total}
              color={item.color}
            />
          ))}
          {total === 0 && (
            <p style={{ color: "#64748b", fontSize: 13 }}>
              Todavía no hay tareas registradas.
            </p>
          )}
        </Panel>

        <Panel titulo="Tareas por prioridad">
          {prioridades.map((item) => (
            <Barra
              key={item.nombre}
              nombre={item.nombre}
              cantidad={item.cantidad}
              total={total}
              color={
                item.nombre === "Alta"
                  ? "#dc2626"
                  : item.nombre === "Media"
                    ? "#f59e0b"
                    : "#16a34a"
              }
            />
          ))}
        </Panel>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(300px, 1fr))",
          gap: 20,
        }}
      >
        <Panel titulo="Resumen de seguimiento">
          <Fila
            nombre="Tareas vencidas"
            valor={vencidas}
          />
          <Fila
            nombre="Tareas en revisión"
            valor={enRevision}
          />
          <Fila
            nombre="Sprints registrados"
            valor={sprints.length}
          />
          <Fila
            nombre="Total de incidencias"
            valor={incidencias.length}
          />
        </Panel>

        <Panel titulo="Información del proyecto">
          <Fila
            nombre="Estado"
            valor={proyecto.estado}
          />
          <Fila
            nombre="Fecha de inicio"
            valor={formatearFecha(proyecto.fechaInicio)}
          />
          <Fila
            nombre="Fecha de finalización"
            valor={formatearFecha(proyecto.fechaFin)}
          />
          <Fila
            nombre="Sprints"
            valor={sprints.length}
          />
        </Panel>
      </div>
    </main>
  );
}

function Tarjeta({
  titulo,
  valor,
  icono,
}: {
  titulo: string;
  valor: string | number;
  icono: React.ReactNode;
}) {
  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #e2e8f0",
        borderRadius: 13,
        padding: 20,
        display: "flex",
        alignItems: "center",
        gap: 15,
      }}
    >
      <div
        style={{
          padding: 12,
          background: "#fef2f2",
          color: "#b91c1c",
          borderRadius: 10,
        }}
      >
        {icono}
      </div>
      <div>
        <p style={{ fontSize: 13, color: "#64748b" }}>
          {titulo}
        </p>
        <strong style={{ fontSize: 26 }}>
          {valor}
        </strong>
      </div>
    </div>
  );
}

function Panel({
  titulo,
  children,
}: {
  titulo: string;
  children: React.ReactNode;
}) {
  return (
    <section
      style={{
        background: "#fff",
        border: "1px solid #e2e8f0",
        borderRadius: 13,
        padding: 22,
      }}
    >
      <h2
        style={{
          fontSize: 17,
          fontWeight: 700,
          marginBottom: 22,
        }}
      >
        {titulo}
      </h2>
      {children}
    </section>
  );
}

function Barra({
  nombre,
  cantidad,
  total,
  color,
}: {
  nombre: string;
  cantidad: number;
  total: number;
  color: string;
}) {
  const porcentaje = total > 0 ? (cantidad / total) * 100 : 0;

  return (
    <div style={{ marginBottom: 19 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 13,
          marginBottom: 8,
        }}
      >
        <span>{nombre}</span>
        <strong>{cantidad}</strong>
      </div>
      <div
        style={{
          background: "#f1f5f9",
          height: 10,
          borderRadius: 20,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${porcentaje}%`,
            height: "100%",
            background: color,
            borderRadius: 20,
          }}
        />
      </div>
    </div>
  );
}

function Fila({
  nombre,
  valor,
}: {
  nombre: string;
  valor: string | number;
}) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        gap: 12,
        padding: "12px 0",
        borderBottom: "1px solid #f1f5f9",
        fontSize: 13,
      }}
    >
      <span style={{ color: "#64748b" }}>{nombre}</span>
      <strong>{valor}</strong>
    </div>
  );
}

function formatearFecha(fecha: string) {
  return new Intl.DateTimeFormat("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(fecha));
}
