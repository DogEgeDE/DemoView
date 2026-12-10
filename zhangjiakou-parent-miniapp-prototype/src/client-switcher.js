import { home, overview } from './demo-data.js';
import { portalRoute, portals } from './portal-menus.js';
import { escapeHtml as e, icon } from './ui.js';

const storageKey = 'zhangjiakou-prototype-client-navigation-v1';
export const clients = [
  { id: 'operation', name: '运营管理端', device: 'PC', icon: 'grid', home: overview },
  { id: 'miniapp', name: '小程序端', device: '移动端', icon: 'phone', home },
  ...Object.values(portals).map(portal => ({ id: portal.id, name: portal.name, device: 'PC', icon: portal.icon, home: portal.businesses[0].home })),
];
let visits = {};
try { visits = JSON.parse(localStorage.getItem(storageKey)) || {}; } catch { /* 使用默认入口。 */ }
if (typeof visits !== 'object' || Array.isArray(visits)) visits = {};

export function clientForPath(path) {
  return portalRoute(path)?.portal.id || (path.startsWith('/miniapp/') ? 'miniapp' : 'operation');
}

function validVisit(clientId, path) {
  if (typeof path !== 'string' || !path.startsWith('/') || clientForPath(path) !== clientId) return false;
  return !portals[clientId] || Boolean(portalRoute(path)?.page);
}

export function rememberClient(path) {
  const client = clientForPath(path.split('?')[0]);
  if (!validVisit(client, path.split('?')[0])) return;
  visits[client] = path;
  const context = portalRoute(path.split('?')[0]);
  if (context?.page) visits[`${client}:${context.business.id}`] = path;
  try { localStorage.setItem(storageKey, JSON.stringify(visits)); } catch { /* 当前会话仍可切换。 */ }
}

export function clientDestination(clientId, businessId) {
  const client = clients.find(item => item.id === clientId);
  if (!client) return null;
  const business = portals[clientId]?.businesses.find(item => item.id === businessId);
  const saved = visits[business ? `${clientId}:${business.id}` : clientId];
  const savedPath = typeof saved === 'string' ? saved.split('?')[0] : '';
  if (validVisit(clientId, savedPath) && (!business || portalRoute(savedPath)?.business.id === business.id)) return saved;
  return business?.home || client.home;
}

export function mountClientSwitcher(root, path, embedded) {
  root.classList.toggle('has-client-switcher', !embedded);
  if (embedded) return;
  const current = clientForPath(path);
  root.insertAdjacentHTML('afterbegin', `<div class="client-workspace-bar">
    <a class="client-workspace-brand" href="#${overview}">${icon('compass')}<strong>张家口研学</strong><span>多端原型</span></a>
    <nav class="client-switcher" aria-label="多端切换">
      ${clients.map(client => `<button type="button" data-client-switch="${client.id}" class="client-option ${client.id === current ? 'is-active' : ''}" aria-pressed="${client.id === current}">${icon(client.icon)}<span>${e(client.name)}</span><small>${client.device}</small></button>`).join('')}
    </nav>
    <span class="client-prototype-label"><span></span>原型演示</span>
  </div>`);
}
