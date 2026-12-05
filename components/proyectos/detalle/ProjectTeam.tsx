"use client";

import { useState } from "react";
import { Mail, MoreVertical, Plus, Search, Users } from "lucide-react";
import InviteMemberModal from "./InviteMembermodal";

type Miembro = {
  id_miembro: number;
  rol_en_proyecto: string;
  cargo: string | null;

  Usuarios: {
    id_usuario: number;
    nombre_completo: string;
    email: string;
    foto_perfil: string | null;
  };
};

type Props = {
  idProyecto: number;
  miembros: Miembro[];
  rolActual: string;
};

export default function ProjectTeam({
  idProyecto,
  miembros,
  rolActual,
}: Props) {
  const [buscar, setBuscar] = useState("");

  const [modalInvitacion, setModalInvitacion] = useState(false);

  const puedeInvitar =
    rolActual === "ADMINISTRADOR" || rolActual === "JEFE_PROYECTO";

  const miembrosFiltrados = miembros.filter((miembro) => {
    const texto = buscar.toLowerCase();

    return (
      miembro.Usuarios.nombre_completo.toLowerCase().includes(texto) ||
      miembro.Usuarios.email.toLowerCase().includes(texto) ||
      (miembro.cargo ?? "").toLowerCase().includes(texto)
    );
  });

  return (
    <section className="team-section">
      <div className="team-header">
        <div>
          <h1>Equipo del Proyecto</h1>

          <p>Gestiona los miembros y responsabilidades dentro del proyecto.</p>
        </div>

        {puedeInvitar && (
          <button
            type="button"
            className="team-invite-button"
            onClick={() => setModalInvitacion(true)}
          >
            <Plus size={17} />
            Asignar miembro
          </button>
        )}
      </div>

      <div className="team-toolbar">
        <div className="team-search">
          <Search size={17} />

          <input
            type="text"
            placeholder="Buscar miembro..."
            value={buscar}
            onChange={(e) => setBuscar(e.target.value)}
          />
        </div>

        <div className="team-count">
          <Users size={17} />
          {miembros.length} {miembros.length === 1 ? "miembro" : "miembros"}
        </div>
      </div>

      <div className="team-table-card">
        <table className="team-table">
          <thead>
            <tr>
              <th>Miembro</th>
              <th>Correo</th>
              <th>Rol</th>
              <th>Cargo</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>

          <tbody>
            {miembrosFiltrados.map((miembro) => (
              <tr key={miembro.id_miembro}>
                <td>
                  <div className="team-user">
                    <div className="team-user-avatar">
                      {miembro.Usuarios.foto_perfil ? (
                        <img
                          src={miembro.Usuarios.foto_perfil}
                          alt={miembro.Usuarios.nombre_completo}
                        />
                      ) : (
                        obtenerIniciales(miembro.Usuarios.nombre_completo)
                      )}
                    </div>

                    <strong>{miembro.Usuarios.nombre_completo}</strong>
                  </div>
                </td>

                <td>
                  <div className="team-email">
                    <Mail size={14} />
                    {miembro.Usuarios.email}
                  </div>
                </td>

                <td>
                  <span
                    className={`team-role ${obtenerClaseRol(
                      miembro.rol_en_proyecto,
                    )}`}
                  >
                    {formatearRol(miembro.rol_en_proyecto)}
                  </span>
                </td>

                <td>{miembro.cargo ?? "Sin cargo"}</td>

                <td>
                  <span className="team-active">Activo</span>
                </td>

                <td>
                  <button
                    type="button"
                    className="team-more"
                    title="Más opciones"
                  >
                    <MoreVertical size={17} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <InviteMemberModal
        abierto={modalInvitacion}
        cerrar={() => setModalInvitacion(false)}
        idProyecto={idProyecto}
        rolActual={rolActual}
      />
    </section>
  );
}

function obtenerIniciales(nombre: string) {
  return nombre
    .split(" ")
    .slice(0, 2)
    .map((parte) => parte.charAt(0))
    .join("")
    .toUpperCase();
}

function formatearRol(rol: string) {
  if (rol === "ADMINISTRADOR") {
    return "Administrador";
  }

  if (rol === "JEFE_PROYECTO") {
    return "Jefe de Proyecto";
  }

  return "Colaborador";
}

function obtenerClaseRol(rol: string) {
  if (rol === "ADMINISTRADOR") {
    return "admin";
  }

  if (rol === "JEFE_PROYECTO") {
    return "jefe";
  }

  return "colaborador";
}
