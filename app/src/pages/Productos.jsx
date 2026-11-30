import { useCallback, useEffect, useState } from "react";
import { RefreshCw, Package, Search, Pencil, Ban, Plus, X } from "lucide-react";
import { apiFetch } from "../services/api";

const formularioInicial = {
  nombre: "",
  descripcion: "",
  categoria: "",
  unidad_medida: "pieza",
};

export default function Productos({ usuario }) {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [formulario, setFormulario] = useState(formularioInicial);
  const [productoEditando, setProductoEditando] = useState(null);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);

  const esAdmin = usuario?.rol === "admin";

  const cargarProductos = useCallback(async () => {
    try {
      setCargando(true);
      setError("");
      const respuesta = await apiFetch("/productos");
      setProductos(Array.isArray(respuesta) ? respuesta : []);
    } catch (err) {
      setError(err.message || "No fue posible consultar los productos.");
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarProductos();
  }, [cargarProductos]);

  const manejarCambio = (e) => {
    const { name, value } = e.target;
    setFormulario((anterior) => ({ ...anterior, [name]: value }));
  };

  const abrirRegistro = () => {
    setProductoEditando(null);
    setFormulario(formularioInicial);
    setMensaje("");
    setError("");
    setMostrarFormulario(true);
  };

  const abrirEdicion = (producto) => {
    setProductoEditando(producto);
    setFormulario({
      nombre: producto.nombre || "",
      descripcion: producto.descripcion || "",
      categoria: producto.categoria || "",
      unidad_medida: producto.unidad_medida || "pieza",
    });
    setMensaje("");
    setError("");
    setMostrarFormulario(true);
  };

  const cancelarFormulario = () => {
    setMostrarFormulario(false);
    setProductoEditando(null);
    setFormulario(formularioInicial);
  };

  const guardarProducto = async (e) => {
    e.preventDefault();

    try {
      setGuardando(true);
      setMensaje("");
      setError("");

      const editando = Boolean(productoEditando);

      const respuesta = await apiFetch(
        editando ? `/productos/${productoEditando.id}` : "/productos",
        {
          method: editando ? "PUT" : "POST",
          body: JSON.stringify(formulario),
        }
      );

      setMensaje(respuesta.mensaje || "Producto guardado correctamente.");
      cancelarFormulario();
      await cargarProductos();
    } catch (err) {
      setError(err.message || "No fue posible guardar el producto.");
    } finally {
      setGuardando(false);
    }
  };

  const desactivarProducto = async (producto) => {
    if (!window.confirm(`¿Deseas desactivar "${producto.nombre}"?`)) return;

    try {
      setError("");
      setMensaje("");
      const respuesta = await apiFetch(`/productos/${producto.id}`, {
        method: "DELETE",
      });
      setMensaje(respuesta.mensaje || "Producto desactivado correctamente.");
      await cargarProductos();
    } catch (err) {
      setError(err.message || "No fue posible desactivar el producto.");
    }
  };

  const productosFiltrados = productos.filter((producto) =>
    `${producto.nombre} ${producto.categoria} ${producto.descripcion || ""}`
      .toLowerCase()
      .includes(busqueda.toLowerCase())
  );

  return (
    <div className="module-page">
      {esAdmin && (
        <div className="donor-tabs">
          <button
            type="button"
            className={!mostrarFormulario ? "active" : ""}
            onClick={cancelarFormulario}
          >
            Consultar productos
          </button>

          <button
            type="button"
            className={mostrarFormulario ? "active" : ""}
            onClick={abrirRegistro}
          >
            <Plus size={16} /> Registrar producto
          </button>
        </div>
      )}

      {mostrarFormulario && esAdmin && (
        <section className="donor-form-section">
          <div className="donor-form-heading">
            <div>
              <h2>
                {productoEditando ? "Actualizar producto" : "Registrar producto"}
              </h2>
              <p>Completa la información del producto.</p>
            </div>

            <button type="button" onClick={cancelarFormulario}>
              <X size={18} /> Cancelar
            </button>
          </div>

          <form onSubmit={guardarProducto} className="donor-form">
            <div className="form-field">
              <label htmlFor="producto-nombre">Nombre</label>
              <input
                id="producto-nombre"
                name="nombre"
                value={formulario.nombre}
                onChange={manejarCambio}
                placeholder="Ej. Despensa básica"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="producto-categoria">Categoría</label>
              <input
                id="producto-categoria"
                name="categoria"
                value={formulario.categoria}
                onChange={manejarCambio}
                placeholder="Ej. Alimentos"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="producto-unidad">Unidad de medida</label>
              <input
                id="producto-unidad"
                name="unidad_medida"
                value={formulario.unidad_medida}
                onChange={manejarCambio}
                placeholder="pieza, kg, litro..."
              />
            </div>

            <div className="form-field">
              <label htmlFor="producto-descripcion">Descripción (opcional)</label>
              <input
                id="producto-descripcion"
                name="descripcion"
                value={formulario.descripcion}
                onChange={manejarCambio}
                placeholder="Descripción del producto"
              />
            </div>

            <div className="donor-form-actions">
              <button type="submit" disabled={guardando}>
                {guardando
                  ? "Guardando..."
                  : productoEditando
                    ? "Guardar cambios"
                    : "Registrar producto"}
              </button>
            </div>
          </form>
        </section>
      )}

      {!mostrarFormulario && (
        <>
          <div className="module-heading">
            <div>
              <h2>Catálogo de productos</h2>
              <p>Consulta y administra los productos de apoyo comunitario.</p>
            </div>

            <button onClick={cargarProductos} disabled={cargando}>
              <RefreshCw size={17} /> Actualizar
            </button>
          </div>

          <div className="module-toolbar">
            <div>
              <Package size={20} />
              <strong>{productos.length}</strong>
              <span>productos registrados</span>
            </div>

            <label>
              <Search size={17} />
              <input
                type="search"
                placeholder="Buscar producto..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </label>
          </div>
        </>
      )}

      {mensaje && <p className="form-message" role="status">{mensaje}</p>}
      {error && <p className="module-error" role="alert">{error}</p>}

      {!mostrarFormulario && (
        cargando ? (
          <p>Cargando productos...</p>
        ) : productosFiltrados.length === 0 ? (
          <p>No se encontraron productos.</p>
        ) : (
          <div className="module-table-container">
            <table className="module-table">
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Categoría</th>
                  <th>Unidad</th>
                  <th>Descripción</th>
                  <th>Estado</th>
                  {esAdmin && <th>Acciones</th>}
                </tr>
              </thead>

              <tbody>
                {productosFiltrados.map((producto) => (
                  <tr key={producto.id}>
                    <td>{producto.nombre}</td>
                    <td>{producto.categoria}</td>
                    <td>{producto.unidad_medida || "pieza"}</td>
                    <td>{producto.descripcion || "—"}</td>
                    <td>
                      <span className={producto.activo ? "status-active" : "status-inactive"}>
                        {producto.activo ? "Activo" : "Inactivo"}
                      </span>
                    </td>

                    {esAdmin && (
                      <td>
                        {producto.activo && (
                          <div className="product-actions">
                            <button
                              type="button"
                              title="Editar producto"
                              onClick={() => abrirEdicion(producto)}
                            >
                              <Pencil size={17} />
                            </button>

                            <button
                              type="button"
                              title="Desactivar producto"
                              onClick={() => desactivarProducto(producto)}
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
        )
      )}
    </div>
  );
}
