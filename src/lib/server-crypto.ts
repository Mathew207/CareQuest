import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'crypto';

const algorithm = 'aes-256-cbc';
const password = process.env.ENCRYPTION_KEY || 'kerala-cure-quest-secret-key';
const salt = 'kerala-salt';
const key = scryptSync(password, salt, 32);

export function encrypt(text: string) {
  const iv = randomBytes(16);
  const cipher = createCipheriv(algorithm, key, iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return iv.toString('hex') + ':' + encrypted;
}

export function decrypt(text: string) {
  const [ivHex, encryptedText] = text.split(':');
  if (!ivHex || !encryptedText) return text; // Fallback for unencrypted during development if needed
  const iv = Buffer.from(ivHex, 'hex');
  const decipher = createDecipheriv(algorithm, key, iv);
  let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}
