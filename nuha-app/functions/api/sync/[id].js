// Cloudflare Pages Function: encrypted sync store for the app.
//
//   GET  /api/sync/:id  -> { rev, data }   (404 with { rev: 0, data: null } when nothing saved yet)
//   PUT  /api/sync/:id  <- { base, data }  -> { rev }   (409 with current { rev, data } if base is stale)
//
// :id is a SHA-256 of the sync code; data is AES-GCM ciphertext made on the device.
// The server never sees the code or readable data.
// Needs a D1 database bound to this Pages project as "DB" (Settings -> Bindings -> D1 database).

const MAX_BYTES = 1_900_000; // D1 row limit is 2 MB

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
});

async function ensureTable(db) {
  await db.prepare('CREATE TABLE IF NOT EXISTS sync (id TEXT PRIMARY KEY, rev INTEGER NOT NULL, data TEXT NOT NULL, at INTEGER NOT NULL)').run();
}

export async function onRequest({ request, params, env }) {
  const id = String(params.id || '');
  if (!/^[a-f0-9]{64}$/.test(id)) return json({ error: 'bad id' }, 400);
  if (!env.DB) return json({ error: 'Sync database not set up (D1 binding "DB" missing)' }, 503);
  const db = env.DB;
  await ensureTable(db);

  if (request.method === 'GET') {
    const row = await db.prepare('SELECT rev, data FROM sync WHERE id = ?').bind(id).first();
    return row ? json({ rev: row.rev, data: row.data }) : json({ rev: 0, data: null }, 404);
  }

  if (request.method === 'PUT') {
    const text = await request.text();
    if (text.length > MAX_BYTES + 200) return json({ error: 'too large' }, 413);
    let body;
    try { body = JSON.parse(text); } catch (e) { return json({ error: 'bad json' }, 400); }
    const base = Number(body.base) || 0;
    if (typeof body.data !== 'string' || !body.data.startsWith('v1.') || body.data.length > MAX_BYTES) return json({ error: 'bad data' }, 400);
    const now = Date.now();
    const res = base === 0
      ? await db.prepare('INSERT INTO sync (id, rev, data, at) VALUES (?, 1, ?, ?) ON CONFLICT(id) DO NOTHING').bind(id, body.data, now).run()
      : await db.prepare('UPDATE sync SET rev = rev + 1, data = ?, at = ? WHERE id = ? AND rev = ?').bind(body.data, now, id, base).run();
    if (!res.meta || res.meta.changes !== 1) {
      const row = await db.prepare('SELECT rev, data FROM sync WHERE id = ?').bind(id).first();
      return json(row ? { rev: row.rev, data: row.data } : { rev: 0, data: null }, 409);
    }
    return json({ rev: base + 1 });
  }

  return json({ error: 'method not allowed' }, 405);
}
