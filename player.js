// Player Video Player, Watch Party & Floating Mini-Player Controller
function startWatchingMedia(mediaId, epNum = 1) {
  appState.selectedMediaId = mediaId;
  appState.selectedEpisode = epNum;
  appState.miniPlayer.visible = true;
  appState.miniPlayer.playing = true;
  saveState();
  updateMiniPlayerUI();
  navigateTo("player");
}

function renderPlayerPage() {
  const media = getItemById(appState.selectedMediaId);
  const episodes = media.episodes || [{ num: 1, title: "Full Feature Stream", duration: media.duration || "2h 10m" }];
  const currentEp = episodes.find(e => e.num === appState.selectedEpisode) || episodes[0];

  return `
    <div class="section-header">
      <div>
        <h1 class="section-title">${media.title} — ${media.type === "anime" ? `Episode ${currentEp.num}: ${currentEp.title}` : currentEp.title}</h1>
        <p class="muted">Streaming in ${appState.settings.defaultQuality} • Subtitles: ${appState.settings.subtitleLang}</p>
      </div>
      <div style="display:flex; gap:8px;">
        <button class="btn btn-sm btn-outline" onclick="openItemDetail('${media.id}')">ℹ Details</button>
        <button class="btn btn-sm btn-cyan" onclick="popOutMiniPlayer()">🗗 Pop-Out Mini-Player</button>
      </div>
    </div>

    <div class="player-workspace">
      <div class="video-container" id="videoContainer">
        <div class="video-screen" id="videoScreen">
          <video id="mainVideoElement" poster="${media.banner || media.cover}" playsinline loop>
            <source src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4" type="video/mp4" />
          </video>
          <div class="subtitle-overlay" id="subtitleBox">
            [Subtitles: ${appState.settings.subtitleLang}] "The lunar barrier is breaking—hold the vanguard!"
          </div>
        </div>

        <div class="player-controls-bar">
          <input type="range" id="videoSeekBar" min="0" max="100" value="${appState.miniPlayer.progress}" style="width:100%; accent-color:#06b6d4;" />
          <div class="controls-row">
            <div class="controls-left">
              <button class="btn btn-sm btn-primary" id="playerPlayPauseBtn">▶ Play</button>
              <button class="btn btn-sm btn-outline" onclick="switchEpisode(-1)">⏮ Prev</button>
              <button class="btn btn-sm btn-outline" onclick="switchEpisode(1)">⏭ Next</button>
              <label style="display:flex; align-items:center; gap:6px; font-size:0.82rem;">
                🔊 <input type="range" id="playerVolumeSlider" min="0" max="100" value="80" style="width:70px;" />
              </label>
            </div>
            <div class="controls-right">
              <select id="playerSubtitleSelect" class="form-control" style="padding:6px 10px; font-size:0.82rem;">
                <option value="English (CC)">Sub: English</option>
                <option value="Japanese">Sub: Japanese</option>
                <option value="Spanish">Sub: Spanish</option>
                <option value="Off">Sub: Off</option>
              </select>
              <select id="playerQualitySelect" class="form-control" style="padding:6px 10px; font-size:0.82rem;">
                <option value="1080p60">1080p60 HD</option>
                <option value="4K HDR">4K HDR</option>
                <option value="720p">720p Data Saver</option>
              </select>
              <button class="btn btn-sm btn-outline" id="playerFullscreenBtn">⛶ Fullscreen</button>
            </div>
          </div>
        </div>

        <div style="padding:16px; border-top:1px solid var(--border-gray);">
          <h4 style="margin-bottom:8px;">Episode Selector</h4>
          <div style="display:flex; flex-wrap:wrap; gap:8px;">
            ${episodes.map(ep => `
              <button class="pill-btn ${ep.num === currentEp.num ? "active" : ""}" onclick="startWatchingMedia('${media.id}', ${ep.num})">
                Ep ${ep.num}: ${ep.title}
              </button>
            `).join("")}
          </div>
        </div>
      </div>

      <!-- Integrated Watch Party Panel -->
      <aside class="watch-party-panel">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <div>
            <span class="hero-tagline" style="font-size:0.7rem;">● LIVE WATCH PARTY</span>
            <h3 style="margin-top:4px;">${appState.watchParty.roomName}</h3>
          </div>
          <button class="btn btn-sm btn-cyan" onclick="inviteWatchPartyFriend()">+ Invite</button>
        </div>

        <div class="party-avatars">
          ${appState.watchParty.participants.map(p => `<span class="party-user-tag">● ${p}</span>`).join("")}
        </div>

        <div style="display:flex; gap:8px;">
          <button class="btn btn-sm btn-outline" style="flex:1;" onclick="syncPartyPlayback()">🔄 Sync Playback</button>
          <button class="btn btn-sm btn-outline" style="flex:1;" onclick="createNewWatchParty()">✨ New Room</button>
        </div>

        <div class="chat-feed" id="watchPartyChatFeed">
          ${appState.watchParty.messages.map(m => `
            <div class="chat-msg"><strong>${m.user}:</strong> <span>${m.text}</span></div>
          `).join("")}
        </div>

        <form class="chat-input-row" id="watchPartyChatForm">
          <input type="text" id="watchPartyMsgInput" placeholder="Send message to party..." required />
          <button type="submit" class="btn btn-sm btn-primary">Send</button>
        </form>
      </aside>
    </div>
  `;
}

