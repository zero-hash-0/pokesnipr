const STORAGE_KEY = "pokesnipr-watchlist";
const SEARCHES_KEY = "pokesnipr-saved-searches";
const ALERTS_KEY = "pokesnipr-price-alerts";
const BUY_RULES_KEY = "pokesnipr-buy-rules";
const TELEGRAM_KEY = "pokesnipr-telegram-settings";
const DROP_WATCHES_KEY = "pokesnipr-drop-watches";
const DEFAULT_TELEGRAM_BOT_USERNAME = "PokeSniprBot";

const defaultDropWatches = [
  {
    id: "drop-walmart-pokemon",
    retailer: "Walmart",
    label: "Pokemon TCG main search",
    url: "https://www.walmart.com/search?q=pokemon+tcg",
    keywords: ["pokemon", "tcg", "booster", "elite trainer box"],
    status: "watching",
    lastCheckedAt: null,
    lastHitAt: null
  },
  {
    id: "drop-target-pokemon",
    retailer: "Target",
    label: "Target Pokemon cards",
    url: "https://www.target.com/s?searchTerm=pokemon+cards",
    keywords: ["pokemon", "cards", "booster", "etb"],
    status: "watching",
    lastCheckedAt: null,
    lastHitAt: null
  },
  {
    id: "drop-pcenter-tcg",
    retailer: "Pokemon Center",
    label: "Pokemon Center TCG",
    url: "https://www.pokemoncenter.com/category/trading-card-game",
    keywords: ["pokemon", "trading card game", "booster", "elite trainer box"],
    status: "watching",
    lastCheckedAt: null,
    lastHitAt: null
  },
  {
    id: "drop-bestbuy-pokemon",
    retailer: "Best Buy",
    label: "Best Buy Pokemon cards",
    url: "https://www.bestbuy.com/site/searchpage.jsp?st=pokemon+cards",
    keywords: ["pokemon", "tcg", "booster", "elite trainer"],
    status: "watching",
    lastCheckedAt: null,
    lastHitAt: null
  },
  {
    id: "drop-gamestop-pokemon",
    retailer: "GameStop",
    label: "GameStop Pokemon TCG",
    url: "https://www.gamestop.com/search/#q=pokemon+cards&t=productType%3ACollectibles",
    keywords: ["pokemon", "booster", "elite trainer box", "etb"],
    status: "watching",
    lastCheckedAt: null,
    lastHitAt: null
  },
  {
    id: "drop-amazon-pokemon",
    retailer: "Amazon",
    label: "Amazon Pokemon TCG new drops",
    url: "https://www.amazon.com/s?k=pokemon+cards+booster+box&s=date-desc-rank",
    keywords: ["pokemon", "booster", "etb", "elite trainer box"],
    status: "watching",
    lastCheckedAt: null,
    lastHitAt: null
  },
  {
    id: "drop-hottopic-pokemon",
    retailer: "Hot Topic",
    label: "Hot Topic Pokemon",
    url: "https://www.hottopic.com/search?q=pokemon+cards",
    keywords: ["pokemon", "cards", "booster"],
    status: "watching",
    lastCheckedAt: null,
    lastHitAt: null
  },
  {
    id: "drop-target-etb",
    retailer: "Target",
    label: "Target ETB / Special Sets",
    url: "https://www.target.com/s?searchTerm=pokemon+elite+trainer+box",
    keywords: ["elite trainer box", "etb", "special set"],
    status: "watching",
    lastCheckedAt: null,
    lastHitAt: null
  }
];

const energyIcons = {
  colorless: "assets/energy-colorless.svg",
  electric: "assets/energy-electric.svg",
  fighting: "assets/energy-fighting.svg",
  fire: "assets/energy-fire.svg",
  grass: "assets/energy-grass.svg",
  dark: "assets/energy-dark.svg",
  metal: "assets/energy-metal.svg",
  psychic: "assets/energy-psychic.svg",
  water: "assets/energy-water.svg",
  dragon: "assets/energy-dragon.svg"
};

const tcgTypeMap = {
  Colorless: "colorless",
  Darkness: "dark",
  Dragon: "dragon",
  Fighting: "fighting",
  Fire: "fire",
  Grass: "grass",
  Lightning: "electric",
  Metal: "metal",
  Psychic: "psychic",
  Water: "water",
  Fairy: "psychic"
};

const characterTypeFallbacks = {
  "Blastoise": "water",
  "Charizard": "fire",
  "Darkrai": "dark",
  "Dragonite": "dragon",
  "Eevee": "colorless",
  "Espeon": "psychic",
  "Garchomp": "dragon",
  "Gardevoir": "psychic",
  "Gengar": "dark",
  "Giratina": "dragon",
  "Glaceon": "water",
  "Gyarados": "water",
  "Latias & Latios": "dragon",
  "Leafeon": "grass",
  "Lucario": "fighting",
  "Lugia": "colorless",
  "Mew": "psychic",
  "Mewtwo": "psychic",
  "Mimikyu": "psychic",
  "Pikachu": "electric",
  "Rayquaza": "dragon",
  "Scizor": "metal",
  "Sylveon": "psychic",
  "Togekiss": "colorless",
  "Typhlosion": "fire",
  "Umbreon": "dark"
};

const cardSearchHints = {
  "ebay-moonbreon-psa10": ['name:"Umbreon VMAX" set.name:"Evolving Skies"', 'name:"Umbreon VMAX"', 'name:Umbreon'],
  "ebay-mewtwo-psa10": ['name:"Mewtwo-GX" set.name:"Shining Legends"', 'name:"Mewtwo-GX"', 'name:Mewtwo'],
  "pwcc-sylveon-psa10": ['name:"Sylveon VMAX" set.name:"Evolving Skies"', 'name:"Sylveon VMAX"', 'name:Sylveon'],
  "tcg-rayquaza-raw": ['name:"Rayquaza VMAX" set.name:"Evolving Skies"', 'name:"Rayquaza VMAX"', 'name:Rayquaza'],
  "ebay-latias-latios": ['name:"Latias & Latios-GX" set.name:"Team Up"', 'name:"Latias & Latios-GX"', 'name:Latias'],
  "tcg-espeon-vmax": ['name:"Espeon VMAX" set.name:"Evolving Skies"', 'name:"Espeon VMAX"', 'name:Espeon'],
  "ebay-gengar-auction": ['name:"Gengar VMAX" set.name:"Fusion Strike"', 'name:"Gengar VMAX"', 'name:Gengar'],
  "ebay-gardevoir-sar": ['name:"Gardevoir ex" set.name:"Scarlet & Violet"', 'name:"Gardevoir ex"', 'name:Gardevoir'],
  "tcg-lucario-vstar": ['name:"Lucario VSTAR"', 'name:Lucario'],
  "whatnot-dragonite-raw": ['name:"Dragonite V"', 'name:Dragonite'],
  "mercari-charizard-lot": ['name:Charizard set.name:"Base Set"', 'name:Charizard'],
  "ebay-giratina-vstar": ['name:"Giratina V" set.name:"Lost Origin"', 'name:"Giratina V"', 'name:Giratina'],
  "ebay-gyarados-base": ['name:Gyarados set.name:"Base Set"', 'name:Gyarados'],
  "ebay-darkrai-vstar": ['name:"Darkrai VSTAR" set.name:"Astral Radiance"', 'name:"Darkrai VSTAR"', 'name:Darkrai'],
  "tcg-garchomp-vstar": ['name:"Garchomp V"', 'name:Garchomp'],
  "whatnot-bundle": ['name:Mew set.name:"Scarlet & Violet 151"', 'name:Mew'],
  "pwcc-pikachu-bgs": ['name:Pikachu set.name:"SM Black Star Promos"', 'name:Pikachu'],
  "ebay-glaceon-vmax": ['name:"Glaceon VMAX" set.name:"Evolving Skies"', 'name:"Glaceon VMAX"', 'name:Glaceon'],
  "fbm-lugia-neo": ['name:Lugia set.name:"Neo Genesis"', 'name:Lugia'],
  "mercari-typhlosion-raw": ['name:"Typhlosion ex" set.name:"Paldea Evolved"', 'name:"Typhlosion ex"', 'name:Typhlosion'],
  "tcg-togekiss-vmax": ['name:"Togekiss VMAX"', 'name:Togekiss'],
  "ebay-mimikyu-prism": ['name:Mimikyu set.name:"Team Up"', 'name:Mimikyu'],
  "mercari-blastoise-vintage": ['name:Blastoise set.name:"Base Set"', 'name:Blastoise'],
  "goldin-charizard-shadowless": ['name:Charizard set.name:"Base Set"', 'name:Charizard'],
  "tcg-scizor-vmax": ['name:Scizor', 'name:"Scizor-EX"'],
  "whatnot-eevee-heroes": ['name:Eevee', 'name:"Eevee V"']
};

const seededCardMeta = {
  "tcg-lucario-vstar": {
    cardImageUrl: "https://images.pokemontcg.io/swshp/SWSH291_hires.png",
    cardUrl: "https://prices.pokemontcg.io/tcgplayer/swshp-SWSH291",
    cardName: "Lucario VSTAR",
    cardTypes: ["Fighting"]
  },
  "whatnot-dragonite-raw": {
    cardImageUrl: "https://images.pokemontcg.io/swsh7/192_hires.png",
    cardUrl: "https://prices.pokemontcg.io/tcgplayer/swsh7-192",
    cardName: "Dragonite V",
    cardTypes: ["Dragon"]
  },
  "tcg-garchomp-vstar": {
    cardImageUrl: "https://images.pokemontcg.io/swsh10tg/TG23_hires.png",
    cardUrl: "https://prices.pokemontcg.io/tcgplayer/swsh10tg-TG23",
    cardName: "Garchomp V",
    cardTypes: ["Dragon"]
  },
  "ebay-darkrai-vstar": {
    cardImageUrl: "https://images.pokemontcg.io/swsh12pt5gg/GG50_hires.png",
    cardUrl: "https://prices.pokemontcg.io/tcgplayer/swsh12pt5gg-GG50",
    cardName: "Darkrai VSTAR",
    cardTypes: ["Darkness"]
  },
  "tcg-togekiss-vmax": {
    cardImageUrl: "https://images.pokemontcg.io/swsh4/191_hires.png",
    cardUrl: "https://prices.pokemontcg.io/tcgplayer/swsh4-191",
    cardName: "Togekiss VMAX",
    cardTypes: ["Colorless"]
  },
  "tcg-scizor-vmax": {
    cardImageUrl: "https://images.pokemontcg.io/sv5/195_hires.png",
    cardUrl: "https://prices.pokemontcg.io/tcgplayer/sv5-195",
    cardName: "Scizor ex",
    cardTypes: ["Metal"]
  },
  "mercari-typhlosion-raw": {
    cardImageUrl: "https://images.pokemontcg.io/ex10/110_hires.png",
    cardUrl: "https://prices.pokemontcg.io/tcgplayer/ex10-110",
    cardName: "Typhlosion ex",
    cardTypes: ["Fire"]
  }
};

const cardMetaCache = new Map();

function pokeArt(id) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
}

const recentSales = [
  { name: "Charizard VMAX Alt Art PSA 10", price: "$1,420", market: "eBay", ago: "2m ago" },
  { name: "Umbreon VMAX Alt Art PSA 10", price: "$1,195", market: "PWCC", ago: "5m ago" },
  { name: "Mewtwo GX Rainbow PSA 10", price: "$880", market: "TCGplayer", ago: "7m ago" },
  { name: "Rayquaza VMAX Alt Art Raw NM", price: "$395", market: "Mercari", ago: "11m ago" },
  { name: "Shadowless Charizard PSA 8", price: "$1,580", market: "Goldin", ago: "14m ago" },
  { name: "Lugia Neo Genesis Raw NM", price: "$210", market: "Facebook", ago: "18m ago" },
  { name: "Gardevoir ex SAR PSA 10", price: "$740", market: "eBay", ago: "22m ago" },
  { name: "Lucario VSTAR SAR PSA 10", price: "$310", market: "Whatnot", ago: "26m ago" },
  { name: "Giratina VSTAR Alt Art Raw", price: "$280", market: "TCGplayer", ago: "30m ago" },
  { name: "Sylveon VMAX Alt Art PSA 10", price: "$1,085", market: "PWCC", ago: "33m ago" },
  { name: "Darkrai VSTAR Alt Art Raw NM", price: "$195", market: "Mercari", ago: "38m ago" },
  { name: "Espeon VMAX Alt Art Raw NM", price: "$335", market: "TCGplayer", ago: "42m ago" },
];

