import { sendTelegramMessage } from "./_telegram.js";

const watches = [
  {
    retailer: "Walmart",
    label: "Pokemon TCG main search",
    url: "https://www.walmart.com/search?q=pokemon+tcg",
    keywords: ["pokemon", "tcg", "booster", "elite trainer box"]
  },
  {
    retailer: "Target",
    label: "Target Pokemon cards",
    url: "https://www.target.com/s?searchTerm=pokemon+cards",
    keywords: ["pokemon", "cards", "booster", "etb"]
  },
  {
    retailer: "Pokemon Center",
    label: "Pokemon Center TCG",
    url: "https://www.pokemoncenter.com/category/trading-card-game",
    keywords: ["pokemon", "trading card game", "booster", "elite trainer box"]
  }
];

const POSITIVE = ["in stock", "add to cart", "available now", "buy now", "preorder", "pre-order"];
const NEGATIVE = ["out of stock", "sold out", "currently unavailable", "notify me when available"];

function normalize(value) {
  return String(value || "").toLowerCase();
}

async function checkWatch(watch) {
  try {
    const res = await fetch(watch.url, {
      headers: {
        "user-agent": "Mozilla/5.0 (compatible; PokeSniprRetailScan/1.0; +https://pokesnipr.com)"
      }
    });
    const html = normalize(await res.text());
    const keywordHit = watch.keywords.some(keyword => html.includes(normalize(keyword)));
    const positiveHit = POSITIVE.some(phrase => html.includes(phrase));
    const negativeHit = NEGATIVE.some(phrase => html.includes(phrase));
    return {
      ...watch,
      status: keywordHit && positiveHit && !negativeHit ? "hot" : "watching",
      checkedAt: Date.now()
    };
  } catch {
    return {
      ...watch,
      status: "error",
      checkedAt: Date.now()
    };
  }
}

export default async function handler(request, response) {
  if (!["GET", "POST"].includes(request.method)) {
    response.setHeader("Allow", "GET, POST");
    response.status(405).json({ ok: false, error: "Method not allowed" });
    return;
  }

  const results = await Promise.all(watches.map(checkWatch));
  const hot = results.filter(result => result.status === "hot");

  const chatId = process.env.TELEGRAM_DEFAULT_CHAT;
  if (chatId && hot.length) {
    const text = [
      "<b>Retail drop radar</b>",
      ...hot.map(item => `⚡ ${item.retailer} • ${item.label}\n${item.url}`)
    ].join("\n\n");
    await sendTelegramMessage({ chatId, text });
  }

  response.setHeader("Cache-Control", "no-store");
  response.status(200).json({
    ok: true,
    checkedAt: Date.now(),
    hotCount: hot.length,
    results
  });
}
