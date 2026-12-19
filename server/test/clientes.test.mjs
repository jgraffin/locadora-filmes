import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.mjs';
import { normalizeTelefone } from '../src/clientes.mjs';

async function setup(t) {
  const { server, db } = createApp();
  await new Promise((r) => server.listen(0, r));
  t.after(() => { server.close(); db.close(); });
  return { base: `http://127.0.0.1:${server.address().port}`, db };
}

const post = (base, body) => fetch(`${base}/api/clientes`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

test('cadastra cliente válido em uma chamada e ele fica disponível na listagem', async (t) => {
  const { base, db } = await setup(t);
  const res = await post(base, { nome: ' Ana Souza ', telefone: '11999998888', email: 'Ana@Example.com' });
  assert.equal(res.status, 201);
  const body = await res.json();
  assert.equal(body.nome, 'Ana Souza');
  assert.equal(body.email, 'ana@example.com');
  const list = await (await fetch(`${base}/api/clientes`)).json();
  assert.equal(list.length, 1);
  assert.equal(db.prepare('SELECT COUNT(*) c FROM clientes').get().c, 1);
});

test('dado inválido retorna 422 com erros em linha e não cria registro', async (t) => {
  const { base, db } = await setup(t);
  const res = await post(base, { nome: '', telefone: 'abc', email: 'invalido' });
  assert.equal(res.status, 422);
  const body = await res.json();
  assert.ok(body.errors.nome);
  assert.ok(body.errors.telefone);
  assert.ok(body.errors.email);
  assert.equal(db.prepare('SELECT COUNT(*) c FROM clientes').get().c, 0);
});

test('telefone formatado "(11) 99999-8888" é aceito, salvo normalizado e duplicidade por formatação é 409', async (t) => {
  assert.equal(normalizeTelefone('(11) 99999-8888'), '11999998888');
  assert.equal(normalizeTelefone('+55 11 99999-8888'), '11999998888');
  assert.equal(normalizeTelefone('11 99999-8888'), '11999998888');
  const { base, db } = await setup(t);
  const res = await post(base, { nome: 'Beto', telefone: '(11) 99999-8888', email: 'beto@x.com' });
  assert.equal(res.status, 201);
  assert.equal((await res.json()).telefone, '11999998888');
  assert.equal(db.prepare('SELECT telefone FROM clientes').get().telefone, '11999998888');

  for (const variant of ['11999998888', '+55 11 99999-8888', '11 99999-8888']) {
    const dup = await post(base, { nome: 'Outro', telefone: variant, email: `outro-${variant.length}@x.com` });
    assert.equal(dup.status, 409, variant);
    assert.match((await dup.json()).message, /telefone/i);
  }
  assert.equal(db.prepare('SELECT COUNT(*) c FROM clientes').get().c, 1);
});

test('duplicidade por e-mail ou telefone retorna 409 claro e não cria segundo registro', async (t) => {
  const { base, db } = await setup(t);
  assert.equal((await post(base, { nome: 'Ana', telefone: '11911111111', email: 'ana@x.com' })).status, 201);

  const dupEmail = await post(base, { nome: 'Outra', telefone: '11922222222', email: 'ANA@x.com' });
  assert.equal(dupEmail.status, 409);
  assert.match((await dupEmail.json()).message, /e-mail/i);

  const dupTel = await post(base, { nome: 'Outra', telefone: '11911111111', email: 'outra@x.com' });
  assert.equal(dupTel.status, 409);
  assert.match((await dupTel.json()).message, /telefone/i);

  assert.equal(db.prepare('SELECT COUNT(*) c FROM clientes').get().c, 1);
});