const fallbackListings = [
  {
    id: "ebay-moonbreon-psa10",
    marketplace: "eBay", title: "Umbreon VMAX Alt Art PSA 10",
    set: "Evolving Skies", character: "Umbreon", grade: "PSA 10", condition: "Slabbed",
    type: "buy_now", price: 1095, shipping: 15, dealScore: 93, compPrice: 1240,
    listedMinutesAgo: 9, endsInHours: null, seller: "collectvault88",
    tags: ["grail", "under-market", "gem"],
    buyUrl: "https://www.ebay.com/sch/i.html?_nkw=Umbreon+VMAX+Alt+Art+PSA+10",
    theme: "dark", energy: "dark", rarity: "Moonbreon signal", art: pokeArt(197)
  },
  {
    id: "ebay-mewtwo-psa10",
    marketplace: "eBay", title: "Mewtwo GX Rainbow Rare PSA 10",
    set: "Shining Legends", character: "Mewtwo", grade: "PSA 10", condition: "Slabbed",
    type: "buy_now", price: 820, shipping: 14, dealScore: 91, compPrice: 960,
    listedMinutesAgo: 3, endsInHours: null, seller: "psychicvault",
    tags: ["grail", "under-market", "gem"],
    buyUrl: "https://www.ebay.com/sch/i.html?_nkw=Mewtwo+GX+Rainbow+PSA+10",
    theme: "psychic", energy: "psychic", rarity: "Psychic powerhouse", art: pokeArt(150)
  },
  {
    id: "pwcc-sylveon-psa10",
    marketplace: "PWCC", title: "Sylveon VMAX Alt Art PSA 10",
    set: "Evolving Skies", character: "Sylveon", grade: "PSA 10", condition: "Slabbed",
    type: "auction", price: 980, shipping: 20, dealScore: 90, compPrice: 1120,
    listedMinutesAgo: 15, endsInHours: 8.2, seller: "PWCC",
    tags: ["grail", "auction", "under-market", "gem"],
    buyUrl: "https://www.pwccmarketplace.com/search/pokemon%20sylveon",
    theme: "psychic", energy: "psychic", rarity: "Fairy queen", art: pokeArt(700)
  },
  {
    id: "tcg-rayquaza-raw",
    marketplace: "TCGplayer", title: "Rayquaza VMAX Alt Art Near Mint",
    set: "Evolving Skies", character: "Rayquaza", grade: "Raw", condition: "Near Mint",
    type: "buy_now", price: 348, shipping: 4, dealScore: 89, compPrice: 399,
    listedMinutesAgo: 14, endsInHours: null, seller: "SkyCardsNYC",
    tags: ["raw", "under-market"],
    buyUrl: "https://www.tcgplayer.com/search/pokemon/product?productLineName=pokemon&q=Rayquaza+VMAX+alt+art",
    theme: "dragon", energy: "dragon", rarity: "Dragon rush", art: pokeArt(384)
  },
  {
    id: "ebay-latias-latios",
    marketplace: "eBay", title: "Latias & Latios GX Alt Art CGC 10",
    set: "Team Up", character: "Latias & Latios", grade: "CGC 10", condition: "Slabbed",
    type: "buy_now", price: 940, shipping: 18, dealScore: 88, compPrice: 1075,
    listedMinutesAgo: 7, endsInHours: null, seller: "grailstorm",
    tags: ["grail", "under-market"],
    buyUrl: "https://www.ebay.com/sch/i.html?_nkw=Latias+Latios+GX+Alt+Art+CGC+10",
    theme: "dragon", energy: "dragon", rarity: "Tag team gem", art: pokeArt(380)
  },
  {
    id: "tcg-espeon-vmax",
    marketplace: "TCGplayer", title: "Espeon VMAX Alt Art Near Mint",
    set: "Evolving Skies", character: "Espeon", grade: "Raw", condition: "Near Mint",
    type: "buy_now", price: 290, shipping: 5, dealScore: 87, compPrice: 340,
    listedMinutesAgo: 8, endsInHours: null, seller: "EonCards",
    tags: ["raw", "under-market"],
    buyUrl: "https://www.tcgplayer.com/search/pokemon/product?productLineName=pokemon&q=Espeon+VMAX+alt+art",
    theme: "psychic", energy: "psychic", rarity: "Eon signal", art: pokeArt(196)
  },
  {
    id: "ebay-gengar-auction",
    marketplace: "eBay", title: "Gengar VMAX Alt Art PSA 9",
    set: "Fusion Strike", character: "Gengar", grade: "PSA 9", condition: "Slabbed",
    type: "auction", price: 292, shipping: 11, dealScore: 86, compPrice: 360,
    listedMinutesAgo: 41, endsInHours: 1.8, seller: "slabchase",
    tags: ["auction", "under-market"],
    buyUrl: "https://www.ebay.com/sch/i.html?_nkw=Gengar+VMAX+Alt+Art+PSA+9",
    theme: "psychic", energy: "psychic", rarity: "Auction heat", art: pokeArt(94)
  },
  {
    id: "ebay-gardevoir-sar",
    marketplace: "eBay", title: "Gardevoir ex SAR PSA 10",
    set: "Scarlet & Violet", character: "Gardevoir", grade: "PSA 10", condition: "Slabbed",
    type: "buy_now", price: 695, shipping: 16, dealScore: 86, compPrice: 820,
    listedMinutesAgo: 6, endsInHours: null, seller: "GardeAuctions",
    tags: ["grail", "under-market"],
    buyUrl: "https://www.ebay.com/sch/i.html?_nkw=Gardevoir+ex+SAR+PSA+10",
    theme: "psychic", energy: "psychic", rarity: "SAR pull", art: pokeArt(282)
  },
  {
    id: "tcg-lucario-vstar",
    marketplace: "TCGplayer", title: "Lucario VSTAR Promo Near Mint",
    set: "SWSH Black Star Promos", character: "Lucario", grade: "Raw", condition: "Near Mint",
    type: "buy_now", price: 9, shipping: 2, dealScore: 85, compPrice: 13,
    listedMinutesAgo: 11, endsInHours: null, seller: "FightingEdge",
    tags: ["raw", "under-market"],
    buyUrl: "https://www.tcgplayer.com/search/pokemon/product?productLineName=pokemon&q=Lucario+VSTAR+promo",
    theme: "dark", energy: "dark", rarity: "Fighting aura", art: pokeArt(448)
  },
  {
    id: "whatnot-dragonite-raw",
    marketplace: "Whatnot", title: "Dragonite V Alt Art Near Mint",
    set: "Evolving Skies", character: "Dragonite", grade: "Raw", condition: "Near Mint",
    type: "buy_now", price: 365, shipping: 10, dealScore: 85, compPrice: 430,
    listedMinutesAgo: 6, endsInHours: null, seller: "DragonLairCards",
    tags: ["raw", "under-market"],
    buyUrl: "https://www.whatnot.com/search?query=dragonite+v+alt+art",
    theme: "dragon", energy: "dragon", rarity: "Secret rare find", art: pokeArt(149)
  },
  {
    id: "mercari-charizard-lot",
    marketplace: "Mercari", title: "Vintage Charizard binder lot",
    set: "Mixed vintage", character: "Charizard", grade: "Raw", condition: "Lightly Played",
    type: "buy_now", price: 185, shipping: 7, dealScore: 84, compPrice: 245,
    listedMinutesAgo: 5, endsInHours: null, seller: "pokeclosetfinds",
    tags: ["raw", "under-market"],
    buyUrl: "https://www.mercari.com/search/?keyword=pokemon%20charizard",
    theme: "fire", energy: "fire", rarity: "Binder find", art: pokeArt(6)
  },
  {
    id: "ebay-giratina-vstar",
    marketplace: "eBay", title: "Giratina VSTAR Alt Art Raw NM",
    set: "Lost Origin", character: "Giratina", grade: "Raw", condition: "Near Mint",
    type: "buy_now", price: 255, shipping: 8, dealScore: 84, compPrice: 305,
    listedMinutesAgo: 19, endsInHours: null, seller: "GhostZoneCards",
    tags: ["raw", "under-market"],
    buyUrl: "https://www.ebay.com/sch/i.html?_nkw=Giratina+VSTAR+Alt+Art",
    theme: "dragon", energy: "dragon", rarity: "Origin forme", art: pokeArt(487)
  },
  {
    id: "ebay-gyarados-base",
    marketplace: "eBay", title: "Base Set Gyarados Holo BGS 8.5",
    set: "Base Set", character: "Gyarados", grade: "BGS 8.5", condition: "Slabbed",
    type: "auction", price: 185, shipping: 9, dealScore: 82, compPrice: 225,
    listedMinutesAgo: 33, endsInHours: 3.5, seller: "OGcards1999",
    tags: ["auction", "under-market"],
    buyUrl: "https://www.ebay.com/sch/i.html?_nkw=Gyarados+Base+Set+Holo+BGS",
    theme: "water", energy: "water", rarity: "Vintage water pull", art: pokeArt(130)
  },
  {
    id: "ebay-darkrai-vstar",
    marketplace: "eBay", title: "Darkrai VSTAR Galarian Gallery Raw NM",
    set: "Crown Zenith Galarian Gallery", character: "Darkrai", grade: "Raw", condition: "Near Mint",
    type: "buy_now", price: 79, shipping: 4, dealScore: 82, compPrice: 98,
    listedMinutesAgo: 24, endsInHours: null, seller: "NightmareCards",
    tags: ["raw", "under-market"],
    buyUrl: "https://www.ebay.com/sch/i.html?_nkw=Darkrai+VSTAR+GG50",
    theme: "dark", energy: "dark", rarity: "Nightmare signal", art: pokeArt(491)
  },
  {
    id: "tcg-garchomp-vstar",
    marketplace: "TCGplayer", title: "Garchomp V Trainer Gallery Raw NM",
    set: "Astral Radiance Trainer Gallery", character: "Garchomp", grade: "Raw", condition: "Near Mint",
    type: "buy_now", price: 64, shipping: 4, dealScore: 81, compPrice: 79,
    listedMinutesAgo: 28, endsInHours: null, seller: "LandShark",
    tags: ["raw", "under-market"],
    buyUrl: "https://www.tcgplayer.com/search/pokemon/product?productLineName=pokemon&q=Garchomp+V+TG23",
    theme: "dragon", energy: "dragon", rarity: "Land shark", art: pokeArt(445)
  },
  {
    id: "whatnot-bundle",
    marketplace: "Whatnot", title: "Japanese 151 master-ball reverse bundle",
    set: "Japanese 151", character: "Mew", grade: "Raw", condition: "Near Mint",
    type: "buy_now", price: 210, shipping: 6, dealScore: 80, compPrice: 252,
    listedMinutesAgo: 12, endsInHours: null, seller: "ripnflipcollects",
    tags: ["raw", "under-market"],
    buyUrl: "https://www.whatnot.com/search?query=pokemon%20151",
    theme: "psychic", energy: "psychic", rarity: "Booster lane", art: pokeArt(151)
  },
  {
    id: "pwcc-pikachu-bgs",
    marketplace: "PWCC", title: "Pikachu Poncho Mario BGS 9.5",
    set: "Promo", character: "Pikachu", grade: "BGS 9.5", condition: "Slabbed",
    type: "auction", price: 1290, shipping: 22, dealScore: 78, compPrice: 1380,
    listedMinutesAgo: 28, endsInHours: 6.4, seller: "PWCC",
    tags: ["grail", "auction"],
    buyUrl: "https://www.pwccmarketplace.com/search/pokemon%20pikachu",
    theme: "electric", energy: "electric", rarity: "Promo grail", art: pokeArt(25)
  },
  {
    id: "ebay-glaceon-vmax",
    marketplace: "eBay", title: "Glaceon VMAX Alt Art Raw NM",
    set: "Evolving Skies", character: "Glaceon", grade: "Raw", condition: "Near Mint",
    type: "buy_now", price: 230, shipping: 7, dealScore: 78, compPrice: 275,
    listedMinutesAgo: 35, endsInHours: null, seller: "IceAge Cards",
    tags: ["raw", "under-market"],
    buyUrl: "https://www.ebay.com/sch/i.html?_nkw=Glaceon+VMAX+Alt+Art",
    theme: "water", energy: "water", rarity: "Ice realm", art: pokeArt(471)
  },
  {
    id: "fbm-lugia-neo",
    marketplace: "Facebook Marketplace", title: "Neo Genesis Lugia local pickup",
    set: "Neo Genesis", character: "Lugia", grade: "Raw", condition: "Moderately Played",
    type: "buy_now", price: 140, shipping: 0, dealScore: 76, compPrice: 185,
    listedMinutesAgo: 18, endsInHours: null, seller: "Local seller",
    tags: ["raw"],
    buyUrl: "https://www.facebook.com/marketplace/search/?query=pokemon%20lugia",
    theme: "water", energy: "water", rarity: "Local pickup", art: pokeArt(249)
  },
  {
    id: "mercari-typhlosion-raw",
    marketplace: "Mercari", title: "Typhlosion ex Raw NM",
    set: "Unseen Forces", character: "Typhlosion", grade: "Raw", condition: "Near Mint",
    type: "buy_now", price: 118, shipping: 6, dealScore: 76, compPrice: 145,
    listedMinutesAgo: 42, endsInHours: null, seller: "VolcanoCards",
    tags: ["raw", "under-market"],
    buyUrl: "https://www.mercari.com/search/?keyword=typhlosion+ex+unseen+forces",
    theme: "fire", energy: "fire", rarity: "Volcano pull", art: pokeArt(157)
  },
  {
    id: "tcg-togekiss-vmax",
    marketplace: "TCGplayer", title: "Togekiss VMAX Rainbow Rare Raw NM",
    set: "Vivid Voltage", character: "Togekiss", grade: "Raw", condition: "Near Mint",
    type: "buy_now", price: 9, shipping: 2, dealScore: 75, compPrice: 14,
    listedMinutesAgo: 50, endsInHours: null, seller: "FairyWingCards",
    tags: ["raw", "under-market"],
    buyUrl: "https://www.tcgplayer.com/search/pokemon/product?productLineName=pokemon&q=Togekiss+VMAX+rainbow",
    theme: "electric", energy: "electric", rarity: "Grace flight", art: pokeArt(468)
  },
  {
    id: "ebay-mimikyu-prism",
    marketplace: "eBay", title: "Mimikyu Prism Star Raw NM",
    set: "Team Up", character: "Mimikyu", grade: "Raw", condition: "Near Mint",
    type: "buy_now", price: 88, shipping: 5, dealScore: 74, compPrice: 110,
    listedMinutesAgo: 47, endsInHours: null, seller: "FakeBodyCards",
    tags: ["raw", "under-market"],
    buyUrl: "https://www.ebay.com/sch/i.html?_nkw=Mimikyu+Prism+Star",
    theme: "dark", energy: "dark", rarity: "Disguise worn", art: pokeArt(778)
  },
  {
    id: "mercari-blastoise-vintage",
    marketplace: "Mercari", title: "Base Set Blastoise Holo Raw NM",
    set: "Base Set", character: "Blastoise", grade: "Raw", condition: "Near Mint",
    type: "buy_now", price: 295, shipping: 8, dealScore: 79, compPrice: 345,
    listedMinutesAgo: 22, endsInHours: null, seller: "basesetgems",
    tags: ["raw", "under-market"],
    buyUrl: "https://www.mercari.com/search/?keyword=blastoise+holo+base+set",
    theme: "water", energy: "water", rarity: "Base holo", art: pokeArt(9)
  },
  {
    id: "goldin-charizard-shadowless",
    marketplace: "Goldin", title: "Shadowless Charizard PSA 8",
    set: "Base Set", character: "Charizard", grade: "PSA 8", condition: "Slabbed",
    type: "auction", price: 1450, shipping: 25, dealScore: 73, compPrice: 1580,
    listedMinutesAgo: 55, endsInHours: 10.2, seller: "Goldin",
    tags: ["grail", "auction"],
    buyUrl: "https://goldin.co/search?term=shadowless%20charizard",
    theme: "fire", energy: "fire", rarity: "Vintage grail", art: pokeArt(6)
  },
  {
    id: "tcg-scizor-vmax",
    marketplace: "TCGplayer", title: "Scizor ex Full Art Raw NM",
    set: "Temporal Forces", character: "Scizor", grade: "Raw", condition: "Near Mint",
    type: "buy_now", price: 2, shipping: 1, dealScore: 72, compPrice: 5,
    listedMinutesAgo: 60, endsInHours: null, seller: "SteelBlade",
    tags: ["raw", "under-market"],
    buyUrl: "https://www.tcgplayer.com/search/pokemon/product?productLineName=pokemon&q=Scizor+ex+195",
    theme: "fire", energy: "fire", rarity: "Steel pincer", art: pokeArt(212)
  },
  {
    id: "whatnot-eevee-heroes",
    marketplace: "Whatnot", title: "Eevee Heroes Booster Box Raw",
    set: "Eevee Heroes", character: "Eevee", grade: "Raw", condition: "Near Mint",
    type: "buy_now", price: 320, shipping: 12, dealScore: 71, compPrice: 390,
    listedMinutesAgo: 66, endsInHours: null, seller: "EeveeFamilyCollects",
    tags: ["raw", "under-market"],
    buyUrl: "https://www.whatnot.com/search?query=eevee+heroes",
    theme: "electric", energy: "electric", rarity: "Box sealed", art: pokeArt(133)
  }
];

