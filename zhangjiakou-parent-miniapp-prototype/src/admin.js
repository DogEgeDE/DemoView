import { modules } from './menu-data.js';
import {
  bannerImages, bannerTargets, configPages, home, iconChoices,
  listTargets, overview, tabTargets,
} from './demo-data.js';
import { entranceIcon, escapeHtml as e, icon, link, options } from './ui.js';
import { iconUploadAccept } from './icon-upload.js';
import { bannerAdsPath } from './banner-ads.js';
import { renderBannerAdManager } from './banner-ads-admin.js';
import { organizationRoute } from './organization-content.js';
import { renderOrganizationManager } from './organization-admin.js';
import { newsPath, newsRoute } from './news-content.js';
import { renderNewsManager } from './news-admin.js';
import { channelVideosPath } from './channel-videos.js';
import { renderChannelVideoManager } from './channel-videos-admin.js';

const moduleIcons = ['bar-chart', 'book', 'wallet2', 'grid', 'rocket', 'people', 'gear', 'shield-check'];

export function findMenu(path, nodes = modules, parents = []) {
  if (nodes === modules) {
    const news = newsRoute(path);
    if (news && path !== newsPath) return findMenu(newsPath);
    const route = organizationRoute(path);
    if (route && path !== route.page.path) return findMenu(route.page.path);
  }
  for (const node of nodes) {
    const lineage = [...parents, node];
    if (node.path === path) return lineage;
    if (node.children) {
      const found = findMenu(path, node.children, lineage);
      if (found) return found;
    }
  }
  return null;
}

function sideMenu(nodes, current, expanded) {
  return nodes.filter(node => !node.hiddenFromSidebar).map(node => {
    const label = e(node.name);
    if (!node.children) {
      const active = node.path === current;
      return `<a href="${link(node.path)}" class="side-item ${active ? 'current' : ''}" ${active ? 'aria-current="page"' : ''}>${label}</a>`;
    }
    const open = expanded.has(node.id);
    return `<div class="side-group">
      <button type="button" class="side-item" data-menu-group="${e(node.id)}" aria-expanded="${open}">
        ${label}${icon('chevron-down')}
      </button>
      ${open ? `<div class="side-children">${sideMenu(node.children, current, expanded)}</div>` : ''}
    </div>`;
  }).join('');
}

const previewButton = (label = '预览小程序', className = 'button outline') =>
  `<a class="${className}" href="${link(home)}">${icon('phone')}${label}${icon('arrow-up-right')}</a>`;

function header(activeModule) {
  return `<header class="admin-top">
    <a class="brand" href="${link(overview)}" aria-label="张家口研学运营后台">
      <span class="brand-mark">${icon('compass')}</span><span>研学运营<span class="brand-region">张家口</span></span>
    </a>
    <nav class="top-nav" aria-label="一级模块">
      ${modules.map((module, index) => `<button type="button" data-module="${e(module.id)}"
        class="top-item ${module.id === activeModule.id ? 'selected' : ''}" aria-pressed="${module.id === activeModule.id}">
        ${icon(moduleIcons[index])}${e(module.name)}</button>`).join('')}
    </nav>
    <span class="admin-user"><span>${icon('person')}</span>运营管理员</span>
  </header>`;
}

function sidebar(module, current, expanded) {
  return `<aside class="sidebar">
    <div class="sidebar-title">${icon(moduleIcons[modules.indexOf(module)])}<strong>${e(module.name)}</strong></div>
    <nav aria-label="${e(module.name)}菜单">${sideMenu(module.children, current, expanded)}</nav>
    <div class="sidebar-bottom"><span class="status-dot"></span>原型演示环境</div>
  </aside>`;
}

function heading(lineage, description, controls = '') {
  const current = lineage.at(-1);
  return `<div class="page-heading">
    <nav class="breadcrumb" aria-label="当前位置">${lineage.map(item => `<span>${e(item.name)}</span>`).join(icon('chevron-right'))}</nav>
    <div class="heading-row"><div><h1>${e(current.name)}</h1>${description ? `<p>${e(description)}</p>` : ''}</div>${controls}</div>
  </div>`;
}

