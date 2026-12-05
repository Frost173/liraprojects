import {
  FileText,
  Target,
  TrendingUp,
  Users,
  CalendarDays,
  BarChart3,
  CheckCircle2,
  ListTodo,
  Flag,
} from "lucide-react";

type Props = {
  proyecto: {
    descripcion: string | null;
    objetivos: string | null;
    fecha_inicio: Date | null;
    fecha_fin: Date | null;

    MiembrosProyecto: {
      rol_en_proyecto: string;
      cargo: string | null;

      Usuarios: {
        id_usuario: number;
        nombre_completo: string;
        email: string;
        foto_perfil: string | null;
      };
    }[];

    Sprints: {
      id_sprint: number;
    }[];

    ActividadProyecto: {
      id_actividad: bigint;
      id_usuario: number | null;
      tipo: string;
      descripcion: string;
      entidad: string | null;
      id_entidad: bigint | null;
      fecha_actividad: Date;
    }[];
  };

  totalTareas: number;
  tareasCompletadas: number;
  tareasEnProgreso: number;
  tareasRevision: number;
  porcentaje: number;
};

export default function ProjectSummary({
  proyecto,
  totalTareas,
  tareasCompletadas,
  tareasEnProgreso,
  tareasRevision,
  porcentaje,
}: Props) {
  const duracionTotal = calcularDias(proyecto.fecha_inicio, proyecto.fecha_fin);

  const diasRestantes = calcularDiasRestantes(proyecto.fecha_fin);

  return (
    <div className="project-summary-grid">
      {/* DESCRIPCIÓN */}

      <section className="project-summary-card">
        <h2>
          <FileText size={22} />
          Descripción del Proyecto
        </h2>

        <p className="project-description">
          {proyecto.descripcion ?? "Este proyecto no tiene descripción."}
        </p>

        <div className="project-summary-divider" />

        <h2>
          <Target size={22} />
          Objetivos
        </h2>

        <p className="project-description">
          {proyecto.objetivos ?? "No se han definido objetivos."}
        </p>
      </section>

      {/* AVANCE */}

      <section className="project-summary-card">
        <h2>
          <TrendingUp size={22} />
          Avance del Proyecto
        </h2>

        <div className="project-progress-summary">
          <div
            className="project-progress-circle"
            style={{
              background: `conic-gradient(
                #ef1010 ${porcentaje * 3.6}deg,
                #eeeeee 0deg
              )`,
            }}
          >
            <div>
              <strong>{porcentaje}%</strong>
            </div>
          </div>

          <div className="project-progress-stats">
            <div>
              <span className="dot completed" />
              Completadas
              <strong>{tareasCompletadas}</strong>
            </div>

            <div>
              <span className="dot progress" />
              En Progreso
              <strong>{tareasEnProgreso}</strong>
            </div>

            <div>
              <span className="dot review" />
              En revisión
              <strong>{tareasRevision}</strong>
            </div>

            <div className="total">
              Total de tareas
              <strong>{totalTareas}</strong>
            </div>
          </div>
        </div>
      </section>

      {/* EQUIPO */}

      <section className="project-summary-card">
        <h2>
          <Users size={22} />
          Equipo del Proyecto
        </h2>

        <div className="project-team-list">
          {proyecto.MiembrosProyecto.map((miembro) => (
            <div
              className="project-team-member"
              key={miembro.Usuarios.id_usuario}
            >
              <div className="project-team-avatar">
                {miembro.Usuarios.foto_perfil ? (
                  <img
                    src={miembro.Usuarios.foto_perfil}
                    alt={miembro.Usuarios.nombre_completo}
                  />
                ) : (
                  miembro.Usuarios.nombre_completo.charAt(0).toUpperCase()
                )}
              </div>

              <div>
                <strong>{miembro.Usuarios.nombre_completo}</strong>

                <span>
                  {miembro.cargo ?? formatearRol(miembro.rol_en_proyecto)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FECHAS */}

      <section className="project-summary-card">
        <h2>
          <CalendarDays size={22} />
          Fechas del Proyecto
        </h2>

        <div className="project-date-progress">
          <div
            className="project-date-progress-value"
            style={{ width: `${porcentaje}%` }}
          />
        </div>

        <strong>{porcentaje}% de avance</strong>

        <div className="project-date-grid">
          <div>
            <CalendarDays size={19} />

            <strong>{formatearFecha(proyecto.fecha_inicio)}</strong>

            <span>Fecha de Inicio</span>
          </div>

          <div>
            <Flag size={19} />

            <strong>{formatearFecha(proyecto.fecha_fin)}</strong>

            <span>Fecha de Fin</span>
          </div>

          <div>
            <CalendarDays size={19} />

            <strong>
              {duracionTotal} {duracionTotal === 1 ? "día" : "días"}
            </strong>

            <span>Duración total</span>
          </div>

          <div>
            <Flag size={19} />

            <strong
              className={diasRestantes <= 7 ? "project-days-warning" : ""}
            >
              {diasRestantes > 0
                ? `${diasRestantes} ${diasRestantes === 1 ? "día" : "días"}`
                : diasRestantes === 0
                  ? "Finaliza hoy"
                  : "Finalizado"}
            </strong>

            <span>Días restantes</span>
          </div>
        </div>
      </section>

      {/* ESTADÍSTICAS */}

      <section className="project-summary-card">
        <h2>
          <BarChart3 size={22} />
          Estadísticas Rápidas
        </h2>

        <div className="project-stat-grid">
          <div>
            <ListTodo size={22} />
            <strong>{totalTareas}</strong>
            <span>Total de tareas</span>
          </div>

          <div>
            <CheckCircle2 size={22} />
            <strong>{tareasCompletadas}</strong>
            <span>Tareas completadas</span>
          </div>

          <div>
            <Users size={22} />
            <strong>{proyecto.MiembrosProyecto.length}</strong>
            <span>Miembros del equipo</span>
          </div>

          <div>
            <Flag size={22} />
            <strong>{proyecto.Sprints.length}</strong>
            <span>Sprints creados</span>
          </div>
        </div>
      </section>

      {/* ACTIVIDAD */}

      <section className="project-summary-card">
        <h2>Actividad Reciente</h2>

        {proyecto.ActividadProyecto.length === 0 ? (
          <div className="project-summary-empty">
            <span>Todavía no hay actividad registrada.</span>
          </div>
        ) : (
          <div className="project-activity-list">
            {proyecto.ActividadProyecto.map((actividad) => (
              <div
                className="project-activity-item"
                key={actividad.id_actividad.toString()}
              >
                <div className="project-activity-icon">
                  <Users size={17} />
                </div>

                <div className="project-activity-content">
                  <p>{actividad.descripcion}</p>

                  <span>
                    {formatearFechaActividad(actividad.fecha_actividad)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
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

function formatearRol(rol: string) {
  if (rol === "ADMINISTRADOR") return "Administrador";
  if (rol === "JEFE_PROYECTO") return "Jefe de Proyecto";
  return "Colaborador";
}

function calcularDias(inicio: Date | null, fin: Date | null) {
  if (!inicio || !fin) return 0;

  const inicioUTC = Date.UTC(
    inicio.getUTCFullYear(),
    inicio.getUTCMonth(),
    inicio.getUTCDate(),
  );

  const finUTC = Date.UTC(
    fin.getUTCFullYear(),
    fin.getUTCMonth(),
    fin.getUTCDate(),
  );

  return Math.max(0, Math.ceil((finUTC - inicioUTC) / (1000 * 60 * 60 * 24)));
}

function calcularDiasRestantes(fin: Date | null) {
  if (!fin) return 0;

  const hoy = new Date();

  const hoyUTC = Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());

  const finUTC = Date.UTC(
    fin.getUTCFullYear(),
    fin.getUTCMonth(),
    fin.getUTCDate(),
  );

  return Math.ceil((finUTC - hoyUTC) / (1000 * 60 * 60 * 24));
}

function formatearFechaActividad(fecha: Date) {
  return new Intl.DateTimeFormat("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(fecha);
}
