import { redirect } from "next/navigation";

import { obtenerUsuarioActual } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

import Sidebar from "@/components/dashboard/Sidebar";
import SettingsView from "@/components/configuracion/SettingsView";

export default async function ConfiguracionPage() {
  const usuarioSesion = await obtenerUsuarioActual();

  if (!usuarioSesion) {
    redirect("/login");
  }

  const usuario = await prisma.usuarios.findUnique({
    where: {
      id_usuario: usuarioSesion.id_usuario,
    },
    select: {
      id_usuario: true,
      nombre_completo: true,
      email: true,
      dni: true,
      telefono: true,
      foto_perfil: true,
      estado: true,
      fecha_creacion: true,
      ultimo_acceso: true,
    },
  });

  if (!usuario) {
    redirect("/login");
  }

  return (
    <div className="dashboard-layout">
      <Sidebar usuario={usuarioSesion} />

      <div className="dashboard-main">
        <SettingsView
          usuario={{
            id_usuario: usuario.id_usuario,
            nombre_completo: usuario.nombre_completo,
            email: usuario.email,
            dni: usuario.dni,
            telefono: usuario.telefono,
            foto_perfil: usuario.foto_perfil,
            estado: usuario.estado,
            fecha_creacion: usuario.fecha_creacion.toISOString(),
            ultimo_acceso: usuario.ultimo_acceso
              ? usuario.ultimo_acceso.toISOString()
              : null,
          }}
        />
      </div>
    </div>
  );
}
