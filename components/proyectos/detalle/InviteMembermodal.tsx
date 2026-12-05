"use client";

import { FormEvent, useEffect, useState } from "react";
import { X } from "lucide-react";
import { useRouter } from "next/navigation";

type Props = {
  abierto: boolean;
  cerrar: () => void;
  idProyecto: number;
  rolActual: string;
};

export default function InviteMemberModal({
  abierto,
  cerrar,
  idProyecto,
  rolActual,
}: Props) {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [rol, setRol] = useState(
    rolActual === "JEFE_PROYECTO" ? "COLABORADOR" : "JEFE_PROYECTO",
  );

  const [cargo, setCargo] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (!abierto) {
      setEmail("");
      setRol(rolActual === "JEFE_PROYECTO" ? "COLABORADOR" : "JEFE_PROYECTO");
      setCargo("");
      setMensaje("");
      setError("");
    }
  }, [abierto, rolActual]);

  if (!abierto) return null;

  async function enviarInvitacion(e: FormEvent) {
    e.preventDefault();

    setError("");
    setMensaje("");

    try {
      setEnviando(true);

      const response = await fetch(
        `/api/proyectos/${idProyecto}/invitaciones`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            email,
            rol,
            cargo: cargo.trim() || undefined,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "No se pudo enviar la invitación.");
        return;
      }

      setMensaje(data.message);

      router.refresh();

      setTimeout(() => {
        cerrar();
      }, 1000);
    } catch (error) {
      console.error(error);

      setError("Ocurrió un error al enviar la invitación.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="invite-modal-overlay">
      <div className="invite-modal">
        <div className="invite-modal-header">
          <div>
            <h2>Asignar miembro</h2>
            <p>Invita a un usuario registrado a participar en el proyecto.</p>
          </div>

          <button type="button" className="invite-modal-close" onClick={cerrar}>
            <X size={20} />
          </button>
        </div>

        <form className="invite-modal-form" onSubmit={enviarInvitacion}>
          <div className="invite-form-group">
            <label>Correo del usuario</label>

            <input
              type="email"
              placeholder="usuario@correo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="invite-form-group">
            <label>Rol en el proyecto</label>

            <select
              value={rol}
              onChange={(e) => setRol(e.target.value)}
              disabled={rolActual === "JEFE_PROYECTO"}
            >
              {rolActual === "ADMINISTRADOR" && (
                <option value="JEFE_PROYECTO">Jefe de Proyecto</option>
              )}

              <option value="COLABORADOR">Colaborador</option>
            </select>
          </div>

          <div className="invite-form-group">
            <label>Cargo</label>

            <input
              type="text"
              placeholder={
                rol === "JEFE_PROYECTO"
                  ? "Ej. Jefe de Proyecto"
                  : "Ej. Desarrollador"
              }
              value={cargo}
              onChange={(e) => setCargo(e.target.value)}
              maxLength={100}
            />
          </div>

          {error && <div className="invite-modal-error">{error}</div>}

          {mensaje && <div className="invite-modal-success">{mensaje}</div>}

          <div className="invite-modal-actions">
            <button
              type="button"
              className="invite-cancel"
              onClick={cerrar}
              disabled={enviando}
            >
              Cancelar
            </button>

            <button type="submit" className="invite-submit" disabled={enviando}>
              {enviando ? "Enviando..." : "Enviar invitación"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
