export async function hmacSignHex(sessionKeyHex, message) {
  const keyBytes = hexToUint8(sessionKeyHex);
  const key = await crypto.subtle.importKey('raw', keyBytes, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message));
  return bufferToHex(sig);
}

function hexToUint8(hex) {
  if (hex.length % 2 !== 0) hex = '0' + hex;
  const arr = new Uint8Array(hex.length / 2);
  for (let i = 0; i < arr.length; i++) arr[i] = parseInt(hex.substr(i * 2, 2), 16);
  return arr.buffer;
}

function bufferToHex(buf) {
  const a = new Uint8Array(buf);
  return Array.from(a).map((b)=>b.toString(16).padStart(2,'0')).join('');
}
