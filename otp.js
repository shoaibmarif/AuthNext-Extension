const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function base32Decode(text) {
  let bits = 0, value = 0;
  const out = [];
  for (const char of text) {
    const index = ALPHABET.indexOf(char);
    if (index < 0) throw new Error('The secret key is not valid.');
    value = ((value << 5) | index) & 0xfff;
    bits += 5;
    if (bits >= 8) out.push((value >> (bits -= 8)) & 0xff);
  }
  return new Uint8Array(out);
}

function base32Encode(bytes) {
  let bits = 0, value = 0, out = '';
  for (const byte of bytes) {
    value = ((value << 8) | byte) & 0xfff;
    bits += 8;
    while (bits >= 5) out += ALPHABET[(value >> (bits -= 5)) & 31];
  }
  return bits ? out + ALPHABET[(value << (5 - bits)) & 31] : out;
}

/** Validates untrusted input (QR codes, import files) into an account. */
export function normalize({ issuer = '', name = '', secret = '', algorithm = 'SHA1', digits = 6, period = 30, category = '' }) {
  const account = {
    type: 'totp',
    issuer: String(issuer).trim(),
    name: String(name).trim(),
    secret: String(secret).toUpperCase().replace(/[\s=-]/g, ''),
    algorithm: String(algorithm).toUpperCase().replace('-', ''),
    digits: Number(digits),
    period: Number(period),
    category: String(category).trim(),
  };
  if (!account.issuer && !account.name) account.name = 'Account';
  if (!base32Decode(account.secret).length) throw new Error('The secret key is missing.');
  if (!['SHA1', 'SHA256', 'SHA512'].includes(account.algorithm)) throw new Error(`Unsupported algorithm "${account.algorithm}".`);
  if (![6, 7, 8].includes(account.digits)) throw new Error('Codes must have 6, 7 or 8 digits.');
  if (!Number.isInteger(account.period) || account.period < 1) throw new Error('The time period is not valid.');
  return account;
}

export async function generate({ secret, algorithm, digits, period }, now = Date.now()) {
  const message = new DataView(new ArrayBuffer(8));
  message.setBigUint64(0, BigInt(Math.floor(now / 1000 / period)));
  const hash = algorithm.replace('SHA', 'SHA-');
  const key = await crypto.subtle.importKey('raw', base32Decode(secret), { name: 'HMAC', hash }, false, ['sign']);
  const mac = new DataView(await crypto.subtle.sign('HMAC', key, message));
  const offset = mac.getUint8(mac.byteLength - 1) & 15;
  return String((mac.getUint32(offset) & 0x7fffffff) % 10 ** digits).padStart(digits, '0');
}

/** Reads the link inside a QR code, from a website or a Google Authenticator export. Returns a list of accounts. */
export function parseUri(text) {
  let url, label;
  try {
    url = new URL(text.trim());
    label = decodeURIComponent(url.pathname.replace(/^\/+/, ''));
  } catch {
    throw new Error('This QR code is not for an authenticator.');
  }
  if (url.protocol === 'otpauth-migration:') return parseMigration(url);
  if (url.protocol !== 'otpauth:') throw new Error('This QR code is not for an authenticator.');
  if (url.host.toLowerCase() !== 'totp') throw new Error('Only time-based codes are supported.');

  const { secret, issuer, algorithm, digits, period } = Object.fromEntries(url.searchParams);
  const colon = label.indexOf(':');
  const service = issuer || label.slice(0, Math.max(colon, 0));
  return [normalize({ secret, algorithm, digits, period, issuer: service, name: label === service ? '' : label.slice(colon + 1) })];
}

function* protobufFields(bytes) {
  let at = 0;
  const varint = () => {
    let value = 0, scale = 1, byte;
    do {
      if (at >= bytes.length) throw new Error('The Google Authenticator export is damaged.');
      byte = bytes[at++];
      value += (byte & 127) * scale;
      scale *= 128;
    } while (byte & 128);
    return value;
  };
  while (at < bytes.length) {
    const tag = varint(), wire = tag & 7;
    if (wire !== 0 && wire !== 2) throw new Error('The Google Authenticator export is damaged.');
    let value = varint();
    if (wire === 2) {
      if (at + value > bytes.length) throw new Error('The Google Authenticator export is damaged.');
      value = bytes.subarray(at, at += value);
    }
    yield [tag >> 3, value];
  }
}

function parseMigration(url) {
  let bytes;
  try {
    // URLSearchParams turns an unescaped base64 "+" into a space.
    bytes = Uint8Array.from(atob(url.searchParams.get('data').replace(/ /g, '+')), (c) => c.charCodeAt(0));
  } catch {
    throw new Error('The Google Authenticator export is damaged.');
  }
  const decode = (value) => new TextDecoder().decode(value ?? new Uint8Array());
  const accounts = [];
  for (const [field, value] of protobufFields(bytes)) {
    if (field !== 1) continue;
    const entry = Object.fromEntries(protobufFields(value));
    const issuer = decode(entry[3]), name = decode(entry[2]);
    if (entry[6] === 1) throw new Error(`"${issuer || name}" uses counter-based codes, which are not supported. Export again without it.`);
    accounts.push(normalize({
      issuer,
      name: issuer && name.startsWith(`${issuer}:`) ? name.slice(issuer.length + 1) : name,
      secret: base32Encode(entry[1] ?? []),
      algorithm: { 2: 'SHA256', 3: 'SHA512', 4: 'MD5' }[entry[4]],
      digits: entry[5] === 2 ? 8 : 6,
    }));
  }
  if (!accounts.length) throw new Error('The Google Authenticator export contains no accounts.');
  return accounts;
}
