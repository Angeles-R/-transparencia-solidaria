

import { useCallback, useEffect, useState } from "react";
import {
  Users,
  HeartHandshake,
  Package,
  HandHeart,
  ArrowLeftRight,
  RefreshCw,
  Wallet,
  ArrowDownToLine,
  ArrowUpFromLine,
  Clock,
  AlertCircle,
} from "lucide-react";

import DashboardLayout from "../layouts/DashboardLayout";
import Donantes from "./Donantes";
import Donaciones from "./Donaciones";
import Productos from "./Productos";
import Beneficiarios from "./Beneficiarios";
import Inventario from "./Inventario";
import Entregas from "./Entregas";
import { apiFetch } from "../services/api";

const tarjetas = [
  {
    clave: "donantesActivos",
    titulo: "Donantes activos",
    icono: Users,
    color: "azul",
  },
  {
    clave: "donacionesRegistradas",
    titulo: "Donaciones recibidas",
    icono: HeartHandshake,
    color: "verde",
  },
  {
    clave: "productosActivos",
    titulo: "Productos activos",
    icono: Package,
    color: "naranja",
  },
  {
    clave: "beneficiariosActivos",
    titulo: "Beneficiarios activos",
    icono: HandHeart,
    color: "morado",
  },
  {
    clave: "movimientosInventario",
    titulo: "Movimientos de inventario",
    icono: ArrowLeftRight,
    color: "azul",
  },
];

function formatoFecha(fecha) {
  return new Intl.DateTimeFormat("es-MX", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(fecha));
}

function iconoActividad(tipo) {
  if (tipo === "donacion") return HeartHandshake;
  if (tipo === "entrega") return HandHeart;
  if (tipo === "inventario") return Package;
  return Clock;
}

function etiquetaActividad(tipo, descripcion) {
  if (tipo === "donacion") return "Donación";
  if (tipo === "entrega") return "Entrega";
  if (tipo === "inventario") {
    return descripcion.toLowerCase().startsWith("entrada")
      ? "Entrada de inventario"
      : "Salida de inventario";
  }
  return tipo;
}

export default function Dashboard({ usuario, onLogout }) {
  const [seccionActiva, setSeccionActiva] = useState("Panel principal");
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const cargarDashboard = useCallback(async () => {
    try {
      setCargando(true);
      setError("");

      const respuesta = await apiFetch("/dashboard");

      setDatos(respuesta);
    } catch (err) {
      setError(err.message || "No fue posible cargar el dashboard.");
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarDashboard();
  }, [cargarDashboard]);

  const indicadores = datos?.indicadores;

  return (
    <DashboardLayout
      usuario={usuario}
      onLogout={onLogout}
      seccionActiva={seccionActiva}
      onCambiarSeccion={setSeccionActiva}
    >
      {seccionActiva === "Panel principal" && (
        <div className="dashboard-overview">
          <div className="overview-heading">
            <div>
              <span className="overview-eyebrow">
                TRANSPARENCIA Y GESTIÓN
              </span>
              <h2>Panel principal</h2>
              <p>
                Resumen general de donaciones y apoyos comunitarios.
              </p>
            </div>

            <button
              className="refresh-button"
              onClick={cargarDashboard}
              disabled={cargando}
            >
              <RefreshCw size={17} className={cargando ? "spinning" : ""} />
              Actualizar
            </button>
          </div>

          {error && (
            <div className="dashboard-error">
              <AlertCircle size={20} />
              <span>{error}</span>
              <button onClick={cargarDashboard}>Reintentar</button>
            </div>
          )}

          <div className="dashboard-section-heading">
            <h3>Indicadores generales</h3>
            <span>Datos de la plataforma</span>
          </div>

          <div className="stats-grid">
            {tarjetas.map((tarjeta) => {
              const Icono = tarjeta.icono;

              return (
                <article
                  className="stat-card"
                  key={tarjeta.clave}
                >
                  <div className={`stat-icon ${tarjeta.color}`}>
                    <Icono size={23} />
                  </div>

                  <div className="stat-information">
                    <span>{tarjeta.titulo}</span>
                    <strong>
                      {cargando
                        ? "..."
                        : Number(indicadores?.[tarjeta.clave] ?? 0).toLocaleString("es-MX")}
                    </strong>
                  </div>
                </article>
              );
            })}

            <article className="stat-card donation-total-card">
              <div className="stat-icon verde">
                <Wallet size={23} />
              </div>

              <div className="stat-information">
                <span>Monto de donaciones recibidas</span>
                <strong>
                  {cargando
                    ? "..."
                    : Number(indicadores?.montoDonaciones ?? 0).toLocaleString(
                        "es-MX",
                        {
                          style: "currency",
                          currency: "MXN",
                        }
                      )}
                </strong>
              </div>
            </article>
          </div>

          <section className="activity-section">
            <div className="dashboard-section-heading">
              <div>
                <h3>Actividad reciente</h3>
                <p>Últimas operaciones registradas en el sistema.</p>
              </div>
              <span className="activity-count">
                {datos?.actividadReciente?.length ?? 0} registros
              </span>
            </div>

            {cargando ? (
              <div className="activity-empty">
                Cargando actividad...
              </div>
            ) : (
              <div className="activity-list">
                {datos?.actividadReciente?.length > 0 ? (
                  datos.actividadReciente.map((actividad, indice) => {
                    const Icono = iconoActividad(actividad.tipo);

                    return (
                      <article
                        className="activity-item"
                        key={`${actividad.tipo}-${actividad.id}-${indice}`}
                      >
                        <div className={`activity-icon ${actividad.tipo}`}>
                          <Icono size={20} />
                        </div>

                        <div className="activity-description">
                          <strong>{actividad.descripcion}</strong>
                          <span>
                            {etiquetaActividad(
                              actividad.tipo,
                              actividad.descripcion
                            )}
                          </span>
                        </div>

                        <div className="activity-meta">
                          <span>
                            {actividad.responsable || "Responsable no disponible"}
                          </span>
                          <time>{formatoFecha(actividad.fecha)}</time>
                        </div>
                      </article>
                    );
                  })
                ) : (
                  <div className="activity-empty">
                    No hay operaciones registradas todavía.
                  </div>
                )}
              </div>
            )}
          </section>

          <div className="dashboard-footer-note">
            <div>
              <ArrowDownToLine size={17} />
              Entradas de inventario
            </div>
            <div>
              <ArrowUpFromLine size={17} />
              Salidas de inventario
            </div>
          </div>
        </div>
      )}

     {seccionActiva === "Donantes" && (
        <Donantes usuario={usuario} />
      )}

      {seccionActiva === "Donaciones" && (
        <Donaciones usuario={usuario} />
      )}
     
     {seccionActiva === "Productos" && (
  	<Productos usuario={usuario} />
      )} 

     {seccionActiva === "Beneficiarios" && (
  	<Beneficiarios usuario={usuario} />
      )}

     {seccionActiva === "Inventario" && (
    <Inventario usuario={usuario} />
      )} 

      {seccionActiva === "Entregas" && (
        <Entregas usuario={usuario} />
      )}

     {!["Panel principal", "Donantes", "Donaciones", "Productos", "Beneficiarios", "Inventario", "Entregas"].includes
      (seccionActiva) && (
  <div className="module-placeholder">
    <h2>{seccionActiva}</h2>
    <p>El módulo se encuentra en preparación.</p>
  </div>
)}
    </DashboardLayout>
  );
}
