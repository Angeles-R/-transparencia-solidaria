
import { useState } from "react";
import { iniciarSesion } from "../services/api";
import { ShieldCheck, Eye, EyeOff, LockKeyhole } from "lucide-react";

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  async function manejarLogin(e) {
    e.preventDefault();
    setError("");
    setCargando(true);

    try {
      const respuesta = await iniciarSesion(email.trim(), password);

      if (!respuesta.token || !respuesta.usuario) {
        throw new Error("Respuesta de inicio de sesión inválida");
      }

      localStorage.setItem("token", respuesta.token);
      localStorage.setItem(
        "usuario",
        JSON.stringify(respuesta.usuario)
      );

      onLogin(respuesta.usuario);
    } catch (err) {
      setError(err.message || "No fue posible iniciar sesión");
    } finally {
      setCargando(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="login-logo">
          <ShieldCheck size={42} />
        </div>

        <h1>Transparencia Solidaria</h1>

        <p className="login-subtitle">
          Plataforma de gestión de donaciones y apoyos comunitarios
        </p>

        <div className="login-divider" />

        <h2>Bienvenido</h2>
        <p className="login-description">
          Ingresa tus credenciales para continuar
        </p>

        <form onSubmit={manejarLogin}>
          <label htmlFor="email">Correo electrónico</label>
          <input
            id="email"
            type="email"
            placeholder="usuario@ejemplo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
            required
          />

          <label htmlFor="password">Contraseña</label>

          <div className="password-container">
            <LockKeyhole size={18} />

            <input
              id="password"
              type={mostrarPassword ? "text" : "password"}
              placeholder="Ingresa tu contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() => setMostrarPassword(!mostrarPassword)}
              aria-label={mostrarPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
            >
              {mostrarPassword ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>

          {error && (
            <div className="login-error" role="alert">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="login-button"
            disabled={cargando}
          >
            {cargando ? "Verificando..." : "Iniciar sesión"}
          </button>
        </form>

        <p className="login-footer">
          Sistema de gestión y transparencia comunitaria
        </p>
      </section>
    </main>
  );
}

