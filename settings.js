// Player Settings, Profile Page & Global Shell Initialization
function renderSettingsPage() {
  const s = appState.settings;
  return `
    <div class="section-header">
      <h1 class="section-title">Platform Settings</h1>
      <button class="btn btn-primary" id="saveSettingsBtn">💾 Save Settings</button>
    </div>

    <div class="settings-grid">
      <div class="panel-card">
        <h3>Downloads &amp; Storage</h3>
        <div class="form-group">
          <label>Default Download Location</label>
          <input type="text" id="setDownloadPath" class="form-control" value="${s.downloadPath}" />
        </div>
        <div class="form-group">
          <label>Bandwidth Limit</label>
          <select id="setBandwidthLimit" class="form-control">
            ${["Unlimited", "100 MB/s", "50 MB/s", "20 MB/s"].map(opt => `<option value="${opt}" ${s.bandwidthLimit === opt ? "selected" : ""}>${opt}</option>`).join("")}
          </select>
        </div>
        <div class="setting-row">
          <span>Auto-pause downloads while streaming</span>
          <input type="checkbox" id="setAutoPause" ${s.autoPauseOnStream ? "checked" : ""} />
        </div>
      </div>

      <div class="panel-card">
        <h3>Video &amp; Subtitles</h3>
        <div class="form-group">
          <label>Default Video Quality</label>
          <select id="setDefaultQuality" class="form-control">
            ${["4K HDR", "1080p60", "720p", "Auto"].map(opt => `<option value="${opt}" ${s.defaultQuality === opt ? "selected" : ""}>${opt}</option>`).join("")}
          </select>
        </div>
        <div class="form-group">
          <label>Preferred Subtitle Language</label>
          <select id="setSubtitleLang" class="form-control">
            ${["English (CC)", "Japanese", "Spanish", "Korean"].map(opt => `<option value="${opt}" ${s.subtitleLang === opt ? "selected" : ""}>${opt}</option>`).join("")}
          </select>
        </div>
        <div class="form-group">
          <label>Subtitle Appearance Style</label>
          <select id="setSubtitleStyle" class="form-control">
            ${["Neon Cyan Glow", "Classic White Box", "Minimal Translucent"].map(opt => `<option value="${opt}" ${s.subtitleStyle === opt ? "selected" : ""}>${opt}</option>`).join("")}
          </select>
        </div>
      </div>

      <div class="panel-card">
        <h3>Notifications</h3>
        <div class="setting-row">
          <span>Watch Party invites &amp; friend alerts</span>
          <input type="checkbox" id="setNotifyParty" ${s.notifyWatchParty ? "checked" : ""} />
        </div>
        <div class="setting-row">
          <span>Game download completion alerts</span>
          <input type="checkbox" id="setNotifyDownloads" ${s.notifyDownloads ? "checked" : ""} />
        </div>
      </div>

      <div class="panel-card">
        <h3>Account &amp; Privacy</h3>
        <div class="form-group">
          <label>Display Username</label>
          <input type="text" id="setUsername" class="form-control" value="${appState.user.username}" />
        </div>
        <div class="form-group">
          <label>Activity &amp; Watchlist Visibility</label>
          <select id="setPrivacy" class="form-control">
            ${["Public", "Friends & Party", "Private"].map(opt => `<option value="${opt}" ${s.profileVisibility === opt ? "selected" : ""}>${opt}</option>`).join("")}
          </select>
        </div>
      </div>
    </div>
  `;
}

function bindSettingsEvents() {
  document.getElementById("saveSettingsBtn")?.addEventListener("click", () => {
    appState.settings.downloadPath = document.getElementById("setDownloadPath").value;
    appState.settings.bandwidthLimit = document.getElementById("setBandwidthLimit").value;
    appState.settings.autoPauseOnStream = document.getElementById("setAutoPause").checked;
    appState.settings.defaultQuality = document.getElementById("setDefaultQuality").value;
    appState.settings.subtitleLang = document.getElementById("setSubtitleLang").value;
    appState.settings.subtitleStyle = document.getElementById("setSubtitleStyle").value;
    appState.settings.notifyWatchParty = document.getElementById("setNotifyParty").checked;
    appState.settings.notifyDownloads = document.getElementById("setNotifyDownloads").checked;
    appState.settings.profileVisibility = document.getElementById("setPrivacy").value;
    appState.user.username = document.getElementById("setUsername").value.trim() || appState.user.username;

    saveState();
    updateMiniPlayerUI();
    showToast("Settings saved to Local Storage ✓");
  });
}

