/* Core Web Vitals, Local Error Monitoring, Usability Feedback & Backup */
window.NY2027 = window.NY2027 || {};

(function (ns) {
  'use strict';

  const BACKUP_KEYS = [
    'ny2027_wall',
    'ny2027_goals',
    'ny2027_capsules',
    'ny2027_card_name',
    'ny2027_card_wish',
    'ny2027_card_cat',
    'ny2027_card_theme',
    'ny2027_theme_mode',
    'ny2027_feedback'
  ];

  const telemetry = {
    vitals: { lcp: null, cls: 0, inp: null },
    errors: [],
    events: {},
    rating: 0,

    init() {
      this.events = ns.storage.getJSON('ny2027_events', {});
      this.observeVitals();
      this.bindErrorHandlers();
      this.bindUI();
    },

    observeVitals() {
      if (!('PerformanceObserver' in window)) return;
      try {
        new PerformanceObserver((list) => {
          const entries = list.getEntries();
          if (entries.length) {
            this.vitals.lcp = Math.round(entries[entries.length - 1].startTime);
            this.renderMetrics();
          }
        }).observe({ type: 'largest-contentful-paint', buffered: true });
      } catch (_) { /* Browser unsupported */ }

      try {
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (!entry.hadRecentInput) {
              this.vitals.cls += entry.value;
            }
          }
          this.renderMetrics();
        }).observe({ type: 'layout-shift', buffered: true });
      } catch (_) { /* Browser unsupported */ }

      try {
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            const dur = Math.round(entry.duration || 0);
            if (this.vitals.inp === null || dur > this.vitals.inp) {
              this.vitals.inp = dur;
            }
          }
          this.renderMetrics();
        }).observe({ type: 'event', durationThreshold: 40, buffered: true });
      } catch (_) { /* Browser unsupported */ }
    },

    bindErrorHandlers() {
      const record = (kind, message) => {
        this.errors.unshift({
          kind,
          message: String(message || 'Kesalahan tidak diketahui').slice(0, 140),
          at: new Date().toISOString()
        });
        if (this.errors.length > 10) this.errors.length = 10;
        this.renderMetrics();
      };

      window.addEventListener('error', (event) => {
        record('runtime', event.message);
      });

      window.addEventListener('unhandledrejection', (event) => {
        record('promise', event.reason && event.reason.message ? event.reason.message : event.reason);
      });
    },

    track(eventName) {
      if (!eventName) return;
      this.events[eventName] = (this.events[eventName] || 0) + 1;
      ns.storage.setJSON('ny2027_events', this.events);
    },

    exportBackup() {
      const data = {
        app: 'happy-new-year-2027',
        version: '2.0',
        exportedAt: new Date().toISOString(),
        storage: {}
      };
      BACKUP_KEYS.forEach((key) => {
        const val = ns.storage.get(key, null);
        if (val !== null) data.storage[key] = val;
      });

      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `backup-ny2027-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      ns.toast('Cadangan JSON berhasil diunduh!');
      this.track('backup_export');
    },

    importBackup(file) {
      if (!file) return;
      if (file.size > 512 * 1024) {
        ns.toast('Ukuran file cadangan terlalu besar (maks 512 KB).', 3400, true);
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || ''));
          if (!parsed || parsed.app !== 'happy-new-year-2027' || typeof parsed.storage !== 'object') {
            throw new Error('Format file cadangan tidak sesuai.');
          }
          BACKUP_KEYS.forEach((key) => {
            if (typeof parsed.storage[key] === 'string') {
              ns.storage.set(key, parsed.storage[key]);
            }
          });
          ns.toast('Cadangan berhasil dipulihkan! Memuat ulang...');
          setTimeout(() => window.location.reload(), 700);
        } catch (err) {
          ns.toast(`Gagal memulihkan cadangan: ${err.message}`, 3600, true);
        }
      };
      reader.onerror = () => {
        ns.toast('File tidak bisa dibaca. Pastikan format JSON valid.', 3400, true);
      };
      reader.readAsText(file);
    },

    renderMetrics() {
      const lcpEl = document.getElementById('metric-lcp');
      const clsEl = document.getElementById('metric-cls');
      const inpEl = document.getElementById('metric-inp');
      const errEl = document.getElementById('metric-errors');
      if (lcpEl) lcpEl.textContent = this.vitals.lcp !== null ? `${this.vitals.lcp} ms` : 'Menunggu...';
      if (clsEl) clsEl.textContent = this.vitals.cls.toFixed(3);
      if (inpEl) inpEl.textContent = this.vitals.inp !== null ? `${this.vitals.inp} ms` : 'Interaksi...';
      if (errEl) errEl.textContent = String(this.errors.length);
    },

    bindUI() {
      const modal = document.getElementById('diagnostics-modal');
      const openBtn = document.getElementById('open-diagnostics-btn');
      const closeBtn = document.getElementById('close-diagnostics-btn');
      const exportBtn = document.getElementById('backup-export-btn');
      const importInput = document.getElementById('backup-import-input');
      const feedbackForm = document.getElementById('feedback-form');
      const feedbackText = document.getElementById('feedback-text');
      const starBtns = document.querySelectorAll('[data-rate-star]');

      const toggleModal = (force) => {
        if (!modal) return;
        const open = typeof force === 'boolean' ? force : !modal.classList.contains('open');
        modal.classList.toggle('open', open);
        if (open) this.renderMetrics();
      };

      if (openBtn) openBtn.addEventListener('click', () => toggleModal(true));
      if (closeBtn) closeBtn.addEventListener('click', () => toggleModal(false));
      if (modal) {
        modal.addEventListener('click', (e) => {
          if (e.target === modal) toggleModal(false);
        });
      }

      if (exportBtn) exportBtn.addEventListener('click', () => this.exportBackup());
      if (importInput) {
        importInput.addEventListener('change', () => {
          if (importInput.files && importInput.files[0]) {
            this.importBackup(importInput.files[0]);
            importInput.value = '';
          }
        });
      }

      starBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          this.rating = Number(btn.getAttribute('data-rate-star')) || 0;
          starBtns.forEach((b) => {
            const val = Number(b.getAttribute('data-rate-star')) || 0;
            b.classList.toggle('active', val <= this.rating);
            b.setAttribute('aria-pressed', String(val <= this.rating));
          });
        });
      });

      if (feedbackForm) {
        feedbackForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const note = (feedbackText ? feedbackText.value : '').trim();
          if (!this.rating && !note) {
            ns.toast('Pilih rating bintang atau tulis saran singkat terlebih dahulu.', 3000, true);
            return;
          }
          const saved = ns.storage.getJSON('ny2027_feedback', []);
          saved.unshift({
            rating: this.rating,
            note: note.slice(0, 300),
            at: new Date().toISOString()
          });
          ns.storage.setJSON('ny2027_feedback', saved.slice(0, 20));
          if (feedbackText) feedbackText.value = '';
          ns.toast('Terima kasih! Umpan balikmu tersimpan untuk evaluasi iteratif.');
          toggleModal(false);
        });
      }
    }
  };

  ns.telemetry = telemetry;
})(window.NY2027);
