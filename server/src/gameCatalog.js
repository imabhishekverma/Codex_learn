const CATALOG = [
  {
    genre: 'Action',
    colors: ['#d94f3d', '#15202b', '#f7d36b'],
    games: [
      'Grand Theft Auto V',
      'God of War Ragnarok',
      "Marvel's Spider-Man 2",
      'Black Myth: Wukong',
      'Helldivers 2',
      'Cyberpunk 2077',
      'Red Dead Redemption 2',
      'Ghost of Yotei',
      'Stellar Blade',
      "Assassin's Creed Shadows",
      'Star Wars Jedi: Survivor',
      'The Last of Us Part II Remastered',
      'Hogwarts Legacy',
      'Alan Wake 2',
      'Control Ultimate Edition',
      'Death Stranding 2: On the Beach',
      'Resident Evil 4',
      'Dying Light 2 Stay Human',
      'Batman: Arkham Knight',
      '007 First Light'
    ]
  },
  {
    genre: 'Adventure',
    colors: ['#2b8a72', '#143642', '#f4c95d'],
    games: [
      'Minecraft',
      'Split Fiction',
      'It Takes Two',
      'Astro Bot',
      'Sea of Thieves',
      'Stray',
      'Kena: Bridge of Spirits',
      'Tomb Raider I-III Remastered',
      'Life is Strange: Double Exposure',
      'The Quarry',
      'Detroit: Become Human',
      'Firewatch',
      'Outer Wilds',
      "No Man's Sky",
      'Subnautica',
      'The Plucky Squire',
      'Sable',
      'Tchia',
      'Jusant',
      'The Talos Principle 2'
    ]
  },
  {
    genre: 'Fighting',
    colors: ['#c43d63', '#271436', '#ffb703'],
    games: [
      'Street Fighter 6',
      'Tekken 8',
      'Mortal Kombat 1',
      'Dragon Ball: Sparking! Zero',
      'Guilty Gear Strive',
      'Granblue Fantasy Versus: Rising',
      'The King of Fighters XV',
      'MultiVersus',
      'Nickelodeon All-Star Brawl 2',
      'Brawlhalla',
      'Under Night In-Birth II Sys:Celes',
      'DNF Duel',
      'Melty Blood: Type Lumina',
      "Thems Fightin' Herds",
      'BlazBlue: Cross Tag Battle',
      'Marvel vs. Capcom Fighting Collection',
      'UFC 5',
      'WWE 2K25',
      'Virtua Fighter 5 R.E.V.O.',
      'Killer Instinct'
    ]
  },
  {
    genre: 'Horror',
    colors: ['#8f1d2c', '#101418', '#d6d1c4'],
    games: [
      'Resident Evil Requiem',
      'Silent Hill 2',
      'Alan Wake 2',
      'Phasmophobia',
      'Lethal Company',
      'Dead by Daylight',
      'The Outlast Trials',
      'Amnesia: The Bunker',
      'Sons of the Forest',
      'Little Nightmares III',
      'Still Wakes the Deep',
      'Dead Space',
      'Resident Evil Village',
      'Alien: Isolation',
      'The Casting of Frank Stone',
      'The Texas Chain Saw Massacre',
      'Darkwood',
      'Visage',
      'Pacific Drive',
      'Cronos: The New Dawn'
    ]
  },
  {
    genre: 'Racing',
    colors: ['#0b7285', '#081c24', '#f76707'],
    games: [
      'Forza Horizon 5',
      'Gran Turismo 7',
      'Forza Motorsport',
      'Assetto Corsa Competizione',
      'F1 25',
      'The Crew Motorfest',
      'Need for Speed Unbound',
      'EA Sports WRC',
      'MotoGP 25',
      'Ride 5',
      'iRacing',
      'Automobilista 2',
      'Le Mans Ultimate',
      'Dirt Rally 2.0',
      'Wreckfest',
      'CarX Street',
      'BeamNG.drive',
      'Trackmania',
      'Hot Wheels Unleashed 2',
      'Test Drive Unlimited Solar Crown'
    ]
  },
  {
    genre: 'RPG',
    colors: ['#6f42c1', '#1f1736', '#ffd166'],
    games: [
      "Baldur's Gate 3",
      'Elden Ring',
      'The Witcher 3: Wild Hunt',
      'Clair Obscur: Expedition 33',
      'Metaphor: ReFantazio',
      'Final Fantasy VII Rebirth',
      "Dragon's Dogma 2",
      'Path of Exile 2',
      'Diablo IV',
      'Cyberpunk 2077',
      'Persona 3 Reload',
      'Kingdom Come: Deliverance 2',
      'Avowed',
      'Monster Hunter Wilds',
      'Hades II',
      'Warhammer 40,000: Rogue Trader',
      'Like a Dragon: Infinite Wealth',
      'Starfield',
      'Wuchang: Fallen Feathers',
      'Gothic Remake'
    ]
  },
  {
    genre: 'Shooter',
    colors: ['#2f6fed', '#0f172a', '#64dfdf'],
    games: [
      'Counter-Strike 2',
      'Call of Duty: Black Ops 6',
      'Call of Duty: Warzone',
      'Valorant',
      'Apex Legends',
      'Fortnite',
      'PUBG: Battlegrounds',
      'Destiny 2',
      'Marvel Rivals',
      "Tom Clancy's Rainbow Six Siege",
      'Overwatch 2',
      'The Finals',
      'Warframe',
      'Battlefield 2042',
      'Escape from Tarkov',
      'Doom: The Dark Ages',
      'Halo Infinite',
      'Helldivers 2',
      'Delta Force',
      'Splitgate 2'
    ]
  },
  {
    genre: 'Simulation',
    colors: ['#588157', '#1b2f33', '#ffdd8a'],
    games: [
      'The Sims 4',
      'Microsoft Flight Simulator 2024',
      'Euro Truck Simulator 2',
      'American Truck Simulator',
      'Farming Simulator 25',
      'Cities: Skylines II',
      'Planet Coaster 2',
      'Planet Zoo',
      'Two Point Museum',
      'Stardew Valley',
      "No Man's Sky",
      'Palworld',
      'Satisfactory',
      'Factorio',
      'House Flipper 2',
      'PowerWash Simulator',
      'SnowRunner',
      'Dwarf Fortress',
      'Kerbal Space Program',
      'RimWorld'
    ]
  },
  {
    genre: 'Sports',
    colors: ['#198754', '#123524', '#f8f9fa'],
    games: [
      'EA Sports FC 26',
      'NBA 2K26',
      'Madden NFL 26',
      'EA Sports College Football 26',
      'MLB The Show 26',
      'WWE 2K25',
      'F1 25',
      'PGA Tour 2K25',
      'TopSpin 2K25',
      'UFC 5',
      'NHL 26',
      'eFootball',
      'Football Manager 26',
      "Tony Hawk's Pro Skater 3 + 4",
      'Riders Republic',
      'Skate',
      'Rocket League',
      'EA Sports FC 25',
      'NBA 2K25',
      'MLB The Show 25'
    ]
  },
  {
    genre: 'Stealth',
    colors: ['#3d405b', '#101820', '#81b29a'],
    games: [
      'Hitman World of Assassination',
      'Metal Gear Solid Delta: Snake Eater',
      "Assassin's Creed Mirage",
      "Assassin's Creed Shadows",
      "Tom Clancy's Splinter Cell Blacklist",
      'Dishonored 2',
      'Dishonored: Death of the Outsider',
      'Deus Ex: Mankind Divided',
      'A Plague Tale: Requiem',
      'Sniper Elite 5',
      "Ghost of Tsushima Director's Cut",
      'Aragami 2',
      'Shadow Tactics: Blades of the Shogun',
      'Mark of the Ninja: Remastered',
      'Styx: Shards of Darkness',
      'Thief',
      'Alien: Isolation',
      'The Last of Us Part II Remastered',
      'Cyberpunk 2077',
      'Watch Dogs: Legion'
    ]
  },
  {
    genre: 'Strategy',
    colors: ['#b7791f', '#1f2933', '#90cdf4'],
    games: [
      'Civilization VII',
      'Crusader Kings III',
      'Total War: Warhammer III',
      'Manor Lords',
      'Age of Empires IV',
      'Stellaris',
      'XCOM 2',
      'Into the Breach',
      'RimWorld',
      'Dune: Spice Wars',
      'Cities: Skylines II',
      'Frostpunk 2',
      'Company of Heroes 3',
      'Against the Storm',
      'Anno 1800',
      'Victoria 3',
      'Europa Universalis IV',
      'Northgard',
      'Homeworld 3',
      'Command and Conquer Remastered Collection'
    ]
  }
];

