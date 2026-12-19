import { createPublicClient, http } from "viem";
import { arbitrumSepolia, baseSepolia, sepolia } from "viem/chains";

// Test networks only. Have the app audited before adding a mainnet here.
export const NETWORKS = [
  { chain: sepolia, name: "Ethereum Sepolia", short: "Ethereum", color: "#ff6a13" },
  { chain: baseSepolia, name: "Base Sepolia", short: "Base", color: "#2f6bff" },
  { chain: arbitrumSepolia, name: "Arbitrum Sepolia", short: "Arbitrum", color: "#12b5a5" },
] as const;

export type Network = (typeof NETWORKS)[number];

export const networkById = (id: number): Network =>
  NETWORKS.find((n) => n.chain.id === id) ?? NETWORKS[0];

export const publicClient = (network: Network) =>
  createPublicClient({ chain: network.chain, transport: http(undefined, { timeout: 12_000 }) });

export const explorerTx = (network: Network, hash: string) =>
  `${network.chain.blockExplorers.default.url}/tx/${hash}`;
