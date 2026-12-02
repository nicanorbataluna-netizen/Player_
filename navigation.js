// Player Router & 10-Page View Renderer
let currentRoute = "home";
let browseFilters = {
  search: "",
  type: "all",
  genre: "all",
  minRating: 0,
  sort: "rating"
};

function navigateTo(route, itemId = null) {
  currentRoute = route;
  if (itemId) {
    const item = getItemById(itemId);
    if (item.type === "game") {
      appState.selectedGameId = item.id;
    } else {
      appState.selectedMediaId = item.id;
    }
    saveState();
  }

  // Update active nav links
  document.querySelectorAll("[data-route]").forEach(el => {
    el.classList.toggle("active", el.getAttribute("data-route") === route);
  });

  // Close mobile drawer on route switch
  document.getElementById("mobileDrawer")?.classList.remove("open");

  // Show mini-player prominently on Home & Video Player, and keep active across app if not closed
  const mini = document.getElementById("floatingMiniPlayer");
  if (mini && appState.miniPlayer.visible) {
    mini.classList.remove("hidden");
  }

  renderCurrentPage();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openItemDetail(id) {
  const item = getItemById(id);
  if (item.type === "game") {
    navigateTo("game-detail", id);
  } else {
    navigateTo("anime-detail", id);
  }
}

function renderMediaCard(item, progressInfo = null) {
  return `
    <article class="media-card" onclick="openItemDetail('${item.id}')">
      <div class="card-thumb">
        <img src="${item.cover}" alt="${item.title}" loading="lazy" />
        <span class="card-badge">${item.type}</span>
        <span class="card-rating">★ ${item.rating}</span>
      </div>
      <div class="card-body">
        <h3 class="card-title">${item.title}</h3>
        <div class="card-meta">
          <span>${item.genre} • ${item.year}</span>
          <span>${item.type === "game" ? item.sizeGB + " GB" : (item.episodesCount ? item.episodesCount + " Eps" : item.duration)}</span>
        </div>
        ${progressInfo ? `
          <div class="progress-track"><div class="progress-fill" style="width:${progressInfo.progress}%"></div></div>
          <small class="muted">${progressInfo.label}</small>
        ` : ""}
      </div>
    </article>
  `;
}

function renderCurrentPage() {
  const stage = document.getElementById("pageStage");
  if (!stage) return;

  switch (currentRoute) {
    case "home":
      stage.innerHTML = renderHomePage();
      break;
    case "browse":
      stage.innerHTML = renderBrowsePage();
      bindBrowseEvents();
      break;
    case "auth":
      stage.innerHTML = renderAuthPage();
      bindAuthEvents();
      break;
    case "game-detail":
      stage.innerHTML = renderGameDetailPage();
      break;
    case "anime-detail":
      stage.innerHTML = renderAnimeDetailPage();
      break;
    case "player":
      stage.innerHTML = renderPlayerPage();
      initPlayerControls();
      break;
    case "downloads":
      stage.innerHTML = renderDownloadsPage();
      break;
    case "community":
      stage.innerHTML = renderCommunityPage();
      break;
    case "settings":
      stage.innerHTML = renderSettingsPage();
      bindSettingsEvents();
      break;
    case "profile":
      stage.innerHTML = renderProfilePage();
      break;
    default:
      stage.innerHTML = renderHomePage();
  }
}

// 1. HOME PAGE
function renderHomePage() {
  const games = DEFAULT_CATALOG.filter(i => i.type === "game");
  const anime = DEFAULT_CATALOG.filter(i => i.type === "anime");
  const movies = DEFAULT_CATALOG.filter(i => i.type === "movie");
  const crossovers = anime.slice(0, 2);

  return `
    <section class="hero-banner">
      <img src="assets/banners/hero_neon_drift.svg" alt="Neon Drift Hero Banner" class="hero-bg" />
      <div class="hero-overlay"></div>
      <div class="hero-content">
        <span class="hero-tagline">⚡ FEATURED PREMIERE • 4K HDR &amp; RAY TRACING</span>
        <h1 class="hero-title">Neon Drift &amp; Moonfall Universe</h1>
        <p class="hero-desc">Own the night. Break the limits. Stream simulcast anime in synchronized Watch Parties or download flagship PC titles at uncapped speeds.</p>
        <div class="hero-actions">
          <button class="btn btn-primary" onclick="navigateTo('game-detail', 'neon-drift')">🎮 Explore Neon Drift</button>
          <button class="btn btn-cyan" onclick="startWatchingMedia('moonfall-academy', 12)">▶ Watch Moonfall Academy</button>
          <button class="btn btn-outline" onclick="navigateTo('browse')">🧭 Browse All</button>
        </div>
      </div>
    </section>

    <section class="section-block">
      <div class="section-header">
        <h2 class="section-title">Continue Watching &amp; Playing</h2>
        <button class="btn btn-sm btn-outline" onclick="navigateTo('profile')">View History</button>
      </div>
      <div class="cards-grid-3">
        ${appState.continueList.map(c => renderMediaCard(getItemById(c.id), c)).join("")}
      </div>
    </section>

    <section class="section-block">
      <div class="section-header">
        <h2 class="section-title">Trending Games</h2>
        <button class="btn btn-sm btn-outline" onclick="filterBrowseByType('game')">All Games →</button>
      </div>
      <div class="cards-grid">
        ${games.map(g => renderMediaCard(g)).join("")}
      </div>
    </section>

    <section class="section-block">
      <div class="section-header">
        <h2 class="section-title">Trending Anime</h2>
        <button class="btn btn-sm btn-outline" onclick="filterBrowseByType('anime')">All Anime →</button>
      </div>
      <div class="cards-grid">
        ${anime.map(a => renderMediaCard(a)).join("")}
      </div>
    </section>

    <section class="section-block">
      <div class="section-header">
        <h2 class="section-title">Recommended Movies</h2>
        <button class="btn btn-sm btn-outline" onclick="filterBrowseByType('movie')">All Movies →</button>
      </div>
      <div class="cards-grid-3">
        ${movies.map(m => renderMediaCard(m)).join("")}
      </div>
    </section>

    <section class="section-block">
      <div class="section-header">
        <h2 class="section-title">If You Like This Anime, Play This Game</h2>
        <span class="muted">Curated Universe Crossovers</span>
      </div>
      <div class="crossover-grid">
        ${crossovers.map(a => {
          const g = getItemById(a.relatedGameId);
          return `
            <div class="crossover-card">
              <div class="crossover-pair">
                <div class="crossover-item" onclick="navigateTo('anime-detail', '${a.id}')">
                  <img src="${a.cover}" alt="${a.title}" />
                  <small class="accent-cyan">ANIME</small>
                  <h4>${a.title}</h4>
                </div>
                <div class="crossover-link-badge">⇄</div>
                <div class="crossover-item" onclick="navigateTo('game-detail', '${g.id}')">
                  <img src="${g.cover}" alt="${g.title}" />
                  <small class="accent-purple">GAME</small>
                  <h4>${g.title}</h4>
                </div>
              </div>
              <p class="crossover-reason">${a.crossoverReason}</p>
            </div>
          `;
        }).join("")}
      </div>
    </section>
  `;
}

// 2. SEARCH / BROWSE PAGE
function filterBrowseByType(type) {
  browseFilters.type = type;
  navigateTo("browse");
}

function getFilteredCatalog() {
  return DEFAULT_CATALOG.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(browseFilters.search.toLowerCase()) ||
                          item.genre.toLowerCase().includes(browseFilters.search.toLowerCase());
    const matchesType = browseFilters.type === "all" || item.type === browseFilters.type;
    const matchesGenre = browseFilters.genre === "all" || item.genre === browseFilters.genre;
    const matchesRating = item.rating >= Number(browseFilters.minRating);
    return matchesSearch && matchesType && matchesGenre && matchesRating;
  }).sort((a, b) => {
    if (browseFilters.sort === "rating") return b.rating - a.rating;
    if (browseFilters.sort === "year") return b.year - a.year;
    return a.title.localeCompare(b.title);
  });
}

