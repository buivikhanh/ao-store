import { describe, test, expect } from '@jest/globals';
import { EncryptionService } from '../../src/services/encryptionService.js';

const KEY = 'a'.repeat(64);
const OTHER_KEY = 'b'.repeat(64);

describe('EncryptionService', () => {
  test('round-trips text and objects', () => {
    expect(EncryptionService.decrypt(EncryptionService.encrypt('0123456789', KEY), KEY)).toBe(
      '0123456789'
    );
    const data = { phone: '0901234567', name: 'Nguyễn Văn A' };
    expect(
      EncryptionService.decryptObject(EncryptionService.encryptObject(data, KEY), KEY)
    ).toEqual(data);
  });

  test('uses a random IV so identical plaintexts differ', () => {
    expect(EncryptionService.encrypt('test@example.com', KEY)).not.toBe(
      EncryptionService.encrypt('test@example.com', KEY)
    );
  });

  test('does not leak the plaintext in the output', () => {
    expect(EncryptionService.encrypt('super-secret-phone', KEY)).not.toContain(
      'super-secret-phone'
    );
  });

  test('fails to decrypt with the wrong key or tampered data', () => {
    const encrypted = EncryptionService.encrypt('secret', KEY);
    expect(() => EncryptionService.decrypt(encrypted, OTHER_KEY)).toThrow();

    const [iv, tag, data] = encrypted.split(':');
    const flipped = `${data.slice(0, -1)}${data.endsWith('0') ? '1' : '0'}`;
    expect(() => EncryptionService.decrypt([iv, tag, flipped].join(':'), KEY)).toThrow();
  });

  test('rejects malformed payloads and invalid keys', () => {
    expect(() => EncryptionService.decrypt('nonsense', KEY)).toThrow('Invalid encrypted payload');
    expect(() => EncryptionService.encrypt('x', 'short-key')).toThrow('ENCRYPTION_KEY');
  });
});
