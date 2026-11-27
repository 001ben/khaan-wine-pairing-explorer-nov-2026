// Khaan wine guide server (Bun). Serves site/ and stores photos uploaded from the page.
// Photos land in site/photos/ and site/photos.json is rewritten on every change, so the
// same folder also works as a static site (GitHub Pages) with uploads switched off.
//
//   PORT=8880 HOST=127.0.0.1 bun server.ts
import { join, extname } from 'node:path';
import { appendFile, mkdir, readFile, writeFile } from 'node:fs/promises';

const SITE = join(import.meta.dir, 'site');
const DATA = join(import.meta.dir, 'data');
const PHOTOS = join(SITE, 'photos');
const LISTING = join(SITE, 'photos.json');
const INDEX = join(DATA, 'photos.jsonl');
const PORT = Number(process.env.PORT || 8880);
const HOSTS = (process.env.HOST || '127.0.0.1').split(',').map(h => h.trim()).filter(Boolean);
const SLOTS = new Set(['evening', 'uivo', 'transistor', 'stodden', 'vietti', 'fonrazade', 'manoella']);
const MAX_BYTES = 12 * 1024 * 1024;
const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json',
  '.ttf': 'font/ttf', '.txt': 'text/plain; charset=utf-8',
};
const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' };

type Photo = { id: string; slot: string; ts: string; caption?: string; deleted?: boolean };

async function listPhotos(): Promise<Photo[]> {
  const text = await readFile(INDEX, 'utf8').catch(() => '');
  const byId = new Map<string, Photo>();
  for (const line of text.split('\n')) {
    if (!line.trim()) continue;
    try { const p = JSON.parse(line) as Photo; byId.set(p.id, { ...byId.get(p.id), ...p }); } catch {}
  }
  return [...byId.values()].filter(p => !p.deleted).sort((a, b) => a.ts.localeCompare(b.ts));
}

async function writeListing() {
  await writeFile(LISTING, JSON.stringify(await listPhotos(), null, 1) + '\n');
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...headers, 'Content-Type': 'application/json' } });

async function handle(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const path = decodeURIComponent(url.pathname);

  if (path === '/api/photos' && req.method === 'GET') return json(await listPhotos());

  if (path === '/api/photos' && req.method === 'POST') {
    const slot = url.searchParams.get('slot') || 'evening';
    if (!SLOTS.has(slot)) return json({ error: 'unknown slot' }, 400);
    if (req.headers.get('content-type') !== 'image/jpeg') return json({ error: 'send image/jpeg' }, 415);
    const buf = new Uint8Array(await req.arrayBuffer());
    if (buf.length > MAX_BYTES) return json({ error: 'too big' }, 413);
    if (buf[0] !== 0xff || buf[1] !== 0xd8) return json({ error: 'not a jpeg' }, 400);
    const id = `${Date.now().toString(36)}-${crypto.randomUUID().slice(0, 6)}`;
    await writeFile(join(PHOTOS, `${id}.jpg`), buf);
    const caption = (url.searchParams.get('caption') || '').slice(0, 200);
    const photo: Photo = { id, slot, ts: new Date().toISOString(), ...(caption ? { caption } : {}) };
    await appendFile(INDEX, JSON.stringify(photo) + '\n');
    await writeListing();
    return json(photo, 201);
  }

  const edit = path.match(/^\/api\/photos\/([a-z0-9-]+)$/);
  if (edit && (req.method === 'PATCH' || req.method === 'DELETE')) {
    const photos = await listPhotos();
    if (!photos.some(p => p.id === edit[1])) return json({ error: 'not found' }, 404);
    let change: Partial<Photo> = { deleted: true };
    if (req.method === 'PATCH') {
      const body = await req.json().catch(() => ({})) as { slot?: string; caption?: string };
      change = {};
      if (body.slot && SLOTS.has(body.slot)) change.slot = body.slot;
      if (typeof body.caption === 'string') change.caption = body.caption.slice(0, 200);
    }
    await appendFile(INDEX, JSON.stringify({ id: edit[1], ...change }) + '\n');
    await writeListing();
    return json({ ok: true });
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('Method not allowed', { status: 405, headers });
  if (path.includes('..')) return new Response('Not found', { status: 404, headers });

  const file = join(SITE, path === '/' ? '/index.html' : path);
  const type = TYPES[extname(file)];
  const f = Bun.file(file);
  if (!type || !(await f.exists())) return new Response('Not found', { status: 404, headers });
  const cache = path.startsWith('/photos/') || path.startsWith('/layers/') || path.startsWith('/fonts/') ? { 'Cache-Control': 'max-age=86400' } : {};
  return new Response(req.method === 'HEAD' ? null : f, { headers: { ...headers, ...cache, 'Content-Type': type } });
}

await mkdir(PHOTOS, { recursive: true });
await mkdir(DATA, { recursive: true });
await writeListing();
for (const hostname of HOSTS) {
  Bun.serve({ hostname, port: PORT, fetch: handle, maxRequestBodySize: MAX_BYTES + 1024 });
  console.log(`Khaan wine: http://${hostname}:${PORT}`);
}
