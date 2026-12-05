"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  User,
  Phone,
  Mail,
  Lock,
  Eye,
  EyeOff,
  UserRound,
  CheckSquare,
  BarChart3,
  Users,
  ListChecks,
} from "lucide-react";

type AuthMode = "login" | "register";

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginContent />
    </Suspense>
  );
}

function LoginContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [mode, setMode] = useState<AuthMode>("login");

  useEffect(() => {
    const urlMode = searchParams.get("mode");

    if (urlMode === "register") {
      setMode("register");
    } else {
      setMode("login");
    }
  }, [searchParams]);

  const changeMode = (newMode: AuthMode) => {
    setMode(newMode);

    router.push(`/login?mode=${newMode}`, { scroll: false });
  };

  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [rememberMe, setRememberMe] = useState(false);

  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  const [registerLoading, setRegisterLoading] = useState(false);
  const [registerError, setRegisterError] = useState("");
  const [registerSuccess, setRegisterSuccess] = useState("");

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setLoginError("");

    const form = e.currentTarget;

    const email = (
      form.elements.namedItem("login_email") as HTMLInputElement
    ).value.trim();

    const password = (
      form.elements.namedItem("login_password") as HTMLInputElement
    ).value;

    try {
      setLoginLoading(true);

      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
          rememberMe,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setLoginError(data.message || "No se pudo iniciar sesión.");
        return;
      }

      router.push("/dashboard");
    } catch (error) {
      console.error("Error al iniciar sesión:", error);

      setLoginError(
        "No se pudo conectar con el servidor. Inténtalo nuevamente.",
      );
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setRegisterError("");
    setRegisterSuccess("");

    const form = e.currentTarget;

    const nombreCompleto = (
      form.elements.namedItem("nombre_completo") as HTMLInputElement
    ).value.trim();

    const email = (
      form.elements.namedItem("email") as HTMLInputElement
    ).value.trim();

    const dni = (
      form.elements.namedItem("dni") as HTMLInputElement
    ).value.trim();

    const telefono = (
      form.elements.namedItem("telefono") as HTMLInputElement
    ).value.trim();

    const password = (form.elements.namedItem("password") as HTMLInputElement)
      .value;

    const confirmarPassword = (
      form.elements.namedItem("confirmar_password") as HTMLInputElement
    ).value;

    if (password !== confirmarPassword) {
      setRegisterError("Las contraseñas no coinciden.");
      return;
    }

    try {
      setRegisterLoading(true);

      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nombre_completo: nombreCompleto,
          email,
          dni,
          telefono,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setRegisterError(data.message || "No se pudo crear la cuenta.");
        return;
      }

      setRegisterSuccess("Cuenta creada correctamente.");

      form.reset();

      setTimeout(() => {
        changeMode("login");
      }, 1500);
    } catch (error) {
      console.error("Error al registrar:", error);

      setRegisterError(
        "No se pudo conectar con el servidor. Inténtalo nuevamente.",
      );
    } finally {
      setRegisterLoading(false);
    }
  };

  return (
    <main className={`auth-page ${mode === "register" ? "is-register" : ""}`}>
      {/* =====================================================
          PANEL DE FORMULARIO
      ====================================================== */}
      <section className="auth-form-panel">
        <div className="auth-form-inner">
          {/* =========================
              LOGIN
          ========================== */}
          <div
            className={`auth-form auth-login-form ${
              mode === "login" ? "active" : ""
            }`}
          >
            <div className="auth-header">
              <h1>Iniciar Sesión</h1>

              <p>
                Bienvenido de vuelta <span>👋</span>
              </p>
            </div>

            <form onSubmit={handleLogin}>
              {/* EMAIL */}
              <div className="form-group">
                <label htmlFor="login-email">Email</label>

                <div className="input-wrapper">
                  <Mail size={20} />

                  <input
                    id="login-email"
                    name="login_email"
                    type="email"
                    placeholder="Ingrese su correo electrónico"
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              {/* CONTRASEÑA */}
              <div className="form-group">
                <label htmlFor="login-password">Contraseña</label>

                <div className="input-wrapper">
                  <Lock size={20} />

                  <input
                    id="login-password"
                    name="login_password"
                    type={showLoginPassword ? "text" : "password"}
                    placeholder="Ingrese una contraseña"
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                    aria-label={
                      showLoginPassword
                        ? "Ocultar contraseña"
                        : "Mostrar contraseña"
                    }
                  >
                    {showLoginPassword ? (
                      <Eye size={21} />
                    ) : (
                      <EyeOff size={21} />
                    )}
                  </button>
                </div>
              </div>

              {/* OPCIONES */}
              <div className="login-options">
                <label className="remember-me">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />

                  <span>Recordarme</span>
                </label>

                <button
                  type="button"
                  className="forgot-password"
                  onClick={() => router.push("/recuperar-contrasena")}
                >
                  ¿Olvidaste tu contraseña?
                </button>
              </div>

              {/* BOTÓN */}
              {loginError && (
                <p
                  style={{
                    color: "#dc2626",
                    fontSize: "14px",
                    marginBottom: "12px",
                  }}
                >
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                className="auth-main-button"
                disabled={loginLoading}
              >
                {loginLoading ? "Iniciando sesión..." : "Iniciar Sesión"}
              </button>

              {/* REGISTRO */}
              <p className="switch-text">
                ¿No tienes cuenta?{" "}
                <button type="button" onClick={() => changeMode("register")}>
                  Regístrate
                </button>
              </p>
            </form>
          </div>

          {/* =========================
              REGISTRO
          ========================== */}
          <div
            className={`auth-form auth-register-form ${
              mode === "register" ? "active" : ""
            }`}
          >
            <div className="auth-header register-header">
              <h1>Regístrate</h1>

              <p>
                ¿Ya tienes una cuenta?{" "}
                <button type="button" onClick={() => changeMode("login")}>
                  Inicia Sesión
                </button>
              </p>
            </div>

            <form onSubmit={handleRegister}>
              {/* NOMBRE */}
              <div className="form-group">
                <label htmlFor="register-name">Nombre Completo</label>

                <div className="input-wrapper">
                  <UserRound size={20} />

                  <input
                    id="register-name"
                    name="nombre_completo"
                    type="text"
                    placeholder="Ingrese su nombre completo"
                    autoComplete="name"
                    required
                  />
                </div>
              </div>

              {/* EMAIL */}
              <div className="form-group">
                <label htmlFor="register-email">Email</label>

                <div className="input-wrapper">
                  <Mail size={20} />

                  <input
                    id="register-email"
                    name="email"
                    type="email"
                    placeholder="Ingrese su correo electrónico"
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              {/* CONFIRMAR EMAIL */}
              <div className="register-row">
                <div className="form-group">
                  <label htmlFor="dni">DNI</label>

                  <div className="input-wrapper">
                    <User size={18} className="input-icon" />

                    <input
                      id="dni"
                      name="dni"
                      type="text"
                      inputMode="numeric"
                      maxLength={8}
                      placeholder="Ingresa tu DNI"
                      required
                      pattern="[0-9]{8}"
                      title="El DNI debe contener 8 dígitos"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="telefono">Teléfono</label>

                  <div className="input-wrapper">
                    <Phone size={18} className="input-icon" />

                    <input
                      id="telefono"
                      name="telefono"
                      type="tel"
                      inputMode="numeric"
                      maxLength={9}
                      placeholder="Ingresa tu teléfono"
                      required
                      pattern="[0-9]{9}"
                      title="El teléfono debe contener 9 dígitos"
                    />
                  </div>
                </div>
              </div>

              {/* CONTRASEÑA */}
              <div className="form-group">
                <label htmlFor="register-password">Contraseña</label>

                <div className="input-wrapper">
                  <Lock size={20} />

                  <input
                    id="register-password"
                    name="password"
                    type={showRegisterPassword ? "text" : "password"}
                    placeholder="Ingrese una contraseña"
                    autoComplete="new-password"
                    minLength={8}
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() =>
                      setShowRegisterPassword(!showRegisterPassword)
                    }
                    aria-label={
                      showRegisterPassword
                        ? "Ocultar contraseña"
                        : "Mostrar contraseña"
                    }
                  >
                    {showRegisterPassword ? (
                      <Eye size={21} />
                    ) : (
                      <EyeOff size={21} />
                    )}
                  </button>
                </div>
              </div>

              {/* CONFIRMAR CONTRASEÑA */}
              <div className="form-group">
                <label htmlFor="register-confirm-password">
                  Confirmar Contraseña
                </label>

                <div className="input-wrapper">
                  <Lock size={20} />

                  <input
                    id="register-confirm-password"
                    name="confirmar_password"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Vuelva a ingresar la contraseña"
                    autoComplete="new-password"
                    minLength={8}
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={
                      showConfirmPassword
                        ? "Ocultar contraseña"
                        : "Mostrar contraseña"
                    }
                  >
                    {showConfirmPassword ? (
                      <Eye size={21} />
                    ) : (
                      <EyeOff size={21} />
                    )}
                  </button>
                </div>
              </div>

              {/* MENSAJES */}
              {registerError && (
                <p
                  style={{
                    color: "#dc2626",
                    fontSize: "14px",
                    marginBottom: "12px",
                  }}
                >
                  {registerError}
                </p>
              )}

              {registerSuccess && (
                <p
                  style={{
                    color: "#16a34a",
                    fontSize: "14px",
                    marginBottom: "12px",
                  }}
                >
                  {registerSuccess}
                </p>
              )}

              {/* BOTÓN */}
              <button
                type="submit"
                className="auth-main-button"
                disabled={registerLoading}
              >
                {registerLoading ? "Creando cuenta..." : "Crear Cuenta"}
              </button>

              {/* TÉRMINOS */}
              <p className="terms-text">
                Al registrarte, aceptas nuestros{" "}
                <button type="button">Términos de Uso</button> <br />y reconoces
                haber leído nuestra{" "}
                <button type="button">Política de Privacidad</button>
              </p>
            </form>
          </div>
        </div>
      </section>

      {/* =====================================================
          PANEL VISUAL
      ====================================================== */}
      <section className="auth-visual-panel">
        <div className="visual-content">
          {/* LOGO */}
          <div className="auth-brand">
            <img src="/logo-lira.png" className="auth-logo" alt="LIRA" />
          </div>

          {/* TEXTO */}
          <div className="visual-intro">
            <h2>
              {mode === "login" ? (
                <>
                  Crea tu <span>cuenta</span>
                </>
              ) : (
                <>
                  Crece con tu <span>equipo</span>
                </>
              )}
            </h2>

            <p>
              Únete a cientos de equipos que ya están creciendo y organizando su
              trabajo con LIRA.
            </p>
          </div>

          {/* ILUSTRACIÓN */}
          <SecurityIllustration />
        </div>
      </section>
    </main>
  );
}

/* ============================================================
   ILUSTRACIÓN
============================================================ */

function SecurityIllustration() {
  return (
    <div className="login-visual">
      {/* Círculo */}
      <div className="visual-circle"></div>

      {/* Escudo */}
      <div className="main-shield">
        <UserRound size={90} strokeWidth={1.6} />
      </div>

      {/* Tarjeta estadísticas */}
      <div className="floating-card card-chart">
        <BarChart3 size={34} />
      </div>

      {/* Tarjeta equipo */}
      <div className="floating-card card-team">
        <Users size={34} />
      </div>

      {/* Tarjeta check */}
      <div className="floating-card card-check">
        <CheckSquare size={34} />
      </div>

      {/* Tarjeta lista */}
      <div className="floating-card card-list">
        <ListChecks size={34} />
      </div>

      {/* Puntos */}
      <span className="visual-dot dot-one"></span>
      <span className="visual-dot dot-two"></span>
      <span className="visual-dot dot-three"></span>
      <span className="visual-dot dot-four"></span>
    </div>
  );
}
