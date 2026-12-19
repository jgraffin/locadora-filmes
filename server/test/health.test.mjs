import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.mjs';

test('GET /api/health retorna ok e aplica migrações', async (t) => {
  const { server, db } = createApp();
  await new Promise((r) => server.listen(0, r));
  t.after(() => { server.close(); db.close(); });
  const base = `http://127.0.0.1:${server.address().port}`;
  const res = await fetch(`${base}/api/health`);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { status: 'ok' });
  const applied = db.prepare('SELECT version FROM schema_migrations').all().map((r) => r.version);
  assert.ok(applied.includes(1));
});
