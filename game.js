// Mirage Blade — Web Controller, Fullscreen/Landscape Handler, Upper Menu & Audio
(function () {
  const Core = window.MirageCore;
  const Renderer = window.MirageCanvasRenderer;

  // Web Audio Synthesizer (zero external audio asset dependencies)
  class WebSynthSfx {
    constructor() {
      this.ctx = null;
    }
    ensureCtx() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }
    tone(freq0, freq1, sec, vol = 0.14, type = 'triangle') {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq0, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq1), now + sec);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + sec);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + sec);
    }
    play(cue) {
      switch (cue) {
        case 'JUMP': this.tone(240, 480, 0.1, 0.12); break;
        case 'ROLL': this.tone(300, 110, 0.11, 0.12, 'sine'); break;
        case 'SLASH': this.tone(540, 170, 0.08, 0.14, 'sawtooth'); break;
        case 'HIT_ENEMY': this.tone(170, 75, 0.1, 0.18, 'square'); break;
        case 'PARRY': this.tone(860, 1280, 0.14, 0.18, 'sine'); break;
        case 'HURT': this.tone(180, 85, 0.18, 0.2, 'sawtooth'); break;
        case 'SWITCH_PULL': this.tone(420, 640, 0.1, 0.14); break;
        case 'GATE_OPEN': this.tone(120, 210, 0.28, 0.16); break;
        case 'RELIC':
          this.tone(660, 880, 0.1, 0.14, 'sine');
          setTimeout(() => this.tone(880, 1320, 0.16, 0.14, 'sine'), 85);
          break;
        case 'ELIXIR': this.tone(520, 920, 0.2, 0.14, 'sine'); break;
        case 'MISSION_WIN':
          [523, 659, 784, 1046].forEach((f, idx) =>
            setTimeout(() => this.tone(f, f * 1.02, 0.18, 0.14, 'triangle'), idx * 105)
          );
          break;
      }
    }
  }

  const sfx = new WebSynthSfx();
  const engine = new Core.MirageGameEngine((cue) => sfx.play(cue));
  const canvas = document.getElementById('game-canvas');
  const renderer = new Renderer(canvas);

  // Screens & Modals
  const elTitle = document.getElementById('screen-title');
  const elMissions = document.getElementById('screen-missions');
  const elPlay = document.getElementById('screen-play');
  const elPauseModal = document.getElementById('modal-pause');
  const elOutcomeModal = document.getElementById('modal-outcome');
  const elCreatorModal = document.getElementById('modal-creator');
  const elExitedModal = document.getElementById('modal-exited');
  const elPortraitHelper = document.getElementById('portrait-helper');
  const elMenuDropdown = document.getElementById('hud-menu-dropdown');

  let portraitDismissed = false;
  let pausedByCreatorModal = false;

  // Input State (Touch + Keyboard merged)
  const touchState = { left: false, right: false, jump: false, block: false, roll: false, slash: false, interact: false };
  const keys = new Set();

  function bindHoldPad(el, prop) {
    const down = (e) => {
      e.preventDefault();
      sfx.ensureCtx();
      touchState[prop] = true;
      el.classList.add('active');
    };
    const up = (e) => {
      e.preventDefault();
      touchState[prop] = false;
      el.classList.remove('active');
    };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('pointerleave', up);
  }

  function bindTapPad(el, prop) {
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      sfx.ensureCtx();
      touchState[prop] = true;
      el.classList.add('active');
    });
    const clear = () => el.classList.remove('active');
    el.addEventListener('pointerup', clear);
    el.addEventListener('pointercancel', clear);
  }

  bindHoldPad(document.getElementById('pad-left'), 'left');
  bindHoldPad(document.getElementById('pad-right'), 'right');
  bindHoldPad(document.getElementById('pad-jump'), 'jump');
  bindHoldPad(document.getElementById('pad-block'), 'block');
  bindTapPad(document.getElementById('pad-roll'), 'roll');
  bindTapPad(document.getElementById('pad-slash'), 'slash');
  bindTapPad(document.getElementById('pad-interact'), 'interact');

  window.addEventListener('keydown', (e) => {
    keys.add(e.code);
    if (e.code === 'Escape') {
      if (!elCreatorModal.classList.contains('hidden')) closeCreator();
      else if (engine.mode === 'PLAYING') { engine.setPaused(true); syncUI(); }
      else if (engine.mode === 'PAUSED') { engine.setPaused(false); syncUI(); }
    }
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));

  function sampleInput() {
    const roll = touchState.roll;
    const slash = touchState.slash;
    const interact = touchState.interact;
    touchState.roll = false;
    touchState.slash = false;
    touchState.interact = false;
    return {
      left: touchState.left || keys.has('KeyA') || keys.has('ArrowLeft'),
      right: touchState.right || keys.has('KeyD') || keys.has('ArrowRight'),
      jumpPressed: touchState.jump || keys.has('KeyW') || keys.has('ArrowUp') || keys.has('Space'),
      rollPressed: roll || keys.has('KeyS') || keys.has('ArrowDown'),
      slashPressed: slash || keys.has('KeyJ') || keys.has('KeyF'),
      blockHeld: touchState.block || keys.has('KeyK') || keys.has('ShiftLeft') || keys.has('ShiftRight'),
      interactPressed: interact || keys.has('KeyE'),
    };
  }

  // Fullscreen + Landscape Request on Mobile Browsers
  async function requestFullscreenLandscape() {
    const docEl = document.documentElement;
    try {
      if (!document.fullscreenElement && !document.webkitFullscreenElement) {
        if (docEl.requestFullscreen) await docEl.requestFullscreen();
        else if (docEl.webkitRequestFullscreen) docEl.webkitRequestFullscreen();
      }
    } catch (_) {}
    try {
      if (screen.orientation && screen.orientation.lock) {
        await screen.orientation.lock('landscape');
      }
    } catch (_) {}
    checkOrientationHelper();
  }

  function exitFullscreenSafe() {
    try {
      if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
      else if (document.webkitFullscreenElement && document.webkitExitFullscreen) document.webkitExitFullscreen();
    } catch (_) {}
  }

  function checkOrientationHelper() {
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    const isPortrait = window.innerHeight > window.innerWidth;
    if (isTouch && isPortrait && engine.mode === 'PLAYING' && !portraitDismissed) {
      elPortraitHelper.classList.remove('hidden');
    } else {
      elPortraitHelper.classList.add('hidden');
    }
  }
  window.addEventListener('resize', checkOrientationHelper);
  window.addEventListener('orientationchange', checkOrientationHelper);

  // Mission Grid Builder
  function renderMissionCards() {
    const grid = document.getElementById('mission-grid');
    grid.innerHTML = '';
    const snap = engine.getSnapshot();
    Core.MISSIONS.forEach((m) => {
      const rec = snap.progressMap[m.id];
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'mission-card' + (rec && rec.completed ? ' done' : '');
      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:800;color:${rec && rec.completed ? 'var(--teal)' : 'var(--gold)'};">
          <span>MISSION ${m.id}</span>
          <span>${rec && rec.completed ? '✓ CLEARED' : m.subtitle}</span>
        </div>
        <h3>${m.title}</h3>
        <p>${m.objective}</p>
        ${rec && rec.completed ? `<div style="font-size:11px;color:var(--gold);font-weight:700;">Best Relics: ${rec.bestRelics} / ${m.relics.length}</div>` : ''}
      `;
      card.addEventListener('click', () => {
        sfx.ensureCtx();
        requestFullscreenLandscape();
        engine.startMission(m.id);
        syncUI();
      });
      grid.appendChild(card);
    });
  }

  function formatClock(sec) {
    const t = Math.max(0, Math.floor(sec));
    return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
  }

  function openCreator() {
    elMenuDropdown.classList.add('hidden');
    if (engine.mode === 'PLAYING') {
      pausedByCreatorModal = true;
      engine.setPaused(true);
      syncUI();
    } else {
      pausedByCreatorModal = false;
    }
    elCreatorModal.classList.remove('hidden');
  }

  function closeCreator() {
    elCreatorModal.classList.add('hidden');
    if (pausedByCreatorModal && engine.mode === 'PAUSED') {
      pausedByCreatorModal = false;
      engine.setPaused(false);
      syncUI();
    }
  }

  function exitGameSession() {
    elMenuDropdown.classList.add('hidden');
    exitFullscreenSafe();
    engine.openExited();
    syncUI();
    try { window.close(); } catch (_) {}
  }

  function syncUI() {
    const snap = engine.getSnapshot();
    elTitle.classList.toggle('hidden', snap.mode !== 'TITLE');
    elMissions.classList.toggle('hidden', snap.mode !== 'MISSION_SELECT');
    const inGameStage = ['PLAYING', 'PAUSED', 'MISSION_WON', 'MISSION_LOST', 'CAMPAIGN_COMPLETE'].includes(snap.mode);
    elPlay.classList.toggle('hidden', !inGameStage);
    elPauseModal.classList.toggle('hidden', snap.mode !== 'PAUSED' || pausedByCreatorModal);
    elExitedModal.classList.toggle('hidden', snap.mode !== 'EXITED');

    const isOutcome = ['MISSION_WON', 'MISSION_LOST', 'CAMPAIGN_COMPLETE'].includes(snap.mode);
    elOutcomeModal.classList.toggle('hidden', !isOutcome);

    if (snap.mode === 'MISSION_SELECT') renderMissionCards();

    if (inGameStage) {
      document.getElementById('hud-trial').textContent = `TRIAL ${snap.missionId}/7`;
      document.getElementById('hud-clock').textContent = formatClock(snap.elapsed);
      document.getElementById('hud-relics').textContent = `◆ ${snap.relicsCollected}/${snap.totalRelics}`;
      document.getElementById('hud-hp-fill').style.width = `${Math.max(0, Math.min(100, (snap.hp / snap.maxHp) * 100))}%`;

      const bossEl = document.getElementById('hud-boss');
      if (snap.bossHp !== null) {
        bossEl.classList.remove('hidden');
        document.getElementById('hud-boss-fill').style.width = `${(snap.bossHp / snap.bossMaxHp) * 100}%`;
      } else {
        bossEl.classList.add('hidden');
      }

      const bannerEl = document.getElementById('hud-banner');
      if (snap.bannerMessage && snap.bossHp === null) {
        bannerEl.classList.remove('hidden');
        bannerEl.textContent = snap.bannerMessage;
      } else {
        bannerEl.classList.add('hidden');
      }

      const interactBtn = document.getElementById('pad-interact');
      if (snap.activePrompt) {
        interactBtn.classList.remove('hidden');
        interactBtn.textContent = snap.activePrompt;
      } else {
        interactBtn.classList.add('hidden');
      }

      const sndLabel = `🔊 Sound: ${snap.soundEnabled ? 'ON' : 'OFF'}`;
      document.getElementById('menu-sound-item').textContent = sndLabel;
      document.getElementById('pause-sound-btn').textContent = `Sound: ${snap.soundEnabled ? 'ON' : 'OFF'}`;
    }

    if (isOutcome) {
      const won = snap.mode === 'MISSION_WON' || snap.mode === 'CAMPAIGN_COMPLETE';
      document.getElementById('outcome-heading').textContent =
        snap.mode === 'CAMPAIGN_COMPLETE' ? 'ALL 7 TRIALS CONQUERED' : won ? `TRIAL ${snap.missionId} CLEARED` : 'FALLEN IN THE CITADEL';
      document.getElementById('outcome-title').textContent = snap.missionTitle;
      document.getElementById('outcome-time').textContent = formatClock(snap.elapsed);
      document.getElementById('outcome-relics').textContent = `${snap.relicsCollected} / ${snap.totalRelics}`;
      document.getElementById('outcome-kills').textContent = `${snap.enemiesDefeated}`;
      const primaryBtn = document.getElementById('outcome-primary-btn');
      primaryBtn.textContent = won && snap.mode !== 'CAMPAIGN_COMPLETE' ? 'Next Trial' : 'Retry Trial';
    }

    checkOrientationHelper();
  }

  // Wire Buttons
  document.getElementById('btn-start-trial').addEventListener('click', () => {
    sfx.ensureCtx();
    requestFullscreenLandscape();
    engine.startMission(1);
    syncUI();
  });
  document.getElementById('btn-mission-select').addEventListener('click', () => {
    sfx.ensureCtx();
    engine.openMissionSelect();
    syncUI();
  });
  document.getElementById('missions-back-btn').addEventListener('click', () => {
    engine.openTitle();
    syncUI();
  });

  document.getElementById('title-fullscreen-btn').addEventListener('click', requestFullscreenLandscape);
  document.getElementById('title-creator-btn').addEventListener('click', openCreator);
  document.getElementById('missions-creator-btn').addEventListener('click', openCreator);
  document.getElementById('title-exit-btn').addEventListener('click', exitGameSession);
  document.getElementById('missions-exit-btn').addEventListener('click', exitGameSession);
  document.getElementById('exited-reopen-btn').addEventListener('click', () => {
    engine.openTitle();
    syncUI();
  });

  // Upper-Side Menu in Gameplay
  document.getElementById('hud-pause-btn').addEventListener('click', () => {
    elMenuDropdown.classList.add('hidden');
    engine.setPaused(true);
    syncUI();
  });
  document.getElementById('hud-menu-toggle').addEventListener('click', () => {
    elMenuDropdown.classList.toggle('hidden');
  });
  document.getElementById('menu-pause-item').addEventListener('click', () => {
    elMenuDropdown.classList.add('hidden');
    engine.setPaused(true);
    syncUI();
  });
  document.getElementById('menu-creator-item').addEventListener('click', openCreator);
  document.getElementById('menu-sound-item').addEventListener('click', () => {
    engine.soundEnabled = !engine.soundEnabled;
    syncUI();
  });
  document.getElementById('menu-fullscreen-item').addEventListener('click', () => {
    elMenuDropdown.classList.add('hidden');
    requestFullscreenLandscape();
  });
  document.getElementById('menu-exit-item').addEventListener('click', exitGameSession);

  // Pause & Outcome Modals
  document.getElementById('pause-resume-btn').addEventListener('click', () => {
    engine.setPaused(false);
    syncUI();
  });
  document.getElementById('pause-restart-btn').addEventListener('click', () => {
    engine.restartMission();
    syncUI();
  });
  document.getElementById('pause-missions-btn').addEventListener('click', () => {
    engine.openMissionSelect();
    syncUI();
  });
  document.getElementById('pause-creator-btn').addEventListener('click', openCreator);
  document.getElementById('pause-sound-btn').addEventListener('click', () => {
    engine.soundEnabled = !engine.soundEnabled;
    syncUI();
  });
  document.getElementById('pause-exit-btn').addEventListener('click', () => {
    engine.openTitle();
    syncUI();
  });

  document.getElementById('outcome-primary-btn').addEventListener('click', () => {
    if (engine.mode === 'MISSION_WON') engine.nextMission();
    else engine.restartMission();
    syncUI();
  });
  document.getElementById('outcome-exit-btn').addEventListener('click', () => {
    engine.openTitle();
    syncUI();
  });

  // Creator Copy Buttons
  function showCopyToast(msg) {
    const t = document.getElementById('copy-toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    setTimeout(() => t.classList.add('hidden'), 1800);
  }
  document.getElementById('copy-email-btn').addEventListener('click', () => {
    navigator.clipboard?.writeText('jisanyx@gmail.com').catch(() => {});
    showCopyToast('Email copied: jisanyx@gmail.com');
  });
  document.getElementById('copy-wa-btn').addEventListener('click', () => {
    navigator.clipboard?.writeText('+8801344224546').catch(() => {});
    showCopyToast('WhatsApp copied: +8801344224546');
  });
  document.getElementById('creator-close-btn').addEventListener('click', closeCreator);

  // Landscape prompt buttons
  document.getElementById('rotate-fullscreen-btn').addEventListener('click', () => {
    portraitDismissed = true;
    requestFullscreenLandscape();
  });
  document.getElementById('rotate-dismiss-btn').addEventListener('click', () => {
    portraitDismissed = true;
    checkOrientationHelper();
  });

  // 60 FPS Main Loop
  let lastTs = 0;
  function frame(ts) {
    if (!lastTs) lastTs = ts;
    const dt = (ts - lastTs) / 1000;
    lastTs = ts;
    if (engine.mode === 'PLAYING') {
      engine.step(dt, sampleInput());
      const snap = engine.getSnapshot();
      renderer.render(snap);
      if (snap.mode !== 'PLAYING') syncUI();
      else {
        document.getElementById('hud-clock').textContent = formatClock(snap.elapsed);
        document.getElementById('hud-hp-fill').style.width = `${Math.max(0, Math.min(100, (snap.hp / snap.maxHp) * 100))}%`;
        document.getElementById('hud-relics').textContent = `◆ ${snap.relicsCollected}/${snap.totalRelics}`;
        const interactBtn = document.getElementById('pad-interact');
        if (snap.activePrompt) {
          interactBtn.classList.remove('hidden');
          interactBtn.textContent = snap.activePrompt;
        } else {
          interactBtn.classList.add('hidden');
        }
        const bannerEl = document.getElementById('hud-banner');
        if (snap.bannerMessage && snap.bossHp === null) {
          bannerEl.classList.remove('hidden');
          bannerEl.textContent = snap.bannerMessage;
        } else {
          bannerEl.classList.add('hidden');
        }
        if (snap.bossHp !== null) {
          document.getElementById('hud-boss-fill').style.width = `${(snap.bossHp / snap.bossMaxHp) * 100}%`;
        }
      }
    }
    requestAnimationFrame(frame);
  }

  syncUI();
  requestAnimationFrame(frame);
})();
