const MAX_MESSAGES = 120;
const ROOM_RE = /^[a-z0-9_-]{2,32}$/i;

export default async function handler(request, response) {
  response.setHeader("Cache-Control", "no-store");

  try {
    if (request.method === "GET") {
      const room = normalizeRoom(request.query.room);
      const after = String(request.query.after || "");
      const messages = await readMessages(room);
      const start = after ? messages.findIndex((message) => message.id === after) + 1 : 0;
      return response.status(200).json({ messages: messages.slice(Math.max(0, start)) });
    }

    if (request.method === "POST") {
      const body = parseBody(request.body);
      const room = normalizeRoom(body.room);
      const name = normalizeText(body.name, 24);
      const text = normalizeText(body.text, 500);
      const clientId = normalizeText(body.clientId || "", 80);

      if (!name || !text) {
        return response.status(400).json({ error: "İsim ve mesaj gerekli." });
      }

      const message = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        room,
        name,
        text,
        clientId,
        createdAt: new Date().toISOString(),
      };
      const messages = await readMessages(room);
      messages.push(message);
      await writeMessages(room, messages.slice(-MAX_MESSAGES));
      return response.status(201).json({ message });
    }

    response.setHeader("Allow", "GET, POST");
    return response.status(405).json({ error: "Bu işlem desteklenmiyor." });
  } catch (error) {
    const status = error.statusCode || 500;
    return response.status(status).json({ error: error.message || "Bir hata oluştu." });
  }
}

function normalizeRoom(room) {
  const value = String(room || "").trim().toLowerCase();
  if (!ROOM_RE.test(value)) {
    const error = new Error("Aile kodu 2-32 karakter olmalı; harf, rakam, _ veya - kullan.");
    error.statusCode = 400;
    throw error;
  }
  return value;
}

function normalizeText(value, max) {
  return String(value || "").trim().replace(/\s+/g, " ").slice(0, max);
}

function parseBody(body) {
  if (!body) return {};
  if (typeof body === "string") {
    try {
      return JSON.parse(body);
    } catch {
      return {};
    }
  }
  return body;
}

async function readMessages(room) {
  const raw = await redis("GET", key(room));
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

async function writeMessages(room, messages) {
  await redis("SET", key(room), JSON.stringify(messages));
}

async function redis(command, ...args) {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) {
    const error = new Error("Vercel Redis/Upstash env değişkenleri eksik: KV_REST_API_URL ve KV_REST_API_TOKEN gerekli.");
    error.statusCode = 503;
    throw error;
  }

  const response = await fetch(`${url}/${command}/${args.map(encodeURIComponent).join("/")}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.error || "Veri deposuna ulaşılamadı.");
  }
  return payload.result;
}

function key(room) {
  return `aile-mesaj:${room}`;
}
