
"use client";

import { useMemo, useState } from "react";
import {
  Search,
  FolderLock,
  FileText,
  FileImage,
  FileArchive,
  FileSpreadsheet,
  File,
  Paperclip,
  CalendarDays,
  HardDrive,
  LockKeyhole,
  Download,
} from "lucide-react";

type Archivo = {
  id_archivo: string;
  nombre_archivo: string;
  extension: string | null;
  tipo_mime: string | null;
  tamano_bytes: string | null;
  fecha_subida: string;
  tareas: {
    id_tarea: number;
    titulo: string;
  }[];
};

type Props = {
  archivos: Archivo[];
  nombreProyecto: string;
  idProyecto: number;
};

export default function ArchivosView({
  archivos,
  nombreProyecto,
  idProyecto,
}: Props) {
  const [busqueda, setBusqueda] = useState("");

  const archivosFiltrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();

    if (!texto) return archivos;

    return archivos.filter((archivo) => {
      const nombre = archivo.nombre_archivo.toLowerCase();

      const tareas = archivo.tareas.some((tarea) =>
        tarea.titulo.toLowerCase().includes(texto),
      );

      return nombre.includes(texto) || tareas;
    });
  }, [archivos, busqueda]);

  const espacioTotal = archivos.reduce(
    (total, archivo) =>
      total + Number(archivo.tamano_bytes ?? 0),
    0,
  );

  return (
    <section style={{ padding: "24px 0" }}>
      {/* ENCABEZADO */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 16,
          flexWrap: "wrap",
          marginBottom: 24,
        }}
      >
        <div>
          <h2 style={{ fontSize: 24, fontWeight: 700 }}>
            Mis archivos
          </h2>

          <p
            style={{
              color: "#64748b",
              marginTop: 6,
              fontSize: 14,
            }}
          >
            Evidencias que has entregado en tus tareas del proyecto{" "}
            <strong>{nombreProyecto}</strong>.
          </p>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "10px 14px",
            background: "#f1f5f9",
            borderRadius: 10,
            color: "#475569",
            fontSize: 13,
          }}
        >
          <LockKeyhole size={16} />
          Repositorio privado
        </div>
      </div>

      {/* ESTADÍSTICAS */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(180px, 1fr))",
          gap: 16,
          marginBottom: 24,
        }}
      >
        <Estadistica
          icono={<FolderLock size={21} />}
          titulo="Mis evidencias"
          valor={String(archivos.length)}
        />

        <Estadistica
          icono={<Paperclip size={21} />}
          titulo="Tareas vinculadas"
          valor={String(
            new Set(
              archivos.flatMap((archivo) =>
                archivo.tareas.map((tarea) => tarea.id_tarea),
              ),
            ).size,
          )}
        />

        <Estadistica
          icono={<HardDrive size={21} />}
          titulo="Espacio utilizado"
          valor={formatearTamano(espacioTotal)}
        />
      </div>

      {/* LISTADO */}
      <div
        style={{
          background: "#ffffff",
          border: "1px solid #e2e8f0",
          borderRadius: 14,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            padding: 20,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 14,
            borderBottom: "1px solid #e2e8f0",
          }}
        >
          <div>
            <h3 style={{ fontWeight: 700, fontSize: 17 }}>
              Evidencias guardadas
            </h3>

            <p
              style={{
                fontSize: 13,
                color: "#64748b",
                marginTop: 4,
              }}
            >
              Los archivos se guardan automáticamente
              cuando envías una tarea a revisión.
            </p>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              border: "1px solid #cbd5e1",
              borderRadius: 9,
              padding: "9px 12px",
            }}
          >
            <Search size={17} color="#64748b" />

            <input
              type="text"
              placeholder="Buscar evidencia..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              style={{
                border: "none",
                outline: "none",
                background: "transparent",
                fontSize: 13,
                minWidth: 160,
                color: "#0f172a",
              }}
            />
          </div>
        </div>

        {archivosFiltrados.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "65px 20px",
              color: "#64748b",
            }}
          >
            <FolderLock
              size={45}
              style={{
                margin: "0 auto 14px",
                opacity: 0.5,
              }}
            />

            <h3
              style={{
                fontWeight: 600,
                color: "#334155",
                marginBottom: 8,
              }}
            >
              {busqueda
                ? "No se encontraron archivos"
                : "Todavía no tienes evidencias"}
            </h3>

            <p style={{ fontSize: 14 }}>
              {busqueda
                ? "Prueba con otro nombre o tarea."
                : "Cuando envíes una tarea a revisión con archivos adjuntos, aparecerán aquí automáticamente."}
            </p>
          </div>
        ) : (
          <div>
            {archivosFiltrados.map((archivo) => (
              <div
                key={archivo.id_archivo}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  padding: "18px 20px",
                  borderBottom: "1px solid #f1f5f9",
                  flexWrap: "wrap",
                }}
              >
                <div
                  style={{
                    width: 45,
                    height: 45,
                    borderRadius: 11,
                    background: "#fef2f2",
                    color: "#b91c1c",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <IconoArchivo
                    extension={archivo.extension}
                  />
                </div>

                <div
                  style={{
                    flex: 1,
                    minWidth: 180,
                  }}
                >
                  <strong
                    style={{
                      fontSize: 14,
                      color: "#0f172a",
                      overflowWrap: "anywhere",
                    }}
                  >
                    {archivo.nombre_archivo}
                  </strong>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      flexWrap: "wrap",
                      marginTop: 7,
                      fontSize: 12,
                      color: "#64748b",
                    }}
                  >
                    <span>
                      {formatearTamano(
                        Number(archivo.tamano_bytes ?? 0),
                      )}
                    </span>

                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 4,
                      }}
                    >
                      <CalendarDays size={13} />
                      {formatearFecha(archivo.fecha_subida)}
                    </span>
                  </div>

                  {archivo.tareas.length > 0 && (
                    <div
                      style={{
                        display: "flex",
                        gap: 5,
                        alignItems: "flex-start",
                        marginTop: 9,
                        color: "#475569",
                        fontSize: 12,
                      }}
                    >
                      <Paperclip size={13} />

                      <span>
                        Origen:{" "}
                        {archivo.tareas
                          .map((tarea) => tarea.titulo)
                          .join(", ")}
                      </span>
                    </div>
                  )}
                </div>

                <div
  style={{
    display: "flex",
    alignItems: "center",
    gap: 14,
    flexWrap: "wrap",
  }}
