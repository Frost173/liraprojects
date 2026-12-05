"use client";

import { Menu, X, UserRound } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const router = useRouter();

  /*
  ============================================================
  IR A INICIAR SESIÓN
  ============================================================
  */
  const goToLogin = () => {
    setMenuOpen(false);

    router.push("/login?mode=login");
  };

  /*
  ============================================================
  IR A REGISTRARSE
  ============================================================
  */
  const goToRegister = () => {
    setMenuOpen(false);

    router.push("/login?mode=register");
  };

  return (
    <header className="navbar">
      <nav className="nav-container">
        {/* ==================================================
            LOGO
        ================================================== */}

        <a href="#inicio" className="logo" onClick={() => setMenuOpen(false)}>
          <div className="logo-symbol">L</div>

          <span>LIRA</span>
        </a>

        {/* ==================================================
            NAVEGACIÓN DESKTOP
        ================================================== */}

        <div className="nav-links">
          <a href="#inicio">Inicio</a>

          <a href="#caracteristicas">Características</a>

          <a href="#soluciones">Soluciones</a>

          <a href="#precios">Precios</a>

          <a href="#recursos">Recursos</a>
        </div>

        {/* ==================================================
            BOTONES DESKTOP
        ================================================== */}

        <div className="nav-actions">
          <button type="button" className="login-button" onClick={goToLogin}>
            Iniciar Sesión
          </button>

          <button
            type="button"
            className="register-button"
            onClick={goToRegister}
          >
            Registrarse
            <UserRound size={16} />
          </button>
        </div>

        {/* ==================================================
            BOTÓN HAMBURGUESA
        ================================================== */}

        <button
          type="button"
          className="menu-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
        >
          {menuOpen ? <X size={25} /> : <Menu size={25} />}
        </button>
      </nav>

      {/* ====================================================
          MENÚ MÓVIL
      ===================================================== */}

      {menuOpen && (
        <div className="mobile-menu">
          <a href="#inicio" onClick={() => setMenuOpen(false)}>
            Inicio
          </a>

          <a href="#caracteristicas" onClick={() => setMenuOpen(false)}>
            Características
          </a>

          <a href="#soluciones" onClick={() => setMenuOpen(false)}>
            Soluciones
          </a>

          <a href="#precios" onClick={() => setMenuOpen(false)}>
            Precios
          </a>

          <a href="#recursos" onClick={() => setMenuOpen(false)}>
            Recursos
          </a>

          {/* =========================
              BOTONES MÓVILES
          ========================== */}

          <div className="mobile-actions">
            <button type="button" className="login-button" onClick={goToLogin}>
              Iniciar Sesión
            </button>

            <button
              type="button"
              className="register-button"
              onClick={goToRegister}
            >
              Registrarse
              <UserRound size={16} />
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
