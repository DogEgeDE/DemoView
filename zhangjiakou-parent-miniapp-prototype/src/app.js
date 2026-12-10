import { applyModule, loadConfig } from './config.js';
import { configPages, demoStorageKey, entranceConfigPath, home, initialConfig, listTargets, overview } from './demo-data.js';
import { readUploadedIcon } from './icon-upload.js';
import { modules } from './menu-data.js';
import { findMenu, refreshEditor, renderAdmin } from './admin.js';
import { homepageBanners, previewChannelVideo, renderMini, selectOrganizationAlbum, selectOrganizationTab, updateCarousel } from './miniapp.js';
import { bannerAdsPath, bannerAdsStorageKey, nextAdTransition } from './banner-ads.js';
import { initBannerAds, refreshBannerAdList } from './banner-ads-admin.js';
import { initBusinessRules } from './rule-panel.js';
import { institutionScoreStorageKey, organizationRoute, organizationStorageKey } from './organization-content.js';
import { initOrganizationAdmin, refreshOrganizationList, syncOrganizationRoute } from './organization-admin.js';
import { newsRoute, newsStorageKey } from './news-content.js';
import { initNewsAdmin, refreshNewsList, syncNewsRoute } from './news-admin.js';
import { channelVideosPath, channelVideosStorageKey } from './channel-videos.js';
import { initChannelVideos, refreshChannelVideoList } from './channel-videos-admin.js';
import { clientDestination, mountClientSwitcher, rememberClient } from './client-switcher.js';
import { portalRoute } from './portal-menus.js';
import { portalSidebarCollapsed, renderPortal, renderPortalRoleDialog, renderPortalSidebar, syncPortalRoute, togglePortalGroup, togglePortalSidebar } from './portal.js';
import { institutionSettingsRoute, renderInstitutionSettings, initializeInstitutionSettings } from './institution-settings.js';

const root = document.querySelector('#app');
const embedded = new URLSearchParams(location.search).get('embed') === '1';
const businessRules = initBusinessRules({ root, embedded });
let carouselTimer;
let adScheduleTimer;
let externalNoticeRow;
const iconUploads = new WeakMap();
const state = {
  drafts: {},
  feedback: {},
  expanded: new Map(),
  activeModule: modules[0],
  adminReturn: overview,
  slide: 0,
};

function route() {
  const [pathname, ...query] = location.hash.slice(1).split('?');
  return { path: pathname || (embedded ? home : overview), params: new URLSearchParams(query.join('?')) };
}

const isMini = path => path.startsWith('/miniapp/');
const currentPage = () => configPages.find(page => page.path === route().path);

function expandedGroups() {
  if (!state.expanded.has(state.activeModule.id)) state.expanded.set(state.activeModule.id, new Set());
  return state.expanded.get(state.activeModule.id);
}

