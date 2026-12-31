/* Interactive Fireworks, Sky Lanterns & "2027" Aerial Show Engine */
window.NY2027 = window.NY2027 || {};

(function (ns) {
  'use strict';

  const PALETTES = {
    mix: [
      ['#f5d061', '#fff3b0', '#d4af37'],
      ['#38bdf8', '#bae6fd', '#f5d061'],
      ['#fb7185', '#fecdd3', '#f5d061'],
      ['#34d399', '#a7f3d0', '#38bdf8'],
      ['#f8fafc', '#f5d061', '#e2e8f0']
    ],
    gold: [
      ['#f5d061', '#fff8dc', '#d4af37'],
      ['#fde047', '#fef08a', '#b8860b'],
      ['#f8fafc', '#f5d061', '#e8b923']
    ],
    cyan: [
      ['#38bdf8', '#bae6fd', '#0ea5e9'],
      ['#7dd3fc', '#f8fafc', '#38bdf8'],
      ['#38bdf8', '#f5d061', '#a78bfa']
    ],
    rose: [
      ['#fb7185', '#fecdd3', '#f43f5e'],
      ['#fda4af', '#f5d061', '#fff1f2'],
      ['#e879f9', '#fb7185', '#f8fafc']
    ],
    emerald: [
      ['#34d399', '#a7f3d0', '#10b981'],
      ['#6ee7b7', '#38bdf8', '#f5d061'],
      ['#34d399', '#f8fafc', '#fde047']
    ]
  };

  const BURST_STYLES = ['chrysanthemum', 'willow', 'ring', 'double', 'palm', 'spiral'];

  const SHOW_PRESETS = {
    calm: { intervalMs: 2400, burstStyle: 'willow', paletteKey: 'gold', density: 0.9 },
    party: { intervalMs: 1450, burstStyle: 'random', paletteKey: 'mix', density: 1.05 },
    finale: { intervalMs: 780, burstStyle: 'random', paletteKey: 'mix', density: 1.2 }
  };

  const engine = {
    canvas: null,
    ctx: null,
    width: window.innerWidth,
    height: window.innerHeight,
    dpr: 1,
    stars: [],
    shootingStars: [],
    rockets: [],
    particles: [],
    lanterns: [],
    rafId: null,
    lastAutoLaunch: 0,
    lastAutoLantern: 0,
    lastShootingStar: 0,
    lastFrameTime: 0,
    fps: 60,
    fpsSampleAt: 0,
    fpsFrames: 0,
    performanceScale: 1,
    ambientFlashes: [],
    pointerDownAt: 0,
    lastTapAt: 0,
    holdTimer: null,
    totalLaunched: 0,
    totalLanterns: 0,

    config: {
      paletteKey: 'mix',
      burstStyle: 'random',
      showMode: 'party',
      density: 1.0,
      autoLaunch: true,
      intervalMs: 1450,
      celebrationBoost: false
    },

    onCountChange: null,

    init(canvasId) {
      this.canvas = document.getElementById(canvasId);
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext('2d', { alpha: true });

      this.resize();
      window.addEventListener('resize', () => this.resize());

      this.canvas.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        this.pointerDownAt = performance.now();
        const x = e.clientX;
        const y = e.clientY;
        clearTimeout(this.holdTimer);
        this.holdTimer = setTimeout(() => {
          this.launchSalvo(ns.isMobile() ? 3 : 5, 105);
          this.pointerDownAt = 0;
        }, 520);
        if (this.lastTapAt && performance.now() - this.lastTapAt < 320) {
          clearTimeout(this.holdTimer);
          this.launchSalvo(ns.isMobile() ? 4 : 7, 95);
          this.lastTapAt = 0;
        } else {
          this.lastTapAt = performance.now();
          this.launch(x, y, 1.12, false);
        }
      });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach((type) => {
        this.canvas.addEventListener(type, () => clearTimeout(this.holdTimer), { passive: true });
      });
      document.addEventListener('visibilitychange', () => {
        this.lastFrameTime = 0;
        if (document.hidden && this.rafId) cancelAnimationFrame(this.rafId);
        else if (!document.hidden && this.ctx) this.rafId = requestAnimationFrame((t) => this.loop(t));
      });

      // Release a couple of ambient lanterns on start
      if (!ns.prefersReducedMotion) {
        this.launchLantern('', true);
        setTimeout(() => this.launchLantern('', true), 1200);
      }

      if (this.rafId) cancelAnimationFrame(this.rafId);
      this.rafId = requestAnimationFrame((t) => this.loop(t));
    },

    setShowMode(mode) {
      const preset = SHOW_PRESETS[mode];
      if (!preset) return;
      this.config.showMode = mode;
      this.config.intervalMs = preset.intervalMs;
      this.config.burstStyle = preset.burstStyle;
      this.config.paletteKey = preset.paletteKey;
      this.config.density = preset.density;
      if (mode === 'finale') {
        this.launchChoreographedFinale();
      } else if (mode === 'calm') {
        this.launchLantern('', true);
        this.launchLantern('', true);
      }
    },

    maxParticles() {
      const base = ns.isMobile() ? 430 : 980;
      const scale = Math.max(0.48, Math.min(1, this.performanceScale));
      return Math.floor(base * scale * Math.max(0.6, Math.min(1.35, this.config.density)));
    },

    resize() {
      if (!this.canvas || !this.ctx) return;
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.buildStars();
    },

    buildStars() {
      const count = Math.min(Math.floor((this.width * this.height) / 11500), 145);
      this.stars = [];
      for (let i = 0; i < count; i++) {
        this.stars.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height * 0.9,
          r: Math.random() * 1.45 + 0.3,
          alpha: Math.random() * 0.48 + 0.16,
          speed: Math.random() * 1.9 + 0.5,
          phase: Math.random() * Math.PI * 2,
          tint: i % 9 === 0 ? '245, 208, 97' : i % 11 === 0 ? '125, 211, 252' : '248, 250, 252'
        });
      }
    },

    pickPalette() {
      const list = PALETTES[this.config.paletteKey] || PALETTES.mix;
      return list[Math.floor(Math.random() * list.length)];
    },

    pickStyle() {
      if (this.config.burstStyle && this.config.burstStyle !== 'random') {
        return this.config.burstStyle;
      }
      return BURST_STYLES[Math.floor(Math.random() * BURST_STYLES.length)];
    },

    incrementCounter() {
      this.totalLaunched += 1;
      if (typeof this.onCountChange === 'function') {
        this.onCountChange(this.totalLaunched, this.totalLanterns);
      }
    },

    launch(targetX, targetY, scale = 1, silent = false) {
      const tx = Math.max(44, Math.min(this.width - 44, targetX));
      const ty = Math.max(54, Math.min(this.height * 0.72, targetY));
      const startX = tx + (Math.random() - 0.5) * Math.min(180, this.width * 0.22);
      const startY = this.height + 10;
      const palette = this.pickPalette();
      const style = this.pickStyle();

      const angle = Math.atan2(ty - startY, tx - startX);
      const dist = Math.hypot(tx - startX, ty - startY);
      const speed = Math.max(10, Math.min(17.5, dist / 27));

      this.rockets.push({
        x: startX,
        y: startY,
        tx,
        ty,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        palette,
        style,
        scale,
        trail: []
      });

      this.incrementCounter();
      if (!silent && ns.audio) ns.audio.playLaunch();
    },

    launchSalvo(count = 4, delayMs = 200) {
      for (let i = 0; i < count; i++) {
        setTimeout(() => {
          const x = this.width * (0.12 + Math.random() * 0.76);
          const y = this.height * (0.13 + Math.random() * 0.36);
          this.launch(x, y, 0.96 + Math.random() * 0.34, i > 1);
        }, i * delayMs);
      }
    },

    launchChoreographedFinale() {
      const count = ns.isMobile() ? 5 : 9;
      for (let i = 0; i < count; i++) {
        const ratio = count > 1 ? i / (count - 1) : 0.5;
        setTimeout(() => {
          this.launch(this.width * (0.1 + ratio * 0.8), this.height * (0.18 + Math.sin(ratio * Math.PI) * 0.08), 1.18, i > 2);
        }, i * 140);
      }
      setTimeout(() => this.launchTextBurst('2027'), count * 140 + 260);
    },

    launchLantern(label = '', ambient = false) {
      const maxLanterns = ns.isMobile() ? 10 : 18;
      if (this.lanterns.length >= maxLanterns) this.lanterns.shift();

      const scale = ambient ? 0.65 + Math.random() * 0.35 : 0.98 + Math.random() * 0.2;
      this.lanterns.push({
        x: this.width * (0.12 + Math.random() * 0.76),
        y: this.height + 24,
        vy: (ambient ? 0.42 : 0.68) + Math.random() * 0.25,
        swayAmp: 0.35 + Math.random() * 0.45,
        swaySpeed: 0.001 + Math.random() * 0.001,
        phase: Math.random() * Math.PI * 2,
        scale,
        alpha: ambient ? 0.55 + Math.random() * 0.25 : 0.95,
        label: String(label || '').trim().slice(0, 18),
        flickerPhase: Math.random() * Math.PI * 2
      });

      if (!ambient) {
        this.totalLanterns += 1;
        if (typeof this.onCountChange === 'function') {
          this.onCountChange(this.totalLaunched, this.totalLanterns);
        }
      }
    },

    launchTextBurst(text = '2027') {
      const off = document.createElement('canvas');
      const w = ns.isMobile() ? 260 : 420;
      const h = ns.isMobile() ? 90 : 130;
      off.width = w;
      off.height = h;
      const oc = off.getContext('2d');
      oc.fillStyle = '#fff';
      oc.textAlign = 'center';
      oc.textBaseline = 'middle';
      oc.font = `700 ${ns.isMobile() ? 66 : 104}px Georgia, serif`;
      oc.fillText(text, w / 2, h / 2);

      const img = oc.getImageData(0, 0, w, h).data;
      const step = ns.isMobile() ? 6 : 7;
      const cx = this.width * 0.5;
      const cy = this.height * (ns.isMobile() ? 0.24 : 0.22);
      const colors = ['#f5d061', '#fff8dc', '#38bdf8'];
      let spawned = 0;

      const available = Math.max(0, this.maxParticles() - this.particles.length);
      for (let y = 0; y < h && spawned < available; y += step) {
        for (let x = 0; x < w && spawned < available; x += step) {
          const alpha = img[(y * w + x) * 4 + 3];
          if (alpha > 150) {
            const px = cx + (x - w / 2) * (ns.isMobile() ? 0.92 : 1.08);
            const py = cy + (y - h / 2) * (ns.isMobile() ? 0.92 : 1.08);
            this.particles.push({
              x: px,
              y: py,
              px,
              py,
              vx: (Math.random() - 0.5) * 0.45,
              vy: (Math.random() - 0.5) * 0.35 - 0.15,
              color: colors[spawned % colors.length],
              size: ns.isMobile() ? 2.1 : 2.5,
              alpha: 1,
              decay: 0.0055 + Math.random() * 0.003,
              gravity: 0.014,
              shimmer: true,
              drag: 0.985
            });
            spawned += 1;
          }
        }
      }
      this.incrementCounter();
      if (ns.audio) ns.audio.playBurst(1.1);
    },

    spawnParticle(x, y, vx, vy, color, size, decay, gravity, shimmer, drag = 0.968) {
      this.particles.push({
        x, y, px: x, py: y, vx, vy, color, size, alpha: 1, decay, gravity, shimmer, drag
      });
    },

    explode(x, y, palette, style, scale = 1) {
      this.ambientFlashes.push({ x, y, radius: 0, alpha: Math.min(0.2, 0.08 + scale * 0.055), color: palette[0] || '#f5d061' });
      if (this.ambientFlashes.length > 5) this.ambientFlashes.shift();
      const cap = this.maxParticles();
      if (this.particles.length >= cap) {
        this.particles.splice(0, Math.min(100, this.particles.length));
      }

      const base = (ns.isMobile() ? 42 : 70) * this.config.density;
      const count = Math.max(18, Math.min(Math.floor(base * scale), cap - this.particles.length));
      if (ns.audio) ns.audio.playBurst(Math.min(1.25, 0.65 + scale * 0.35));

      if (style === 'ring') {
        for (let i = 0; i < count; i++) {
          const a = (Math.PI * 2 * i) / count;
          const spd = (4.1 + Math.random() * 0.45) * scale;
          this.spawnParticle(x, y, Math.cos(a) * spd, Math.sin(a) * spd, palette[i % palette.length], 1.85, 0.011, 0.036, true, 0.972);
        }
      } else if (style === 'willow') {
        for (let i = 0; i < count; i++) {
          const a = Math.random() * Math.PI * 2;
          const spd = (1.1 + Math.random() * 3.8) * scale;
          this.spawnParticle(x, y, Math.cos(a) * spd, Math.sin(a) * spd, '#f5d061', 1.45, 0.0072, 0.068, true, 0.976);
        }
      } else if (style === 'double') {
        const outer = Math.floor(count * 0.64);
        const inner = count - outer;
        for (let i = 0; i < outer; i++) {
          const a = (Math.PI * 2 * i) / outer + (Math.random() - 0.5) * 0.08;
          const spd = (4.6 + Math.random() * 1.1) * scale;
          this.spawnParticle(x, y, Math.cos(a) * spd, Math.sin(a) * spd, palette[0], 1.8, 0.012, 0.044, false);
        }
        for (let i = 0; i < inner; i++) {
          const a = (Math.PI * 2 * i) / inner + (Math.random() - 0.5) * 0.08;
          const spd = (2.1 + Math.random() * 0.9) * scale;
          this.spawnParticle(x, y, Math.cos(a) * spd, Math.sin(a) * spd, palette[1] || '#38bdf8', 1.65, 0.014, 0.035, true);
        }
      } else if (style === 'palm') {
        const arms = 6;
        for (let i = 0; i < count; i++) {
          const armAngle = ((i % arms) / arms) * Math.PI * 2 + (Math.random() - 0.5) * 0.16;
          const spd = (1.8 + Math.random() * 4.5) * scale;
          this.spawnParticle(x, y, Math.cos(armAngle) * spd, Math.sin(armAngle) * spd, palette[i % palette.length], 2.1, 0.011, 0.056, true, 0.964);
        }
      } else if (style === 'spiral') {
        for (let i = 0; i < count; i++) {
          const ratio = i / count;
          const a = ratio * Math.PI * 8;
          const spd = (1.2 + ratio * 4.8) * scale;
          this.spawnParticle(x, y, Math.cos(a) * spd, Math.sin(a) * spd, palette[i % palette.length], 1.75, 0.011, 0.032, true, 0.971);
        }
      } else {
        for (let i = 0; i < count; i++) {
          const a = Math.random() * Math.PI * 2;
          const spd = (1.3 + Math.pow(Math.random(), 0.72) * 5.2) * scale;
          this.spawnParticle(x, y, Math.cos(a) * spd, Math.sin(a) * spd, palette[i % palette.length], 1.3 + Math.random() * 1.1, 0.009 + Math.random() * 0.01, 0.05, Math.random() > 0.6);
        }
      }

      const core = Math.min(12, Math.max(0, cap - this.particles.length));
      for (let j = 0; j < core; j++) {
        const a = Math.random() * Math.PI * 2;
        const spd = (0.4 + Math.random() * 1.7) * scale;
        this.spawnParticle(x, y, Math.cos(a) * spd, Math.sin(a) * spd, '#fffdf0', 1.65, 0.028, 0.02, true);
      }
    },

    spawnShootingStar() {
      const startX = Math.random() * this.width * 0.8 + this.width * 0.1;
      const startY = Math.random() * this.height * 0.35;
      this.shootingStars.push({
        x: startX,
        y: startY,
        vx: -(7 + Math.random() * 4),
        vy: 3.2 + Math.random() * 2.1,
        len: 70 + Math.random() * 50,
        alpha: 0.95
      });
    },

    drawStars(time) {
      const ctx = this.ctx;
      for (let i = 0; i < this.stars.length; i++) {
        const s = this.stars[i];
        const tw = ns.prefersReducedMotion
          ? s.alpha
          : s.alpha * (0.55 + 0.45 * Math.sin(time * 0.0013 * s.speed + s.phase));
        ctx.fillStyle = `rgba(${s.tint}, ${tw.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    },

    drawLanterns(time) {
      const ctx = this.ctx;
      for (let i = this.lanterns.length - 1; i >= 0; i--) {
        const l = this.lanterns[i];
        l.y -= l.vy;
        l.x += Math.sin(time * l.swaySpeed + l.phase) * l.swayAmp;

        const flicker = 0.88 + 0.12 * Math.sin(time * 0.012 + l.flickerPhase);
        const w = 18 * l.scale;
        const h = 24 * l.scale;

        ctx.save();
        ctx.translate(l.x, l.y);
        ctx.globalAlpha = l.alpha * Math.min(1, Math.max(0, l.y / 90));

        // Soft warm aura
        const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 34 * l.scale);
        glow.addColorStop(0, `rgba(255, 214, 102, ${0.42 * flicker})`);
        glow.addColorStop(0.5, `rgba(245, 158, 11, ${0.14 * flicker})`);
        glow.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, 34 * l.scale, 0, Math.PI * 2);
        ctx.fill();

        // Paper lantern body
        const bodyGrad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
        bodyGrad.addColorStop(0, '#fde68a');
        bodyGrad.addColorStop(0.55, '#f59e0b');
        bodyGrad.addColorStop(1, '#b45309');
        ctx.fillStyle = bodyGrad;
        ctx.beginPath();
        ctx.moveTo(-w * 0.42, -h * 0.48);
        ctx.quadraticCurveTo(w * 0.65, -h * 0.25, w * 0.34, h * 0.46);
        ctx.lineTo(-w * 0.34, h * 0.46);
        ctx.quadraticCurveTo(-w * 0.65, -h * 0.25, -w * 0.42, -h * 0.48);
        ctx.closePath();
        ctx.fill();

        // Inner flame highlight
        ctx.fillStyle = '#fffbeb';
        ctx.beginPath();
        ctx.arc(0, h * 0.22, 3.2 * l.scale * flicker, 0, Math.PI * 2);
        ctx.fill();

        // Optional name tag
        if (l.label) {
          ctx.font = `600 ${Math.round(11 * l.scale)}px "Plus Jakarta Sans", sans-serif`;
          ctx.textAlign = 'center';
          ctx.fillStyle = 'rgba(255, 248, 220, 0.92)';
          ctx.fillText(l.label, 0, h * 0.85);
        }

        ctx.restore();

        if (l.y < -60) this.lanterns.splice(i, 1);
      }
    },

    drawShootingStars() {
      const ctx = this.ctx;
      for (let i = this.shootingStars.length - 1; i >= 0; i--) {
        const st = this.shootingStars[i];
        const tailX = st.x - st.vx * (st.len / 10);
        const tailY = st.y - st.vy * (st.len / 10);

        const grad = ctx.createLinearGradient(st.x, st.y, tailX, tailY);
        grad.addColorStop(0, `rgba(255, 250, 224, ${st.alpha})`);
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)');

        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();

        st.x += st.vx;
        st.y += st.vy;
        st.alpha -= 0.018;
        if (st.alpha <= 0) this.shootingStars.splice(i, 1);
      }
    },

    loop(time) {
      const ctx = this.ctx;
      if (!ctx || document.hidden) return;
      if (this.lastFrameTime) {
        const delta = Math.min(100, Math.max(1, time - this.lastFrameTime));
        this.fps = this.fps * 0.88 + (1000 / delta) * 0.12;
        this.fpsFrames += 1;
        if (time - this.fpsSampleAt > 1600 && this.fpsFrames > 8) {
          this.performanceScale = this.fps < 38 ? 0.58 : this.fps < 48 ? 0.76 : this.fps > 56 ? 1 : 0.88;
          this.fpsSampleAt = time;
          this.fpsFrames = 0;
        }
      }
      this.lastFrameTime = time;
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      ctx.globalCompositeOperation = 'source-over';
      if (isLight) {
        ctx.fillStyle = ns.prefersReducedMotion ? 'rgba(247, 244, 236, 0.96)' : 'rgba(247, 244, 236, 0.28)';
      } else {
        ctx.fillStyle = ns.prefersReducedMotion ? 'rgba(4, 6, 13, 0.94)' : 'rgba(4, 6, 13, 0.22)';
      }
      ctx.fillRect(0, 0, this.width, this.height);

      if (!isLight) this.drawStars(time);
      this.drawShootingStars();
      this.drawLanterns(time);

      // Soft sky reflection from recent large bursts.
      for (let i = this.ambientFlashes.length - 1; i >= 0; i--) {
        const flash = this.ambientFlashes[i];
        flash.radius += 9;
        flash.alpha *= 0.91;
        if (flash.alpha < 0.004) { this.ambientFlashes.splice(i, 1); continue; }
        const glow = ctx.createRadialGradient(flash.x, flash.y, 0, flash.x, flash.y, flash.radius);
        glow.addColorStop(0, flash.color + '55');
        glow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = flash.alpha;
        ctx.fillStyle = glow;
        ctx.fillRect(flash.x - flash.radius, flash.y - flash.radius, flash.radius * 2, flash.radius * 2);
      }
      ctx.globalAlpha = 1;

      ctx.globalCompositeOperation = isLight ? 'source-over' : 'lighter';

      // Rockets
      for (let i = this.rockets.length - 1; i >= 0; i--) {
        const r = this.rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 9) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.038;

        if (r.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(r.trail[0].x, r.trail[0].y);
          for (let k = 1; k < r.trail.length; k++) {
            ctx.lineTo(r.trail[k].x, r.trail[k].y);
          }
          ctx.strokeStyle = isLight ? '#9a6b08' : r.palette[0];
          ctx.lineWidth = 2;
          ctx.globalAlpha = 0.72;
          ctx.stroke();
        }

        ctx.globalAlpha = 1;
        ctx.fillStyle = isLight ? '#9a6b08' : '#fff8dc';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
        ctx.fill();

        if (Math.hypot(r.tx - r.x, r.ty - r.y) < 18 || r.vy >= 0 || r.y <= r.ty) {
          this.explode(r.x, r.y, r.palette, r.style, r.scale);
          this.rockets.splice(i, 1);
        }
      }

      // Particles
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.px = p.x;
        p.py = p.y;
        p.vx *= p.drag;
        p.vy *= p.drag;
        p.vy += p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;

        if (p.alpha <= 0.012) {
          this.particles.splice(i, 1);
          continue;
        }

        const twinkle = p.shimmer && Math.random() > 0.72 ? 0.42 : 1;
        ctx.globalAlpha = Math.max(0, p.alpha * twinkle);
        ctx.strokeStyle = isLight && p.color === '#fffdf0' ? '#b8860b' : p.color;
        ctx.lineWidth = p.size;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.px, p.py);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();

        if (!isLight && p.size >= 1.9 && p.alpha > 0.35) {
          ctx.fillStyle = '#fffdf2';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.48, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;

      if (!ns.prefersReducedMotion && this.config.autoLaunch) {
        const activeInterval = this.config.celebrationBoost
          ? Math.max(680, this.config.intervalMs * 0.74)
          : this.config.intervalMs;

        if (time - this.lastAutoLaunch > activeInterval && this.rockets.length < 7) {
          this.lastAutoLaunch = time;
          this.launch(
            this.width * (0.1 + Math.random() * 0.8),
            this.height * (0.12 + Math.random() * 0.38),
            this.config.celebrationBoost ? 1.05 + Math.random() * 0.28 : 0.96,
            true
          );
        }

        if (time - this.lastAutoLantern > 7500) {
          this.lastAutoLantern = time;
          this.launchLantern('', true);
        }

        if (time - this.lastShootingStar > 6800 && Math.random() > 0.4) {
          this.lastShootingStar = time;
          this.spawnShootingStar();
        }
      }

      this.rafId = requestAnimationFrame((t) => this.loop(t));
    }
  };

  ns.fireworks = engine;
})(window.NY2027);