const GENRE_COPY = {
  Action: 'cinematic combat, open-world missions, and high-intensity set pieces',
  Adventure: 'exploration, story choices, co-op journeys, and discovery-led play',
  Fighting: 'competitive matches, technical combos, and local or online versus play',
  Horror: 'survival tension, atmospheric scares, and co-op or single-player fear',
  Racing: 'track mastery, vehicle tuning, time trials, and online competition',
  RPG: 'character builds, story progression, loot, and long-form questing',
  Shooter: 'competitive gunplay, team modes, hero abilities, and live-service updates',
  Simulation: 'management, building, automation, and relaxed long-session play',
  Sports: 'licensed teams, ranked seasons, career modes, and couch competition',
  Stealth: 'silent routes, tactical takedowns, infiltration tools, and careful timing',
  Strategy: 'planning, base building, economy control, and tactical decision-making'
};

const PC_SPECS = {
  Action: [
    'Windows 10/11, Intel i5-9600K or Ryzen 5 2600, 16 GB RAM, GTX 1660, 70 GB storage',
    'Windows 11, Intel i7-12700K or Ryzen 7 5800X, 32 GB RAM, RTX 3070, SSD required'
  ],
  Adventure: [
    'Windows 10/11, Intel i5-8400 or Ryzen 5 1600, 8 GB RAM, GTX 1060, 35 GB storage',
    'Windows 11, Intel i5-11600K or Ryzen 5 5600, 16 GB RAM, RTX 3060, SSD recommended'
  ],
  Fighting: [
    'Windows 10/11, Intel i5-7500 or Ryzen 3 3100, 8 GB RAM, GTX 1050 Ti, 30 GB storage',
    'Windows 11, Intel i5-12400 or Ryzen 5 5600, 16 GB RAM, RTX 2060, wired controller recommended'
  ],
  Horror: [
    'Windows 10/11, Intel i5-8400 or Ryzen 5 2600, 12 GB RAM, GTX 1060, 45 GB storage',
    'Windows 11, Intel i7-11700 or Ryzen 7 5700X, 16 GB RAM, RTX 3060 Ti, headphones recommended'
  ],
  Racing: [
    'Windows 10/11, Intel i5-9600K or Ryzen 5 3600, 16 GB RAM, GTX 1660 Super, 60 GB storage',
    'Windows 11, Intel i7-12700 or Ryzen 7 5800X, 32 GB RAM, RTX 3070, wheel support recommended'
  ],
  RPG: [
    'Windows 10/11, Intel i5-8400 or Ryzen 5 2600, 16 GB RAM, GTX 1060, 80 GB storage',
    'Windows 11, Intel i7-12700K or Ryzen 7 5800X, 32 GB RAM, RTX 3070, SSD required'
  ],
  Shooter: [
    'Windows 10/11, Intel i5-9600K or Ryzen 5 3600, 16 GB RAM, GTX 1660, broadband internet',
    'Windows 11, Intel i7-12700K or Ryzen 7 5800X, 32 GB RAM, RTX 3060 Ti, 144 Hz display recommended'
  ],
  Simulation: [
    'Windows 10/11, Intel i5-8400 or Ryzen 5 2600, 16 GB RAM, GTX 1060, 50 GB storage',
    'Windows 11, Intel i7-12700 or Ryzen 7 5800X, 32 GB RAM, RTX 3070, SSD recommended'
  ],
  Sports: [
    'Windows 10/11, Intel i5-8400 or Ryzen 5 2600, 8 GB RAM, GTX 1050 Ti, 55 GB storage',
    'Windows 11, Intel i5-12400 or Ryzen 5 5600, 16 GB RAM, RTX 2060, controller recommended'
  ],
  Stealth: [
    'Windows 10/11, Intel i5-8400 or Ryzen 5 2600, 12 GB RAM, GTX 1060, 45 GB storage',
    'Windows 11, Intel i7-11700 or Ryzen 7 5700X, 16 GB RAM, RTX 3060, headphones recommended'
  ],
  Strategy: [
    'Windows 10/11, Intel i5-8400 or Ryzen 5 2600, 16 GB RAM, GTX 1050 Ti, 35 GB storage',
    'Windows 11, Intel i7-12700 or Ryzen 7 5800X, 32 GB RAM, RTX 3060, SSD recommended'
  ]
};

