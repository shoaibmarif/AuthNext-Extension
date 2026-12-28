import test from 'node:test';
import assert from 'node:assert/strict';
import { base32Decode, generate, normalize, parseUri } from './otp.js';
import encodeQR from './vendor/qr/index.js';
import decodeQR from './vendor/qr/decode.js';

test('codes match the RFC 6238 vectors', async () => {
  const sha1 = 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ'; // "12345678901234567890"
  const sha256 = 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQGEZA';
  const code = (secret, algorithm, seconds) => generate({ secret, algorithm, digits: 8, period: 30 }, seconds * 1000);
  assert.equal(await code(sha1, 'SHA1', 59), '94287082');
  assert.equal(await code(sha1, 'SHA1', 20000000000), '65353130');
  assert.equal(await code(sha256, 'SHA256', 59), '46119246');
});

test('a scanned QR code becomes an account', () => {
  const uri = 'otpauth://totp/A%20%26%20B:me%40x.com?secret=jbswy3dpehpk3pxp&issuer=A%20%26%20B&algorithm=SHA256&digits=8&period=60';
  const bits = encodeQR(uri, 'raw', { scale: 4 });
  const size = bits.length, data = new Uint8ClampedArray(size * size * 4);
  bits.flat().forEach((dark, i) => data.set([dark ? 0 : 255, dark ? 0 : 255, dark ? 0 : 255, 255], i * 4));
  assert.deepEqual(parseUri(decodeQR({ width: size, height: size, data })),
    [{ type: 'totp', issuer: 'A & B', name: 'me@x.com', secret: 'JBSWY3DPEHPK3PXP', algorithm: 'SHA256', digits: 8, period: 60, category: '' }]);

  const [{ issuer, name, digits, period }] = parseUri('otpauth://totp/Site:%20bob?secret=JBSWY3DP');
  assert.deepEqual({ issuer, name, digits, period }, { issuer: 'Site', name: 'bob', digits: 6, period: 30 });
});

test('a Google Authenticator export is read', () => {
  const field = (id, value) => typeof value === 'number' ? [id << 3, value] : [(id << 3) | 2, value.length, ...value];
  const entry = (secret, label, issuer, type) => field(1, [
    ...field(1, [...base32Decode(secret)]), ...field(2, [...Buffer.from(label)]), ...field(3, [...Buffer.from(issuer)]),
    ...field(4, 1), ...field(5, 1), ...field(6, type)]);
  const link = (...entries) => `otpauth-migration://offline?data=${encodeURIComponent(Buffer.from(entries.flat()).toString('base64'))}`;
  const accounts = parseUri(link(entry('JBSWY3DPEHPK3PXP', 'GitHub:me', 'GitHub', 2), entry('MFRGGZDF', 'solo', '', 2)));
  assert.deepEqual(accounts.map(({ issuer, name, secret }) => [issuer, name, secret]),
    [['GitHub', 'me', 'JBSWY3DPEHPK3PXP'], ['', 'solo', 'MFRGGZDF']]);
  assert.throws(() => parseUri(link(entry('MFRGGZDF', 'x', 'Bank', 1))), /"Bank" uses counter-based/);
});

test('bad QR codes and import entries are rejected', () => {
  for (const bad of ['hello', 'https://example.com', 'otpauth://hotp/x?secret=JBSWY3DP', 'otpauth://totp/x', 'otpauth://totp/x?secret=0189', 'otpauth://totp/x?secret=JBSWY3DP&digits=99', 'otpauth://totp/x?secret=JBSWY3DP&period=0', 'otpauth-migration://offline?data=CgU%3D']) {
    assert.throws(() => parseUri(bad), Error, bad);
  }
  assert.throws(() => normalize({ issuer: 'x', secret: 5 }));
});