const instantCheckoutMarkets = new Set(["TCGplayer"]);

function normalizePokemonType(type) {
  return tcgTypeMap[type] || String(type || "").toLowerCase() || null;
}

function resolveListingEnergy(listing) {
  // 1. Explicit energy on the listing is always the source of truth
  if (listing.energy && energyIcons[listing.energy]) return listing.energy;

  // 2. Character fallback (e.g. Rayquaza → dragon, Gengar → dark)
  const fallbackType = characterTypeFallbacks[listing.character];
  if (fallbackType && energyIcons[fallbackType]) return fallbackType;

  // 3. TCG API card type (last resort — often "Colorless" which looks wrong)
  const cardType = Array.isArray(listing.cardTypes) ? normalizePokemonType(listing.cardTypes[0]) : null;
  if (cardType && energyIcons[cardType]) return cardType;

  return "psychic";
}

function withResolvedType(listing) {
  const resolvedEnergy = resolveListingEnergy(listing);
  return {
    ...listing,
    energy: resolvedEnergy,
    theme: resolvedEnergy
  };
}

function decorateListing(listing) {
  const checkoutMode = instantCheckoutMarkets.has(listing.marketplace) ? "instant" : "redirect";
  const seededMeta = seededCardMeta[listing.id] || {};
  return withResolvedType({
    ...listing,
    ...seededMeta,
    checkoutMode,
    checkoutLabel: checkoutMode === "instant" ? "Instant checkout ready" : "Redirect only"
  });
}

let listings = fallbackListings.map(decorateListing);
let auctionEndTimes = {};

const state = {
  selectedChip: "all",
  watchlist: loadWatchlist(),
  savedSearches: loadSavedSearches(),
  priceAlerts: loadPriceAlerts(),
  buyRules: loadBuyRules(),
  dropWatches: loadDropWatches(),
  telegramSettings: loadTelegramSettings(),
  activeListingId: null,
  toastTimer: null
};

const el = {
  searchInput: document.getElementById("searchInput"),
  marketplaceSelect: document.getElementById("marketplaceSelect"),
  typeSelect: document.getElementById("typeSelect"),
  gradeSelect: document.getElementById("gradeSelect"),
  maxPriceInput: document.getElementById("maxPriceInput"),
  maxPriceLabel: document.getElementById("maxPriceLabel"),
  sortSelect: document.getElementById("sortSelect"),
  clearFiltersButton: document.getElementById("clearFiltersButton"),
  activeScanLabel: document.getElementById("activeScanLabel"),
  listingGrid: document.getElementById("listingGrid"),
  resultsCount: document.getElementById("resultsCount"),
  metricListings: document.getElementById("metricListings"),
  metricMarkets: document.getElementById("metricMarkets"),
  metricScore: document.getElementById("metricScore"),
  metricWatchlist: document.getElementById("metricWatchlist"),
  telegramConnectionBadge: document.getElementById("telegramConnectionBadge"),
  scanSummary: document.getElementById("scanSummary"),
  template: document.getElementById("listingCardTemplate"),
  featuredRail: document.getElementById("featuredRail"),
  featuredTemplate: document.getElementById("featuredCardTemplate"),
  savedSearchList: document.getElementById("savedSearchList"),
  savedSearchTemplate: document.getElementById("savedSearchTemplate"),
  saveSearchButton: document.getElementById("saveSearchButton"),
  alertList: document.getElementById("alertList"),
  alertTemplate: document.getElementById("alertTemplate"),
  savedDeckCount: document.getElementById("savedDeckCount"),
  savedDeckValue: document.getElementById("savedDeckValue"),
  savedDeckBest: document.getElementById("savedDeckBest"),
  savedDeckList: document.getElementById("savedDeckList"),
  savedTemplate: document.getElementById("savedCardTemplate"),
  detailModal: document.getElementById("detailModal"),
  detailTitle: document.getElementById("detailTitle"),
  detailSubtitle: document.getElementById("detailSubtitle"),
  detailMarketplace: document.getElementById("detailMarketplace"),
  detailRarity: document.getElementById("detailRarity"),
  detailEnergy: document.getElementById("detailEnergy"),
  detailArtWrap: document.getElementById("detailArtWrap"),
  detailEnergyIcon: document.getElementById("detailEnergyIcon"),
  detailCharacterArt: document.getElementById("detailCharacterArt"),
  detailFrame: document.getElementById("detailFrame"),
  detailTotal: document.getElementById("detailTotal"),
  detailComp: document.getElementById("detailComp"),
  detailGap: document.getElementById("detailGap"),
  detailUrgency: document.getElementById("detailUrgency"),
  detailNarrative: document.getElementById("detailNarrative"),
  detailReasons: document.getElementById("detailReasons"),
  detailSignalConfidence: document.getElementById("detailSignalConfidence"),
  detailStats: document.getElementById("detailStats"),
  detailBuyLink: document.getElementById("detailBuyLink"),
  detailSourceLink: document.getElementById("detailSourceLink"),
  detailTelegramButton: document.getElementById("detailTelegramButton"),
  appToast: document.getElementById("appToast"),
  tickerInner: document.getElementById("tickerInner"),
  calcBuyPrice: document.getElementById("calcBuyPrice"),
  calcComp: document.getElementById("calcComp"),
  calcGrade: document.getElementById("calcGrade"),
  calcButton: document.getElementById("calcButton"),
  calcResult: document.getElementById("calcResult"),
  alertCardInput: document.getElementById("alertCardInput"),
  alertPriceInput: document.getElementById("alertPriceInput"),
  alertSaveBtn: document.getElementById("alertSaveBtn"),
  savedAlertsList: document.getElementById("savedAlertsList"),
  topMoversList: document.getElementById("topMoversList"),
  buyRuleCardInput: document.getElementById("buyRuleCardInput"),
  buyRulePriceInput: document.getElementById("buyRulePriceInput"),
  buyRuleMarketplaceSelect: document.getElementById("buyRuleMarketplaceSelect"),
  buyRuleAutoToggle: document.getElementById("buyRuleAutoToggle"),
  buyRuleSaveBtn: document.getElementById("buyRuleSaveBtn"),
  buyRuleSummary: document.getElementById("buyRuleSummary"),
  buyRuleMatches: document.getElementById("buyRuleMatches"),
  savedBuyRulesList: document.getElementById("savedBuyRulesList"),
  dropRetailerSelect: document.getElementById("dropRetailerSelect"),
  dropLabelInput: document.getElementById("dropLabelInput"),
  dropUrlInput: document.getElementById("dropUrlInput"),
  dropKeywordsInput: document.getElementById("dropKeywordsInput"),
  dropSaveBtn: document.getElementById("dropSaveBtn"),
  dropRefreshBtn: document.getElementById("dropRefreshBtn"),
  dropRadarSummary: document.getElementById("dropRadarSummary"),
  dropRadarList: document.getElementById("dropRadarList"),
  telegramBotUsernameInput: document.getElementById("telegramBotUsernameInput"),
  telegramChatInput: document.getElementById("telegramChatInput"),
  telegramAlertModeSelect: document.getElementById("telegramAlertModeSelect"),
  telegramMiniAppToggle: document.getElementById("telegramMiniAppToggle"),
  telegramMirrorToggle: document.getElementById("telegramMirrorToggle"),
  telegramSaveBtn: document.getElementById("telegramSaveBtn"),
  telegramStatus: document.getElementById("telegramStatus"),
  telegramConnectedChats: document.getElementById("telegramConnectedChats"),
  telegramQuickActions: document.getElementById("telegramQuickActions"),
  telegramCommands: document.getElementById("telegramCommands"),
  telegramPreview: document.getElementById("telegramPreview"),
  telegramRefreshBtn: document.getElementById("telegramRefreshBtn"),
  telegramSendTestBtn: document.getElementById("telegramSendTestBtn")
};

function loadWatchlist() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? []; } catch { return []; }
}
function saveWatchlist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.watchlist));
}
function loadSavedSearches() {
  try { return JSON.parse(localStorage.getItem(SEARCHES_KEY)) ?? []; } catch { return []; }
}
function saveSavedSearches() {
  localStorage.setItem(SEARCHES_KEY, JSON.stringify(state.savedSearches));
}
function loadPriceAlerts() {
  try { return JSON.parse(localStorage.getItem(ALERTS_KEY)) ?? []; } catch { return []; }
}
function savePriceAlerts() {
  localStorage.setItem(ALERTS_KEY, JSON.stringify(state.priceAlerts));
}
function loadBuyRules() {
  try { return JSON.parse(localStorage.getItem(BUY_RULES_KEY)) ?? []; } catch { return []; }
}
function saveBuyRules() {
  localStorage.setItem(BUY_RULES_KEY, JSON.stringify(state.buyRules));
}
function loadDropWatches() {
  try {
    const stored = JSON.parse(localStorage.getItem(DROP_WATCHES_KEY));
    return Array.isArray(stored) && stored.length ? stored : defaultDropWatches;
  } catch {
    return defaultDropWatches;
  }
}
function saveDropWatches() {
  localStorage.setItem(DROP_WATCHES_KEY, JSON.stringify(state.dropWatches));
}
function loadTelegramSettings() {
  try {
    return JSON.parse(localStorage.getItem(TELEGRAM_KEY)) ?? {
      botUsername: DEFAULT_TELEGRAM_BOT_USERNAME,
      chat: "",
      alertMode: "instant",
      miniApp: false,
      mirrorSignals: true
    };
  } catch {
    return { botUsername: DEFAULT_TELEGRAM_BOT_USERNAME, chat: "", alertMode: "instant", miniApp: false, mirrorSignals: true };
  }
}
function saveTelegramSettings() {
  localStorage.setItem(TELEGRAM_KEY, JSON.stringify(state.telegramSettings));
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
}