>
  <span
    style={{
      display: "flex",
      alignItems: "center",
      gap: 5,
      color: "#64748b",
      fontSize: 12,
    }}
  >
    <LockKeyhole size={14} />
    Privado
  </span>

  <a
    href={`/api/proyectos/${idProyecto}/archivos/${archivo.id_archivo}`}
    download
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 7,
      padding: "9px 13px",
      background: "#dc2626",
      color: "#ffffff",
      borderRadius: 8,
      fontSize: 12,
      fontWeight: 600,
      textDecoration: "none",
    }}
  >
    <Download size={15} />
    Descargar
  </a>
</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <p
        style={{
          marginTop: 16,
          fontSize: 12,
          color: "#64748b",
        }}
      >
        Las evidencias de otros integrantes no aparecen
        en este repositorio.
      </p>
    </section>
  );
}

function Estadistica({
  icono,
  titulo,
  valor,
}: {
  icono: React.ReactNode;
  titulo: string;
  valor: string;
}) {
  return (
    <div
      style={{
        background: "#ffffff",
        border: "1px solid #e2e8f0",
        borderRadius: 12,
        padding: 19,
        display: "flex",
        alignItems: "center",
        gap: 14,
      }}
    >
      <div
        style={{
          background: "#fef2f2",
          color: "#b91c1c",
          borderRadius: 10,
          padding: 11,
          display: "flex",
        }}
      >
        {icono}
      </div>

      <div>
        <p style={{ fontSize: 12, color: "#64748b" }}>
          {titulo}
        </p>

        <strong
          style={{
            fontSize: 22,
            color: "#0f172a",
          }}
        >
          {valor}
        </strong>
      </div>
    </div>
  );
}

function IconoArchivo({
  extension,
}: {
  extension: string | null;
}) {
  const ext = extension?.toLowerCase();

  if (["png", "jpg", "jpeg", "webp"].includes(ext ?? "")) {
    return <FileImage size={23} />;
  }

  if (["xls", "xlsx"].includes(ext ?? "")) {
    return <FileSpreadsheet size={23} />;
  }

  if (ext === "zip") {
    return <FileArchive size={23} />;
  }

  if (["pdf", "doc", "docx", "txt"].includes(ext ?? "")) {
    return <FileText size={23} />;
  }

  return <File size={23} />;
}

function formatearTamano(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatearFecha(fecha: string) {
  return new Intl.DateTimeFormat("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(fecha));
}
