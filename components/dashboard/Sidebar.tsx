"use client";

import {
  LayoutDashboard,
  FolderKanban,
  Users,
  ChartNoAxesCombined,
  Settings,
  LogOut,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";

type SidebarProps = {
  usuario: {
    nombre_completo: string;
    email: string;
    foto_perfil: string | null;
  };
};

const menu = [
  {
    nombre: "Dashboard",
    href: "/dashboard",
    icono: LayoutDashboard,
  },
  {
    nombre: "Proyectos",
    href: "/proyectos",
    icono: FolderKanban,
  },
  {
    nombre: "Equipo",
    href: "/equipo",
    icono: Users,
  },
  {
    nombre: "Reportes",
    href: "/reportes",
    icono: ChartNoAxesCombined,
  },
  {
    nombre: "Configuración",
    href: "/configuracion",
    icono: Settings,
  },
];

export default function Sidebar({ usuario }: SidebarProps) {
  const pathname = usePathname();

  const router = useRouter();

  const cerrarSesion = async () => {
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        console.error("No se pudo cerrar la sesión");
        return;
      }

      router.push("/login");
      router.refresh();
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
    }
  };

  return (
    <aside className="dashboard-sidebar">
      <div className="sidebar-brand">
        <img src="/techsolutions.png" alt="LIRA" />

        <div>
          <strong>TechSolutions</strong>
          <span>Perú S.A.C.</span>
        </div>
      </div>

      <nav className="sidebar-menu">
        {menu.map((item) => {
          const Icon = item.icono;

          const activo =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));

          return (
            <Link
              href={item.href}
              key={item.href}
              className={`sidebar-item ${activo ? "active" : ""}`}
            >
              <Icon size={21} />
              <span>{item.nombre}</span>
            </Link>
          );
        })}
      </nav>

      <div className="sidebar-user">
        <div className="sidebar-user-info">
          <div className="sidebar-avatar">
            {usuario.foto_perfil ? (
              <img src={usuario.foto_perfil} alt={usuario.nombre_completo} />
            ) : (
              usuario.nombre_completo.charAt(0).toUpperCase()
            )}
          </div>

          <div>
            <strong>{usuario.nombre_completo}</strong>
            <span>{usuario.email}</span>
          </div>
        </div>

        <button
          className="sidebar-logout"
          type="button"
          title="Cerrar sesión"
          onClick={cerrarSesion}
        >
          <LogOut size={21} />
        </button>
      </div>
    </aside>
  );
}
