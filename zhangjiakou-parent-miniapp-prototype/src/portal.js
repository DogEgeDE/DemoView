import { portalRoute, portals } from './portal-menus.js';
import { escapeHtml as e, icon, link } from './ui.js';
import { educationNewsPath, newsRoute } from './news-content.js';
import { renderNewsManager } from './news-admin.js';

const expanded = new Map();
const collapsed = new Set();
const menuIcons = {
  screen: 'window', dashboard: 'bar-chart', courses: 'book', 'group-study': 'people', activities: 'signpost-split',
  schools: 'building', bases: 'compass', institutions: 'building', works: 'image', reports: 'file-earmark-text',
  students: 'person', settings: 'gear', website: 'layout', teachers: 'person', membership: 'wallet2',
  orders: 'file-earmark-text', finance: 'wallet2', travel: 'compass', venues: 'geo-alt', tasks: 'grid', 'study-news': 'megaphone',
};

function menuItems(nodes, path, groups) {
  return nodes.map(node => {
    const glyph = menuIcons[node.id.split('/').at(-1)] || 'layers';
    if (node.children) {
      const open = groups.has(node.id);
      const selected = node.children.some(item => item.path === path);
      return `<div class="portal-menu-group ${selected ? 'has-current' : ''}">
        <button type="button" class="portal-menu-item" data-portal-group="${e(node.id)}" aria-expanded="${open}" aria-controls="${e(node.id)}-children"><span>${icon(glyph)}${e(node.name)}</span>${icon('chevron-down')}</button>
        <div id="${e(node.id)}-children" class="portal-submenu" ${open ? '' : 'hidden'}>${menuItems(node.children, path, groups)}</div>
      </div>`;
    }
    return `<a class="portal-menu-item ${node.path === path ? 'current' : ''}" href="${link(node.path)}" ${node.path === path ? 'aria-current="page"' : ''}><span>${icon(glyph)}${e(node.name)}</span></a>`;
  }).join('');
}

function roleDialog(current) {
  return `<dialog class="portal-role-dialog" id="portal-role-dialog" aria-labelledby="portal-role-title">
    <header><div><h2 id="portal-role-title">切换组织角色</h2><p>选择要进入的用户端</p></div><button class="icon-button" type="button" data-close-role aria-label="关闭角色切换">${icon('x')}</button></header>
    <div class="portal-role-options">${Object.values(portals).map(portal => `<button type="button" data-client-switch="${portal.id}" class="portal-role-option ${portal.id === current ? 'is-current' : ''}"><span class="portal-role-icon">${icon(portal.icon)}</span><span><strong>${e(portal.organization)}</strong><small>${e(portal.role)} · ${portal.name}</small></span>${icon(portal.id === current ? 'check-circle' : 'arrow-right')}</button>`).join('')}</div>
  </dialog>`;
}

export function syncPortalRoute(path) {
  const context = portalRoute(path);
  if (!context?.page) return;
  const key = `${context.portal.id}:${context.business.id}`;
  if (!expanded.has(key)) expanded.set(key, new Set());
  context.lineage.slice(0, -1).forEach(node => expanded.get(key).add(node.id));
}

export function togglePortalGroup(path, id) {
  const context = portalRoute(path);
  if (!context?.business) return;
  const key = `${context.portal.id}:${context.business.id}`;
  if (!expanded.has(key)) expanded.set(key, new Set());
  const groups = expanded.get(key);
  if (groups.has(id)) groups.delete(id);
  else groups.add(id);
}

export function togglePortalSidebar(path) {
  const id = portalRoute(path)?.portal.id;
  if (collapsed.has(id)) collapsed.delete(id);
  else collapsed.add(id);
}

export function portalSidebarCollapsed(path) {
  const id = portalRoute(path)?.portal.id;
  return id ? collapsed.has(id) : false;
}

export function renderPortalSidebar(path) {
  const { portal, business } = portalRoute(path) || {};
  if (!portal) return '';
  const groups = expanded.get(`${portal.id}:${business?.id}`) || new Set();
  const isCollapsed = collapsed.has(portal.id);
  const isNews = newsRoute(path)?.basePath === educationNewsPath;
  const businessLabel = portal.showBusinessTabs === false ? '' : business?.name || '';
  return `<aside class="portal-sidebar" aria-label="${e(portal.name)}侧栏">
    <div class="portal-sidebar-caption"><span>${e(businessLabel || '业务导航')}</span><small>${e(portal.name)}</small></div>
    ${isCollapsed ? '' : `<nav aria-label="${e(portal.name)}${e(businessLabel)}菜单">${business ? menuItems(business.menus, isNews ? educationNewsPath : path, groups) : ''}</nav>`}
    <button class="portal-sidebar-toggle" type="button" data-toggle-portal-sidebar aria-label="${isCollapsed ? '展开' : '收起'}侧栏" aria-expanded="${!isCollapsed}">${icon(isCollapsed ? 'chevron-right' : 'chevron-left')}${isCollapsed ? '' : '<span>收起菜单</span>'}</button>
  </aside>`;
}

