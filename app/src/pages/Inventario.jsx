
import { useCallback, useEffect, useState } from "react";
import {
  RefreshCw,
  Package,
  Search,
  ArrowDownToLine,
  ArrowUpFromLine,
  History,
  Plus,
  X,
} from "lucide-react";
import { apiFetch } from "../services/api";

const formularioInicial = {
  producto_id: "",
  tipo: "entrada",
  cantidad: "",
  observaciones: "",
};

export default function Inventario({ usuario }) {
  const [existencias, setExistencias] = useState([]);
  const [movimientos, setMovimientos] = useState([]);
  const [productos, setProductos] = useState([]);
  const [formulario, setFormulario] = useState(formularioInicial);
  const [seccion, setSeccion] = useState("existencias");
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  const cargarDatos = useCallback(async () => {
    setCargando(true);
    setError("");

    try {
      const [inventarioData, movimientosData, productosData] =
        await Promise.all([
          apiFetch("/inventario"),
          apiFetch("/inventario/movimientos"),
          apiFetch("/productos"),
        ]);

      setExistencias(Array.isArray(inventarioData) ? inventarioData : []);
      setMovimientos(Array.isArray(movimientosData) ? movimientosData : []);
      setProductos(
        Array.isArray(productosData)
          ? productosData.filter((p) => p.activo !== false)
          : []
      );
    } catch (err) {
      setError(err.message || "No fue posible cargar el inventario");
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  const actualizarCampo = (campo, valor) => {
    setFormulario((actual) => ({
      ...actual,
      [campo]: valor,
    }));
  };

  const existenciasProducto = Number(
    existencias.find(
      (p) => String(p.producto_id) === String(formulario.producto_id)
    )?.existencias || 0
  );

  const inventarioFiltrado = existencias.filter((producto) =>
    `${producto.nombre} ${producto.categoria}`
      .toLowerCase()
      .includes(busqueda.toLowerCase())
  );

  const movimientosFiltrados = movimientos.filter((movimiento) =>
    `${movimiento.producto} ${movimiento.tipo} ${movimiento.responsable || ""}`
      .toLowerCase()
      .includes(busqueda.toLowerCase())
  );

  const registrarMovimiento = async (e) => {
    e.preventDefault();
    setMensaje("");
    setError("");

    const cantidad = Number(formulario.cantidad);

    if (!formulario.producto_id || !Number.isFinite(cantidad) || cantidad <= 0) {
      setError("Selecciona un producto e indica una cantidad válida.");
      return;
    }

    if (
      formulario.tipo === "salida" &&
      cantidad > existenciasProducto
    ) {
      setError(`Existencias insuficientes. Disponible: ${existenciasProducto}`);
      return;
    }

    setGuardando(true);

    try {
      const endpoint =
        formulario.tipo === "salida" ? "/inventario/salida" : "/inventario";

      const respuesta = await apiFetch(endpoint, {
        method: "POST",
        body: JSON.stringify({
          producto_id: Number(formulario.producto_id),
          tipo: formulario.tipo,
          cantidad,
          observaciones: formulario.observaciones.trim(),
        }),
      });

      setMensaje(respuesta.mensaje || "Movimiento registrado correctamente.");
      setFormulario(formularioInicial);
      await cargarDatos();
    } catch (err) {
      setError(err.message || "No fue posible registrar el movimiento.");
    } finally {
      setGuardando(false);
    }
  };


  const tipoMovimiento = formulario.tipo;

  return (
    <div className="module-page">
      <div className="module-heading">
        <div>
          <h2>Control de inventario</h2>
          <p>Administra existencias y registra los movimientos de productos.</p>
        </div>

        <button
          type="button"
          className="secondary-button"
          onClick={cargarDatos}
          disabled={cargando}
        >
          <RefreshCw size={16} />
          Actualizar
        </button>
      </div>

      <div className="donor-tabs">
        <button
          className={seccion === "existencias" ? "active" : ""}
          onClick={() => {
            setSeccion("existencias");
            setBusqueda("");
          }}
        >
          <Package size={16} /> Existencias
        </button>

        <button
          className={seccion === "movimiento" ? "active" : ""}
          onClick={() => setSeccion("movimiento")}
        >
          <Plus size={16} /> Registrar movimiento
        </button>

        <button
          className={seccion === "historial" ? "active" : ""}
          onClick={() => {
            setSeccion("historial");
            setBusqueda("");
          }}
        >
          <History size={16} /> Historial
        </button>
      </div>

      {mensaje && <div className="form-message success">{mensaje}</div>}
      {error && <div className="form-message error">{error}</div>}

      {seccion === "movimiento" && (
        <section className="donor-form-section">
          <div className="donor-form-heading">
            <div>
              <h3>Registrar movimiento</h3>
              <p>Registra entradas, salidas o ajustes de existencias.</p>
            </div>
          </div>

            {mensaje && (
            <div className="form-message success" role="status">
              {mensaje}
            </div>
          )}

          {error && (
            <div className="form-message error" role="alert">
              {error}
            </div>
          )}  
          <form className="donor-form" onSubmit={registrarMovimiento}>
            <div className="form-field">
              <label>Tipo de movimiento *</label>
              <select
                value={formulario.tipo}
                onChange={(e) => actualizarCampo("tipo", e.target.value)}
                required
              >
                <option value="entrada">Entrada de productos</option>
                <option value="salida">Salida de productos</option>
                <option value="ajuste">Ajuste de inventario</option>
              </select>
            </div>

            <div className="form-field">
              <label>Producto *</label>
              <select
                value={formulario.producto_id}
                onChange={(e) =>
                  actualizarCampo("producto_id", e.target.value)
                }
                required
              >
                <option value="">Selecciona un producto</option>
                {productos.map((producto) => (
                  <option key={producto.id} value={producto.id}>
                    {producto.nombre}
                  </option>
                ))}
              </select>
            </div>

            {formulario.producto_id && (
              <div className="form-field">
                <label>Existencias actuales</label>
                <input
                  value={`${existenciasProducto} ${
                    existencias.find(
                      (p) =>
                        String(p.producto_id) ===
                        String(formulario.producto_id)
                    )?.unidad_medida || ""
                  }`}
                  disabled
                />
              </div>
            )}

            <div className="form-field">
              <label>Cantidad *</label>
              <input
                type="number"
                min="0.01"
                step="any"
                placeholder="Cantidad del movimiento"
                value={formulario.cantidad}
                onChange={(e) =>
                  actualizarCampo("cantidad", e.target.value)
                }
                required
              />
            </div>

            <div className="form-field full-width">
              <label>Observaciones</label>
              <textarea
                rows="3"
                placeholder="Motivo o descripción del movimiento"
                value={formulario.observaciones}
                onChange={(e) =>
                  actualizarCampo("observaciones", e.target.value)
                }
              />
            </div>

            {tipoMovimiento === "salida" && (
              <p className="form-hint">
                Disponible para salida: {existenciasProducto}
              </p>
            )}

            <div className="donor-form-actions">
              <button
                type="submit"
                className="primary-button"
                disabled={guardando || cargando}
              >
                {guardando ? "Registrando..." : "Registrar movimiento"}
              </button>

              <button
                type="button"
                className="secondary-button"
                onClick={() => {
                  setFormulario(formularioInicial);
                  setError("");
                  setMensaje("");
                }}
              >
                <X size={16} /> Limpiar
              </button>
            </div>
          </form>
        </section>
      )}

      {seccion === "existencias" && (
        <section>
          <div className="module-toolbar">
            <div className="search-field">
              <Search size={17} />
              <input
                placeholder="Buscar producto o categoría..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </div>
            <span>{inventarioFiltrado.length} productos</span>
          </div>

          <div className="module-table-container">
            <table className="module-table">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Categoría</th>
                  <th>Existencias</th>
                  <th>Unidad</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {inventarioFiltrado.map((producto) => (
                  <tr key={producto.producto_id}>
                    <td>{producto.nombre}</td>
                    <td>{producto.categoria}</td>
                    <td><strong>{Number(producto.existencias)}</strong></td>
                    <td>{producto.unidad_medida}</td>
                    <td>
                      <span
                        className={
                          Number(producto.existencias) > 0
                            ? "status-active"
                            : "status-inactive"
                        }
                      >
                        {Number(producto.existencias) > 0
                          ? "Disponible"
                          : "Sin existencias"}
                      </span>
                    </td>
                  </tr>
                ))}

                {!cargando && inventarioFiltrado.length === 0 && (
                  <tr>
                    <td colSpan="5">No se encontraron productos.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {seccion === "historial" && (
        <section>
          <div className="module-toolbar">
            <div className="search-field">
              <Search size={17} />
              <input
                placeholder="Buscar producto, movimiento o responsable..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </div>
            <span>{movimientosFiltrados.length} movimientos</span>
          </div>

          <div className="module-table-container">
            <table className="module-table">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Producto</th>
                  <th>Movimiento</th>
                  <th>Cantidad</th>
                  <th>Responsable</th>
                  <th>Observaciones</th>
                </tr>
              </thead>
              <tbody>
                {movimientosFiltrados.map((movimiento) => (
                  <tr key={movimiento.id}>
                    <td>
                      {movimiento.creado_en
                        ? new Date(movimiento.creado_en).toLocaleString("es-MX")
                        : "—"}
                    </td>
                    <td>{movimiento.producto}</td>
                    <td>
                      {movimiento.tipo === "entrada" && (
                        <span className="status-active">
                          <ArrowDownToLine size={14} /> Entrada
                        </span>
                      )}
                      {movimiento.tipo === "salida" && (
                        <span className="status-inactive">
                          <ArrowUpFromLine size={14} /> Salida
                        </span>
                      )}
                      {movimiento.tipo === "ajuste" && (
                        <span className="status-active">Ajuste</span>
                      )}
                    </td>
                    <td>{Number(movimiento.cantidad)}</td>
                    <td>{movimiento.responsable || "—"}</td>
                    <td>{movimiento.observaciones || "—"}</td>
                  </tr>
                ))}

                {!cargando && movimientosFiltrados.length === 0 && (
                  <tr>
                    <td colSpan="6">No hay movimientos registrados.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {cargando && <p className="module-loading">Cargando información...</p>}
    </div>
  );
}
