/**
 * Local-first client-side encryption vault using native Web Crypto API.
 * Uses PBKDF2-SHA256 (150,000 iterations) + AES-GCM (256-bit) with random salt & IV.
 * Works in modern browsers and Node 22 (`globalThis.crypto.subtle`).
 */
const ITERATIONS = 150000;

function bytesToBase64(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return globalThis.btoa(binary);
}

function base64ToBytes(base64) {
  const binary = globalThis.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function isCryptoVaultAvailable() {
  return Boolean(globalThis.crypto?.subtle && globalThis.crypto?.getRandomValues);
}

async function deriveKey(passphrase, saltBytes, iterations = ITERATIONS) {
  const encoder = new TextEncoder();
  const baseKey = await globalThis.crypto.subtle.importKey(
    'raw',
    encoder.encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return globalThis.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: saltBytes,
      iterations,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptVaultData(data, passphrase) {
  if (!isCryptoVaultAvailable()) {
    throw new Error('Web Crypto encryption is unavailable in this browser.');
  }
  if (typeof passphrase !== 'string' || passphrase.length < 4) {
    throw new Error('Choose a passphrase with at least 4 characters.');
  }
  const salt = globalThis.crypto.getRandomValues(new Uint8Array(16));
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(passphrase, salt, ITERATIONS);
  const encoded = new TextEncoder().encode(JSON.stringify(data));
  const ciphertext = await globalThis.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encoded
  );
  return {
    version: 1,
    cipher: 'AES-GCM',
    kdf: 'PBKDF2-SHA256',
    iterations: ITERATIONS,
    salt: bytesToBase64(salt),
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(new Uint8Array(ciphertext)),
  };
}

export async function decryptVaultData(envelope, passphrase) {
  if (!isCryptoVaultAvailable()) {
    throw new Error('Web Crypto decryption is unavailable in this browser.');
  }
  if (!envelope || typeof passphrase !== 'string' || !passphrase) {
    throw new Error('Please enter your passphrase.');
  }
  let salt;
  let iv;
  let ciphertext;
  try {
    salt = base64ToBytes(envelope.salt);
    iv = base64ToBytes(envelope.iv);
    ciphertext = base64ToBytes(envelope.ciphertext);
  } catch {
    throw new Error('Stored vault data appears corrupted.');
  }
  const safeIterations = Math.min(
    600000,
    Math.max(100000, Number(envelope.iterations) || ITERATIONS)
  );
  const key = await deriveKey(passphrase, salt, safeIterations);

  try {
    const plaintext = await globalThis.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      ciphertext
    );
    return JSON.parse(new TextDecoder().decode(plaintext));
  } catch {
    throw new Error('That passphrase did not unlock the vault. Please try again.');
  }
}