function getTotal(listing) { return listing.price + listing.shipping; }
function getMarketplaces() { return [...new Set(listings.map(l => l.marketplace))].sort(); }
function getDisplayImage(listing) { return listing.cardImageUrl || listing.imageUrl || listing.art; }
function getTelegramBotUsername() {
  return (state.telegramSettings.botUsername || DEFAULT_TELEGRAM_BOT_USERNAME).replace(/^@/, "");
}
function getTelegramBotUrl() {
  return `https://t.me/${getTelegramBotUsername()}`;
}
function getTelegramAppUrl(hash = "tools") {
  return `https://pokesnipr.com/#${hash}`;
}
function getSelectedTelegramChat() {
  const tgConnect = loadTgConnect();
  if (tgConnect?.chatId) return String(tgConnect.chatId);
  const fieldValue = el.telegramChatInput?.value?.trim();
  return fieldValue || state.telegramSettings.chat?.trim() || "";
}

function formatRelativeTimestamp(timestamp) {
  if (!timestamp) return "not yet checked";
  const diff = Date.now() - timestamp;
  const minutes = Math.max(0, Math.floor(diff / 60000));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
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

function getPrimaryAction(listing) {
  const exactListing = listing.buyUrl && !isSearchMarketplaceUrl(listing.buyUrl);
  if (exactListing) {
    return {
      url: listing.buyUrl,
      label: listing.checkoutMode === "instant"
        ? (listing.type === "auction" ? "Checkout Ready" : "Instant Checkout")
        : (listing.type === "auction" ? "Open listing" : "Open listing")
    };
  }
  if (listing.cardUrl) {
    return {
      url: listing.cardUrl,
      label: "View card"
    };
  }
  return {
    url: listing.buyUrl,
    label: listing.type === "auction" ? "Find auction" : "Find listing"
  };
}

function getSecondaryAction(listing) {
  const exactListing = listing.buyUrl && !isSearchMarketplaceUrl(listing.buyUrl);
  if (exactListing && listing.cardUrl) {
    return { url: listing.cardUrl, label: "View card" };
  }
  return {
    url: listing.buyUrl,
    label: isSearchMarketplaceUrl(listing.buyUrl) ? `Find on ${listing.marketplace}` : `Open ${listing.marketplace}`
  };
}

function hasResolvedCardArt(listing) {
  return Boolean(listing.cardImageUrl);
}

function buildCardSearchQueries(listing) {
  if (cardSearchHints[listing.id]) return cardSearchHints[listing.id];
  const cleanTitle = listing.title
    .replace(/\b(PSA|BGS|CGC)\s?\d+(\.\d+)?\b/gi, "")
    .replace(/\b(Alt Art|Rainbow Rare|Near Mint|Raw|NM|SAR|Secret Rare|local pickup|binder lot)\b/gi, "")
    .replace(/\s+/g, " ")
    .trim();
  const nameTerm = cleanTitle || listing.character;
  const setTerm = listing.set && listing.set !== "Mixed vintage" ? ` set.name:"${listing.set}"` : "";
  return [
    `name:"${nameTerm}"${setTerm}`,
    `name:"${nameTerm}"`,
    `name:"${listing.character}"`,
    `name:${listing.character.split(" ")[0]}`
  ];
}

async function fetchCardMeta(listing) {
  if (cardMetaCache.has(listing.id)) return cardMetaCache.get(listing.id);
  const queries = buildCardSearchQueries(listing);
  const promise = (async () => {
    for (const query of queries) {
      const url = new URL("https://api.pokemontcg.io/v2/cards");
      url.searchParams.set("q", query);
      url.searchParams.set("pageSize", "1");
      url.searchParams.set("select", "id,name,images,tcgplayer,types");
      try {
        const res = await fetch(url);
        if (!res.ok) continue;
        const payload = await res.json();
        const card = payload?.data?.[0];
        if (!card) continue;
        return {
          cardImageUrl: card.images?.large || card.images?.small || null,
          cardUrl: card.tcgplayer?.url || `https://api.pokemontcg.io/v2/cards/${card.id}`,
          cardName: card.name || null,
          cardTypes: card.types || []
        };
      } catch {
        continue;
      }
    }
    return null;
  })();
  cardMetaCache.set(listing.id, promise);
  return promise;
}

async function enrichListingsWithCardData() {
  const updates = await Promise.all(listings.map(async listing => {
    if (listing.cardImageUrl && listing.cardUrl && listing.cardTypes?.length) return null;
    const meta = await fetchCardMeta(listing);
    return meta ? { id: listing.id, ...meta } : null;
  }));

  let changed = false;
  listings = listings.map(listing => {
    const meta = updates.find(update => update?.id === listing.id);
    if (!meta) return listing;
    changed = true;
    return withResolvedType({ ...listing, ...meta });
  });

  if (changed) {
    renderFeaturedRail();
    renderListings();
    renderSavedDeck();
    renderAlerts();
    renderTopMovers();
    renderBuyRules();
    renderTelegramStudio();
    mirrorWebsiteSignalsToTelegram();
  }
}

function buildTicker() {
  const items = [...recentSales, ...recentSales];
  el.tickerInner.innerHTML = items.map(s =>
    `<span class="ticker-item">
      <span class="ticker-name">${s.name}</span>
      <span class="ticker-price">${s.price}</span>
      <span class="ticker-market">${s.market}</span>
      <span class="ticker-ago">${s.ago}</span>
    </span>`
  ).join('<span class="ticker-sep">•</span>');
}

function initAuctionTimers() {
  const now = Date.now();
  listings.forEach(l => {
    if (l.type === "auction" && l.endsInHours) {
      auctionEndTimes[l.id] = now + l.endsInHours * 3600 * 1000;
    }
  });
  setInterval(updateCountdowns, 1000);
}

function updateCountdowns() {
  const now = Date.now();
  Object.entries(auctionEndTimes).forEach(([id, endTime]) => {
    const remaining = endTime - now;
    const pill = document.querySelector(`[data-countdown="${id}"]`);
    if (!pill) return;
    if (remaining <= 0) {
      pill.textContent = "Ended";
      pill.classList.add("is-ended");
      return;
    }
    const h = Math.floor(remaining / 3600000);
    const m = Math.floor((remaining % 3600000) / 60000);
    const s = Math.floor((remaining % 60000) / 1000);
    const label = h > 0 ? `${h}h ${m}m` : `${m}m ${s}s`;
    pill.textContent = label;
    pill.classList.toggle("is-urgent", remaining < 3600000);
  });
}

function runDealCalculator() {
  const buy = parseFloat(el.calcBuyPrice.value);
  const comp = parseFloat(el.calcComp.value);
  const grade = parseFloat(el.calcGrade.value) || 0;
  if (!buy || !comp) { showToast("Enter buy price and comp to calculate"); return; }
  const total = buy + grade;
  const gap = comp - total;
  const pct = ((gap / comp) * 100).toFixed(1);
  const isGood = gap > 0;
  const verdict = gap >= comp * 0.2 ? "Strong buy" : gap >= comp * 0.08 ? "Good value" : gap >= 0 ? "Fair deal" : "Overpriced";
  const color = gap >= comp * 0.15 ? "#6effd4" : gap >= 0 ? "#ffe066" : "#ff7eb3";
  el.calcResult.style.display = "block";
  el.calcResult.innerHTML = `
    <div class="calc-verdict" style="color:${color}">${verdict}</div>
    <div class="calc-stats">
      <div><span>Total cost</span><strong>${formatCurrency(total)}</strong></div>
      <div><span>Gap vs comp</span><strong style="color:${color}">${isGood ? "-" : "+"}${formatCurrency(Math.abs(gap))}</strong></div>
      <div><span>Discount</span><strong style="color:${color}">${isGood ? pct : "0"}% under</strong></div>
    </div>
    <p class="calc-note">${isGood ? `You save ${formatCurrency(gap)} vs the tracked comp. That's a ${pct}% margin if you hold or flip.` : `You're paying ${formatCurrency(Math.abs(gap))} above comp. Consider waiting for a better listing.`}</p>
  `;
}

function renderPriceAlerts() {
  if (!state.priceAlerts.length) {
    el.savedAlertsList.innerHTML = `<p class="tool-empty">No alerts set yet. Save your first one above.</p>`;
    return;
  }
  el.savedAlertsList.innerHTML = state.priceAlerts.map(a => `
    <div class="saved-alert-item">
      <div class="saved-alert-copy">
        <p class="saved-alert-name">${a.card}</p>
        <p class="saved-alert-threshold">Alert below ${formatCurrency(a.threshold)}</p>
      </div>
      <button class="ghost-button saved-alert-del" data-alert-id="${a.id}" type="button">×</button>
    </div>
  `).join("");
  el.savedAlertsList.querySelectorAll(".saved-alert-del").forEach(btn => {
    btn.addEventListener("click", () => {
      state.priceAlerts = state.priceAlerts.filter(a => a.id !== btn.dataset.alertId);
      savePriceAlerts();
      renderPriceAlerts();
      showToast("Alert removed");
    });
  });
}

function saveNewAlert() {
  const card = el.alertCardInput.value.trim();
  const threshold = parseFloat(el.alertPriceInput.value);
  if (!card || !threshold) { showToast("Enter a card name and price threshold"); return; }
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  state.priceAlerts = [{ id, card, threshold }, ...state.priceAlerts].slice(0, 10);
  savePriceAlerts();
  renderPriceAlerts();
  el.alertCardInput.value = "";
  el.alertPriceInput.value = "";
  showToast(`Alert set for ${card} below ${formatCurrency(threshold)}`);
  if (state.telegramSettings.mirrorSignals && state.telegramSettings.chat) {
    sendTelegramNote("Website alert saved", `${card} below ${formatCurrency(threshold)} will now mirror to Telegram too.`);
    mirrorWebsiteSignalsToTelegram();
  }
}

function renderTopMovers() {
  const top = [...listings].sort((a, b) => b.dealScore - a.dealScore).slice(0, 5);
  el.topMoversList.innerHTML = top.map((l, i) => {
    const scoreClass = l.dealScore >= 90 ? "score-gem" : l.dealScore >= 85 ? "score-hot" : "score-good";
    return `
      <div class="mover-item">
        <img class="mover-art" src="${getDisplayImage(l)}" alt="${l.character}" />
        <div class="mover-copy">
          <p class="mover-name">${l.character}</p>
          <p class="mover-meta">${l.marketplace} • ${formatCurrency(getTotal(l))}</p>
        </div>
        <span class="mover-score ${scoreClass}">${l.dealScore}</span>
      </div>
    `;
  }).join("");
  el.topMoversList.querySelectorAll(".mover-item").forEach((item, i) => {
    item.addEventListener("click", () => openModal(top[i]));
    item.style.cursor = "pointer";
  });
}

function findRuleMatches(rule) {
  const query = rule.card.toLowerCase();
  return listings.filter(listing => {
    const nameMatch = [listing.title, listing.character, listing.set].join(" ").toLowerCase().includes(query);
    const priceMatch = getTotal(listing) <= rule.maxPrice;
    const marketMatch = rule.marketplace === "any" || listing.marketplace === rule.marketplace;
    const executionMatch = !rule.autoBuy || listing.checkoutMode === "instant";
    return nameMatch && priceMatch && marketMatch && executionMatch;
  }).sort((a, b) => b.dealScore - a.dealScore);
}

function renderBuyRules() {
  const readyCount = listings.filter(l => l.checkoutMode === "instant").length;
  const autoCount = state.buyRules.filter(rule => rule.autoBuy).length;
  el.buyRuleSummary.innerHTML = `
    <div class="buy-rule-stat">
      <span>Native-checkout listings</span>
      <strong>${readyCount}</strong>
    </div>
    <div class="buy-rule-stat">
      <span>Saved rules</span>
      <strong>${state.buyRules.length}</strong>
    </div>
    <div class="buy-rule-stat">
      <span>Auto-buy armed</span>
      <strong>${autoCount}</strong>
    </div>
  `;

  const spotlightRule = state.buyRules[0];
  const spotlightMatches = spotlightRule ? findRuleMatches(spotlightRule).slice(0, 3) : listings.filter(l => l.checkoutMode === "instant").slice(0, 3);

  el.buyRuleMatches.innerHTML = spotlightMatches.length
    ? spotlightMatches.map(listing => `
      <button class="buy-match-card" type="button" data-buy-match-id="${listing.id}">
        <img class="buy-match-art" src="${getDisplayImage(listing)}" alt="${listing.character}" />
        <div class="buy-match-copy">
          <p class="buy-match-title">${listing.character}</p>
          <p class="buy-match-meta">${listing.marketplace} • ${formatCurrency(getTotal(listing))}</p>
        </div>
        <span class="execution-badge execution-${listing.checkoutMode}">${listing.checkoutLabel}</span>
      </button>
    `).join("")
    : `<p class="tool-empty">No live matches yet. Save a rule to see instant-checkout-ready candidates appear here.</p>`;

  el.buyRuleMatches.querySelectorAll("[data-buy-match-id]").forEach(node => {
    node.addEventListener("click", () => {
      const listing = getListingById(node.dataset.buyMatchId);
      if (listing) openModal(listing);
    });
  });

  if (!state.buyRules.length) {
    el.savedBuyRulesList.innerHTML = `<p class="tool-empty">No buy rules saved yet. Add one above to track matches and checkout readiness.</p>`;
    return;
  }

  el.savedBuyRulesList.innerHTML = state.buyRules.map(rule => {
    const matches = findRuleMatches(rule);
    const best = matches[0];
    return `
      <article class="buy-rule-item">
        <div class="buy-rule-copy">
          <div class="buy-rule-top">
            <p class="buy-rule-name">${rule.card}</p>
            <span class="execution-badge execution-${rule.autoBuy ? "armed" : "watch"}">${rule.autoBuy ? "Auto-buy armed" : "Watch only"}</span>
          </div>
          <p class="buy-rule-meta">${rule.marketplace === "any" ? "Any supported marketplace" : rule.marketplace} • Max ${formatCurrency(rule.maxPrice)} • ${matches.length} live match${matches.length === 1 ? "" : "es"}</p>
          <p class="buy-rule-note">${best ? `Best match: ${best.title} at ${formatCurrency(getTotal(best))} on ${best.marketplace}.` : "No live matches under this rule yet."}</p>
        </div>
        <div class="saved-search-actions">
          <button class="ghost-button buy-rule-run" data-buy-rule-id="${rule.id}" type="button">Inspect</button>
          <button class="ghost-button buy-rule-delete" data-buy-rule-id="${rule.id}" type="button">Delete</button>
        </div>
      </article>
    `;
  }).join("");

  el.savedBuyRulesList.querySelectorAll(".buy-rule-run").forEach(btn => {
    btn.addEventListener("click", () => {
      const rule = state.buyRules.find(entry => entry.id === btn.dataset.buyRuleId);
      const match = rule ? findRuleMatches(rule)[0] : null;
      if (match) openModal(match);
      else showToast("No live match for that rule yet");
    });
  });
  el.savedBuyRulesList.querySelectorAll(".buy-rule-delete").forEach(btn => {
    btn.addEventListener("click", () => {
      state.buyRules = state.buyRules.filter(rule => rule.id !== btn.dataset.buyRuleId);
      saveBuyRules();
      renderBuyRules();
      renderListings();
      showToast("Buy rule removed");
    });
  });
}

function saveNewBuyRule() {
  const card = el.buyRuleCardInput.value.trim();
  const maxPrice = parseFloat(el.buyRulePriceInput.value);
  const marketplace = el.buyRuleMarketplaceSelect.value;
  const autoBuy = el.buyRuleAutoToggle.checked;
  if (!card || !maxPrice) { showToast("Enter a card and max landed price"); return; }
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  state.buyRules = [{ id, card, maxPrice, marketplace, autoBuy }, ...state.buyRules].slice(0, 10);
  saveBuyRules();
  renderBuyRules();
  renderListings();
  el.buyRuleCardInput.value = "";
  el.buyRulePriceInput.value = "";
  el.buyRuleMarketplaceSelect.value = "any";
  el.buyRuleAutoToggle.checked = false;
  showToast(`${autoBuy ? "Auto-buy" : "Watch"} rule saved for ${card}`);
  if (state.telegramSettings.mirrorSignals && state.telegramSettings.chat) {
    sendTelegramNote("Buy rule saved", `${card} under ${formatCurrency(maxPrice)} is now armed for Telegram mirrors.`);
    mirrorWebsiteSignalsToTelegram();
  }
}

function getTelegramCommandSamples() {
  const firstRule = state.buyRules[0];
  const sampleCard = firstRule?.card || "Umbreon VMAX PSA 10";
  const samplePrice = Math.round(firstRule?.maxPrice || 900);
  return [
    `/snipe ${sampleCard} under ${samplePrice}`,
    `/alerts ${state.telegramSettings.alertMode}`,
    `/deck`,
    `/buyrules`,
    state.telegramSettings.miniApp ? `/app` : `/link`
  ];
}

async function fetchTelegramPreview() {
  try {
    if (window.location.protocol === "file:") throw new Error("local-preview");
    const res = await fetch("/api/telegram-preview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        listing: listings[0],
        rule: state.buyRules[0] || null,
        telegramSettings: state.telegramSettings
      })
    });
    if (!res.ok) throw new Error("preview-failed");
    return await res.json();
  } catch {
    const listing = state.buyRules[0] ? findRuleMatches(state.buyRules[0])[0] || listings[0] : listings[0];
    return {
      headline: `Sniper hit: ${listing.title}`,
      body: `${listing.marketplace} • ${formatCurrency(getTotal(listing))} • ${listing.dealScore}/100 deal score`,
      cta: listing.checkoutMode === "instant" ? "Instant checkout ready" : `Open ${listing.marketplace}`,
      commands: getTelegramCommandSamples()
    };
  }
}

