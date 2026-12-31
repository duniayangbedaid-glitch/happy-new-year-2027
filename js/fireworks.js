/* Interactive Fireworks & Starfield Canvas Physics Engine */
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
    rafId: null,
    lastAutoLaunch: 0,
    lastShootingStar: 0,
    totalLaunched: 0,

    // Configurable studio options
    config: {
      paletteKey: 'mix',
      burstStyle: 'random',
      density: 1.0,
      autoLaunch: true,
      intervalMs: 1650,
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
        this.launch(e.clientX, e.clientY, 1.12, false);
      });

      if (this.rafId) cancelAnimationFrame(this.rafId);
      this.rafId = requestAnimationFrame((t) => this.loop(t));
    },

    maxParticles() {
      const base = ns.isMobile() ? 460 : 980;
      return Math.floor(base * Math.max(0.6, Math.min(1.5, this.config.density)));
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
        this.onCountChange(this.totalLaunched);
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

    spawnParticle(x, y, vx, vy, color, size, decay, gravity, shimmer, drag = 0.968) {
      this.particles.push({
        x, y, px: x, py: y, vx, vy, color, size, alpha: 1, decay, gravity, shimmer, drag
      });
    },

    explode(x, y, palette, style, scale = 1) {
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
        // Chrysanthemum default
        for (let i = 0; i < count; i++) {
          const a = Math.random() * Math.PI * 2;
          const spd = (1.3 + Math.pow(Math.random(), 0.72) * 5.2) * scale;
          this.spawnParticle(x, y, Math.cos(a) * spd, Math.sin(a) * spd, palette[i % palette.length], 1.3 + Math.random() * 1.1, 0.009 + Math.random() * 0.01, 0.05, Math.random() > 0.6);
        }
      }

      // Luminous center core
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
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = ns.prefersReducedMotion ? 'rgba(4, 6, 13, 0.94)' : 'rgba(4, 6, 13, 0.21)';
      ctx.fillRect(0, 0, this.width, this.height);

      this.drawStars(time);
      this.drawShootingStars();

      ctx.globalCompositeOperation = 'lighter';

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
          ctx.strokeStyle = r.palette[0];
          ctx.lineWidth = 2;
          ctx.globalAlpha = 0.72;
          ctx.stroke();
        }

        ctx.globalAlpha = 1;
        ctx.fillStyle = '#fff8dc';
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
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.px, p.py);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();

        if (p.size >= 1.9 && p.alpha > 0.35) {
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
          ? Math.max(700, this.config.intervalMs * 0.68)
          : this.config.intervalMs;

        if (time - this.lastAutoLaunch > activeInterval && this.rockets.length < 6) {
          this.lastAutoLaunch = time;
          this.launch(
            this.width * (0.1 + Math.random() * 0.8),
            this.height * (0.12 + Math.random() * 0.38),
            this.config.celebrationBoost ? 1.05 + Math.random() * 0.28 : 0.96,
            true
          );
          if (this.config.celebrationBoost && Math.random() > 0.55) {
            setTimeout(() => {
              this.launch(
                this.width * (0.15 + Math.random() * 0.7),
                this.height * (0.14 + Math.random() * 0.36),
                0.92,
                true
              );
            }, 260);
          }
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
