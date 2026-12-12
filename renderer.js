// Mirage Blade — HTML5 Canvas Renderer with Anime Mascot Sprites
(function (root) {
  const BIOMES = {
    DUSK_GATE: {
      sky: ['#160d1e', '#4d2346', '#c26947'],
      far: '#231330',
      col: '#331c3d',
      face: '#6b473a',
      top: '#d99e63',
      trim: '#f5b041',
    },
    SUNKEN_CISTERN: {
      sky: ['#0b1c26', '#17404e', '#267873'],
      far: '#102935',
      col: '#193d4a',
      face: '#385c66',
      top: '#609c9b',
      trim: '#2ee6c5',
    },
    COURTYARD_BLADES: {
      sky: ['#1f0d1b', '#6d2334', '#d66945'],
      far: '#2c1324',
      col: '#471e30',
      face: '#784846',
      top: '#deb07e',
      trim: '#f5b041',
    },
    CLOCKWORK_TOWER: {
      sky: ['#14111c', '#33283d', '#8c5e3a'],
      far: '#211c2c',
      col: '#32293e',
      face: '#615044',
      top: '#c2995d',
      trim: '#ffd166',
    },
    SHADOW_CATACOMBS: {
      sky: ['#090710', '#1b142e', '#382a59'],
      far: '#110d20',
      col: '#1e1938',
      face: '#484163',
      top: '#776f99',
      trim: '#2ee6c5',
    },
    ROYAL_TREASURY: {
      sky: ['#0e221d', '#1c4738', '#8c7d3d'],
      far: '#132e26',
      col: '#1e4235',
      face: '#526e59',
      top: '#d6b463',
      trim: '#f5b041',
    },
    ECLIPSE_SANCTUM: {
      sky: ['#0a0712', '#2e1228', '#731e34'],
      far: '#170b1c',
      col: '#26122b',
      face: '#43374f',
      top: '#7a6a8c',
      trim: '#e94b5a',
    },
  };

  class MirageCanvasRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.sprites = {
        hero: this.loadImg('assets/hero.png'),
        guard: this.loadImg('assets/guard.png'),
        warden: this.loadImg('assets/warden.png'),
      };
    }

    loadImg(src) {
      const img = new Image();
      img.src = src;
      return img;
    }

    render(snap) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = this.canvas.clientWidth || window.innerWidth;
      const h = this.canvas.clientHeight || window.innerHeight;
      if (this.canvas.width !== Math.floor(w * dpr) || this.canvas.height !== Math.floor(h * dpr)) {
        this.canvas.width = Math.floor(w * dpr);
        this.canvas.height = Math.floor(h * dpr);
      }
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(dpr, dpr);

      const pal = BIOMES[snap.biome] || BIOMES.DUSK_GATE;
      const pxPerM = Math.max(38, Math.min(84, h / 9.2));
      const shakeX = snap.shakeAmount > 0 ? Math.sin(snap.elapsed * 75) * snap.shakeAmount * 14 : 0;
      const shakeY = snap.shakeAmount > 0 ? Math.cos(snap.elapsed * 63) * snap.shakeAmount * 10 : 0;

      const toX = (wx) => w * 0.5 + (wx - snap.camX) * pxPerM + shakeX;
      const toY = (wy) => h * 0.68 - (wy - snap.camY) * pxPerM + shakeY;

      // Sky gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      skyGrad.addColorStop(0, pal.sky[0]);
      skyGrad.addColorStop(0.55, pal.sky[1]);
      skyGrad.addColorStop(1, pal.sky[2]);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Moon / Eclipse
      const moonX = w * 0.78 - snap.camX * 2.5;
      const moonY = h * 0.22;
      ctx.fillStyle = snap.biome === 'ECLIPSE_SANCTUM' ? '#e94b5a' : '#ffe4a8';
      ctx.beginPath();
      ctx.arc(moonX, moonY, pxPerM * 0.55, 0, Math.PI * 2);
      ctx.fill();
      if (snap.biome !== 'ECLIPSE_SANCTUM') {
        ctx.fillStyle = pal.sky[0];
        ctx.beginPath();
        ctx.arc(moonX + pxPerM * 0.2, moonY - pxPerM * 0.1, pxPerM * 0.46, 0, Math.PI * 2);
        ctx.fill();
      }

      // Far parallax domes
      const farStep = w * 0.28;
      const farShift = -(snap.camX * pxPerM * 0.15) % (w * 0.5);
      const baseLine = h * 0.80;
      ctx.fillStyle = pal.far;
      for (let i = -1; i <= 5; i++) {
        const bx = farShift + i * farStep;
        const bh = i % 2 === 0 ? h * 0.26 : h * 0.19;
        ctx.fillRect(bx, baseLine - bh, farStep * 0.78, bh + h * 0.3);
        ctx.beginPath();
        ctx.arc(bx + farStep * 0.39, baseLine - bh, farStep * 0.24, 0, Math.PI * 2);
        ctx.fill();
      }

      // Mid colonnades
      const span = pxPerM * 5.2;
      const colShift = -(snap.camX * pxPerM * 0.4) % span;
      const colCount = Math.floor(w / span) + 3;
      for (let i = -1; i <= colCount; i++) {
        const cx = colShift + i * span;
        ctx.fillStyle = pal.col + 'aa';
        ctx.fillRect(cx, h * 0.18, pxPerM * 0.75, h * 0.85);
        ctx.fillStyle = pal.col + '77';
        ctx.fillRect(cx, h * 0.18, span, pxPerM * 0.5);
      }

      // Torches
      for (const t of snap.torches) {
        const tx = toX(t.x);
        const ty = toY(t.y);
        if (tx < -120 || tx > w + 120) continue;
        const flicker = 0.85 + 0.15 * Math.sin(snap.elapsed * 14 + t.x);
        const glow = ctx.createRadialGradient(tx, ty, 2, tx, ty, pxPerM * 1.9 * flicker);
        glow.addColorStop(0, 'rgba(245, 176, 65, 0.36)');
        glow.addColorStop(1, 'rgba(245, 176, 65, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(tx, ty, pxPerM * 1.9 * flicker, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#4a3022';
        ctx.fillRect(tx - 4, ty, 8, pxPerM * 0.6);
        ctx.fillStyle = '#ffdf85';
        ctx.beginPath();
        ctx.arc(tx, ty - 4, pxPerM * 0.14 * flicker, 0, Math.PI * 2);
        ctx.fill();
      }

      // Exit portal
      const unlocked = !snap.gates.some((g) => g.isBlocking);
      const ex = toX(snap.exitPortal.x);
      const ey = toY(snap.exitPortal.y);
      ctx.fillStyle = unlocked ? 'rgba(46, 230, 197, 0.25)' : 'rgba(233, 75, 90, 0.16)';
      ctx.fillRect(ex - pxPerM * 0.8, ey - pxPerM * 2.3, pxPerM * 1.6, pxPerM * 2.3);
      ctx.strokeStyle = unlocked ? '#2ee6c5' : '#e94b5a';
      ctx.lineWidth = 3;
      ctx.strokeRect(ex - pxPerM * 0.8, ey - pxPerM * 2.3, pxPerM * 1.6, pxPerM * 2.3);

      // Platforms
      for (const p of snap.platforms) {
        if (!p.isSolid) continue;
        const d = p.def;
        const sx = toX(d.x);
        const sy = toY(d.top);
        const sw = d.w * pxPerM;
        const sh = d.h * pxPerM;
        if (sx + sw < -80 || sx > w + 80) continue;
        const shakeOff = p.crumbleTimer > 0 ? Math.sin(snap.elapsed * 55) * 4 : 0;

        ctx.fillStyle = d.kind === 'CRUMBLING' ? '#7d563f' : d.kind === 'WALL_BLOCK' ? '#3a2c44' : pal.face;
        ctx.fillRect(sx + shakeOff, sy, sw, sh);
        ctx.fillStyle = d.kind === 'CRUMBLING' ? '#b87856' : pal.top;
        ctx.fillRect(sx + shakeOff, sy, sw, Math.min(sh, pxPerM * 0.2));
        ctx.strokeStyle = pal.trim + '88';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(sx + shakeOff, sy, sw, sh);
      }

      // Spikes
      for (const sp of snap.spikes) {
        const sx = toX(sp.x);
        const sy = toY(sp.y);
        const sw = sp.w * pxPerM;
        if (sx + sw < -60 || sx > w + 60) continue;
        const active = root.MirageCore.isSpikeExtended(sp, snap.elapsed);
        const tipH = active ? pxPerM * 0.56 : pxPerM * 0.12;
        const teeth = Math.max(3, Math.floor(sp.w * 3));
        const toothW = sw / teeth;
        ctx.fillStyle = active ? '#ff6b7a' : '#857c8f';
        for (let i = 0; i < teeth; i++) {
          const x0 = sx + i * toothW;
          ctx.beginPath();
          ctx.moveTo(x0, sy);
          ctx.lineTo(x0 + toothW * 0.5, sy - tipH);
          ctx.lineTo(x0 + toothW, sy);
          ctx.closePath();
          ctx.fill();
        }
      }

      // Gates
      for (const g of snap.gates) {
        const gd = g.def;
        const gx = toX(gd.x);
        const gyTop = toY(gd.y + gd.h);
        const gw = gd.w * pxPerM;
        const gh = gd.h * pxPerM * (1 - g.openAmount * 0.85);
        ctx.fillStyle = '#30233b';
        ctx.fillRect(gx, gyTop, gw, gh);
        ctx.strokeStyle = g.isBlocking ? '#f5b041' : '#2ee6c5';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(gx, gyTop, gw, gh);
      }

      // Switches
      for (const sw of snap.switches) {
        const sx = toX(sw.def.x);
        const sy = toY(sw.def.y);
        ctx.fillStyle = '#604b38';
        ctx.fillRect(sx - pxPerM * 0.25, sy - pxPerM * 0.16, pxPerM * 0.5, pxPerM * 0.16);
        const tilt = sw.activated ? 0.5 : -0.5;
        ctx.strokeStyle = sw.activated ? '#2ee6c5' : '#f5b041';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(sx, sy - pxPerM * 0.15);
        ctx.lineTo(sx + Math.sin(tilt) * pxPerM * 0.55, sy - pxPerM * 0.72);
        ctx.stroke();
      }

      // Pendulums
      for (const pen of snap.pendulums) {
        const px = toX(pen.pivotX);
        const py = toY(pen.pivotY);
        const tip = root.MirageCore.pendulumTip(pen, snap.elapsed);
        const tx = toX(tip.x);
        const ty = toY(tip.y);
        ctx.strokeStyle = '#9aa0ab';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(tx, ty);
        ctx.stroke();

        ctx.fillStyle = '#e5edf7';
        ctx.beginPath();
        ctx.arc(tx, ty, pxPerM * 0.46, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#e94b5a';
        ctx.lineWidth = 3;
        ctx.stroke();
      }

      // Relics & Elixirs
      for (const r of snap.relics) {
        if (r.collected) continue;
        const rx = toX(r.x);
        const ry = toY(r.y) + Math.sin(snap.elapsed * 4 + r.x) * 5;
        ctx.fillStyle = '#f5b041';
        ctx.beginPath();
        ctx.moveTo(rx, ry - pxPerM * 0.28);
        ctx.lineTo(rx + pxPerM * 0.22, ry);
        ctx.lineTo(rx, ry + pxPerM * 0.28);
        ctx.lineTo(rx - pxPerM * 0.22, ry);
        ctx.closePath();
        ctx.fill();
      }

      for (const el of snap.elixirs) {
        if (el.collected) continue;
        const ex2 = toX(el.x);
        const ey2 = toY(el.y);
        ctx.fillStyle = '#2ee6c5';
        ctx.beginPath();
        ctx.arc(ex2, ey2, pxPerM * 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Enemies (Nano Banana Anime Guard & Obsidian Warden Sprites!)
      for (const e of snap.enemies) {
        if (e.state === 'DEAD') continue;
        const ex2 = toX(e.x);
        const ey2 = toY(e.y);
        if (ex2 < -140 || ex2 > w + 140) continue;

        const isBoss = e.kind === 'WARDEN_BOSS';
        const img = isBoss ? this.sprites.warden : this.sprites.guard;
        const spriteH = pxPerM * (isBoss ? 2.55 : e.kind === 'CAPTAIN' ? 2.05 : 1.85);
        const bob = Math.sin(e.animPhase) * (e.state === 'PATROL' ? 3 : 0);

        if (e.state === 'WINDUP') {
          ctx.fillStyle = 'rgba(255, 196, 61, 0.24)';
          ctx.beginPath();
          ctx.arc(ex2, ey2 - spriteH * 0.5, spriteH * 0.55, 0, Math.PI * 2);
          ctx.fill();
        }

        this.drawAnimeSprite(ctx, img, ex2, ey2 + bob, spriteH, e.facing, e.hitFlash > 0 ? 0.55 : 1, e.state === 'STAGGERED' ? -0.18 * e.facing : 0);

        if (!isBoss && e.hp < e.maxHp) {
          const bw = pxPerM * 0.9;
          ctx.fillStyle = 'rgba(0,0,0,0.65)';
          ctx.fillRect(ex2 - bw * 0.5, ey2 - spriteH - 10, bw, 5);
          ctx.fillStyle = '#e94b5a';
          ctx.fillRect(ex2 - bw * 0.5, ey2 - spriteH - 10, bw * (e.hp / e.maxHp), 5);
        }
      }

      // Hero (Nano Banana Anime Hero Mascot!)
      const hx = toX(snap.playerX);
      const hy = toY(snap.playerY);
      const blinkAlpha = snap.invulnTimer > 0 && Math.floor(snap.elapsed * 22) % 2 === 0 ? 0.45 : 1;
      const heroH = snap.rollingTimer > 0 ? pxPerM * 1.15 : pxPerM * 1.92;
      const runTilt = snap.rollingTimer > 0
        ? snap.facing * ((1 - snap.rollingTimer / 0.28) * Math.PI * 2)
        : snap.onGround ? Math.sin(snap.walkPhase) * 0.06 : -0.08 * snap.facing;

      if (snap.blocking) {
        ctx.strokeStyle = 'rgba(46, 230, 197, 0.85)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(hx + snap.facing * pxPerM * 0.35, hy - pxPerM * 0.9, pxPerM * 0.72, -1.1, 1.1);
        ctx.stroke();
      }

      this.drawAnimeSprite(ctx, this.sprites.hero, hx, hy, heroH, snap.facing, blinkAlpha, runTilt);

      // Slash Arcs
      for (const sa of snap.slashArcs) {
        const ax = toX(sa.x);
        const ay = toY(sa.y);
        const aAlpha = Math.max(0, Math.min(1, sa.life / 0.18));
        ctx.strokeStyle = sa.comboStep === 3 ? `rgba(46, 230, 197, ${aAlpha})` : `rgba(245, 176, 65, ${aAlpha})`;
        ctx.lineWidth = sa.comboStep === 3 ? 10 : 7;
        ctx.beginPath();
        ctx.arc(ax, ay, pxPerM * 0.95, sa.facing > 0 ? -1.1 : Math.PI - 1.1, sa.facing > 0 ? 1.1 : Math.PI + 1.1);
        ctx.stroke();
      }

      // Projectiles
      for (const pr of snap.projectiles) {
        const px2 = toX(pr.x);
        const py2 = toY(pr.y);
        ctx.fillStyle = pr.fromBoss ? '#e94b5a' : '#fff0b3';
        ctx.beginPath();
        ctx.arc(px2, py2, pr.fromBoss ? 7 : 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Particles
      for (const pt of snap.particles) {
        ctx.globalAlpha = Math.max(0, Math.min(1, pt.life / pt.maxLife));
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(toX(pt.x), toY(pt.y), pt.size * pxPerM, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.restore();
    }

    drawAnimeSprite(ctx, img, footX, footY, targetHeight, facing, alpha, tiltRad) {
      if (!img || !img.complete || img.naturalWidth === 0) return;
      const aspect = img.naturalWidth / img.naturalHeight;
      const drawH = targetHeight;
      const drawW = drawH * aspect;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(footX, footY - drawH * 0.5);
      ctx.rotate(tiltRad);
      ctx.scale(facing, 1);
      ctx.drawImage(img, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
      ctx.restore();
    }
  }

  root.MirageCanvasRenderer = MirageCanvasRenderer;
})(typeof globalThis !== 'undefined' ? globalThis : window);
