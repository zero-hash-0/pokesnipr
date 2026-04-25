import {
  buildTelegramAlert,
  buildTelegramAlertMessage,
  buildTelegramRuleAck,
  rememberTelegramChat,
  sendTelegramMessage
} from "./_telegram.js";

function normalizeText(text) {
  return text.replace(/\s+/g, " ").trim();
}

function parseTrailingAmount(text) {
  const match = text.match(/(?:under|max|\$)\s*(\d+(?:\.\d{1,2})?)$/i) || text.match(/(\d+(?:\.\d{1,2})?)$/);
  return match ? Number(match[1]) : null;
}

function parseSnipeCommand(command) {
  const raw = command.replace(/^\/snipe\s*/i, "").trim();
  if (!raw) return null;
  const maxPrice = parseTrailingAmount(raw);
  if (!maxPrice) return null;
  const card = normalizeText(
    raw
      .replace(/(?:under|max)\s*\$?\d+(?:\.\d{1,2})?$/i, "")
      .replace(/\$?\d+(?:\.\d{1,2})?$/, "")
      .replace(/[•|]+/g, " ")
      .replace(/\s{2,}/g, " ")
  );
  if (!card) return null;
  return { card, maxPrice };
}

function parseDropCommand(command) {
  const raw = command.replace(/^\/(?:drop|retail)\s*/i, "").trim();
  if (!raw) return null;
  const retailerMatch = raw.match(/\b(walmart|target|pokemon center|best buy|gamestop|amazon)\b/i);
  const retailer = retailerMatch ? normalizeText(retailerMatch[1]) : "Retail watch";
  const card = normalizeText(raw.replace(/\b(walmart|target|pokemon center|best buy|gamestop|amazon)\b/i, ""));
  return { card: card || "Pokemon drop", retailer };
}

function parseConnectCommand(command) {
  const match = command.match(/^\/connect(?:@\w+)?\s+([A-Z0-9]{4,12})$/i);
  return match ? match[1].toUpperCase() : null;
}

async function registerConnectCode({ request, code, chatId, username }) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const secret = token?.slice(-8);
  if (!token || !secret) return { ok: false, reason: "missing_token" };
  const baseUrl =
    process.env.PUBLIC_SITE_URL ||
    `${request.headers["x-forwarded-proto"] || "https"}://${request.headers.host}`;
  const response = await fetch(`${baseUrl}/api/telegram-connect`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-pokesnipr-secret": secret
    },
    body: JSON.stringify({
      code,
      chatId: String(chatId),
      username: username || ""
    })
  });
  const payload = await response.json().catch(() => ({}));
  return { ok: response.ok, payload };
}

function nextRuleId() {
  const current = globalThis.__pokesniprRuleCounter || 1777000000000;
  const next = current + 1;
  globalThis.__pokesniprRuleCounter = next;
  return String(next);
}

function commandReply(command) {
  if (/^\/snipe\b/i.test(command)) {
    const parsed = parseSnipeCommand(command);
    if (!parsed) {
      return "❌ <b>Format</b>: <code>/snipe Umbreon VMAX under 400</code>";
    }
    return buildTelegramRuleAck({
      card: parsed.card,
      maxPrice: parsed.maxPrice,
      id: nextRuleId()
    });
  }
  if (/^\/(?:drop|retail)\b/i.test(command)) {
    const parsed = parseDropCommand(command);
    if (!parsed) {
      return "❌ <b>Format</b>: <code>/drop Pokemon 151 walmart</code>";
    }
    return buildTelegramRuleAck({
      card: parsed.card,
      maxPrice: 0,
      id: nextRuleId(),
      kind: "drop",
      retailer: parsed.retailer
    }).replace("💰 Max $0", "🚨 Retail drop watch");
  }
  if (command.startsWith("/watch")) {
    return "✅ <b>Watchlist sync ready</b>\nUse the website to save cards, then mirror them into Telegram instantly.";
  }
  if (command.startsWith("/alerts")) {
    return "✅ <b>Alert mode updated</b>\nPokeSnipr is set to fast Telegram delivery for your next hits.";
  }
  if (command === "/deck") {
    return "📦 <b>Deck sync coming next</b>\nYour saved cards and hottest hits will show here.";
  }
  if (command === "/buyrules") {
    return "🎯 <b>Buy rules ready</b>\nUse the site to arm rules, then I’ll mirror the hits here.";
  }
  if (command === "/app" || command === "/link") {
    return '🚀 <b>Open PokeSnipr</b>\n<a href="https://pokesnipr.com/">https://pokesnipr.com/</a>';
  }
  if (command === "test" || command === "/test" || command === "/testalert") {
    return "⚡ <b>Sending a live PokeSnipr test alert now.</b>";
  }
  return "PokeSnipr bot is live. Try <code>/snipe Gengar ex under 30</code> or <code>/drop Pokemon 151 walmart</code>.";
}

export default async function handler(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    response.status(405).json({ error: "Method not allowed" });
    return;
  }

  const update = request.body || {};
  const message = update.message || update.edited_message;
  const chatId = message?.chat?.id;
  const text = message?.text?.trim();

  if (!chatId || !text) {
    response.status(200).json({ ok: true, ignored: true });
    return;
  }

  rememberTelegramChat(message.chat);

  const connectCode = parseConnectCommand(text);
  if (connectCode) {
    const registration = await registerConnectCode({
      request,
      code: connectCode,
      chatId,
      username: message.chat?.username || ""
    });
    const connectReply = registration.ok
      ? `✅ <b>Telegram linked</b>\nYour PokeSnipr website can now select this chat.\n\nGo back to the site and tap <b>Refresh chats</b>.`
      : `❌ <b>Link failed</b>\nTry generating a fresh code on PokeSnipr, then send <code>/connect ${connectCode}</code> again.`;
    const result = await sendTelegramMessage({ chatId, text: connectReply });
    response.status(200).json({
      ok: true,
      echoedCommand: text,
      telegram: result,
      connect: registration
    });
    return;
  }

  const reply = commandReply(text);
  const result = await sendTelegramMessage({ chatId, text: reply });

  let followup = null;
  if (text === "test" || text === "/test" || text === "/testalert") {
    const sampleListing = {
      title: "Latias & Latios GX Alt Art CGC 10",
      marketplace: "eBay",
      price: 940,
      shipping: 18,
      dealScore: 88,
      checkoutMode: "redirect",
      buyUrl: "https://www.ebay.com/sch/i.html?_nkw=Latias+Latios+GX+Alt+Art+CGC+10"
    };
    const sampleRule = {
      card: "Latias & Latios GX",
      maxPrice: 975
    };
    const alert = buildTelegramAlert({
      listing: sampleListing,
      rule: sampleRule,
      telegramSettings: { alertMode: "instant", miniApp: true }
    });
    const alertText = buildTelegramAlertMessage(alert);
    followup = await sendTelegramMessage({
      chatId,
      text: alertText,
      replyMarkup: {
        inline_keyboard: alert.inlineKeyboard
      }
    });
  }

  response.status(200).json({
    ok: true,
    echoedCommand: text,
    telegram: result,
    followup
  });
}
