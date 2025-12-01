export class XorCipher {
  constructor(keyStr) {
    const encoder = new TextEncoder();
    this.keyBytes = encoder.encode(keyStr); // UTF-8 байты ключа
    this.encoder = encoder;
    this.decoder = new TextDecoder();
  }

  // --- Core (UTF-8 XOR) ---
  xorBytes(bytes) {
    const out = new Uint8Array(bytes.length);
    for (let i = 0; i < bytes.length; i++) {
      out[i] = bytes[i] ^ this.keyBytes[i % this.keyBytes.length];
    }
    return out;
  }

  // --- API ---
  encrypt(str) {
    const bytes = this.encoder.encode(str);
    return this.xorBytes(bytes); // Uint8Array
  }

  decrypt(bytes) {
    const dec = this.xorBytes(bytes);
    return this.decoder.decode(dec);
  }

  // --- Base64 helpers ---
  encryptToString(str) {
    const bytes = this.encrypt(str);
    return String.fromCharCode(...bytes);
  }

  decryptFromString(str) {
    const bytes = Uint8Array.from(str, (c) => c.charCodeAt(0));
    return this.decrypt(bytes);
  }

  // --- Hex helpers ---
  static toHex(bytes) {
    return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  static fromHex(hex) {
    const arr = new Uint8Array(hex.length / 2);
    for (let i = 0; i < arr.length; i++) {
      arr[i] = parseInt(hex.substr(i * 2, 2), 16);
    }
    return arr;
  }

  encryptToHex(str) {
    return XorCipher.toHex(this.encrypt(str));
  }

  decryptFromHex(hex) {
    return this.decrypt(XorCipher.fromHex(hex));
  }
}