async function fetchTelegramStatus() {
  try {
    if (window.location.protocol === "file:") throw new Error("local-preview");
    const res = await fetch("/api/telegram-status", { cache: "no-store" });
    if (!res.ok) throw new Error("status-failed");
    return await res.json();
  } catch {
    return { ok: false, chats: [] };
  }
}

async function renderTelegramStudio() {
  if (!el.telegramBotUsernameInput) return;
  if (!state.telegramSettings.botUsername) state.telegramSettings.botUsername = DEFAULT_TELEGRAM_BOT_USERNAME;
  if (typeof state.telegramSettings.mirrorSignals !== "boolean") state.telegramSettings.mirrorSignals = true;
  el.telegramBotUsernameInput.value = state.telegramSettings.botUsername;
  el.telegramChatInput.value = state.telegramSettings.chat;
  el.telegramAlertModeSelect.value = state.telegramSettings.alertMode;
  el.telegramMiniAppToggle.checked = state.telegramSettings.miniApp;
  el.telegramMirrorToggle.checked = state.telegramSettings.mirrorSignals;

  const botHandle = `@${getTelegramBotUsername()}`;
  const chatHandle = state.telegramSettings.chat || "Private bot chat";
  el.telegramStatus.innerHTML = `
    <div class="telegram-stat">
      <span>Bot</span>
      <strong>${botHandle}</strong>
    </div>
    <div class="telegram-stat">
      <span>Target chat</span>
      <strong>${chatHandle}</strong>
    </div>
    <div class="telegram-stat">
      <span>Mode</span>
      <strong>${state.telegramSettings.alertMode}</strong>
    </div>
  `;

  const status = await fetchTelegramStatus();
  const chats = Array.isArray(status.chats) ? status.chats : [];
  const isConnected = Boolean(state.telegramSettings.chat) || chats.length > 0;
  el.telegramConnectionBadge.textContent = isConnected
    ? `Telegram linked${state.telegramSettings.chat ? "" : " (pick chat)"}`
    : "Telegram not linked";
  el.telegramConnectionBadge.className = `status-pill ${isConnected ? "connected-pill" : "muted-pill"}`;
  if (!chats.length) {
    el.telegramConnectedChats.innerHTML = `<p class="tool-empty">No Telegram chat has hit the bot yet. Open your bot, press Start, and send any message. Then tap Refresh chats here.</p>`;
  } else {
    el.telegramConnectedChats.innerHTML = chats.map(chat => `
      <button class="telegram-chat-item" type="button" data-telegram-chat-id="${chat.id}">
        <div class="telegram-chat-copy">
          <p class="telegram-chat-name">${chat.title || chat.username || `Chat ${chat.id}`}</p>
          <p class="telegram-chat-meta">${chat.type} • ${chat.username ? `@${chat.username}` : `ID ${chat.id}`} • last seen ${chat.lastSeenLabel || "recently"}</p>
        </div>
        <span class="execution-badge execution-instant">Connected</span>
      </button>
    `).join("");
    el.telegramConnectedChats.querySelectorAll("[data-telegram-chat-id]").forEach(button => {
      button.addEventListener("click", () => {
        const chatId = button.dataset.telegramChatId;
        el.telegramChatInput.value = chatId;
        state.telegramSettings.chat = chatId;
        saveTelegramSettings();
        showToast("Telegram chat selected");
      });
    });
  }

  const telegramUrl = getTelegramBotUrl();
  const miniAppLabel = state.telegramSettings.miniApp ? "Mini App launch ready" : "Mini App disabled";
  el.telegramQuickActions.innerHTML = `
    <a class="ghost-button" href="${telegramUrl}" target="_blank" rel="noreferrer">Open bot</a>
    <a class="ghost-button" href="${getTelegramAppUrl("listings")}" target="_blank" rel="noreferrer">Open live app</a>
    <a class="ghost-button" href="https://t.me/share/url?url=https%3A%2F%2Fpokesnipr.com%2F&text=PokeSnipr%20deal%20radar" target="_blank" rel="noreferrer">Share site</a>
    <span class="execution-badge execution-${state.telegramSettings.miniApp ? "instant" : "watch"}">${miniAppLabel}</span>
  `;

  const commands = getTelegramCommandSamples();
  el.telegramCommands.innerHTML = commands.map(command => `<button class="telegram-command" type="button">${command}</button>`).join("");
  el.telegramCommands.querySelectorAll(".telegram-command").forEach(button => {
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(button.textContent.trim());
        showToast("Telegram command copied");
      } catch {
        showToast("Copy failed on this browser");
      }
    });
  });

  const preview = await fetchTelegramPreview();
  el.telegramPreview.innerHTML = `
    <div class="telegram-bubble">
      <p class="telegram-bubble-title">${preview.headline}</p>
      <p class="telegram-bubble-body">${preview.body}</p>
      <div class="telegram-bubble-actions">
        <span class="execution-badge execution-instant">${preview.cta}</span>
        <span class="execution-badge execution-watch">${state.buyRules.length} buy rule${state.buyRules.length === 1 ? "" : "s"}</span>
      </div>
    </div>
  `;
}

function saveTelegramSetup() {
  if (!el.telegramBotUsernameInput) return;
  state.telegramSettings = {
    botUsername: el.telegramBotUsernameInput.value.trim() || DEFAULT_TELEGRAM_BOT_USERNAME,
    chat: el.telegramChatInput.value.trim(),
    alertMode: el.telegramAlertModeSelect.value,
    miniApp: el.telegramMiniAppToggle.checked,
    mirrorSignals: el.telegramMirrorToggle.checked
  };
  saveTelegramSettings();
  renderTelegramStudio();
  showToast("Telegram setup saved");
  mirrorWebsiteSignalsToTelegram();
}

async function sendTelegramTestAlert() {
  const chat = getSelectedTelegramChat();
  if (!chat) {
    showToast("Connect Telegram first — generate a code above");
    return;
  }

  showToast("Sending test alert…");
  const rule = state.buyRules[0] || null;
  const listing = rule ? findRuleMatches(rule)[0] || listings[0] : listings[0];

  try {
    const res = await fetch("/api/telegram-send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chatId: chat,
        listing,
        rule,
        telegramSettings: { ...state.telegramSettings, chat }
      })
    });
    const payload = await res.json();
    if (!res.ok || !payload.ok) {
      const reason = payload?.telegram?.payload?.description || payload.error || "unknown error";
      showToast(`Send failed: ${reason}`);
      console.error("Telegram send failed", payload);
      return;
    }
    showToast("✓ Test alert sent to Telegram!");
  } catch (err) {
    showToast("Network error — check console");
    console.error("sendTelegramTestAlert error", err);
  }
}

function populateMarketplaceSelect() {
  const options = getMarketplaces().map(m => `<option value="${m}">${m}</option>`).join("");
  el.marketplaceSelect.insertAdjacentHTML("beforeend", options);
}

function updateMetrics() {
  const avgScore = Math.round(listings.reduce((sum, l) => sum + l.dealScore, 0) / listings.length);
  el.metricListings.textContent = String(listings.length);
  el.metricMarkets.textContent = String(getMarketplaces().length);
  el.metricScore.textContent = `${avgScore}/100`;
  el.metricWatchlist.textContent = String(state.watchlist.length);
  const best = [...listings].sort((a, b) => b.dealScore - a.dealScore)[0];
  el.scanSummary.textContent = `${best.marketplace} leads right now with ${best.title} at ${formatCurrency(getTotal(best))}, about ${formatCurrency(best.compPrice - getTotal(best))} under its tracked comp.`;
}

function matchesChip(listing) {
  if (state.selectedChip === "all") return true;
  if (state.selectedChip === "gem") return listing.dealScore >= 90;
  return listing.tags.includes(state.selectedChip);
}

function matchesFilters(listing) {
  const searchTerm = el.searchInput.value.trim().toLowerCase();
  const marketplace = el.marketplaceSelect.value;
  const type = el.typeSelect.value;
  const grade = el.gradeSelect.value;
  const maxPrice = Number(el.maxPriceInput.value);
  const searchable = [listing.title, listing.set, listing.character, listing.grade, listing.marketplace].join(" ").toLowerCase();
  return (
    (!searchTerm || searchable.includes(searchTerm)) &&
    (marketplace === "all" || listing.marketplace === marketplace) &&
    (type === "all" || listing.type === type) &&
    (grade === "all" || listing.grade === grade) &&
    getTotal(listing) <= maxPrice &&
    matchesChip(listing)
  );
}

