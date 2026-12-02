// Player Download Manager & Live Progress Simulator
function queueGameDownload(gameId) {
  const game = getItemById(gameId);
  if (appState.completedDownloads.some(d => d.gameId === gameId)) {
    showToast(`Launching ${game.title}... (Simulated PC Client)`);
    return;
  }
  const existing = appState.downloads.find(d => d.gameId === gameId);
  if (existing) {
    existing.status = "downloading";
    existing.speedMBs = 82.5;
    saveState();
    showToast(`Resumed ${game.title} download.`);
    renderCurrentPage();
    return;
  }
  appState.downloads.unshift({
    id: "dl-" + Date.now(),
    gameId: game.id,
    title: game.title,
    cover: game.cover,
    totalGB: game.sizeGB,
    downloadedGB: 0.5,
    speedMBs: 78.4,
    status: "downloading"
  });
  saveState();
  showToast(`Added ${game.title} to Download Queue!`);
  renderCurrentPage();
}

function toggleDownloadPause(dlId) {
  const item = appState.downloads.find(d => d.id === dlId);
  if (!item) return;
  if (item.status === "downloading") {
    item.status = "paused";
    item.speedMBs = 0;
    showToast(`Paused ${item.title}`);
  } else {
    item.status = "downloading";
    item.speedMBs = 85.0;
    showToast(`Resumed ${item.title}`);
  }
  saveState();
  renderCurrentPage();
}

function cancelDownload(dlId) {
  const idx = appState.downloads.findIndex(d => d.id === dlId);
  if (idx >= 0) {
    const removed = appState.downloads.splice(idx, 1)[0];
    saveState();
    showToast(`Cancelled ${removed.title}`);
    renderCurrentPage();
  }
}

function renderDownloadsPage() {
  const totalStorage = 1000;
  const usedStorage = 412 + appState.completedDownloads.reduce((acc, d) => acc + d.totalGB, 0);
  const freeStorage = (totalStorage - usedStorage).toFixed(1);
  const usedPct = Math.min(95, Math.round((usedStorage / totalStorage) * 100));

  return `
    <div class="section-header">
      <h1 class="section-title">Download Manager</h1>
      <span class="muted">Install Path: ${appState.settings.downloadPath}</span>
    </div>

    <div class="storage-bar-card">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
        <strong>NVMe Game Drive (D:)</strong>
        <span class="accent-cyan"><strong>${freeStorage} GB Free</strong> of ${totalStorage} GB</span>
      </div>
      <div class="progress-track" style="height:10px;">
        <div class="progress-fill" style="width:${usedPct}%"></div>
      </div>
      <div style="display:flex; justify-content:space-between; font-size:0.84rem;" class="muted">
        <span>Bandwidth Limit: ${appState.settings.bandwidthLimit}</span>
        <span>Auto-Pause During Stream: ${appState.settings.autoPauseOnStream ? "Enabled" : "Off"}</span>
      </div>
    </div>

    <section class="section-block">
      <h2 class="section-title">Active &amp; Queued Downloads (${appState.downloads.length})</h2>
      ${appState.downloads.length ? appState.downloads.map(dl => {
        const pct = Math.min(100, Math.round((dl.downloadedGB / dl.totalGB) * 100));
        const remGB = Math.max(0, dl.totalGB - dl.downloadedGB);
        const etaMin = dl.speedMBs > 0 ? Math.max(1, Math.ceil((remGB * 1024) / dl.speedMBs / 60)) : "—";
        return `
          <div class="download-item">
            <img src="${dl.cover}" alt="${dl.title}" />
            <div style="display:flex; flex-direction:column; gap:6px;">
              <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:6px;">
                <strong>${dl.title}</strong>
                <span class="accent-cyan">${dl.status === "downloading" ? `${dl.speedMBs.toFixed(1)} MB/s • ~${etaMin} min left` : dl.status.toUpperCase()}</span>
              </div>
              <div class="progress-track">
                <div class="progress-fill" style="width:${pct}%"></div>
              </div>
              <small class="muted">${dl.downloadedGB.toFixed(1)} GB / ${dl.totalGB} GB (${pct}%)</small>
            </div>
            <div style="display:flex; gap:8px;">
              <button class="btn btn-sm btn-outline" onclick="toggleDownloadPause('${dl.id}')">
                ${dl.status === "downloading" ? "⏸ Pause" : "▶ Resume"}
              </button>
              <button class="btn btn-sm btn-danger" onclick="cancelDownload('${dl.id}')">✕ Cancel</button>
            </div>
          </div>
        `;
      }).join("") : `<div class="panel-card"><p class="muted">No active downloads. Visit any Game Detail page to queue a download.</p></div>`}
    </section>

    <section class="section-block">
      <h2 class="section-title">Completed Installations (${appState.completedDownloads.length})</h2>
      <div class="cards-grid-3">
        ${appState.completedDownloads.map(c => `
          <div class="panel-card">
            <img src="${c.cover}" alt="${c.title}" style="border-radius:8px; aspect-ratio:16/9; object-fit:cover;" />
            <h4>${c.title}</h4>
            <small class="muted">${c.totalGB} GB • Installed ${c.installedDate}</small>
            <button class="btn btn-sm btn-primary" onclick="showToast('Launching ${c.title}...')">▶ Play Now</button>
          </div>
        `).join("")}
      </div>
    </section>
  `;
}

// Background Download Ticker (Runs every 2 seconds)
setInterval(() => {
  let changed = false;
  let primaryPct = null;

  appState.downloads.forEach((dl, idx) => {
    if (dl.status === "downloading") {
      dl.downloadedGB = Math.min(dl.totalGB, dl.downloadedGB + 0.35);
      dl.speedMBs = 76 + Math.random() * 18;
      changed = true;
      const pct = Math.round((dl.downloadedGB / dl.totalGB) * 100);
      if (primaryPct === null) primaryPct = pct;

      if (dl.downloadedGB >= dl.totalGB) {
        appState.completedDownloads.unshift({
          id: "done-" + Date.now(),
          gameId: dl.gameId,
          title: dl.title,
          cover: dl.cover,
          totalGB: dl.totalGB,
          installedDate: "Just now"
        });
        appState.downloads.splice(idx, 1);
        showToast(`Download Complete: ${dl.title}!`);
      }
    }
  });

  const miniIndicator = document.getElementById("miniDlIndicator");
  if (miniIndicator) {
    miniIndicator.textContent = primaryPct !== null ? `⬇ ${primaryPct}%` : "✓ Idle";
  }

  if (changed) {
    saveState();
    if (currentRoute === "downloads" || currentRoute === "game-detail") {
      renderCurrentPage();
    }
  }
}, 2000);
