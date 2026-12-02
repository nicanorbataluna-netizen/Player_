// Player Core Application State & Demo Catalog
const STORAGE_KEY = "player_state_v1";

const DEFAULT_CATALOG = [
  {
    id: "neon-drift",
    type: "game",
    title: "Neon Drift",
    genre: "Action RPG",
    rating: 4.9,
    year: 2026,
    sizeGB: 64.5,
    cover: "assets/images/game_neon_drift.svg",
    banner: "assets/banners/hero_neon_drift.svg",
    tagline: "Own the night. Break the limits.",
    description: "Race, hack, and battle across vertical megacities in a high-octane cyberpunk action RPG with seamless co-op raids and ray-traced street circuits.",
    reqs: {
      os: "Windows 11 64-bit",
      cpu: "Ryzen 7 7800X3D / Core i7-13700K",
      ram: "16 GB DDR5",
      gpu: "RTX 4070 / RX 7800 XT",
      storage: "70 GB NVMe SSD"
    },
    screenshots: [
      "assets/images/game_neon_drift.svg",
      "assets/images/game_cyber_ronin.svg",
      "assets/images/movie_eclipse_protocol.svg"
    ]
  },
  {
    id: "cyber-ronin",
    type: "game",
    title: "Cyber Ronin 2099",
    genre: "Action",
    rating: 4.8,
    year: 2026,
    sizeGB: 48.2,
    cover: "assets/images/game_cyber_ronin.svg",
    banner: "assets/images/game_cyber_ronin.svg",
    tagline: "Precision katana combat in Neo-Kyoto.",
    description: "Master parry-driven cybernetic swordplay against rogue AI warlords across rain-drenched rooftops.",
    reqs: {
      os: "Windows 10/11 64-bit",
      cpu: "Ryzen 5 5600X / Core i5-12400F",
      ram: "16 GB RAM",
      gpu: "RTX 3060 Ti / RX 6700 XT",
      storage: "50 GB SSD"
    },
    screenshots: [
      "assets/images/game_cyber_ronin.svg",
      "assets/images/anime_blade_zero.svg",
      "assets/images/game_neon_drift.svg"
    ]
  },
  {
    id: "starforge-odyssey",
    type: "game",
    title: "Starforge Odyssey",
    genre: "Sci-Fi",
    rating: 4.7,
    year: 2025,
    sizeGB: 82.0,
    cover: "assets/images/game_starforge.svg",
    banner: "assets/images/game_starforge.svg",
    tagline: "Chart uncharted galaxies.",
    description: "Construct orbital shipyards, command fleets, and explore 400+ procedural star systems.",
    reqs: {
      os: "Windows 11 64-bit",
      cpu: "Ryzen 7 5800X / Core i7-12700K",
      ram: "32 GB RAM",
      gpu: "RTX 4070 Ti",
      storage: "85 GB NVMe SSD"
    },
    screenshots: [
      "assets/images/game_starforge.svg",
      "assets/images/anime_astral_express.svg",
      "assets/images/movie_solaris_edge.svg"
    ]
  },
  {
    id: "aether-chronicles",
    type: "game",
    title: "Aether Chronicles",
    genre: "Fantasy",
    rating: 4.9,
    year: 2026,
    sizeGB: 54.0,
    cover: "assets/images/game_aether_chronicles.svg",
    banner: "assets/images/game_aether_chronicles.svg",
    tagline: "Awaken the lunar sigils.",
    description: "Turn-based tactical spellcraft meets real-time combo finishers in an anime-styled arcane academy.",
    reqs: {
      os: "Windows 10/11 64-bit",
      cpu: "Ryzen 5 3600 / Core i5-10400",
      ram: "16 GB RAM",
      gpu: "GTX 1660 Super / RX 6600",
      storage: "55 GB SSD"
    },
    screenshots: [
      "assets/images/game_aether_chronicles.svg",
      "assets/images/anime_moonfall.svg",
      "assets/images/anime_chrono_witch.svg"
    ]
  },
  {
    id: "moonfall-academy",
    type: "anime",
    title: "Moonfall Academy",
    genre: "Fantasy",
    rating: 4.9,
    year: 2026,
    episodesCount: 24,
    cover: "assets/images/anime_moonfall.svg",
    banner: "assets/banners/hero_moonfall.svg",
    relatedGameId: "aether-chronicles",
    crossoverReason: "Both feature arcane academy duels, lunar sigil magic systems, and tactical squad formations.",
    description: "When an eclipse fractures the barrier above Lunaria Academy, first-year spellblade Ren uncovers an ancient pact.",
    episodes: [
      { num: 1, title: "Eclipse Over Lunaria", duration: "24:15" },
      { num: 2, title: "The Crimson Grimoire", duration: "23:50" },
      { num: 3, title: "Dueling Grounds", duration: "24:05" },
      { num: 4, title: "Whispers in the Astral Spire", duration: "24:30" },
      { num: 12, title: "Moonfall Festival Showdown", duration: "25:10" }
    ]
  },
  {
    id: "blade-of-zero",
    type: "anime",
    title: "Blade of Zero",
    genre: "Action",
    rating: 4.8,
    year: 2026,
    episodesCount: 12,
    cover: "assets/images/anime_blade_zero.svg",
    banner: "assets/images/anime_blade_zero.svg",
    relatedGameId: "cyber-ronin",
    crossoverReason: "Shares high-speed cybernetic katana choreography and a dystopian Neo-Kyoto setting.",
    description: "An exiled samurai equipped with a zero-point plasma blade hunts down the syndicate that erased his memories.",
    episodes: [
      { num: 1, title: "Zero Hour", duration: "24:00" },
      { num: 2, title: "Neon Ash", duration: "23:45" },
      { num: 3, title: "Ghost in the Shogunate", duration: "24:20" }
    ]
  },
  {
    id: "astral-express",
    type: "anime",
    title: "Astral Express",
    genre: "Sci-Fi",
    rating: 4.7,
    year: 2025,
    episodesCount: 26,
    cover: "assets/images/anime_astral_express.svg",
    banner: "assets/images/anime_astral_express.svg",
    relatedGameId: "starforge-odyssey",
    crossoverReason: "Explore deep-space anomalies and star-freighter crews in both this series and Starforge Odyssey.",
    description: "A ragtag crew aboard an interstellar rail cruiser delivers relics across wormhole frontiers.",
    episodes: [
      { num: 1, title: "Departure from Sector 9", duration: "24:12" },
      { num: 2, title: "Nebula Stowaway", duration: "23:58" }
    ]
  },
  {
    id: "tokyo-phantom",
    type: "anime",
    title: "Tokyo Phantom",
    genre: "Cyberpunk",
    rating: 4.8,
    year: 2026,
    episodesCount: 16,
    cover: "assets/images/anime_tokyo_phantom.svg",
    banner: "assets/images/anime_tokyo_phantom.svg",
    relatedGameId: "neon-drift",
    crossoverReason: "Features underground street racers and netrunners directly inspiring Neon Drift's night circuits.",
    description: "Underground street netrunners intercept a corporate satellite signal that predicts crimes before they happen.",
    episodes: [
      { num: 1, title: "Signal Ghost", duration: "24:40" },
      { num: 2, title: "Midnight Overdrive", duration: "24:05" }
    ]
  },
  {
    id: "eclipse-protocol",
    type: "movie",
    title: "Eclipse Protocol",
    genre: "Sci-Fi",
    rating: 4.8,
    year: 2026,
    duration: "2h 18m",
    cover: "assets/images/movie_eclipse_protocol.svg",
    banner: "assets/images/movie_eclipse_protocol.svg",
    relatedGameId: "neon-drift",
    crossoverReason: "Set in the same cyber-metropolis universe as Neon Drift.",
    description: "A covert extraction team has 120 minutes to shut down an orbital defense grid before blackout."
  },
  {
    id: "neon-requiem",
    type: "movie",
    title: "Neon Requiem",
    genre: "Cyberpunk",
    rating: 4.9,
    year: 2026,
    duration: "2h 12m",
    cover: "assets/images/movie_neon_requiem.svg",
    banner: "assets/images/movie_neon_requiem.svg",
    relatedGameId: "cyber-ronin",
    crossoverReason: "Animated theatrical prequel to the Cyber Ronin universe.",
    description: "Feature-length theatrical anime film chronicling the fall of Old Tokyo and the birth of the Ronin Order."
  },
  {
    id: "solaris-edge",
    type: "movie",
    title: "Solaris Edge",
    genre: "Sci-Fi",
    rating: 4.6,
    year: 2025,
    duration: "2h 05m",
    cover: "assets/images/movie_solaris_edge.svg",
    banner: "assets/images/movie_solaris_edge.svg",
    relatedGameId: "starforge-odyssey",
    crossoverReason: "Hard sci-fi deep space survival similar to Starforge Odyssey's expedition mode.",
    description: "Engineers aboard a solar harvesting station battle a coronal mass ejection."
  }
];

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved) return saved;
  } catch (e) {}
  return {
    user: {
      loggedIn: true,
      username: "AcePlayer",
      email: "ace@player.gg",
      bio: "Competitive cyber-RPG player & late-night anime binge watcher.",
      level: 42
    },
    selectedGameId: "neon-drift",
    selectedMediaId: "moonfall-academy",
    selectedEpisode: 12,
    watchlist: ["moonfall-academy", "neon-requiem", "blade-of-zero"],
    favorites: ["neon-drift", "moonfall-academy", "cyber-ronin"],
    continueList: [
      { id: "moonfall-academy", progress: 65, label: "S2 • Ep. 12 (15m left)" },
      { id: "neon-drift", progress: 48, label: "Chapter 4 • Night Circuit" },
      { id: "eclipse-protocol", progress: 30, label: "41m / 2h 18m" }
    ],
    downloads: [
      {
        id: "dl-1",
        gameId: "neon-drift",
        title: "Neon Drift — Deluxe Edition",
        cover: "assets/images/game_neon_drift.svg",
        totalGB: 64.5,
        downloadedGB: 43.8,
        speedMBs: 84.2,
        status: "downloading"
      },
      {
        id: "dl-2",
        gameId: "cyber-ronin",
        title: "Cyber Ronin 2099",
        cover: "assets/images/game_cyber_ronin.svg",
        totalGB: 48.2,
        downloadedGB: 12.0,
        speedMBs: 0,
        status: "queued"
      }
    ],
    completedDownloads: [
      {
        id: "dl-done-1",
        gameId: "aether-chronicles",
        title: "Aether Chronicles",
        cover: "assets/images/game_aether_chronicles.svg",
        totalGB: 54.0,
        installedDate: "Nov 26, 2026"
      }
    ],
    watchParty: {
      roomName: "Lunaria Late-Night Watch #04",
      host: "AcePlayer",
      participants: ["AcePlayer", "Kira_VT", "ZeroTwo99", "ShadowByte"],
      messages: [
        { user: "Kira_VT", text: "That animation budget on the lunar duel is insane!" },
        { user: "ZeroTwo99", text: "Sync check — everyone at 10:24?" },
        { user: "ShadowByte", text: "Synced! Ready for the boss reveal." }
      ]
    },
    threads: [
      {
        id: "th-1",
        board: "Games",
        title: "Best Netrunner + Katana hybrid build in Neon Drift?",
        author: "ZeroTwo99",
        replies: 34,
        likes: 128,
        snippet: "Stacking Overclock Tier 3 with Phase Dash lets you clear Midnight Raids solo."
      },
      {
        id: "th-2",
        board: "Anime",
        title: "Moonfall Academy Episode 12 Theory Thread [Spoilers]",
        author: "Kira_VT",
        replies: 89,
        likes: 310,
        snippet: "Notice the seventh crest on the Headmaster's cloak—it matches the Aether Chronicles lore!"
      },
      {
        id: "th-3",
        board: "Reviews",
        title: "Review: Neon Requiem 4K HDR Mastering & Soundtrack",
        author: "ShadowByte",
        replies: 19,
        likes: 76,
        snippet: "9.5/10 — The synthwave score and fluid 60fps sakuga scenes set a new bar."
      }
    ],
    settings: {
      downloadPath: "D:\\Games\\PlayerLibrary",
      bandwidthLimit: "Unlimited",
      autoPauseOnStream: true,
      defaultQuality: "1080p60",
      subtitleLang: "English (CC)",
      subtitleStyle: "Neon Cyan Glow",
      notifyWatchParty: true,
      notifyDownloads: true,
      profileVisibility: "Friends & Party"
    },
    miniPlayer: {
      visible: true,
      minimized: false,
      playing: true,
      progress: 42
    }
  };
}

let appState = loadState();

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  updateGlobalBadges();
}

function showToast(message) {
  const container = document.getElementById("toastContainer");
  if (!container) return;
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

function getItemById(id) {
  return DEFAULT_CATALOG.find(item => item.id === id) || DEFAULT_CATALOG[0];
}

function updateGlobalBadges() {
  const activeCount = appState.downloads.filter(d => d.status !== "completed").length;
  const badge = document.getElementById("navDownloadBadge");
  if (badge) badge.textContent = activeCount;

  const userLabel = document.getElementById("headerUsername");
  const authBtn = document.getElementById("headerAuthBtn");
  if (userLabel) userLabel.textContent = appState.user.loggedIn ? appState.user.username : "Guest";
  if (authBtn) authBtn.textContent = appState.user.loggedIn ? "Switch Account" : "Sign In";
}
