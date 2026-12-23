// Запросы к базе Upstash Redis по HTTP. Адрес и ключ Vercel добавляет сам, когда база подключена
const find = (suffix) => {
  const name = Object.keys(process.env).find((k) => k.endsWith(suffix) && process.env[k]);
  return name && process.env[name];
};

export function redisConfig() {
  const url = find('KV_REST_API_URL') || find('UPSTASH_REDIS_REST_URL');
  const token = find('KV_REST_API_TOKEN') || find('UPSTASH_REDIS_REST_TOKEN');
  return url && token ? { url, token } : null;
}

export async function redis(...command) {
  const { url, token } = redisConfig();
  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command.map(String)),
  });
  const data = await res.json();
  if (!res.ok || data.error) throw new Error(data.error || `Redis ${res.status}`);
  return data.result;
}