function phonePreview() {
  return `<section class="panel live-panel" aria-labelledby="preview-heading">
    <div class="panel-heading"><div><h2 id="preview-heading">小程序预览</h2><p><span class="status-dot"></span>当前生效配置</p></div>
    <a class="icon-button" aria-label="打开完整小程序预览" href="${link(home)}">${icon('arrow-up-right')}</a></div>
    <div class="preview-stage">
      <div class="phone-frame"><iframe title="小程序实时预览" src="./?embed=1${link(home)}"></iframe></div>
    </div>
  </section>`;
}

function overviewPage() {
  return `<section class="panel admin-empty">${icon('bar-chart')}<h2>页面待设计</h2><p>数据总览内容待补充。</p></section>`;
}

function textInput(field, label, value) {
  return `<label class="field"><span>${label}</span><input data-field="${field}" value="${e(value)}" maxlength="36"></label>`;
}

function selectInput(field, label, value, items, disabled = false) {
  return `<label class="field"><span>${label}</span>
    <select data-field="${field}" ${disabled ? 'disabled' : ''}>${options(items, value)}</select></label>`;
}

function rowActions(index, length, id) {
  return `<div class="row-actions">
    <button type="button" class="icon-button" data-action="up" data-id="${e(id)}" aria-label="上移" ${index === 0 ? 'disabled' : ''}>${icon('arrow-up')}</button>
    <button type="button" class="icon-button" data-action="down" data-id="${e(id)}" aria-label="下移" ${index === length - 1 ? 'disabled' : ''}>${icon('arrow-down')}</button>
  </div>`;
}

function iconUpload(row) {
  return `<div class="field icon-upload-field"><span>入口图标</span>
    <div class="icon-upload-control">
      <span class="icon-upload-preview">${entranceIcon(row)}</span>
      <div class="icon-upload-details">
        <label class="button outline icon-upload-button">${icon('upload')}${row.iconImage ? '更换图标' : '上传图标'}
          <input type="file" data-icon-upload accept="${iconUploadAccept}" aria-label="${e(row.name)}入口图标">
        </label>
        <small>PNG、JPG、WebP，大小不超过 2MB，建议使用正方形图片。</small>
      </div>
    </div>
  </div>`;
}

function entranceTarget(row) {
  const external = row.targetType === 'external';
  return `${selectInput('targetType', '跳转类型', row.targetType ?? 'internal', [
    { value: 'internal', label: '内部页面' },
    { value: 'external', label: '外部页面' },
  ])}
  <div class="entrance-target-field">
    ${external ? `<label class="field"><span>跳转链接</span>
      <input type="url" data-field="externalUrl" value="${e(row.externalUrl)}" placeholder="https://请输入外部页面链接" maxlength="2048" autocomplete="off" spellcheck="false">
    </label>
    <div class="external-link-help"><span>请填写以 https:// 开头的完整链接。</span>
      <button type="button" class="text-button" data-external-notice>查看外部链接要求</button>
    </div>` : selectInput('target', '跳转目标', row.target, listTargets)}
  </div>`;
}

function externalLinkNotice(entrances = false) {
  return `<dialog id="external-link-notice" class="external-link-dialog${entrances ? ' entrance-link-dialog' : ''}" aria-labelledby="external-link-title" aria-describedby="external-link-description">
    <div class="external-link-dialog-header"><h2 id="external-link-title">外部链接跳转提示</h2>
      <button type="button" class="icon-button" data-close-external-notice aria-label="关闭外部链接提示">${icon('x')}</button>
    </div>
    <div class="external-link-dialog-body">
      <p id="external-link-description">外部链接必须满足如下条件，否则无法进行跳转：</p>
      <ul>
        <li><strong>域名白名单：</strong>目标域名必须提前在小程序后台的“开发管理-开发设置-业务域名”中配置并完成校验，未配置的域名无法打开。</li>
        <li><strong>协议与备案：</strong>域名必须支持 <strong>HTTPS</strong> 协议，不支持 IP 地址，且必须已完成 <strong>ICP 备案</strong>。</li>
        <li><strong>内容一致性：</strong>内嵌网页提供的服务必须与小程序本身填写的类目和标签一致，不得超范围经营。</li>
      </ul>
    </div>
    <div class="external-link-dialog-footer"><button type="button" class="button primary" data-close-external-notice autofocus>我已了解</button></div>
  </dialog>`;
}

