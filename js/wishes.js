/* Wish Card Generator, High-DPI PNG Exporter & Interactive Wish Wall */
window.NY2027 = window.NY2027 || {};

(function (ns) {
  'use strict';

  const DEFAULT_NAME = 'Sahabat 2027';
  const DEFAULT_WISH =
    'Semoga 2027 menjadi tahun penuh cahaya, kesehatan, langkah berani, dan kebahagiaan yang selalu bertumbuh.';

  const SEED_WISHES = [
    {
      id: 'seed-1',
      name: 'Nadia Kusuma',
      category: 'Karier',
      wish: 'Tahun ini aku ingin lebih berani mengambil peluang baru, menyelesaikan proyek besar dengan kualitas terbaik, dan tetap menjaga keseimbangan hidup.',
      date: '1 Jan 2027',
      likes: 18,
      liked: false,
      own: false,
      year: '2027'
    },
    {
      id: 'seed-2',
      name: 'Dimas Arya',
      category: 'Keluarga',
      wish: 'Semoga orang tua dan keluarga selalu diberi kesehatan panjang, rumah penuh tawa, dan lebih banyak momen kumpul hangat sepanjang 2027.',
      date: '1 Jan 2027',
      likes: 24,
      liked: false,
      own: false,
      year: '2027'
    },
    {
      id: 'seed-3',
      name: 'Raka Mahendra',
      category: 'Kesehatan',
      wish: 'Konsisten olahraga minimal 3 kali seminggu, tidur cukup, mengurangi begadang, dan merawat kesehatan mental dengan lebih tenang.',
      date: '1 Jan 2027',
      likes: 15,
      liked: false,
      own: false,
      year: '2027'
    },
    {
      id: 'seed-4',
      name: 'Salsa Putri',
      category: 'Impian',
      wish: 'Semoga tabungan impian tercapai di 2027, bisa melihat tempat baru, dan terus belajar keterampilan kreatif setiap bulan.',
      date: '1 Jan 2027',
      likes: 21,
      liked: false,
      own: false,
      year: '2027'
    },
    {
      id: 'seed-5',
      name: 'Bagas Saputra',
      category: 'Karier',
      wish: 'Membangun karya digital yang benar-benar bermanfaat untuk banyak orang dan meluncurkan rilis besar dengan penuh percaya diri.',
      date: '1 Jan 2027',
      likes: 19,
      liked: false,
      own: false,
      year: '2027'
    },
    {
      id: 'seed-2028',
      name: 'Bima Pratama',
      category: 'Impian',
      year: '2028',
      wish: 'Target tahun depan 2028: melanjutkan semua kebiasaan baik dari 2027, lebih matang secara finansial, dan membuka babak baru yang lebih tenang.',
      date: '1 Jan 2027',
      likes: 12,
      liked: false,
      own: false
    },
    {
      id: 'seed-6',
      name: 'Alya Rahma',
      category: 'Keluarga',
      wish: 'Mengurangi distraksi layar saat bersama orang tersayang dan menjadi pendengar yang jauh lebih sabar serta hangat di tahun baru ini.',
      date: '1 Jan 2027',
      likes: 16,
      liked: false,
      own: false,
      year: '2027'
    }
  ];

  const CATEGORY_TAG = {
    Karier: 'tag-gold',
    Kesehatan: 'tag-emerald',
    Keluarga: 'tag-rose',
    Impian: 'tag-cyan'
  };

  const THEME_PALETTE = {
    gold: { main: '#f5d061', secondary: '#38bdf8', soft: 'rgba(245, 208, 97, 0.28)', border: 'rgba(245, 208, 97, 0.54)' },
    cyan: { main: '#38bdf8', secondary: '#f5d061', soft: 'rgba(56, 189, 248, 0.28)', border: 'rgba(56, 189, 248, 0.54)' },
    rose: { main: '#fb7185', secondary: '#f5d061', soft: 'rgba(251, 113, 133, 0.26)', border: 'rgba(251, 113, 133, 0.54)' },
    emerald: { main: '#34d399', secondary: '#38bdf8', soft: 'rgba(52, 211, 153, 0.26)', border: 'rgba(52, 211, 153, 0.54)' },
    pearl: { main: '#f8fafc', secondary: '#d4af37', soft: 'rgba(248, 250, 252, 0.2)', border: 'rgba(248, 250, 252, 0.44)' }
  };

  const wishes = {
    card: {
      name: ns.storage.get('ny2027_card_name', DEFAULT_NAME),
      wish: ns.storage.get('ny2027_card_wish', DEFAULT_WISH),
      category: ns.storage.get('ny2027_card_cat', 'Impian'),
      year: ns.storage.get('ny2027_card_year', '2027'),
      theme: ns.storage.get('ny2027_card_theme', 'gold'),
      showOrnaments: true
    },
    wall: [],
    filter: 'Semua',
    yearFilter: 'Semua',
    searchQuery: '',

    init() {
      this.wall = ns.storage.getJSON('ny2027_wall', SEED_WISHES);
      if (!Array.isArray(this.wall) || !this.wall.length) {
        this.wall = SEED_WISHES.slice();
      }

      this.els = {
        form: document.getElementById('wish-form'),
        nameInput: document.getElementById('wish-name'),
        msgInput: document.getElementById('wish-message'),
        catSelect: document.getElementById('wish-category'),
        nameCounter: document.getElementById('name-counter'),
        msgCounter: document.getElementById('msg-counter'),
        nameError: document.getElementById('wish-name-error'),
        msgError: document.getElementById('wish-message-error'),
        ornamentToggle: document.getElementById('ornament-toggle'),
        previewCard: document.getElementById('wish-card-preview'),
        previewName: document.getElementById('preview-name'),
        previewText: document.getElementById('preview-text'),
        previewDate: document.getElementById('preview-date'),
        previewBadge: document.getElementById('preview-category-badge'),
        previewEyebrow: document.getElementById('preview-eyebrow'),
        previewYear: document.getElementById('preview-year'),
        copyBtn: document.getElementById('copy-wish-btn'),
        downloadBtn: document.getElementById('download-png-btn'),
        downloadStoryBtn: document.getElementById('download-story-btn'),
        shareBtn: document.getElementById('share-wish-btn'),
        wallGrid: document.getElementById('wish-wall-grid'),
        wallSearch: document.getElementById('wall-search-input'),
        wallCount: document.getElementById('hero-wishes-count')
      };

      if (this.els.previewDate) this.els.previewDate.textContent = ns.formatIndoDate(new Date());
      if (this.els.nameInput && this.card.name !== DEFAULT_NAME) this.els.nameInput.value = this.card.name;
      if (this.els.msgInput && this.card.wish !== DEFAULT_WISH) this.els.msgInput.value = this.card.wish;
      if (this.els.catSelect) this.els.catSelect.value = this.card.category;

      this.bindEvents();
      this.updateCounters();
      this.renderCard(false);
      if (ns.components && this.els.wallGrid) {
        ns.components.renderSkeletonCards(this.els.wallGrid, 3, false);
        setTimeout(() => {
          this.renderWall();
          ns.components.clearBusy(this.els.wallGrid);
        }, 180);
      } else {
        this.renderWall();
      }
    },

    bindEvents() {
      const e = this.els;
      if (e.nameInput) {
        e.nameInput.addEventListener('input', () => {
          this.card.name = e.nameInput.value;
          ns.clearFieldError(e.nameInput, e.nameError);
          this.updateCounters();
          this.renderCard(false);
        });
      }

      if (e.msgInput) {
        e.msgInput.addEventListener('input', () => {
          this.card.wish = e.msgInput.value;
          ns.clearFieldError(e.msgInput, e.msgError);
          this.updateCounters();
          this.renderCard(false);
        });
      }

      if (e.catSelect) {
        e.catSelect.addEventListener('change', () => {
          this.card.category = e.catSelect.value;
          this.renderCard(false);
        });
      }

      if (e.ornamentToggle) {
        e.ornamentToggle.addEventListener('click', () => {
          this.card.showOrnaments = !this.card.showOrnaments;
          e.ornamentToggle.setAttribute('aria-checked', String(this.card.showOrnaments));
          this.renderCard(false);
        });
      }

      document.querySelectorAll('[data-wish-year]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.card.year = btn.getAttribute('data-wish-year') || '2027';
          ns.storage.set('ny2027_card_year', this.card.year);
          this.renderCard(true);
        });
      });

      document.querySelectorAll('[data-wall-year]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.yearFilter = btn.getAttribute('data-wall-year') || 'Semua';
          document.querySelectorAll('[data-wall-year]').forEach((b) => {
            b.classList.toggle('active', b === btn);
          });
          this.renderWall();
        });
      });

      document.querySelectorAll('[data-theme-choice]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.card.theme = btn.getAttribute('data-theme-choice') || 'gold';
          ns.storage.set('ny2027_card_theme', this.card.theme);
          this.renderCard(true);
        });
      });

      document.querySelectorAll('.inspiration-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          const text = chip.getAttribute('data-wish') || '';
          const cat = chip.getAttribute('data-cat') || 'Impian';
          if (e.msgInput) e.msgInput.value = text;
          if (e.catSelect) e.catSelect.value = cat;
          this.card.wish = text;
          this.card.category = cat;
          this.updateCounters();
          this.renderCard(true);
        });
      });

      if (e.form) {
        e.form.addEventListener('submit', (ev) => {
          ev.preventDefault();
          const rawName = (e.nameInput ? e.nameInput.value : '').trim();
          const name = ns.sanitizeText(rawName, 40) || DEFAULT_NAME;
          const wish = ns.sanitizeText(e.msgInput ? e.msgInput.value : '', 240);
          const category = e.catSelect ? e.catSelect.value : 'Impian';

          let hasError = false;
          if (rawName && ns.containsUnsafePattern(rawName)) {
            ns.setFieldError(e.nameInput, e.nameError, 'Nama mengandung karakter yang tidak diizinkan.');
            hasError = true;
          }
          if (wish.length < 10) {
            ns.setFieldError(e.msgInput, e.msgError, 'Tulis harapan minimal 10 karakter agar lebih bermakna.');
            if (!hasError && e.msgInput) e.msgInput.focus();
            hasError = true;
          } else if (ns.containsUnsafePattern(wish)) {
            ns.setFieldError(e.msgInput, e.msgError, 'Pesan mengandung karakter script yang tidak diizinkan.');
            if (!hasError && e.msgInput) e.msgInput.focus();
            hasError = true;
          }
          if (hasError) return;
          ns.clearFieldError(e.nameInput, e.nameError);
          ns.clearFieldError(e.msgInput, e.msgError);

          this.card.name = name;
          this.card.wish = wish;
          this.card.category = category;
          ns.storage.set('ny2027_card_name', name);
          ns.storage.set('ny2027_card_wish', wish);
          ns.storage.set('ny2027_card_cat', category);

          // Add to interactive Wish Wall
          this.wall.unshift({
            id: 'w-' + Date.now(),
            name,
            category,
            year: this.card.year || '2027',
            wish,
            date: 'Hari ini',
            likes: 1,
            liked: true,
            own: true
          });
          ns.storage.setJSON('ny2027_wall', this.wall);

          this.renderCard(true);
          this.renderWall();

          if (!ns.prefersReducedMotion && ns.fireworks) { ns.fireworks.launchSalvo(2, 190); ns.fireworks.launchLantern(name, false); }
          if (ns.audio) ns.audio.playChime();
          ns.toast('Harapanmu dipasang & lentera cahaya diterbangkan ke langit 2027!');
          if (ns.telemetry) ns.telemetry.track('wish_created');
        });
      }

      if (e.copyBtn) {
        e.copyBtn.addEventListener('click', async () => {
          const cleanName = (this.card.name || DEFAULT_NAME).trim() || DEFAULT_NAME;
          const cleanWish = (this.card.wish || DEFAULT_WISH).trim() || DEFAULT_WISH;
          const yearTitle = this.card.year === '2028' ? 'Harapan Tahun Depan 2028' : 'Happy New Year 2027';
          const formatted = `✨ ${yearTitle}! [${this.card.category}]\n\n“${cleanWish}”\n\n— ${cleanName}\n(${ns.formatIndoDate(new Date())})`;
          const ok = await ns.copyText(formatted);
          ns.toast(ok ? 'Teks kartu ucapan berhasil disalin!' : 'Tidak dapat menyalin teks otomatis.');
        });
      }

      if (e.downloadBtn) {
        e.downloadBtn.addEventListener('click', () => this.exportPng('landscape'));
      }

      if (e.downloadStoryBtn) {
        e.downloadStoryBtn.addEventListener('click', () => this.exportPng('story'));
      }
      if (e.shareBtn) {
        e.shareBtn.addEventListener('click', () => this.exportPng('landscape', true));
      }

      document.querySelectorAll('[data-wall-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.filter = btn.getAttribute('data-wall-filter') || 'Semua';
          document.querySelectorAll('[data-wall-filter]').forEach((b) => {
            b.classList.toggle('active', b === btn);
          });
          this.renderWall();
        });
      });

      if (e.wallSearch) {
        const onSearch = ns.debounce(() => {
          this.searchQuery = e.wallSearch.value.trim().toLowerCase();
          this.renderWall();
        }, 120);
        e.wallSearch.addEventListener('input', onSearch);
      }
    },

    updateCounters() {
      if (this.els.nameCounter && this.els.nameInput) {
        this.els.nameCounter.textContent = `${this.els.nameInput.value.length} / 40`;
      }
      if (this.els.msgCounter && this.els.msgInput) {
        this.els.msgCounter.textContent = `${this.els.msgInput.value.length} / 240`;
      }
    },

    renderCard(pop = false) {
      const e = this.els;
      if (!e.previewCard) return;

      const cleanName = (this.card.name || DEFAULT_NAME).trim() || DEFAULT_NAME;
      const cleanWish = (this.card.wish || DEFAULT_WISH).trim() || DEFAULT_WISH;

      if (e.previewName) e.previewName.textContent = cleanName;
      if (e.previewText) e.previewText.textContent = cleanWish;
      if (e.previewBadge) {
        e.previewBadge.textContent = this.card.category;
        e.previewBadge.className = `tag-badge ${CATEGORY_TAG[this.card.category] || 'tag-gold'}`;
      }

      const chosenYear = this.card.year === '2028' ? '2028' : '2027';
      if (e.previewYear) e.previewYear.textContent = chosenYear;
      if (e.previewEyebrow) e.previewEyebrow.textContent = chosenYear === '2028' ? 'Harapan Tahun Depan' : 'Happy New Year';
      document.querySelectorAll('[data-wish-year]').forEach((btn) => {
        const match = btn.getAttribute('data-wish-year') === chosenYear;
        btn.classList.toggle('active', match);
        btn.setAttribute('aria-checked', String(match));
      });
      e.previewCard.setAttribute('data-theme', this.card.theme);
      e.previewCard.classList.toggle('no-ornaments', !this.card.showOrnaments);

      document.querySelectorAll('[data-wish-year]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.card.year = btn.getAttribute('data-wish-year') || '2027';
          ns.storage.set('ny2027_card_year', this.card.year);
          this.renderCard(true);
        });
      });

      document.querySelectorAll('[data-wall-year]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.yearFilter = btn.getAttribute('data-wall-year') || 'Semua';
          document.querySelectorAll('[data-wall-year]').forEach((b) => {
            b.classList.toggle('active', b === btn);
          });
          this.renderWall();
        });
      });

      document.querySelectorAll('[data-theme-choice]').forEach((btn) => {
        const match = btn.getAttribute('data-theme-choice') === this.card.theme;
        btn.classList.toggle('active', match);
        btn.setAttribute('aria-checked', String(match));
      });

      if (pop) {
        e.previewCard.classList.remove('card-pop');
        void e.previewCard.offsetWidth;
        e.previewCard.classList.add('card-pop');
      }
    },

    renderWall() {
      const grid = this.els.wallGrid;
      if (!grid) return;

      if (this.els.wallCount) {
        this.els.wallCount.textContent = String(this.wall.length);
      }

      const filtered = this.wall.filter((item) => {
        const itemYear = String(item.year || '2027');
        const matchYear = this.yearFilter === 'Semua' || itemYear === this.yearFilter;
        const matchCat = this.filter === 'Semua' || item.category === this.filter;
        const matchSearch =
          !this.searchQuery ||
          item.name.toLowerCase().includes(this.searchQuery) ||
          item.wish.toLowerCase().includes(this.searchQuery);
        return matchYear && matchCat && matchSearch;
      });

      if (!filtered.length) {
        grid.innerHTML = ns.components.emptyState('Belum ada harapan yang cocok dengan filter atau pencarianmu.');
        return;
      }

      grid.innerHTML = filtered.map((item) => ns.components.wallCard(item)).join('');

      grid.querySelectorAll('[data-like-wish]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-like-wish');
          const found = this.wall.find((w) => w.id === id);
          if (!found) return;
          found.liked = !found.liked;
          found.likes = Math.max(0, found.likes + (found.liked ? 1 : -1));
          ns.storage.setJSON('ny2027_wall', this.wall);
          this.renderWall();
        });
      });

      grid.querySelectorAll('[data-delete-wish]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-delete-wish');
          this.wall = this.wall.filter((w) => w.id !== id);
          ns.storage.setJSON('ny2027_wall', this.wall);
          this.renderWall();
          ns.toast('Harapan dihapus dari dinding.');
        });
      });
    },

    async exportPng(format = 'landscape', share = false) {
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      const cleanName = (this.card.name || DEFAULT_NAME).trim() || DEFAULT_NAME;
      const cleanWish = (this.card.wish || DEFAULT_WISH).trim() || DEFAULT_WISH;
      const pal = THEME_PALETTE[this.card.theme] || THEME_PALETTE.gold;

      const isStory = format === 'story';
      const W = isStory ? 1080 : 1200;
      const H = isStory ? 1920 : 675;

      const cv = document.createElement('canvas');
      cv.width = W;
      cv.height = H;
      const c = cv.getContext('2d');

      // Deep gradient backdrop
      const bg = c.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, '#04060d');
      bg.addColorStop(0.5, '#090f22');
      bg.addColorStop(1, '#0d1326');
      c.fillStyle = bg;
      c.fillRect(0, 0, W, H);

      // Ambient orbs
      const orb1 = c.createRadialGradient(W * 0.82, H * 0.16, 12, W * 0.82, H * 0.16, isStory ? 520 : 380);
      orb1.addColorStop(0, pal.soft);
      orb1.addColorStop(1, 'rgba(4,6,13,0)');
      c.fillStyle = orb1;
      c.fillRect(0, 0, W, H);

      const orb2 = c.createRadialGradient(W * 0.18, H * 0.86, 12, W * 0.18, H * 0.86, isStory ? 500 : 340);
      orb2.addColorStop(0, 'rgba(56, 189, 248, 0.16)');
      orb2.addColorStop(1, 'rgba(4,6,13,0)');
      c.fillStyle = orb2;
      c.fillRect(0, 0, W, H);

      // Drawn starfield + mini decorative firework burst
      for (let i = 0; i < (isStory ? 110 : 75); i++) {
        const sx = (Math.sin(i * 91.7) * 0.5 + 0.5) * W;
        const sy = (Math.cos(i * 53.3) * 0.5 + 0.5) * H;
        c.fillStyle = `rgba(248,250,252,${0.14 + (i % 5) * 0.08})`;
        c.beginPath();
        c.arc(sx, sy, i % 4 === 0 ? 2 : 1.1, 0, Math.PI * 2);
        c.fill();
      }

      // Stylized firework burst behind card corner
      const fx = isStory ? W * 0.5 : W * 0.88;
      const fy = isStory ? H * 0.15 : H * 0.18;
      c.save();
      c.globalAlpha = 0.42;
      for (let ray = 0; ray < 24; ray++) {
        const ang = (Math.PI * 2 * ray) / 24;
        const rLen = (isStory ? 140 : 95) + (ray % 2) * 32;
        c.strokeStyle = ray % 2 === 0 ? pal.main : pal.secondary;
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(fx + Math.cos(ang) * 14, fy + Math.sin(ang) * 14);
        c.lineTo(fx + Math.cos(ang) * rLen, fy + Math.sin(ang) * rLen);
        c.stroke();
      }
      c.restore();

      // Glass card box
      const padX = isStory ? 84 : 70;
      const padY = isStory ? 280 : 62;
      const cardW = W - padX * 2;
      const cardH = H - padY * 2;
      const rad = 32;

      c.beginPath();
      c.moveTo(padX + rad, padY);
      c.lineTo(padX + cardW - rad, padY);
      c.quadraticCurveTo(padX + cardW, padY, padX + cardW, padY + rad);
      c.lineTo(padX + cardW, padY + cardH - rad);
      c.quadraticCurveTo(padX + cardW, padY + cardH, padX + cardW - rad, padY + cardH);
      c.lineTo(padX + rad, padY + cardH);
      c.quadraticCurveTo(padX, padY + cardH, padX, padY + cardH - rad);
      c.lineTo(padX, padY + rad);
      c.quadraticCurveTo(padX, padY, padX + rad, padY);
      c.closePath();

      const cardFill = c.createLinearGradient(padX, padY, padX + cardW, padY + cardH);
      cardFill.addColorStop(0, 'rgba(15, 22, 46, 0.88)');
      cardFill.addColorStop(1, 'rgba(4, 6, 13, 0.92)');
      c.fillStyle = cardFill;
      c.fill();
      c.lineWidth = 2.4;
      c.strokeStyle = pal.border;
      c.stroke();

      // Corner ornaments
      if (this.card.showOrnaments) {
        const drawCorner = (x, y, fx1, fy1) => {
          c.save();
          c.translate(x, y);
          c.scale(fx1, fy1);
          c.strokeStyle = pal.main;
          c.lineWidth = 2.8;
          c.globalAlpha = 0.8;
          c.beginPath();
          c.moveTo(0, 40); c.lineTo(0, 0); c.lineTo(40, 0);
          c.moveTo(0, 11); c.lineTo(11, 11); c.lineTo(11, 0);
          c.stroke();
          c.restore();
        };
        drawCorner(padX + 28, padY + 28, 1, 1);
        drawCorner(padX + cardW - 28, padY + 28, -1, 1);
        drawCorner(padX + 28, padY + cardH - 28, 1, -1);
        drawCorner(padX + cardW - 28, padY + cardH - 28, -1, -1);
      }

      // Header
      c.fillStyle = pal.main;
      c.font = `600 ${isStory ? 28 : 22}px "Cinzel", Georgia, serif`;
      c.textAlign = 'left';
      c.textBaseline = 'top';
      const cardYear = this.card.year === '2028' ? '2028' : '2027';
      const cardEyebrow = cardYear === '2028' ? 'HARAPAN TAHUN DEPAN' : 'HAPPY NEW YEAR';
      c.fillText(cardEyebrow, padX + 76, padY + 72);

      c.fillStyle = '#94a3b8';
      c.font = `600 ${isStory ? 30 : 24}px "Cinzel", Georgia, serif`;
      c.textAlign = 'right';
      c.fillText(cardYear, padX + cardW - 76, padY + 72);

      // Divider
      c.strokeStyle = 'rgba(248, 250, 252, 0.16)';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(padX + 76, padY + (isStory ? 132 : 116));
      c.lineTo(padX + cardW - 76, padY + (isStory ? 132 : 116));
      c.stroke();

      // Category pill label
      c.fillStyle = pal.secondary;
      c.font = `700 ${isStory ? 20 : 15}px "Plus Jakarta Sans", Arial, sans-serif`;
      c.textAlign = 'left';
      c.fillText(this.card.category.toUpperCase(), padX + 76, padY + (isStory ? 176 : 138));

      // Quote
      c.fillStyle = pal.main;
      c.globalAlpha = 0.4;
      c.font = `700 ${isStory ? 132 : 84}px "Cinzel", Georgia, serif`;
      c.fillText('“', padX + 72, padY + (isStory ? 260 : 162));
      c.globalAlpha = 1;

      const maxW = cardW - 152;
      const textTop = padY + (isStory ? 340 : 210);
      const footerY = padY + cardH - (isStory ? 180 : 120);
      const availableTextHeight = footerY - textTop - (isStory ? 70 : 48);
      const words = cleanWish.split(/\s+/);
      let fontSize = isStory ? 52 : 37;
      let lineH = 0;
      let lines = [];
      const wrapAtSize = (size) => {
        c.font = `500 ${size}px "Plus Jakarta Sans", Arial, sans-serif`;
        const out = [];
        let cur = '';
        for (const word of words) {
          const test = cur ? `${cur} ${word}` : word;
          if (c.measureText(test).width > maxW && cur) {
            out.push(cur);
            cur = word;
          } else cur = test;
        }
        if (cur) out.push(cur);
        return out;
      };
      do {
        lines = wrapAtSize(fontSize);
        lineH = Math.round(fontSize * 1.48);
        if (lines.length * lineH <= availableTextHeight || fontSize <= 20) break;
        fontSize -= 1;
      } while (fontSize > 19);
      c.font = `500 ${fontSize}px "Plus Jakarta Sans", Arial, sans-serif`;
      c.fillStyle = '#f8fafc';
      const textHeight = lines.length * lineH;
      const startY = textTop + Math.max(0, (availableTextHeight - textHeight) * 0.42);
      lines.forEach((ln, idx) => c.fillText(ln, padX + 76, startY + idx * lineH));

      // Footer
      c.strokeStyle = 'rgba(248, 250, 252, 0.18)';
      c.beginPath();
      c.moveTo(padX + 76, footerY);
      c.lineTo(padX + cardW - 76, footerY);
      c.stroke();

      c.textAlign = 'left';
      c.fillStyle = '#64748b';
      c.font = `600 ${isStory ? 19 : 15}px "Plus Jakarta Sans", Arial, sans-serif`;
      c.fillText('HARAPAN DARI', padX + 76, footerY + (isStory ? 36 : 26));

      c.fillStyle = pal.main;
      c.font = `700 ${isStory ? 40 : 28}px "Cinzel", Georgia, serif`;
      c.fillText(cleanName, padX + 76, footerY + (isStory ? 74 : 52));

      c.textAlign = 'right';
      c.fillStyle = '#94a3b8';
      c.font = `500 ${isStory ? 22 : 18}px "Plus Jakarta Sans", Arial, sans-serif`;
      c.fillText(ns.formatIndoDate(new Date()), padX + cardW - 76, footerY + (isStory ? 84 : 56));

      const slug = cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || '2027';
      const filename = `kartu-${cardYear}-${format}-${slug}.png`;

      const saveOrShare = async (blob) => {
        if (!blob) { ns.toast('Gagal mengekspor gambar PNG.', 3200, true); return; }
        const file = new File([blob], filename, { type: 'image/png' });
        if (share && navigator.share && (!navigator.canShare || navigator.canShare({ files: [file] }))) {
          try {
            await navigator.share({ title: `Happy New Year ${cardYear}`, text: 'Kartu ucapan Tahun Baru', files: [file] });
            ns.toast('Kartu berhasil dibagikan.');
            return;
          } catch (err) {
            if (err && err.name === 'AbortError') return;
          }
        }
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1200);
        ns.toast(share ? 'Berbagi tidak tersedia; PNG diunduh.' : (isStory ? 'Kartu Story (1080×1920) berhasil diunduh!' : 'Kartu PNG (1200×675) berhasil diunduh!'));
      };

      if (cv.toBlob) cv.toBlob((blob) => { void saveOrShare(blob); }, 'image/png');
      else {
        const data = cv.toDataURL('image/png');
        fetch(data).then((res) => res.blob()).then(saveOrShare).catch(() => ns.toast('Gagal mengekspor gambar PNG.', 3200, true));
      }
    }
  };

  ns.wishes = wishes;
})(window.NY2027);
