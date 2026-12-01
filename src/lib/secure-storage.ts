// RB Agent — Secure Storage (pehla version, workspace mein)
// Chat-Interface-Pro ke lib/storage.ts ki jagah.
// Purana code chats aur API keys ko browser localStorage mein PLAIN save karta tha.
// Yeh file uski jagah encrypted storage ka design + code hai.
//
// Rules:
//   1. API keys kabhi browser/phone storage mein save NAHI hongi — keys sirf
//      server par env / Secrets mein rahengi. Yeh file keys ko save karne se
//      mana karti hai.
//   2. Chat aur settings sirf ENCRYPTED save honge — AES-GCM, WebCrypto.
//   3. Chabi (encryption key) kabhi storage mein save NAHI hogi — har baar
//      Vinay ke device passphrase se PBKDF2 se banegi, aur sirf memory mein rahegi.
//   4. Yeh code abhi chalaya/test nahi hua hai — sirf likha gaya hai.

const RB_AGENT_PREFIX = "rb_agent_v1:";
const SALT_KEY = "rb_agent_v1:salt";

// Salt ek baar banta hai, sirf salt save hota hai (salt chabi nahi hoti).
function getOrCreateSalt(): Uint8Array<ArrayBuffer> {
  const raw = localStorage.getItem(SALT_KEY);
  if (raw) return Uint8Array.from(atob(raw), (c) => c.charCodeAt(0));
  const salt = crypto.getRandomValues(new Uint8Array(16));
  localStorage.setItem(SALT_KEY, btoa(String.fromCharCode(...salt)));
  return salt;
}

// Device passphrase se encryption key banana (PBKDF2, 100k baar).
// Passphrase Vinay ke phone ke lock / RB Agent ke andar se aayega —
// is file mein, code mein, ya chat mein kabhi nahi likha jayega.
async function deriveKey(passphrase: string): Promise<CryptoKey> {
  const salt = getOrCreateSalt();
  const base = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(passphrase),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: 100_000, hash: "SHA-256" },
    base,
    { name: "AES-GCM", length: 256 },
    false, // extractable nahi — key bahar nahi niklegi
    ["encrypt", "decrypt"],
  );
}

export async function saveEncrypted(
  name: string,
  value: unknown,
  passphrase: string,
): Promise<void> {
  const key = await deriveKey(passphrase);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const plain = new TextEncoder().encode(JSON.stringify(value));
  const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plain);
  const packed = {
    iv: btoa(String.fromCharCode(...iv)),
    data: btoa(String.fromCharCode(...new Uint8Array(cipher))),
  };
  localStorage.setItem(RB_AGENT_PREFIX + name, JSON.stringify(packed));
}

export async function loadEncrypted<T>(
  name: string,
  passphrase: string,
): Promise<T | null> {
  const raw = localStorage.getItem(RB_AGENT_PREFIX + name);
  if (!raw) return null;
  try {
    const packed = JSON.parse(raw) as { iv: string; data: string };
    const key = await deriveKey(passphrase);
    const iv = Uint8Array.from(atob(packed.iv), (c) => c.charCodeAt(0));
    const data = Uint8Array.from(atob(packed.data), (c) => c.charCodeAt(0));
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, data);
    return JSON.parse(new TextDecoder().decode(plain)) as T;
  } catch {
    return null; // galat passphrase ya kharab data — plain mein kuch nahi dikhega
  }
}

export function clearEncrypted(name: string): void {
  localStorage.removeItem(RB_AGENT_PREFIX + name);
}

// API keys ke liye — SAaf mana hai. Koi bhi key save karne ki koshish kare to
// error dega, chupchap save nahi karega.
export function saveApiKey(): never {
  throw new Error(
    "RB Agent: API keys device par save nahi hoti. Keys sirf server par env / Secrets mein rahengi.",
  );
}
