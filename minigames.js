// Web Audio Sound Synthesizer & Integrated Scratch Mini-Games

class SoundManager {
  constructor() {
    this.muted = false;
    this.ctx = null;
  }

  ensureCtx() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  tone(freq, duration = 0.12, type = "sine", gainVal = 0.12, delay = 0) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this.tone(540, 0.06, "triangle", 0.07);
  }

  playCorrect(streak = 1) {
    const base = 523.25; // C5
    this.tone(base, 0.11, "triangle", 0.12, 0);
    this.tone(base * 1.25, 0.13, "triangle", 0.12, 0.08);
    if (streak >= 3) {
      this.tone(base * 1.5, 0.18, "sine", 0.13, 0.16);
    }
  }

  playWrong() {
    this.tone(240, 0.16, "sawtooth", 0.08, 0);
    this.tone(185, 0.22, "sawtooth", 0.08, 0.12);
  }

  playCatch() {
    this.tone(660, 0.08, "sine", 0.1, 0);
    this.tone(880, 0.1, "sine", 0.1, 0.06);
  }

  playBugHit() {
    this.tone(160, 0.18, "square", 0.08, 0);
  }

  playWin() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => this.tone(n, 0.18, "triangle", 0.12, i * 0.09));
  }
}

export const soundFX = new SoundManager();

// ============================================================
// MINI-GAME 1: Tangkap Blok Benar! (Canvas Arcade Catcher)
// ============================================================
const CATCH_THEMES = [
  {
    targetCat: "Motion",
    targetColor: "#4C97FF",
    targetLabels: ["gerak 10", "putar 90°", "x: 0 y: 0", "meluncur"],
    otherItems: [
      { label: "katakan", color: "#9966FF" },
      { label: "skor +1", color: "#FF8C1A" },
      { label: "tunggu 1d", color: "#FFAB19" }
    ]
  },
  {
    targetCat: "Control",
    targetColor: "#FFAB19",
    targetLabels: ["ulangi 10", "selamanya", "jika maka", "tunggu 1d"],
    otherItems: [
      { label: "gerak 10", color: "#4C97FF" },
      { label: "suara Meow", color: "#CF63CF" },
      { label: "jawaban", color: "#5CB1D6" }
    ]
  },
  {
    targetCat: "AI & Sensor",
    targetColor: "#0EA5A4",
    targetLabels: ["deteksi wajah", "suara AI", "video > 20", "label = Senang"],
    otherItems: [
      { label: "putar 15°", color: "#4C97FF" },
      { label: "kostum +1", color: "#9966FF" },
      { label: "acak 1-6", color: "#59C059" }
    ]
  }
];