function editorRow(page, row, index, count) {
  const isBanner = page.key === 'banners';
  const isTab = page.key === 'tabs';
  const isEntrance = page.key === 'entrances';
  const locked = isTab && row.id === 'activity';
  const targetOptions = isBanner ? bannerTargets : isTab ? tabTargets : listTargets;
  const name = isBanner ? row.title : row.name;
  const thumbnail = isBanner ? bannerImages.find(image => image.id === row.image) : null;
  return `<div class="editor-row" data-row="${e(row.id)}">
    <div class="editor-row-head">
      <span class="editor-row-label">
        ${thumbnail ? `<img class="row-thumb" src="${e(thumbnail.src)}" alt="">` : `<span class="module-icon ${page.tone} ${isEntrance && row.iconImage ? 'has-image' : ''}">${isEntrance ? entranceIcon(row) : icon(row.icon)}</span>`}
        <strong title="${e(name)}">${e(name)}</strong>
      </span>
      ${isEntrance ? '<div class="entrance-row-controls">' : ''}
      <label class="switch-label">
        <input class="switch" type="checkbox" data-field="visible" ${row.visible ? 'checked' : ''} ${locked ? 'disabled' : ''} aria-label="${e(name)}显示">
        <span>${locked ? '始终显示' : '显示'}</span>
      </label>
      ${rowActions(index, count, row.id)}
      ${isEntrance ? `<button type="button" class="icon-button" data-action="remove" data-id="${e(row.id)}" aria-label="删除${e(name)}" title="删除入口">${icon('x')}</button>` : ''}
      ${isEntrance ? '</div>' : ''}
    </div>
    <div class="editor-fields ${isEntrance ? 'entrance-fields' : ''}">
      ${textInput(isBanner ? 'title' : 'name', isBanner ? '标题' : '显示名称', name)}
      ${isBanner ? selectInput('image', '轮播图片', row.image, bannerImages.map(image => ({ value: image.id, label: image.name })))
        : isEntrance ? '' : selectInput('icon', '图标', row.icon, Object.entries(iconChoices).map(([value, label]) => ({ value, label })))}
      ${isEntrance ? entranceTarget(row) : selectInput('target', '跳转目标', row.target, targetOptions, locked)}
      ${isEntrance ? iconUpload(row) : ''}
    </div>
  </div>`;
}

function editorMarkup(page, rows, feedback, dirty, uploading) {
  const entrances = page.key === 'entrances';
  return `<div class="panel-heading">
    <div><h2>${e(page.section)}</h2><p>${rows.length} 项配置 · ${dirty ? (entrances ? '有未保存的修改' : '有未应用的修改') : (entrances ? '已保存' : '与生效配置一致')}</p></div>
    <div class="editor-heading-actions"><span class="order-hint">${icon('list')}从上到下为展示顺序</span>
      ${entrances ? `<button type="button" class="button outline" data-action="add-entrance">${icon('plus')}新增入口</button>` : ''}</div>
  </div>
  <div class="editor-body">
    ${rows.map((row, index) => editorRow(page, row, index, rows.length)).join('') || '<p class="panel-empty">暂无快捷入口，点击「新增入口」开始配置。</p>'}
  </div>
  ${entrances ? `<div id="feedback" class="feedback ${feedback?.type || ''}" role="status">${e(feedback?.text || '')}</div>` : ''}
  <div class="editor-footer">
    ${entrances ? '' : `<div id="feedback" class="feedback ${feedback?.type || ''}" role="status">${e(feedback?.text || '')}</div>`}
    <button type="button" class="button outline" data-action="reset">${icon('arrow-repeat')}载入初始配置</button>
    <button type="button" class="button primary" data-action="apply" ${uploading ? 'disabled' : ''}>${icon('check')}${uploading ? '图标处理中…' : entrances ? '保存' : '应用到演示'}</button>
  </div>`;
}

