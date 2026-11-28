import { randomBytes, scryptSync, timingSafeEqual } from 'crypto';

interface Db {
  query(sql: string, params: unknown[]): Promise<unknown[]>;
}

// SQL Injection: consulta parametrizada, el dato nunca se concatena al SQL
export function findUserByName(db: Db, username: string): Promise<unknown[]> {
  return db.query('SELECT * FROM Users WHERE username = ?', [username]);
}

// XSS: se escapa todo lo que viene del usuario antes de insertarlo en HTML
export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderUserInput(userInput: string): string {
  return `<div>${escapeHtml(userInput)}</div>`;
}

// CSRF: token aleatorio por sesión, comparado en tiempo constante
export function createCsrfToken(): string {
  return randomBytes(32).toString('hex');
}

export function isValidCsrfToken(expected: string, received: string): boolean {
  const a = Buffer.from(expected);
  const b = Buffer.from(received);
  return a.length === b.length && timingSafeEqual(a, b);
}

interface ChangePasswordRequest {
  body: { newPassword?: string; csrfToken?: string };
  session: { csrfToken: string };
}

export function canChangePassword(req: ChangePasswordRequest): boolean {
  const { newPassword, csrfToken } = req.body;
  return (
    typeof newPassword === 'string' &&
    newPassword.length >= 12 &&
    typeof csrfToken === 'string' &&
    isValidCsrfToken(req.session.csrfToken, csrfToken)
  );
}

// Deserialización: se valida el formato y se controla el error
export function parseJsonBody(raw: string): Record<string, unknown> | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
    return null;
  } catch {
    return null;
  }
}

// Credenciales: nunca en el código, siempre desde variables de entorno
export const config = {
  dbUsername: process.env.DB_USERNAME,
  dbPassword: process.env.DB_PASSWORD,
  apiKey: process.env.API_KEY,
};

// Contraseñas: hash con sal (scrypt), no texto plano
export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(':');
  const candidate = scryptSync(password, salt, 64);
  return timingSafeEqual(candidate, Buffer.from(hash, 'hex'));
}
