
"use client";

import { useMemo, useState } from "react";
import {
  BarChart3,
  BriefcaseBusiness,
  ClipboardList,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Filter,
} from "lucide-react";

type Proyecto = {
  id_proyecto: number;
  nombre: string;
  estado: string;
};

type Tarea = {
  proyectoId: number;
  estado: string;
  prioridad: string;
  avance: number;
  fechaLimite: string | null;
};

type Incidencia = {
  proyectoId: number;
  estado: string;
  prioridad: string;
};

type Props = {
  proyectos: Proyecto[];
  tareas: Tarea[];
  incidencias: Incidencia[];
};

export default function ReportesView({
  proyectos,
  tareas,
  incidencias,
}: Props) {
  const [proyectoSeleccionado, setProyectoSeleccionado] =
    useState("todos");

  const datos = useMemo(() => {
    const id =
      proyectoSeleccionado === "todos"
        ? null
        : Number(proyectoSeleccionado);

    const tareasFiltradas = tareas.filter(
      (t) => id === null || t.proyectoId === id,
    );

    const incidenciasFiltradas = incidencias.filter(
      (i) => id === null || i.proyectoId === id,
    );

    const normalizar = (valor: string) =>
      valor.trim().toLowerCase();

    const contar = (estado: string) =>
      tareasFiltradas.filter(
        (t) => normalizar(t.estado) === normalizar(estado),
      ).length;

    const avance =
      tareasFiltradas.length > 0
        ? Math.round(
            tareasFiltradas.reduce(
              (suma, tarea) => suma + tarea.avance,
              0,
            ) / tareasFiltradas.length,
          )
        : 0;

    const pendientes = contar("Pendiente");
    const enProgreso = contar("En Progreso");
    const enRevision = contar("En Revisión");
    const aprobadas = contar("Aprobada");

    const vencidas = tareasFiltradas.filter((t) => {
      if (!t.fechaLimite || normalizar(t.estado) === "aprobada") {
        return false;
      }

      const hoy = new Date();
      const fechaHoy = hoy.toISOString().slice(0, 10);
      const fechaLimite = t.fechaLimite.slice(0, 10);

      return fechaLimite < fechaHoy;
    }).length;

    const abiertas = incidenciasFiltradas.filter(
      (i) =>
        !["resuelta", "cerrada"].includes(normalizar(i.estado)),
    ).length;

    return {
      tareas: tareasFiltradas,
      incidencias: incidenciasFiltradas,
      avance,
      pendientes,
      enProgreso,
      enRevision,
      aprobadas,
      vencidas,
      abiertas,
    };
  }, [proyectoSeleccionado, tareas, incidencias]);

  const totalProyectos =
    proyectoSeleccionado === "todos" ? proyectos.length : 1;

  const estados = [
    { nombre: "Pendientes", cantidad: datos.pendientes, color: "#94a3b8" },
    { nombre: "En progreso", cantidad: datos.enProgreso, color: "#2563eb" },
    { nombre: "En revisión", cantidad: datos.enRevision, color: "#eab308" },
    { nombre: "Aprobadas", cantidad: datos.aprobadas, color: "#16a34a" },
  ];

  const prioridades = [
    { nombre: "Alta", color: "#dc2626" },
    { nombre: "Media", color: "#f59e0b" },
    { nombre: "Baja", color: "#16a34a" },
  ].map((p) => ({
    ...p,
    cantidad: datos.tareas.filter(
      (t) => t.prioridad.toLowerCase() === p.nombre.toLowerCase(),
    ).length,
  }));

  return (
    <div style={{ padding: "28px 24px", maxWidth: 1400, margin: "0 auto" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 16,
          marginBottom: 28,
        }}
      >
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 750 }}>
            Mis reportes
          </h1>
          <p style={{ color: "#64748b", fontSize: 13, marginTop: 6 }}>
            Seguimiento de tu participación y rendimiento en LIRA.
          </p>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 9,
            background: "#fff",
            padding: "10px 14px",
            border: "1px solid #e2e8f0",
            borderRadius: 9,
          }}
        >
          <Filter size={16} color="#64748b" />
          <select
            value={proyectoSeleccionado}
            onChange={(e) => setProyectoSeleccionado(e.target.value)}
            style={{
              border: "none",
              background: "transparent",
              outline: "none",
              fontSize: 13,
              color: "#334155",
              maxWidth: 230,
            }}
          >
            <option value="todos">Todos mis proyectos</option>
            {proyectos.map((p) => (
              <option key={p.id_proyecto} value={p.id_proyecto}>
                {p.nombre}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
          gap: 16,
          marginBottom: 22,
        }}
      >
        <Tarjeta
          titulo="Mis proyectos"
          valor={totalProyectos}
          icono={<BriefcaseBusiness size={21} />}
        />
        <Tarjeta
          titulo="Mis tareas"
          valor={datos.tareas.length}
          icono={<ClipboardList size={21} />}
        />
        <Tarjeta
          titulo="Mi avance promedio"
          valor={`${datos.avance}%`}
          icono={<TrendingUp size={21} />}
        />
        <Tarjeta
          titulo="Mis incidencias abiertas"
          valor={datos.abiertas}
          icono={<AlertTriangle size={21} />}
        />
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: 20,
          marginBottom: 22,
        }}
      >
        <Panel titulo="Estado de mis tareas" icono={<BarChart3 size={18} />}>
          {estados.map((estado) => (
            <Barra
              key={estado.nombre}
              nombre={estado.nombre}
              cantidad={estado.cantidad}
              total={datos.tareas.length}
              color={estado.color}
            />
          ))}
        </Panel>

        <Panel titulo="Prioridad de mis tareas" icono={<ClipboardList size={18} />}>
          {prioridades.map((prioridad) => (
            <Barra
              key={prioridad.nombre}
              nombre={prioridad.nombre}
              cantidad={prioridad.cantidad}
              total={datos.tareas.length}
              color={prioridad.color}
            />
          ))}
        </Panel>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: 20,
        }}
      >
        <Panel titulo="Resumen de rendimiento" icono={<TrendingUp size={18} />}>
          <Fila titulo="Tareas aprobadas" valor={datos.aprobadas} />
          <Fila titulo="Tareas en revisión" valor={datos.enRevision} />
          <Fila titulo="Tareas vencidas" valor={datos.vencidas} />
          <Fila titulo="Avance promedio" valor={`${datos.avance}%`} />
        </Panel>

        <Panel titulo="Seguimiento de incidencias" icono={<AlertTriangle size={18} />}>
          <Fila titulo="Incidencias registradas" valor={datos.incidencias.length} />
          <Fila titulo="Incidencias abiertas" valor={datos.abiertas} />
          <Fila
            titulo="Incidencias cerradas o resueltas"
            valor={datos.incidencias.length - datos.abiertas}
          />
          <Fila titulo="Proyectos disponibles" valor={totalProyectos} />
        </Panel>
      </div>

      <p style={{ marginTop: 20, fontSize: 12, color: "#64748b" }}>
        Los indicadores se calculan a partir de tus tareas asignadas y las
        incidencias que reportaste o tienes a cargo.
      </p>
    </div>
  );
}