const PLAYSTATION_SPECS = {
  Action: 'PS5 recommended, DualSense controller, 80 GB free space, online optional',
  Adventure: 'PS5 or PS4 where available, controller required, 40 GB free space',
  Fighting: 'PS5 or PS4 where available, controller or fight stick, PS Plus for online play',
  Horror: 'PS5 recommended, headphones suggested, 50 GB free space, mature content settings',
  Racing: 'PS5 recommended, controller or racing wheel, 70 GB free space, online optional',
  RPG: 'PS5 recommended, 90 GB free space, cloud saves supported where available',
  Shooter: 'PS5 recommended, broadband internet, PS Plus for paid online multiplayer',
  Simulation: 'PS5 where available, controller required, 50 GB free space, cloud saves supported',
  Sports: 'PS5 or PS4 where available, controller required, PS Plus for online seasons',
  Stealth: 'PS5 or PS4 where available, controller required, 45 GB free space, headphones suggested',
  Strategy: 'PS5 where available, controller required, 40 GB free space, online optional'
};

export function gameCatalog() {
  return CATALOG.flatMap((category, categoryIndex) =>
    category.games.map((title, index) => {
      const rank = index + 1;
      return {
        title,
        studio: `2026 ${category.genre} popularity pick`,
        genre: category.genre,
        description: `${title} is a top ${category.genre.toLowerCase()} catalog pick for ${GENRE_COPY[category.genre]}. Ranked #${rank} in this 2026 category set.`,
        price_cents: priceFor(category.genre, rank),
        image_url: coverPath(title, category.genre, rank),
        rating: ratingFor(categoryIndex, rank),
        pc_minimum: PC_SPECS[category.genre][0],
        pc_recommended: PC_SPECS[category.genre][1],
        playstation_requirements: PLAYSTATION_SPECS[category.genre],
        downloads: downloadsFor(categoryIndex, rank, title),
        popularity_rank: rank,
        platforms: platformsFor(category.genre)
      };
    })
  );
}

