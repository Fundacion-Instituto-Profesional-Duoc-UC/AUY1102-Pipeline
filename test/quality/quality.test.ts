import { Request, Response } from 'express';
import { fetchData } from '../../src';
import { EmailService, UserRepository, finalResult, message } from '../../src/quality/errores-object';
import { greet } from '../../src/quality/insecure-1-object';
import {
  canChangePassword,
  createCsrfToken,
  escapeHtml,
  findUserByName,
  hashPassword,
  isValidCsrfToken,
  parseJsonBody,
  renderUserInput,
  verifyPassword,
} from '../../src/quality/insecure-2-object';

describe('errores-object (consistencia, adaptabilidad, responsabilidad)', () => {
  it('mantiene tipos coherentes', () => {
    expect(finalResult).toBe(20);
    expect(message).toBe('10');
  });

  it('UserRepository guarda y recupera usuarios', () => {
    const repo = new UserRepository();
    repo.save({ id: '1', name: 'Ana' });
    expect(repo.getUserData('1')).toEqual({ id: '1', name: 'Ana' });
    expect(repo.getUserData('2')).toBeUndefined();
  });

  it('EmailService cuenta los correos enviados', () => {
    const service = new EmailService();
    service.sendEmail('a@b.cl', 'Hola');
    expect(service.sentCount).toBe(1);
  });
});

describe('insecure-2-object (versión corregida)', () => {
  it('SQL injection: el dato va como parámetro, no dentro del SQL', async () => {
    const query = jest.fn().mockResolvedValue([]);
    await findUserByName({ query }, "admin'; DROP TABLE Users; --");
    expect(query).toHaveBeenCalledWith(
      'SELECT * FROM Users WHERE username = ?',
      ["admin'; DROP TABLE Users; --"]
    );
  });

  it('XSS: escapa HTML', () => {
    expect(escapeHtml(`<script>alert("x")</script>&'`)).toBe(
      '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;&amp;&#39;'
    );
    expect(renderUserInput('<b>')).toBe('<div>&lt;b&gt;</div>');
  });

  it('CSRF: acepta solo el token de la sesión', () => {
    const token = createCsrfToken();
    expect(isValidCsrfToken(token, token)).toBe(true);
    expect(isValidCsrfToken(token, createCsrfToken())).toBe(false);
    expect(isValidCsrfToken(token, 'corto')).toBe(false);

    const session = { csrfToken: token };
    expect(canChangePassword({ body: { newPassword: 'una-clave-larga-1', csrfToken: token }, session })).toBe(true);
    expect(canChangePassword({ body: { newPassword: 'una-clave-larga-1', csrfToken: 'x' }, session })).toBe(false);
    expect(canChangePassword({ body: { newPassword: 'corta', csrfToken: token }, session })).toBe(false);
  });

  it('Deserialización: valida el JSON', () => {
    expect(parseJsonBody('{"a":1}')).toEqual({ a: 1 });
    expect(parseJsonBody('[1,2]')).toBeNull();
    expect(parseJsonBody('no es json')).toBeNull();
  });

  it('Contraseñas: hash con sal y verificación', () => {
    const stored = hashPassword('password-segura');
    expect(stored).not.toContain('password-segura');
    expect(verifyPassword('password-segura', stored)).toBe(true);
    expect(verifyPassword('otra', stored)).toBe(false);
  });
});

describe('insecure-1-object (servidor)', () => {
  it('escapa el nombre recibido', () => {
    const send = jest.fn();
    greet({ body: { username: '<script>1</script>' } } as Request, { send } as unknown as Response);
    expect(send.mock.calls[0][0]).toContain('&lt;script&gt;');
    expect(send.mock.calls[0][0]).not.toContain('<script>');
  });

  it('tolera un body vacío', () => {
    const send = jest.fn();
    greet({} as Request, { send } as unknown as Response);
    expect(send).toHaveBeenCalled();
  });
});

describe('fetchData (sin secretos en el código)', () => {
  afterEach(() => jest.restoreAllMocks());

  it('exige API key', async () => {
    await expect(fetchData(undefined)).rejects.toThrow('API_KEY');
  });

  it('envía la clave en la cabecera Authorization', async () => {
    const fetchMock = jest
      .spyOn(global, 'fetch')
      .mockResolvedValue({ ok: true, json: async () => ({ ok: 1 }) } as Response);
    await expect(fetchData('k')).resolves.toEqual({ ok: 1 });
    expect(fetchMock).toHaveBeenCalledWith('https://api.example.com/data', {
      headers: { Authorization: 'Bearer k' },
    });
  });

  it('falla si la respuesta no es 2xx', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValue({ ok: false, status: 500 } as Response);
    await expect(fetchData('k')).rejects.toThrow('500');
  });
});