function redraw() {
  clearInterval(carouselTimer);
  scheduleAdRefresh();
  const { path, params } = route();
  if (portalRoute(path)) {
    const settingsRoute = institutionSettingsRoute(path);
    if (settingsRoute) {
      // 机构、基地共用基础信息结构，数据和编辑状态由各自控制器维护。
      const portalContext = portalRoute(path);
      const { portal, business } = portalContext;
      const breadcrumbs = ['系统设置', '基础信息'];
      document.title = `基础信息 · ${portal.name} · 张家口研学`;

      root.innerHTML = `<div class="portal-shell ${portalSidebarCollapsed(path) ? 'sidebar-collapsed' : ''} ${portal.showBusinessTabs === false ? 'no-business-tabs' : ''}">
        <header class="portal-top">
          <button type="button" class="portal-organization" data-open-role aria-haspopup="dialog" aria-label="切换组织角色，当前${portal.organization}">
            <span class="portal-brand-mark">${'<i class="icon icon-compass" aria-hidden="true"></i>'}</span><span class="portal-organization-name">${portal.organization}</span><span class="portal-organization-role">${portal.role}${'<i class="icon icon-chevron-down" aria-hidden="true"></i>'}</span>
          </button>
          ${portal.showBusinessTabs === false ? '' : `<nav class="portal-business-tabs" aria-label="业务切换">${portal.businesses.map(item => `<button type="button" data-portal-business="${item.id}" data-portal="${portal.id}" class="${business?.id === item.id ? 'is-active' : ''}" aria-pressed="${business?.id === item.id}">${item.name}</button>`).join('')}</nav>`}
          <span class="portal-account">${'<i class="icon icon-person" aria-hidden="true"></i>'}组织管理员</span>
        </header>
        <div class="portal-body">
          ${renderPortalSidebar(path)}
          <main class="portal-content">
            <nav class="portal-breadcrumb" aria-label="当前位置"><a href="#${business?.home || portal.businesses[0].home}" aria-label="${portal.name}首页">${'<i class="icon icon-grid" aria-hidden="true"></i>'}</a>${[portal.name, portal.showBusinessTabs === false ? '' : business?.name, ...breadcrumbs].filter(Boolean).map(name => `<span>${'<i class="icon icon-chevron-right" aria-hidden="true"></i>'}${name}</span>`).join('')}</nav>
            ${renderInstitutionSettings(settingsRoute)}
            <footer class="portal-footer">中小学素质教育综合管理平台<span>张家口研学 · ${portal.name}</span></footer>
          </main>
        </div>
        ${renderPortalRoleDialog(path)}
      </div>`;

      initializeInstitutionSettings(root);
      mountClientSwitcher(root, path, embedded);
      businessRules.update(path);
      return;
    }

    renderPortal(root, path);
    mountClientSwitcher(root, path, embedded);
    businessRules.update(path);
    return;
  }
  const config = loadConfig();
  if (isMini(path)) {
    renderMini(root, { path, params, config, embedded, slide: state.slide, adminReturn: state.adminReturn });
    mountClientSwitcher(root, path, embedded);
    document.title = '小程序端 · 张家口研学';
    businessRules.update(path);
    if (path === home && homepageBanners(config).length > 1) {
      carouselTimer = setInterval(() => {
        const container = root.querySelector('#mini-carousel');
        if (document.hidden || container?.matches(':hover, :focus-within') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const banners = homepageBanners(config);
        if (banners.length < 2) return;
        state.slide = (state.slide + 1) % banners.length;
        updateCarousel(root, config, state.slide);
      }, 4000);
    }
    return;
  }
  const page = currentPage();
  renderAdmin(root, {
    path, config, activeModule: state.activeModule, expanded: expandedGroups(),
    drafts: state.drafts, feedback: page && state.feedback[page.key],
    uploading: page?.key === 'entrances' && (state.drafts.entrances || config.entrances).some(row => iconUploads.has(row)),
  });
  mountClientSwitcher(root, path, embedded);
  document.title = '运营管理端 · 张家口研学';
  businessRules.update(path);
}

function scheduleAdRefresh() {
  clearTimeout(adScheduleTimer);
  const path = route().path;
  if (path !== home && path !== bannerAdsPath) return;
  const next = nextAdTransition();
  if (next === null) return;
  adScheduleTimer = setTimeout(() => {
    if (route().path === home) {
      const scrollTop = root.querySelector('.mini-scroll')?.scrollTop || 0;
      redraw();
      const content = root.querySelector('.mini-scroll');
      if (content) content.scrollTop = scrollTop;
    } else {
      refreshBannerAdList(root);
      scheduleAdRefresh();
    }
  }, Math.min(2147483647, Math.max(100, next - Date.now() + 20)));
}

function navigate() {
  if (route().path === entranceConfigPath + '-zhangjiakou') {
    history.replaceState(null, '', '#' + entranceConfigPath);
  }
  const { path } = route();
  if (!embedded) rememberClient(location.hash.slice(1));
  syncPortalRoute(path);
  syncOrganizationRoute(path);
  syncNewsRoute(path);
  state.slide = 0;
  if (!isMini(path) && !portalRoute(path)) {
    const lineage = findMenu(path);
    if (lineage) {
      state.activeModule = lineage[0];
      for (const group of lineage.slice(1, -1)) expandedGroups().add(group.id);
    }
    state.adminReturn = path;
  }
  redraw();
  if (portalRoute(path)) window.scrollTo(0, 0);
  if (organizationRoute(path)?.mode !== 'list' && organizationRoute(path)) window.scrollTo(0, 0);
  if (newsRoute(path)?.mode !== 'list' && newsRoute(path)) window.scrollTo(0, 0);
}

function moduleRows(key) {
  state.drafts[key] ||= structuredClone(loadConfig()[key]);
  return state.drafts[key];
}

function updateEditor(page) {
  const live = loadConfig()[page.key];
  const rows = state.drafts[page.key] || live;
  refreshEditor(root, page, rows, state.feedback[page.key], JSON.stringify(rows) !== JSON.stringify(live),
    page.key === 'entrances' && rows.some(row => iconUploads.has(row)));
}

function handleAction(button) {
  const page = currentPage();
  if (!page) return;
  const { key } = page;
  const action = button.dataset.action;
  const rows = moduleRows(key);
  delete state.feedback[key];
  if (action === 'reset') {
    state.drafts[key] = structuredClone(initialConfig[key]);
    state.feedback[key] = { type: '', text: key === 'entrances' ? '已载入初始配置，保存后生效。' : '已载入初始配置，应用后生效。' };
  } else if (action === 'apply') {
    if (key === 'entrances' && rows.some(row => iconUploads.has(row))) return;
    const error = applyModule(key, rows);
    state.feedback[key] = error ? { type: 'error', text: error } : { type: 'success', text: key === 'entrances' ? '保存成功。' : '已应用到小程序演示。' };
    if (!error) delete state.drafts[key];
  } else if (action === 'add-entrance' && key === 'entrances') {
    rows.push({ id: 'entrance-' + crypto.randomUUID(), name: '新入口', icon: '', iconImage: '', targetType: 'internal', target: listTargets[0].value, externalUrl: '', visible: true });
  } else {
    const index = rows.findIndex(row => row.id === button.dataset.id);
    if (index < 0) return;
    if (action === 'remove') {
      rows.splice(index, 1);
    } else {
      const next = index + (action === 'up' ? -1 : 1);
      if (next < 0 || next >= rows.length) return;
      [rows[index], rows[next]] = [rows[next], rows[index]];
    }
  }
  updateEditor(page);
  if (action === 'add-entrance') {
    const field = root.querySelector('[data-row="' + rows.at(-1).id + '"] [data-field="name"]');
    field?.focus();
    field?.select();
    return;
  }
  const buttons = root.querySelectorAll('button[data-action="' + action + '"]');
  Array.from(buttons).find(item => !item.disabled && item.dataset.id === button.dataset.id)?.focus();
}

function showExternalLinkNotice(source) {
  const dialog = root.querySelector('#external-link-notice');
  if (!dialog || dialog.open) return;
  externalNoticeRow = source.closest('[data-row]')?.dataset.row;
  dialog.showModal();
}

root.addEventListener('close', event => {
  if (event.target.id !== 'external-link-notice') return;
  root.querySelector('[data-row="' + externalNoticeRow + '"] [data-field="externalUrl"]')?.focus();
  externalNoticeRow = null;
}, true);

root.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) {
    const anchor = event.target.closest('a[href^="#"]');
    if (anchor?.hash === '#'+overview && location.hash === anchor.hash && state.activeModule !== modules[0]) navigate();
    return;
  }
  if (button.dataset.clientSwitch || button.dataset.portalBusiness) {
    const destination = clientDestination(button.dataset.clientSwitch || button.dataset.portal, button.dataset.portalBusiness);
    if (destination) {
      root.querySelector('#portal-role-dialog')?.close();
      if (location.hash === '#' + destination) return;
      location.hash = destination;
    }
  } else if (button.hasAttribute('data-open-role')) {
    root.querySelector('#portal-role-dialog')?.showModal();
  } else if (button.hasAttribute('data-close-role')) {
    root.querySelector('#portal-role-dialog')?.close();
  } else if (button.hasAttribute('data-portal-group') || button.hasAttribute('data-toggle-portal-sidebar')) {
    const sidebarScroll = root.querySelector('.portal-sidebar nav')?.scrollTop || 0;
    if (button.hasAttribute('data-portal-group')) togglePortalGroup(route().path, button.dataset.portalGroup);
    else togglePortalSidebar(route().path);
    redraw();
    const nav = root.querySelector('.portal-sidebar nav');
    if (nav) nav.scrollTop = sidebarScroll;
    const selector = button.hasAttribute('data-portal-group')
      ? `[data-portal-group="${CSS.escape(button.dataset.portalGroup)}"]` : '[data-toggle-portal-sidebar]';
    root.querySelector(selector)?.focus({ preventScroll: true });
  } else if (button.hasAttribute('data-close-external-notice')) {
    root.querySelector('#external-link-notice')?.close();
  } else if (button.hasAttribute('data-external-notice')) {
    showExternalLinkNotice(button);
  } else if (button.dataset.module) {
    state.activeModule = modules.find(module => module.id === button.dataset.module);
    redraw();
    root.querySelector('[data-module="' + button.dataset.module + '"]')?.focus();
  } else if (button.dataset.menuGroup) {
    const id = button.dataset.menuGroup;
    const groups = expandedGroups();
    if (groups.has(id)) groups.delete(id);
    else groups.add(id);
    redraw();
    root.querySelector('[data-menu-group="' + id + '"]')?.focus();
  } else if (button.hasAttribute('data-slide')) {
    state.slide = Number(button.dataset.slide);
    updateCarousel(root, loadConfig(), state.slide, true);
  } else if (button.dataset.channelPreview) {
    previewChannelVideo(root, button.dataset.channelPreview);
  } else if (button.dataset.organizationTab) {
    selectOrganizationTab(root, button.dataset.organizationTab);
  } else if (button.hasAttribute('data-organization-album')) {
    selectOrganizationAlbum(root, button.dataset.organizationAlbum);
  } else if (button.hasAttribute('data-organization-album-back')) {
    selectOrganizationAlbum(root, null);
  } else if (button.dataset.action) {
    handleAction(button);
  }
});

