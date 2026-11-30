
import { useCallback, useEffect, useState } from "react";
import {
  HeartHandshake,
  RefreshCw,
  Wallet,
  ExternalLink,
} from "lucide-react";
import { apiFetch } from "../services/api";
import { solanaClient } from "../providers/SolanaProvider";
import { useConnectedWallet } from "@solana/kit-plugin-wallet/react";

const EXPLORER = "https://explorer.solana.com/tx/";

export default function Donaciones() {
  const connected = useConnectedWallet(solanaClient);

  const [donaciones, setDonaciones] = useState([]);
  const [donantes, setDonantes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  const [formulario, setFormulario] = useState({
    donante_id: "",
    tipo: "economica",
    descripcion: "",
    monto: "",
  });

  const cargarDatos = useCallback(async () => {
    setCargando(true);
    setError("");

    try {
      const [listaDonaciones, listaDonantes] = await Promise.all([
        apiFetch("/donaciones"),
        apiFetch("/donantes"),
      ]);

      setDonaciones(Array.isArray(listaDonaciones) ? listaDonaciones : []);
      setDonantes(Array.isArray(listaDonantes) ? listaDonantes : []);
    } catch (err) {
      setError(err.message || "No se pudieron cargar los datos.");
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  function cambiarCampo(event) {
    setFormulario({
      ...formulario,
      [event.target.name]: event.target.value,
    });
  }

  async function registrarDonacion(event) {
    event.preventDefault();
    setMensaje("");
    setError("");

    if (!formulario.descripcion.trim()) {
      setError("Escribe una descripción para la donación.");
      return;
    }

    if (
      formulario.tipo === "economica" &&
      (!formulario.monto || Number(formulario.monto) <= 0)
    ) {
      setError("Ingresa un monto económico válido.");
      return;
    }

    if (formulario.tipo === "economica" && !connected) {
      setError("Conecta tu wallet Solana antes de registrar una donación económica.");
      return;
    }

    setGuardando(true);

    try {
      const respuesta = await apiFetch("/donaciones", {
        method: "POST",
        body: JSON.stringify({
          donante_id: formulario.donante_id || null,
          tipo: formulario.tipo,
          descripcion: formulario.descripcion.trim(),
          monto:
            formulario.tipo === "economica"
              ? Number(formulario.monto)
              : null,
        }),
      });

      const donacion = respuesta.donacion;

      if (formulario.tipo === "economica") {
        try {
          const instruccion =
            await solanaClient.transparenciaSolidaria.instructions.registerDonation({
              authority: solanaClient.payer,
              donationId: BigInt(donacion.id),
              amountCentavos: BigInt(
                Math.round(Number(donacion.monto) * 100)
              ),
              reference: `Donacion #${donacion.id}: ${donacion.descripcion}`.slice(
                0,
                100
              ),
            });

          const resultado = await instruccion.sendTransaction();
          const firma =
          typeof resultado === "string"
            ? resultado
            : resultado.signature;

          await apiFetch(`/donaciones/${donacion.id}/solana`, {
            method: "PATCH",
            body: JSON.stringify({
              operacion: "registro",
              wallet_solana: connected.account.address,
              firma,
            }),
          });

          setMensaje("Donación registrada y operación guardada en Solana Devnet.");
        } catch (solanaError) {
          setMensaje(
            `La donación quedó registrada en el sistema, pero no se pudo completar su registro en Solana: ${solanaError.message}`
          );
        }
      } else {
        setMensaje("Donación en especie registrada correctamente.");
      }

      setFormulario({
        donante_id: "",
        tipo: "economica",
        descripcion: "",
        monto: "",
      });

      await cargarDatos();
    } catch (err) {
      setError(err.message || "No se pudo registrar la donación.");
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div className="module-page">
      <section className="donor-form-section">
        <div className="donor-form-heading">
          <HeartHandshake size={24} />
          <div>
            <h2>Registrar donación</h2>
            <p>Registra apoyos económicos o en especie.</p>
          </div>
        </div>

        <form className="donor-form" onSubmit={registrarDonacion}>
          <div className="form-field">
            <label>Donante</label>
            <select
              name="donante_id"
              value={formulario.donante_id}
              onChange={cambiarCampo}
            >
              <option value="">Donación anónima</option>
              {donantes.map((donante) => (
                <option key={donante.id} value={donante.id}>
                  {donante.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label>Tipo de donación</label>
            <select
              name="tipo"
              value={formulario.tipo}
              onChange={cambiarCampo}
            >
              <option value="economica">Económica</option>
              <option value="especie">En especie</option>
            </select>
          </div>

          {formulario.tipo === "economica" && (
            <div className="form-field">
              <label>Monto (MXN)</label>
              <input
                type="number"
                name="monto"
                min="0.01"
                step="0.01"
                value={formulario.monto}
                onChange={cambiarCampo}
                placeholder="Ej. 500.00"
              />
            </div>
          )}

          <div className="form-field">
            <label>Descripción</label>
            <textarea
              name="descripcion"
              value={formulario.descripcion}
              onChange={cambiarCampo}
              placeholder="Describe la donación recibida..."
              rows="3"
              required
            />
          </div>

          {formulario.tipo === "economica" && (
            <p>
              <Wallet size={16} /> Wallet:{" "}
              {connected
                ? `${connected.account.address.slice(0, 8)}... conectada`
                : "No conectada"}
            </p>
          )}

          {error && <p className="form-message">{error}</p>}
          {mensaje && <p className="form-message">{mensaje}</p>}

          <div className="donor-form-actions">
            <button type="submit" disabled={guardando}>
              {guardando ? "Registrando..." : "Registrar donación"}
            </button>
          </div>
        </form>
      </section>

      <section className="donor-form-section">
        <div className="module-heading">
          <div>
            <h2>Historial de donaciones</h2>
            <p>Consulta los apoyos registrados y su trazabilidad.</p>
          </div>
          <button type="button" onClick={cargarDatos} disabled={cargando}>
            <RefreshCw size={16} /> Actualizar
          </button>
        </div>

        {cargando ? (
          <p>Cargando donaciones...</p>
        ) : donaciones.length === 0 ? (
          <p>No hay donaciones para mostrar.</p>
        ) : (
          <div className="module-table-container">
            <table className="module-table">
              <thead>
                <tr>
                  <th>Donante</th>
                  <th>Tipo</th>
                  <th>Descripción</th>
                  <th>Monto</th>
                  <th>Fecha</th>
                  <th>Solana</th>
                </tr>
              </thead>
              <tbody>
                {donaciones.map((donacion) => (
                  <tr key={donacion.id}>
                    <td>{donacion.nombre_donante || "Anónimo"}</td>
                    <td>{donacion.tipo}</td>
                    <td>{donacion.descripcion}</td>
                    <td>
                      {donacion.monto
                        ? `$${Number(donacion.monto).toFixed(2)} MXN`
                        : "—"}
                    </td>
                    <td>
                      {donacion.fecha_recepcion
                        ? new Date(donacion.fecha_recepcion).toLocaleDateString(
                            "es-MX"
                          )
                        : "—"}
                    </td>
                    <td>
                      {donacion.firma_solana ? (
                        <a
                          href={`${EXPLORER}${donacion.firma_solana}?cluster=devnet`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Ver transacción <ExternalLink size={14} />
                        </a>
                      ) : (
                        "Sin firma"
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
