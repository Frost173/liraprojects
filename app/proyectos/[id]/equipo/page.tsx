import { notFound, redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { obtenerUsuarioActual } from "@/lib/auth";

import Sidebar from "@/components/dashboard/Sidebar";
import ProjectHeader from "@/components/proyectos/detalle/ProjectHeader";
import ProjectTabs from "@/components/proyectos/detalle/ProjectTabs";
import ProjectTeam from "@/components/proyectos/detalle/ProjectTeam";

export default async function EquipoProyectoPage({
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

  const membresiaActual = await prisma.miembrosProyecto.findFirst({
    where: {
      id_proyecto: idProyecto,
      id_usuario: usuario.id_usuario,
      estado: "ACTIVO",
    },
  });

  if (!membresiaActual) {
    notFound();
  }

  const proyecto = await prisma.proyectos.findUnique({
    where: {
      id_proyecto: idProyecto,
    },

    include: {
      Tareas: {
        select: {
          estado: true,
          id_responsable: true,
        },
      },

      Sprints: {
        select: {
          id_sprint: true,
        },
      },

      MiembrosProyecto: {
        where: {
          estado: "ACTIVO",
        },

        select: {
          id_miembro: true,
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

  const jefe =
    proyecto.MiembrosProyecto.find(
      (miembro) => miembro.rol_en_proyecto === "JEFE_PROYECTO",
    ) ??
    proyecto.MiembrosProyecto.find(
      (miembro) => miembro.rol_en_proyecto === "ADMINISTRADOR",
    );

  return (
    <div className="dashboard-layout">
      <Sidebar usuario={usuario} />

      <div className="dashboard-main">
        <ProjectHeader
          proyecto={proyecto}
          responsable={jefe?.Usuarios.nombre_completo ?? "Sin responsable"}
          rolActual={membresiaActual.rol_en_proyecto}
        />

        <main className="project-detail-page">
          <ProjectTabs />

          <ProjectTeam
            idProyecto={idProyecto}
            miembros={proyecto.MiembrosProyecto}
            rolActual={membresiaActual.rol_en_proyecto}
          />
        </main>
      </div>
    </div>
  );
}