function Tarjeta({
  titulo,
  valor,
  icono,
}: {
  titulo: string;
  valor: number | string;
  icono: React.ReactNode;
}) {
  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #e2e8f0",
        borderRadius: 12,
        padding: 20,
        display: "flex",
        gap: 14,
        alignItems: "center",
      }}
    >
      <div
        style={{
          padding: 12,
          borderRadius: 10,
          background: "#fef2f2",
          color: "#b91c1c",
        }}
      >
        {icono}
      </div>
      <div>
        <p style={{ fontSize: 12, color: "#64748b" }}>{titulo}</p>
        <strong style={{ fontSize: 25, color: "#0f172a" }}>{valor}</strong>
      </div>
    </div>
  );
}

function Panel({
  titulo,
  icono,
  children,
}: {
  titulo: string;
  icono: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section
      style={{
        background: "#fff",
        border: "1px solid #e2e8f0",
        borderRadius: 12,
        padding: 22,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 9,
          marginBottom: 24,
          color: "#0f172a",
        }}
      >
        {icono}
        <h2 style={{ fontSize: 17, fontWeight: 700 }}>{titulo}</h2>
      </div>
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
    <div style={{ marginBottom: 18 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 8,
          fontSize: 13,
        }}
      >
        <span style={{ color: "#475569" }}>{nombre}</span>
        <strong>{cantidad}</strong>
      </div>
      <div
        style={{
          height: 10,
          borderRadius: 20,
          background: "#f1f5f9",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${porcentaje}%`,
            background: color,
            borderRadius: 20,
          }}
        />
      </div>
    </div>
  );
}

function Fila({
  titulo,
  valor,
}: {
  titulo: string;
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
      <span style={{ color: "#64748b" }}>{titulo}</span>
      <strong style={{ color: "#0f172a" }}>{valor}</strong>
    </div>
  );
}