root.addEventListener('keydown', event => {
  const tab = event.target.closest('[data-organization-tab]');
  if (!tab || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
  event.preventDefault();
  const tabs = Array.from(root.querySelectorAll('[data-organization-tab]'));
  let next = event.key === 'End' ? tabs.at(-1) : tabs[0];
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    const offset = event.key === 'ArrowLeft' ? -1 : 1;
    next = tabs[(tabs.indexOf(tab) + offset + tabs.length) % tabs.length];
  }
  selectOrganizationTab(root, next.dataset.organizationTab);
  next.focus();
});

async function uploadIcon(field) {
  const file = field.files[0];
  const page = currentPage();
  const element = field.closest('[data-row]');
  if (!file || page?.key !== 'entrances' || !element) return;
  const row = moduleRows(page.key).find(item => item.id === element.dataset.row);
  if (!row) return;
  const token = Symbol();
  iconUploads.set(row, token);
  state.feedback[page.key] = { type: '', text: '正在处理图标…' };
  updateEditor(page);
  try {
    const image = await readUploadedIcon(file);
    if (iconUploads.get(row) !== token || !state.drafts[page.key]?.includes(row)) return;
    row.iconImage = image;
    state.feedback[page.key] = { type: '', text: '图标已上传，点击「保存」后生效。' };
  } catch (error) {
    if (iconUploads.get(row) !== token || !state.drafts[page.key]?.includes(row)) return;
    state.feedback[page.key] = { type: 'error', text: error.message };
  } finally {
    if (iconUploads.get(row) === token) {
      iconUploads.delete(row);
      if (currentPage()?.key === page.key) updateEditor(page);
    }
  }
}

