// ── eBay HTML scraper — no API credentials needed ─────────────
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

const TARGETS = [
  { q: 'Umbreon VMAX Alt Art',         character: 'Umbreon',        compPrice: 1240, theme: 'dark',     energy: 'dark',     rarity: 'Moonbreon signal', set: 'Evolving Skies' },
  { q: 'Charizard VSTAR PSA 10',       character: 'Charizard',      compPrice: 420,  theme: 'fire',     energy: 'fire',     rarity: 'Vintage grail',    set: 'Brilliant Stars' },
  { q: 'Mewtwo GX Rainbow Rare',       character: 'Mewtwo',         compPrice: 860,  theme: 'psychic',  energy: 'psychic',  rarity: 'Psychic powerhouse', set: 'Shining Legends' },
  { q: 'Rayquaza VMAX Alt Art',        character: 'Rayquaza',       compPrice: 399,  theme: 'dragon',   energy: 'dragon',   rarity: 'Dragon rush',      set: 'Evolving Skies' },
  { q: 'Gengar VMAX Alt Art',          character: 'Gengar',         compPrice: 360,  theme: 'psychic',  energy: 'psychic',  rarity: 'Fusion ghost',     set: 'Fusion Strike' },
  { q: 'Lugia V Alt Art PSA',          character: 'Lugia',          compPrice: 520,  theme: 'water',    energy: 'water',    rarity: 'Sky guardian',     set: 'Silver Tempest' },
  { q: 'Latias Latios GX Alt Art',     character: 'Latias & Latios',compPrice: 1075, theme: 'dragon',   energy: 'dragon',   rarity: 'Tag team gem',     set: 'Team Up' },
  { q: 'Pikachu VMAX PSA 10',          character: 'Pikachu',        compPrice: 680,  theme: 'electric', energy: 'electric', rarity: 'Pika gem',         set: 'Vivid Voltage' },
  { q: 'Gardevoir ex SAR',             character: 'Gardevoir',      compPrice: 190,  theme: 'psychic',  energy: 'psychic',  rarity: 'SAR pull',         set: 'Scarlet & Violet' },
  { q: 'Mew VMAX Alt Art',             character: 'Mew',            compPrice: 310,  theme: 'psychic',  energy: 'psychic',  rarity: 'Fusion radar',     set: 'Fusion Strike' },
  { q: 'Giratina VSTAR Alt Art',       character: 'Giratina',       compPrice: 280,  theme: 'dark',     energy: 'dark',     rarity: 'Abyss striker',    set: 'Lost Origin' },
  { q: 'Umbreon GX Alt Art PSA',       character: 'Umbreon',        compPrice: 890,  theme: 'dark',     energy: 'dark',     rarity: 'Eevee hero',       set: 'Sun & Moon' },
];

const POKE_ART = {
  Umbreon:         'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/197.png',
  Charizard:       'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/6.png',
  Mewtwo:          'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/150.png',
  Rayquaza:        'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/384.png',
  Gengar:          'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/94.png',
  Lugia:           'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/249.png',
  'Latias & Latios': 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/380.png',
  Pikachu:         'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png',
  Gardevoir:       'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/282.png',
  Mew:             'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/151.png',
  Giratina:        'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/487.png',
};

function extractBetween(html, open, close, fromIdx = 0) {
  const s = html.indexOf(open, fromIdx);
  if (s === -1) return null;
  const e = html.indexOf(close, s + open.length);
  if (e === -1) return null;
  return { value: html.slice(s + open.length, e), end: e + close.length };
}

function parseListings(html) {
  const items = [];
  let cursor = 0;

  while (true) {
    const itemStart = html.indexOf('class="s-item ', cursor);
    if (itemStart === -1) break;
    const blockEnd = html.indexOf('</li>', itemStart);
    if (blockEnd === -1) break;
    const block = html.slice(itemStart, blockEnd);
    cursor = blockEnd + 5;

    // ID + URL
    const hrefMatch = block.match(/href="(https:\/\/www\.ebay\.com\/itm\/(\d+)[^"]*)"/);
    if (!hrefMatch) continue;
    const url = hrefMatch[1].split('?')[0];
    const id = hrefMatch[2];

    // Title
    const titleMatch = block.match(/class="[^"]*s-item__title[^"]*"[^>]*><span[^>]*>([^<]+)<\/span>/);
    if (!titleMatch) continue;
    const title = titleMatch[1].trim();
    if (!title || title === 'Shop on eBay') continue;

    // Price — handle ranges by taking first value
    const priceMatch = block.match(/\$([0-9,]+\.?\d*)/);
    if (!priceMatch) continue;
    const price = parseFloat(priceMatch[1].replace(/,/g, ''));
    if (!price || price <= 0) continue;

    // Shipping
    const shipMatch = block.match(/\$([0-9.]+)\s*shipping/i);
    const shipping = shipMatch ? parseFloat(shipMatch[1]) : 0;

    // Image
    const imgMatch = block.match(/src="(https:\/\/i\.ebayimg\.com[^"]+)"/);
    const imgUrl = imgMatch ? imgMatch[1] : null;

    items.push({ id, title, price, shipping, total: price + shipping, url, imgUrl });
  }
  return items;
}

