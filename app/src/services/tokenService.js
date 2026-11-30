
import {
  findAssociatedTokenPda,
  getCreateAssociatedTokenInstructionAsync,
  getTokenEncoder,
  TOKEN_PROGRAM_ADDRESS,
} from "@solana-program/token";

import { solanaClient } from "../providers/SolanaProvider";

export const TOKEN_MINT_ADDRESS =
  "Gkg3rj8zBCzPd2wZ2Wwqxdus1NPXCaGhTibb7ScZVXCp";

export const TOKEN_DECIMALS = 9;

/**
 * Obtiene la dirección de la cuenta asociada
 * del token para una wallet.
 */
export async function obtenerCuentaToken(walletAddress) {
  const [tokenAccount] = await findAssociatedTokenPda({
    mint: TOKEN_MINT_ADDRESS,
    owner: walletAddress,
    tokenProgram: TOKEN_PROGRAM_ADDRESS,
  });

  return tokenAccount;
}

/**
 * Consulta el saldo de tokens SPL de una wallet.
 */
export async function consultarSaldoToken(walletAddress) {
  const tokenAccount = await obtenerCuentaToken(walletAddress);

  try {
    const resultado = await solanaClient.rpc
      .getTokenAccountBalance(tokenAccount)
      .send();

    return {
      cuenta: tokenAccount,
      cantidad: Number(resultado.value.amount) /
        10 ** TOKEN_DECIMALS,
      decimales: TOKEN_DECIMALS,
    };
  } catch (error) {
    // La cuenta puede no existir todavía.
    if (String(error).includes("could not find account")) {
      return {
        cuenta: tokenAccount,
        cantidad: 0,
        decimales: TOKEN_DECIMALS,
      };
    }

    throw error;
  }
}