function renderBrowsePage() {
  const results = getFilteredCatalog();
  const genres = ["all", "Action RPG", "Action", "Sci-Fi", "Fantasy", "Cyberpunk"];

  return `
    <div class="section-header">
      <h1 class="section-title">Search &amp; Browse Catalog</h1>
      <span class="muted">${results.length} titles available</span>
    </div>

    <div class="filter-panel">
      <input type="text" id="browseSearchInput" placeholder="Filter by title or keyword..." value="${browseFilters.search}" />
      <div class="type-pills">
        ${["all", "game", "anime", "movie"].map(t => `
          <button class="pill-btn ${browseFilters.type === t ? "active" : ""}" data-filter-type="${t}">
            ${t === "all" ? "All Types" : t.charAt(0).toUpperCase() + t.slice(1) + (t === "anime" ? "" : "s")}
          </button>
        `).join("")}
      </div>
      <select id="browseGenreSelect">
        ${genres.map(g => `<option value="${g}" ${browseFilters.genre === g ? "selected" : ""}>${g === "all" ? "All Genres" : g}</option>`).join("")}
      </select>
      <select id="browseRatingSelect">
        <option value="0" ${browseFilters.minRating == 0 ? "selected" : ""}>Any Rating</option>
        <option value="4.7" ${browseFilters.minRating == 4.7 ? "selected" : ""}>★ 4.7 &amp; Up</option>
        <option value="4.8" ${browseFilters.minRating == 4.8 ? "selected" : ""}>★ 4.8 &amp; Up</option>
        <option value="4.9" ${browseFilters.minRating == 4.9 ? "selected" : ""}>★ 4.9 Only</option>
      </select>
      <select id="browseSortSelect">
        <option value="rating" ${browseFilters.sort === "rating" ? "selected" : ""}>Sort: Highest Rated</option>
        <option value="year" ${browseFilters.sort === "year" ? "selected" : ""}>Sort: Newest Release</option>
        <option value="title" ${browseFilters.sort === "title" ? "selected" : ""}>Sort: A–Z</option>
      </select>
    </div>

    <div class="cards-grid" id="browseResultsGrid">
      ${results.length ? results.map(item => renderMediaCard(item)).join("") : `
        <div class="panel-card" style="grid-column: 1 / -1; text-align:center;">
          <h3>No matching games, anime, or movies found.</h3>
          <p class="muted">Try clearing your search filter or selecting "All Types".</p>
        </div>
      `}
    </div>
  `;
}