function editField(event) {
  const field = event.target;
  if (!field.dataset.field) return;
  const page = currentPage();
  const element = field.closest('[data-row]');
  if (!page || !element) return;
  const row = moduleRows(page.key).find(item => item.id === element.dataset.row);
  if (!row) return;
  if (field.dataset.field === 'externalUrl' && event.type === 'change') field.value = field.value.trim();
  const value = field.type === 'checkbox' ? field.checked : field.value;
  const changed = row[field.dataset.field] !== value;
  row[field.dataset.field] = value;
  if (changed) delete state.feedback[page.key];
  if (event.type === 'change' && field.tagName !== 'INPUT') {
    updateEditor(page);
    root.querySelector('[data-row="' + row.id + '"] [data-field="' + field.dataset.field + '"]')?.focus();
    return;
  }
  const feedback = root.querySelector('#feedback');
  if (feedback && changed) {
    feedback.textContent = '';
    feedback.className = 'feedback';
  }
  const editorStatus = root.querySelector('#config-editor .panel-heading p');
  const rows = state.drafts[page.key];
  const dirty = JSON.stringify(rows) !== JSON.stringify(loadConfig()[page.key]);
  const entrances = page.key === 'entrances';
  editorStatus.textContent = rows.length + ' 项配置 · ' + (dirty ? (entrances ? '有未保存的修改' : '有未应用的修改') : (entrances ? '已保存' : '与生效配置一致'));
  if (field.dataset.field === 'name' || field.dataset.field === 'title') {
    const label = element.querySelector('.editor-row-label strong');
    label.textContent = field.value;
    label.title = field.value;
  }
  if (page.key === 'entrances' && field.dataset.field === 'externalUrl' && event.type === 'change' && field.value) {
    showExternalLinkNotice(field);
  }
}

