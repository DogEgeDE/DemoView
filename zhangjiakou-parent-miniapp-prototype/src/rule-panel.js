import { businessRulesForRoute } from './business-rules.js';
import { escapeHtml as e, icon } from './ui.js';

function mountRulePanel() {
  const panel = document.createElement('aside');
  panel.id = 'business-rule-panel';
  panel.className = 'rule-panel is-collapsed';
  panel.setAttribute('aria-label', '业务规则');
  panel.hidden = true;
  panel.innerHTML = `
    <button class="rule-panel__tab" type="button" aria-expanded="false" aria-controls="business-rule-content" aria-label="展开业务规则（可拖动）">
      ${icon('file-earmark-text')}<span class="rule-panel__tab-label">业务规则</span>
    </button>
    <div class="rule-panel__content" id="business-rule-content" hidden>
      <header class="rule-panel__header">
        <div class="rule-panel__handle" title="拖动标题栏移动面板">${icon('file-earmark-text')}
          <h2 class="rule-panel__title" id="business-rule-title">业务规则</h2>
        </div>
        <button class="rule-panel__collapse" type="button" aria-label="收起业务规则" aria-expanded="false" aria-controls="business-rule-content">${icon('chevron-right')}</button>
      </header>
      <div class="rule-panel__body" role="region" aria-labelledby="business-rule-title" tabindex="0"></div>
    </div>`;
  document.body.append(panel);

  const tab = panel.querySelector('.rule-panel__tab');
  const content = panel.querySelector('.rule-panel__content');
  const header = panel.querySelector('.rule-panel__header');
  const handle = panel.querySelector('.rule-panel__handle');
  const collapse = panel.querySelector('.rule-panel__collapse');
  const title = panel.querySelector('.rule-panel__title');
  const body = panel.querySelector('.rule-panel__body');
  const threshold = 6;
  let collapsed = true;
  let positioned = false;
  let drag = null;
  let suppressTabClick = false;
  let lastPath = '';

  const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
  function place(x, y, dock = false) {
    const viewport = window.visualViewport;
    const viewportLeft = viewport?.offsetLeft || 0;
    const viewportTop = viewport?.offsetTop || 0;
    const viewportWidth = viewport?.width || document.documentElement.clientWidth;
    const viewportHeight = viewport?.height || window.innerHeight;
    panel.style.setProperty('--rule-viewport-height', `${viewportHeight}px`);
    panel.style.maxWidth = `${Math.max(1, viewportWidth - (collapsed ? 0 : 16))}px`;
    const width = panel.offsetWidth;
    const handleHeight = collapsed
      ? panel.offsetHeight
      : header.offsetHeight + panel.offsetHeight - panel.clientHeight;
    const margin = collapsed ? 0 : 8;
    const maxX = viewportLeft + Math.max(0, viewportWidth - width - margin);
    const maxY = viewportTop + Math.max(0, viewportHeight - handleHeight);
    const top = clamp(y, viewportTop, maxY);
    panel.style.left = `${dock ? viewportLeft + viewportWidth - width : clamp(x, Math.min(viewportLeft + margin, maxX), maxX)}px`;
    panel.style.top = `${top}px`;
    panel.style.setProperty('--rule-panel-top', `${top - viewportTop}px`);
  }

  function setCollapsed(next) {
    const { top, left } = panel.getBoundingClientRect();
    collapsed = next;
    panel.classList.toggle('is-collapsed', next);
    tab.hidden = !next;
    content.hidden = next;
    tab.setAttribute('aria-expanded', String(!next));
    collapse.setAttribute('aria-expanded', String(!next));
    place(left, next ? top : 0, next);
    if (!next) body.scrollTop = 0;
    (next ? tab : collapse).focus({ preventScroll: true });
  }

  tab.addEventListener('click', event => {
    if (suppressTabClick && event.detail !== 0) {
      suppressTabClick = false;
      event.preventDefault();
      return;
    }
    suppressTabClick = false;
    setCollapsed(false);
  });
  collapse.addEventListener('click', () => setCollapsed(true));
  panel.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !collapsed) {
      event.preventDefault();
      setCollapsed(true);
    }
  });

  function start(event) {
    if (!event.isPrimary || event.button !== 0 || drag) return;
    suppressTabClick = false;
    const { left, top } = panel.getBoundingClientRect();
    drag = {
      id: event.pointerId, handle: event.currentTarget,
      startX: event.clientX, startY: event.clientY, left, top, moved: false,
    };
    drag.handle.setPointerCapture(event.pointerId);
  }

  function move(event) {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) < threshold) return;
    drag.moved = true;
    panel.classList.add('is-dragging');
    place(drag.left + dx, drag.top + dy);
  }

  function finish(event) {
    if (!drag || event.pointerId !== drag.id) return;
    if (event.type === 'pointerup') move(event);
    const completed = drag;
    drag = null;
    panel.classList.remove('is-dragging');
    if (completed.handle === tab) suppressTabClick = completed.moved || event.type !== 'pointerup';
    if (completed.handle.hasPointerCapture(completed.id)) completed.handle.releasePointerCapture(completed.id);
    const { left, top } = panel.getBoundingClientRect();
    place(left, top, collapsed);
  }

  for (const target of [tab, handle]) {
    target.addEventListener('pointerdown', start);
    target.addEventListener('pointermove', move);
    target.addEventListener('pointerup', finish);
    target.addEventListener('pointercancel', finish);
    target.addEventListener('lostpointercapture', finish);
  }
  function correctViewport() {
    if (drag) finish({ type: 'pointercancel', pointerId: drag.id });
    if (panel.hidden) return;
    const { left, top } = panel.getBoundingClientRect();
    place(left, top, collapsed);
  }
  window.addEventListener('resize', correctViewport);
  window.visualViewport?.addEventListener('resize', correctViewport);
  window.visualViewport?.addEventListener('scroll', correctViewport);

  return {
    update(path) {
      const page = businessRulesForRoute(path);
      const rules = page?.rules.filter(rule => rule.status === '已确认');
      if (!rules?.length) {
        if (drag) finish({ type: 'pointercancel', pointerId: drag.id });
        panel.hidden = true;
        lastPath = '';
        return;
      }
      const changed = path !== lastPath;
      if (changed) {
        title.textContent = `${page.title} · 业务规则`;
        body.innerHTML = rules.map(rule => `<article class="rule-panel__item" data-rule-id="${e(rule.id)}">
          <div class="rule-panel__labels"><span class="rule-panel__tag">${e(rule.tag)}</span><span class="rule-panel__status">${e(rule.status)}</span></div>
          <h3>${e(rule.title)}</h3><p>${e(rule.content)}</p>
        </article>`).join('');
        body.scrollTop = 0;
        lastPath = path;
      }
      panel.hidden = false;
      if (!positioned) {
        const viewport = window.visualViewport;
        place(0, (viewport?.offsetTop || 0) + ((viewport?.height || window.innerHeight) - panel.offsetHeight) / 2, true);
        positioned = true;
      } else {
        const { left, top } = panel.getBoundingClientRect();
        place(left, top, collapsed);
      }
      if (changed && !collapsed) body.scrollTop = 0;
    },
  };
}

export function initBusinessRules({ root, embedded }) {
  if (embedded) {
    return {
      update(path) {
        window.parent.postMessage({ type: 'miniapp-business-rules', path }, window.location.origin);
      },
    };
  }

  const controller = mountRulePanel();
  window.addEventListener('message', event => {
    const preview = root.querySelector('.phone-frame iframe');
    if (event.origin !== window.location.origin || !preview || event.source !== preview.contentWindow) return;
    if (event.data?.type === 'miniapp-business-rules' && typeof event.data.path === 'string') {
      controller.update(event.data.path);
    }
  });
  return controller;
}
