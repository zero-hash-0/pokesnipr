export default async function handler(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    response.status(405).json({ error: "Method not allowed" });
    return;
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const publicUrl = process.env.PUBLIC_SITE_URL || "https://pokesnipr.com";

  if (!token) {
    response.status(400).json({
      ok: false,
      error: "Missing TELEGRAM_BOT_TOKEN"
    });
    return;
  }

  const webhookUrl = `${publicUrl.replace(/\/$/, "")}/api/telegram-webhook`;

  const telegramResponse = await fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url: webhookUrl })
  });

  const payload = await telegramResponse.json();
  response.status(telegramResponse.ok ? 200 : 500).json({
    ok: telegramResponse.ok,
    webhookUrl,
    telegram: payload
  });
}
