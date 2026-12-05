import { notFound, redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { obtenerUsuarioActual } from "@/lib/auth";

import Sidebar from "@/components/dashboard/Sidebar";
import ProjectHeader from "@/components/proyectos/detalle/ProjectHeader";
import ProjectTabs from "@/components/proyectos/detalle/ProjectTabs";
import TasksView from "@/components/proyectos/tareas/TasksView";

export default async function TareasProyectoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const usuario = await obtenerUsuarioActual();

  if (!usuario) {
    redirect("/login");
  }

  const { id } = await params;
  const idProyecto = Number(id);

  if (!Number.isInteger(idProyecto)) {
    notFound();
  }

  // Verificar que el usuario pertenece al proyecto
  const membresia = await prisma.miembrosProyecto.findFirst({
    where: {
      id_proyecto: idProyecto,
      id_usuario: usuario.id_usuario,
      estado: "ACTIVO",
    },
  });

  if (!membresia) {
    notFound();
  }

  // Obtener proyecto
  const proyecto = await prisma.proyectos.findUnique({
    where: {
      id_proyecto: idProyecto,
    },

    include: {
      MiembrosProyecto: {
        where: {
          estado: "ACTIVO",
        },

        select: {
          rol_en_proyecto: true,
          cargo: true,

          Usuarios: {
            select: {
              id_usuario: true,
              nombre_completo: true,
              email: true,
              foto_perfil: true,
            },
          },
        },
      },

      EtiquetasProyecto: true,
    },
  });

  if (!proyecto) {
    notFound();
  }

  // Obtener sprints del proyecto para crear y filtrar tareas
  const sprints = await prisma.sprints.findMany({
    where: {
      id_proyecto: idProyecto,
    },
    orderBy: {
      fecha_inicio: "asc",
    },
    select: {
      id_sprint: true,
      nombre: true,
      estado: true,
    },
  });

  // Preparar miembros activos del proyecto
  const miembros = proyecto.MiembrosProyecto.map((miembro) => ({
    id_usuario: miembro.Usuarios.id_usuario,
    nombre: miembro.Usuarios.nombre_completo,
    foto: miembro.Usuarios.foto_perfil,
    cargo: miembro.cargo,
    rol: miembro.rol_en_proyecto,
  }));

  // Obtener tareas reales del proyecto
  const tareas = await prisma.tareas.findMany({
    where: {
      id_proyecto: idProyecto,
    },

    orderBy: {
      fecha_creacion: "desc",
    },

    include: {
      Usuarios_Tareas_id_responsableToUsuarios: {
        select: {
          id_usuario: true,
          nombre_completo: true,
          foto_perfil: true,
        },
      },

      Sprints: {
        select: {
          id_sprint: true,
          nombre: true,
        },
      },
      ComentariosTarea: {
        orderBy: {
          fecha_comentario: "desc",
        },
        take: 1,
        select: {
          id_comentario: true,
          comentario: true,
          fecha_comentario: true,

          Usuarios: {
            select: {
              id_usuario: true,
              nombre_completo: true,
              foto_perfil: true,
            },
          },
        },
      },

      ArchivosTarea: {
        include: {
          Archivos: {
            select: {
              id_archivo: true,
              nombre_archivo: true,
              ruta_archivo: true,
              tamano_bytes: true,
            },
          },
        },
      },
    },
  });

  // Responsable principal mostrado en el header
  const jefe =
    proyecto.MiembrosProyecto.find(
      (miembro) => miembro.rol_en_proyecto === "JEFE_PROYECTO",
    ) ??
    proyecto.MiembrosProyecto.find(
      (miembro) => miembro.rol_en_proyecto === "ADMINISTRADOR",
    );

  // Convertimos Decimal y Date para enviarlos al Client Component
  const tareasFormateadas = tareas.map((tarea) => ({
    id_tarea: tarea.id_tarea,
    titulo: tarea.titulo,
    descripcion: tarea.descripcion,
    prioridad: tarea.prioridad,
    estado: tarea.estado,

    porcentaje_avance: Number(tarea.porcentaje_avance),

    fecha_inicio: tarea.fecha_inicio ? tarea.fecha_inicio.toISOString() : null,

    fecha_limite: tarea.fecha_limite ? tarea.fecha_limite.toISOString() : null,

    responsable: tarea.Usuarios_Tareas_id_responsableToUsuarios
      ? {
          id_usuario: tarea.Usuarios_Tareas_id_responsableToUsuarios.id_usuario,

          nombre:
            tarea.Usuarios_Tareas_id_responsableToUsuarios.nombre_completo,

          foto: tarea.Usuarios_Tareas_id_responsableToUsuarios.foto_perfil,
        }
      : null,

    sprint: tarea.Sprints
      ? {
          id_sprint: tarea.Sprints.id_sprint,
          nombre: tarea.Sprints.nombre,
        }
      : null,

    ultimoComentario: tarea.ComentariosTarea[0]
      ? {
          comentario: tarea.ComentariosTarea[0].comentario,

          fecha: tarea.ComentariosTarea[0].fecha_comentario.toISOString(),

          usuario: {
            id_usuario: tarea.ComentariosTarea[0].Usuarios.id_usuario,

            nombre: tarea.ComentariosTarea[0].Usuarios.nombre_completo,

            foto: tarea.ComentariosTarea[0].Usuarios.foto_perfil,
          },
        }
      : null,

    entrega: tarea.ComentariosTarea[0]
      ? {
          comentario: tarea.ComentariosTarea[0].comentario,
          fecha: tarea.ComentariosTarea[0].fecha_comentario.toISOString(),
        }
      : null,

    evidencias: tarea.ArchivosTarea.map((relacion) => ({
      id_archivo: relacion.Archivos.id_archivo.toString(),
      nombre_archivo: relacion.Archivos.nombre_archivo,
      ruta_archivo: relacion.Archivos.ruta_archivo,
      tamano_bytes: relacion.Archivos.tamano_bytes
        ? relacion.Archivos.tamano_bytes.toString()
        : null,
    })),
  }));

  return (
    <div className="dashboard-layout">
      <Sidebar usuario={usuario} />

      <div className="dashboard-main">
        <ProjectHeader
          proyecto={proyecto}
          responsable={jefe?.Usuarios.nombre_completo ?? "Sin responsable"}
          rolActual={membresia.rol_en_proyecto}
        />

        <main className="project-detail-page">
          <ProjectTabs />

          <TasksView
            idProyecto={idProyecto}
            nombreProyecto={proyecto.nombre}
            tareas={tareasFormateadas}
            sprints={sprints}
            miembros={miembros}
            rolActual={membresia.rol_en_proyecto}
            idUsuarioActual={usuario.id_usuario}
          />
        </main>
      </div>
    </div>
  );
}
