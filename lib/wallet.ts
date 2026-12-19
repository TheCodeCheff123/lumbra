import { createWalletClient, formatEther, http, type Address, type Hash } from "viem";
import { english, generateMnemonic, mnemonicToAccount } from "viem/accounts";
import { validateMnemonic } from "@scure/bip39";
import { networkById, publicClient, type Network } from "./chains";

export const newPhrase = () => generateMnemonic(english, 128);

export const normalisePhrase = (phrase: string) => phrase.trim().toLowerCase().split(/\s+/).join(" ");

/** Returns the account, or null when the words or checksum are not valid BIP-39. */
export function accountFrom(phrase: string) {
  const clean = normalisePhrase(phrase);
  // viem does not verify the checksum, so a typo could silently open a different wallet.
  return validateMnemonic(clean, english) ? mnemonicToAccount(clean) : null;
}

export const shortAddress = (a: string) => `${a.slice(0, 6)}…${a.slice(-4)}`;

export function formatAmount(wei: bigint) {
  const n = Number(formatEther(wei));
  if (n === 0) return "0";
  if (n < 0.000001) return "<0.000001";
  return n.toLocaleString("en-US", { maximumFractionDigits: 6 });
}

/** Cost ceiling for a transfer. Rollups may add a small data fee on top. */
export async function quoteTransfer(network: Network, from: Address, to: Address, value: bigint) {
  const client = publicClient(network);
  const [gas, fees, balance] = await Promise.all([
    client.estimateGas({ account: from, to, value }),
    client.estimateFeesPerGas(),
    client.getBalance({ address: from }),
  ]);
  return { gas, ...fees, maxFee: gas * fees.maxFeePerGas, balance };
}

export type Quote = Awaited<ReturnType<typeof quoteTransfer>>;

export async function sendTransfer(
  phrase: string,
  network: Network,
  to: Address,
  value: bigint,
  quote: Quote,
) {
  const client = createWalletClient({
    account: mnemonicToAccount(phrase),
    chain: network.chain,
    transport: http(),
  });
  return client.sendTransaction({
    to,
    value,
    gas: quote.gas,
    maxFeePerGas: quote.maxFeePerGas,
    maxPriorityFeePerGas: quote.maxPriorityFeePerGas,
  });
}

export type SentTx = {
  hash: Hash;
  chainId: number;
  to: Address;
  value: string;
  at: number;
  status: "pending" | "confirmed" | "failed";
};

const historyKey = (address: string) => `lumbra.sent.${address.toLowerCase()}`;

export function loadSent(address: string): SentTx[] {
  try {
    return JSON.parse(localStorage.getItem(historyKey(address)) ?? "[]");
  } catch {
    return [];
  }
}

export const saveSent = (address: string, list: SentTx[]) =>
  localStorage.setItem(historyKey(address), JSON.stringify(list.slice(0, 100)));

export const clearSent = (address: string) => localStorage.removeItem(historyKey(address));

export async function refreshStatus(tx: SentTx): Promise<SentTx> {
  if (tx.status !== "pending") return tx;
  try {
    const receipt = await publicClient(networkById(tx.chainId)).getTransactionReceipt({ hash: tx.hash });
    return { ...tx, status: receipt.status === "success" ? "confirmed" : "failed" };
  } catch {
    return tx; // not mined yet
  }
}
