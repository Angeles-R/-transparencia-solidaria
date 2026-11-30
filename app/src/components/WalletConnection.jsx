
import {
  useWallets,
  useConnect,
  useConnectedWallet,
  useDisconnect,
} from "@solana/kit-plugin-wallet/react";

import { solanaClient } from "../providers/SolanaProvider";
import { useEffect, useState } from "react";

export default function WalletConnection() {
  const wallets = useWallets(solanaClient);
  const connect = useConnect(solanaClient);
  const connected = useConnectedWallet(solanaClient);
  const disconnect = useDisconnect(solanaClient);
  const [saldo, setSaldo] = useState(null);
  const [cargandoSaldo, setCargandoSaldo] = useState(false);
  const [errorSaldo, setErrorSaldo] = useState("");

    useEffect(() => {
    if (!connected?.account.address) {
      setSaldo(null);
      return;
    }

    let activo = true;

    async function consultarSaldo() {
      try {
        setCargandoSaldo(true);
        setErrorSaldo("");

        const resultado = await solanaClient.rpc
          .getBalance(connected.account.address)
          .send();

        if (activo) {
          setSaldo(Number(resultado.value) / 1_000_000_000);
        }
      } catch (error) {
        console.error("Error al consultar saldo:", error);

        if (activo) {
          setErrorSaldo("No se pudo consultar el saldo SOL.");
        }
      } finally {
        if (activo) {
          setCargandoSaldo(false);
        }
      }
    }

    consultarSaldo();

    return () => {
      activo = false;
    };
  }, [connected?.account.address]);

  if (connected) {
    return (
      <div className="wallet-connection">
        <div>
          <strong>Wallet conectada</strong>
          <p>
            {connected.wallet.name}
          </p>
          <small>
            {connected.account.address}
          </small>
          <p>Red: Solana Devnet</p>
          <div className="wallet-balance">
            <strong>Saldo disponible</strong>

            {cargandoSaldo ? (
                <p>Consultando saldo...</p>
            ) : errorSaldo ? (
                <p>{errorSaldo}</p>
            ) : (
                <p>
                {saldo !== null ? `${saldo.toFixed(6)} SOL` : "Sin información"}
                </p>
            )}
            </div>
        </div>

        <button
          onClick={() => disconnect.dispatch()}
          disabled={disconnect.isRunning}
        >
          {disconnect.isRunning ? "Desconectando..." : "Desconectar"}
        </button>
      </div>
    );
  }

  return (
    <div className="wallet-connection">
      <strong>Conectar wallet Solana</strong>

      {wallets.length > 0 ? (
        wallets.map((wallet) => (
          <button
            key={wallet.name}
            onClick={() => connect.dispatch(wallet)}
            disabled={connect.isRunning}
          >
            {connect.isRunning
              ? "Conectando..."
              : `Conectar ${wallet.name}`}
          </button>
        ))
      ) : (
        <p>
          No se detectaron wallets compatibles.
          Instala o habilita una wallet compatible y recarga la página.
        </p>
      )}
    </div>
  );
}
