import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB = join(__dirname, 'rules.json');

function load() {
  if (!existsSync(DB)) return { rules: [], seen: {}, chats: [] };
  try { return JSON.parse(readFileSync(DB, 'utf8')); }
  catch { return { rules: [], seen: {}, chats: [] }; }
}

function save(db) {
  writeFileSync(DB, JSON.stringify(db, null, 2));
}

export function getRules() { return load().rules; }

export function addRule({ chatId, card, maxPrice }) {
  const db = load();
  const id = Date.now();
  db.rules.push({ id, chatId: String(chatId), card, maxPrice, hitCount: 0, createdAt: Date.now() });
  save(db);
  return id;
}

export function removeRule(id) {
  const db = load();
  const before = db.rules.length;
  db.rules = db.rules.filter(r => String(r.id) !== String(id));
  save(db);
  return db.rules.length < before;
}

export function markSeen(ruleId, listingId) {
  const db = load();
  if (!db.seen[ruleId]) db.seen[ruleId] = [];
  db.seen[ruleId] = [...new Set([...db.seen[ruleId], listingId])].slice(-500);
  save(db);
}

export function isSeen(ruleId, listingId) {
  return (load().seen[ruleId] || []).includes(String(listingId));
}

export function bumpHit(ruleId) {
  const db = load();
  const r = db.rules.find(r => String(r.id) === String(ruleId));
  if (r) { r.hitCount = (r.hitCount || 0) + 1; save(db); }
}

export function saveChat(chatId) {
  const db = load();
  const id = String(chatId);
  if (!db.chats.includes(id)) { db.chats = [...db.chats, id].slice(-20); save(db); }
}