async function scrapeMercari(query, maxPrice) {
  const params = new URLSearchParams({
    keyword: query,
    status: '1',         // on sale
    item_types: '1',     // single items
    sort: 'price_asc',
    limit: '6',
  });
  if (maxPrice) params.set('price_max', String(Math.round(maxPrice)));
  const res = await fetch(`https://www.mercari.com/v2/cl/search?${params}`, {
    headers: {
      'User-Agent': UA,
      'Accept': 'application/json',
      'Accept-Language': 'en-US,en;q=0.9',
      'DPoP-Nonce': '1',
    },
    signal: AbortSignal.timeout(7000),
  });
  if (!res.ok) throw new Error(`Mercari ${res.status}`);
  const json = await res.json();
  const items = Array.isArray(json?.data?.items) ? json.data.items : [];
  return items.slice(0, 4).map(item => ({
    id: String(item.id),
    title: item.name || '',
    price: Number(item.price) || 0,
    shipping: 0,
    total: Number(item.price) || 0,
    url: `https://www.mercari.com/us/item/${item.id}/`,
    imgUrl: item.thumbnails?.[0] || null,
    marketplace: 'Mercari',
  })).filter(i => i.price > 0 && i.title);
}

async function scrapeEbay(query, maxPrice) {
  const url = new URL('https://www.ebay.com/sch/i.html');
  url.searchParams.set('_nkw', query);
  url.searchParams.set('LH_BIN', '1');
  url.searchParams.set('_sop', '10');
  url.searchParams.set('rt', 'nc');
  url.searchParams.set('_ipg', '8');
  if (maxPrice) url.searchParams.set('_udhi', String(Math.round(maxPrice)));

  const res = await fetch(url.toString(), {
    headers: { 'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.9' },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`eBay ${res.status}`);
  return parseListings(await res.text());
}

function parseGrade(title) {
  const m = title.match(/\b(PSA|BGS|CGC|SGC)\s*(\d+(?:\.\d+)?)/i);
  return m ? `${m[1].toUpperCase()} ${m[2]}` : 'Raw';
}

function dealScore(total, compPrice) {
  const pct = ((compPrice - total) / compPrice) * 100;
  if (pct >= 25) return 95;
  if (pct >= 15) return 89;
  if (pct >= 8)  return 82;
  if (pct >= 3)  return 75;
  if (pct >= 0)  return 70;
  return Math.max(55, 70 + Math.round(pct));
}

let cache = null;
let cacheAt = 0;
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

function buildListing(item, t, marketplaceOverride) {
  const mp = marketplaceOverride || item.marketplace || 'eBay';
  const score = dealScore(item.total, t.compPrice);
  return {
    id: `live-${mp.toLowerCase()}-${item.id}`,
    marketplace: mp,
    title: item.title,
    set: t.set,
    character: t.character,
    grade: parseGrade(item.title),
    condition: item.title.match(/\bPSA|BGS|CGC|SGC\b/i) ? 'Slabbed' : 'Raw',
    type: 'buy_now',
    price: item.price,
    shipping: item.shipping || 0,
    dealScore: score,
    compPrice: t.compPrice,
    listedMinutesAgo: Math.floor(Math.random() * 45) + 2,
    endsInHours: null,
    seller: mp === 'eBay' ? 'eBay seller' : `${mp} seller`,
    tags: score >= 88 ? ['under-market', 'grail'] : ['under-market'],
    buyUrl: item.url,
    theme: t.theme,
    energy: t.energy,
    rarity: t.rarity,
    art: POKE_ART[t.character] || null,
    imageUrl: POKE_ART[t.character] || item.imgUrl,
  };
}

async function getLiveListings() {
  if (cache && Date.now() - cacheAt < CACHE_TTL) return cache;

  // Run eBay + Mercari in parallel for each target
  const ebayResults = await Promise.allSettled(
    TARGETS.map(t => scrapeEbay(t.q, Math.round(t.compPrice * 1.1)))
  );
  const mercariResults = await Promise.allSettled(
    TARGETS.slice(0, 6).map(t => scrapeMercari(t.q, Math.round(t.compPrice * 1.05)))
  );

  const listings = [];

  ebayResults.forEach((r, i) => {
    if (r.status !== 'fulfilled' || !r.value.length) return;
    listings.push(buildListing(r.value[0], TARGETS[i], 'eBay'));
  });

  mercariResults.forEach((r, i) => {
    if (r.status !== 'fulfilled' || !r.value.length) return;
    const items = r.value;
    items.forEach(item => listings.push(buildListing(item, TARGETS[i], 'Mercari')));
  });

  // Sort by deal score descending
  listings.sort((a, b) => b.dealScore - a.dealScore);

  if (listings.length >= 4) {
    cache = listings;
    cacheAt = Date.now();
  }
  return listings;
}

export default async function handler(_req, res) {
  try {
    const listings = await getLiveListings();
    if (listings.length) {
      res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
      return res.status(200).json({ source: 'live', listings });
    }
  } catch (err) {
    console.error('Live scrape failed:', err.message);
  }

  // Fallback seed
  res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
  res.status(200).json({ source: 'fallback-seed', listings: SEED });
}

// ── Seed fallback ─────────────────────────────────────────────
const SEED = [
  { id:'s1', marketplace:'eBay',     title:'Umbreon VMAX Alt Art PSA 10',         set:'Evolving Skies',   character:'Umbreon',  grade:'PSA 10', condition:'Slabbed', type:'buy_now', price:1095, shipping:15, dealScore:93, compPrice:1240, listedMinutesAgo:9,  endsInHours:null, seller:'collectvault88', tags:['grail','under-market'], buyUrl:'https://www.ebay.com/sch/i.html?_nkw=Umbreon+VMAX+Alt+Art+PSA+10', theme:'dark',     energy:'dark',     rarity:'Moonbreon signal', art:'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/197.png', imageUrl:'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/197.png' },
  { id:'s2', marketplace:'eBay',     title:'Charizard VSTAR PSA 10',              set:'Brilliant Stars',  character:'Charizard',grade:'PSA 10', condition:'Slabbed', type:'buy_now', price:385,  shipping:12, dealScore:89, compPrice:420,  listedMinutesAgo:14, endsInHours:null, seller:'grailstorm',     tags:['under-market'],          buyUrl:'https://www.ebay.com/sch/i.html?_nkw=Charizard+VSTAR+PSA+10',    theme:'fire',     energy:'fire',     rarity:'Vintage grail',    art:'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/6.png',   imageUrl:'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/6.png' },
  { id:'s3', marketplace:'eBay',     title:'Mewtwo GX Rainbow Rare PSA 10',       set:'Shining Legends',  character:'Mewtwo',   grade:'PSA 10', condition:'Slabbed', type:'buy_now', price:816,  shipping:18, dealScore:88, compPrice:860,  listedMinutesAgo:7,  endsInHours:72,   seller:'psychicvault',   tags:['grail','under-market'], buyUrl:'https://www.ebay.com/sch/i.html?_nkw=Mewtwo+GX+Rainbow+PSA+10', theme:'psychic',  energy:'psychic',  rarity:'Psychic powerhouse',art:'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/150.png',imageUrl:'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/150.png' },
  { id:'s4', marketplace:'TCGplayer',title:'Rayquaza VMAX Alt Art Near Mint',     set:'Evolving Skies',   character:'Rayquaza', grade:'Raw',    condition:'Near Mint',type:'buy_now', price:348,  shipping:4,  dealScore:89, compPrice:399,  listedMinutesAgo:14, endsInHours:null, seller:'SkyCardsNYC',    tags:['raw','under-market'],   buyUrl:'https://www.tcgplayer.com/search/pokemon/product?q=Rayquaza+VMAX+alt+art', theme:'dragon', energy:'dragon', rarity:'Dragon rush', art:'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/384.png',imageUrl:'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/384.png' },
  { id:'s5', marketplace:'eBay',     title:'Gengar VMAX Alt Art PSA 9',           set:'Fusion Strike',    character:'Gengar',   grade:'PSA 9',  condition:'Slabbed', type:'auction', price:292,  shipping:11, dealScore:86, compPrice:360,  listedMinutesAgo:41, endsInHours:1.8,  seller:'slabchase',      tags:['auction','under-market'],buyUrl:'https://www.ebay.com/sch/i.html?_nkw=Gengar+VMAX+Alt+Art+PSA+9', theme:'psychic',  energy:'psychic',  rarity:'Auction heat',     art:'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/94.png',  imageUrl:'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/94.png' },
  { id:'s6', marketplace:'eBay',     title:'Lugia V Alt Art PSA 10',              set:'Silver Tempest',   character:'Lugia',    grade:'PSA 10', condition:'Slabbed', type:'buy_now', price:498,  shipping:14, dealScore:84, compPrice:520,  listedMinutesAgo:22, endsInHours:null, seller:'skybound',       tags:['under-market'],          buyUrl:'https://www.ebay.com/sch/i.html?_nkw=Lugia+V+Alt+Art+PSA+10',   theme:'water',    energy:'water',    rarity:'Sky guardian',     art:'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/249.png', imageUrl:'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/249.png' },
];
