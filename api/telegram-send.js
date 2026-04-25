import { buildTelegramAlert, sendTelegramMessage } from "./_telegram.js";

export default async function handler(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    response.status(405).json({ error: "Method not allowed" });
    return;
  }

  const chatId = request.body?.chatId;
  if (!chatId) {
    response.status(400).json({ ok: false, error: "Missing chatId" });
    return;
  }

  if (request.body?.messageText) {
    const customResult = await sendTelegramMessage({
      chatId,
      text: request.body.messageText,
      replyMarkup: request.body.replyMarkup || undefined
    });

    response.status(customResult.ok ? 200 : 500).json({
      ok: customResult.ok,
      telegram: customResult
    });
    return;
  }

  const alert = buildTelegramAlert({
    listing: request.body?.listing || null,
    rule: request.body?.rule || null,
    telegramSettings: request.body?.telegramSettings || null
  });

  const text = [
    `<b>${alert.headline}</b>`,
    alert.body,
    alert.detail,
    "",
    `Action: ${alert.cta}`
  ].join("\n");

  const result = await sendTelegramMessage({
    chatId,
    text,
    replyMarkup: {
      inline_keyboard: alert.inlineKeyboard
    }
  });

  response.status(result.ok ? 200 : 500).json({
    ok: result.ok,
    alert,
    telegram: result
  });
}
