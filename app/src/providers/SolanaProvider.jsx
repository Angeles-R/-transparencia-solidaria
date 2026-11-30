import { createClient } from "@solana/kit";
import { solanaRpc } from "@solana/kit-plugin-rpc";
import { walletSigner } from "@solana/kit-plugin-wallet";
import { ClientProvider } from "@solana/react";
import { transparenciaSolidariaProgram } from "../../clients/js/src/generated/programs";

// Cliente conectado exclusivamente a Solana Devnet
export const solanaClient = createClient()
  .use(walletSigner({ chain: "solana:devnet" }))
  .use(
    solanaRpc({
      rpcUrl: "https://api.devnet.solana.com",
    })
  )
  .use(transparenciaSolidariaProgram());

export default function SolanaProvider({ children }) {
  return (
    <ClientProvider client={solanaClient}>
      {children}
    </ClientProvider>
  );
}
