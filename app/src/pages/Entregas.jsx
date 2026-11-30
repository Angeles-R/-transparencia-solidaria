import { useCallback, useEffect, useState } from "react";
import {
  RefreshCw, Search, Plus, X, Truck, Ban, Package, Trash2
} from "lucide-react";
import { apiFetch } from "../services/api";

const productoInicial = {
  producto_id: "",
  cantidad: "",
  observaciones: "",
};

export default function Entregas({ usuario }) {
  const [entregas, setEntregas] = useState([]);
  const [beneficiarios, setBeneficiarios] = useState([]);
  const [productos, setProductos] = useState([]);
  const [existencias, setExistencias] = useState([]);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [beneficiarioId, setBeneficiarioId] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [detalles, setDetalles] = useState([{ ...productoInicial }]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  const esAdmin = usuario?.rol === "admin";

  const cargarDatos = useCallback(async () => {
    setCargando(true);
    setError("");

    try {
      const [entregasData, beneficiariosData, productosData, inventarioData] =
        await Promise.all([
          apiFetch("/entregas"),
          apiFetch("/beneficiarios"),
          apiFetch("/productos"),
          apiFetch("/inventario"),
        ]);

      setEntregas(Array.isArray(entregasData) ? entregasData : []);
      setBeneficiarios(
        Array.isArray(beneficiariosData)
          ? beneficiariosData.filter((b) => b.activo)
          : []
      );
      setProductos(
        Array.isArray(productosData)
          ? productosData.filter((p) => p.activo !== false)
          : []
      );
      setExistencias(Array.isArray(inventarioData) ? inventarioData : []);
    } catch (err) {
      setError(err.message || "No fue posible cargar las entregas.");
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  const limpiarFormulario = () => {
    setBeneficiarioId("");
    setDescripcion("");
    setDetalles([{ ...productoInicial }]);
    setMostrarFormulario(false);
  };

  const actualizarDetalle = (indice, campo, valor) => {
    setDetalles((actuales) =>
      actuales.map((detalle, i) =>
        i === indice ? { ...detalle, [campo]: valor } : detalle
      )
    );
  };

  const existenciaDisponible = (productoId) => {
    return Number(
      existencias.find(
        (p) => String(p.producto_id) === String(productoId)
      )?.existencias || 0
    );
  };

  const agregarProducto = () => {
    setDetalles((actuales) => [...actuales, { ...productoInicial }]);
  };

  const quitarProducto = (indice) => {
    setDetalles((actuales) =>
      actuales.length > 1
        ? actuales.filter((_, i) => i !== indice)
        : actuales
    );
  };

  const registrarEntrega = async (e) => {
    e.preventDefault();
    setMensaje("");
    setError("");

    if (!beneficiarioId || !descripcion.trim()) {
      setError("Selecciona un beneficiario e indica la descripción.");
      return;
    }

    const productosEntrega = detalles.map((detalle) => ({
      producto_id: Number(detalle.producto_id),
      cantidad: Number(detalle.cantidad),
      observaciones: detalle.observaciones.trim(),
    }));

    if (
      productosEntrega.some(
        (p) =>
          !p.producto_id ||
          !Number.isFinite(p.cantidad) ||
          p.cantidad <= 0
      )
    ) {
      setError("Completa cada producto con una cantidad válida.");
      return;
    }

    const ids = productosEntrega.map((p) => p.producto_id);
    if (new Set(ids).size !== ids.length) {
      setError("No repitas productos. Agrupa sus cantidades en una sola línea.");
      return;
    }

    for (const producto of productosEntrega) {
      const disponible = existenciaDisponible(producto.producto_id);
      if (producto.cantidad > disponible) {
        const nombre = productos.find(
          (p) => Number(p.id) === producto.producto_id
        )?.nombre || "Producto";
        setError(
          `Existencias insuficientes para ${nombre}. Disponible: ${disponible}.`
        );
        return;
      }
    }

    setGuardando(true);

    try {
      const respuesta = await apiFetch("/entregas", {
        method: "POST",
        body: JSON.stringify({
          beneficiario_id: Number(beneficiarioId),
          descripcion: descripcion.trim(),
          productos: productosEntrega,
        }),
      });

      setMensaje(respuesta.mensaje || "Entrega registrada correctamente.");
      limpiarFormulario();
      await cargarDatos();
    } catch (err) {
      setError(err.message || "No fue posible registrar la entrega.");
    } finally {
      setGuardando(false);
    }
  };

  const cancelarEntrega = async (entrega) => {
    if (
      !window.confirm(
        `¿Cancelar la entrega #${entrega.id} a ${entrega.beneficiario}?\n\nLos productos serán devueltos al inventario.`
      )
    ) return;

    setMensaje("");
    setError("");

    try {
      const respuesta = await apiFetch(`/entregas/${entrega.id}`, {
        method: "DELETE",
      });
      setMensaje(
        respuesta.mensaje ||
        "Entrega cancelada y productos devueltos al inventario."
      );
      await cargarDatos();
    } catch (err) {
      setError(err.message || "No fue posible cancelar la entrega.");
    }
  };

  const entregasFiltradas = entregas.filter((entrega) =>
    `${entrega.id} ${entrega.beneficiario || ""} ${entrega.descripcion || ""} ${entrega.estado || ""}`
      .toLowerCase()
      .includes(busqueda.toLowerCase())
  );

  return (
    <div className="module-page">
      <div className="donor-tabs">
        <button
          type="button"
          className={!mostrarFormulario ? "active" : ""}
          onClick={() => {
            limpiarFormulario();
            setMensaje("");
            setError("");
          }}
        >
          <Truck size={16} /> Historial de entregas
        </button>

        <button
          type="button"
          className={mostrarFormulario ? "active" : ""}
          onClick={() => {
            setMostrarFormulario(true);
            setMensaje("");
            setError("");
          }}
        >
          <Plus size={16} /> Registrar entrega
        </button>
      </div>

      {mensaje && (
        <div className="form-message success" role="status">{mensaje}</div>
      )}
      {error && (
        <div className="form-message error" role="alert">{error}</div>
      )}

      {mostrarFormulario && (
        <section className="donor-form-section">
          <div className="donor-form-heading">
            <div>
              <h2>Registrar entrega comunitaria</h2>
              <p>Selecciona al beneficiario y los productos que recibirá.</p>
            </div>
            <button type="button" onClick={limpiarFormulario}>
              <X size={18} /> Cancelar
            </button>
          </div>

          <form className="donor-form" onSubmit={registrarEntrega}>
            <div className="form-field">
              <label>Beneficiario *</label>
              <select
                value={beneficiarioId}
                onChange={(e) => setBeneficiarioId(e.target.value)}
                required
              >
                <option value="">Selecciona un beneficiario</option>
                {beneficiarios.map((b) => (
                  <option key={b.id} value={b.id}>{b.nombre}</option>
                ))}
              </select>
            </div>

            <div className="form-field full-width">
              <label>Descripción de la entrega *</label>
              <textarea
                rows="2"
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                placeholder="Describe el apoyo comunitario entregado"
                required
              />
            </div>

            <div className="form-field full-width">
              <div className="donor-form-heading">
                <div>
                  <h3>Productos de la entrega</h3>
                  <p>Las existencias se descontarán automáticamente al registrar.</p>
                </div>
                <button
                  type="button"
                  className="secondary-button"
                  onClick={agregarProducto}
                >
                  <Plus size={16} /> Agregar producto
                </button>
              </div>
            </div>

            {detalles.map((detalle, indice) => {
              const disponible = existenciaDisponible(detalle.producto_id);
              const productoSeleccionado = productos.find(
                (p) => String(p.id) === String(detalle.producto_id)
              );

              return (
                <div className="form-field full-width" key={indice}>
                  <div className="donor-form-heading">
                    <strong>Producto {indice + 1}</strong>
                    {detalles.length > 1 && (
                      <button
                        type="button"
                        onClick={() => quitarProducto(indice)}
                        title="Quitar producto"
                      >
                        <Trash2 size={16} /> Quitar
                      </button>
                    )}
                  </div>

                  <div className="donor-form">
                    <div className="form-field">
                      <label>Producto *</label>
                      <select
                        value={detalle.producto_id}
                        onChange={(e) =>
                          actualizarDetalle(indice, "producto_id", e.target.value)
                        }
                        required
                      >
                        <option value="">Selecciona un producto</option>
                        {productos.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.nombre}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="form-field">
                      <label>Cantidad *</label>
                      <input
                        type="number"
                        min="0.01"
                        step="any"
                        value={detalle.cantidad}
                        onChange={(e) =>
                          actualizarDetalle(indice, "cantidad", e.target.value)
                        }
                        placeholder="Cantidad"
                        required
                      />
                    </div>

                    <div className="form-field">
                      <label>Existencias disponibles</label>
                      <input
                        value={
                          detalle.producto_id
                            ? `${disponible} ${productoSeleccionado?.unidad_medida || ""}`
                            : "Selecciona un producto"
                        }
                        disabled
                      />
                    </div>

                    <div className="form-field">
                      <label>Observaciones</label>
                      <input
                        value={detalle.observaciones}
                        onChange={(e) =>
                          actualizarDetalle(indice, "observaciones", e.target.value)
                        }
                        placeholder="Observaciones (opcional)"
                      />
                    </div>
                  </div>
                </div>
              );
            })}

            <div className="donor-form-actions">
              <button type="submit" disabled={guardando || cargando}>
                {guardando ? "Registrando..." : "Registrar entrega"}
              </button>
              <button
                type="button"
                className="secondary-button"
                onClick={limpiarFormulario}
              >
                <X size={16} /> Cancelar
              </button>
            </div>
          </form>
        </section>
      )}

      {!mostrarFormulario && (
        <>
          <div className="module-heading">
            <div>
              <h2>Registro de entregas</h2>
              <p>Consulta los apoyos entregados y su trazabilidad de inventario.</p>
            </div>
            <button
              type="button"
              className="secondary-button"
              onClick={cargarDatos}
              disabled={cargando}
            >
              <RefreshCw size={16} /> Actualizar
            </button>
          </div>

          <div className="module-toolbar">
            <div>
              <Truck size={20} />
              <strong>{entregas.length}</strong>
              <span>entregas registradas</span>
            </div>
            <label>
              <Search size={17} />
              <input
                type="search"
                placeholder="Buscar entrega o beneficiario..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </label>
          </div>

          {cargando ? (
            <p>Cargando entregas...</p>
          ) : entregasFiltradas.length === 0 ? (
            <p>No se encontraron entregas.</p>
          ) : (
            <div className="module-table-container">
              <table className="module-table">
                <thead>
                  <tr>
                    <th>Folio</th>
                    <th>Fecha</th>
                    <th>Beneficiario</th>
                    <th>Descripción</th>
                    <th>Productos</th>
                    <th>Estado</th>
                    {esAdmin && <th>Acciones</th>}
                  </tr>
                </thead>
                <tbody>
                  {entregasFiltradas.map((entrega) => (
                    <tr key={entrega.id}>
                      <td><strong>#{entrega.id}</strong></td>
                      <td>
                        {entrega.fecha_entrega
                          ? new Date(entrega.fecha_entrega).toLocaleString("es-MX")
                          : "—"}
                      </td>
                      <td>{entrega.beneficiario || "—"}</td>
                      <td>{entrega.descripcion || "—"}</td>
                      <td>
                        {Array.isArray(entrega.productos) &&
                        entrega.productos.length > 0 ? (
                          <ul>
                            {entrega.productos.map((p, i) => (
                              <li key={`${p.producto_id}-${i}`}>
                                {p.producto}: {p.cantidad}
                                {p.observaciones ? ` (${p.observaciones})` : ""}
                              </li>
                            ))}
                          </ul>
                        ) : "—"}
                      </td>
                      <td>
                        <span
                          className={
                            entrega.estado === "realizada"
                              ? "status-active"
                              : "status-inactive"
                          }
                        >
                          {entrega.estado === "realizada" ? "Realizada" : "Cancelada"}
                        </span>
                      </td>
                      {esAdmin && (
                        <td>
                          {entrega.estado === "realizada" && (
                            <div className="product-actions">
                              <button
                                type="button"
                                title="Cancelar entrega y devolver productos"
                                onClick={() => cancelarEntrega(entrega)}
                              >
                                <Ban size={17} />
                              </button>
                            </div>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