function sortListings(filtered) {
  const sort = el.sortSelect.value;
  const sorted = [...filtered];
  switch (sort) {
    case "latest": return sorted.sort((a, b) => a.listedMinutesAgo - b.listedMinutesAgo);
    case "ending": return sorted.sort((a, b) => (a.endsInHours ?? Infinity) - (b.endsInHours ?? Infinity));
    case "price-asc": return sorted.sort((a, b) => getTotal(a) - getTotal(b));
    case "price-desc": return sorted.sort((a, b) => getTotal(b) - getTotal(a));
    default: return sorted.sort((a, b) => b.dealScore - a.dealScore);
  }
}

function buildTag(text, cls) {
  const span = document.createElement("span");
  span.textContent = text;
  if (cls) span.className = cls;
  return span;
}

function getListingById(id) { return listings.find(l => l.id === id); }

function showToast(message) {
  el.appToast.textContent = message;
  el.appToast.classList.add("is-visible");
  if (state.toastTimer) clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => el.appToast.classList.remove("is-visible"), 2000);
}

function buildListingHook(listing) {
  if (listing.type === "auction" && listing.endsInHours) return `Auction pressure: ${listing.endsInHours.toFixed(1)} hrs left`;
  return `${formatCurrency(listing.compPrice - getTotal(listing))} under tracked comp`;
}

function getSignalConfidence(listing) {
  if (listing.dealScore >= 90) return "Elite confidence";
  if (listing.dealScore >= 84) return "High confidence";
  if (listing.dealScore >= 76) return "Solid confidence";
  return "Speculative confidence";
}

function buildSignalReasons(listing) {
  const total = getTotal(listing);
  const gap = listing.compPrice - total;
  const reasons = [];

  if (gap > 0) reasons.push(`${formatCurrency(gap)} under tracked comp`);
  if (listing.listedMinutesAgo <= 10) reasons.push("Fresh listing just landed");
  else if (listing.listedMinutesAgo <= 30) reasons.push("Still early in the listing window");

  if (listing.type === "auction" && listing.endsInHours) {
    reasons.push(listing.endsInHours <= 2 ? "Auction ending soon" : "Auction still has room to close under market");
  } else if (listing.checkoutMode === "instant") {
    reasons.push("Instant-checkout path is available");
  } else {
    reasons.push("Fast outbound source path is ready");
  }

  if (listing.grade !== "Raw") reasons.push(`${listing.grade} copy narrows buyer hesitation`);
  if (listing.tags.includes("grail")) reasons.push("High-demand grail tier card");
  if (listing.tags.includes("under-market")) reasons.push("Pricing gap stands out versus comp");
  if (hasResolvedCardArt(listing)) reasons.push("Exact card match resolved");

  return reasons.slice(0, 4);
}

function buildNarrative(listing) {
  const total = getTotal(listing);
  const gap = listing.compPrice - total;
  if (listing.type === "auction") {
    return `${listing.character} is in an active auction at ${formatCurrency(total)} landed. If the close stays near this range it finishes about ${formatCurrency(gap)} below comp — the final minutes will be critical.`;
  }
  return `${listing.character} is listed fixed-price at ${formatCurrency(total)} landed — about ${formatCurrency(gap)} below the tracked comp. Collectors who know this card's demand typically move fast on gaps like this.`;
}

function buildActiveScanLabel() {
  const parts = [];
  if (el.searchInput.value.trim()) parts.push(`Searching "${el.searchInput.value.trim()}"`);
  else parts.push("All targets");
  parts.push(el.marketplaceSelect.value === "all" ? "across every marketplace" : `on ${el.marketplaceSelect.value}`);
  if (el.typeSelect.value !== "all") parts.push(el.typeSelect.value === "buy_now" ? "buy-it-now only" : "auction only");
  if (state.selectedChip !== "all") parts.push(`focused on ${state.selectedChip}`);
  return parts.join(" • ");
}

function updateActiveScanLabel() { el.activeScanLabel.textContent = buildActiveScanLabel(); }

function getCurrentFilters() {
  return {
    search: el.searchInput.value.trim(),
    marketplace: el.marketplaceSelect.value,
    type: el.typeSelect.value,
    grade: el.gradeSelect.value,
    maxPrice: Number(el.maxPriceInput.value),
    sort: el.sortSelect.value,
    chip: state.selectedChip
  };
}

function getTelegramMirrorState() {
  try {
    return JSON.parse(localStorage.getItem("pokesnipr-telegram-sent")) ?? {};
  } catch {
    return {};
  }
}

function setTelegramMirrorState(value) {
  localStorage.setItem("pokesnipr-telegram-sent", JSON.stringify(value));
}

async function sendTelegramPayload(payload) {
  const chat = getSelectedTelegramChat();
  if (window.location.protocol === "file:" || !chat) return false;

  try {
    const res = await fetch("/api/telegram-send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chatId: chat,
        telegramSettings: {
          ...state.telegramSettings,
          botUsername: getTelegramBotUsername(),
          chat
        },
        ...payload
      })
    });
    const result = await res.json();
    return Boolean(res.ok && result.ok);
  } catch {
    return false;
  }
}

async function sendListingToTelegram(listing) {
  const matchingRule = state.buyRules.find(rule => findRuleMatches(rule).some(match => match.id === listing.id)) || null;
  const ok = await sendTelegramPayload({ listing, rule: matchingRule });
  if (ok) {
    showToast(`${listing.character} sent to Telegram`);
    return;
  }
  if (window.location.protocol === "file:") {
    showToast("Direct Telegram send works on the live site after you connect a chat once");
    return;
  }
  showToast("Connect a Telegram chat once in the Telegram panel, then sends will happen automatically");
}

async function sendTelegramNote(headline, body) {
  return sendTelegramPayload({ messageText: `<b>${headline}</b>\n${body}` });
}

async function mirrorWebsiteSignalsToTelegram() {
  if (!state.telegramSettings.mirrorSignals || !state.telegramSettings.chat || window.location.protocol === "file:") return;

  const sent = getTelegramMirrorState();
  const pending = [];

  state.priceAlerts.forEach(alert => {
    const match = listings
      .filter(listing => [listing.title, listing.character, listing.set].join(" ").toLowerCase().includes(alert.card.toLowerCase()))
      .find(listing => getTotal(listing) <= alert.threshold);
    if (!match) return;
    const key = `price:${alert.id}:${match.id}`;
    if (sent[key]) return;
    pending.push({ key, listing: match, rule: { card: alert.card, maxPrice: alert.threshold } });
  });

  state.buyRules.forEach(rule => {
    const match = findRuleMatches(rule)[0];
    if (!match) return;
    const key = `rule:${rule.id}:${match.id}`;
    if (sent[key]) return;
    pending.push({ key, listing: match, rule });
  });

  for (const item of pending.slice(0, 3)) {
    const ok = await sendTelegramPayload({ listing: item.listing, rule: item.rule });
    if (ok) {
      sent[item.key] = Date.now();
      setTelegramMirrorState(sent);
    }
  }
}

async function checkDropWatch(watch) {
  if (window.location.protocol === "file:") {
    return {
      ok: false,
      status: "local-only",
      message: "Live drop checks run on the deployed site",
      checkedAt: Date.now()
    };
  }

  try {
    const res = await fetch("/api/drop-check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(watch)
    });
    const payload = await res.json();
    return payload;
  } catch {
    return {
      ok: false,
      status: "error",
      message: "Drop scan failed",
      checkedAt: Date.now()
    };
  }
}

async function runDropRadar() {
  const sent = getTelegramMirrorState();
  let changed = false;

  for (const watch of state.dropWatches) {
    const result = await checkDropWatch(watch);
    state.dropWatches = state.dropWatches.map(entry => entry.id === watch.id ? {
      ...entry,
      status: result.status || "watching",
      lastCheckedAt: result.checkedAt || Date.now(),
      lastHitAt: result.status === "hot" ? (entry.lastHitAt || Date.now()) : entry.lastHitAt,
      note: result.message || entry.note || ""
    } : entry);

    if (result.status === "hot") {
      const key = `drop:${watch.id}:${result.message || "hot"}`;
      if (!sent[key] && state.telegramSettings.mirrorSignals && state.telegramSettings.chat) {
        const ok = await sendTelegramNote(
          "Retail drop hit",
          `${watch.retailer} • ${watch.label}\n${result.message || "Pokemon drop signal detected"}\n${watch.url}`
        );
        if (ok) {
          sent[key] = Date.now();
          setTelegramMirrorState(sent);
        }
      }
      changed = true;
    } else if (result.status === "watching" || result.status === "local-only" || result.status === "error") {
      changed = true;
    }
  }

  saveDropWatches();
  if (changed) renderDropRadar();
}

function renderDropRadar() {
  const hotCount = state.dropWatches.filter(watch => watch.status === "hot").length;
  const checkedCount = state.dropWatches.filter(watch => watch.lastCheckedAt).length;
  el.dropRadarSummary.innerHTML = `
    <div class="buy-rule-stat">
      <span>Retail watches</span>
      <strong>${state.dropWatches.length}</strong>
    </div>
    <div class="buy-rule-stat">
      <span>Hot right now</span>
      <strong>${hotCount}</strong>
    </div>
    <div class="buy-rule-stat">
      <span>Checked</span>
      <strong>${checkedCount}</strong>
    </div>
  `;

  el.dropRadarList.innerHTML = state.dropWatches.map(watch => `
    <article class="buy-rule-item">
      <div class="buy-rule-copy">
        <div class="buy-rule-top">
          <p class="buy-rule-name">${watch.label}</p>
          <span class="execution-badge execution-${watch.status === "hot" ? "armed" : watch.status === "error" ? "redirect" : "watch"}">${watch.status}</span>
        </div>
        <p class="buy-rule-meta">${watch.retailer} • last checked ${formatRelativeTimestamp(watch.lastCheckedAt)}</p>
        <p class="buy-rule-note">${watch.note || `Watching ${watch.keywords.join(", ")}`}</p>
      </div>
      <div class="saved-search-actions">
        <button class="ghost-button drop-watch-run" data-drop-id="${watch.id}" type="button">Check</button>
        <button class="ghost-button drop-watch-delete" data-drop-id="${watch.id}" type="button">Delete</button>
      </div>
    </article>
  `).join("");

  el.dropRadarList.querySelectorAll(".drop-watch-run").forEach(btn => {
    btn.addEventListener("click", async () => {
      const watch = state.dropWatches.find(entry => entry.id === btn.dataset.dropId);
      if (!watch) return;
      btn.disabled = true;
      await runDropRadar();
      btn.disabled = false;
      showToast(`${watch.retailer} drop scan refreshed`);
    });
  });

  el.dropRadarList.querySelectorAll(".drop-watch-delete").forEach(btn => {
    btn.addEventListener("click", () => {
      state.dropWatches = state.dropWatches.filter(entry => entry.id !== btn.dataset.dropId);
      saveDropWatches();
      renderDropRadar();
      showToast("Drop watch removed");
    });
  });
}

function saveDropWatch() {
  const retailer = el.dropRetailerSelect.value;
  const label = el.dropLabelInput.value.trim();
  const url = el.dropUrlInput.value.trim();
  const keywords = el.dropKeywordsInput.value.split(",").map(keyword => keyword.trim()).filter(Boolean);
  if (!label || !url || !keywords.length) {
    showToast("Add a retailer, label, URL, and at least one keyword");
    return;
  }

  state.dropWatches = [{
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    retailer,
    label,
    url,
    keywords,
    status: "watching",
    lastCheckedAt: null,
    lastHitAt: null,
    note: "Fresh watch added"
  }, ...state.dropWatches].slice(0, 12);

  saveDropWatches();
  renderDropRadar();
  el.dropLabelInput.value = "";
  el.dropUrlInput.value = "";
  el.dropKeywordsInput.value = "";
  showToast(`${retailer} drop watch added`);
  runDropRadar();
}

function applySavedSearch(s) {
  state.selectedChip = s.filters.chip;
  el.searchInput.value = s.filters.search;
  el.marketplaceSelect.value = s.filters.marketplace;
  el.typeSelect.value = s.filters.type;
  el.gradeSelect.value = s.filters.grade;
  el.maxPriceInput.value = String(s.filters.maxPrice);
  el.sortSelect.value = s.filters.sort;
  el.maxPriceLabel.textContent = formatCurrency(Number(el.maxPriceInput.value));
  syncChipButtons();
  renderListings();
  showToast(`Loaded ${s.name}`);
}

function createSavedSearchName(f) {
  if (f.search) return f.search;
  if (f.chip !== "all") return `${f.chip} hunt`;
  if (f.marketplace !== "all") return `${f.marketplace} scan`;
  return `Scan ${state.savedSearches.length + 1}`;
}

function resetFilters() {
  state.selectedChip = "all";
  el.searchInput.value = "";
  el.marketplaceSelect.value = "all";
  el.typeSelect.value = "all";
  el.gradeSelect.value = "all";
  el.maxPriceInput.value = "2000";
  el.sortSelect.value = "deal";
  el.maxPriceLabel.textContent = formatCurrency(2000);
  syncChipButtons();
  updateActiveScanLabel();
  renderListings();
  showToast("Filters reset");
}

function saveCurrentSearch() {
  const filters = getCurrentFilters();
  const name = createSavedSearchName(filters);
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  state.savedSearches = [{ id, name, filters }, ...state.savedSearches].slice(0, 8);
  saveSavedSearches();
  renderSavedSearches();
  showToast(`Saved: ${name}`);
}

