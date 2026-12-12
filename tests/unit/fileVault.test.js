'use strict';

process.env.NODE_ENV = 'test';
process.env.FILE_ENCRYPTION_KEY = '1'.repeat(64);

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {
  decryptBuffer,
  encryptBuffer,
  isEnvelope,
  readStored,
  rewriteEncrypted,
  saveEncrypted,
} = require('../../server/services/fileVault');

test('encrypts and decrypts file contents using the vault envelope', () => {
  const original = Buffer.from('synthetic medical record');
  const encrypted = encryptBuffer(original);

  assert.equal(encrypted.subarray(0, 4).toString('ascii'), 'MSV1');
  assert.equal(isEnvelope(encrypted), true);
  assert.deepEqual(decryptBuffer(encrypted).plaintext, original);
  assert.equal(decryptBuffer(encrypted).legacyPlaintext, false);
});

test('rejects encrypted content when its authentication tag or ciphertext is changed', () => {
  const encrypted = encryptBuffer(Buffer.from('record'));
  encrypted[encrypted.length - 1] ^= 1;

  assert.throws(
    () => decryptBuffer(encrypted),
    { message: /integrity check failed/ },
  );
});

test('keeps legacy plaintext readable unless strict mode is requested', () => {
  const plaintext = Buffer.from('legacy record');

  assert.equal(decryptBuffer(plaintext).legacyPlaintext, true);
  assert.deepEqual(decryptBuffer(plaintext).plaintext, plaintext);
  assert.throws(() => decryptBuffer(plaintext, { strict: true }), {
    message: /not encrypted/,
  });
});

test('persists encrypted files and rewrites legacy files in place', (t) => {
  const uploadsDir = fs.mkdtempSync(path.join(os.tmpdir(), 'medisage-vault-test-'));
  t.after(() => fs.rmSync(uploadsDir, { recursive: true, force: true }));

  const saved = saveEncrypted(Buffer.from('new record'), {
    originalExtension: '.TXT',
    uploadsDir,
  });
  const savedPath = path.join(uploadsDir, saved.storedName);

  assert.equal(path.extname(saved.storedName), '.txt');
  assert.equal(isEnvelope(fs.readFileSync(savedPath)), true);
  assert.equal(readStored(savedPath).plaintext.toString(), 'new record');

  const legacyPath = path.join(uploadsDir, 'legacy.txt');
  fs.writeFileSync(legacyPath, 'old record');
  assert.equal(rewriteEncrypted(legacyPath), true);
  assert.equal(isEnvelope(fs.readFileSync(legacyPath)), true);
  assert.equal(readStored(legacyPath).plaintext.toString(), 'old record');
  assert.equal(rewriteEncrypted(legacyPath), false);
});