export function renderPortalRoleDialog(path) {
  const portal = portalRoute(path)?.portal;
  return portal ? roleDialog(portal.id) : '';
}

export function renderPortal(root, path) {
  const { portal, business, lineage, page } = portalRoute(path);
  const newsView = newsRoute(path);
  const isNews = newsView?.basePath === educationNewsPath;
  const newsTitle = isNews && ({ new: '新增资讯', edit: '编辑资讯', detail: '资讯详情', missing: '资讯不可用' })[newsView.mode];
  const breadcrumbs = [...(lineage || [{ name: '页面未找到' }]), ...(newsTitle ? [{ name: newsTitle }] : [])];
  const businessLabel = portal.showBusinessTabs === false ? '' : business?.name || '';
  const isCollapsed = collapsed.has(portal.id);
  const title = newsTitle || page?.name || '页面未找到';
  document.title = `${title} · ${portal.name} · 张家口研学`;
  root.innerHTML = `<div class="portal-shell ${isCollapsed ? 'sidebar-collapsed' : ''} ${portal.showBusinessTabs === false ? 'no-business-tabs' : ''}">
    <header class="portal-top">
      <button type="button" class="portal-organization" data-open-role aria-haspopup="dialog" aria-label="切换组织角色，当前${e(portal.organization)}">
        <span class="portal-brand-mark">${icon('compass')}</span><span class="portal-organization-name">${e(portal.organization)}</span><span class="portal-organization-role">${e(portal.role)}${icon('chevron-down')}</span>
      </button>
      ${portal.showBusinessTabs === false ? '' : `<nav class="portal-business-tabs" aria-label="业务切换">${portal.businesses.map(item => `<button type="button" data-portal-business="${item.id}" data-portal="${portal.id}" class="${business?.id === item.id ? 'is-active' : ''}" aria-pressed="${business?.id === item.id}">${item.name}</button>`).join('')}</nav>`}
      <span class="portal-account">${icon('person')}组织管理员</span>
    </header>
    <div class="portal-body">
      ${renderPortalSidebar(path)}
      <main class="portal-content">
        <nav class="portal-breadcrumb" aria-label="当前位置"><a href="${link(business?.home || portal.businesses[0].home)}" aria-label="${portal.name}首页">${icon('grid')}</a>${[portal.name, businessLabel, ...breadcrumbs.map(node => node.name)].filter(Boolean).map(name => `<span>${icon('chevron-right')}${e(name)}</span>`).join('')}</nav>
        <div class="portal-page-heading"><div><h1>${e(title)}</h1><p>${isNews ? '管理资讯、通知与政策文件，发布后同步小程序研学之声。' : `${e(portal.organization)}${businessLabel ? `<span>·</span>${e(businessLabel)}` : ''}`}</p></div>${isNews ? (newsView.mode === 'list' ? '' : `<a class="button outline org-return-button" href="${link(educationNewsPath)}">${icon('arrow-left')}返回列表</a>`) : '<span class="portal-framework-tag">原型框架</span>'}</div>
        ${isNews ? renderNewsManager(newsView) : `<section class="portal-page-frame" aria-labelledby="portal-frame-title">
          <div class="portal-frame-header"><span>${icon('window')}${e(title)}</span><span class="portal-frame-status"><i></i>框架已就绪</span></div>
          <div class="portal-empty"><span class="portal-empty-icon">${icon(page ? 'window' : 'exclamation-circle')}</span><h2 id="portal-frame-title">${page ? '页面待设计' : '页面未找到'}</h2><p>${page ? '当前菜单已就绪，页面内容将在后续设计中补充。' : '该地址没有对应菜单，请返回当前用户端首页。'}</p>${page ? `<div class="portal-context"><span>${e(portal.name)}</span><b>/</b>${businessLabel ? `<span>${e(businessLabel)}</span><b>/</b>` : ''}<span>${e(title)}</span></div>` : `<a class="button outline" href="${link(portal.businesses[0].home)}">返回首页${icon('arrow-right')}</a>`}</div>
        </section>`}
        <footer class="portal-footer">中小学素质教育综合管理平台<span>张家口研学 · ${portal.name}</span></footer>
      </main>
    </div>${renderPortalRoleDialog(path)}
  </div>`;
}