function openModal(listing) {
  const total = getTotal(listing);
  const gap = listing.compPrice - total;
  state.activeListingId = listing.id;
  el.detailTitle.textContent = listing.title;
  el.detailSubtitle.textContent = `${listing.set} • ${listing.condition} • Seller: ${listing.seller}`;
  el.detailMarketplace.textContent = listing.marketplace;
  el.detailRarity.textContent = listing.rarity;
  el.detailEnergy.textContent = `${listing.energy} energy`;
  el.detailEnergyIcon.src = energyIcons[listing.energy];
  el.detailEnergyIcon.alt = `${listing.energy} energy icon`;
  el.detailCharacterArt.src = getDisplayImage(listing);
  el.detailCharacterArt.alt = `${listing.character} artwork`;
  el.detailArtWrap.classList.toggle("has-card-art", hasResolvedCardArt(listing));
  el.detailFrame.setAttribute("aria-hidden", hasResolvedCardArt(listing) ? "true" : "false");
  el.detailTotal.textContent = formatCurrency(total);
  el.detailComp.textContent = formatCurrency(listing.compPrice);
  el.detailGap.textContent = `${gap >= 0 ? "-" : "+"}${formatCurrency(Math.abs(gap))}`;
  el.detailUrgency.textContent = listing.type === "auction" ? `${listing.endsInHours.toFixed(1)} hrs left` : `${listing.listedMinutesAgo} min old`;
  el.detailNarrative.textContent = buildNarrative(listing);
  const primaryAction = getPrimaryAction(listing);
  const secondaryAction = getSecondaryAction(listing);
  el.detailBuyLink.textContent = primaryAction.label;
  el.detailSourceLink.textContent = secondaryAction.label;
  bindOutboundLink(el.detailBuyLink, primaryAction.url);
  bindOutboundLink(el.detailSourceLink, secondaryAction.url);
  el.detailTelegramButton.onclick = () => sendListingToTelegram(listing);
  el.detailSignalConfidence.textContent = getSignalConfidence(listing);
  el.detailReasons.innerHTML = "";
  buildSignalReasons(listing).forEach(reason => {
    const item = document.createElement("li");
    item.textContent = reason;
    el.detailReasons.appendChild(item);
  });
  el.detailStats.innerHTML = "";
  [`Card: ${listing.cardName || listing.character}`, `Grade: ${listing.grade}`, `Listing type: ${listing.type === "auction" ? "Auction" : "Buy it now"}`, `Shipping: ${formatCurrency(listing.shipping)}`].forEach(text => {
    const item = document.createElement("li");
    item.textContent = text;
    el.detailStats.appendChild(item);
  });
  el.detailModal.classList.add("is-open");
  el.detailModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
  el.detailModal.querySelector(".detail-shell")?.scrollTo({ top: 0, behavior: "auto" });
}

function closeModal() {
  state.activeListingId = null;
  el.detailModal.classList.remove("is-open");
  el.detailModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
}

function openMarketplaceUrl(url) {
  if (!url) return;
  const opened = window.open(url, "_blank", "noopener,noreferrer");
  if (!opened) window.location.assign(url);
}

function bindOutboundLink(link, url) {
  link.href = url;
  link.onclick = event => {
    event.preventDefault();
    openMarketplaceUrl(url);
  };
}

function renderFeaturedRail() {
  const featured = [...listings].filter(l => l.tags.includes("grail")).sort((a, b) => b.dealScore - a.dealScore).slice(0, 5);
  el.featuredRail.innerHTML = "";
  featured.forEach(l => {
    const node = el.featuredTemplate.content.firstElementChild.cloneNode(true);
    node.querySelector(".featured-art").src = getDisplayImage(l);
    node.querySelector(".featured-art").alt = `${l.character} artwork`;
    node.querySelector(".featured-name").textContent = l.title;
    node.querySelector(".featured-meta").textContent = `${l.marketplace} • ${l.grade} • ${l.rarity}`;
    node.querySelector(".featured-price").textContent = formatCurrency(getTotal(l));
    node.querySelector(".featured-open").addEventListener("click", () => openModal(l));
    el.featuredRail.appendChild(node);
  });
}

function renderSavedSearches() {
  el.savedSearchList.innerHTML = "";
  if (!state.savedSearches.length) {
    el.savedSearchList.innerHTML = `<article class="saved-search-card"><div class="saved-search-copy"><p class="saved-search-name">No saved searches yet</p><p class="saved-search-meta">Save the current scan to keep your best marketplace presets one tap away.</p></div></article>`;
    return;
  }
  state.savedSearches.forEach(s => {
    const node = el.savedSearchTemplate.content.firstElementChild.cloneNode(true);
    node.querySelector(".saved-search-name").textContent = s.name;
    node.querySelector(".saved-search-meta").textContent = `${s.filters.marketplace === "all" ? "All marketplaces" : s.filters.marketplace} • ${s.filters.type === "all" ? "All types" : s.filters.type} • ${formatCurrency(s.filters.maxPrice)} max`;
    node.querySelector(".saved-search-run").addEventListener("click", () => applySavedSearch(s));
    node.querySelector(".saved-search-delete").addEventListener("click", () => {
      state.savedSearches = state.savedSearches.filter(e => e.id !== s.id);
      saveSavedSearches();
      renderSavedSearches();
      showToast(`Removed ${s.name}`);
    });
    el.savedSearchList.appendChild(node);
  });
}

function renderAlerts() {
  const candidates = sortListings(listings.filter(l => l.dealScore >= 85 || state.watchlist.includes(l.id))).slice(0, 4);
  el.alertList.innerHTML = "";
  if (!candidates.length) {
    el.alertList.innerHTML = `<article class="alert-card"><div class="alert-copy"><p class="alert-title">No active alerts yet</p><p class="alert-meta">Save cards or tighten your scans to surface high-priority opportunities here.</p></div></article>`;
    return;
  }
  candidates.forEach(l => {
    const node = el.alertTemplate.content.firstElementChild.cloneNode(true);
    node.querySelector(".alert-title").textContent = l.title;
    node.querySelector(".alert-meta").textContent = `${l.marketplace} • ${formatCurrency(getTotal(l))} • ${l.dealScore}/100 deal score`;
    node.querySelector(".alert-open").addEventListener("click", () => openModal(l));
    el.alertList.appendChild(node);
  });
}

function renderSavedDeck() {
  el.savedDeckList.innerHTML = "";
  el.savedDeckCount.textContent = String(state.watchlist.length);
  const saved = state.watchlist.map(getListingById).filter(Boolean);
  el.savedDeckValue.textContent = formatCurrency(saved.reduce((s, l) => s + getTotal(l), 0));
  el.savedDeckBest.textContent = saved.length ? `${Math.max(...saved.map(l => l.dealScore))}/100` : "0/100";
  if (!state.watchlist.length) {
    el.savedDeckList.innerHTML = `<article class="saved-card is-empty"><div class="saved-copy"><p class="saved-name">No saved cards yet</p><p class="saved-meta">Tap Save on any listing to build your deck.</p></div></article>`;
    return;
  }
  saved.forEach(l => {
    const node = el.savedTemplate.content.firstElementChild.cloneNode(true);
    node.querySelector(".saved-art").src = getDisplayImage(l);
    node.querySelector(".saved-art").alt = `${l.character} artwork`;
    node.querySelector(".saved-name").textContent = l.character;
    node.querySelector(".saved-meta").textContent = `${l.marketplace} • ${formatCurrency(getTotal(l))} • ${l.grade}`;
    node.querySelector(".saved-inspect").addEventListener("click", () => openModal(l));
    node.querySelector(".saved-remove").addEventListener("click", () => toggleWatchlist(l.id));
    el.savedDeckList.appendChild(node);
  });
}

function renderListings() {
  const filtered = sortListings(listings.filter(matchesFilters));
  el.resultsCount.textContent = String(filtered.length);
  updateActiveScanLabel();
  el.listingGrid.innerHTML = "";

  if (!filtered.length) {
    el.listingGrid.innerHTML = `<article class="listing-card"><div class="listing-body"><p class="eyebrow">No matches</p><h3>Try widening the filters.</h3></div></article>`;
    return;
  }

  filtered.forEach(listing => {
    const node = el.template.content.firstElementChild.cloneNode(true);
    const total = getTotal(listing);
    const isSaved = state.watchlist.includes(listing.id);
    const isGem = listing.dealScore >= 90;

    node.classList.add(`theme-${listing.theme}`);
    if (isGem) node.classList.add("is-gem");
    if (hasResolvedCardArt(listing)) node.classList.add("has-card-art");

    node.querySelector(".listing-marketplace").textContent = listing.marketplace;
    node.querySelector(".listing-rarity").textContent = listing.rarity;
    node.querySelector(".listing-character").textContent = listing.character;
    node.querySelector(".listing-setline").textContent = listing.set;
    node.querySelector(".listing-title").textContent = listing.title;
    node.querySelector(".listing-hook").textContent = buildListingHook(listing);
    node.querySelector(".listing-subtitle").textContent = `${listing.set} • ${listing.condition} • Seller: ${listing.seller}`;
    node.querySelector(".listing-total").textContent = formatCurrency(total);

    const scoreEl = node.querySelector(".listing-score");
    const scoreClass = isGem ? "score-gem" : listing.dealScore >= 85 ? "score-hot" : "score-good";
    scoreEl.textContent = `${listing.dealScore}/100`;
    scoreEl.className = "listing-score " + scoreClass;

    const scorePriceDiv = node.querySelector(".listing-price-row").children[1];
    const barWrap = document.createElement("div");
    barWrap.className = "score-bar-wrap " + scoreClass;
    const barFill = document.createElement("div");
    barFill.className = "score-bar-fill";
    barFill.style.width = `${listing.dealScore}%`;
    barWrap.appendChild(barFill);
    scorePriceDiv.appendChild(barWrap);

    const energyIcon = node.querySelector(".listing-energy");
    energyIcon.src = energyIcons[listing.energy];
    energyIcon.alt = `${listing.energy} energy icon`;

    const characterArt = node.querySelector(".listing-character-art");
    characterArt.src = getDisplayImage(listing);
    characterArt.alt = `${listing.character} artwork`;

    if (listing.listedMinutesAgo <= 10) {
      const hotBadge = document.createElement("span");
      hotBadge.className = "hot-badge";
      hotBadge.textContent = "NEW";
      node.querySelector(".listing-art-copy").appendChild(hotBadge);
    }

    const tags = node.querySelector(".listing-tags");
    const energyBadge = buildTag(listing.energy, `type-badge type-${listing.energy}`);
    tags.appendChild(energyBadge);
    tags.appendChild(buildTag(listing.checkoutLabel, `execution-badge execution-${listing.checkoutMode}`));
    [listing.grade, listing.type === "auction" ? "Auction" : "Buy now"].forEach(t => tags.appendChild(buildTag(t)));

    node.querySelector(".signal-confidence").textContent = getSignalConfidence(listing);
    const reasonsWrap = node.querySelector(".signal-reasons");
    buildSignalReasons(listing).slice(0, 3).forEach(reason => {
      const chip = document.createElement("span");
      chip.className = "signal-chip";
      chip.textContent = reason;
      reasonsWrap.appendChild(chip);
    });

    const statGrid = node.querySelector(".listing-stat-grid");
    const stats = [
      { label: "Price", value: formatCurrency(listing.price) },
      { label: "Shipping", value: formatCurrency(listing.shipping) },
      { label: "Freshness", value: `${listing.listedMinutesAgo} min ago` },
      { label: listing.type === "auction" ? "Ends in" : "Listing", value: listing.endsInHours ? "loading…" : "Fixed price" }
    ];

    stats.forEach((stat, i) => {
      const cell = document.createElement("div");
      cell.className = "stat-cell";
      if (i === 3 && listing.type === "auction" && listing.endsInHours) {
        cell.innerHTML = `<span class="meta-label">${stat.label}</span><strong><span class="countdown-pill" data-countdown="${listing.id}">…</span></strong>`;
      } else {
        cell.innerHTML = `<span class="meta-label">${stat.label}</span><strong>${stat.value}</strong>`;
      }
      statGrid.appendChild(cell);
    });

    const watchButton = node.querySelector(".watch-button");
    watchButton.textContent = isSaved ? "Saved" : "Save";
    watchButton.classList.toggle("is-saved", isSaved);
    watchButton.addEventListener("click", () => toggleWatchlist(listing.id));

    node.querySelector(".inspect-button").addEventListener("click", () => openModal(listing));
    node.querySelector(".listing-art").addEventListener("click", () => openModal(listing));

    const primaryAction = getPrimaryAction(listing);
    const secondaryAction = getSecondaryAction(listing);

    const link = node.querySelector(".listing-link");
    link.textContent = primaryAction.label;
    bindOutboundLink(link, primaryAction.url);

    const source = node.querySelector(".listing-source");
    source.textContent = secondaryAction.label;
    bindOutboundLink(source, secondaryAction.url);

    node.querySelector(".listing-telegram").addEventListener("click", () => {
      sendListingToTelegram(listing);
    });

    el.listingGrid.appendChild(node);
  });

  updateCountdowns();
  initRevealObserver();
  applyListingPaywall();
}

