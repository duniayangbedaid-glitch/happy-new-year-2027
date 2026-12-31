/* Real-time Countdown, Auto-Transition & Global Multi-Timezone Board */
window.NY2027 = window.NY2027 || {};

(function (ns) {
  'use strict';

  const TARGET_2027 = new Date(2027, 0, 1, 0, 0, 0, 0).getTime();

  const WORLD_ZONES = [
    { city: 'Jakarta', label: 'WIB', tz: 'Asia/Jakarta' },
    { city: 'Makassar', label: 'WITA', tz: 'Asia/Makassar' },
    { city: 'Jayapura', label: 'WIT', tz: 'Asia/Jayapura' },
    { city: 'Tokyo', label: 'JST', tz: 'Asia/Tokyo' },
    { city: 'Singapura', label: 'SGT', tz: 'Asia/Singapore' },
    { city: 'Dubai', label: 'GST', tz: 'Asia/Dubai' },
    { city: 'London', label: 'GMT', tz: 'Europe/London' },
    { city: 'New York', label: 'EST', tz: 'America/New_York' }
  ];

  const countdown = {
    simulationTarget: null,
    isCelebration: false,
    hasCelebratedTransition: false,
    timerId: null,

    init() {
      this.els = {
        statusText: document.getElementById('status-text'),
        statusDot: document.getElementById('status-dot'),
        eyebrow: document.getElementById('hero-eyebrow'),
        heading: document.getElementById('hero-heading'),
        subtitle: document.getElementById('hero-subtitle'),
        cdPanel: document.getElementById('countdown-panel'),
        celPanel: document.getElementById('celebration-panel'),
        liveClock: document.getElementById('live-clock'),
        liveTz: document.getElementById('live-tz'),
        days: document.getElementById('cd-days'),
        hours: document.getElementById('cd-hours'),
        minutes: document.getElementById('cd-minutes'),
        seconds: document.getElementById('cd-seconds'),
        toggleBtn: document.getElementById('mode-toggle-btn'),
        toggleLabel: document.getElementById('mode-toggle-label'),
        clocksGrid: document.getElementById('world-clocks-grid')
      };

      try {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
        if (tz && this.els.liveTz) this.els.liveTz.textContent = tz.replace(/_/g, ' ');
      } catch (_) {
        if (this.els.liveTz) this.els.liveTz.textContent = 'Waktu Lokal';
      }

      if (this.els.toggleBtn) {
        this.els.toggleBtn.addEventListener('click', () => this.toggleSimulation());
      }

      if (Date.now() >= TARGET_2027) {
        this.applyCelebration(!ns.prefersReducedMotion);
        if (!ns.prefersReducedMotion && ns.fireworks) {
          setTimeout(() => ns.fireworks.launchSalvo(4, 230), 420);
        }
      } else {
        this.applyCountdown();
      }

      if (ns.components && this.els.clocksGrid) {
        ns.components.renderSkeletonCards(this.els.clocksGrid, 4, true);
        setTimeout(() => {
          this.renderWorldClocks();
          ns.components.clearBusy(this.els.clocksGrid);
        }, 160);
      } else {
        this.renderWorldClocks();
      }

      this.tick();
      if (this.timerId) clearInterval(this.timerId);
      this.timerId = setInterval(() => this.tick(), 250);
    },

    applyCelebration(burst = false) {
      this.isCelebration = true;
      if (ns.fireworks) ns.fireworks.config.celebrationBoost = true;

      if (this.els.statusText) this.els.statusText.textContent = 'Resmi Memasuki 2027';
      if (this.els.statusDot) this.els.statusDot.classList.remove('cyan');
      if (this.els.eyebrow) this.els.eyebrow.textContent = 'Selamat Tahun Baru';
      if (this.els.heading) this.els.heading.textContent = 'Happy New Year 2027!';
      if (this.els.subtitle) {
        this.els.subtitle.textContent =
          'Semoga tahun baru ini dipenuhi kesehatan, ketenangan, pencapaian bermakna, dan cahaya harapan yang tak pernah padam.';
      }
      if (this.els.cdPanel) this.els.cdPanel.classList.add('hidden');
      if (this.els.celPanel) this.els.celPanel.classList.remove('hidden');
      if (this.els.toggleLabel) this.els.toggleLabel.textContent = 'Simulasi Hitung Mundur 15s';

      if (burst && ns.fireworks && !ns.prefersReducedMotion) {
        ns.fireworks.launchSalvo(ns.isMobile() ? 5 : 8, 175);
        if (ns.audio) ns.audio.playChime();
      }
    },

    applyCountdown() {
      this.isCelebration = false;
      if (ns.fireworks) ns.fireworks.config.celebrationBoost = false;

      if (this.els.statusText) {
        this.els.statusText.textContent = this.simulationTarget
          ? 'Pratinjau Hitung Mundur'
          : 'Menghitung Mundur ke 2027';
      }
      if (this.els.statusDot) this.els.statusDot.classList.add('cyan');
      if (this.els.eyebrow) this.els.eyebrow.textContent = 'Menuju Malam Pergantian Tahun';
      if (this.els.heading) this.els.heading.textContent = 'Menyambut 2027';
      if (this.els.subtitle) {
        this.els.subtitle.textContent =
          'Setiap detik yang berlalu membawa kita lebih dekat pada awal baru, cerita segar, dan mimpi besar di tahun 2027.';
      }
      if (this.els.cdPanel) this.els.cdPanel.classList.remove('hidden');
      if (this.els.celPanel) this.els.celPanel.classList.add('hidden');
      if (this.els.toggleLabel) this.els.toggleLabel.textContent = 'Kembali ke Perayaan 2027';
    },

    toggleSimulation() {
      if (this.isCelebration) {
        this.hasCelebratedTransition = false;
        this.simulationTarget = Date.now() + 15000;
        this.applyCountdown();
        this.tick();
        ns.toast('Simulasi hitung mundur 15 detik dimulai!');
      } else {
        this.simulationTarget = null;
        this.hasCelebratedTransition = true;
        this.applyCelebration(true);
        ns.toast('Kembali ke mode Perayaan 2027.');
      }
    },

    tick() {
      const now = Date.now();
      const nowDate = new Date(now);
      if (this.els.liveClock) {
        this.els.liveClock.textContent = `${ns.pad(nowDate.getHours())}:${ns.pad(nowDate.getMinutes())}:${ns.pad(nowDate.getSeconds())}`;
      }

      const target = this.simulationTarget || TARGET_2027;
      const diff = target - now;

      if (diff <= 0) {
        const justCrossed = !this.isCelebration && !this.hasCelebratedTransition;
        this.simulationTarget = null;
        if (justCrossed) {
          this.hasCelebratedTransition = true;
          this.applyCelebration(true);
          ns.toast('Selamat Tahun Baru 2027!');
        } else if (!this.isCelebration) {
          this.applyCelebration(false);
        }
      } else {
        if (this.isCelebration) this.applyCountdown();
        const total = Math.floor(diff / 1000);
        if (this.els.days) this.els.days.textContent = ns.pad(Math.floor(total / 86400));
        if (this.els.hours) this.els.hours.textContent = ns.pad(Math.floor((total % 86400) / 3600));
        if (this.els.minutes) this.els.minutes.textContent = ns.pad(Math.floor((total % 3600) / 60));
        if (this.els.seconds) this.els.seconds.textContent = ns.pad(total % 60);
      }

      if (Math.floor(now / 1000) !== this._lastClockSec) {
        this._lastClockSec = Math.floor(now / 1000);
        this.renderWorldClocks(nowDate);
      }
    },

    renderWorldClocks(now = new Date()) {
      const grid = this.els.clocksGrid;
      if (!grid) return;

      grid.innerHTML = WORLD_ZONES.map((z) => {
        let timeStr = '--:--:--';
        let dateStr = '';
        let year = 2026;
        try {
          timeStr = new Intl.DateTimeFormat('id-ID', {
            timeZone: z.tz,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
          }).format(now).replace(/\./g, ':');

          dateStr = new Intl.DateTimeFormat('id-ID', {
            timeZone: z.tz,
            day: 'numeric',
            month: 'short',
            year: 'numeric'
          }).format(now);

          year = Number(new Intl.DateTimeFormat('en-US', {
            timeZone: z.tz,
            year: 'numeric'
          }).format(now));
        } catch (_) {
          timeStr = '--:--:--';
        }

        const is2027 = year >= 2027;
        return ns.components.clockCard({
          city: z.city,
          label: z.label,
          timeStr,
          dateStr,
          is2027
        });
      }).join('');
    }
  };

  ns.countdown = countdown;
})(window.NY2027);
