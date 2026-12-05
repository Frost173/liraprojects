import { redirect } from "next/navigation";

import { obtenerUsuarioActual } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

import Sidebar from "@/components/dashboard/Sidebar";
import ProjectsView from "@/components/proyectos/ProjectsView";

export default async function ProyectosPage() {
  const usuario = await obtenerUsuarioActual();

  if (!usuario) {
    redirect("/login");
  }

  const membresias = await prisma.miembrosProyecto.findMany({
    where: {
      id_usuario: usuario.id_usuario,
      estado: "ACTIVO",
    },
    select: {
      id_proyecto: true,
    },
  });

  const idsProyectos = membresias.map((membresia) => membresia.id_proyecto);

  const proyectos =
    idsProyectos.length > 0
      ? await prisma.proyectos.findMany({
          where: {
            id_proyecto: {
              in: idsProyectos,
            },
          },
          orderBy: {
            fecha_creacion: "desc",
          },
          include: {
            Tareas: {
              select: {
                estado: true,
              },
            },

            MiembrosProyecto: {
              where: {
                estado: "ACTIVO",
              },
              select: {
                rol_en_proyecto: true,

                Usuarios: {
                  select: {
                    id_usuario: true,
                    nombre_completo: true,
                    foto_perfil: true,
                  },
                },
              },
            },
          },
        })
      : [];

  const proyectosFormateados = proyectos.map((proyecto) => {
    const totalTareas = proyecto.Tareas.length;

    const tareasCompletadas = proyecto.Tareas.filter(
      (tarea) => tarea.estado === "Completada",
    ).length;

    const porcentaje =
      totalTareas > 0 ? Math.round((tareasCompletadas / totalTareas) * 100) : 0;

    const administrador = proyecto.MiembrosProyecto.find(
      (miembro) => miembro.rol_en_proyecto === "ADMINISTRADOR",
    );

    const membresiaActual = proyecto.MiembrosProyecto.find(
      (miembro) => miembro.Usuarios.id_usuario === usuario.id_usuario,
    );

    return {
      id_proyecto: proyecto.id_proyecto,
      nombre: proyecto.nombre,
      descripcion: proyecto.descripcion,
      objetivos: proyecto.objetivos,
      cliente: proyecto.cliente,
      estado: proyecto.estado,
      prioridad: proyecto.prioridad,

      fecha_inicio: proyecto.fecha_inicio
        ? proyecto.fecha_inicio.toISOString()
        : null,

      fecha_fin: proyecto.fecha_fin ? proyecto.fecha_fin.toISOString() : null,

      totalTareas,
      tareasCompletadas,
      porcentaje,

      responsable: administrador?.Usuarios.nombre_completo ?? "Sin responsable",

      rolActual: membresiaActual?.rol_en_proyecto ?? "COLABORADOR",

      miembros: proyecto.MiembrosProyecto.map((miembro) => ({
        id_usuario: miembro.Usuarios.id_usuario,
        nombre: miembro.Usuarios.nombre_completo,
        foto: miembro.Usuarios.foto_perfil,
      })),
    };
  });

  return (
    <div className="dashboard-layout">
      <Sidebar usuario={usuario} />

      <div className="dashboard-main">
        <ProjectsView proyectos={proyectosFormateados} />
      </div>
    </div>
  );
}