function bindBrowseEvents() {
  document.getElementById("browseSearchInput")?.addEventListener("input", e => {
    browseFilters.search = e.target.value;
    renderCurrentPage();
  });
  document.querySelectorAll("[data-filter-type]").forEach(btn => {
    btn.addEventListener("click", () => {
      browseFilters.type = btn.getAttribute("data-filter-type");
      renderCurrentPage();
    });
  });
  document.getElementById("browseGenreSelect")?.addEventListener("change", e => {
    browseFilters.genre = e.target.value;
    renderCurrentPage();
  });
  document.getElementById("browseRatingSelect")?.addEventListener("change", e => {
    browseFilters.minRating = e.target.value;
    renderCurrentPage();
  });
  document.getElementById("browseSortSelect")?.addEventListener("change", e => {
    browseFilters.sort = e.target.value;
    renderCurrentPage();
  });
}

// 3. LOGIN / SIGN UP PAGE
let authMode = "login";

function renderAuthPage() {
  const isLogin = authMode === "login";
  return `
    <div class="auth-wrapper">
      <div class="auth-visual">
        <img src="assets/banners/auth_banner.svg" alt="Player Banner" />
        <div class="auth-visual-copy">
          <span class="hero-tagline">ONE ACCOUNT. ENDLESS WORLDS.</span>
          <h2 style="margin-top:8px;">Sync Your Saves, Watch Parties &amp; Simulcasts</h2>
          <p class="muted" style="margin-top:6px;">Access cloud game libraries, 4K anime streams, and cross-device progress with one unified Player ID.</p>
        </div>
      </div>

      <div class="auth-form-box">
        <div class="type-pills">
          <button class="pill-btn ${isLogin ? "active" : ""}" id="switchLoginBtn">Log In</button>
          <button class="pill-btn ${!isLogin ? "active" : ""}" id="switchSignupBtn">Sign Up</button>
        </div>

        <h2>${isLogin ? "Welcome Back, Player" : "Create Your Player ID"}</h2>
        <p class="muted">${isLogin ? "Enter your credentials to resume your session." : "Join millions of gamers and anime fans today."}</p>

        <form id="authForm" class="section-block">
          ${!isLogin ? `
            <div class="form-group">
              <label>Gamer / Streamer Tag</label>
              <input type="text" id="authUsername" class="form-control" placeholder="e.g. NeonSlayer" required />
            </div>
          ` : ""}
          <div class="form-group">
            <label>Email Address</label>
            <input type="email" id="authEmail" class="form-control" placeholder="you@player.gg" value="ace@player.gg" required />
          </div>
          <div class="form-group">
            <label>Password</label>
            <input type="password" id="authPassword" class="form-control" placeholder="••••••••" value="player2026" required minlength="6" />
          </div>
          ${isLogin ? `
            <div style="display:flex; justify-content:space-between; font-size:0.84rem;">
              <label><input type="checkbox" checked /> Keep me signed in</label>
              <a href="#auth" class="accent-cyan" onclick="event.preventDefault(); showToast('Password reset link sent to your email (Demo).')">Forgot password?</a>
            </div>
          ` : ""}
          <button type="submit" class="btn btn-primary" style="width:100%;">${isLogin ? "Sign In to Player" : "Create Account"}</button>
        </form>

        <div class="social-auth-row">
          <button class="btn btn-outline btn-sm" onclick="socialDemoLogin('Discord')">💬 Continue with Discord</button>
          <button class="btn btn-outline btn-sm" onclick="socialDemoLogin('Steam')">🎮 Continue with Steam</button>
        </div>
      </div>
    </div>
  `;
}

