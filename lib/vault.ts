// The recovery phrase is encrypted with a key derived from the password.
// Only the ciphertext is ever written to localStorage.
const KEY = "lumbra.vault.v1";
const ITERATIONS = 600_000;

type StoredVault = { v: 1; iterations: number; salt: string; iv: string; data: string };

const encode = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));
const decode = (text: string) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

async function deriveKey(password: string, salt: Uint8Array<ArrayBuffer>, iterations: number) {
  const material = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

export function hasVault() {
  return localStorage.getItem(KEY) !== null;
}

export async function saveVault(phrase: string, password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt, ITERATIONS);
  const data = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    new TextEncoder().encode(phrase),
  );
  const vault: StoredVault = {
    v: 1,
    iterations: ITERATIONS,
    salt: encode(salt),
    iv: encode(iv),
    data: encode(new Uint8Array(data)),
  };
  localStorage.setItem(KEY, JSON.stringify(vault));
}

/** Throws if the password is wrong: AES-GCM authenticates the ciphertext. */
export async function openVault(password: string) {
  const raw = localStorage.getItem(KEY);
  if (!raw) throw new Error("No wallet on this device");
  const vault = JSON.parse(raw) as StoredVault;
  const key = await deriveKey(password, decode(vault.salt), vault.iterations);
  const plain = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: decode(vault.iv) },
    key,
    decode(vault.data),
  );
  return new TextDecoder().decode(plain);
}

export function deleteVault() {
  localStorage.removeItem(KEY);
}
