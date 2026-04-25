import { parse } from 'node-html-parser';

const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

export async function searchEbay(query, maxPrice) {
  const url = new URL('https://www.ebay.com/sch/i.html');
  url.searchParams.set('_nkw', query);
  url.searchParams.set('LH_BIN', '1');           // Buy It Now only
  url.searchParams.set('_sop', '10');             // Newest first
  url.searchParams.set('rt', 'nc');
  url.searchParams.set('_ipg', '24');
  if (maxPrice) url.searchParams.set('_udhi', String(Math.round(maxPrice)));

  const res = await fetch(url.toString(), {
    headers: {
      'User-Agent': UA,
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.9',
    },
    signal: AbortSignal.timeout(15_000),
  });

  if (!res.ok) throw new Error(`eBay returned ${res.status}`);
  const html = await res.text();
  return parseListings(html);
}

function parseListings(html) {
  const root = parse(html);
  const items = [];

  for (const el of root.querySelectorAll('.s-item')) {
    const titleEl = el.querySelector('.s-item__title');
    const linkEl  = el.querySelector('a.s-item__link');
    const priceEl = el.querySelector('.s-item__price');
    const shipEl  = el.querySelector('.s-item__shipping, .s-item__freeXDays');
    const imgEl   = el.querySelector('.s-item__image-wrapper img');

    if (!titleEl || !linkEl || !priceEl) continue;

    const title = titleEl.text.trim();
    if (!title || title === 'Shop on eBay') continue;

    const href = linkEl.getAttribute('href') || '';
    const idMatch = href.match(/\/itm\/(\d+)/);
    if (!idMatch) continue;
    const id = idMatch[1];

    const priceText = priceEl.text.replace(/[^\d.]/g, '');
    const price = parseFloat(priceText);
    if (!price || price <= 0) continue;

    const shipText = shipEl?.text || '';
    const shipMatch = shipText.match(/\$([\d.]+)/);
    const shipping = shipMatch ? parseFloat(shipMatch[1]) : 0;

    const imgUrl = imgEl?.getAttribute('src') || imgEl?.getAttribute('data-src') || null;
    const cleanUrl = href.split('?')[0];

    items.push({ id, title, price, shipping, total: price + shipping, url: cleanUrl, imgUrl });
  }

  return items;
}
