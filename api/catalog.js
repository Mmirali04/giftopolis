// Общий список сладостей.
// GET  /api/catalog            список и его номер; с ?rev=N отвечает коротко, если ничего не поменялось
// GET  /api/catalog?photo=ID   фото
// GET  /api/catalog?history=1  последние сохранения; ?version=N отдаёт одно из них
// POST /api/catalog            { rev, catalog } сохраняет, если rev не устарел, иначе 409 и свежий список
import { createHash } from 'node:crypto';
import { redis, redisConfig } from '../server/redis.js';
import { sanitizeCatalog } from '../src/lib/catalogShape.js';

const REV = 'giftopolis:rev';
const LIST = 'giftopolis:catalog';
const HISTORY = 'giftopolis:history';
const photoKey = (id) => `giftopolis:photo:${id}`;

const KEEP = 50; // сколько прошлых сохранений помнить
const MAX_BODY = 4_000_000;
const MAX_PHOTO = 300_000;
const MAX_ITEMS = 1000;

// Проверка номера, запись в журнал и сохранение одним действием: правки двух людей не затрут друг друга
const SAVE = `
local rev = tonumber(redis.call('GET', KEYS[1]) or '0')
if rev ~= tonumber(ARGV[1]) then return 0 end
local old = redis.call('GET', KEYS[2])
if old then
  redis.call('LPUSH', KEYS[3], '{"rev":' .. rev .. ',"catalog":' .. old .. '}')
  redis.call('LTRIM', KEYS[3], 0, ${KEEP - 1})
end
redis.call('SET', KEYS[2], ARGV[2])
redis.call('SET', KEYS[1], rev + 1)
return rev + 1`;

const json = (data, status = 200) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });

async function current() {
  const [rev, list] = await redis('MGET', REV, LIST);
  return { rev: Number(rev) || 0, catalog: list ? JSON.parse(list) : null };
}

// Любая ошибка базы превращается в понятный ответ
const guard = (handler) => async (request) => {
  if (!redisConfig()) return json({ error: 'no-db' }, 503);
  try {
    return await handler(request);
  } catch (e) {
    console.error(e);
    return json({ error: 'db-failed' }, 502);
  }
};

export const GET = guard(async (request) => {
  const query = new URL(request.url).searchParams;

  const photo = query.get('photo');
  if (photo !== null) {
    const data = /^[a-f0-9]{40}$/.test(photo) ? await redis('GET', photoKey(photo)) : null;
    if (!data) return new Response('Not found', { status: 404 });
    const [, type, body] = data.match(/^data:(image\/(?:webp|png|jpeg));base64,(.+)$/);
    return new Response(Buffer.from(body, 'base64'), {
      headers: {
        'Content-Type': type,
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  }

  if (query.has('history') || query.has('version')) {
    const saved = (await redis('LRANGE', HISTORY, 0, KEEP - 1)).map((x) => JSON.parse(x));
    if (query.has('version')) {
      const one = saved.find((x) => x.rev === Number(query.get('version')));
      return one ? json({ catalog: one.catalog }) : json({ error: 'not-found' }, 404);
    }
    return json({ history: saved.map(({ rev, catalog }) => ({ rev, at: catalog.updated, count: catalog.sweets.length })) });
  }

  const now = await current();
  return json(query.has('rev') && Number(query.get('rev')) === now.rev ? { rev: now.rev, same: true } : now);
});

export const POST = guard(async (request) => {
  // запрос с чужого сайта с таким заголовком браузер не пропустит
  if (!request.headers.get('content-type')?.startsWith('application/json')) return json({ error: 'bad-request' }, 415);
  const text = await request.text();
  if (text.length > MAX_BODY) return json({ error: 'too-big' }, 413);
  let body;
  try { body = JSON.parse(text); } catch { return json({ error: 'bad-request' }, 400); }

  const catalog = sanitizeCatalog(body?.catalog);
  if (!catalog || !Number.isInteger(body.rev)) return json({ error: 'bad-request' }, 400);
  if (catalog.sweets.length > MAX_ITEMS || catalog.sweets.some((s) => s.photo?.length > MAX_PHOTO)) {
    return json({ error: 'too-big' }, 413);
  }

  // новые фото лежат в базе отдельно, в списке остаётся только ссылка
  for (const sweet of catalog.sweets) {
    if (!sweet.photo?.startsWith('data:')) continue;
    const id = createHash('sha1').update(sweet.photo).digest('hex');
    await redis('SET', photoKey(id), sweet.photo);
    sweet.photo = `api/catalog?photo=${id}`;
  }
  catalog.updated = Date.now();

  const rev = await redis('EVAL', SAVE, 3, REV, LIST, HISTORY, body.rev, JSON.stringify(catalog));
  return rev ? json({ rev, catalog }) : json(await current(), 409);
});
