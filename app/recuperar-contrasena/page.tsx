"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Mail,
  User,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  ShieldCheck,
  UserRound,
  CheckSquare,
  BarChart3,
  Users,
  ListChecks,
} from "lucide-react";

export default function RecuperarContrasenaPage() {
  return (
    <Suspense fallback={null}>
      <RecuperarContrasenaContent />
    </Suspense>
  );
}

function RecuperarContrasenaContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const token = searchParams.get("token")?.trim() ?? "";
  const esModoRestablecer = token.length > 0;

  // Estado paso 1: verificar identidad (correo + DNI + teléfono)
  const [email, setEmail] = useState("");
  const [dni, setDni] = useState("");
  const [telefono, setTelefono] = useState("");
  const [verificandoDatos, setVerificandoDatos] = useState(false);
  const [errorVerificacion, setErrorVerificacion] = useState("");

  // Estado paso 2: validar token y cambiar contraseña
  const [validandoToken, setValidandoToken] = useState(esModoRestablecer);
  const [tokenValido, setTokenValido] = useState(false);
  const [errorToken, setErrorToken] = useState("");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [guardandoPassword, setGuardandoPassword] = useState(false);
  const [errorReset, setErrorReset] = useState("");
  const [mensajeReset, setMensajeReset] = useState("");

  useEffect(() => {
    if (!esModoRestablecer) {
      setValidandoToken(false);
      setTokenValido(false);
      setErrorToken("");
      return;
    }

    let activo = true;

    async function verificarToken() {
      setValidandoToken(true);
      setErrorToken("");

      try {
        const res = await fetch(
          `/api/auth/restablecer?token=${encodeURIComponent(token)}`,
        );
        const data = await res.json();

        if (!activo) return;

        if (!res.ok || !data.ok) {
          setTokenValido(false);
          setErrorToken(
            data.message ||
              "La sesión de recuperación es inválida o ha expirado.",
          );
        } else {
          setTokenValido(true);
        }
      } catch {
        if (!activo) return;
        setTokenValido(false);
        setErrorToken(
          "No se pudo verificar la sesión de recuperación. Inténtalo nuevamente.",
        );
      } finally {
        if (activo) {
          setValidandoToken(false);
        }
      }
    }

    verificarToken();

    return () => {
      activo = false;
    };
  }, [esModoRestablecer, token]);

  async function handleVerificarIdentidad(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorVerificacion("");

    try {
      setVerificandoDatos(true);

      const response = await fetch("/api/auth/recuperar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          dni: dni.trim(),
          telefono: telefono.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.token) {
        setErrorVerificacion(
          data.message || "No se pudieron verificar los datos ingresados.",
        );
        return;
      }

      router.push(
        `/recuperar-contrasena?token=${encodeURIComponent(data.token)}`,
      );
    } catch {
      setErrorVerificacion(
        "No se pudo conectar con el servidor. Inténtalo nuevamente.",
      );
    } finally {
      setVerificandoDatos(false);
    }
  }

  async function handleRestablecerPassword(
    e: React.FormEvent<HTMLFormElement>,
  ) {
    e.preventDefault();
    setErrorReset("");
    setMensajeReset("");

    if (password.length < 8) {
      setErrorReset("La contraseña debe tener al menos 8 caracteres.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorReset("Las contraseñas no coinciden.");
      return;
    }

    try {
      setGuardandoPassword(true);

      const response = await fetch("/api/auth/restablecer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setErrorReset(
          data.message || "No se pudo restablecer la contraseña.",
        );
        return;
      }

      setMensajeReset(
        data.message ||
          "Tu contraseña se actualizó correctamente. Redirigiendo...",
      );
      setPassword("");
      setConfirmPassword("");

      setTimeout(() => {
        router.push("/login");
      }, 2000);
    } catch {
      setErrorReset(
        "No se pudo conectar con el servidor. Inténtalo nuevamente.",
      );
    } finally {
      setGuardandoPassword(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-form-panel">
        <div className="auth-form-inner">
          <div className="auth-form active">
            <div style={{ marginBottom: "18px" }}>
              <Link
                href="/login"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  fontSize: "14px",
                  fontWeight: 500,
                  color: "#6b7280",
                  textDecoration: "none",
                }}
              >
                <ArrowLeft size={16} />
                Volver a Iniciar Sesión
              </Link>
            </div>

            {!esModoRestablecer ? (
              <>
                <div className="auth-header">
                  <h1>Recuperar Contraseña</h1>
                  <p>
                    Verifica tus datos registrados para poder crear una nueva
                    contraseña.
                  </p>
                </div>

                <form onSubmit={handleVerificarIdentidad}>
                  <div className="form-group">
                    <label htmlFor="recover-email">Correo electrónico</label>
                    <div className="input-wrapper">
                      <Mail size={20} />
                      <input
                        id="recover-email"
                        name="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Ingrese su correo electrónico"
                        autoComplete="email"
                        required
                      />
                    </div>
                  </div>

                  <div className="register-row">
                    <div className="form-group">
                      <label htmlFor="recover-dni">DNI</label>
                      <div className="input-wrapper">
                        <User size={18} className="input-icon" />
                        <input
                          id="recover-dni"
                          name="dni"
                          type="text"
                          inputMode="numeric"
                          maxLength={8}
                          value={dni}
                          onChange={(e) => setDni(e.target.value)}
                          placeholder="Ingresa tu DNI"
                          pattern="[0-9]{8}"
                          title="El DNI debe contener 8 dígitos"
                          required
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label htmlFor="recover-telefono">Teléfono</label>
                      <div className="input-wrapper">
                        <Phone size={18} className="input-icon" />
                        <input
                          id="recover-telefono"
                          name="telefono"
                          type="tel"
                          inputMode="numeric"
                          maxLength={9}
                          value={telefono}
                          onChange={(e) => setTelefono(e.target.value)}
                          placeholder="Ingresa tu teléfono"
                          pattern="[0-9]{9}"
                          title="El teléfono debe contener 9 dígitos"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  {errorVerificacion && (
                    <p
                      style={{
                        color: "#dc2626",
                        fontSize: "14px",
                        marginBottom: "12px",
                      }}
                    >
                      {errorVerificacion}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="auth-main-button"
                    disabled={verificandoDatos}
                  >
                    {verificandoDatos
                      ? "Verificando datos..."
                      : "Verificar identidad"}
                  </button>
                </form>
              </>
            ) : (
              <>
                <div className="auth-header">
                  <h1>Nueva Contraseña</h1>
                  <p>Crea una nueva contraseña segura para tu cuenta.</p>
                </div>

                {validandoToken ? (
                  <p style={{ fontSize: "15px", color: "#6b7280" }}>
                    Verificando solicitud de recuperación...
                  </p>
                ) : !tokenValido ? (
                  <div>
                    <div
                      style={{
                        backgroundColor: "#fef2f2",
                        border: "1px solid #fecaca",
                        color: "#b91c1c",
                        borderRadius: "8px",
                        padding: "14px 16px",
                        fontSize: "14px",
                        marginBottom: "20px",
                      }}
                    >
                      {errorToken}
                    </div>

                    <button
                      type="button"
                      className="auth-main-button"
                      onClick={() => router.push("/recuperar-contrasena")}
                    >
                      Volver a verificar mis datos
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleRestablecerPassword}>
                    <div className="form-group">
                      <label htmlFor="new-password">Nueva Contraseña</label>
                      <div className="input-wrapper">
                        <Lock size={20} />
                        <input
                          id="new-password"
                          name="password"
                          type={showPassword ? "text" : "password"}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Mínimo 8 caracteres"
                          autoComplete="new-password"
                          minLength={8}
                          required
                        />
                        <button
                          type="button"
                          className="password-toggle"
                          onClick={() => setShowPassword(!showPassword)}
                          aria-label={
                            showPassword
                              ? "Ocultar contraseña"
                              : "Mostrar contraseña"
                          }
                        >
                          {showPassword ? (
                            <Eye size={21} />
                          ) : (
                            <EyeOff size={21} />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="form-group">
                      <label htmlFor="confirm-new-password">
                        Confirmar Nueva Contraseña
                      </label>
                      <div className="input-wrapper">
                        <Lock size={20} />
                        <input
                          id="confirm-new-password"
                          name="confirm_password"
                          type={showConfirmPassword ? "text" : "password"}
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Vuelva a ingresar la contraseña"
                          autoComplete="new-password"
                          minLength={8}
                          required
                        />
                        <button
                          type="button"
                          className="password-toggle"
                          onClick={() =>
                            setShowConfirmPassword(!showConfirmPassword)
                          }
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

                    {errorReset && (
                      <p
                        style={{
                          color: "#dc2626",
                          fontSize: "14px",
                          marginBottom: "12px",
                        }}
                      >
                        {errorReset}
                      </p>
                    )}

                    {mensajeReset && (
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                          backgroundColor: "#f0fdf4",
                          border: "1px solid #bbf7d0",
                          color: "#166534",
                          borderRadius: "8px",
                          padding: "12px 14px",
                          fontSize: "14px",
                          marginBottom: "16px",
                        }}
                      >
                        <ShieldCheck size={18} />
                        <span>{mensajeReset}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      className="auth-main-button"
                      disabled={guardandoPassword || Boolean(mensajeReset)}
                    >
                      {guardandoPassword
                        ? "Guardando contraseña..."
                        : "Guardar nueva contraseña"}
                    </button>
                  </form>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      <section className="auth-visual-panel">
        <div className="visual-content">
          <div className="auth-brand">
            <img src="/logo-lira.png" className="auth-logo" alt="LIRA" />
          </div>

          <div className="visual-intro">
            <h2>
              Recupera tu <span>acceso</span>
            </h2>

            <p>
              Valida tu identidad con tus datos registrados para restablecer tu
              contraseña y volver a trabajar con tu equipo.
            </p>
          </div>

          <div className="login-visual">
            <div className="visual-circle"></div>
            <div className="main-shield">
              <UserRound size={90} strokeWidth={1.6} />
            </div>
            <div className="floating-card card-chart">
              <BarChart3 size={34} />
            </div>
            <div className="floating-card card-team">
              <Users size={34} />
            </div>
            <div className="floating-card card-check">
              <CheckSquare size={34} />
            </div>
            <div className="floating-card card-list">
              <ListChecks size={34} />
            </div>
            <span className="visual-dot dot-one"></span>
            <span className="visual-dot dot-two"></span>
            <span className="visual-dot dot-three"></span>
            <span className="visual-dot dot-four"></span>
          </div>
        </div>
      </section>
    </main>
  );
}