function initPlayerControls() {
  const video = document.getElementById("mainVideoElement");
  const playBtn = document.getElementById("playerPlayPauseBtn");
  const seekBar = document.getElementById("videoSeekBar");
  const volSlider = document.getElementById("playerVolumeSlider");
  const subSelect = document.getElementById("playerSubtitleSelect");
  const subBox = document.getElementById("subtitleBox");
  const qualSelect = document.getElementById("playerQualitySelect");
  const fsBtn = document.getElementById("playerFullscreenBtn");
  const chatForm = document.getElementById("watchPartyChatForm");

  if (!video || !playBtn) return;

  playBtn.addEventListener("click", () => {
    if (video.paused) {
      video.play().catch(() => {});
      playBtn.textContent = "⏸ Pause";
      appState.miniPlayer.playing = true;
    } else {
      video.pause();
      playBtn.textContent = "▶ Play";
      appState.miniPlayer.playing = false;
    }
    saveState();
    updateMiniPlayerUI();
  });

  video.addEventListener("timeupdate", () => {
    if (video.duration) {
      const pct = Math.round((video.currentTime / video.duration) * 100);
      seekBar.value = pct;
      appState.miniPlayer.progress = pct;
      updateMiniPlayerUI();
    }
  });

  seekBar?.addEventListener("input", () => {
    if (video.duration) {
      video.currentTime = (seekBar.value / 100) * video.duration;
    }
    appState.miniPlayer.progress = Number(seekBar.value);
    updateMiniPlayerUI();
  });

  volSlider?.addEventListener("input", () => {
    video.volume = volSlider.value / 100;
  });

  subSelect?.addEventListener("change", () => {
    if (subSelect.value === "Off") {
      subBox.style.display = "none";
    } else {
      subBox.style.display = "block";
      subBox.textContent = `[Subtitles: ${subSelect.value}] "The lunar barrier is breaking—hold the vanguard!"`;
    }
  });

  qualSelect?.addEventListener("change", () => {
    showToast(`Switched stream quality to ${qualSelect.value}`);
  });

  fsBtn?.addEventListener("click", () => {
    const container = document.getElementById("videoScreen");
    if (container?.requestFullscreen) container.requestFullscreen().catch(() => {});
  });

  chatForm?.addEventListener("submit", e => {
    e.preventDefault();
    const input = document.getElementById("watchPartyMsgInput");
    const text = input.value.trim();
    if (!text) return;
    appState.watchParty.messages.push({ user: appState.user.username, text });
    saveState();
    input.value = "";
    const feed = document.getElementById("watchPartyChatFeed");
    if (feed) {
      feed.innerHTML = appState.watchParty.messages.map(m => `<div class="chat-msg"><strong>${m.user}:</strong> <span>${m.text}</span></div>`).join("");
      feed.scrollTop = feed.scrollHeight;
    }
  });
}

function switchEpisode(delta) {
  const media = getItemById(appState.selectedMediaId);
  if (!media.episodes) return;
  const idx = media.episodes.findIndex(e => e.num === appState.selectedEpisode);
  const next = media.episodes[idx + delta];
  if (next) {
    startWatchingMedia(media.id, next.num);
  } else {
    showToast("No more episodes in that direction.");
  }
}

function inviteWatchPartyFriend() {
  const guestNames = ["Ryuji_X", "NovaSpark", "MikoChan", "CyberValkyrie"];
  const pick = guestNames[Math.floor(Math.random() * guestNames.length)];
  if (!appState.watchParty.participants.includes(pick)) {
    appState.watchParty.participants.push(pick);
    appState.watchParty.messages.push({ user: "System", text: `${pick} joined the Watch Party!` });
    saveState();
    renderCurrentPage();
  }
  showToast(`Invite link copied! ${pick} joined the room.`);
}

function syncPartyPlayback() {
  appState.watchParty.messages.push({ user: "System", text: `${appState.user.username} synced playback for all participants.` });
  saveState();
  renderCurrentPage();
  showToast("All Watch Party members synced!");
}

function createNewWatchParty() {
  const roomNum = Math.floor(10 + Math.random() * 89);
  appState.watchParty.roomName = `Cyber Lounge #${roomNum}`;
  appState.watchParty.messages = [{ user: "System", text: `Created room ${appState.watchParty.roomName}` }];
  saveState();
  renderCurrentPage();
  showToast(`Created ${appState.watchParty.roomName}`);
}

function popOutMiniPlayer() {
  appState.miniPlayer.visible = true;
  appState.miniPlayer.minimized = false;
  saveState();
  updateMiniPlayerUI();
  showToast("Mini-player pinned while you browse!");
}

function updateMiniPlayerUI() {
  const mini = document.getElementById("floatingMiniPlayer");
  if (!mini) return;
  const media = getItemById(appState.selectedMediaId);
  const cover = document.getElementById("miniCoverImg");
  const title = document.getElementById("miniTitle");
  const sub = document.getElementById("miniSubtitle");
  const fill = document.getElementById("miniProgressFill");
  const playBtn = document.getElementById("miniPlayPauseBtn");

  if (cover) cover.src = media.cover;
  if (title) title.textContent = `${media.title} ${media.type === "anime" ? "— Ep. " + appState.selectedEpisode : ""}`;
  if (sub) sub.textContent = `${appState.settings.defaultQuality} • Watch Party (${appState.watchParty.participants.length})`;
  if (fill) fill.style.width = `${appState.miniPlayer.progress}%`;
  if (playBtn) playBtn.textContent = appState.miniPlayer.playing ? "⏸" : "▶";

  mini.classList.toggle("hidden", !appState.miniPlayer.visible);
  mini.classList.toggle("minimized", appState.miniPlayer.minimized);
}
