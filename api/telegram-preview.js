import { buildTelegramAlert } from "./_telegram.js";

export default async function handler(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    response.status(405).json({ error: "Method not allowed" });
    return;
  }

  const preview = buildTelegramAlert({
    listing: request.body?.listing || null,
    rule: request.body?.rule || null,
    telegramSettings: request.body?.telegramSettings || null
  });

  response.setHeader("Cache-Control", "no-store");
  response.status(200).json(preview);
}
