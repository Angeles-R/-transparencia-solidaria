
import { useCallback, useEffect, useState } from "react";
import { RefreshCw, Users, Search } from "lucide-react";
import { apiFetch } from "../services/api";

export default function Donantes({ usuario }) {
  const [donantes, setDonantes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [formulario, setFormulario] = useState({
  nombre: "",
  telefono: "",
  email: "",
  tipo: "persona",
});

const [guardando, setGuardando] = useState(false);
const [mensaje, setMensaje] = useState("");
const [vista, setVista] = useState("registro");

  const cargarDonantes = useCallback(async () => {
    try {
      setCargando(true);
      setError("");

      const respuesta = await apiFetch("/donantes");
      setDonantes(respuesta);
    } catch (err) {
      setError(err.message || "No fue posible consultar los donantes.");
    } finally {
      setCargando(false);
    }
  }, []);

  const manejarCambio = (e) => {
  const { name, value } = e.target;

  setFormulario((anterior) => ({
    ...anterior,
    [name]: value,
  }));
};

const registrarDonante = async (e) => {
  e.preventDefault();

  try {
    setGuardando(true);
    setMensaje("");

    const respuesta = await apiFetch("/donantes", {
      method: "POST",
      body: JSON.stringify(formulario),
    });

    setMensaje(respuesta.mensaje);

    setFormulario({
      nombre: "",
      telefono: "",
      email: "",
      tipo: "persona",
    });

    await cargarDonantes();
  } catch (err) {
    setMensaje(err.message || "No fue posible registrar el donante.");
  } finally {
    setGuardando(false);
  }
};

  useEffect(() => {
    cargarDonantes();
  }, [cargarDonantes]);

  const donantesFiltrados = donantes.filter((donante) =>
    `${donante.nombre} ${donante.email || ""} ${donante.telefono || ""}`
      .toLowerCase()
      .includes(busqueda.toLowerCase())
  );

  return (
    <div className="module-page">
    <div className="donor-tabs">
      <button
        type="button"
        className={vista === "registro" ? "active" : ""}
        onClick={() => {
          setVista("registro");
          setMensaje("");
        }}
      >
        Registrar donante
      </button>

      <button
        type="button"
        className={vista === "directorio" ? "active" : ""}
        onClick={() => {
          setVista("directorio");
          setMensaje("");
          cargarDonantes();
        }}
      >
        Consultar donantes
      </button>
    </div>  
      {vista === "registro" && (
      <section className="donor-form-section">
        <div className="donor-form-heading">
          <div>
            <h2>Registrar nuevo donante</h2>
            <p>Ingresa los datos de la persona u organización.</p>
          </div>
        </div>

        <form onSubmit={registrarDonante} className="donor-form">
          <div className="form-field">
            <label htmlFor="nombre">Nombre completo</label>
            <input
              id="nombre"
              name="nombre"
              type="text"
              placeholder="Nombre del donante"
              value={formulario.nombre}
              onChange={manejarCambio}
              required
            />
          </div>

          
          <div className="form-field">
            <label htmlFor="telefono">Teléfono (opcional)</label>
            <input
             id="telefono"
             name="telefono"
             type="tel"
             inputMode="numeric"
             maxLength={10}
             placeholder="Ej. 4151234567"
             value={formulario.telefono}
             onChange={(e) => {
               const valor = e.target.value.replace(/\D/g, "").slice(0, 10);

               setFormulario((anterior) => ({
                ...anterior,
                telefono: valor,
              }));
           }}
         />
       </div>
          
 
          <div className="form-field">
            <label htmlFor="email">Correo electrónico</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="correo@ejemplo.com"
              value={formulario.email}
              onChange={manejarCambio}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="tipo">Tipo de donante</label>
            <select
              id="tipo"
              name="tipo"
              value={formulario.tipo}
              onChange={manejarCambio}
              required
            >
              <option value="persona">Persona</option>
              <option value="empresa">Empresa</option>
              <option value="organizacion">Organización</option>
            </select>
          </div>

          <div className="donor-form-actions">
            <button type="submit" disabled={guardando}>
              {guardando ? "Guardando..." : "Guardar donante"}
            </button>
          </div>

          {mensaje && (
            <p className="form-message" role="status">
              {mensaje}
            </p>
          )}
        </form>
      </section>
    )}
      {vista === "directorio" && (
        <>
      <div className="module-heading">
        <div>
          <h2>Directorio de donantes</h2>
          <p>Consulta y administra las personas y organizaciones donantes.</p>
        </div>
       
        <button onClick={cargarDonantes} disabled={cargando}>
          <RefreshCw size={17} />
          Actualizar
        </button>
      </div>

      <div className="module-toolbar">
        <div>
          <Users size={20} />
          <strong>{donantes.length}</strong>
          <span>donantes registrados</span>
        </div>

        <label>
          <Search size={17} />
          <input
            type="search"
            placeholder="Buscar donante..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </label>
      </div>

      {error && <p className="module-error">{error}</p>}

      {cargando ? (
        <p>Cargando donantes...</p>
      ) : donantesFiltrados.length === 0 ? (
        <p>No se encontraron donantes.</p>
      ) : (
        <div className="module-table-container">
          <table className="module-table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Teléfono</th>
                <th>Correo electrónico</th>
                <th>Tipo</th>
                <th>Estado</th>
              </tr>
            </thead>

            <tbody>
              {donantesFiltrados.map((donante) => (
                <tr key={donante.id}>
                  <td>{donante.nombre}</td>
                  <td>{donante.telefono || "No registrado"}</td>
                  <td>{donante.email || "No registrado"}</td>
                  <td>{donante.tipo}</td>
                  <td>
                    <span className={donante.activo ? "status-active" : "status-inactive"}>
                      {donante.activo ? "Activo" : "Inactivo"}
                    </span>
                  </td>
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
