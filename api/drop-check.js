const POSITIVE_PHRASES = [
  "in stock",
  "add to cart",
  "available now",
  "pickup",
  "same day",
  "preorder",
  "pre-order",
  "buy now"
];

const NEGATIVE_PHRASES = [
  "out of stock",
  "sold out",
  "currently unavailable",
  "notify me when available",
  "unavailable"
];

function normalizeText(text) {
  return String(text || "").toLowerCase();
}

export default async function handler(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    response.status(405).json({ ok: false, error: "Method not allowed" });
    return;
  }

  const url = request.body?.url;
  const retailer = request.body?.retailer || "Retailer";
  const label = request.body?.label || "Pokemon drop watch";
  const keywords = Array.isArray(request.body?.keywords) ? request.body.keywords : [];

  if (!url) {
    response.status(400).json({ ok: false, status: "error", message: "Missing watch URL", checkedAt: Date.now() });
    return;
  }

  try {
    const retailerResponse = await fetch(url, {
      headers: {
        "user-agent": "Mozilla/5.0 (compatible; PokeSniprDropRadar/1.0; +https://pokesnipr.com)"
      }
    });

    const html = normalizeText(await retailerResponse.text());
    const keywordHit = keywords.length ? keywords.some(keyword => html.includes(normalizeText(keyword))) : true;
    const positiveHit = POSITIVE_PHRASES.some(phrase => html.includes(phrase));
    const negativeHit = NEGATIVE_PHRASES.some(phrase => html.includes(phrase));
    const hot = keywordHit && positiveHit && !negativeHit;

    response.status(200).json({
      ok: true,
      status: hot ? "hot" : "watching",
      message: hot
        ? `${retailer} may have a live Pokemon drop for ${label}`
        : `${retailer} is still being watched for ${label}`,
      checkedAt: Date.now()
    });
  } catch {
    response.status(200).json({
      ok: false,
      status: "error",
      message: `${retailer} scan failed for ${label}`,
      checkedAt: Date.now()
    });
  }
}
