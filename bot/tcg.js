const BASE = 'https://api.pokemontcg.io/v2';

export async function findCards(name) {
  const q = encodeURIComponent(`name:"${name}"`);
  const res = await fetch(
    `${BASE}/cards?q=${q}&select=id,name,set,images,number,rarity&pageSize=20&orderBy=-set.releaseDate`,
    { signal: AbortSignal.timeout(8000) }
  );
  if (!res.ok) throw new Error(`TCG API ${res.status}`);
  const data = await res.json();
  return (data.data || []).filter(c => c.images?.large);
}

export function cardLabel(card) {
  const year = card.set?.releaseDate?.slice(0, 4) || '?';
  return `${card.name} · ${card.set?.name} (${year}) #${card.number}`;
}

export function cardArt(card) {
  return card.images?.large || card.images?.small || null;
}

export function ebayQuery(card) {
  return `${card.name} ${card.set?.name}`;
}
