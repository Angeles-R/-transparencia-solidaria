
import { useEffect, useState } from "react";
import Login from "./pages/Login";
import { obtenerUsuario, cerrarSesion } from "./services/api";
import Dashboard from "./pages/Dashboard";

export default function App() {
  const [usuario, setUsuario] = useState(null);
  const [verificando, setVerificando] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      setVerificando(false);
      return;
    }

    obtenerUsuario()
      .then((respuesta) => {
        setUsuario(respuesta.usuario);
      })
      .catch(() => {
        cerrarSesion();
        setUsuario(null);
      })
      .finally(() => {
        setVerificando(false);
      });
  }, []);

  if (verificando) {
    return (
      <div className="loading-screen">
        Verificando sesión...
      </div>
    );
  }

  if (!usuario) {
    return <Login onLogin={setUsuario} />;
  }

  return (
  <Dashboard
    usuario={usuario}
    onLogout={() => {
      cerrarSesion();
      setUsuario(null);
    }}
  />
);
}