export function mountBlockCatcherGame(container, { roundIndex = 0, avatarColor = "#FF8C1A", onComplete }) {
  const theme = CATCH_THEMES[roundIndex % CATCH_THEMES.length];
  let destroyed = false;
  let rafId = null;
  let timerId = null;
  let spawnId = null;

  container.innerHTML = `
    <div class="mg-card">
      <div class="mg-header">
        <div>
          <span class="mg-badge">MINI-GAME ARKADE</span>
          <h3 class="mg-title">Tangkap Blok <span style="color:${theme.targetColor}">${theme.targetCat}</span>!</h3>
          <p class="mg-sub">Gerakkan wadah dengan tombol panah / A-D / mouse untuk menangkap blok <strong>${theme.targetCat}</strong> & Bintang ⭐, hindari <strong>BUG 🐞</strong>!</p>
        </div>
        <div class="mg-stats">
          <div class="mg-stat-pill">⏳ <span id="mg-time">18</span>d</div>
          <div class="mg-stat-pill">⚡ +<span id="mg-xp">0</span> XP</div>
        </div>
      </div>
      <div class="mg-canvas-wrap">
        <canvas id="mg-catcher-canvas" width="600" height="330"></canvas>
      </div>
      <div class="mg-controls-row">
        <div class="mg-touch-btns">
          <button type="button" class="btn btn-secondary btn-sm" id="mg-left-btn">◀ Kiri</button>
          <button type="button" class="btn btn-secondary btn-sm" id="mg-right-btn">Kanan ▶</button>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" id="mg-skip-btn">Lewati Mini-Game ⏭</button>
      </div>
    </div>
  `;

  const canvas = container.querySelector("#mg-catcher-canvas");
  const ctx = canvas.getContext("2d");
  const timeEl = container.querySelector("#mg-time");
  const xpEl = container.querySelector("#mg-xp");

  let timeLeft = 18;
  let xp = 0;
  let paddleX = canvas.width / 2 - 52;
  const paddleW = 104;
  const paddleH = 20;
  const keys = { left: false, right: false };
  const items = [];
  const floatingTexts = [];

  function spawnItem() {
    if (destroyed) return;
    const roll = Math.random();
    let kind = "target";
    let label = "";
    let color = theme.targetColor;

    if (roll < 0.52) {
      kind = "target";
      label = theme.targetLabels[Math.floor(Math.random() * theme.targetLabels.length)];
    } else if (roll < 0.68) {
      kind = "star";
      label = "⭐ BONUS";
      color = "#F59E0B";
    } else if (roll < 0.88) {
      kind = "bug";
      label = "🐞 BUG!";
      color = "#EF4444";
    } else {
      kind = "other";
      const pick = theme.otherItems[Math.floor(Math.random() * theme.otherItems.length)];
      label = pick.label;
      color = pick.color;
    }

    items.push({
      x: 24 + Math.random() * (canvas.width - 130),
      y: -34,
      w: 102,
      h: 32,
      vy: 2.2 + Math.random() * 1.7,
      kind,
      label,
      color
    });
  }

  function addFloat(text, x, y, color) {
    floatingTexts.push({ text, x, y, color, alpha: 1 });
  }

  function cleanup() {
    destroyed = true;
    if (rafId) cancelAnimationFrame(rafId);
    if (timerId) clearInterval(timerId);
    if (spawnId) clearInterval(spawnId);
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("keyup", onKeyUp);
  }

  function finish() {
    if (destroyed) return;
    cleanup();
    soundFX.playWin();
    onComplete(xp);
  }

  function onKeyDown(e) {
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = true;
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = true;
  }

  function onKeyUp(e) {
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = false;
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = false;
  }

  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);

  canvas.addEventListener("pointermove", (e) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const pointerX = (e.clientX - rect.left) * scaleX;
    paddleX = Math.max(8, Math.min(canvas.width - paddleW - 8, pointerX - paddleW / 2));
  });

  const leftBtn = container.querySelector("#mg-left-btn");
  const rightBtn = container.querySelector("#mg-right-btn");
  leftBtn.addEventListener("pointerdown", () => (keys.left = true));
  leftBtn.addEventListener("pointerup", () => (keys.left = false));
  leftBtn.addEventListener("pointerleave", () => (keys.left = false));
  rightBtn.addEventListener("pointerdown", () => (keys.right = true));
  rightBtn.addEventListener("pointerup", () => (keys.right = false));
  rightBtn.addEventListener("pointerleave", () => (keys.right = false));

  container.querySelector("#mg-skip-btn").addEventListener("click", () => {
    soundFX.playClick();
    cleanup();
    onComplete(xp);
  });

  spawnItem();
  spawnId = setInterval(spawnItem, 700);

  timerId = setInterval(() => {
    timeLeft -= 1;
    timeEl.textContent = String(Math.max(0, timeLeft));
    if (timeLeft <= 0) {
      finish();
    }
  }, 1000);

  function drawRoundedRect(x, y, w, h, r, fill) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function loop() {
    if (destroyed) return;
    if (keys.left) paddleX -= 6.5;
    if (keys.right) paddleX += 6.5;
    paddleX = Math.max(8, Math.min(canvas.width - paddleW - 8, paddleX));

    // Background dot grid (Scratch workspace look)
    ctx.fillStyle = "#F8FAFC";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#E2E8F0";
    for (let gx = 16; gx < canvas.width; gx += 24) {
      for (let gy = 16; gy < canvas.height; gy += 24) {
        ctx.fillRect(gx, gy, 2, 2);
      }
    }

    // Target reminder banner inside canvas
    ctx.fillStyle = "rgba(15, 23, 42, 0.06)";
    ctx.fillRect(0, 0, canvas.width, 30);
    ctx.fillStyle = "#334155";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`MISI: Tangkap blok ${theme.targetCat} (+25 XP) & ⭐ (+40 XP) | Hindari 🐞 BUG (-15 XP)`, canvas.width / 2, 20);

    // Update & draw falling Scratch blocks
    const paddleY = canvas.height - 34;
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      it.y += it.vy;

      // Scratch-like block shape
      drawRoundedRect(it.x, it.y, it.w, it.h, 8, it.color);
      ctx.strokeStyle = "rgba(0,0,0,0.18)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "bold 12px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(it.label, it.x + it.w / 2, it.y + 20);

      // Collision check
      const hit =
        it.x + it.w > paddleX &&
        it.x < paddleX + paddleW &&
        it.y + it.h >= paddleY &&
        it.y <= paddleY + paddleH;

      if (hit) {
        if (it.kind === "target") {
          xp += 25;
          soundFX.playCatch();
          addFloat("+25 XP!", it.x + it.w / 2, paddleY - 8, "#16A34A");
        } else if (it.kind === "star") {
          xp += 40;
          soundFX.playCatch();
          addFloat("+40 XP ⭐", it.x + it.w / 2, paddleY - 8, "#D97706");
        } else if (it.kind === "bug") {
          xp = Math.max(0, xp - 15);
          soundFX.playBugHit();
          addFloat("-15 BUG!", it.x + it.w / 2, paddleY - 8, "#DC2626");
        } else {
          xp += 5;
          soundFX.playClick();
          addFloat("+5 XP", it.x + it.w / 2, paddleY - 8, "#475569");
        }
        xpEl.textContent = String(xp);
        items.splice(i, 1);
        continue;
      }

      if (it.y > canvas.height + 10) {
        items.splice(i, 1);
      }
    }

    // Draw paddle (Scratch Collector Tray)
    drawRoundedRect(paddleX, paddleY, paddleW, paddleH, 10, avatarColor);
    ctx.strokeStyle = "rgba(15,23,42,0.22)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 11px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("SPRITE TRAY", paddleX + paddleW / 2, paddleY + 14);

    // Floating feedback texts
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const f = floatingTexts[i];
      f.y -= 1.1;
      f.alpha -= 0.025;
      if (f.alpha <= 0) {
        floatingTexts.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = f.alpha;
      ctx.fillStyle = f.color;
      ctx.font = "bold 14px sans-serif";
      ctx.fillText(f.text, f.x, f.y);
      ctx.globalAlpha = 1;
    }

    rafId = requestAnimationFrame(loop);
  }

  rafId = requestAnimationFrame(loop);
  return cleanup;
}

