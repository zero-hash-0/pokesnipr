// Stores pending connect codes in memory (5-min TTL).
// Bot calls POST /api/telegram-connect with { code, chatId } to register.
// Website polls GET /api/telegram-connect?code=XXXXXX to check status.

const store = globalThis.__tgConnectCodes || (globalThis.__tgConnectCodes = new Map());
const TTL = 5 * 60 * 1000;

function prune() {
  const now = Date.now();
  for (const [k, v] of store) if (now - v.createdAt > TTL) store.delete(k);
}

export default async function handler(req, res) {
  prune();

  // Bot registers: POST { code, chatId, username }
  // The 6-char code itself is the auth — unguessable + expires in 5 min
  if (req.method === 'POST') {
    const { code, chatId, username } = req.body || {};
    if (!code || !chatId) return res.status(400).json({ ok: false, error: 'missing code or chatId' });
    store.set(code.toUpperCase(), { chatId: String(chatId), username: username || '', createdAt: Date.now(), claimed: false });
    return res.status(200).json({ ok: true });
  }

  // Website polls: GET ?code=XXXXXX
  if (req.method === 'GET') {
    const code = (req.query.code || '').toUpperCase();
    const entry = store.get(code);
    if (!entry) return res.status(200).json({ ok: false, status: 'pending' });
    entry.claimed = true;
    return res.status(200).json({ ok: true, status: 'connected', chatId: entry.chatId, username: entry.username });
  }

  res.status(405).json({ ok: false });
}
