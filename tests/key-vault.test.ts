import { beforeAll, describe, expect, it } from 'vitest';
import { randomBytes } from 'node:crypto';
import { decryptDigitalKey, encryptDigitalKey } from '../src/lib/key-vault';
beforeAll(()=>{process.env.KEY_ENCRYPTION_SECRET=randomBytes(32).toString('base64')});
describe('digital key vault',()=>{it('encrypts and decrypts a key',()=>{const raw='NEXUS-SECRET-CODE-1234';const encrypted=encryptDigitalKey(raw);expect(encrypted).not.toContain(raw);expect(decryptDigitalKey(encrypted)).toBe(raw)});it('rejects tampered ciphertext',()=>{const encrypted=encryptDigitalKey('private-key');const parts=encrypted.split('.');parts[2]='AAAA';expect(()=>decryptDigitalKey(parts.join('.'))).toThrow()})});
