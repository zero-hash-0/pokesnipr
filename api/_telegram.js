function formatCurrency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(value || 0);
}

export function buildTelegramAlertMessage(alert) {
  return [
    `<b>${alert.headline}</b>`,
    alert.body,
    alert.detail,
    "",
    `⚡ <b>Action</b>: ${alert.cta}`
  ].join("\n");
}

export function buildTelegramRuleAck({ card, maxPrice, id, kind = "snipe", retailer = "" }) {
  const lines = [
    `✅ <b>Rule armed</b>`,
    `📋 ${card}`,
    `💰 Max ${formatCurrency(maxPrice)}`,
    `🆔 ${id}`
  ];

  if (retailer) {
    lines.splice(2, 0, `🏪 ${retailer}`);
  }

  lines.push("");
  lines.push(kind === "drop"
    ? "I’ll ping you the moment a retailer watch flips hot."
    : "I’ll ping you when something hits.");

  return lines.join("\n");
}

export function buildTelegramAlert({ listing, rule, telegramSettings }) {
  const total = (listing?.price || 0) + (listing?.shipping || 0);
  const listingUrl = isSearchMarketplaceUrl(listing?.buyUrl) && listing?.cardUrl ? listing.cardUrl : (listing?.buyUrl || "https://pokesnipr.com/");
  const checkoutLabel = listing?.checkoutMode === "instant"
    ? "Instant checkout ready"
    : (isSearchMarketplaceUrl(listing?.buyUrl) && listing?.cardUrl ? "View card" : `Open ${listing?.marketplace || "marketplace"}`);
  const ruleLine = rule ? `Matched rule: ${rule.card} under ${formatCurrency(rule.maxPrice)}` : "Matched your live PokeSnipr scanner";
  const mode = telegramSettings?.alertMode || "instant";

  return {
    headline: `Sniper hit: ${listing?.title || "Fresh listing"}`,
    body: `${listing?.marketplace || "Marketplace"} • ${formatCurrency(total)} • ${listing?.dealScore || "--"}/100 deal score`,
    detail: `${ruleLine} • Mode: ${mode}`,
    cta: checkoutLabel,
    commands: [
      `/snipe ${(rule?.card || listing?.character || "Umbreon").replace(/\s+/g, " ")} under ${Math.round(rule?.maxPrice || total || 900)}`,
      `/alerts ${mode}`,
      "/deck",
      telegramSettings?.miniApp ? "/app" : "/link"
    ],
    inlineKeyboard: [
      [{ text: "Inspect", url: "https://pokesnipr.com/" }],
      [{ text: checkoutLabel, url: listingUrl }]
    ]
  };
}

function isSearchMarketplaceUrl(url) {
  if (!url) return false;
  return [
    "/sch/",
    "/search/",
    "marketplace/search",
    "query=",
    "_nkw=",
    "term=",
    "keyword="
  ].some(pattern => url.includes(pattern));
}

export function rememberTelegramChat(chat) {
  if (!chat?.id) return;
  const store = globalThis.__pokesniprTelegramChats || [];
  const next = [
    {
      id: String(chat.id),
      username: chat.username || "",
      title: chat.title || [chat.first_name, chat.last_name].filter(Boolean).join(" ") || "",
      type: chat.type || "private",
      lastSeenAt: Date.now()
    },
    ...store.filter(entry => String(entry.id) !== String(chat.id))
  ].slice(0, 8);
  globalThis.__pokesniprTelegramChats = next;
}

export function listRememberedTelegramChats() {
  return (globalThis.__pokesniprTelegramChats || []).map(chat => ({
    ...chat,
    lastSeenLabel: formatRelativeTime(chat.lastSeenAt)
  }));
}

function formatRelativeTime(timestamp) {
  const diff = Math.max(0, Date.now() - timestamp);
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export async function sendTelegramMessage({ chatId, text, replyMarkup }) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) {
    return { ok: false, reason: "missing TELEGRAM_BOT_TOKEN" };
  }

  const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: "HTML",
      reply_markup: replyMarkup
    })
  });

  const payload = await response.json();
  return { ok: response.ok, payload };
}