export function categoryCount() {
  return CATALOG.length;
}

export function gamesPerCategory() {
  return CATALOG[0].games.length;
}

export function generatedCoverFiles() {
  return CATALOG.flatMap((category) =>
    category.games.map((title, index) => {
      const rank = index + 1;
      return {
        publicPath: coverPath(title, category.genre, rank),
        svg: coverSvg(title, category.genre, rank, category.colors)
      };
    })
  );
}

function priceFor(genre, rank) {
  const basePrice = genre === 'Shooter' || genre === 'Sports' ? 1999 : 2499;
  return basePrice + Math.min(rank, 12) * 150;
}

function ratingFor(categoryIndex, rank) {
  return Number((4.95 - rank * 0.025 - categoryIndex * 0.004).toFixed(1));
}

function downloadsFor(categoryIndex, rank, title) {
  const estimated = 42000000 - categoryIndex * 1250000 - rank * 820000 + title.length * 27500;
  return Math.max(850000, estimated);
}

function platformsFor(genre) {
  if (genre === 'Strategy' || genre === 'Simulation') return 'PC primary, PlayStation where available';
  if (genre === 'Shooter') return 'PC and PlayStation, online account may be required';
  return 'PC and PlayStation';
}

function coverPath(title, genre, rank) {
  return `/covers/generated/${slugFor(genre)}/${String(rank).padStart(2, '0')}-${slugFor(title)}.svg`;
}

function coverSvg(title, genre, rank, colors) {
  const [accent, base, highlight] = colors;
  const titleLines = splitTitle(title);
  const titleMarkup = titleLines
    .map((line, index) => (
      `<text x="54" y="${410 + index * 58}" fill="#fffdf8" font-size="${titleLines.length > 2 ? 44 : 52}" font-weight="800">${escapeXml(line)}</text>`
    ))
    .join('');

  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 900" role="img" aria-label="${escapeXml(title)} cover">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${base}"/>
      <stop offset="0.58" stop-color="${accent}"/>
      <stop offset="1" stop-color="${highlight}"/>
    </linearGradient>
    <pattern id="grid" width="56" height="56" patternUnits="userSpaceOnUse">
      <path d="M 56 0 L 0 0 0 56" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="2"/>
    </pattern>
  </defs>
  <rect width="640" height="900" rx="34" fill="url(#bg)"/>
  <rect width="640" height="900" fill="url(#grid)" opacity="0.7"/>
  <circle cx="${160 + rank * 9}" cy="${160 + rank * 7}" r="${90 + rank * 2}" fill="rgba(255,255,255,0.15)"/>
  <path d="M0 ${690 - rank * 4} C140 ${590 - rank * 2} 320 ${780 - rank * 2} 640 ${610 - rank * 5} L640 900 L0 900 Z" fill="rgba(0,0,0,0.33)"/>
  <rect x="44" y="48" width="150" height="42" rx="21" fill="rgba(0,0,0,0.34)"/>
  <text x="64" y="76" fill="#fffdf8" font-size="22" font-weight="800">#${rank} ${escapeXml(genre)}</text>
  <text x="54" y="338" fill="rgba(255,255,255,0.72)" font-size="24" font-weight="700">GameShelf 2026</text>
  ${titleMarkup}
  <text x="54" y="790" fill="rgba(255,255,255,0.84)" font-size="26" font-weight="800">${escapeXml(genre)} Collection</text>
</svg>`.trim();

  return svg;
}

function splitTitle(title) {
  const words = title.split(' ');
  const lines = [''];

  for (const word of words) {
    const current = lines[lines.length - 1];
    const next = current ? `${current} ${word}` : word;
    if (next.length > 18 && lines.length < 3) lines.push(word);
    else lines[lines.length - 1] = next;
  }

  return lines;
}

function escapeXml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function slugFor(value) {
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}
