// Mirage Blade — Pure 7-Mission Simulation Engine (Browser + Node compatible)
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.MirageCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const PLAYER_HALF_W = 0.34;
  const PLAYER_HEIGHT = 1.62;
  const GRAVITY = 26.0;
  const JUMP_VEL = 11.6;
  const RUN_SPEED = 6.8;
  const ROLL_SPEED = 11.2;

  function pDef(id, x, y, w, h, kind = 'SANDSTONE', isCheckpoint = true) {
    return { id, x, y, w, h, right: x + w, top: y + h, kind, isCheckpoint };
  }
  function swDef(id, x, y, targetGateId, timedSeconds = 0) {
    return { id, x, y, targetGateId, timedSeconds };
  }
  function gDef(id, x, y, h = 3.2, requiresBossDefeat = false) {
    return { id, x, y, w: 0.75, h, requiresBossDefeat };
  }
  function spDef(id, x, y, periodSeconds = 2.8, phaseOffset = 0) {
    return { id, x, y, w: 1.6, periodSeconds, phaseOffset };
  }
  function penDef(id, pivotX, pivotY, length, speedRad = 2.4, phaseOffset = 0) {
    return { id, pivotX, pivotY, length, maxAngleDeg: 52, speedRad, phaseOffset };
  }
  function enSpawn(id, kind, x, y, patrolMinX, patrolMaxX) {
    return { id, kind, x, y, patrolMinX, patrolMaxX };
  }

  const MISSIONS = [
    {
      id: 1,
      title: 'Trial I: Sandstone Gate',
      subtitle: 'Outer Aqueducts',
      objective: 'Leap the outer aqueducts, pull the Gate Lever, and breach the Citadel',
      biome: 'DUSK_GATE',
      spawn: { x: 2.5, y: 1.0 },
      exitPortal: { x: 56.5, y: 2.5 },
      pitY: -6,
      levelWidth: 62,
      platforms: [
        pDef('m1_p1', 0, 0, 11, 1.0),
        pDef('m1_p2', 13.8, 0.8, 7.5, 1.0),
        pDef('m1_p3', 23.8, 1.8, 8.5, 1.0),
        pDef('m1_p4', 34.5, 1.0, 9.0, 1.0),
        pDef('m1_p5_hi', 36.5, 4.2, 5.5, 0.8, 'MARBLE'),
        pDef('m1_p6', 46.2, 2.5, 13.0, 1.0),
        pDef('m1_wall_top', 47.0, 5.7, 2.0, 4.0, 'WALL_BLOCK', false),
      ],
      switches: [swDef('m1_sw1', 39.2, 5.0, 'm1_g1')],
      gates: [gDef('m1_g1', 47.6, 2.5, 3.2)],
      spikes: [spDef('m1_sp1', 17.0, 1.8, 3.0, 0)],
      pendulums: [],
      relics: [{ x: 7.5, y: 2.4 }, { x: 39.2, y: 6.2 }, { x: 51.5, y: 4.2 }],
      elixirs: [{ x: 28.0, y: 3.6 }],
      torches: [{ x: 4, y: 3.2 }, { x: 16, y: 3.8 }, { x: 28, y: 4.8 }, { x: 40, y: 3.8 }, { x: 53, y: 5.2 }],
      enemies: [
        enSpawn('m1_e1', 'SENTRY', 28, 2.8, 24.5, 31.5),
        enSpawn('m1_e2', 'SENTRY', 52, 3.5, 49.0, 54.8),
      ],
    },
    {
      id: 2,
      title: 'Trial II: Sunken Cisterns',
      subtitle: 'Candlelit Aqueducts',
      objective: 'Cross crumbling spans and activate both Cistern Locks',
      biome: 'SUNKEN_CISTERN',
      spawn: { x: 2.5, y: 2.0 },
      exitPortal: { x: 63.5, y: 2.2 },
      pitY: -6,
      levelWidth: 68,
      platforms: [
        pDef('m2_p1', 0, 0, 9, 2.0, 'MARBLE'),
        pDef('m2_c1', 11.4, 1.8, 3.2, 0.7, 'CRUMBLING', false),
        pDef('m2_c2', 16.8, 2.2, 3.2, 0.7, 'CRUMBLING', false),
        pDef('m2_p2', 22.5, 1.5, 11, 1.0, 'MARBLE'),
        pDef('m2_p3_hi', 25.5, 4.6, 6.0, 0.8, 'MARBLE'),
        pDef('m2_p4', 36.2, 1.5, 11.5, 1.0, 'SANDSTONE'),
        pDef('m2_c3', 50.2, 2.2, 3.4, 0.7, 'CRUMBLING', false),
        pDef('m2_p5', 56.0, 2.2, 10.5, 1.0, 'MARBLE'),
        pDef('m2_wall', 57.5, 5.4, 2.0, 4.0, 'WALL_BLOCK', false),
      ],
      switches: [
        swDef('m2_sw1', 28.5, 5.4, 'm2_g1'),
        swDef('m2_sw2', 44.5, 2.5, 'm2_g2'),
      ],
      gates: [
        gDef('m2_g1', 37.0, 2.5, 3.2),
        gDef('m2_g2', 58.1, 2.2, 3.2),
      ],
      spikes: [
        spDef('m2_sp1', 27.0, 2.5, 2.6, 0.4),
        spDef('m2_sp2', 40.5, 2.5, 2.4, 1.2),
      ],
      pendulums: [],
      relics: [{ x: 18.4, y: 4.2 }, { x: 28.5, y: 6.6 }, { x: 60.5, y: 4.0 }],
      elixirs: [{ x: 32.0, y: 3.2 }, { x: 46.0, y: 3.2 }],
      torches: [{ x: 4, y: 4.5 }, { x: 24, y: 4.2 }, { x: 39, y: 4.4 }, { x: 59, y: 4.6 }],
      enemies: [
        enSpawn('m2_e1', 'SENTRY', 25, 2.5, 23.0, 32.5),
        enSpawn('m2_e2', 'ARCHER', 45.5, 2.5, 43.0, 47.0),
        enSpawn('m2_e3', 'SENTRY', 61, 3.2, 59.0, 64.0),
      ],
    },
    {
      id: 3,
      title: 'Trial III: Courtyard of Blades',
      subtitle: 'Sunset Colonnade',
      objective: 'Dodge swinging crescent blades and sprint through the Timed Gate',
      biome: 'COURTYARD_BLADES',
      spawn: { x: 2.5, y: 1.0 },
      exitPortal: { x: 68.0, y: 2.0 },
      pitY: -6,
      levelWidth: 72,
      platforms: [
        pDef('m3_p1', 0, 0, 13.0, 1.0),
        pDef('m3_p2', 15.6, 1.0, 14.0, 1.0),
        pDef('m3_balc', 22.0, 4.3, 5.5, 0.8, 'MARBLE'),
        pDef('m3_p3', 32.4, 1.4, 15.0, 1.0),
        pDef('m3_c1', 50.0, 2.0, 3.6, 0.7, 'CRUMBLING', false),
        pDef('m3_p4', 56.0, 2.0, 14.5, 1.0),
        pDef('m3_wall', 58.0, 5.2, 2.0, 4.0, 'WALL_BLOCK', false),
      ],
      switches: [swDef('m3_sw1', 43.5, 2.4, 'm3_g1', 11)],
      gates: [gDef('m3_g1', 58.6, 2.0, 3.2)],
      spikes: [spDef('m3_sp1', 36.0, 2.4, 2.5, 0)],
      pendulums: [
        penDef('m3_pen1', 9.0, 6.2, 4.4, 2.3, 0),
        penDef('m3_pen2', 20.0, 7.0, 4.5, 2.6, 1.4),
        penDef('m3_pen3', 40.5, 7.4, 4.5, 2.5, 0.7),
      ],
      relics: [{ x: 9.0, y: 4.4 }, { x: 24.7, y: 6.2 }, { x: 63.0, y: 3.8 }],
      elixirs: [{ x: 24.5, y: 5.8 }, { x: 46.0, y: 3.1 }],
      torches: [{ x: 5, y: 3.5 }, { x: 18, y: 4.2 }, { x: 35, y: 4.2 }, { x: 60, y: 4.6 }],
      enemies: [
        enSpawn('m3_e1', 'SENTRY', 18.5, 2.0, 16.2, 23.0),
        enSpawn('m3_e2', 'ARCHER', 25.0, 5.1, 22.5, 27.0),
        enSpawn('m3_e3', 'CAPTAIN', 62.5, 3.0, 60.0, 66.5),
      ],
    },
    {
      id: 4,
      title: 'Trial IV: Clockwork Bastion',
      subtitle: 'Brass Tower Ascent',
      objective: 'Climb the multi-tier bastion and unlock the Skybridge Gate',
      biome: 'CLOCKWORK_TOWER',
      spawn: { x: 3.0, y: 1.0 },
      exitPortal: { x: 44.5, y: 12.0 },
      pitY: -5,
      levelWidth: 50,
      platforms: [
        pDef('m4_p1', 0, 0, 15.0, 1.0),
        pDef('m4_p2', 17.2, 2.0, 9.0, 0.9),
        pDef('m4_p3', 9.0, 4.4, 7.5, 0.9, 'MARBLE'),
        pDef('m4_p4', 18.5, 6.6, 10.5, 0.9),
        pDef('m4_c1', 31.2, 8.2, 3.5, 0.7, 'CRUMBLING', false),
        pDef('m4_p5', 22.0, 10.2, 8.0, 0.9, 'MARBLE'),
        pDef('m4_p6', 32.5, 12.0, 15.0, 1.0),
        pDef('m4_wall', 39.0, 15.2, 2.0, 4.0, 'WALL_BLOCK', false),
      ],
      switches: [swDef('m4_sw1', 24.5, 11.1, 'm4_g1')],
      gates: [gDef('m4_g1', 39.6, 12.0, 3.2)],
      spikes: [
        spDef('m4_sp1', 11.0, 1.0, 2.2, 0),
        spDef('m4_sp2', 22.5, 7.5, 2.4, 1.0),
      ],
      pendulums: [
        penDef('m4_pen1', 12.8, 9.5, 3.8, 2.5, 0.3),
        penDef('m4_pen2', 36.2, 17.2, 4.2, 2.7, 1.1),
      ],
      relics: [{ x: 11.5, y: 6.4 }, { x: 33.0, y: 10.4 }, { x: 42.2, y: 14.0 }],
      elixirs: [{ x: 20.0, y: 4.0 }, { x: 28.0, y: 12.2 }],
      torches: [{ x: 6, y: 3.5 }, { x: 21, y: 5.0 }, { x: 24, y: 9.5 }, { x: 35, y: 14.5 }],
      enemies: [
        enSpawn('m4_e1', 'SENTRY', 21, 2.9, 17.8, 25.2),
        enSpawn('m4_e2', 'ARCHER', 27.5, 7.5, 24.0, 28.5),
        enSpawn('m4_e3', 'CAPTAIN', 36.5, 13.0, 33.2, 38.5),
      ],
    },
    {
      id: 5,
      title: 'Trial V: Shadow Catacombs',
      subtitle: 'Lantern Vaults',
      objective: 'Roll beneath dual pendulums and unlock the Catacomb Seal',
      biome: 'SHADOW_CATACOMBS',
      spawn: { x: 2.5, y: 1.0 },
      exitPortal: { x: 72.0, y: 1.8 },
      pitY: -6,
      levelWidth: 76,
      platforms: [
        pDef('m5_p1', 0, 0, 14.0, 1.0),
        pDef('m5_c1', 16.5, 1.2, 3.4, 0.7, 'CRUMBLING', false),
        pDef('m5_p2', 22.5, 1.0, 16.0, 1.0),
        pDef('m5_ceil', 25.0, 3.6, 11.0, 1.5, 'WALL_BLOCK', false),
        pDef('m5_p3', 41.2, 2.0, 12.0, 1.0, 'MARBLE'),
        pDef('m5_p4_hi', 44.5, 5.0, 6.0, 0.8, 'MARBLE'),
        pDef('m5_p5', 55.8, 1.8, 18.0, 1.0),
        pDef('m5_wall', 63.0, 5.0, 2.0, 4.0, 'WALL_BLOCK', false),
      ],
      switches: [swDef('m5_sw1', 47.5, 5.8, 'm5_g1')],
      gates: [gDef('m5_g1', 63.6, 1.8, 3.2)],
      spikes: [
        spDef('m5_sp1', 8.5, 1.0, 2.2, 0.2),
        spDef('m5_sp2', 28.0, 2.0, 2.4, 1.0),
        spDef('m5_sp3', 33.5, 2.0, 2.4, 2.0),
      ],
      pendulums: [
        penDef('m5_pen1', 18.2, 6.8, 4.3, 2.7, 0),
        penDef('m5_pen2', 59.5, 7.4, 4.4, 2.8, 1.5),
      ],
      relics: [{ x: 18.2, y: 3.5 }, { x: 47.5, y: 7.2 }, { x: 67.5, y: 3.6 }],
      elixirs: [{ x: 24.0, y: 3.0 }, { x: 57.0, y: 3.5 }],
      torches: [{ x: 4, y: 3.5 }, { x: 24, y: 3.0 }, { x: 37, y: 3.0 }, { x: 46, y: 4.5 }, { x: 66, y: 4.5 }],
      enemies: [
        enSpawn('m5_e1', 'SENTRY', 30, 2.0, 25.5, 36.5),
        enSpawn('m5_e2', 'ARCHER', 49.5, 3.0, 45.0, 52.0),
        enSpawn('m5_e3', 'CAPTAIN', 60.5, 2.8, 56.5, 62.5),
        enSpawn('m5_e4', 'SENTRY', 68.5, 2.8, 65.5, 71.0),
      ],
    },
    {
      id: 6,
      title: 'Trial VI: Royal Treasury',
      subtitle: 'Emerald & Gold Vault',
      objective: 'Break all 3 Treasury Seals across the guarded wings',
      biome: 'ROYAL_TREASURY',
      spawn: { x: 3.0, y: 1.5 },
      exitPortal: { x: 75.0, y: 2.5 },
      pitY: -6,
      levelWidth: 80,
      platforms: [
        pDef('m6_p1', 0, 0, 12.0, 1.5, 'MARBLE'),
        pDef('m6_p2', 14.8, 1.5, 16.0, 1.2, 'MARBLE'),
        pDef('m6_balc1', 18.0, 5.0, 8.5, 0.8, 'MARBLE'),
        pDef('m6_c1', 33.4, 2.2, 3.4, 0.7, 'CRUMBLING', false),
        pDef('m6_p3', 39.2, 2.0, 16.5, 1.2, 'MARBLE'),
        pDef('m6_balc2', 43.0, 5.4, 8.5, 0.8, 'MARBLE'),
        pDef('m6_c2', 58.2, 2.8, 3.4, 0.7, 'CRUMBLING', false),
        pDef('m6_p4', 64.0, 2.5, 14.0, 1.2, 'MARBLE'),
        pDef('m6_wall1', 39.8, 6.2, 2.0, 4.0, 'WALL_BLOCK', false),
        pDef('m6_wall2', 65.5, 6.9, 2.0, 4.0, 'WALL_BLOCK', false),
      ],
      switches: [
        swDef('m6_sw1', 22.0, 5.8, 'm6_g1'),
        swDef('m6_sw2', 47.0, 6.2, 'm6_g2'),
        swDef('m6_sw3', 53.5, 3.2, 'm6_g3'),
      ],
      gates: [
        gDef('m6_g1', 40.4, 3.2, 3.2),
        gDef('m6_g2', 66.1, 3.7, 3.2),
        gDef('m6_g3', 67.4, 3.7, 3.2),
      ],
      spikes: [
        spDef('m6_sp1', 22.5, 2.7, 2.3, 0),
        spDef('m6_sp2', 46.5, 3.2, 2.1, 1.0),
      ],
      pendulums: [
        penDef('m6_pen1', 16.5, 7.8, 4.2, 2.8, 0.2),
        penDef('m6_pen2', 50.0, 8.6, 4.4, 2.9, 1.6),
        penDef('m6_pen3', 71.0, 8.8, 4.4, 2.6, 0.8),
      ],
      relics: [{ x: 22.0, y: 7.2 }, { x: 47.0, y: 7.6 }, { x: 71.0, y: 5.6 }],
      elixirs: [{ x: 29.0, y: 4.0 }, { x: 54.0, y: 4.6 }],
      torches: [{ x: 5, y: 4 }, { x: 20, y: 4.5 }, { x: 45, y: 5 }, { x: 70, y: 5.5 }],
      enemies: [
        enSpawn('m6_e1', 'CAPTAIN', 24, 2.7, 16.5, 29.5),
        enSpawn('m6_e2', 'ARCHER', 25, 5.8, 19.0, 25.8),
        enSpawn('m6_e3', 'CAPTAIN', 48, 3.2, 42.0, 54.0),
        enSpawn('m6_e4', 'ARCHER', 50, 6.2, 43.8, 50.8),
        enSpawn('m6_e5', 'CAPTAIN', 71, 3.7, 68.5, 74.0),
      ],
    },
    {
      id: 7,
      title: 'Trial VII: Obsidian Sanctum',
      subtitle: 'Eclipse Rooftop Finale',
      objective: 'Survive the spire gauntlet and defeat the Obsidian Warden',
      biome: 'ECLIPSE_SANCTUM',
      spawn: { x: 2.5, y: 1.2 },
      exitPortal: { x: 64.0, y: 3.0 },
      pitY: -6,
      levelWidth: 68,
      platforms: [
        pDef('m7_p1', 0, 0, 10.5, 1.2, 'MARBLE'),
        pDef('m7_c1', 13.0, 1.8, 3.4, 0.7, 'CRUMBLING', false),
        pDef('m7_c2', 18.6, 2.4, 3.4, 0.7, 'CRUMBLING', false),
        pDef('m7_p2', 24.5, 2.0, 11.0, 1.2, 'MARBLE'),
        pDef('m7_arena', 38.2, 2.0, 27.5, 1.2, 'MARBLE'),
        pDef('m7_arena_l', 42.5, 5.2, 4.5, 0.7, 'MARBLE'),
        pDef('m7_arena_r', 54.5, 5.2, 4.5, 0.7, 'MARBLE'),
        pDef('m7_wall', 60.5, 6.4, 2.0, 4.0, 'WALL_BLOCK', false),
      ],
      switches: [],
      gates: [gDef('m7_boss_gate', 61.1, 3.2, 3.2, true)],
      spikes: [spDef('m7_sp1', 28.5, 3.2, 2.0, 0.5)],
      pendulums: [
        penDef('m7_pen1', 16.0, 7.4, 4.2, 2.9, 0),
        penDef('m7_pen2', 33.5, 7.8, 4.4, 3.0, 1.3),
      ],
      relics: [{ x: 18.6, y: 4.8 }, { x: 44.7, y: 6.8 }, { x: 56.7, y: 6.8 }],
      elixirs: [{ x: 31.0, y: 4.4 }, { x: 44.7, y: 6.4 }, { x: 56.7, y: 6.4 }],
      torches: [{ x: 5, y: 4 }, { x: 28, y: 5 }, { x: 41, y: 5.5 }, { x: 51, y: 6.0 }, { x: 59, y: 5.5 }],
      enemies: [
        enSpawn('m7_e1', 'CAPTAIN', 29, 3.2, 25.0, 34.5),
        enSpawn('m7_boss', 'WARDEN_BOSS', 53.0, 3.2, 39.5, 59.5),
      ],
    },
  ];

  function getMission(id) {
    return MISSIONS.find((m) => m.id === id) || MISSIONS[0];
  }

  function moveToward(current, target, maxDelta) {
    if (Math.abs(target - current) <= maxDelta) return target;
    return target > current ? current + maxDelta : current - maxDelta;
  }

  function isSpikeExtended(sp, time) {
    if (sp.periodSeconds <= 0) return true;
    return ((time + sp.phaseOffset) % sp.periodSeconds) < sp.periodSeconds * 0.45;
  }

  function pendulumTip(pen, time) {
    const angleDeg = pen.maxAngleDeg * Math.sin(time * pen.speedRad + pen.phaseOffset);
    const rad = (angleDeg * Math.PI) / 180;
    return {
      x: pen.pivotX + Math.sin(rad) * pen.length,
      y: pen.pivotY - Math.cos(rad) * pen.length,
    };
  }

  class MirageGameEngine {
    constructor(onSound = () => {}) {
      this.onSound = onSound;
      this.mode = 'TITLE';
      this.currentMission = MISSIONS[0];
      this.progressMap = {};
      this.soundEnabled = true;

      this.px = 2.5;
      this.py = 1.0;
      this.vx = 0;
      this.vy = 0;
      this.facing = 1;
      this.onGround = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.rollingTimer = 0;
      this.rollCooldown = 0;
      this.slashTimer = 0;
      this.slashCooldown = 0;
      this.comboStep = 0;
      this.slashHitApplied = false;
      this.blocking = false;
      this.climbTimer = 0;
      this.walkPhase = 0;
      this.hp = 100;
      this.maxHp = 100;
      this.invulnTimer = 0;
      this.lastSafePos = { x: 2.5, y: 1.0 };

      this.elapsed = 0;
      this.camX = 6;
      this.camY = 3;
      this.shakeAmount = 0;
      this.bannerMessage = null;
      this.bannerTimer = 0;
      this.enemiesDefeated = 0;
      this.relicsCollected = 0;

      this.platforms = [];
      this.switches = [];
      this.gates = [];
      this.relics = [];
      this.elixirs = [];
      this.enemies = [];
      this.projectiles = [];
      this.particles = [];
      this.slashArcs = [];

      this.prevJump = false;
      this.prevRoll = false;
      this.prevSlash = false;
      this.prevInteract = false;
    }

    openTitle() { this.mode = 'TITLE'; }
    openMissionSelect() { this.mode = 'MISSION_SELECT'; }
    openExited() { this.mode = 'EXITED'; }

    setPaused(paused) {
      if (this.mode === 'PLAYING' && paused) this.mode = 'PAUSED';
      else if (this.mode === 'PAUSED' && !paused) this.mode = 'PLAYING';
    }

    startMission(missionId) {
      this.currentMission = getMission(missionId);
      this.mode = 'PLAYING';
      this.px = this.currentMission.spawn.x;
      this.py = this.currentMission.spawn.y;
      this.vx = 0;
      this.vy = 0;
      this.facing = 1;
      this.onGround = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.rollingTimer = 0;
      this.rollCooldown = 0;
      this.slashTimer = 0;
      this.slashCooldown = 0;
      this.comboStep = 0;
      this.blocking = false;
      this.climbTimer = 0;
      this.walkPhase = 0;
      this.hp = this.maxHp;
      this.invulnTimer = 0.5;
      this.lastSafePos = { ...this.currentMission.spawn };

      this.elapsed = 0;
      this.camX = this.px + 3.2;
      this.camY = this.py + 1.8;
      this.shakeAmount = 0;
      this.bannerMessage = `${this.currentMission.title} — ${this.currentMission.subtitle}`;
      this.bannerTimer = 3.5;
      this.enemiesDefeated = 0;
      this.relicsCollected = 0;

      this.platforms = this.currentMission.platforms.map((def) => ({
        def,
        crumbleTimer: -1,
        respawnTimer: -1,
        get isSolid() { return this.respawnTimer < 0; },
      }));
      this.switches = this.currentMission.switches.map((def) => ({
        def,
        activated: false,
        timerRemaining: 0,
      }));
      this.gates = this.currentMission.gates.map((def) => ({
        def,
        openAmount: 0,
        get isBlocking() { return this.openAmount < 0.72; },
      }));
      this.relics = this.currentMission.relics.map((p, i) => ({ id: `r_${i}`, x: p.x, y: p.y, collected: false }));
      this.elixirs = this.currentMission.elixirs.map((p, i) => ({ id: `el_${i}`, x: p.x, y: p.y, collected: false }));
      this.enemies = this.currentMission.enemies.map((sp) => {
        const mhp = sp.kind === 'WARDEN_BOSS' ? 320 : sp.kind === 'CAPTAIN' ? 110 : sp.kind === 'ARCHER' ? 45 : 60;
        return {
          id: sp.id, kind: sp.kind, x: sp.x, y: sp.y, vx: 0, vy: 0,
          facing: -1, patrolMinX: sp.patrolMinX, patrolMaxX: sp.patrolMaxX,
          hp: mhp, maxHp: mhp, state: 'PATROL', stateTimer: 0, animPhase: 0, hitFlash: 0,
        };
      });
      this.projectiles = [];
      this.particles = [];
      this.slashArcs = [];
      this.prevJump = false;
      this.prevRoll = false;
      this.prevSlash = false;
      this.prevInteract = false;
    }

    restartMission() { this.startMission(this.currentMission.id); }

    nextMission() {
      if (this.currentMission.id < MISSIONS.length) {
        this.startMission(this.currentMission.id + 1);
      } else {
        this.mode = 'CAMPAIGN_COMPLETE';
      }
    }

    playCue(cue) {
      if (this.soundEnabled) this.onSound(cue);
    }

    showBanner(msg, duration = 2.8) {
      this.bannerMessage = msg;
      this.bannerTimer = duration;
    }

    step(dtRaw, input = {}) {
      const dt = Math.max(0, Math.min(0.04, dtRaw));
      if (this.mode !== 'PLAYING') return;

      this.elapsed += dt;
      if (this.bannerTimer > 0) {
        this.bannerTimer -= dt;
        if (this.bannerTimer <= 0) this.bannerMessage = null;
      }
      if (this.shakeAmount > 0) this.shakeAmount = Math.max(0, this.shakeAmount - dt * 2.4);
      if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
      if (this.rollCooldown > 0) this.rollCooldown = Math.max(0, this.rollCooldown - dt);
      if (this.slashCooldown > 0) this.slashCooldown = Math.max(0, this.slashCooldown - dt);
      if (this.climbTimer > 0) this.climbTimer = Math.max(0, this.climbTimer - dt);

      const jumpPressed = !!input.jumpPressed;
      const rollPressed = !!input.rollPressed;
      const slashPressed = !!input.slashPressed;
      const interactPressed = !!input.interactPressed;
      const jumpEdge = jumpPressed && !this.prevJump;
      const rollEdge = rollPressed && !this.prevRoll;
      const slashEdge = slashPressed && !this.prevSlash;
      const interactEdge = interactPressed && !this.prevInteract;
      this.prevJump = jumpPressed;
      this.prevRoll = rollPressed;
      this.prevSlash = slashPressed;
      this.prevInteract = interactPressed;

      this.jumpBufferTimer = jumpEdge ? 0.14 : Math.max(0, this.jumpBufferTimer - dt);

      this.updatePlatformsAndGates(dt);

      if (this.climbTimer > 0) {
        this.vx = 0;
        this.vy = 0;
      } else {
        const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
        if (moveDir !== 0 && this.rollingTimer <= 0 && this.slashTimer <= 0) {
          this.facing = moveDir;
        }
        this.blocking = !!input.blockHeld && this.onGround && this.rollingTimer <= 0 && this.slashTimer <= 0;

        if (rollEdge && this.rollCooldown <= 0 && this.rollingTimer <= 0) {
          this.rollingTimer = 0.28;
          this.rollCooldown = 0.52;
          this.invulnTimer = Math.max(this.invulnTimer, 0.30);
          this.vx = this.facing * ROLL_SPEED;
          this.playCue('ROLL');
          this.spawnDust(this.px, this.py + 0.1, 6, '#d8b98a');
        }

        if (slashEdge && this.slashCooldown <= 0 && this.rollingTimer <= 0) {
          this.comboStep = (this.comboStep % 3) + 1;
          this.slashTimer = 0.22;
          this.slashCooldown = 0.26;
          this.slashHitApplied = false;
          this.blocking = false;
          this.vx = this.facing * 2.2;
          this.slashArcs.push({
            x: this.px + this.facing * 0.7,
            y: this.py + 0.85,
            facing: this.facing,
            comboStep: this.comboStep,
            life: 0.18,
          });
          this.playCue('SLASH');
        }

        if (this.rollingTimer > 0) {
          this.rollingTimer = Math.max(0, this.rollingTimer - dt);
          this.vx = this.facing * ROLL_SPEED;
        } else if (this.slashTimer > 0) {
          this.slashTimer = Math.max(0, this.slashTimer - dt);
          if (!this.slashHitApplied && this.slashTimer < 0.14) {
            this.slashHitApplied = true;
            this.performMeleeHitCheck();
          }
          this.vx *= 0.82;
        } else {
          const targetSpeed = this.blocking ? 0 : moveDir !== 0 ? moveDir * RUN_SPEED : 0;
          const accel = this.onGround ? 42 : 24;
          this.vx = moveToward(this.vx, targetSpeed, accel * dt);
        }

        this.coyoteTimer = this.onGround ? 0.11 : Math.max(0, this.coyoteTimer - dt);
        if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0 && this.rollingTimer <= 0) {
          this.vy = JUMP_VEL;
          this.onGround = false;
          this.coyoteTimer = 0;
          this.jumpBufferTimer = 0;
          this.blocking = false;
          this.playCue('JUMP');
          this.spawnDust(this.px, this.py + 0.05, 5, '#e6cfa8');
        }

        this.vy = Math.max(-18, this.vy - GRAVITY * dt);
        this.integratePhysics(dt, moveDir);
      }

      if (this.onGround && Math.abs(this.vx) > 0.6) {
        this.walkPhase += dt * Math.abs(this.vx) * 2.1;
      }

      const nearbySwitch = this.findNearbySwitch();
      const nearExit = this.isNearExitPortal();
      if (interactEdge) {
        if (nearbySwitch) {
          this.activateSwitch(nearbySwitch);
        } else if (nearExit) {
          this.completeMission();
          return;
        }
      } else if (nearExit && this.allBlockingGatesOpen()) {
        if (Math.abs(this.px - this.currentMission.exitPortal.x) < 0.85 &&
            Math.abs(this.py - this.currentMission.exitPortal.y) < 1.2) {
          this.completeMission();
          return;
        }
      }

      this.collectItems();
      this.checkHazards();
      this.updateEnemies(dt);
      this.updateProjectiles(dt);
      this.updateParticlesAndArcs(dt);

      const targetCamX = Math.max(4.5, Math.min(this.currentMission.levelWidth - 4.5, this.px + this.facing * 2.4));
      const targetCamY = this.py + 2.2;
      this.camX += (targetCamX - this.camX) * Math.min(1, dt * 6.5);
      this.camY += (targetCamY - this.camY) * Math.min(1, dt * 5.0);
    }

    integratePhysics(dt, moveDir) {
      this.px = Math.max(PLAYER_HALF_W, Math.min(this.currentMission.levelWidth - PLAYER_HALF_W, this.px + this.vx * dt));
      for (const p of this.platforms) {
        if (!p.isSolid) continue;
        const d = p.def;
        if (this.py + 0.08 < d.top && this.py + PLAYER_HEIGHT - 0.08 > d.y) {
          if (this.px + PLAYER_HALF_W > d.x && this.px - PLAYER_HALF_W < d.right) {
            const nearTopEdge = this.py + PLAYER_HEIGHT >= d.top - 0.1 && this.py >= d.top - 0.95 && this.py < d.top - 0.05;
            if (nearTopEdge && moveDir !== 0 && this.rollingTimer <= 0) {
              this.px = moveDir > 0 ? d.x + PLAYER_HALF_W + 0.12 : d.right - PLAYER_HALF_W - 0.12;
              this.py = d.top;
              this.vy = 0;
              this.onGround = true;
              this.climbTimer = 0.14;
              this.playCue('JUMP');
              return;
            }
            this.px = this.px < d.x + d.w * 0.5 ? d.x - PLAYER_HALF_W : d.right + PLAYER_HALF_W;
            this.vx = 0;
          }
        }
      }

      for (const g of this.gates) {
        if (!g.isBlocking) continue;
        const gd = g.def;
        if (this.py + 0.08 < gd.y + gd.h && this.py + PLAYER_HEIGHT - 0.08 > gd.y) {
          if (this.px + PLAYER_HALF_W > gd.x && this.px - PLAYER_HALF_W < gd.x + gd.w) {
            this.px = this.px < gd.x + gd.w * 0.5 ? gd.x - PLAYER_HALF_W : gd.x + gd.w + PLAYER_HALF_W;
            this.vx = 0;
          }
        }
      }

      const prevY = this.py;
      this.py += this.vy * dt;
      this.onGround = false;

      for (const p of this.platforms) {
        if (!p.isSolid) continue;
        const d = p.def;
        if (this.px + PLAYER_HALF_W <= d.x + 0.02 || this.px - PLAYER_HALF_W >= d.right - 0.02) continue;
        if (this.vy <= 0 && prevY >= d.top - 0.12 && this.py <= d.top) {
          this.py = d.top;
          this.vy = 0;
          this.onGround = true;
          if (d.isCheckpoint && d.kind !== 'CRUMBLING') {
            this.lastSafePos = { x: Math.max(d.x + 0.6, Math.min(d.right - 0.6, this.px)), y: d.top };
          }
          if (d.kind === 'CRUMBLING' && p.crumbleTimer < 0) {
            p.crumbleTimer = 0.62;
          }
        } else if (this.vy > 0 && prevY + PLAYER_HEIGHT <= d.y + 0.12 && this.py + PLAYER_HEIGHT >= d.y) {
          this.py = d.y - PLAYER_HEIGHT;
          this.vy = 0;
        }
      }

      if (this.py < this.currentMission.pitY) {
        this.damagePlayer(20, 0);
        if (this.mode === 'PLAYING') {
          this.px = this.lastSafePos.x;
          this.py = this.lastSafePos.y + 0.2;
          this.vx = 0;
          this.vy = 0;
          this.showBanner('Saved from the abyss (-20 HP)');
        }
      }
    }

    updatePlatformsAndGates(dt) {
      for (const p of this.platforms) {
        if (p.crumbleTimer >= 0) {
          p.crumbleTimer -= dt;
          if (p.crumbleTimer <= 0) {
            p.crumbleTimer = -1;
            p.respawnTimer = 4.2;
            this.spawnDust(p.def.x + p.def.w * 0.5, p.def.y, 10, '#c8a97e');
          }
        } else if (p.respawnTimer >= 0) {
          p.respawnTimer -= dt;
          if (p.respawnTimer <= 0) p.respawnTimer = -1;
        }
      }

      for (const sw of this.switches) {
        if (sw.activated && sw.def.timedSeconds > 0) {
          sw.timerRemaining -= dt;
          if (sw.timerRemaining <= 0) {
            sw.activated = false;
            sw.timerRemaining = 0;
            this.showBanner('Timed gate sealed — pull the lever again!');
          }
        }
      }

      const bossDead = !this.enemies.some((e) => e.kind === 'WARDEN_BOSS' && e.state !== 'DEAD');
      for (const g of this.gates) {
        const shouldOpen = g.def.requiresBossDefeat
          ? bossDead
          : this.switches.some((sw) => sw.def.targetGateId === g.def.id && sw.activated);
        g.openAmount = moveToward(g.openAmount, shouldOpen ? 1 : 0, dt * 2.4);
      }
    }

    performMeleeHitCheck() {
      const reachMinX = this.facing > 0 ? this.px - 0.1 : this.px - 1.95;
      const reachMaxX = this.facing > 0 ? this.px + 1.95 : this.px + 0.1;
      const dmg = this.comboStep === 3 ? 34 : 24;
      let hitAny = false;
      for (const e of this.enemies) {
        if (e.state === 'DEAD') continue;
        if (e.x >= reachMinX && e.x <= reachMaxX && Math.abs(e.y - this.py) < 1.5) {
          hitAny = true;
          e.hp = Math.max(0, e.hp - dmg);
          this.spawnDust(e.x, e.y + 0.9, 9, '#f5b041');
          if (e.hp <= 0) {
            e.state = 'DEAD';
            e.hitFlash = 0.25;
            this.enemiesDefeated++;
            if (e.kind === 'WARDEN_BOSS') {
              this.playCue('GATE_OPEN');
              this.shakeAmount = 0.65;
              this.showBanner('Obsidian Warden defeated! Enter the Sanctum Portal!');
            }
          } else {
            if (!(e.kind === 'WARDEN_BOSS' && e.state === 'WINDUP')) {
              e.state = 'STAGGERED';
              e.stateTimer = 0.38;
            }
            e.vx = this.facing * 2.5;
            e.hitFlash = 0.18;
          }
        }
      }
      if (hitAny) {
        this.shakeAmount = Math.max(this.shakeAmount, 0.22);
        this.playCue('HIT_ENEMY');
      }
    }

    collectItems() {
      for (const r of this.relics) {
        if (!r.collected && Math.abs(this.px - r.x) < 0.85 && Math.abs(this.py + 0.8 - r.y) < 1.1) {
          r.collected = true;
          this.relicsCollected++;
          this.playCue('RELIC');
          this.spawnDust(r.x, r.y, 12, '#2ee6c5');
          this.showBanner(`Sun Relic collected (${this.relicsCollected}/${this.relics.length})`);
        }
      }
      for (const el of this.elixirs) {
        if (!el.collected && Math.abs(this.px - el.x) < 0.85 && Math.abs(this.py + 0.8 - el.y) < 1.1) {
          el.collected = true;
          this.hp = Math.min(this.maxHp, this.hp + 40);
          this.playCue('ELIXIR');
          this.spawnDust(el.x, el.y, 10, '#2ee6c5');
          this.showBanner('Oasis Elixir restored +40 HP');
        }
      }
    }

    checkHazards() {
      if (this.invulnTimer > 0) return;
      for (const sp of this.currentMission.spikes) {
        if (!isSpikeExtended(sp, this.elapsed)) continue;
        if (this.px + PLAYER_HALF_W * 0.7 > sp.x &&
            this.px - PLAYER_HALF_W * 0.7 < sp.x + sp.w &&
            this.py < sp.y + 0.55 && this.py + 0.4 > sp.y) {
          this.damagePlayer(18, -this.facing);
          this.vy = 5.5;
          return;
        }
      }
      const heroHeadY = this.rollingTimer > 0 ? this.py + 0.75 : this.py + PLAYER_HEIGHT - 0.1;
      for (const pen of this.currentMission.pendulums) {
        const tip = pendulumTip(pen, this.elapsed);
        const dx = this.px - tip.x;
        const dy = Math.min(this.py + 0.85, heroHeadY) - tip.y;
        if (dx * dx + dy * dy < 0.62 * 0.62) {
          this.damagePlayer(22, this.px >= tip.x ? 1 : -1);
          return;
        }
      }
    }

    updateEnemies(dt) {
      for (const e of this.enemies) {
        if (e.state === 'DEAD') continue;
        if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);
        const dx = this.px - e.x;
        const dy = this.py - e.y;
        const distX = Math.abs(dx);
        const sameLevel = Math.abs(dy) < 2.2;

        if (e.state === 'STAGGERED') {
          e.stateTimer -= dt;
          e.x = Math.max(e.patrolMinX, Math.min(e.patrolMaxX, e.x + e.vx * dt));
          e.vx *= 0.85;
          if (e.stateTimer <= 0) {
            e.vx = 0;
            e.state = 'PATROL';
          }
        } else if (e.state === 'PATROL') {
          if (e.kind === 'ARCHER') {
            e.facing = dx >= 0 ? 1 : -1;
            e.stateTimer -= dt;
            if (distX < 13.5 && Math.abs(dy) < 4.8 && e.stateTimer <= 0) {
              e.state = 'WINDUP';
              e.stateTimer = 0.55;
            }
          } else {
            const detectRange = e.kind === 'WARDEN_BOSS' ? 14 : 6.5;
            const strikeRange = e.kind === 'WARDEN_BOSS' ? 2.2 : 1.55;
            if (sameLevel && distX < strikeRange) {
              e.facing = dx >= 0 ? 1 : -1;
              e.state = 'WINDUP';
              e.stateTimer = e.kind === 'WARDEN_BOSS' ? 0.45 : e.kind === 'CAPTAIN' ? 0.48 : 0.55;
            } else if (sameLevel && distX < detectRange) {
              const dir = dx >= 0 ? 1 : -1;
              const spd = e.kind === 'WARDEN_BOSS' ? 4.2 : 2.8;
              e.x = Math.max(e.patrolMinX, Math.min(e.patrolMaxX, e.x + dir * spd * dt));
              e.facing = dir;
              e.animPhase += dt * spd * 2.2;
              e.stateTimer -= dt;
              if (e.kind === 'WARDEN_BOSS' && distX > 4.2 && e.stateTimer <= 0) {
                this.projectiles.push({ x: e.x + dir * 0.8, y: e.y + 0.9, vx: dir * 9.5, vy: 0, life: 3.2, fromBoss: true });
                e.stateTimer = 2.6;
              }
            } else {
              e.x += e.facing * 1.6 * dt;
              if (e.x >= e.patrolMaxX) { e.x = e.patrolMaxX; e.facing = -1; }
              else if (e.x <= e.patrolMinX) { e.x = e.patrolMinX; e.facing = 1; }
              e.animPhase += dt * 3.5;
            }
          }
        } else if (e.state === 'WINDUP') {
          e.stateTimer -= dt;
          if (e.stateTimer <= 0) {
            if (e.kind === 'ARCHER') {
              const dir = dx >= 0 ? 1 : -1;
              this.projectiles.push({ x: e.x + dir * 0.6, y: e.y + 1.05, vx: dir * 10.5, vy: 0.6, life: 3.2, fromBoss: false });
              e.state = 'PATROL';
              e.stateTimer = 1.9;
            } else {
              const reach = e.kind === 'WARDEN_BOSS' ? 2.4 : 1.75;
              const hitRange = Math.abs(this.px - e.x) < reach && Math.abs(this.py - e.y) < 1.4;
              if (hitRange && this.invulnTimer <= 0) {
                if (this.blocking && this.facing === -e.facing) {
                  this.playCue('PARRY');
                  this.spawnDust(this.px + this.facing * 0.5, this.py + 1.0, 10, '#2ee6c5');
                  e.state = 'STAGGERED';
                  e.stateTimer = 0.85;
                  e.vx = -e.facing * 2.2;
                  this.showBanner('Parried! Counter-strike now!');
                } else {
                  const dmg = e.kind === 'WARDEN_BOSS' ? 24 : e.kind === 'CAPTAIN' ? 20 : 14;
                  this.damagePlayer(dmg, e.facing);
                  e.state = 'STRIKE';
                  e.stateTimer = 0.35;
                }
              } else {
                e.state = 'STRIKE';
                e.stateTimer = 0.32;
              }
            }
          }
        } else if (e.state === 'STRIKE') {
          e.stateTimer -= dt;
          if (e.stateTimer <= 0) {
            e.state = 'PATROL';
            e.stateTimer = 0.6;
          }
        }
      }
    }

    updateProjectiles(dt) {
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const pr = this.projectiles[i];
        const nx = pr.x + pr.vx * dt;
        const ny = pr.y + pr.vy * dt;
        const nvy = pr.fromBoss ? pr.vy : pr.vy - 1.5 * dt;
        const nLife = pr.life - dt;

        let hitWall = false;
        for (const p of this.platforms) {
          if (p.isSolid && nx >= p.def.x && nx <= p.def.right && ny >= p.def.y && ny <= p.def.top) {
            hitWall = true;
            break;
          }
        }
        const lowY = this.py + 0.1;
        const topY = this.rollingTimer > 0 ? this.py + 0.72 : this.py + PLAYER_HEIGHT;
        const hitPlayer = this.invulnTimer <= 0 && Math.abs(nx - this.px) < 0.45 && ny >= lowY && ny <= topY;
        if (hitPlayer) {
          if (this.blocking && this.facing !== (pr.vx >= 0 ? 1 : -1)) {
            this.playCue('PARRY');
            this.spawnDust(nx, ny, 8, '#2ee6c5');
          } else {
            this.damagePlayer(pr.fromBoss ? 18 : 14, pr.vx >= 0 ? 1 : -1);
          }
          this.projectiles.splice(i, 1);
        } else if (hitWall || nLife <= 0) {
          this.projectiles.splice(i, 1);
        } else {
          pr.x = nx;
          pr.y = ny;
          pr.vy = nvy;
          pr.life = nLife;
        }
      }
    }

    updateParticlesAndArcs(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.life -= dt;
        if (pt.life <= 0) this.particles.splice(i, 1);
        else {
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.vy -= 9 * dt;
        }
      }
      for (let i = this.slashArcs.length - 1; i >= 0; i--) {
        this.slashArcs[i].life -= dt;
        if (this.slashArcs[i].life <= 0) this.slashArcs.splice(i, 1);
      }
    }

    findNearbySwitch() {
      return this.switches.find(
        (sw) => !sw.activated && Math.abs(this.px - sw.def.x) < 1.35 && Math.abs(this.py - sw.def.y) < 1.4
      ) || null;
    }

    activateSwitch(sw) {
      sw.activated = true;
      sw.timerRemaining = sw.def.timedSeconds;
      this.playCue('SWITCH_PULL');
      this.playCue('GATE_OPEN');
      this.spawnDust(sw.def.x, sw.def.y + 0.6, 10, '#f5b041');
      this.showBanner(
        sw.def.timedSeconds > 0
          ? `Timed Gate opened (${Math.round(sw.def.timedSeconds)}s) — Sprint!`
          : 'Ancient Gate unsealed!'
      );
    }

    allBlockingGatesOpen() {
      return !this.gates.some((g) => g.isBlocking);
    }

    isNearExitPortal() {
      return (
        Math.abs(this.px - this.currentMission.exitPortal.x) < 1.6 &&
        Math.abs(this.py - this.currentMission.exitPortal.y) < 1.6 &&
        this.allBlockingGatesOpen()
      );
    }

    completeMission() {
      this.playCue('MISSION_WIN');
      const prev = this.progressMap[this.currentMission.id];
      const bestRelics = Math.max(prev ? prev.bestRelics : 0, this.relicsCollected);
      const bestTime = prev && prev.completed && prev.bestTimeSec > 0 ? Math.min(prev.bestTimeSec, this.elapsed) : this.elapsed;
      this.progressMap[this.currentMission.id] = { completed: true, bestRelics, bestTimeSec: bestTime };
      this.mode = this.currentMission.id >= MISSIONS.length ? 'CAMPAIGN_COMPLETE' : 'MISSION_WON';
    }

    damagePlayer(amount, knockbackDir) {
      if (this.invulnTimer > 0) return;
      this.hp = Math.max(0, this.hp - amount);
      this.invulnTimer = 0.72;
      this.shakeAmount = 0.42;
      if (knockbackDir !== 0) this.vx = knockbackDir * 4.5;
      this.playCue('HURT');
      this.spawnDust(this.px, this.py + 0.9, 10, '#e94b5a');
      if (this.hp <= 0) this.mode = 'MISSION_LOST';
    }

    spawnDust(x, y, count, color) {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI;
        const spd = 1.2 + Math.random() * 3.5;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * spd * (Math.random() < 0.5 ? 1 : -1),
          vy: Math.sin(angle) * spd + 0.8,
          size: 0.08 + Math.random() * 0.1,
          color,
          life: 0.35 + Math.random() * 0.25,
          maxLife: 0.6,
        });
      }
    }

    getSnapshot() {
      const sw = this.findNearbySwitch();
      const nearExit = this.isNearExitPortal();
      const boss = this.enemies.find((e) => e.kind === 'WARDEN_BOSS' && e.state !== 'DEAD');
      return {
        mode: this.mode,
        missionId: this.currentMission.id,
        missionTitle: this.currentMission.title,
        missionObjective: this.currentMission.objective,
        biome: this.currentMission.biome,
        playerX: this.px,
        playerY: this.py,
        facing: this.facing,
        onGround: this.onGround,
        rollingTimer: this.rollingTimer,
        slashTimer: this.slashTimer,
        comboStep: this.comboStep,
        blocking: this.blocking,
        walkPhase: this.walkPhase,
        hp: this.hp,
        maxHp: this.maxHp,
        invulnTimer: this.invulnTimer,
        elapsed: this.elapsed,
        relicsCollected: this.relicsCollected,
        totalRelics: this.relics.length,
        enemiesDefeated: this.enemiesDefeated,
        camX: this.camX,
        camY: this.camY,
        shakeAmount: this.shakeAmount,
        bannerMessage: this.bannerMessage,
        activePrompt: sw ? 'PULL LEVER' : nearExit ? 'ENTER PORTAL' : null,
        bossHp: boss ? boss.hp : null,
        bossMaxHp: boss ? boss.maxHp : null,
        soundEnabled: this.soundEnabled,
        platforms: this.platforms,
        switches: this.switches,
        gates: this.gates,
        spikes: this.currentMission.spikes,
        pendulums: this.currentMission.pendulums,
        relics: this.relics,
        elixirs: this.elixirs,
        torches: this.currentMission.torches,
        enemies: this.enemies,
        projectiles: this.projectiles,
        particles: this.particles,
        slashArcs: this.slashArcs,
        exitPortal: this.currentMission.exitPortal,
        progressMap: this.progressMap,
      };
    }
  }

  return {
    MISSIONS,
    getMission,
    isSpikeExtended,
    pendulumTip,
    MirageGameEngine,
  };
});
