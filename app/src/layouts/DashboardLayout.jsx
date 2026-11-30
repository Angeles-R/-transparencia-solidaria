
import {
  LayoutDashboard,
  Users,
  HandHeart,
  Package,
  Warehouse,
  HeartHandshake,
  Truck,
  UserCog,
  LogOut,
  ShieldCheck,
} from "lucide-react";

import WalletConnection from "../components/WalletConnection";

const gruposMenu = [
  {
    titulo: "GENERAL",
    opciones: [
      { nombre: "Panel principal", icono: LayoutDashboard },
    ],
  },
  {
    titulo: "OPERACIONES",
    opciones: [
      { nombre: "Donantes", icono: Users },
      { nombre: "Donaciones", icono: HandHeart },
      { nombre: "Beneficiarios", icono: HeartHandshake },
      { nombre: "Entregas", icono: Truck },
    ],
  },
  {
    titulo: "LOGÍSTICA",
    opciones: [
      { nombre: "Productos", icono: Package },
      { nombre: "Inventario", icono: Warehouse },
    ],
  },
  {
    titulo: "SISTEMA",
    opciones: [
      { nombre: "Usuarios", icono: UserCog, soloAdmin: true },
    ],
  },
];

export default function DashboardLayout({
  usuario,
  onLogout,
  seccionActiva,
  onCambiarSeccion,
  children,
}) {
  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-logo">
            <ShieldCheck size={27} />
          </div>

          <div>
            <h2>Transparencia</h2>
            <span>Solidaria</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {gruposMenu.map((grupo) => {
            const opcionesVisibles = grupo.opciones.filter(
              (opcion) =>
                !opcion.soloAdmin || usuario?.rol === "admin"
            );

            if (opcionesVisibles.length === 0) return null;

            return (
              <div className="sidebar-group" key={grupo.titulo}>
                <div className="sidebar-section-title">
                  {grupo.titulo}
                </div>

                {opcionesVisibles.map((opcion) => {
                  const Icono = opcion.icono;

                  return (
                    <button
                      key={opcion.nombre}
                      type="button"
                      className={`sidebar-link ${
                        seccionActiva === opcion.nombre ? "active" : ""
                      }`}
                      onClick={() => onCambiarSeccion(opcion.nombre)}
                    >
                      <Icono size={19} />
                      <span>{opcion.nombre}</span>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="user-avatar">
              {usuario?.nombre?.charAt(0).toUpperCase() || "U"}
            </div>

            <div className="user-info">
              <strong>{usuario?.nombre || "Usuario"}</strong>
              <span>{usuario?.rol || "Sin rol"}</span>
            </div>
          </div>

          <button
            type="button"
            className="logout-button"
            onClick={onLogout}
          >
            <LogOut size={18} />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div className="dashboard-header-title">
            <h1>{seccionActiva}</h1>
            <p>
              Plataforma de gestión de donaciones y apoyos comunitarios
            </p>
          </div>

          <WalletConnection />
        </header>

        <section className="dashboard-content">
          {children}
        </section>
      </main>
    </div>
  );
}

