"use client";

import { useRouter } from "next/navigation";

import CreateProjectModal from "./CreateProjectModal";

import { Bell, CircleHelp, Plus, CheckCheck } from "lucide-react";

import { useEffect, useRef, useState } from "react";

type TopbarProps = {
  nombreUsuario: string;
};

type Notificacion = {
  id_notificacion: string;
  tipo: string;
  titulo: string;
  mensaje: string;
  id_proyecto: number | null;
  id_invitacion: string | null;
  leida: boolean;
  fecha_creacion: string;
};

export default function Topbar({ nombreUsuario }: TopbarProps) {
  const [mostrarCrearProyecto, setMostrarCrearProyecto] = useState(false);

  const [mostrarNotificaciones, setMostrarNotificaciones] = useState(false);

  const [notificaciones, setNotificaciones] = useState<Notificacion[]>([]);
  const [noLeidas, setNoLeidas] = useState(0);
  const [cargando, setCargando] = useState(true);

  const panelRef = useRef<HTMLDivElement>(null);

  const primerNombre = nombreUsuario.trim().split(" ")[0] || nombreUsuario;

  const router = useRouter();

  const [procesandoInvitacion, setProcesandoInvitacion] = useState<
    string | null
  >(null);

  const cargarNotificaciones = async () => {
    try {
      setCargando(true);

      const response = await fetch("/api/notificaciones", {
        cache: "no-store",
      });

      if (!response.ok) {
        return;
      }

      const data = await response.json();

      setNotificaciones(data.notificaciones ?? []);
      setNoLeidas(data.noLeidas ?? 0);
    } catch (error) {
      console.error("Error cargando notificaciones:", error);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarNotificaciones();
  }, []);

  useEffect(() => {
    const cerrarPanel = (event: MouseEvent) => {
      if (
        panelRef.current &&
        !panelRef.current.contains(event.target as Node)
      ) {
        setMostrarNotificaciones(false);
      }
    };

    document.addEventListener("mousedown", cerrarPanel);

    return () => {
      document.removeEventListener("mousedown", cerrarPanel);
    };
  }, []);

  async function responderInvitacion(
    idInvitacion: string,
    respuesta: "ACEPTAR" | "RECHAZAR",
  ) {
    try {
      setProcesandoInvitacion(idInvitacion);

      const response = await fetch(
        `/api/invitaciones/${idInvitacion}/responder`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            respuesta,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "No se pudo responder la invitación.");
        return;
      }

      // Volvemos a cargar notificaciones.
      const nuevas = await fetch("/api/notificaciones");
      const nuevasData = await nuevas.json();

      if (nuevasData.ok) {
        setNotificaciones(nuevasData.notificaciones);
        setNoLeidas(nuevasData.noLeidas);
      }

      router.refresh();
    } catch (error) {
      console.error("Error respondiendo invitación:", error);
    } finally {
      setProcesandoInvitacion(null);
    }
  }

  return (
    <>
      <header className="dashboard-topbar">
        <div>
          <h1>Dashboard</h1>

          <p>Bienvenido de vuelta, {primerNombre} 👋</p>
        </div>

        <div className="topbar-actions">
          <div className="notifications-wrapper" ref={panelRef}>
            <button
              type="button"
              className="topbar-icon-button notification-button"
              aria-label="Notificaciones"
              onClick={() => setMostrarNotificaciones(!mostrarNotificaciones)}
            >
              <Bell size={22} />

              {noLeidas > 0 && (
                <span className="notification-dot">
                  {noLeidas > 9 ? "9+" : noLeidas}
                </span>
              )}
            </button>

            {mostrarNotificaciones && (
              <div className="notifications-panel">
                <div className="notifications-header">
                  <div>
                    <h3>Notificaciones</h3>
                    <span>
                      {noLeidas === 0
                        ? "No tienes notificaciones nuevas"
                        : `${noLeidas} sin leer`}
                    </span>
                  </div>

                  <CheckCheck size={19} />
                </div>

                <div className="notifications-content">
                  {cargando ? (
                    <div className="notifications-empty">Cargando...</div>
                  ) : notificaciones.length === 0 ? (
                    <div className="notifications-empty">
                      <Bell size={30} />

                      <strong>Todo al día</strong>

                      <p>
                        Cuando tengas nuevas notificaciones aparecerán aquí.
                      </p>
                    </div>
                  ) : (
                    notificaciones.map((notificacion) => (
                      <div
                        key={notificacion.id_notificacion}
                        className={`notification-item ${
                          !notificacion.leida ? "unread" : ""
                        }`}
                      >
                        <div className="notification-item-icon">
                          <Bell size={16} />
                        </div>

                        <div>
                          <strong>{notificacion.titulo}</strong>

                          <p>{notificacion.mensaje}</p>

                          {notificacion.tipo === "INVITACION_PROYECTO" &&
                            notificacion.id_invitacion &&
                            !notificacion.leida && (
                              <div className="notification-invitation-actions">
                                <button
                                  type="button"
                                  className="notification-reject"
                                  disabled={
                                    procesandoInvitacion ===
                                    String(notificacion.id_invitacion)
                                  }
                                  onClick={() =>
                                    responderInvitacion(
                                      String(notificacion.id_invitacion),
                                      "RECHAZAR",
                                    )
                                  }
                                >
                                  Rechazar
                                </button>

                                <button
                                  type="button"
                                  className="notification-accept"
                                  disabled={
                                    procesandoInvitacion ===
                                    String(notificacion.id_invitacion)
                                  }
                                  onClick={() =>
                                    responderInvitacion(
                                      String(notificacion.id_invitacion),
                                      "ACEPTAR",
                                    )
                                  }
                                >
                                  {procesandoInvitacion ===
                                  String(notificacion.id_invitacion)
                                    ? "Procesando..."
                                    : "Aceptar"}
                                </button>
                              </div>
                            )}

                          <span>
                            {new Date(
                              notificacion.fecha_creacion,
                            ).toLocaleString("es-PE")}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            className="topbar-icon-button"
            aria-label="Ayuda"
          >
            <CircleHelp size={22} />
          </button>

          <button
            type="button"
            className="topbar-add-button"
            onClick={() => setMostrarCrearProyecto(true)}
          >
            <Plus size={19} />
            Nuevo proyecto
          </button>
        </div>
      </header>

      <CreateProjectModal
        abierto={mostrarCrearProyecto}
        cerrar={() => setMostrarCrearProyecto(false)}
      />
    </>
  );
}
