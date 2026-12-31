/* 2027 Resolutions Tracker & Time Capsule Module */
window.NY2027 = window.NY2027 || {};

(function (ns) {
  'use strict';

  const DEFAULT_GOALS = [
    { id: 'g-1', text: 'Menjaga rutinitas olahraga 3× seminggu', done: false },
    { id: 'g-2', text: 'Menyelesaikan 1 proyek impian sampai rilis', done: false },
    { id: 'g-3', text: 'Membaca minimal 6 buku pilihan di tahun 2027', done: false },
    { id: 'g-4', text: 'Lebih banyak waktu berkualitas bersama keluarga', done: true }
  ];

  const DEFAULT_CAPSULE = [
    {
      id: 'c-seed',
      title: 'Untuk Diriku di Desember 2027',
      message: 'Terima kasih sudah bertahan dan terus melangkah sepanjang tahun. Semoga hal-hal baik yang kamu doakan di awal 2027 kini sudah menjadi nyata.',
      createdAt: '1 Jan 2027',
      locked: false
    }
  ];

  const goals = {
    items: [],
    capsules: [],

    init() {
      this.items = ns.storage.getJSON('ny2027_goals', DEFAULT_GOALS);
      if (!Array.isArray(this.items)) this.items = DEFAULT_GOALS.slice();

      this.capsules = ns.storage.getJSON('ny2027_capsules', DEFAULT_CAPSULE);
      if (!Array.isArray(this.capsules)) this.capsules = DEFAULT_CAPSULE.slice();

      this.els = {
        goalForm: document.getElementById('goal-form'),
        goalInput: document.getElementById('goal-input'),
        goalError: document.getElementById('goal-error'),
        goalList: document.getElementById('goal-list'),
        goalProgressText: document.getElementById('goal-progress-text'),
        goalProgressBar: document.getElementById('goal-progress-bar'),
        heroGoalsStat: document.getElementById('hero-goals-stat'),
        capsuleForm: document.getElementById('capsule-form'),
        capsuleTitle: document.getElementById('capsule-title'),
        capsuleMessage: document.getElementById('capsule-message'),
        capsuleError: document.getElementById('capsule-error'),
        capsuleLockCheck: document.getElementById('capsule-lock'),
        capsuleList: document.getElementById('capsule-list')
      };

      this.bindEvents();
      this.renderGoals();
      this.renderCapsules();
    },

    addGoal(rawText) {
      const text = ns.sanitizeText(rawText, 90);
      if (text.length < 3) {
        ns.setFieldError(this.els.goalInput, this.els.goalError, 'Tulis target resolusi minimal 3 karakter agar jelas dan terukur.');
        return false;
      }
      if (ns.containsUnsafePattern(text)) {
        ns.setFieldError(this.els.goalInput, this.els.goalError, 'Input mengandung karakter script yang tidak diizinkan.');
        return false;
      }
      ns.clearFieldError(this.els.goalInput, this.els.goalError);
      this.items.unshift({ id: 'g-' + Date.now(), text, done: false });
      ns.storage.setJSON('ny2027_goals', this.items);
      if (this.els.goalInput) this.els.goalInput.value = '';
      this.renderGoals();
      ns.toast('Resolusi baru ditambahkan!');
      if (ns.telemetry) ns.telemetry.track('goal_add');
      return true;
    },

    bindEvents() {
      if (this.els.goalInput) {
        this.els.goalInput.addEventListener('input', () => {
          ns.clearFieldError(this.els.goalInput, this.els.goalError);
        });
      }

      if (this.els.goalForm) {
        this.els.goalForm.addEventListener('submit', (e) => {
          e.preventDefault();
          this.addGoal(this.els.goalInput ? this.els.goalInput.value : '');
        });
      }

      if (this.els.capsuleMessage) {
        this.els.capsuleMessage.addEventListener('input', () => {
          ns.clearFieldError(this.els.capsuleMessage, this.els.capsuleError);
        });
      }

      if (this.els.capsuleForm) {
        this.els.capsuleForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const title = ns.sanitizeText(this.els.capsuleTitle ? this.els.capsuleTitle.value : '', 60) || 'Surat untuk Desember 2027';
          const message = ns.sanitizeText(this.els.capsuleMessage ? this.els.capsuleMessage.value : '', 400);

          if (message.length < 8) {
            ns.setFieldError(this.els.capsuleMessage, this.els.capsuleError, 'Tulis pesan kapsul waktu minimal 8 karakter untuk dirimu di akhir 2027.');
            if (this.els.capsuleMessage) this.els.capsuleMessage.focus();
            return;
          }
          if (ns.containsUnsafePattern(title) || ns.containsUnsafePattern(message)) {
            ns.setFieldError(this.els.capsuleMessage, this.els.capsuleError, 'Teks mengandung karakter script yang tidak diizinkan.');
            return;
          }

          ns.clearFieldError(this.els.capsuleMessage, this.els.capsuleError);
          const locked = this.els.capsuleLockCheck
            ? this.els.capsuleLockCheck.getAttribute('aria-checked') === 'true'
            : true;

          this.capsules.unshift({
            id: 'c-' + Date.now(),
            title,
            message,
            createdAt: ns.formatIndoDate(new Date()),
            locked
          });
          ns.storage.setJSON('ny2027_capsules', this.capsules);
          if (this.els.capsuleTitle) this.els.capsuleTitle.value = '';
          if (this.els.capsuleMessage) this.els.capsuleMessage.value = '';
          this.renderCapsules();
          ns.toast(locked ? 'Kapsul waktu terkunci hingga akhir 2027!' : 'Surat kapsul waktu tersimpan.');
          if (ns.telemetry) ns.telemetry.track('capsule_save');
        });
      }

      if (this.els.capsuleLockCheck) {
        this.els.capsuleLockCheck.addEventListener('click', () => {
          const next = this.els.capsuleLockCheck.getAttribute('aria-checked') !== 'true';
          this.els.capsuleLockCheck.setAttribute('aria-checked', String(next));
        });
      }
    },

    renderGoals() {
      const list = this.els.goalList;
      if (!list) return;

      const total = this.items.length;
      const done = this.items.filter((i) => i.done).length;
      const pct = total ? Math.round((done / total) * 100) : 0;

      if (this.els.goalProgressText) this.els.goalProgressText.textContent = `${done}/${total} selesai (${pct}%)`;
      if (this.els.goalProgressBar) this.els.goalProgressBar.style.width = `${pct}%`;
      if (this.els.heroGoalsStat) this.els.heroGoalsStat.textContent = `${done}/${total}`;

      if (!total) {
        list.innerHTML = ns.components.emptyState('Belum ada resolusi. Tambahkan target pertamamu di atas!', '18px');
        return;
      }

      list.innerHTML = this.items.map((item) => ns.components.goalItem(item)).join('');

      list.querySelectorAll('[data-toggle-goal]').forEach((cb) => {
        cb.addEventListener('change', () => {
          const id = cb.getAttribute('data-toggle-goal');
          const found = this.items.find((i) => i.id === id);
          if (!found) return;
          found.done = cb.checked;
          ns.storage.setJSON('ny2027_goals', this.items);
          this.renderGoals();
          if (found.done && ns.fireworks && !ns.prefersReducedMotion) {
            ns.fireworks.launch(window.innerWidth * (0.3 + Math.random() * 0.4), window.innerHeight * 0.28, 0.9, false);
          }
        });
      });

      list.querySelectorAll('[data-delete-goal]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-delete-goal');
          this.items = this.items.filter((i) => i.id !== id);
          ns.storage.setJSON('ny2027_goals', this.items);
          this.renderGoals();
        });
      });
    },

    renderCapsules() {
      const list = this.els.capsuleList;
      if (!list) return;

      if (!this.capsules.length) {
        list.innerHTML = ns.components.emptyState('Belum ada surat kapsul waktu tersimpan.', '14px');
        return;
      }

      list.innerHTML = this.capsules.map((cap) => ns.components.capsuleCard(cap)).join('');

      list.querySelectorAll('[data-toggle-capsule]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-toggle-capsule');
          const found = this.capsules.find((c) => c.id === id);
          if (!found) return;
          found.locked = !found.locked;
          ns.storage.setJSON('ny2027_capsules', this.capsules);
          this.renderCapsules();
        });
      });

      list.querySelectorAll('[data-delete-capsule]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-delete-capsule');
          this.capsules = this.capsules.filter((c) => c.id !== id);
          ns.storage.setJSON('ny2027_capsules', this.capsules);
          this.renderCapsules();
          ns.toast('Surat kapsul waktu dihapus.');
        });
      });
    }
  };

  ns.goals = goals;
})(window.NY2027);