// 10. PROFILE PAGE
function renderProfilePage() {
  const watchlistItems = appState.watchlist.map(id => getItemById(id));
  const favGames = appState.favorites.map(id => getItemById(id)).filter(i => i.type === "game");
  const favAnime = appState.favorites.map(id => getItemById(id)).filter(i => i.type !== "game");

  const achievements = [
    { icon: "⚡", title: "Nightrunner Legend", desc: "Completed 10 midnight raids in Neon Drift" },
    { icon: "🌙", title: "Lunaria Scholar", desc: "Watched 20+ episodes in Watch Parties" },
    { icon: "🚀", title: "Day-One Pioneer", desc: "Early Player Pro member" }
  ];

  return `
    <div class="profile-banner-card">
      <div class="profile-identity">
        <img src="assets/images/avatar_user.svg" alt="User Avatar" />
        <div>
          <span class="hero-tagline">LEVEL ${appState.user.level} PRO MEMBER</span>
          <h1 style="margin-top:6px;">${appState.user.username}</h1>
          <p class="muted">${appState.user.bio}</p>
        </div>
      </div>

      <div class="stats-strip">
        <div class="stat-box"><strong>${favGames.length}</strong><small class="muted">Fav Games</small></div>
        <div class="stat-box"><strong>${watchlistItems.length}</strong><small class="muted">Watchlist</small></div>
        <div class="stat-box"><strong>148h</strong><small class="muted">Play &amp; Watch</small></div>
      </div>
    </div>

    <section class="section-block">
      <h2 class="section-title">Achievements</h2>
      <div class="cards-grid-3">
        ${achievements.map(a => `
          <div class="panel-card">
            <div style="font-size:1.8rem;">${a.icon}</div>
            <h4>${a.title}</h4>
            <p class="muted" style="font-size:0.86rem;">${a.desc}</p>
          </div>
        `).join("")}
      </div>
    </section>

    <section class="section-block">
      <h2 class="section-title">My Watchlist</h2>
      <div class="cards-grid-3">
        ${watchlistItems.map(item => renderMediaCard(item)).join("")}
      </div>
    </section>

    <section class="section-block">
      <h2 class="section-title">Favorite Games</h2>
      <div class="cards-grid-3">
        ${favGames.length ? favGames.map(item => renderMediaCard(item)).join("") : `<p class="muted">No favorite games yet.</p>`}
      </div>
    </section>

    <section class="section-block">
      <h2 class="section-title">Favorite Anime &amp; Recently Watched</h2>
      <div class="cards-grid-3">
        ${favAnime.length ? favAnime.map(item => renderMediaCard(item)).join("") : `<p class="muted">No favorite anime yet.</p>`}
      </div>
    </section>
  `;
}

// Global Initialization on DOMContentLoaded
document.addEventListener("DOMContentLoaded", () => {
  updateGlobalBadges();
  updateMiniPlayerUI();

  // Route links
  document.querySelectorAll("[data-route]").forEach(el => {
    el.addEventListener("click", e => {
      e.preventDefault();
      navigateTo(el.getAttribute("data-route"));
    });
  });

  // Global search bar redirects to Browse with live query
  document.getElementById("globalSearchInput")?.addEventListener("input", e => {
    browseFilters.search = e.target.value;
    if (currentRoute !== "browse") {
      navigateTo("browse");
    } else {
      renderCurrentPage();
    }
  });

  // Mobile Drawer Controls
  document.getElementById("mobileMenuBtn")?.addEventListener("click", () => {
    document.getElementById("mobileDrawer")?.classList.add("open");
  });
  document.getElementById("closeDrawerBtn")?.addEventListener("click", () => {
    document.getElementById("mobileDrawer")?.classList.remove("open");
  });

  // 1440px Desktop vs 390px Mobile Frame Preview Switcher
  document.querySelectorAll(".frame-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".frame-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const mode = btn.getAttribute("data-frame");
      document.body.classList.remove("preview-1440", "preview-390");
      if (mode === "1440") document.body.classList.add("preview-1440");
      if (mode === "390") document.body.classList.add("preview-390");
      showToast(`Viewport Frame: ${mode === "auto" ? "Auto Responsive" : mode + "px"}`);
    });
  });

  // Floating Mini-Player Controls
  document.getElementById("miniExpandBtn")?.addEventListener("click", () => navigateTo("player"));
  document.getElementById("miniPlayerBody")?.addEventListener("click", () => navigateTo("player"));
  document.getElementById("miniMinimizeBtn")?.addEventListener("click", () => {
    appState.miniPlayer.minimized = !appState.miniPlayer.minimized;
    saveState();
    updateMiniPlayerUI();
  });
  document.getElementById("miniCloseBtn")?.addEventListener("click", () => {
    appState.miniPlayer.visible = false;
    saveState();
    updateMiniPlayerUI();
  });
  document.getElementById("miniPlayPauseBtn")?.addEventListener("click", () => {
    appState.miniPlayer.playing = !appState.miniPlayer.playing;
    saveState();
    updateMiniPlayerUI();
  });
  document.getElementById("miniPrevBtn")?.addEventListener("click", () => switchEpisode(-1));
  document.getElementById("miniNextBtn")?.addEventListener("click", () => switchEpisode(1));

  // Initial Route
  navigateTo("home");
});
