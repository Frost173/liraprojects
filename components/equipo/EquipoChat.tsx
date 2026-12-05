
"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

import {
  MessageCircle,
  Send,
  Users,
  UserRound,
  FolderKanban,
  RefreshCw,
  LockKeyhole,
} from "lucide-react";

type Integrante = {
  id_usuario: number;
  nombre: string;
  rol: string;
};

type Proyecto = {
  id_proyecto: number;
  nombre: string;
  integrantes: Integrante[];
};

type Mensaje = {
  id_mensaje: number;
  id_usuario: number;
  nombre_usuario: string;
  contenido: string;
  fecha_envio: string;
};

type Props = {
  proyectos: Proyecto[];
  usuarioActualId: number;
};

export default function EquipoChat({
  proyectos,
  usuarioActualId,
}: Props) {
  const [proyectoId, setProyectoId] = useState(
    proyectos[0]?.id_proyecto ?? 0
  );

  // null significa conversación grupal.
  const [destinatarioId, setDestinatarioId] = useState<number | null>(
    null
  );

  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  const finalRef = useRef<HTMLDivElement>(null);
  const conversacionActualRef = useRef("");
  const solicitudRef = useRef(0);

  const proyectoActual = proyectos.find(
    (proyecto) => proyecto.id_proyecto === proyectoId
  );

  const destinatarioActual = proyectoActual?.integrantes.find(
    (integrante) => integrante.id_usuario === destinatarioId
  );

  const nombreConversacion =
    destinatarioId === null
      ? "Todos los integrantes"
      : destinatarioActual?.nombre ?? "Conversación privada";

  const claveConversacion = `${proyectoId}:${destinatarioId ?? "todos"}`;

  conversacionActualRef.current = claveConversacion;

  useEffect(() => {
    if (!proyectoId) return;

    let activo = true;
    let consultando = false;
    const version = ++solicitudRef.current;

    const parametros = new URLSearchParams({
      proyectoId: String(proyectoId),
    });

    if (destinatarioId !== null) {
      parametros.set("destinatarioId", String(destinatarioId));
    }

    async function cargarMensajes(inicial = false) {
      if (consultando) return;
      consultando = true;

      if (inicial) setCargando(true);

      try {
        const respuesta = await fetch(
          `/api/equipo/mensajes?${parametros.toString()}`,
          { cache: "no-store" }
        );

        const datos = await respuesta.json();

        if (!respuesta.ok) {
          throw new Error(
            datos.error || "No se pudieron obtener los mensajes"
          );
        }

        if (activo && version === solicitudRef.current) {
          setMensajes(datos.mensajes);
          setError("");
        }
      } catch (err) {
        if (activo && version === solicitudRef.current) {
          setError(
            err instanceof Error
              ? err.message
              : "Error al cargar la conversación"
          );
        }
      } finally {
        consultando = false;

        if (activo && version === solicitudRef.current) {
          setCargando(false);
        }
      }
    }

    setMensajes([]);
    setError("");
    cargarMensajes(true);

    const intervalo = setInterval(() => {
      if (document.visibilityState === "visible") {
        cargarMensajes();
      }
    }, 4000);

    return () => {
      activo = false;
      clearInterval(intervalo);
    };
  }, [proyectoId, destinatarioId]);

  useEffect(() => {
    finalRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [mensajes]);

  function seleccionarProyecto(nuevoProyectoId: number) {
    setProyectoId(nuevoProyectoId);
    setDestinatarioId(null);
    setTexto("");
    setMensajes([]);
    setError("");
  }

  function seleccionarDestinatario(nuevoDestinatarioId: number | null) {
    setDestinatarioId(nuevoDestinatarioId);
    setTexto("");
    setMensajes([]);
    setError("");
  }

  async function enviarMensaje(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    const contenido = texto.trim();

    if (!contenido || !proyectoId || enviando || cargando) return;

    const proyectoDestino = proyectoId;
    const destinatarioDestino = destinatarioId;
    const claveDestino = claveConversacion;

    setEnviando(true);
    setError("");

    try {
      const respuesta = await fetch("/api/equipo/mensajes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          proyectoId: proyectoDestino,
          destinatarioId: destinatarioDestino,
          contenido,
        }),
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          datos.error || "No se pudo enviar el mensaje"
        );
      }

      if (conversacionActualRef.current !== claveDestino) return;

      setTexto("");

      const parametros = new URLSearchParams({
        proyectoId: String(proyectoDestino),
      });

      if (destinatarioDestino !== null) {
        parametros.set(
          "destinatarioId",
          String(destinatarioDestino)
        );
      }

      const actualizacion = await fetch(
        `/api/equipo/mensajes?${parametros.toString()}`,
        { cache: "no-store" }
      );

      if (!actualizacion.ok) {
        throw new Error("No se pudo actualizar la conversación");
      }

      const resultado = await actualizacion.json();

      if (conversacionActualRef.current === claveDestino) {
        setMensajes(resultado.mensajes);
      }
    } catch (err) {
      if (conversacionActualRef.current === claveDestino) {
        setError(
          err instanceof Error
            ? err.message
            : "Error al enviar el mensaje"
        );
      }
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="equipo-pagina">
      <div className="equipo-encabezado">
        <h1>
          <Users size={27} />
          Equipo
        </h1>
        <p>
          Conversa con todo tu equipo o envía mensajes privados
          a tus compañeros.
        </p>
      </div>

      {proyectos.length === 0 ? (
        <div className="equipo-vacio">
          <FolderKanban size={42} />
          <h2>No tienes proyectos activos</h2>
          <p>
            Cuando formes parte de un proyecto, podrás conversar
            con sus integrantes desde aquí.
          </p>
        </div>
      ) : (
        <div className="equipo-contenedor">
          <aside className="equipo-proyectos">
            <div className="equipo-proyectos-titulo">
              <FolderKanban size={19} />
              Mis proyectos
            </div>

            {proyectos.map((proyecto) => (
              <button
                key={proyecto.id_proyecto}
                type="button"
                className={`equipo-proyecto ${
                  proyectoId === proyecto.id_proyecto
                    ? "activo"
                    : ""
                }`}
                onClick={() =>
                  seleccionarProyecto(proyecto.id_proyecto)
                }
              >
                <FolderKanban size={18} />
                <span>{proyecto.nombre}</span>
              </button>
            ))}

            <div className="equipo-destinatarios-titulo">
              <Users size={18} />
              Conversaciones
            </div>

            <button
              type="button"
              className={`equipo-destinatario ${
                destinatarioId === null ? "activo" : ""
              }`}
              onClick={() => seleccionarDestinatario(null)}
            >
              <span className="equipo-avatar grupo">
                <Users size={18} />
              </span>

              <span className="equipo-destinatario-info">
                <strong>Todos los integrantes</strong>
                <small>Chat grupal</small>
              </span>
            </button>

            {proyectoActual?.integrantes.map((integrante) => (
              <button
                key={integrante.id_usuario}
                type="button"
                className={`equipo-destinatario ${
                  destinatarioId === integrante.id_usuario
                    ? "activo"
                    : ""
                }`}
                onClick={() =>
                  seleccionarDestinatario(integrante.id_usuario)
                }
              >
                <span className="equipo-avatar">
                  <UserRound size={18} />
                </span>

                <span className="equipo-destinatario-info">
                  <strong>{integrante.nombre}</strong>
                  <small>
                    {integrante.rol.replaceAll("_", " ")}
                  </small>
                </span>
              </button>
            ))}
          </aside>

          <section className="equipo-chat">
            <div className="equipo-chat-cabecera">
              <div className="equipo-chat-icono">
                {destinatarioId === null ? (
                  <Users size={21} />
                ) : (
                  <UserRound size={21} />
                )}
              </div>

              <div>
                <h2>{nombreConversacion}</h2>
                <p>
                  {proyectoActual?.nombre}
                  {" · "}
                  {destinatarioId === null
                    ? "Conversación grupal"
                    : "Conversación privada"}
                </p>
              </div>

              <div className="equipo-chat-estado">
                {destinatarioId === null ? (
                  <RefreshCw size={15} />
                ) : (
                  <LockKeyhole size={15} />
                )}

                {destinatarioId === null
                  ? "Actualización automática"
                  : "Chat privado"}
              </div>
            </div>

            <div className="equipo-mensajes">
              {cargando ? (
                <div className="equipo-centro">
                  Cargando conversación...
                </div>
              ) : mensajes.length === 0 ? (
                <div className="equipo-centro">
                  <MessageCircle size={38} />
                  <h3>Aún no hay mensajes</h3>
                  <p>
                    {destinatarioId === null
                      ? "Escribe el primer mensaje para todo el equipo."
                      : `Inicia una conversación privada con ${nombreConversacion}.`}
                  </p>
                </div>
              ) : (
                mensajes.map((mensaje) => {
                  const propio =
                    mensaje.id_usuario === usuarioActualId;

                  return (
                    <div
                      key={mensaje.id_mensaje}
                      className={`equipo-mensaje ${
                        propio ? "propio" : "ajeno"
                      }`}
                    >
                      <div className="equipo-burbuja">
                        <div className="equipo-autor">
                          {propio
                            ? "Tú"
                            : mensaje.nombre_usuario}
                        </div>

                        <div className="equipo-contenido">
                          {mensaje.contenido}
                        </div>

                        <div className="equipo-hora">
                          {new Date(
                            mensaje.fecha_envio
                          ).toLocaleString("es-PE", {
                            day: "2-digit",
                            month: "2-digit",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}

              <div ref={finalRef} />
            </div>

            {error && (
              <div className="equipo-error">{error}</div>
            )}

            <form
              className="equipo-formulario"
              onSubmit={enviarMensaje}
            >
              <input
                type="text"
                placeholder={
                  destinatarioId === null
                    ? "Mensaje para todo el equipo..."
                    : `Mensaje privado para ${nombreConversacion}...`
                }
                value={texto}
                maxLength={2000}
                onChange={(evento) =>
                  setTexto(evento.target.value)
                }
                disabled={enviando || cargando}
              />

              <button
                type="submit"
                disabled={
                  enviando || cargando || !texto.trim()
                }
              >
                <Send size={18} />
                <span>
                  {enviando ? "Enviando..." : "Enviar"}
                </span>
              </button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
