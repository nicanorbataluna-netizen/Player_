// Player Community Hub, Open Watch Parties & Discussion Boards
function renderCommunityPage() {
  const openRooms = [
    { id: "rm-1", name: appState.watchParty.roomName, media: "Moonfall Academy • Ep. 12", members: appState.watchParty.participants.length },
    { id: "rm-2", name: "Cyber Ronin Lore & Chill", media: "Blade of Zero • Ep. 3", members: 7 },
    { id: "rm-3", name: "Midnight Sci-Fi Movie Club", media: "Eclipse Protocol (4K)", members: 12 }
  ];

  const friendsActivity = [
    { user: "Kira_VT", action: "is watching Moonfall Academy Ep. 12", time: "Live now" },
    { user: "ZeroTwo99", action: "unlocked 'Ghost in the Machine' in Neon Drift", time: "14m ago" },
    { user: "ShadowByte", action: "reviewed Neon Requiem (★ 4.9)", time: "1h ago" }
  ];

  return `
    <div class="section-header">
      <h1 class="section-title">Community Hub</h1>
      <button class="btn btn-primary" onclick="createPartyAndGo()">+ Create Watch Party</button>
    </div>

    <div class="community-grid">
      <div class="section-block">
        <div class="panel-card">
          <h3>Open Watch Party Rooms</h3>
          ${openRooms.map(r => `
            <div class="episode-row">
              <div>
                <strong>${r.name}</strong>
                <div class="muted" style="font-size:0.84rem;">Watching: ${r.media} • ${r.members} online</div>
              </div>
              <button class="btn btn-sm btn-cyan" onclick="joinCommunityParty('${r.name}')">Join Room</button>
            </div>
          `).join("")}
        </div>

        <div class="panel-card">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <h3>Game &amp; Anime Discussion Boards</h3>
            <button class="btn btn-sm btn-outline" onclick="postNewCommunityThread()">+ New Post</button>
          </div>
          ${appState.threads.map(t => `
            <div class="forum-thread">
              <div style="display:flex; justify-content:space-between; font-size:0.78rem;">
                <span class="accent-cyan"><strong>[${t.board}]</strong> by ${t.author}</span>
                <span class="muted">💬 ${t.replies} • ▲ ${t.likes}</span>
              </div>
              <h4>${t.title}</h4>
              <p class="muted" style="font-size:0.88rem;">${t.snippet}</p>
            </div>
          `).join("")}
        </div>
      </div>

      <aside class="section-block">
        <div class="panel-card">
          <h3>Friends Activity Feed</h3>
          ${friendsActivity.map(f => `
            <div class="setting-row" style="flex-direction:column; align-items:flex-start;">
              <div><strong class="accent-purple">${f.user}</strong> ${f.action}</div>
              <small class="muted">${f.time}</small>
            </div>
          `).join("")}
        </div>

        <div class="panel-card">
          <h3>Featured User Review</h3>
          <p class="muted">"Player's Watch Party sync + seamless transition from Moonfall Academy into Aether Chronicles makes it my daily hub."</p>
          <small class="accent-cyan">— Kira_VT • Verified Player</small>
        </div>
      </aside>
    </div>
  `;
}

function joinCommunityParty(roomName) {
  appState.watchParty.roomName = roomName;
  if (!appState.watchParty.participants.includes(appState.user.username)) {
    appState.watchParty.participants.push(appState.user.username);
  }
  saveState();
  showToast(`Joined ${roomName}!`);
  navigateTo("player");
}

function createPartyAndGo() {
  createNewWatchParty();
  navigateTo("player");
}

function postNewCommunityThread() {
  appState.threads.unshift({
    id: "th-" + Date.now(),
    board: "Games",
    title: "Looking for co-op squad for Neon Drift Midnight Raid!",
    author: appState.user.username,
    replies: 1,
    likes: 5,
    snippet: "Drop your Player ID below if you're running Tier 4 cyberware tonight."
  });
  saveState();
  renderCurrentPage();
  showToast("Posted new topic to Community Board!");
}
