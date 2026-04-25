import { readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { searchEbay } from './ebay.js';
import { getRules, addRule, removeRule, markSeen, isSeen, bumpHit, saveChat } from './rules.js';
import { scoreBar } from './display.js';
import { findCards, cardLabel, cardArt, ebayQuery } from './tcg.js';
import { autoBuy } from './buyer.js';

// ── Load token ───────────────────────────────────────────────
const __dirname = dirname(fileURLToPath(import.meta.url));
if (!process.env.TELEGRAM_BOT_TOKEN) {
  const envPath = join(__dirname, '../.env.local');
  if (existsSync(envPath)) {
    for (const line of readFileSync(envPath, 'utf8').split('\n')) {
      const m = line.match(/^TELEGRAM_BOT_TOKEN=["']?([^"'\s]+)["']?/);
      if (m) { process.env.TELEGRAM_BOT_TOKEN = m[1]; break; }
    }
  }
}

const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
if (!TOKEN) { console.error('❌  TELEGRAM_BOT_TOKEN not found'); process.exit(1); }

const API = `https://api.telegram.org/bot${TOKEN}`;
const SCAN_INTERVAL = 45_000;

const POPULAR = [
  'Umbreon VMAX Alt Art', 'Charizard VSTAR PSA 10',
  'Mewtwo GX Rainbow Rare', 'Rayquaza VMAX Alt Art',
  'Lugia V Alt Art', 'Pikachu VMAX PSA 10',
  'Gardevoir ex SAR', 'Mew VMAX Alt Art',
  'Gengar VMAX Alt Art', 'Giratina VSTAR Alt Art',
];

// ── Telegram helpers ─────────────────────────────────────────
async function tg(method, body = {}) {
  const res = await fetch(`${API}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(12_000),
  });
  return res.json();
}

async function send(chatId, text, extra = {}) {
  return tg('sendMessage', { chat_id: chatId, text, parse_mode: 'HTML', disable_web_page_preview: true, ...extra });
}

async function sendCardPhoto(chatId, imgUrl, caption, keyboard) {
  if (imgUrl?.startsWith('http')) {
    try {
      const r = await tg('sendPhoto', {
        chat_id: chatId, photo: imgUrl,
        caption, parse_mode: 'HTML',
        ...(keyboard ? { reply_markup: keyboard } : {}),
      });
      if (r.ok) return r;
    } catch {}
  }
  return send(chatId, caption, keyboard ? { reply_markup: keyboard } : {});
}

async function answerCb(id, text = '') {
  return tg('answerCallbackQuery', { callback_query_id: id, text });
}

// ── Score helpers ────────────────────────────────────────────
function scoreDeal(listing, rule) {
  const pct = ((rule.maxPrice - listing.total) / rule.maxPrice) * 100;
  if (pct < 0) return 0;
  if (pct >= 25) return 95;
  if (pct >= 15) return 89;
  if (pct >= 8)  return 82;
  if (pct >= 3)  return 75;
  return 70;
}

function scoreRaw(listing) {
  const p = listing.total;
  if (p < 50) return 88; if (p < 150) return 82; if (p < 400) return 76; return 72;
}

// ── Card caption builder ─────────────────────────────────────
function buildCaption(listing, score, rule = null) {
  const gap = rule ? rule.maxPrice - listing.total : null;
  const gradeMatch = listing.title.match(/\b(PSA|BGS|CGC|SGC)\s*(\d+(?:\.\d+)?)/i);
  const grade = gradeMatch ? `${gradeMatch[1].toUpperCase()} ${gradeMatch[2]}` : 'Raw / Ungraded';
  const gradeIcon = /PSA 10|CGC 10|BGS 9\.5/.test(grade) ? '💎' : grade === 'Raw / Ungraded' ? '📦' : '🏅';

  return [
    `<b>${listing.title}</b>`,
    '',
    `${gradeIcon} ${grade}`,
    `💰 <b>$${listing.total.toFixed(0)}</b>  <i>($${listing.price.toFixed(0)} + $${listing.shipping.toFixed(0)} ship)</i>`,
    gap !== null ? `🎯 Saves <b>$${gap.toFixed(0)}</b> vs your max $${rule.maxPrice}` : '',
    `📊 ${scoreBar(score)}`,
  ].filter(Boolean).join('\n');
}

function buyKeyboard(listing) {
  return {
    inline_keyboard: [[
      { text: '🛒 Buy Now', url: listing.url },
      { text: '🔔 Snipe This', callback_data: `watch|${listing.id}|${enc(listing.title)}|${listing.total}` },
    ]]
  };
}

// ── /find with TCG card picker ───────────────────────────────
async function cmdFind(chatId, query) {
  if (!query) {
    await send(chatId, '🔍 Usage: <code>/find Gengar EX</code>\n\nI\'ll show you every version of the card to pick the exact one.');
    return;
  }

  await send(chatId, `🔍 Looking up <b>${query}</b>...`);

  let cards = [];
  try { cards = await findCards(query); } catch {}

  if (!cards.length) {
    // Fallback: straight eBay search
    await doEbaySearch(chatId, query, null);
    return;
  }

  if (cards.length === 1) {
    await doEbaySearch(chatId, ebayQuery(cards[0]), cardArt(cards[0]));
    return;
  }

  // Multiple cards — show picker
  const keyboard = {
    inline_keyboard: cards.slice(0, 10).map(card => [{
      text: cardLabel(card),
      callback_data: `pick|${card.id}|${enc(ebayQuery(card))}|${enc(cardArt(card) || '')}`,
    }])
  };

  await send(chatId,
    `Found <b>${cards.length}</b> versions of <b>${query}</b>.\nWhich one?`,
    { reply_markup: keyboard }
  );
}

async function doEbaySearch(chatId, query, artUrl) {
  await send(chatId, `🏪 Searching eBay for <b>${query}</b>...`);
  try {
    const listings = await searchEbay(query, null);
    if (!listings.length) {
      await send(chatId, `😕 No Buy It Now listings on eBay for <b>${query}</b> right now.`);
      return;
    }
    await send(chatId, `Found <b>${listings.length}</b> listings — top ${Math.min(listings.length, 4)}:`);
    for (const listing of listings.slice(0, 4)) {
      const score = scoreRaw(listing);
      const caption = buildCaption(listing, score);
      // Use official TCG art if we have it, else fallback to eBay thumbnail
      const img = artUrl || listing.imgUrl;
      await sendCardPhoto(chatId, img, caption, buyKeyboard(listing));
      await sleep(500);
    }
  } catch (err) {
    await send(chatId, `❌ Search error: ${err.message}`);
  }
}

// ── /market ──────────────────────────────────────────────────
async function cmdMarket(chatId) {
  await send(chatId, '📡 Scanning market across 10 hot cards...');
  const hits = [];
  for (const card of POPULAR) {
    try {
      const listings = await searchEbay(card, null);
      if (listings.length) hits.push({ listing: listings[0], card, score: scoreRaw(listings[0]) });
    } catch {}
    await sleep(600);
  }
  if (!hits.length) { await send(chatId, '😕 Nothing pulled. Try again in a moment.'); return; }
  hits.sort((a, b) => b.score - a.score);
  const lines = hits.map((h, i) =>
    `${i + 1}. <b>${h.card}</b>\n    💰 $${h.listing.total.toFixed(0)}  •  ${scoreBar(h.score)}\n    <a href="${h.listing.url}">View on eBay ↗</a>`
  );
  await send(chatId, `🔥 <b>Market right now</b>\n\n${lines.join('\n\n')}`);
}

// ── /browse picker ───────────────────────────────────────────
async function cmdBrowse(chatId) {
  const rows = [];
  for (let i = 0; i < POPULAR.length; i += 2) {
    const row = [{ text: POPULAR[i], callback_data: `find|${enc(POPULAR[i])}` }];
    if (POPULAR[i + 1]) row.push({ text: POPULAR[i + 1], callback_data: `find|${enc(POPULAR[i + 1])}` });
    rows.push(row);
  }
  await send(chatId, '🃏 <b>Quick Browse</b>\nTap a card to see live eBay listings:', { reply_markup: { inline_keyboard: rows } });
}

// ── Message handler ──────────────────────────────────────────
async function handleMessage(msg) {
  const chatId = String(msg.chat.id);
  const text = (msg.text || '').trim();
  saveChat(chatId);

  if (text === '/start' || text === '/help') {
    await send(chatId, [
      '🎯 <b>PokeSnipr</b> — Pokemon card deal sniper',
      '',
      '<b>Find cards</b>',
      '/find <i>Gengar EX</i> — pick exact card, see live prices',
      '/browse — tap from popular list',
      '/market — top deals right now',
      '',
      '<b>Sniping</b>',
      '/snipe <i>Umbreon VMAX under 400</i> — arm a monitor',
      '/rules — view active rules',
      '/stop <i>id</i> — disarm a rule',
      '',
      '/test — fire a test alert',
      '/status — bot health',
    ].join('\n'));
    return;
  }

  if (/^\/find\b/i.test(text)) {
    await cmdFind(chatId, text.replace(/^\/find\s*/i, '').trim());
    return;
  }

  if (text === '/browse') { await cmdBrowse(chatId); return; }
  if (text === '/market') { await cmdMarket(chatId); return; }

  if (/^\/(snipe|watch)\s/i.test(text)) {
    const m = text.match(/^\/(?:snipe|watch)\s+(.+?)\s+under\s+(\d+(?:\.\d+)?)\s*$/i);
    if (!m) { await send(chatId, '❌ Format: <code>/snipe Umbreon VMAX under 400</code>'); return; }
    const card = m[1].trim();
    const maxPrice = parseFloat(m[2]);
    const id = addRule({ chatId, card, maxPrice });
    await send(chatId, `✅ <b>Rule armed</b>\n🃏 ${card}\n💰 Max $${maxPrice}\n🆔 <code>${id}</code>\n\nI'll ping you the moment it hits.`);
    return;
  }

  if (text === '/rules') {
    const rules = getRules().filter(r => r.chatId === chatId);
    if (!rules.length) { await send(chatId, 'No active rules. Use /snipe to add one.'); return; }
    const lines = rules.map(r => `• <code>${r.id}</code> <b>${r.card}</b> under $${r.maxPrice} · ${r.hitCount} hit${r.hitCount !== 1 ? 's' : ''}`);
    await send(chatId, `<b>${rules.length} active rule${rules.length !== 1 ? 's' : ''}</b>\n\n${lines.join('\n')}\n\n/stop &lt;id&gt; to disarm`);
    return;
  }

  if (/^\/stop\s/i.test(text)) {
    const id = text.split(/\s+/)[1];
    await send(chatId, id && removeRule(id) ? `✅ Rule <code>${id}</code> disarmed.` : '❌ Rule not found.');
    return;
  }

  if (/^\/connect\s+/i.test(text)) {
    const code = text.split(/\s+/)[1]?.toUpperCase();
    if (!code || code.length !== 6) {
      await send(chatId, '❌ Format: <code>/connect XXXXXX</code>\n\nGet your code from pokesnipr.com → Connect Telegram.');
      return;
    }
    try {
      const secret = TOKEN.slice(-8);
      const r = await fetch('https://pokesnipr.com/api/telegram-connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-pokesnipr-secret': secret },
        body: JSON.stringify({ code, chatId, username: msg.chat.username || msg.chat.first_name || '' }),
      });
      const data = await r.json();
      if (data.ok) {
        await send(chatId, '✅ <b>Telegram connected!</b>\n\nYour account is now linked to PokeSnipr. You\'ll receive deal alerts here.');
      } else {
        await send(chatId, '❌ Code not recognised. Make sure you copied it correctly from the site.');
      }
    } catch {
      await send(chatId, '❌ Connection failed — try again in a moment.');
    }
    return;
  }

  if (text === '/status') {
    const rules = getRules();
    await send(chatId, `<b>PokeSnipr status</b>\n\n🟢 Online\n📋 Rules: ${rules.length}\n⏱ Scan: every 45s\n📡 eBay BIN live feed`);
    return;
  }

  if (text === '/test' || text === '/testalert') {
    const mock = {
      id: 'T1', title: 'Umbreon VMAX Alt Art PSA 10 Evolving Skies',
      price: 389, shipping: 8, total: 397,
      url: 'https://www.ebay.com/sch/i.html?_nkw=Umbreon+VMAX+PSA+10',
    };
    const art = 'https://images.pokemontcg.io/swsh7/215_hires.png';
    await sendCardPhoto(chatId, art, buildCaption(mock, 91, { card: mock.title, maxPrice: 420 }), buyKeyboard(mock));
    return;
  }

  await send(chatId, '🎯 PokeSnipr live. /help for commands.');
}

