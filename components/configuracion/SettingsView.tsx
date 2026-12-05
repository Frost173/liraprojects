"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Trash2,
  UserRound,
  ShieldCheck,
  Bell,
  Mail,
  Phone,
  CreditCard,
  Camera,
  LockKeyhole,
  Eye,
  EyeOff,
  CheckCircle2,
  CalendarDays,
} from "lucide-react";

type Props = {
  usuario: {
    id_usuario: number;
    nombre_completo: string;
    email: string;
    dni: string | null;
    telefono: string | null;
    foto_perfil: string | null;
    estado: string;
    fecha_creacion: string;
    ultimo_acceso: string | null;
  };
};

type Seccion = "perfil" | "seguridad" | "notificaciones";

export default function SettingsView({ usuario }: Props) {
  const [seccion, setSeccion] = useState<Seccion>("perfil");

  const router = useRouter();
  const inputFotoRef = useRef<HTMLInputElement>(null);

  const [fotoPerfil, setFotoPerfil] = useState(usuario.foto_perfil);

  const [guardandoPerfil, setGuardandoPerfil] = useState(false);
  const [subiendoFoto, setSubiendoFoto] = useState(false);

  const [modalFotoAbierto, setModalFotoAbierto] = useState(false);
  const [eliminandoFoto, setEliminandoFoto] = useState(false);

  async function eliminarFoto() {
    setMensajePerfil("");
    setErrorPerfil("");

    try {
      setEliminandoFoto(true);

      const response = await fetch("/api/perfil", {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        setErrorPerfil(data.message || "No se pudo eliminar la foto.");
        return;
      }

      setFotoPerfil(null);
      setModalFotoAbierto(false);

      setMensajePerfil("Foto de perfil eliminada correctamente.");

      router.refresh();
    } catch (error) {
      console.error("Error al eliminar foto:", error);

      setErrorPerfil("No se pudo conectar con el servidor.");
    } finally {
      setEliminandoFoto(false);
    }
  }

  const [mensajePerfil, setMensajePerfil] = useState("");
  const [errorPerfil, setErrorPerfil] = useState("");

  const [nombre, setNombre] = useState(usuario.nombre_completo);
  const [telefono, setTelefono] = useState(usuario.telefono ?? "");

  const [mostrarActual, setMostrarActual] = useState(false);
  const [mostrarNueva, setMostrarNueva] = useState(false);
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);

  const [notificaciones, setNotificaciones] = useState({
    invitaciones: true,
    tareas: true,
    comentarios: true,
    incidencias: true,
  });

  async function guardarPerfil() {
    setMensajePerfil("");
    setErrorPerfil("");

    if (nombre.trim().length < 3) {
      setErrorPerfil("Ingresa un nombre válido.");
      return;
    }

    if (!/^\d{9}$/.test(telefono)) {
      setErrorPerfil("El teléfono debe contener 9 dígitos.");
      return;
    }

    try {
      setGuardandoPerfil(true);

      const response = await fetch("/api/perfil", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nombre_completo: nombre.trim(),
          telefono,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setErrorPerfil(data.message || "No se pudo actualizar el perfil.");
        return;
      }

      setMensajePerfil("Perfil actualizado correctamente.");

      router.refresh();
    } catch (error) {
      console.error(error);

      setErrorPerfil("No se pudo conectar con el servidor.");
    } finally {
      setGuardandoPerfil(false);
    }
  }

  async function cambiarFoto(event: React.ChangeEvent<HTMLInputElement>) {
    const archivo = event.target.files?.[0];

    if (!archivo) return;

    setMensajePerfil("");
    setErrorPerfil("");

    const tiposPermitidos = ["image/jpeg", "image/png", "image/webp"];

    if (!tiposPermitidos.includes(archivo.type)) {
      setErrorPerfil("Selecciona una imagen JPG, PNG o WEBP.");
      event.target.value = "";
      return;
    }

    if (archivo.size > 4 * 1024 * 1024) {
      setErrorPerfil("La imagen no puede superar los 4 MB.");
      event.target.value = "";
      return;
    }

    try {
      setSubiendoFoto(true);

      const formData = new FormData();

      formData.append("foto", archivo);

      const response = await fetch("/api/perfil", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        setErrorPerfil(data.message || "No se pudo actualizar la foto.");
        return;
      }

      setFotoPerfil(data.foto_perfil);

      setMensajePerfil("Foto de perfil actualizada.");

      router.refresh();
    } catch (error) {
      console.error(error);

      setErrorPerfil("No se pudo conectar con el servidor.");
    } finally {
      setSubiendoFoto(false);
      event.target.value = "";
    }
  }

  return (
    <>
      <header className="settings-header">
        <div>
          <h1>Configuración</h1>
          <p>Administra tu perfil, seguridad y preferencias de la cuenta.</p>
        </div>
      </header>

      <main className="settings-page">
        <div className="settings-layout">
          {/* MENÚ */}

          <aside className="settings-menu">
            <button
              type="button"
              className={seccion === "perfil" ? "active" : ""}
              onClick={() => setSeccion("perfil")}
            >
              <UserRound size={19} />

              <div>
                <strong>Mi perfil</strong>
                <span>Información personal</span>
              </div>
            </button>

            <button
              type="button"
              className={seccion === "seguridad" ? "active" : ""}
              onClick={() => setSeccion("seguridad")}
            >
              <ShieldCheck size={19} />

              <div>
                <strong>Seguridad</strong>
                <span>Contraseña y acceso</span>
              </div>
            </button>

            <button
              type="button"
              className={seccion === "notificaciones" ? "active" : ""}
              onClick={() => setSeccion("notificaciones")}
            >
              <Bell size={19} />

              <div>
                <strong>Notificaciones</strong>
                <span>Preferencias de avisos</span>
              </div>
            </button>
          </aside>

          {/* CONTENIDO */}

          <section className="settings-content">
            {seccion === "perfil" && (
              <>
                <div className="settings-section-title">
                  <div>
                    <h2>Información personal</h2>
                    <p>Administra los datos principales de tu cuenta.</p>
                  </div>

                  <span className="settings-account-status">
                    <CheckCircle2 size={15} />
                    {usuario.estado}
                  </span>
                </div>

                <div className="settings-profile">
                  <div className="settings-avatar">
                    <div
                      className={`settings-avatar-image ${
                        fotoPerfil ? "has-photo" : ""
                      }`}
                      onClick={() => {
                        if (fotoPerfil) {
                          setModalFotoAbierto(true);
                        }
                      }}
                      title={fotoPerfil ? "Ver foto de perfil" : ""}
                    >
                      {fotoPerfil ? (
                        <img src={fotoPerfil} alt={usuario.nombre_completo} />
                      ) : (
                        <span>
                          {usuario.nombre_completo.charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      title="Cambiar foto"
                      onClick={() => inputFotoRef.current?.click()}
                      disabled={subiendoFoto}
                    >
                      <Camera size={16} />
                    </button>

                    <input
                      ref={inputFotoRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={cambiarFoto}
                      hidden
                    />
                  </div>

                  <div>
                    <strong>{usuario.nombre_completo}</strong>
                    <span>{usuario.email}</span>
                  </div>
                </div>

                <div className="settings-divider" />

                <form className="settings-form">
                  <div className="settings-field settings-field-full">
                    <label>Nombre completo</label>

                    <div className="settings-input">
                      <UserRound size={17} />

                      <input
                        type="text"
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="settings-field">
                    <label>Correo electrónico</label>

                    <div className="settings-input disabled">
                      <Mail size={17} />

                      <input type="email" value={usuario.email} disabled />
                    </div>

                    <small>El correo no puede modificarse.</small>
                  </div>

                  <div className="settings-field">
                    <label>DNI</label>

                    <div className="settings-input disabled">
                      <CreditCard size={17} />

                      <input type="text" value={usuario.dni ?? ""} disabled />
                    </div>

                    <small>El DNI no puede modificarse.</small>
                  </div>

                  <div className="settings-field">
                    <label>Teléfono</label>

                    <div className="settings-input">
                      <Phone size={17} />

                      <input
                        type="tel"
                        value={telefono}
                        maxLength={9}
                        onChange={(e) =>
                          setTelefono(e.target.value.replace(/\D/g, ""))
                        }
                      />
                    </div>
                  </div>

                  <div className="settings-field">
                    <label>Miembro desde</label>

                    <div className="settings-input disabled">
                      <CalendarDays size={17} />

                      <input
                        type="text"
                        value={formatearFecha(usuario.fecha_creacion)}
                        disabled
                      />
                    </div>
                  </div>

                  <div className="settings-form-actions">
                    <button
                      type="button"
                      className="settings-secondary-button"
                      onClick={() => {
                        setNombre(usuario.nombre_completo);
                        setTelefono(usuario.telefono ?? "");
                      }}
                    >
                      Cancelar
                    </button>

                    <button
                      type="button"
                      className="settings-primary-button"
                      onClick={guardarPerfil}
                      disabled={guardandoPerfil}
                    >
                      {guardandoPerfil ? "Guardando..." : "Guardar cambios"}
                    </button>
                  </div>
                </form>
              </>
            )}

            {seccion === "seguridad" && (
              <>
                <div className="settings-section-title">
                  <div>
                    <h2>Seguridad</h2>
                    <p>
                      Actualiza tu contraseña para mantener protegida tu cuenta.
                    </p>
                  </div>
                </div>

                <div className="settings-security-info">
                  <div>
                    <LockKeyhole size={21} />
                  </div>

                  <div>
                    <strong>Contraseña de acceso</strong>
                    <p>
                      Utiliza una contraseña segura que no uses en otros
                      servicios.
                    </p>
                  </div>
                </div>

                <form className="settings-form settings-password-form">
                  <PasswordField
                    label="Contraseña actual"
                    visible={mostrarActual}
                    cambiarVisibilidad={() => setMostrarActual(!mostrarActual)}
                  />

                  <PasswordField
                    label="Nueva contraseña"
                    visible={mostrarNueva}
                    cambiarVisibilidad={() => setMostrarNueva(!mostrarNueva)}
                  />

                  <PasswordField
                    label="Confirmar nueva contraseña"
                    visible={mostrarConfirmacion}
                    cambiarVisibilidad={() =>
                      setMostrarConfirmacion(!mostrarConfirmacion)
                    }
                  />

                  <div className="settings-password-help">
                    La nueva contraseña debe contener al menos 8 caracteres.
                  </div>

                  {errorPerfil && (
                    <div className="settings-profile-message error">
                      {errorPerfil}
                    </div>
                  )}

                  {mensajePerfil && (
                    <div className="settings-profile-message success">
                      {mensajePerfil}
                    </div>
                  )}

                  <div className="settings-form-actions">
                    <button type="button" className="settings-primary-button">
                      Actualizar contraseña
                    </button>
                  </div>
                </form>
              </>
            )}

            {seccion === "notificaciones" && (
              <>
                <div className="settings-section-title">
                  <div>
                    <h2>Notificaciones</h2>
                    <p>
                      Elige qué acontecimientos quieres recibir en tu bandeja de
                      notificaciones.
                    </p>
                  </div>
                </div>

                <div className="settings-notification-list">
                  <NotificationOption
                    titulo="Invitaciones a proyectos"
                    descripcion="Recibe un aviso cuando alguien te invite a participar en un proyecto."
                    activo={notificaciones.invitaciones}
                    cambiar={() =>
                      setNotificaciones({
                        ...notificaciones,
                        invitaciones: !notificaciones.invitaciones,
                      })
                    }
                  />

                  <NotificationOption
                    titulo="Asignación de tareas"
                    descripcion="Recibe un aviso cuando una tarea sea asignada a tu cuenta."
                    activo={notificaciones.tareas}
                    cambiar={() =>
                      setNotificaciones({
                        ...notificaciones,
                        tareas: !notificaciones.tareas,
                      })
                    }
                  />

                  <NotificationOption
                    titulo="Comentarios"
                    descripcion="Recibe avisos sobre nuevos comentarios relacionados con tu trabajo."
                    activo={notificaciones.comentarios}
                    cambiar={() =>
                      setNotificaciones({
                        ...notificaciones,
                        comentarios: !notificaciones.comentarios,
                      })
                    }
                  />

                  <NotificationOption
                    titulo="Incidencias"
                    descripcion="Recibe avisos relacionados con incidencias de los proyectos en los que participas."
                    activo={notificaciones.incidencias}
                    cambiar={() =>
                      setNotificaciones({
                        ...notificaciones,
                        incidencias: !notificaciones.incidencias,
                      })
                    }
                  />
                </div>

                <div className="settings-form-actions">
                  <button type="button" className="settings-primary-button">
                    Guardar preferencias
                  </button>
                </div>
              </>
            )}
          </section>
        </div>
      </main>

      {modalFotoAbierto && fotoPerfil && (
        <div
          className="profile-photo-modal-overlay"
          onClick={() => setModalFotoAbierto(false)}
        >
          <div
            className="profile-photo-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="profile-photo-modal-close"
              onClick={() => setModalFotoAbierto(false)}
              title="Cerrar"
            >
              ×
            </button>

            <div className="profile-photo-modal-image">
              <img
                src={fotoPerfil}
                alt={`Foto de ${usuario.nombre_completo}`}
              />
            </div>

            <div className="profile-photo-modal-info">
              <strong>{usuario.nombre_completo}</strong>
              <span>Foto de perfil</span>
            </div>

            <div className="profile-photo-modal-actions">
              <button
                type="button"
                className="profile-photo-change"
                onClick={() => {
                  setModalFotoAbierto(false);
                  inputFotoRef.current?.click();
                }}
              >
                <Camera size={17} />
                Cambiar foto
              </button>

              <button
                type="button"
                className="profile-photo-delete"
                onClick={eliminarFoto}
                disabled={eliminandoFoto}
              >
                <Trash2 size={17} />

                {eliminandoFoto ? "Eliminando..." : "Eliminar foto"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function PasswordField({
  label,
  visible,
  cambiarVisibilidad,
}: {
  label: string;
  visible: boolean;
  cambiarVisibilidad: () => void;
}) {
  return (
    <div className="settings-field settings-field-full">
      <label>{label}</label>

      <div className="settings-input">
        <LockKeyhole size={17} />

        <input type={visible ? "text" : "password"} placeholder="••••••••" />

        <button
          type="button"
          className="settings-password-eye"
          onClick={cambiarVisibilidad}
          aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
        >
          {visible ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
    </div>
  );
}

function NotificationOption({
  titulo,
  descripcion,
  activo,
  cambiar,
}: {
  titulo: string;
  descripcion: string;
  activo: boolean;
  cambiar: () => void;
}) {
  return (
    <div className="settings-notification-option">
      <div>
        <strong>{titulo}</strong>
        <p>{descripcion}</p>
      </div>

      <button
        type="button"
        className={`settings-switch ${activo ? "active" : ""}`}
        onClick={cambiar}
        aria-pressed={activo}
      >
        <span />
      </button>
    </div>
  );
}

function formatearFecha(fecha: string) {
  return new Intl.DateTimeFormat("es-PE", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(fecha));
}
