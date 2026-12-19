import { json, readJson } from './app.mjs';

export function normalizeTelefone(telefone = '') {
  let digits = String(telefone).replace(/\D/g, '');
  if ((digits.length === 12 || digits.length === 13) && digits.startsWith('55')) digits = digits.slice(2);
  return digits;
}

export function validateCliente({ nome, telefone, email } = {}) {
  const errors = {};
  if (!nome?.trim()) errors.nome = 'Nome é obrigatório.';
  if (!telefone?.trim()) errors.telefone = 'Telefone é obrigatório.';
  else if (!/^[\d\s()+\-]+$/.test(telefone.trim()) || ![10, 11].includes(normalizeTelefone(telefone).length)) errors.telefone = 'Telefone inválido.';
  if (!email?.trim()) errors.email = 'E-mail é obrigatório.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = 'E-mail inválido.';
  return errors;
}

export async function registerClienteRoutes(req, res, url, db) {
  if (req.method === 'GET' && url.pathname === '/api/clientes') {
    const rows = db.prepare('SELECT id, nome, telefone, email FROM clientes ORDER BY nome').all();
    return json(res, 200, rows);
  }
  if (req.method === 'POST' && url.pathname === '/api/clientes') {
    let body;
    try { body = await readJson(req); } catch { return json(res, 400, { error: 'invalid_json', message: 'JSON inválido.' }); }
    const errors = validateCliente(body);
    if (Object.keys(errors).length) {
      return json(res, 422, { error: 'validation', message: 'Dados inválidos.', errors });
    }
    const nome = body.nome.trim();
    const telefone = normalizeTelefone(body.telefone);
    const email = body.email.trim().toLowerCase();
    const duplicate = db.prepare('SELECT email, telefone FROM clientes WHERE email = ? OR telefone = ?').get(email, telefone);
    if (duplicate) {
      const field = duplicate.email === email ? 'email' : 'telefone';
      return json(res, 409, {
        error: 'duplicate',
        message: field === 'email' ? 'Já existe um cliente com este e-mail.' : 'Já existe um cliente com este telefone.',
        errors: { [field]: field === 'email' ? 'E-mail já cadastrado.' : 'Telefone já cadastrado.' },
      });
    }
    try {
      const info = db.prepare('INSERT INTO clientes (nome, telefone, email) VALUES (?, ?, ?)').run(nome, telefone, email);
      return json(res, 201, { id: info.lastInsertRowid, nome, telefone, email });
    } catch (e) {
      if (String(e.message).includes('UNIQUE')) {
        return json(res, 409, { error: 'duplicate', message: 'Já existe um cliente com este e-mail ou telefone.' });
      }
      throw e;
    }
  }
  return json(res, 404, { error: 'not_found', message: 'Rota não encontrada.' });
}
