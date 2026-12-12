import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const Core = require('./engine.js');

test('Web catalog defines 7 unique missions with 3 relics and valid gates', () => {
  assert.equal(Core.MISSIONS.length, 7);
  assert.deepEqual(Core.MISSIONS.map((m) => m.id), [1, 2, 3, 4, 5, 6, 7]);
  for (const m of Core.MISSIONS) {
    assert.equal(m.relics.length, 3);
    assert.ok(m.platforms.length > 0);
    const gateIds = new Set(m.gates.map((g) => g.id));
    for (const sw of m.switches) {
      assert.ok(gateIds.has(sw.targetGateId));
    }
  }
});

test('Web engine supports movement, jump, dodge roll, pit recovery, pause, and exit', () => {
  const cues = [];
  const engine = new Core.MirageGameEngine((cue) => cues.push(cue));
  engine.startMission(1);

  for (let i = 0; i < 15; i++) engine.step(0.02, {});
  assert.equal(engine.getSnapshot().onGround, true);

  for (let i = 0; i < 10; i++) engine.step(0.02, { right: true });
  assert.ok(engine.getSnapshot().playerX > 3.0);

  engine.step(0.02, { jumpPressed: true });
  engine.step(0.02, {});
  assert.equal(engine.getSnapshot().onGround, false);
  assert.ok(cues.includes('JUMP'));

  for (let i = 0; i < 60; i++) engine.step(0.02, {});
  engine.step(0.02, { rollPressed: true, right: true });
  assert.ok(engine.getSnapshot().rollingTimer > 0);
  assert.ok(cues.includes('ROLL'));

  // Pause & Resume
  engine.setPaused(true);
  assert.equal(engine.getSnapshot().mode, 'PAUSED');
  engine.setPaused(false);
  assert.equal(engine.getSnapshot().mode, 'PLAYING');

  // Walk into gap for pit recovery (-20 HP)
  for (let i = 0; i < 150; i++) {
    const s = engine.getSnapshot();
    if (s.hp < 100) break;
    engine.step(0.02, { right: s.playerX < 11.8 });
  }
  assert.equal(engine.getSnapshot().hp, 80);

  // Exit session
  engine.openExited();
  assert.equal(engine.getSnapshot().mode, 'EXITED');
});

test('Web engine handles parry stagger, 3-hit melee combo, and Mission 7 boss gate', () => {
  const cues = [];
  const engine = new Core.MirageGameEngine((cue) => cues.push(cue));
  engine.startMission(1);

  for (let step = 0; step < 300; step++) {
    const s = engine.getSnapshot();
    if (s.playerX >= 25.0 && s.onGround) break;
    const jump = (s.playerX >= 9.8 && s.playerX <= 11.2 || s.playerX >= 20.1 && s.playerX <= 21.5) && s.onGround;
    engine.step(0.02, { right: true, jumpPressed: jump });
  }
  assert.ok(engine.getSnapshot().playerX >= 24.0);

  let parried = false;
  for (let i = 0; i < 200; i++) {
    const s = engine.getSnapshot();
    const sentry = s.enemies.find((e) => e.id === 'm1_e1');
    const needRight = sentry.x > s.playerX;
    if ((needRight && s.facing < 0) || (!needRight && s.facing > 0)) {
      engine.step(0.02, { right: needRight, left: !needRight });
    } else {
      engine.step(0.02, { blockHeld: true });
    }
    if (engine.getSnapshot().enemies.find((e) => e.id === 'm1_e1').state === 'STAGGERED') {
      parried = true;
      break;
    }
  }
  assert.ok(parried);
  assert.ok(cues.includes('PARRY'));

  for (let hit = 0; hit < 4; hit++) {
    const s = engine.getSnapshot();
    const sentry = s.enemies.find((e) => e.id === 'm1_e1');
    if (sentry.state === 'DEAD') break;
    const faceRight = sentry.x >= s.playerX;
    if (Math.abs(sentry.x - s.playerX) > 1.5) {
      for (let k = 0; k < 6; k++) engine.step(0.02, { right: faceRight, left: !faceRight });
    } else if ((faceRight && s.facing < 0) || (!faceRight && s.facing > 0)) {
      engine.step(0.02, { right: faceRight, left: !faceRight });
    }
    engine.step(0.02, { slashPressed: true });
    for (let k = 0; k < 16; k++) engine.step(0.02, {});
  }
  assert.equal(engine.getSnapshot().enemies.find((e) => e.id === 'm1_e1').state, 'DEAD');

  engine.startMission(7);
  assert.equal(engine.getSnapshot().bossHp, 320);
  assert.equal(engine.getSnapshot().gates[0].isBlocking, true);
});