// ── Callback query handler ───────────────────────────────────
async function handleCallback(cb) {
  const chatId = String(cb.message.chat.id);
  const data = cb.data || '';
  await answerCb(cb.id);

  const [action, ...parts] = data.split('|');

  if (action === 'find') {
    await cmdFind(chatId, decodeURIComponent(parts[0] || ''));
    return;
  }

  if (action === 'pick') {
    // User picked exact card from disambiguation menu
    const [, queryEnc, artEnc] = parts;
    const query = decodeURIComponent(queryEnc || '');
    const art = decodeURIComponent(artEnc || '') || null;
    await doEbaySearch(chatId, query, art);
    return;
  }

  if (action === 'watch') {
    const [, , cardEnc, priceStr] = data.split('|');
    const card = decodeURIComponent(cardEnc || '').slice(0, 60);
    const maxPrice = Math.ceil(parseFloat(priceStr) * 1.05);
    const id = addRule({ chatId, card, maxPrice });
    await send(chatId, `🔔 <b>Sniping armed</b>\n${card}\nMax $${maxPrice} · ID <code>${id}</code>`);
    return;
  }

  if (action === 'autobiuy') {
    const listingUrl = decodeURIComponent(parts[0] || '');
    if (!listingUrl) { await send(chatId, '❌ Missing listing URL.'); return; }

    await send(chatId, [
      '🤖 <b>Auto-buy starting...</b>',
      '',
      'Browser opening on your Mac.',
      'If eBay asks for 2FA — complete it in the window, I\'ll wait up to 90s.',
    ].join('\n'));

    autoBuy(listingUrl, async msg => {
      await send(chatId, `🔄 ${msg}`).catch(() => {});
    }).then(async result => {
      if (result.ok) {
        await send(chatId, `✅ <b>Purchased!</b>\nOrder: <code>${result.orderId}</code>`);
      } else if (result.error === 'manual') {
        await send(chatId, '⚠️ <b>Manual step needed</b> — browser is open, finish checkout there.');
      } else {
        await send(chatId, `❌ <b>Failed:</b> ${result.error}\n\n<a href="${listingUrl}">Buy manually →</a>`);
      }
    }).catch(async err => {
      await send(chatId, `❌ Buyer crashed: ${err.message}`);
    });
    return;
  }
}

