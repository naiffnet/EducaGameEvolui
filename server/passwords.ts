import { Buffer } from 'node:buffer';
import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

// Buffer importado de node:buffer: no Deno (Edge Function do Supabase) ele não é global.

/** Custo padrão do scrypt (o do Node). Só os testes usam um valor menor. */
export const DEFAULT_SCRYPT_COST = 16384;

export const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');

export const newSessionToken = () => randomBytes(32).toString('hex');

/** Protege o hash do app (SHA-256 com o e-mail) com scrypt e sal aleatório */
export function protectHash(clientHash: string, cost: number = DEFAULT_SCRYPT_COST): string {
  const salt = randomBytes(16);
  return `scrypt$${cost}$${salt.toString('hex')}$${scryptSync(clientHash, salt, 32, { N: cost }).toString('hex')}`;
}

export function verifyProtected(stored: string, clientHash: string): boolean {
  const [scheme, costText, saltHex, keyHex] = stored.split('$');
  const cost = Number(costText);
  if (scheme !== 'scrypt' || !Number.isInteger(cost) || !saltHex || !keyHex) return false;
  const expected = Buffer.from(keyHex, 'hex');
  const actual = scryptSync(clientHash, Buffer.from(saltHex, 'hex'), expected.length, { N: cost });
  return timingSafeEqual(expected, actual);
}
