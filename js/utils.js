/* Shared Utilities — New Year 2027 Midnight Luxury */
window.NY2027 = window.NY2027 || {};

(function (ns) {
  'use strict';

  ns.prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  ns.isMobile = () => window.innerWidth <= 768;

  ns.pad = (n) => String(Math.max(0, Math.floor(n))).padStart(2, '0');

  ns.escapeHtml = (str) => {
    const div = document.createElement('div');
    div.textContent = String(str == null ? '' : str);
    return div.innerHTML;
  };

  ns.sanitizeText = (str, maxLen = 240) => {
    return String(str == null ? '' : str)
      .replace(/[\u0000-\u001F\u007F]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, maxLen);
  };

  ns.containsUnsafePattern = (str) => {
    return /<\s*script|javascript\s*:|on\w+\s*=/i.test(String(str || ''));
  };

  ns.debounce = (fn, delayMs = 150) => {
    let timer = null;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), delayMs);
    };
  };

  ns.setFieldError = (inputEl, errorEl, message) => {
    if (inputEl) {
      inputEl.classList.add('is-invalid');
      inputEl.setAttribute('aria-invalid', 'true');
    }
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.classList.add('visible');
    }
  };

  ns.clearFieldError = (inputEl, errorEl) => {
    if (inputEl) {
      inputEl.classList.remove('is-invalid');
      inputEl.removeAttribute('aria-invalid');
    }
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.classList.remove('visible');
    }
  };

  ns.storage = {
    get(key, fallback = null) {
      try {
        const raw = window.localStorage.getItem(key);
        return raw !== null ? raw : fallback;
      } catch (_) {
        return fallback;
      }
    },
    getJSON(key, fallback) {
      try {
        const raw = window.localStorage.getItem(key);
        if (!raw) return fallback;
        return JSON.parse(raw);
      } catch (_) {
        return fallback;
      }
    },
    set(key, value) {
      try {
        window.localStorage.setItem(key, value);
      } catch (_) {
        /* Safe no-op in restricted browser contexts */
      }
    },
    setJSON(key, value) {
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
      } catch (_) {
        /* Safe no-op */
      }
    },
    remove(key) {
      try {
        window.localStorage.removeItem(key);
      } catch (_) {
        /* Safe no-op */
      }
    }
  };

  ns.formatIndoDate = (date = new Date()) => {
    try {
      return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }).format(date);
    } catch (_) {
      return '1 Januari 2027';
    }
  };

  ns.toast = (message, duration = 2800, isError = false) => {
    const stack = document.getElementById('toast-stack');
    if (!stack) return;
    const el = document.createElement('div');
    el.className = isError ? 'toast toast-error' : 'toast';
    el.setAttribute('role', isError ? 'alert' : 'status');
    el.textContent = message;
    stack.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(() => {
      el.classList.remove('show');
      setTimeout(() => {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 260);
    }, duration);
  };

  ns.copyText = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {
        /* Fallback below */
      }
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (_) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  };
})(window.NY2027);
