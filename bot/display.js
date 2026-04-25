export function scoreBar(score) {
  const filled = Math.round(score / 10);
  const bar = '█'.repeat(filled) + '░'.repeat(10 - filled);
  const tier = score >= 90 ? '🔥 GEM' : score >= 82 ? '⚡ HOT' : score >= 70 ? '✅ GOOD' : '⬇️ PASS';
  return `${bar}  ${score}/100  ${tier}`;
}

export function formatCard(listing, score, rule = null) {
  const gap = rule ? rule.maxPrice - listing.total : null;
  const gradeMatch = listing.title.match(/\b(PSA|BGS|CGC|SGC)\s*(\d+(?:\.\d+)?)/i);
  const grade = gradeMatch ? `${gradeMatch[1].toUpperCase()} ${gradeMatch[2]}` : 'Raw';
  const gradeEmoji = grade.startsWith('PSA 10') || grade.startsWith('CGC 10') || grade.startsWith('BGS 9.5')
    ? '💎' : grade === 'Raw' ? '📦' : '🏅';

  const lines = [
    `<b>${listing.title}</b>`,
    '',
    `${gradeEmoji}  <b>${grade}</b>`,
    `💰  <b>$${listing.total.toFixed(0)}</b>  <i>($${listing.price.toFixed(0)} + $${listing.shipping.toFixed(0)} ship)</i>`,
    gap !== null ? `🎯  Saves <b>$${gap.toFixed(0)}</b> vs your max $${rule.maxPrice}` : '',
    `📊  ${scoreBar(score)}`,
    `🏪  eBay Buy It Now`,
  ].filter(Boolean);

  return lines.join('\n');
}

export function buildBuyKeyboard(listing) {
  return { inline_keyboard: [[
    { text: '🛒 Buy Now', url: listing.url },
    { text: '👁 Watch', callback_data: `watch|${listing.id}|${encodeCard(listing.title)}|${listing.total}` },
  ]] };
}

export function buildResultKeyboard(listing) {
  const urlEnc = encodeURIComponent(listing.url || '').slice(0, 40);
  return { inline_keyboard: [[
    { text: '🛒 Buy Now', url: listing.url },
    { text: '⚡ Auto-Buy', callback_data: `autobiuy|${urlEnc}` },
  ], [
    { text: '🔔 Snipe This', callback_data: `watch|${listing.id}|${encodeCard(listing.title)}|${listing.total}` },
  ]] };
}

function encodeCard(title) {
  // Shorten title for callback_data (max 64 bytes total)
  return encodeURIComponent(title.slice(0, 30).trim());
}