function bindAuthEvents() {
  document.getElementById("switchLoginBtn")?.addEventListener("click", () => {
    authMode = "login";
    renderCurrentPage();
  });
  document.getElementById("switchSignupBtn")?.addEventListener("click", () => {
    authMode = "signup";
    renderCurrentPage();
  });
  document.getElementById("authForm")?.addEventListener("submit", e => {
    e.preventDefault();
    const email = document.getElementById("authEmail").value.trim();
    const unameInput = document.getElementById("authUsername");
    const username = unameInput ? unameInput.value.trim() : email.split("@")[0];
    appState.user.loggedIn = true;
    appState.user.email = email;
    appState.user.username = username || "AcePlayer";
    saveState();
    showToast(`Signed in as ${appState.user.username}!`);
    navigateTo("home");
  });
}

function socialDemoLogin(provider) {
  appState.user.loggedIn = true;
  appState.user.username = `Ace_${provider}`;
  saveState();
  showToast(`Authenticated via ${provider} (Demo)!`);
  navigateTo("home");
}

// 4. GAME DETAIL PAGE
function renderGameDetailPage() {
  const game = getItemById(appState.selectedGameId);
  const activeDl = appState.downloads.find(d => d.gameId === game.id);
  const isInstalled = appState.completedDownloads.some(d => d.gameId === game.id);
  const isFav = appState.favorites.includes(game.id);
  const relatedGames = DEFAULT_CATALOG.filter(i => i.type === "game" && i.id !== game.id).slice(0, 3);

  let pct = 0;
  if (isInstalled) pct = 100;
  else if (activeDl) pct = Math.round((activeDl.downloadedGB / activeDl.totalGB) * 100);

  return `
    <section class="hero-banner" style="min-height:340px;">
      <img src="${game.banner || game.cover}" alt="${game.title}" class="hero-bg" />
      <div class="hero-overlay"></div>
      <div class="hero-content">
        <span class="hero-tagline">★ ${game.rating} • ${game.genre} • ${game.year}</span>
        <h1 class="hero-title">${game.title}</h1>
        <p class="hero-desc">${game.description}</p>
        <div class="hero-actions">
          <button class="btn btn-primary" onclick="queueGameDownload('${game.id}')">
            ${isInstalled ? "✓ Installed — Launch Game" : activeDl ? `⬇ Downloading (${pct}%)` : `⬇ Download (${game.sizeGB} GB)`}
          </button>
          <button class="btn btn-outline" onclick="toggleFavorite('${game.id}')">
            ${isFav ? "♥ Favorited" : "♡ Add to Favorites"}
          </button>
          <button class="btn btn-cyan" onclick="navigateTo('downloads')">Open Download Manager</button>
        </div>
      </div>
    </section>

    <div class="detail-layout">
      <div class="panel-card">
        <h3>Screenshots Gallery</h3>
        <div class="screenshots-row">
          ${(game.screenshots || [game.cover]).map(src => `<img src="${src}" alt="${game.title} screenshot" />`).join("")}
        </div>

        <h3 style="margin-top:8px;">Live Installation &amp; Download Status</h3>
        <div class="panel-card" style="background:var(--bg-primary);">
          <div style="display:flex; justify-content:space-between; font-size:0.9rem;">
            <span>Status: <strong class="accent-cyan">${isInstalled ? "Installed & Ready" : activeDl ? activeDl.status.toUpperCase() : "Not Downloaded"}</strong></span>
            <span>${isInstalled ? game.sizeGB : activeDl ? activeDl.downloadedGB.toFixed(1) : "0.0"} / ${game.sizeGB} GB (${pct}%)</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${pct}%"></div>
          </div>
        </div>
      </div>

      <div class="panel-card">
        <h3>PC System Requirements</h3>
        <div class="setting-row"><span class="muted">OS</span><strong>${game.reqs?.os || "Windows 11 64-bit"}</strong></div>
        <div class="setting-row"><span class="muted">Processor</span><strong>${game.reqs?.cpu || "Ryzen 7 / Core i7"}</strong></div>
        <div class="setting-row"><span class="muted">Memory</span><strong>${game.reqs?.ram || "16 GB RAM"}</strong></div>
        <div class="setting-row"><span class="muted">Graphics</span><strong>${game.reqs?.gpu || "RTX 4070"}</strong></div>
        <div class="setting-row"><span class="muted">Storage</span><strong>${game.reqs?.storage || game.sizeGB + " GB SSD"}</strong></div>
      </div>
    </div>

    <section class="section-block">
      <h2 class="section-title">Related Games</h2>
      <div class="cards-grid-3">
        ${relatedGames.map(g => renderMediaCard(g)).join("")}
      </div>
    </section>
  `;
}

