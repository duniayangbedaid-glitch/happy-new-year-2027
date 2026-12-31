/* Reusable UI Component Factories (Component-based, Zero-dependency) */
window.NY2027 = window.NY2027 || {};

(function (ns) {
  'use strict';

  const CATEGORY_TAG = {
    Karier: 'tag-gold',
    Kesehatan: 'tag-emerald',
    Keluarga: 'tag-rose',
    Impian: 'tag-cyan'
  };

  function getCategoryTagClass(category) {
    return CATEGORY_TAG[category] || 'tag-gold';
  }

  function renderSkeletonCards(container, count = 3, compact = false) {
    if (!container) return;
    const cards = Array.from({ length: count }, () => `
      <div class="skeleton-card" aria-hidden="true">
        <div class="skeleton-line short"></div>
        <div class="skeleton-line ${compact ? 'tall' : ''}"></div>
        ${compact ? '' : '<div class="skeleton-line med"></div>'}
        <div class="skeleton-line short"></div>
      </div>
    `).join('');
    container.innerHTML = cards;
    container.setAttribute('aria-busy', 'true');
  }

  function clearBusy(container) {
    if (container) container.removeAttribute('aria-busy');
  }

  function emptyState(message, stylePadding = '28px 16px') {
    return `<div class="empty-state" style="padding:${ns.escapeHtml(stylePadding)};">${ns.escapeHtml(message)}</div>`;
  }

  function wallCard(item) {
    const tagClass = getCategoryTagClass(item.category);
    const id = ns.escapeHtml(item.id);
    const deleteBtn = item.own
      ? `<button type="button" class="btn btn-danger-ghost btn-sm" style="padding:2px 8px;font-size:0.7rem;" data-delete-wish="${id}" aria-label="Hapus harapan dari ${ns.escapeHtml(item.name)}">Hapus</button>`
      : '';
    return `
      <article class="wall-card" data-wish-id="${id}">
        <div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span class="tag-badge ${tagClass}">${ns.escapeHtml(item.category)}</span>
              <span class="tag-badge ${String(item.year) === '2028' ? 'tag-violet' : 'tag-gold'}">${ns.escapeHtml(item.year || '2027')}</span>
            </div>
            ${deleteBtn}
          </div>
          <p class="wall-card-quote">“${ns.escapeHtml(item.wish)}”</p>
        </div>
        <div class="wall-card-meta">
          <div>
            <div class="wall-author">${ns.escapeHtml(item.name)}</div>
            <div class="wall-date">${ns.escapeHtml(item.date)}</div>
          </div>
          <button type="button" class="like-btn ${item.liked ? 'liked' : ''}" data-like-wish="${id}" aria-pressed="${item.liked ? 'true' : 'false'}" aria-label="Beri bintang dukungan untuk ${ns.escapeHtml(item.name)}">
            <span aria-hidden="true">✦</span>
            <span>${Number(item.likes) || 0}</span>
          </button>
        </div>
      </article>
    `;
  }

  function goalItem(item) {
    const id = ns.escapeHtml(item.id);
    return `
      <div class="goal-item ${item.done ? 'done' : ''}">
        <label class="goal-check-label">
          <input type="checkbox" class="goal-checkbox" data-toggle-goal="${id}" ${item.done ? 'checked' : ''} />
          <span class="goal-text">${ns.escapeHtml(item.text)}</span>
        </label>
        <button type="button" class="icon-btn" style="width:30px;height:30px;" data-delete-goal="${id}" aria-label="Hapus resolusi ${ns.escapeHtml(item.text)}">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M18 6L6 18M6 6l12 12"/>
          </svg>
        </button>
      </div>
    `;
  }

  function capsuleCard(cap) {
    const id = ns.escapeHtml(cap.id);
    const body = cap.locked
      ? `<p class="capsule-locked">Surat disegel pada ${ns.escapeHtml(cap.createdAt)}. Klik “Buka” kapan saja jika kamu ingin mengintip pesan ini.</p>`
      : `<p class="capsule-body">${ns.escapeHtml(cap.message)}</p><div style="margin-top:6px;font-size:0.72rem;color:var(--text-muted);">Ditulis: ${ns.escapeHtml(cap.createdAt)}</div>`;
    return `
      <article class="capsule-card">
        <div class="capsule-card-head">
          <strong style="font-size:0.86rem;color:var(--gold-bright);">${ns.escapeHtml(cap.title)}</strong>
          <div style="display:flex;align-items:center;gap:6px;">
            <span class="tag-badge ${cap.locked ? 'tag-violet' : 'tag-emerald'}">${cap.locked ? 'Terkunci' : 'Terbuka'}</span>
            <button type="button" class="btn btn-ghost btn-sm" style="padding:3px 9px;font-size:0.7rem;" data-toggle-capsule="${id}">${cap.locked ? 'Buka' : 'Kunci'}</button>
            <button type="button" class="btn btn-danger-ghost btn-sm" style="padding:3px 8px;font-size:0.7rem;" data-delete-capsule="${id}" aria-label="Hapus surat ${ns.escapeHtml(cap.title)}">×</button>
          </div>
        </div>
        ${body}
      </article>
    `;
  }

  function clockCard(data) {
    return `
      <article class="clock-card ${data.is2027 ? 'is-2027' : ''}">
        <div class="clock-city">
          <span>${ns.escapeHtml(data.city)}</span>
          <span class="tag-badge ${data.is2027 ? 'tag-gold' : 'tag-cyan'}">${data.is2027 ? '2027' : ns.escapeHtml(data.label)}</span>
        </div>
        <div class="clock-time">${ns.escapeHtml(data.timeStr)}</div>
        <div class="clock-date">${ns.escapeHtml(data.label)} · ${ns.escapeHtml(data.dateStr)}</div>
      </article>
    `;
  }

  ns.components = {
    CATEGORY_TAG,
    getCategoryTagClass,
    renderSkeletonCards,
    clearBusy,
    emptyState,
    wallCard,
    goalItem,
    capsuleCard,
    clockCard
  };
})(window.NY2027);