export function refreshEditor(root, page, rows, feedback, dirty, uploading = false) {
  const editor = root.querySelector('#config-editor');
  if (editor) editor.innerHTML = editorMarkup(page, rows, feedback, dirty, uploading);
}

function placeholder() {
  return `<section class="panel admin-empty">${icon('window')}<h2>页面待设计</h2><p>此入口已保留，可前往小程序管理体验本期配置。</p>
    <a class="button outline" href="${link(configPages[0].path)}">进入小程序管理${icon('arrow-right')}</a></section>`;
}

function homepageSourceInfo() {
  return `<section class="panel admin-empty">${icon('layers')}<h2>精选活动自动展示</h2>
    <p>自动读取本区域内审批通过且已上架的活动，无需单独配置。</p></section>`;
}

export function renderAdmin(root, { path, activeModule, expanded, config, drafts, feedback, uploading = false }) {
  let lineage = findMenu(path) || [activeModule, { name: '页面未找到' }];
  const page = configPages.find(item => item.path === path);
  const isBannerAds = path === bannerAdsPath;
  const isChannelVideos = path === channelVideosPath;
  const isLegacyPlaceholder = ['/content-ops/miniapp/banner', '/content-ops/miniapp/menu'].includes(path);
  const isHomepage = path === '/content-ops/miniapp/homepage-config';
  const organizationView = organizationRoute(path);
  const organizationPage = organizationView?.page;
  const newsView = newsRoute(path);
  if (newsView && newsView.mode !== 'list') lineage = [...lineage, { name: ({new:'新增资讯',edit:'编辑资讯',detail:'资讯详情',missing:'资讯不可用'})[newsView.mode] }];
  if (organizationView && organizationView.mode !== 'list') {
    lineage = [...lineage, { name: organizationPage.noun + (organizationView.mode === 'edit' ? '编辑' : '详情') }];
    if (organizationView.albumId) lineage.push({ name: organizationView.mode === 'edit' ? '管理相册照片' : '相册照片' });
  }
  const showPreview = page && page.key !== 'entrances';
  const rows = page && (drafts[page.key] || config[page.key]);
  const dirty = page && JSON.stringify(rows) !== JSON.stringify(config[page.key]);
  const description = newsView ? '管理资讯、通知与政策文件，发布后同步小程序研学之声。' : organizationPage ? `按归属教育局查看${organizationPage.noun}，维护封面、简介和相册。`
    : isBannerAds ? '按广告位和展示周期安排投放，统一管理广告图片、跳转与开关。' : isChannelVideos ? '选择视频号，管理视频名称、简介与视频唯一标识 feedId。' : page?.caption || '';
  root.innerHTML = `<div class="admin-shell">
    ${header(activeModule)}
    <div class="admin-body">
      ${sidebar(activeModule, newsView ? newsPath : organizationPage?.path || path, expanded)}
      <main class="admin-content">
        ${heading(lineage, description, newsView ? (newsView.mode === 'list' ? '' : `<a class="button outline org-return-button" href="${link(newsPath)}">${icon('arrow-left')}返回列表</a>`) : organizationView && organizationView.mode !== 'list' ? `<a class="button outline org-return-button" href="${link(organizationPage.path)}">${icon('arrow-left')}返回列表</a>` : path === overview || page?.key === 'entrances' || isBannerAds || isChannelVideos || isLegacyPlaceholder || organizationPage ? '' : previewButton())}
        ${isChannelVideos ? renderChannelVideoManager() : newsView ? renderNewsManager(newsView) : organizationPage ? renderOrganizationManager(organizationView) : isBannerAds ? renderBannerAdManager() : path === overview ? overviewPage() : page ? `<div class="editor-grid${showPreview ? ' workspace-grid' : ''}">
          <section id="config-editor" class="panel editor-panel${page.key === 'entrances' ? ' entrance-editor' : ''}">${editorMarkup(page, rows, feedback, dirty, uploading)}</section>
          ${showPreview ? phonePreview() : ''}
        </div>` : isHomepage ? homepageSourceInfo() : placeholder()}
      </main>
    </div>
    ${page?.key === 'entrances' || isBannerAds ? externalLinkNotice(page?.key === 'entrances') : ''}
  </div>`;
}
