/* Main Application Orchestrator — New Year 2027 Midnight Luxury */
window.NY2027 = window.NY2027 || {};

(function (ns) {
  'use strict';

  const SECTION_LABELS = {
    top: 'Beranda',
    'studio-kembang-api': 'Studio Kembang Api',
    'kartu-harapan': 'Kartu Ucapan PNG',
    'dinding-harapan': 'Dinding Harapan',
    resolusi: 'Resolusi & Kapsul',
    'jam-dunia': 'Jam Dunia'
  };

  function initTheme() {
    const root = document.documentElement;
    const toggleBtn = document.getElementById('theme-toggle-btn');
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    const iconSun = document.getElementById('theme-icon-sun');
    const iconMoon = document.getElementById('theme-icon-moon');
    const labelEl = document.getElementById('theme-mode-label');

    const getPreferredTheme = () => {
      const saved = ns.storage.get('ny2027_theme_mode', null);
      if (saved === 'light' || saved === 'dark') return saved;
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    };

    const applyTheme = (mode) => {
      root.setAttribute('data-theme', mode);
      if (metaTheme) metaTheme.setAttribute('content', mode === 'light' ? '#f7f4ec' : '#04060d');
      if (iconSun) iconSun.classList.toggle('hidden', mode !== 'dark');
      if (iconMoon) iconMoon.classList.toggle('hidden', mode === 'dark');
      if (toggleBtn) {
        toggleBtn.setAttribute('aria-pressed', String(mode === 'light'));
        toggleBtn.setAttribute('aria-label', mode === 'light' ? 'Beralih ke mode gelap' : 'Beralih ke mode terang');
      }
      if (labelEl) labelEl.textContent = mode === 'light' ? 'Mode Terang' : 'Mode Gelap';
    };

    applyTheme(getPreferredTheme());

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        ns.storage.set('ny2027_theme_mode', next);
        applyTheme(next);
        ns.toast(next === 'light' ? 'Nuansa terang aktif.' : 'Nuansa malam aktif.');
        if (ns.telemetry) ns.telemetry.track('theme_toggle_' + next);
      });
    }
  }

  function initHeader() {
    const header = document.getElementById('site-header');
    const menuBtn = document.getElementById('mobile-menu-btn');
    const drawer = document.getElementById('mobile-nav-drawer');

    window.addEventListener('scroll', () => {
      if (header) header.classList.toggle('scrolled', window.scrollY > 24);
    }, { passive: true });

    if (menuBtn && drawer) {
      const setMenu = (open) => {
        drawer.classList.toggle('open', open);
        drawer.setAttribute('aria-hidden', String(!open));
        menuBtn.setAttribute('aria-expanded', String(open));
        menuBtn.setAttribute('aria-label', open ? 'Tutup menu navigasi' : 'Buka menu navigasi');
      };
      const closeMenu = () => setMenu(false);
      const isOpen = () => drawer.classList.contains('open');

      menuBtn.addEventListener('click', () => setMenu(!isOpen()));
      drawer.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', closeMenu);
      });
      drawer.querySelectorAll('[data-nav-action]').forEach((btn) => {
        btn.addEventListener('click', () => {
          closeMenu();
          const target = document.getElementById(btn.getAttribute('data-nav-action'));
          if (target) target.click();
        });
      });
      document.addEventListener('click', (event) => {
        if (isOpen() && !drawer.contains(event.target) && !menuBtn.contains(event.target)) {
          closeMenu();
        }
      });
      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && isOpen()) {
          closeMenu();
          menuBtn.focus();
        }
      });
      window.addEventListener('resize', () => {
        if (window.innerWidth >= 960 && isOpen()) closeMenu();
      });
    }
  }

  function initSectionSpy() {
    // Indikator aktif berdasarkan endpoint (pathname) saat ini.
    const breadcrumbCurrent = document.getElementById('breadcrumb-current');
    const navLinks = document.querySelectorAll('.nav-links a, .mobile-nav-drawer a');
    const ENDPOINT_LABELS = {
      '': 'Beranda',
      'index.html': 'Beranda',
      'studio-kembang-api': 'Studio Kembang Api',
      'kartu-ucapan': 'Kartu Ucapan PNG',
      'dinding-harapan': 'Dinding Harapan',
      'resolusi-kapsul-waktu': 'Resolusi & Kapsul',
      'jam-dunia': 'Jam Dunia'
    };
    const normalize = (pathname) => {
      const parts = pathname.split('/').filter(Boolean);
      let last = parts[parts.length - 1] || '';
      if (last === 'index.html') last = parts[parts.length - 2] || '';
      return Object.prototype.hasOwnProperty.call(ENDPOINT_LABELS, last) ? last : '';
    };
    const current = normalize(window.location.pathname);
    if (breadcrumbCurrent) breadcrumbCurrent.textContent = ENDPOINT_LABELS[current];
    navLinks.forEach((link) => {
      let linkKey = '';
      try { linkKey = normalize(new URL(link.href).pathname); } catch (_) { /* abaikan */ }
      const match = linkKey === current;
      link.classList.toggle('active', match);
      if (match) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  function initRevealObserver() {
    const nodes = document.querySelectorAll('.reveal');
    if (ns.prefersReducedMotion || !('IntersectionObserver' in window)) {
      nodes.forEach((n) => n.classList.add('is-visible'));
      return;
    }
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    nodes.forEach((n) => obs.observe(n));
  }

  function initAudioDock() {
    const fab = document.getElementById('audio-toggle');
    const iconOff = document.getElementById('audio-icon-off');
    const iconOn = document.getElementById('audio-icon-on');
    const label = document.getElementById('audio-label');
    const settingsBtn = document.getElementById('audio-settings-btn');
    const panel = document.getElementById('audio-panel');
    const volSlider = document.getElementById('audio-volume');
    const volVal = document.getElementById('audio-vol-val');
    const padSwitch = document.getElementById('audio-pad-switch');
    const sfxSwitch = document.getElementById('audio-sfx-switch');
    const chimeTestBtn = document.getElementById('audio-chime-test');

    function syncAudioUI(isOn) {
      if (!fab) return;
      fab.classList.toggle('is-on', isOn);
      fab.setAttribute('aria-pressed', String(isOn));
      if (iconOff) iconOff.classList.toggle('hidden', isOn);
      if (iconOn) iconOn.classList.toggle('hidden', !isOn);
      if (label) label.textContent = isOn ? 'Suara Aktif' : 'Suara Mati';
    }

    if (fab) {
      fab.addEventListener('click', () => {
        const isOn = ns.audio.toggle();
        syncAudioUI(isOn);
        ns.toast(isOn ? 'Efek suara kembang api & ambient aktif.' : 'Efek suara dimatikan.');
      });
    }

    if (settingsBtn && panel) {
      settingsBtn.addEventListener('click', () => {
        const hidden = panel.classList.toggle('hidden');
        settingsBtn.classList.toggle('active', !hidden);
        settingsBtn.setAttribute('aria-expanded', String(!hidden));
      });
    }

    if (volSlider) {
      volSlider.addEventListener('input', () => {
        const pct = Number(volSlider.value);
        if (volVal) volVal.textContent = `${pct}%`;
        ns.audio.setVolume(pct / 100);
      });
    }

    if (padSwitch) {
      padSwitch.addEventListener('click', () => {
        const next = padSwitch.getAttribute('aria-checked') !== 'true';
        padSwitch.setAttribute('aria-checked', String(next));
        ns.audio.setAmbient(next);
      });
    }

    if (sfxSwitch) {
      sfxSwitch.addEventListener('click', () => {
        const next = sfxSwitch.getAttribute('aria-checked') !== 'true';
        sfxSwitch.setAttribute('aria-checked', String(next));
        ns.audio.setSfx(next);
      });
    }

    if (chimeTestBtn) {
      chimeTestBtn.addEventListener('click', () => {
        if (!ns.audio.enabled) {
          const isOn = ns.audio.toggle();
          syncAudioUI(isOn);
        } else {
          ns.audio.playChime();
        }
      });
    }

    return syncAudioUI;
  }

  function initFireworksControls() {
    const fwCountEl = document.getElementById('hero-fireworks-count');
    const lanternCountEl = document.getElementById('hero-lanterns-count');
    ns.fireworks.onCountChange = (count, lanterns) => {
      if (fwCountEl) fwCountEl.textContent = String(count);
      if (lanternCountEl && typeof lanterns === 'number') lanternCountEl.textContent = String(lanterns);
    };

    const burst2027Btn = document.getElementById('burst-2027-btn');
    const studio2027Btn = document.getElementById('studio-2027-btn');
    const lanternBtn = document.getElementById('release-lantern-btn');
    const trigger2027 = () => {
      ns.fireworks.launchTextBurst('2027');
      if (ns.audio) ns.audio.playChime();
      ns.toast('Selamat Tahun Baru 2027!');
    };
    if (burst2027Btn) burst2027Btn.addEventListener('click', trigger2027);
    if (studio2027Btn) studio2027Btn.addEventListener('click', trigger2027);
    if (lanternBtn) {
      lanternBtn.addEventListener('click', () => {
        const nameInput = document.getElementById('wish-name');
        const label = nameInput && nameInput.value.trim() ? nameInput.value.trim() : '';
        ns.fireworks.launchLantern(label, false);
        ns.toast('Lentera harapanmu terbang ke langit 2027.');
      });
    }

    document.querySelectorAll('[data-show-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-show-mode') || 'party';
        ns.fireworks.setShowMode(mode);
        document.querySelectorAll('[data-show-mode]').forEach((b) => b.classList.toggle('active', b === btn));
        const msg = mode === 'calm'
          ? 'Mode Malam Tenang: lentera & willow emas.'
          : mode === 'finale'
          ? 'Grand Finale 2027 dimulai!'
          : 'Mode Pesta Puncak aktif!';
        ns.toast(msg);
      });
    });

    const burstBtn = document.getElementById('burst-btn');
    const finaleBtn = document.getElementById('grand-finale-btn');
    const studioSalvoBtn = document.getElementById('studio-salvo-btn');
    const autoSwitch = document.getElementById('auto-launch-switch');
    const densitySlider = document.getElementById('density-slider');
    const densityVal = document.getElementById('density-val');
    const speedSlider = document.getElementById('speed-slider');
    const speedVal = document.getElementById('speed-val');

    if (burstBtn) burstBtn.addEventListener('click', () => ns.fireworks.launchSalvo(3, 180));
    if (studioSalvoBtn) studioSalvoBtn.addEventListener('click', () => ns.fireworks.launchSalvo(4, 170));
    if (finaleBtn) {
      finaleBtn.addEventListener('click', () => {
        ns.fireworks.launchChoreographedFinale();
        ns.toast('Grand Finale meluncur ke langit 2027!');
        if (ns.telemetry) ns.telemetry.track('grand_finale');
      });
    }

    document.querySelectorAll('[data-fw-palette]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-fw-palette') || 'mix';
        ns.fireworks.config.paletteKey = key;
        document.querySelectorAll('[data-fw-palette]').forEach((b) => b.classList.toggle('active', b === btn));
        ns.fireworks.launch(window.innerWidth * 0.5, window.innerHeight * 0.25, 1.15, false);
      });
    });

    document.querySelectorAll('[data-fw-style]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const style = btn.getAttribute('data-fw-style') || 'random';
        ns.fireworks.config.burstStyle = style;
        document.querySelectorAll('[data-fw-style]').forEach((b) => b.classList.toggle('active', b === btn));
        ns.fireworks.launch(window.innerWidth * 0.5, window.innerHeight * 0.28, 1.18, false);
      });
    });

    if (autoSwitch) {
      autoSwitch.addEventListener('click', () => {
        const next = autoSwitch.getAttribute('aria-checked') !== 'true';
        autoSwitch.setAttribute('aria-checked', String(next));
        ns.fireworks.config.autoLaunch = next;
      });
    }

    if (densitySlider) {
      densitySlider.addEventListener('input', () => {
        const val = Number(densitySlider.value);
        ns.fireworks.config.density = val / 100;
        if (densityVal) densityVal.textContent = `${val}%`;
      });
    }

    if (speedSlider) {
      speedSlider.addEventListener('input', () => {
        const val = Number(speedSlider.value);
        ns.fireworks.config.intervalMs = val;
        if (speedVal) speedVal.textContent = `${(val / 1000).toFixed(1)}s`;
      });
    }
  }

  function initShortcutsModal(syncAudioUI) {
    const modal = document.getElementById('shortcuts-modal');
    const openBtn = document.getElementById('shortcuts-btn');
    const closeBtn = document.getElementById('close-shortcuts-btn');
    let lastFocus = null;

    const toggleModal = (force) => {
      if (!modal) return;
      const open = typeof force === 'boolean' ? force : !modal.classList.contains('open');
      modal.classList.toggle('open', open);
      if (open) {
        lastFocus = document.activeElement;
        if (closeBtn) closeBtn.focus();
      } else if (lastFocus && typeof lastFocus.focus === 'function') {
        lastFocus.focus();
      }
    };

    if (openBtn) openBtn.addEventListener('click', () => toggleModal(true));
    if (closeBtn) closeBtn.addEventListener('click', () => toggleModal(false));
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) toggleModal(false);
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        toggleModal(false);
        const diagModal = document.getElementById('diagnostics-modal');
        if (diagModal) diagModal.classList.remove('open');
        return;
      }

      const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      if (e.key === '?') {
        toggleModal();
      } else if (e.key.toLowerCase() === 'f') {
        ns.fireworks.launchSalvo(3, 180);
      } else if (e.key.toLowerCase() === 'g') {
        ns.fireworks.launchSalvo(ns.isMobile() ? 5 : 8, 160);
        ns.toast('Grand Finale!');
      } else if (e.key.toLowerCase() === 'm') {
        const isOn = ns.audio.toggle();
        if (syncAudioUI) syncAudioUI(isOn);
        ns.toast(isOn ? 'Suara aktif.' : 'Suara mati.');
      } else if (e.code === 'Space') {
        e.preventDefault();
        ns.fireworks.launch(
          window.innerWidth * (0.2 + Math.random() * 0.6),
          window.innerHeight * (0.16 + Math.random() * 0.34),
          1.15,
          false
        );
      }
    });
  }

  function initPWA() {
    if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register(
          /(studio-kembang-api|kartu-ucapan|dinding-harapan|resolusi-kapsul-waktu|jam-dunia)\/?(index\.html)?$/.test(window.location.pathname)
            ? '../sw.js'
            : './sw.js'
        ).catch(() => {
          /* Safe no-op on restricted hosts */
        });
      });
    }

    const installBtn = document.getElementById('pwa-install-btn');
    let deferredPrompt = null;

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredPrompt = e;
      if (installBtn) installBtn.classList.remove('hidden');
    });

    if (installBtn) {
      installBtn.addEventListener('click', async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice.outcome === 'accepted') {
          ns.toast('Aplikasi Happy New Year 2027 dipasang!');
        }
        deferredPrompt = null;
        installBtn.classList.add('hidden');
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initHeader();
    initRevealObserver();
    initSectionSpy();
    if (ns.telemetry) ns.telemetry.init();
    ns.fireworks.init('fireworks-canvas');
    initFireworksControls();
    const syncAudioUI = initAudioDock();
    ns.countdown.init();
    ns.wishes.init();
    ns.goals.init();
    if (ns.assistant) ns.assistant.init();
    initShortcutsModal(syncAudioUI);
    initPWA();
  });
})(window.NY2027);