// 5. ANIME / MOVIE DETAIL PAGE
function renderAnimeDetailPage() {
  const media = getItemById(appState.selectedMediaId);
  const isFav = appState.favorites.includes(media.id);
  const inWatchlist = appState.watchlist.includes(media.id);
  const linkedGame = media.relatedGameId ? getItemById(media.relatedGameId) : null;
  const relatedMedia = DEFAULT_CATALOG.filter(i => i.type !== "game" && i.id !== media.id).slice(0, 3);

  return `
    <section class="hero-banner" style="min-height:340px;">
      <img src="${media.banner || media.cover}" alt="${media.title}" class="hero-bg" />
      <div class="hero-overlay"></div>
      <div class="hero-content">
        <span class="hero-tagline">★ ${media.rating} • ${media.genre} • ${media.year}</span>
        <h1 class="hero-title">${media.title}</h1>
        <p class="hero-desc">${media.description}</p>
        <div class="hero-actions">
          <button class="btn btn-primary" onclick="startWatchingMedia('${media.id}', ${media.episodes ? media.episodes[0].num : 1})">▶ Watch Now</button>
          <button class="btn btn-cyan" onclick="toggleWatchlist('${media.id}')">
            ${inWatchlist ? "✓ In Watchlist" : "+ Watchlist"}
          </button>
          <button class="btn btn-outline" onclick="toggleFavorite('${media.id}')">
            ${isFav ? "♥ Favorited" : "♡ Favorite"}
          </button>
        </div>
      </div>
    </section>

    <div class="detail-layout">
      <div class="panel-card">
        <h3>${media.type === "anime" ? `Episodes (${media.episodesCount} Total)` : "Feature Film Stream"}</h3>
        ${media.episodes ? `
          <div class="episode-list">
            ${media.episodes.map(ep => `
              <div class="episode-row" onclick="startWatchingMedia('${media.id}', ${ep.num})">
                <div>
                  <strong>Episode ${ep.num}: ${ep.title}</strong>
                  <div class="muted" style="font-size:0.82rem;">1080p60 • Sub &amp; Dub Available</div>
                </div>
                <span class="accent-cyan">▶ ${ep.duration}</span>
              </div>
            `).join("")}
          </div>
        ` : `
          <div class="episode-row" onclick="startWatchingMedia('${media.id}', 1)">
            <div>
              <strong>Full Theatrical Cut — ${media.title}</strong>
              <div class="muted" style="font-size:0.82rem;">4K HDR • Dolby Atmos • ${media.duration}</div>
            </div>
            <span class="btn btn-sm btn-primary">▶ Play Movie</span>
          </div>
        `}
      </div>

      ${linkedGame ? `
        <div class="panel-card">
          <span class="hero-tagline">IF YOU LIKE THIS, TRY THIS</span>
          <h3>Play ${linkedGame.title}</h3>
          <img src="${linkedGame.cover}" alt="${linkedGame.title}" style="border-radius:12px;" />
          <p class="muted" style="font-size:0.9rem;">${media.crossoverReason}</p>
          <button class="btn btn-purple btn-primary" onclick="navigateTo('game-detail', '${linkedGame.id}')">🎮 View Game &amp; Download</button>
        </div>
      ` : ""}
    </div>

    <section class="section-block">
      <h2 class="section-title">Related Anime &amp; Movies</h2>
      <div class="cards-grid-3">
        ${relatedMedia.map(m => renderMediaCard(m)).join("")}
      </div>
    </section>
  `;
}

function toggleFavorite(id) {
  const idx = appState.favorites.indexOf(id);
  if (idx >= 0) {
    appState.favorites.splice(idx, 1);
    showToast("Removed from Favorites");
  } else {
    appState.favorites.push(id);
    showToast("Added to Favorites ♥");
  }
  saveState();
  renderCurrentPage();
}

function toggleWatchlist(id) {
  const idx = appState.watchlist.indexOf(id);
  if (idx >= 0) {
    appState.watchlist.splice(idx, 1);
    showToast("Removed from Watchlist");
  } else {
    appState.watchlist.push(id);
    showToast("Saved to Watchlist ✓");
  }
  saveState();
  renderCurrentPage();
}