function toggleWatchlist(id) {
  const listing = getListingById(id);
  const wasSaved = state.watchlist.includes(id);
  state.watchlist = wasSaved ? state.watchlist.filter(e => e !== id) : [...state.watchlist, id];
  saveWatchlist();
  updateMetrics();
  renderListings();
  renderSavedDeck();
  renderAlerts();
  showToast(wasSaved ? `${listing?.character ?? "Card"} removed from deck` : `${listing?.character ?? "Card"} added to deck`);
}

function syncChipButtons() {
  document.querySelectorAll("[data-chip]").forEach(btn => {
    btn.classList.toggle("is-active", btn.dataset.chip === state.selectedChip);
  });
}

function initRevealObserver() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("revealed"); observer.unobserve(e.target); } });
  }, { threshold: 0.08 });
  document.querySelectorAll(".reveal:not(.revealed)").forEach(el => observer.observe(el));
}

function bindEvents() {
  [el.searchInput, el.marketplaceSelect, el.typeSelect, el.gradeSelect, el.maxPriceInput, el.sortSelect].forEach(input => {
    input.addEventListener("input", renderListings);
    input.addEventListener("change", renderListings);
  });
  el.maxPriceInput.addEventListener("input", () => {
    el.maxPriceLabel.textContent = formatCurrency(Number(el.maxPriceInput.value));
  });
  document.querySelectorAll("[data-chip]").forEach(btn => {
    btn.addEventListener("click", () => {
      state.selectedChip = btn.dataset.chip;
      syncChipButtons();
      renderListings();
      document.getElementById("listings")?.scrollIntoView({ behavior: "smooth", block: "start" });
      showToast(`Showing ${btn.textContent.trim()}`);
    });
  });
  el.clearFiltersButton.addEventListener("click", resetFilters);
  el.saveSearchButton.addEventListener("click", saveCurrentSearch);
  document.querySelectorAll("[data-close-modal]").forEach(node => node.addEventListener("click", closeModal));
  document.addEventListener("keydown", e => { if (e.key === "Escape" && state.activeListingId) closeModal(); });
  el.calcButton.addEventListener("click", runDealCalculator);
  el.alertSaveBtn.addEventListener("click", saveNewAlert);
  el.buyRuleSaveBtn.addEventListener("click", saveNewBuyRule);
  el.dropSaveBtn.addEventListener("click", saveDropWatch);
  el.dropRefreshBtn.addEventListener("click", async () => {
    await runDropRadar();
    showToast("Retail drop radar refreshed");
  });
  el.telegramSaveBtn?.addEventListener("click", saveTelegramSetup);
  el.telegramRefreshBtn?.addEventListener("click", () => {
    renderTelegramStudio();
    showToast("Telegram chats refreshed");
  });
  el.telegramSendTestBtn?.addEventListener("click", sendTelegramTestAlert);

  // Premium modal
  document.querySelectorAll("[data-close-premium-modal]").forEach(btn => btn.addEventListener("click", closePremiumModal));
  const premiumCodeBtn = document.getElementById("premiumCodeBtn");
  if (premiumCodeBtn) premiumCodeBtn.addEventListener("click", activatePremiumCode);
  const premiumCodeInput = document.getElementById("premiumCodeInput");
  if (premiumCodeInput) premiumCodeInput.addEventListener("keydown", e => { if (e.key === "Enter") activatePremiumCode(); });

  // Telegram connect
  const tgGenerateBtn = document.getElementById("tgGenerateBtn");
  if (tgGenerateBtn) tgGenerateBtn.addEventListener("click", startTgConnect);
  const tgRefreshChatsBtn = document.getElementById("tgRefreshChatsBtn");
  if (tgRefreshChatsBtn) tgRefreshChatsBtn.addEventListener("click", async () => {
    await renderTgChatCandidates();
    showToast("Telegram chats refreshed");
  });
  const tgSendTestBtn = document.getElementById("tgSendTestBtn");
  if (tgSendTestBtn) tgSendTestBtn.addEventListener("click", sendTelegramTestAlert);
  const tgDisconnectBtn = document.getElementById("tgDisconnectBtn");
  if (tgDisconnectBtn) tgDisconnectBtn.addEventListener("click", disconnectTelegram);
}

async function loadLiveListings() {
  if (window.location.protocol === "file:") return;
  try {
    const res = await fetch("/api/listings", { cache: "no-store" });
    if (!res.ok) throw new Error();
    const payload = await res.json();
    if (payload.source !== "fallback-seed" && payload.source !== undefined && Array.isArray(payload.listings) && payload.listings.length) {
      listings = payload.listings.map(decorateListing);
      updateMetrics();
      renderFeaturedRail();
      renderListings();
      renderSavedDeck();
      renderAlerts();
      renderTopMovers();
      renderBuyRules();
      renderDropRadar();
      renderTelegramStudio();
      enrichListingsWithCardData();
      mirrorWebsiteSignalsToTelegram();
    }
  } catch { /* keep mock data */ }
}

// ─── Premium gate ────────────────────────────────────────────────────────────
const PREMIUM_KEY = "pokesnipr-premium";
const TG_CONNECT_KEY = "pokesnipr-tg-connect";
const FREE_LISTING_LIMIT = 4;
let tgPollInterval = null;
let tgConnectCode = null;

function isPremium() {
  return true;
}
function savePremium() { localStorage.setItem(PREMIUM_KEY, "yes"); }

function loadTgConnect() {
  try { return JSON.parse(localStorage.getItem(TG_CONNECT_KEY)) ?? null; } catch { return null; }
}
function saveTgConnect(data) { localStorage.setItem(TG_CONNECT_KEY, JSON.stringify(data)); }
function clearTgConnect() { localStorage.removeItem(TG_CONNECT_KEY); }

function applyPremiumState() {
  const upgradeBtn = document.getElementById("upgradeBtn");
  if (upgradeBtn) upgradeBtn.style.display = "none";
  const toolsGate = document.getElementById("toolsGate");
  if (toolsGate) toolsGate.style.display = "none";
  applyListingPaywall();
  applyTgConnectState();
}

function applyListingPaywall() {
  const cards = Array.from(el.listingGrid.querySelectorAll(".listing-card"));
  el.listingGrid.querySelector(".listing-paywall")?.remove();
  if (!cards.length) return;
  cards.forEach((card, i) => {
    card.style.filter = "";
    card.style.pointerEvents = "";
  });
}

function openPremiumModal() {
  const modal = document.getElementById("premiumModal");
  if (modal) { modal.classList.add("is-open"); modal.setAttribute("aria-hidden", "false"); }
}
function closePremiumModal() {
  const modal = document.getElementById("premiumModal");
  if (modal) { modal.classList.remove("is-open"); modal.setAttribute("aria-hidden", "true"); }
}

async function activatePremiumCode() {
  const input = document.getElementById("premiumCodeInput");
  const msg = document.getElementById("premiumCodeMsg");
  const code = input?.value?.trim();
  if (!code) { if (msg) msg.textContent = "Enter an access code"; return; }
  if (msg) { msg.textContent = "Checking…"; msg.style.color = ""; }
  try {
    const res = await fetch("/api/activate-premium", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code })
    });
    const payload = await res.json();
    if (payload.ok) {
      savePremium();
      closePremiumModal();
      applyPremiumState();
      showToast("Premium unlocked!");
    } else {
      if (msg) { msg.textContent = "Invalid code — try again."; msg.style.color = "#ff7eb3"; }
    }
  } catch {
    if (msg) { msg.textContent = "Network error. Try again."; msg.style.color = "#ff7eb3"; }
  }
}

// ─── Telegram connect flow ───────────────────────────────────────────────────
function generateConnectCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

function applyTgConnectState() {
  const connected = loadTgConnect();
  const disconnectedBody = document.getElementById("tgDisconnectedBody");
  const connectedBody = document.getElementById("tgConnectedBody");
  if (!disconnectedBody || !connectedBody) return;
  const savedChat = state.telegramSettings.chat?.trim();
  if (connected?.chatId || savedChat) {
    disconnectedBody.style.display = "none";
    connectedBody.style.display = "";
    const userEl = document.getElementById("tgConnectedUser");
    const activeChatId = connected?.chatId || savedChat;
    const activeUsername = connected?.username || "";
    if (userEl) userEl.textContent = activeUsername ? `@${activeUsername}` : `Chat ${activeChatId}`;
    state.telegramSettings.chat = activeChatId;
    const alertMode = document.getElementById("tgAlertMode");
    if (alertMode) {
      alertMode.value = state.telegramSettings.alertMode || "instant";
      alertMode.onchange = () => {
        state.telegramSettings.alertMode = alertMode.value;
        saveTelegramSettings();
      };
    }
    saveTelegramSettings();
  } else {
    disconnectedBody.style.display = "";
    connectedBody.style.display = "none";
  }
}

async function renderTgChatCandidates() {
  const candidates = document.getElementById("tgChatCandidates");
  if (!candidates) return;
  candidates.innerHTML = `<p class="tool-empty">Open the bot, send any message, then tap Refresh chats here.</p>`;
  if (window.location.protocol === "file:") {
    candidates.innerHTML = `<p class="tool-empty">Use the live site to connect Telegram. Local file previews cannot hit the live Telegram API.</p>`;
    return;
  }
  try {
    const status = await fetchTelegramStatus();
    const chats = Array.isArray(status.chats) ? status.chats : [];
    if (!chats.length) return;
    candidates.innerHTML = chats.map(chat => `
      <button class="telegram-chat-item" type="button" data-tg-candidate="${chat.id}" data-tg-username="${chat.username || ""}">
        <div class="telegram-chat-copy">
          <p class="telegram-chat-name">${chat.title || chat.username || `Chat ${chat.id}`}</p>
          <p class="telegram-chat-meta">${chat.type} • ${chat.username ? `@${chat.username}` : `ID ${chat.id}`} • last seen ${chat.lastSeenLabel || "recently"}</p>
        </div>
        <span class="execution-badge execution-instant">Use chat</span>
      </button>
    `).join("");
    candidates.querySelectorAll("[data-tg-candidate]").forEach(button => {
      button.addEventListener("click", () => {
        const chatId = button.dataset.tgCandidate;
        const username = button.dataset.tgUsername || "";
        state.telegramSettings.chat = chatId;
        saveTelegramSettings();
        saveTgConnect({ chatId, username });
        applyTgConnectState();
        showToast("Telegram chat connected");
      });
    });
  } catch {
    candidates.innerHTML = `<p class="tool-empty">Could not load Telegram chats right now. Try again in a moment.</p>`;
  }
}

function startTgConnect() {
  if (tgPollInterval) clearInterval(tgPollInterval);
  tgConnectCode = generateConnectCode();
  const codeBox = document.getElementById("tgCodeBox");
  const codeValue = document.getElementById("tgCodeValue");
  const codeInline = document.getElementById("tgCodeInline");
  const generateBtn = document.getElementById("tgGenerateBtn");
  if (codeValue) codeValue.textContent = tgConnectCode;
  if (codeInline) codeInline.textContent = tgConnectCode;
  if (codeBox) codeBox.style.display = "";
  if (generateBtn) generateBtn.textContent = "Refresh code";
  const botUrl = `https://t.me/${getTelegramBotUsername()}?start=connect_${tgConnectCode}`;
  const openBotBtn = document.getElementById("tgOpenBotBtn");
  if (openBotBtn) openBotBtn.href = botUrl;
  navigator.clipboard?.writeText(`/connect ${tgConnectCode}`).then(() => {
    showToast("Connect code copied. Send it to the bot.");
  }).catch(() => {
    showToast("Send the code shown to the bot with /connect");
  });
  pollTgConnect(tgConnectCode);
}

function pollTgConnect(code) {
  if (tgPollInterval) clearInterval(tgPollInterval);
  let attempts = 0;
  tgPollInterval = setInterval(async () => {
    if (++attempts > 100) { clearInterval(tgPollInterval); return; }
    try {
      const res = await fetch(`/api/telegram-connect?code=${code}`);
      const payload = await res.json();
      if (payload.ok && payload.status === "connected") {
        clearInterval(tgPollInterval);
        saveTgConnect({ chatId: payload.chatId, username: payload.username });
        applyTgConnectState();
        showToast("Telegram connected!");
      }
    } catch { /* retry */ }
  }, 3000);
}

function disconnectTelegram() {
  if (tgPollInterval) clearInterval(tgPollInterval);
  clearTgConnect();
  state.telegramSettings.chat = "";
  saveTelegramSettings();
  applyTgConnectState();
  renderTgChatCandidates();
  showToast("Telegram disconnected");
}

function init() {
  buildTicker();
  populateMarketplaceSelect();
  updateMetrics();
  syncChipButtons();
  bindEvents();
  renderFeaturedRail();
  renderSavedSearches();
  renderPriceAlerts();
  renderTopMovers();
  renderBuyRules();
  renderDropRadar();
  renderTelegramStudio();
  el.maxPriceLabel.textContent = formatCurrency(Number(el.maxPriceInput.value));
  updateActiveScanLabel();
  renderListings();
  renderSavedDeck();
  renderAlerts();
  initAuctionTimers();
  initRevealObserver();
  enrichListingsWithCardData();
  loadLiveListings();
  mirrorWebsiteSignalsToTelegram();
  applyPremiumState();
  runDropRadar();
  if (window.location.protocol !== "file:") {
    setInterval(runDropRadar, 20000);
  }
  renderTgChatCandidates();
}

init();