root.addEventListener('input', editField);
root.addEventListener('change', event => {
  if (event.target.hasAttribute('data-icon-upload')) void uploadIcon(event.target);
  else editField(event);
});

root.addEventListener('submit', event => {
  if (event.target.id !== 'mini-search') return;
  event.preventDefault();
  const keyword = new FormData(event.target).get('keyword').trim();
  if (keyword) location.hash = '/miniapp/search?q=' + encodeURIComponent(keyword);
});

window.addEventListener('hashchange', navigate);
window.addEventListener('storage', event => {
  if (event.key === institutionScoreStorageKey) {
    if (route().path === '/miniapp/institutions') {
      const scrollTop = root.querySelector('.mini-scroll').scrollTop;
      redraw();
      root.querySelector('.mini-scroll').scrollTop = scrollTop;
    }
    return;
  }
  if (event.key === channelVideosStorageKey || (event.key === null && route().path === channelVideosPath)) {
    if (route().path === channelVideosPath) refreshChannelVideoList(root);
    return;
  }
  if (![demoStorageKey, bannerAdsStorageKey, organizationStorageKey, newsStorageKey, null].includes(event.key)) return;
  if (isMini(route().path)) {
    state.slide = 0;
    redraw();
  } else if (route().path === bannerAdsPath) {
    refreshBannerAdList(root);
    scheduleAdRefresh();
  } else if (organizationRoute(route().path)?.mode === 'list') {
    refreshOrganizationList(root);
  } else if (organizationRoute(route().path)?.mode === 'detail' && event.key === organizationStorageKey) {
    redraw();
  } else if (newsRoute(route().path)?.mode === 'list') {
    refreshNewsList(root);
  } else if (newsRoute(route().path)?.mode === 'detail' && event.key === newsStorageKey) {
    redraw();
  }
});

root.addEventListener('banner-ads-saved', scheduleAdRefresh);
root.addEventListener('settings-tab-changed', () => businessRules.update(route().path));
initBannerAds(root);
initOrganizationAdmin(root);
initNewsAdmin(root);
initChannelVideos(root);

if (!location.hash) {
  history.replaceState(null, '', '#' + (embedded ? home : overview));
}
navigate();
