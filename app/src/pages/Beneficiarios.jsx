import { useCallback, useEffect, useState } from "react";
import { RefreshCw, Search, Pencil, Ban, Plus, X, HandHeart } from "lucide-react";
import { apiFetch } from "../services/api";

const formularioInicial = {
  nombre: "",
  telefono: "",
  direccion: "",
};

export default function Beneficiarios({ usuario }) {
  const [beneficiarios, setBeneficiarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [formulario, setFormulario] = useState(formularioInicial);
  const [beneficiarioEditando, setBeneficiarioEditando] = useState(null);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);

  const esAdmin = usuario?.rol === "admin";

  const cargarBeneficiarios = useCallback(async () => {
    try {
      setCargando(true);
      setError("");
      const respuesta = await apiFetch("/beneficiarios");
      setBeneficiarios(Array.isArray(respuesta) ? respuesta : []);
    } catch (err) {
      setError(err.message || "No fue posible consultar los beneficiarios.");
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarBeneficiarios();
  }, [cargarBeneficiarios]);

  const manejarCambio = (e) => {
    const { name, value } = e.target;
    setFormulario((anterior) => ({ ...anterior, [name]: value }));
  };

  const abrirRegistro = () => {
    setBeneficiarioEditando(null);
    setFormulario(formularioInicial);
    setMensaje("");
    setError("");
    setMostrarFormulario(true);
  };

  const abrirEdicion = (beneficiario) => {
    setBeneficiarioEditando(beneficiario);
    setFormulario({
      nombre: beneficiario.nombre || "",
      telefono: beneficiario.telefono || "",
      direccion: beneficiario.direccion || "",
    });
    setMensaje("");
    setError("");
    setMostrarFormulario(true);
  };

  const cancelarFormulario = () => {
    setMostrarFormulario(false);
    setBeneficiarioEditando(null);
    setFormulario(formularioInicial);
  };

  const guardarBeneficiario = async (e) => {
    e.preventDefault();

    try {
      setGuardando(true);
      setMensaje("");
      setError("");

      const editando = Boolean(beneficiarioEditando);
      const respuesta = await apiFetch(
        editando
          ? `/beneficiarios/${beneficiarioEditando.id}`
          : "/beneficiarios",
        {
          method: editando ? "PUT" : "POST",
          body: JSON.stringify(formulario),
        }
      );

      setMensaje(respuesta.mensaje || "Beneficiario guardado correctamente.");
      cancelarFormulario();
      await cargarBeneficiarios();
    } catch (err) {
      setError(err.message || "No fue posible guardar el beneficiario.");
    } finally {
      setGuardando(false);
    }
  };

  const desactivarBeneficiario = async (beneficiario) => {
    if (!window.confirm(`¿Deseas desactivar a "${beneficiario.nombre}"?`)) return;

    try {
      setError("");
      setMensaje("");
      const respuesta = await apiFetch(`/beneficiarios/${beneficiario.id}`, {
        method: "DELETE",
      });
      setMensaje(respuesta.mensaje || "Beneficiario desactivado correctamente.");
      await cargarBeneficiarios();
    } catch (err) {
      setError(err.message || "No fue posible desactivar el beneficiario.");
    }
  };

  const beneficiariosFiltrados = beneficiarios.filter((beneficiario) =>
    `${beneficiario.nombre} ${beneficiario.telefono || ""} ${beneficiario.direccion || ""}`
      .toLowerCase()
      .includes(busqueda.toLowerCase())
  );

  return (
    <div className="module-page">
      <div className="donor-tabs">
        <button
          type="button"
          className={!mostrarFormulario ? "active" : ""}
          onClick={cancelarFormulario}
        >
          Consultar beneficiarios
        </button>

        <button
          type="button"
          className={mostrarFormulario ? "active" : ""}
          onClick={abrirRegistro}
        >
          <Plus size={16} /> Registrar beneficiario
        </button>
      </div>

      {mostrarFormulario && (
        <section className="donor-form-section">
          <div className="donor-form-heading">
            <div>
              <h2>
                {beneficiarioEditando ? "Actualizar beneficiario" : "Registrar beneficiario"}
              </h2>
              <p>Completa la información del beneficiario.</p>
            </div>

            <button type="button" onClick={cancelarFormulario}>
              <X size={18} /> Cancelar
            </button>
          </div>

          <form onSubmit={guardarBeneficiario} className="donor-form">
            <div className="form-field">
              <label htmlFor="beneficiario-nombre">Nombre completo</label>
              <input
                id="beneficiario-nombre"
                name="nombre"
                value={formulario.nombre}
                onChange={manejarCambio}
                placeholder="Nombre del beneficiario"
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="beneficiario-telefono">Teléfono</label>
              <input
                id="beneficiario-telefono"
                name="telefono"
                value={formulario.telefono}
                onChange={manejarCambio}
                placeholder="Número de contacto"
              />
            </div>

            <div className="form-field">
              <label htmlFor="beneficiario-direccion">Dirección</label>
              <input
                id="beneficiario-direccion"
                name="direccion"
                value={formulario.direccion}
                onChange={manejarCambio}
                placeholder="Dirección del beneficiario"
              />
            </div>

            <div className="donor-form-actions">
              <button type="submit" disabled={guardando}>
                {guardando
                  ? "Guardando..."
                  : beneficiarioEditando
                    ? "Guardar cambios"
                    : "Registrar beneficiario"}
              </button>
            </div>
          </form>
        </section>
      )}

      {!mostrarFormulario && (
        <>
          <div className="module-heading">
            <div>
              <h2>Registro de beneficiarios</h2>
              <p>Consulta y administra a las personas que reciben apoyo comunitario.</p>
            </div>

            <button onClick={cargarBeneficiarios} disabled={cargando}>
              <RefreshCw size={17} /> Actualizar
            </button>
          </div>

          <div className="module-toolbar">
            <div>
              <HandHeart size={20} />
              <strong>{beneficiarios.length}</strong>
              <span>beneficiarios registrados</span>
            </div>

            <label>
              <Search size={17} />
              <input
                type="search"
                placeholder="Buscar beneficiario..."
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
          <p>Cargando beneficiarios...</p>
        ) : beneficiariosFiltrados.length === 0 ? (
          <p>No se encontraron beneficiarios.</p>
        ) : (
          <div className="module-table-container">
            <table className="module-table">
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Teléfono</th>
                  <th>Dirección</th>
                  <th>Estado</th>
                  {esAdmin && <th>Acciones</th>}
                </tr>
              </thead>

              <tbody>
                {beneficiariosFiltrados.map((beneficiario) => (
                  <tr key={beneficiario.id}>
                    <td>{beneficiario.nombre}</td>
                    <td>{beneficiario.telefono || "—"}</td>
                    <td>{beneficiario.direccion || "—"}</td>
                    <td>
                      <span className={beneficiario.activo ? "status-active" : "status-inactive"}>
                        {beneficiario.activo ? "Activo" : "Inactivo"}
                      </span>
                    </td>

                    {esAdmin && (
                      <td>
                        {beneficiario.activo && (
                          <div className="product-actions">
                            <button
                              type="button"
                              title="Editar beneficiario"
                              onClick={() => abrirEdicion(beneficiario)}
                            >
                              <Pencil size={17} />
                            </button>

                            <button
                              type="button"
                              title="Desactivar beneficiario"
                              onClick={() => desactivarBeneficiario(beneficiario)}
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
