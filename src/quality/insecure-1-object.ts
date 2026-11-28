import express, { Request, Response } from 'express';
import { escapeHtml } from './insecure-2-object';

export const app = express();

// No revelar el framework en las cabeceras
app.disable('x-powered-by');
app.use(express.urlencoded({ extended: false }));

export function greet(req: Request, res: Response): void {
  const username = String(req.body?.username ?? '');
  // La salida se escapa: <script> se muestra como texto, no se ejecuta
  res.send(
    `<!doctype html><html><body><p>Hello ${escapeHtml(username)}</p></body></html>`
  );
}

app.post('/', greet);

if (require.main === module) {
  app.listen(3000, () => {
    console.log('Server is running on port 3000');
  });
}
