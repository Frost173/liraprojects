
import { redirect } from "next/navigation";
import { obtenerUsuarioActual } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Sidebar from "@/components/dashboard/Sidebar";
import EquipoChat from "@/components/equipo/EquipoChat";

export const dynamic = "force-dynamic";

export default async function EquipoPage() {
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
      Proyectos: {
        select: {
          nombre: true,
          MiembrosProyecto: {
            where: {
              estado: "ACTIVO",
            },
            select: {
              id_usuario: true,
              rol_en_proyecto: true,
              Usuarios: {
                select: {
                  nombre_completo: true,
                },
              },
            },
          },
        },
      },
    },
    orderBy: {
      id_proyecto: "desc",
    },
  });

  const proyectos = membresias.map((membresia) => ({
    id_proyecto: membresia.id_proyecto,
    nombre: membresia.Proyectos.nombre,
    integrantes: membresia.Proyectos.MiembrosProyecto
      .filter(
        (integrante) =>
          integrante.id_usuario !== usuario.id_usuario
      )
      .map((integrante) => ({
        id_usuario: integrante.id_usuario,
        nombre: integrante.Usuarios.nombre_completo,
        rol: integrante.rol_en_proyecto,
      })),
  }));

  return (
    <div className="dashboard-layout">
      <Sidebar usuario={usuario} />

      <div className="dashboard-main">
        <EquipoChat
          proyectos={proyectos}
          usuarioActualId={usuario.id_usuario}
        />
      </div>
    </div>
  );
}