// ============================================================
// MINI-GAME 2: Susun Blok & Jalankan Sprite! (Grid Sequencer)
// ============================================================
const MAZE_PUZZLES = [
  {
    title: "Misi Navigasi Sprite #1",
    desc: "Susun blok gerakan agar Sprite mencapai Bintang ⭐ melewati rintangan batu!",
    size: 5,
    start: { x: 0, y: 4, dir: 1 }, // dir: 0=up, 1=right, 2=down, 3=left
    goal: { x: 3, y: 2 },
    walls: ["1,4", "1,3", "3,3", "2,1"]
  },
  {
    title: "Misi Navigasi Sprite #2",
    desc: "Arahkan Robot AI menuju Bintang ⭐ dengan urutan blok Motion paling tepat!",
    size: 5,
    start: { x: 0, y: 0, dir: 1 },
    goal: { x: 4, y: 3 },
    walls: ["2,0", "2,1", "1,3", "3,2", "3,4"]
  }
];

const DIR_ARROWS = ["⬆", "➡", "⬇", "⬅"];
const DIR_DELTAS = [
  { dx: 0, dy: -1 },
  { dx: 1, dy: 0 },
  { dx: 0, dy: 1 },
  { dx: -1, dy: 0 }
];

export function mountSpriteMazeGame(container, { roundIndex = 0, avatarEmoji = "🤖", onComplete }) {
  const puzzle = MAZE_PUZZLES[roundIndex % MAZE_PUZZLES.length];
  let program = [];
  let sprite = { ...puzzle.start };
  let running = false;
  let statusMsg = "Tambahkan blok ke area skrip, lalu klik Bendera Hijau!";

  function renderGrid() {
    let html = "";
    for (let y = 0; y < puzzle.size; y++) {
      for (let x = 0; x < puzzle.size; x++) {
        const key = `${x},${y}`;
        const isWall = puzzle.walls.includes(key);
        const isGoal = x === puzzle.goal.x && y === puzzle.goal.y;
        const isSprite = x === sprite.x && y === sprite.y;
        html += `<div class="maze-cell ${isWall ? "maze-wall" : ""} ${isGoal ? "maze-goal" : ""}">`;
        if (isWall) html += `🧱`;
        else if (isSprite) html += `<span class="maze-sprite">${avatarEmoji}<small>${DIR_ARROWS[sprite.dir]}</small></span>`;
        else if (isGoal) html += `⭐`;
        html += `</div>`;
      }
    }
    return html;
  }

  function renderProgram() {
    if (program.length === 0) {
      return `<div class="maze-empty-prog">Klik tombol blok di atas untuk menyusun skrip...</div>`;
    }
    return program
      .map((cmd, idx) => {
        const label =
          cmd === "move"
            ? "gerak 1 kotak"
            : cmd === "right"
            ? "putar kanan 90°"
            : "putar kiri 90°";
        return `<div class="sb-block sb-stack sb-cat-motion maze-prog-item" data-idx="${idx}">
          <span>${idx + 1}. ${label}</span>
          <button type="button" class="maze-del-btn" data-del="${idx}" title="Hapus blok">✕</button>
        </div>`;
      })
      .join("");
  }

  function render() {
    container.innerHTML = `
      <div class="mg-card">
        <div class="mg-header">
          <div>
            <span class="mg-badge">MINI-GAME LOGIKA BLOK</span>
            <h3 class="mg-title">${puzzle.title}</h3>
            <p class="mg-sub">${puzzle.desc}</p>
          </div>
          <div class="mg-stats">
            <div class="mg-stat-pill">Hadiah: +120 XP</div>
          </div>
        </div>

        <div class="maze-layout">
          <div class="maze-stage-box">
            <div class="maze-grid" style="grid-template-columns: repeat(${puzzle.size}, 1fr)">
              ${renderGrid()}
            </div>
            <div class="maze-status">${statusMsg}</div>
          </div>

          <div class="maze-code-box">
            <div class="maze-palette">
              <button type="button" class="sb-btn sb-cat-motion" id="cmd-move">+ gerak 1 kotak</button>
              <button type="button" class="sb-btn sb-cat-motion" id="cmd-right">+ putar kanan 90°</button>
              <button type="button" class="sb-btn sb-cat-motion" id="cmd-left">+ putar kiri 90°</button>
            </div>

            <div class="maze-workspace">
              <div class="sb-block sb-hat sb-cat-events" style="margin-bottom:4px">
                <div class="sb-hat-dome"></div>
                <div class="sb-row"><span class="sb-label">ketika 🚩 diklik</span></div>
              </div>
              <div class="maze-prog-list">${renderProgram()}</div>
            </div>

            <div class="mg-controls-row" style="margin-top:12px">
              <div class="mg-touch-btns">
                <button type="button" class="btn btn-success btn-sm" id="maze-run" ${running ? "disabled" : ""}>🚩 Jalankan!</button>
                <button type="button" class="btn btn-secondary btn-sm" id="maze-reset" ${running ? "disabled" : ""}>↺ Ulangi</button>
              </div>
              <button type="button" class="btn btn-ghost btn-sm" id="maze-skip">Lewati ⏭</button>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelector("#cmd-move").addEventListener("click", () => {
      if (running || program.length >= 14) return;
      soundFX.playClick();
      program.push("move");
      render();
    });
    container.querySelector("#cmd-right").addEventListener("click", () => {
      if (running || program.length >= 14) return;
      soundFX.playClick();
      program.push("right");
      render();
    });
    container.querySelector("#cmd-left").addEventListener("click", () => {
      if (running || program.length >= 14) return;
      soundFX.playClick();
      program.push("left");
      render();
    });

    container.querySelectorAll("[data-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (running) return;
        const idx = Number(btn.getAttribute("data-del"));
        program.splice(idx, 1);
        soundFX.playClick();
        render();
      });
    });

    container.querySelector("#maze-reset").addEventListener("click", () => {
      if (running) return;
      soundFX.playClick();
      sprite = { ...puzzle.start };
      program = [];
      statusMsg = "Skrip direset. Susun ulang blokmu!";
      render();
    });

    container.querySelector("#maze-skip").addEventListener("click", () => {
      soundFX.playClick();
      onComplete(0);
    });

    container.querySelector("#maze-run").addEventListener("click", async () => {
      if (running || program.length === 0) {
        statusMsg = "Tambahkan minimal 1 blok sebelum menekan Bendera Hijau!";
        render();
        return;
      }
      running = true;
      sprite = { ...puzzle.start };
      statusMsg = "Menjalankan skrip Scratch...";
      render();

      for (let i = 0; i < program.length; i++) {
        await new Promise((r) => setTimeout(r, 340));
        const cmd = program[i];
        if (cmd === "right") {
          sprite.dir = (sprite.dir + 1) % 4;
        } else if (cmd === "left") {
          sprite.dir = (sprite.dir + 3) % 4;
        } else if (cmd === "move") {
          const d = DIR_DELTAS[sprite.dir];
          const nx = sprite.x + d.dx;
          const ny = sprite.y + d.dy;
          if (
            nx < 0 ||
            ny < 0 ||
            nx >= puzzle.size ||
            ny >= puzzle.size ||
            puzzle.walls.includes(`${nx},${ny}`)
          ) {
            soundFX.playBugHit();
            running = false;
            statusMsg = "Ups! Sprite menabrak dinding/tepi panggung. Coba perbaiki blokmu!";
            render();
            return;
          }
          sprite.x = nx;
          sprite.y = ny;
          soundFX.playClick();
        }

        if (sprite.x === puzzle.goal.x && sprite.y === puzzle.goal.y) {
          soundFX.playWin();
          statusMsg = "Hebat! Sprite berhasil mencapai Bintang ⭐ (+120 XP)!";
          render();
          setTimeout(() => onComplete(120), 900);
          return;
        }
        render();
      }

      running = false;
      soundFX.playWrong();
      statusMsg = "Skrip selesai, tapi belum sampai di ⭐. Tambahkan/ubah blok dan coba lagi!";
      render();
    });
  }

  render();
}
