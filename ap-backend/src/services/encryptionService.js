import crypto from 'crypto';
import config from '../config/env.js';

const ALGORITHM = 'aes-256-gcm';

function getKey(key = config.encryption.key) {
  if (!key || !/^[0-9a-fA-F]{64}$/.test(key)) {
    throw new Error('ENCRYPTION_KEY must be a 64 character hex string (32 bytes)');
  }
  return Buffer.from(key, 'hex');
}

export class EncryptionService {
  // Output format: iv:authTag:ciphertext (all hex). GCM also detects tampering on decrypt.
  static encrypt(data, key) {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv(ALGORITHM, getKey(key), iv);
    const encrypted = Buffer.concat([cipher.update(String(data), 'utf8'), cipher.final()]);
    return [
      iv.toString('hex'),
      cipher.getAuthTag().toString('hex'),
      encrypted.toString('hex'),
    ].join(':');
  }

  static decrypt(payload, key) {
    const [iv, tag, encrypted] = String(payload).split(':');
    if (!iv || !tag || !encrypted) throw new Error('Invalid encrypted payload');
    const decipher = crypto.createDecipheriv(ALGORITHM, getKey(key), Buffer.from(iv, 'hex'));
    decipher.setAuthTag(Buffer.from(tag, 'hex'));
    return Buffer.concat([
      decipher.update(Buffer.from(encrypted, 'hex')),
      decipher.final(),
    ]).toString('utf8');
  }

  static encryptObject(object, key) {
    return EncryptionService.encrypt(JSON.stringify(object), key);
  }

  static decryptObject(payload, key) {
    return JSON.parse(EncryptionService.decrypt(payload, key));
  }
}

export default EncryptionService;
