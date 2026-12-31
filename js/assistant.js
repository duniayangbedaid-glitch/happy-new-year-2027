/* Smart Local Personalization Assistant — Offline-first Idea Recommender */
window.NY2027 = window.NY2027 || {};

(function (ns) {
  'use strict';

  const WISH_TEMPLATES = {
    Impian: {
      hangat: [
        'Semoga 2027 membawa langkah yang lebih berani, hati yang lapang, dan kesempatan indah untuk mewujudkan mimpi satu per satu.',
        'Di tahun 2027, aku ingin terus percaya pada proses kecil setiap hari sampai impian besar akhirnya terasa dekat.'
      ],
      ambisius: [
        'Tahun 2027 adalah waktuku mengeksekusi target terbesar dengan fokus penuh, disiplin konsisten, dan karya nyata yang membanggakan.',
        'Berani keluar dari zona nyaman, belajar cepat, dan menuntaskan setiap proyek impian di tahun 2027.'
      ],
      tenang: [
        'Semoga 2027 berjalan selaras: mimpi tercapai tanpa tergesa, pikiran tetap jernih, dan setiap pencapaian dirayakan dengan syukur.',
        'Melepas rasa cemas, fokus pada hal yang bisa dikendalikan, dan menikmati perjalanan bertumbuh sepanjang 2027.'
      ]
    },
    Karier: {
      hangat: [
        'Semoga karier di 2027 penuh kolaborasi baik, mentor yang suportif, dan karya yang bermanfaat bagi banyak orang.',
        'Selamat datang 2027 — semoga setiap kerja keras terbayar manis dan tetap seimbang dengan waktu istirahat.'
      ],
      ambisius: [
        'Di 2027 aku menargetkan lompatan karier yang nyata: skill lebih tajam, portofolio lebih kuat, dan dampak lebih besar.',
        'Konsisten berkarya, berani mengambil tanggung jawab baru, dan merilis proyek terbaik tahun ini.'
      ],
      tenang: [
        'Semoga ritme kerja 2027 lebih sehat, produktif tanpa burnout, dan setiap keputusan profesional membawa ketenangan.',
        'Fokus pada kualitas daripada kuantitas, menjaga integritas, dan menikmati progres karier yang stabil di 2027.'
      ]
    },
    Kesehatan: {
      hangat: [
        'Semoga tubuh dan pikiran selalu sehat sepanjang 2027 agar aku bisa menikmati setiap momen bersama orang tersayang.',
        'Di 2027 aku berjanji lebih sayang pada diri sendiri: cukup tidur, makan teratur, dan bergerak dengan senang hati.'
      ],
      ambisius: [
        'Target 2027: konsisten olahraga minimal 3 kali seminggu, stamina meningkat drastis, dan kebiasaan tidur disiplin.',
        'Membangun versi terkuat dan paling bugar dari diriku sepanjang tahun 2027.'
      ],
      tenang: [
        'Menjaga napas, mengurangi stres berlebih, dan merawat kesehatan mental sebagai prioritas utama di tahun 2027.',
        'Tidur nyenyak, jalan santai setiap pagi, dan memberi ruang bagi tubuh untuk pulih di 2027.'
      ]
    },
    Keluarga: {
      hangat: [
        'Semoga rumah selalu penuh tawa, orang tua diberi kesehatan panjang, dan kebersamaan keluarga makin erat di 2027.',
        'Terima kasih untuk segala dukungan — semoga 2027 membawa kebahagiaan dan rezeki berkah bagi seluruh keluarga.'
      ],
      ambisius: [
        'Di 2027 aku ingin lebih membanggakan keluarga, memberi rasa aman yang lebih baik, dan menciptakan tradisi liburan baru.',
        'Berusaha lebih keras agar tahun 2027 menjadi tahun penuh pencapaian yang bisa dinikmati bersama keluarga.'
      ],
      tenang: [
        'Lebih banyak hadir tanpa distraksi layar saat berkumpul, mendengar dengan sabar, dan mensyukuri waktu bersama keluarga.',
        'Semoga kedamaian, kesehatan, dan rasa saling memahami selalu menyertai keluarga kita di 2027.'
      ]
    }
  };

  const GOAL_IDEAS = {
    Impian: 'Menuntaskan 1 proyek kreatif pribadi sebelum Juni 2027',
    Karier: 'Meningkatkan 1 keterampilan utama & memperbarui portofolio Q1 2027',
    Kesehatan: 'Rutinitas jalan kaki / olahraga 30 menit, 3× seminggu',
    Keluarga: 'Jadwal makan atau telepon keluarga rutin tanpa gadget tiap pekan'
  };

  const assistant = {
    currentTone: 'hangat',
    currentIndex: 0,
    lastSuggestion: '',

    init() {
      this.els = {
        box: document.getElementById('assistant-box'),
        output: document.getElementById('assistant-output'),
        catSelect: document.getElementById('wish-category'),
        applyWishBtn: document.getElementById('assistant-apply-wish'),
        addGoalBtn: document.getElementById('assistant-add-goal'),
        refreshBtn: document.getElementById('assistant-refresh')
      };
      if (!this.els.box) return;

      document.querySelectorAll('[data-assistant-tone]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.currentTone = btn.getAttribute('data-assistant-tone') || 'hangat';
          this.currentIndex = 0;
          document.querySelectorAll('[data-assistant-tone]').forEach((b) => {
            b.classList.toggle('active', b === btn);
          });
          this.update();
          if (ns.telemetry) ns.telemetry.track('assistant_tone');
        });
      });

      if (this.els.catSelect) {
        this.els.catSelect.addEventListener('change', () => this.update());
      }

      if (this.els.refreshBtn) {
        this.els.refreshBtn.addEventListener('click', () => {
          this.currentIndex += 1;
          this.update();
        });
      }

      if (this.els.applyWishBtn) {
        this.els.applyWishBtn.addEventListener('click', () => {
          const msgInput = document.getElementById('wish-message');
          if (!msgInput || !this.lastSuggestion) return;
          msgInput.value = this.lastSuggestion;
          msgInput.dispatchEvent(new Event('input', { bubbles: true }));
          msgInput.focus();
          ns.toast('Saran ucapan diterapkan ke form!');
          if (ns.telemetry) ns.telemetry.track('assistant_apply_wish');
        });
      }

      if (this.els.addGoalBtn) {
        this.els.addGoalBtn.addEventListener('click', () => {
          const cat = (this.els.catSelect && this.els.catSelect.value) || 'Impian';
          const idea = GOAL_IDEAS[cat] || GOAL_IDEAS.Impian;
          if (ns.goals && typeof ns.goals.addGoal === 'function') {
            ns.goals.addGoal(idea);
            if (ns.telemetry) ns.telemetry.track('assistant_add_goal');
          }
        });
      }

      this.update();
    },

    update() {
      if (!this.els.output) return;
      const cat = (this.els.catSelect && this.els.catSelect.value) || 'Impian';
      const group = (WISH_TEMPLATES[cat] || WISH_TEMPLATES.Impian);
      const list = group[this.currentTone] || group.hangat;
      const suggestion = list[this.currentIndex % list.length];
      this.lastSuggestion = suggestion;
      this.els.output.textContent = suggestion;
    }
  };

  ns.assistant = assistant;
})(window.NY2027);
