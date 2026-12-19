import { createServer } from 'node:http';
import { openDatabase } from './db.mjs';
import { registerClienteRoutes } from './clientes.mjs';

export function createApp(db = openDatabase()) {
  const server = createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    if (req.method === 'GET' && url.pathname === '/api/health') {
      return json(res, 200, { status: 'ok' });
    }
    if (url.pathname.startsWith('/api/clientes')) {
      return registerClienteRoutes(req, res, url, db);
    }
    return json(res, 404, { error: 'not_found', message: 'Rota não encontrada.' });
  });
  return { server, db };
}

export function json(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

export async function readJson(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const text = Buffer.concat(chunks).toString('utf8');
  if (!text) return {};
  return JSON.parse(text);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const port = Number(process.env.PORT || 3000);
  const { server } = createApp(process.env.DB_PATH ? openDatabase(process.env.DB_PATH) : undefined);
  server.listen(port, () => console.log(`API em http://localhost:${port}`));
}