// ── Background scan ──────────────────────────────────────────
async function scan() {
  const rules = getRules();
  if (!rules.length) return;
  console.log(`[scan] ${rules.length} rule${rules.length > 1 ? 's' : ''}...`);
  for (const rule of rules) {
    try {
      const listings = await searchEbay(rule.card, rule.maxPrice);
      let hits = 0;
      for (const listing of listings.slice(0, 12)) {
        if (isSeen(rule.id, listing.id)) continue;
        markSeen(rule.id, listing.id);
        const score = scoreDeal(listing, rule);
        if (score < 70) continue;
        hits++;
        bumpHit(rule.id);
        console.log(`[hit] ${listing.title} $${listing.total} score:${score}`);
        await sendCardPhoto(rule.chatId, listing.imgUrl, buildCaption(listing, score, rule), buyKeyboard(listing));
        await sleep(1200);
      }
      if (!hits) console.log(`[scan] "${rule.card}" — no new hits`);
    } catch (err) {
      console.error(`[scan] "${rule.card}": ${err.message}`);
    }
    await sleep(2500);
  }
}

// ── Poll loop ────────────────────────────────────────────────
async function pollLoop() {
  let offset = 0;
  console.log('[poll] Listening...');
  while (true) {
    try {
      const res = await fetch(`${API}/getUpdates?offset=${offset}&timeout=25&allowed_updates=["message","callback_query"]`);
      const data = await res.json();
      if (data.ok && data.result?.length) {
        for (const upd of data.result) {
          offset = upd.update_id + 1;
          if (upd.message || upd.edited_message)
            handleMessage(upd.message || upd.edited_message).catch(e => console.error('[msg]', e.message));
          else if (upd.callback_query)
            handleCallback(upd.callback_query).catch(e => console.error('[cb]', e.message));
        }
      }
    } catch (err) {
      console.error('[poll]', err.message);
      await sleep(5000);
    }
  }
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
function enc(s) { return encodeURIComponent((s || '').slice(0, 30)); }

// ── Boot ─────────────────────────────────────────────────────
async function main() {
  const me = await tg('getMe');
  console.log(`🚀 PokeSnipr @${me.result?.username} online`);
  console.log(`🔍 eBay scan every ${SCAN_INTERVAL / 1000}s`);
  console.log(`📩 Commands: /find /browse /market /snipe /rules\n`);
  pollLoop();
  await scan();
  setInterval(scan, SCAN_INTERVAL);
}

main().catch(err => { console.error('Fatal:', err); process.exit(1); });
