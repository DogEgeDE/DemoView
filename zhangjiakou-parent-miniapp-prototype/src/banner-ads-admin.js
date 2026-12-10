import { bannerTargets, home } from './demo-data.js';
import {
  adStatuses, adStatus, bannerImageAccept, deleteBannerAd, loadBannerAds,
  localSchedule, readBannerImage, saveBannerAd,
} from './banner-ads.js';
import { escapeHtml as e, icon, options } from './ui.js';

const filters = { keyword: '', status: '' };
const initializedRoots = new WeakSet();
let draft = null;
let editingExisting = false;
let pendingDeleteId = null;
let uploadToken = null;
let listFeedback = '';
let listFeedbackError = false;
const statusName = value => adStatuses.find(item => item.value === value)?.label || '';
const targetName = ad => ad.targetType === 'external' ? ad.externalUrl : bannerTargets.find(item => item.value === ad.target)?.label || '';
const displayTime = value => value.replace('T', ' ');

function listMarkup(records) {
  const matches = records.filter(ad => (!filters.status || adStatus(ad) === filters.status)
    && ad.name.toLowerCase().includes(filters.keyword.toLowerCase().trim()))
    .sort((a, b) => a.sort - b.sort || a.startsAt.localeCompare(b.startsAt));
  return `<div class="ad-table-scroll" tabindex="0" role="region" aria-label="广告排期列表">
    <table class="ad-table"><colgroup><col class="ad-column-title"><col class="ad-column-position"><col class="ad-column-target"><col class="ad-column-sort"><col class="ad-column-period"><col class="ad-column-status"><col class="ad-column-toggle"><col class="ad-column-actions"></colgroup><thead><tr>
      <th scope="col">广告</th><th scope="col">广告位</th><th scope="col">跳转页面</th><th scope="col">排序</th>
      <th scope="col">展示周期（北京时间）</th><th scope="col">投放状态</th><th scope="col">开关</th><th scope="col">操作</th>
    </tr></thead><tbody>${matches.map(ad => {
      const status = adStatus(ad);
      return `<tr data-ad-id="${e(ad.id)}">
        <td><div class="ad-title-cell"><img src="${e(ad.imageUrl)}" alt="${e(ad.name)}广告图"><strong title="${e(ad.name)}">${e(ad.name)}</strong></div></td>
        <td>头部Banner</td>
        <td><span class="ad-target-type">${ad.targetType === 'external' ? '外部页面' : '内部页面'}</span><span class="ad-target-text" title="${e(targetName(ad))}">${e(targetName(ad))}</span></td>
        <td>${ad.sort}</td>
        <td class="ad-period"><span>${displayTime(ad.startsAt)}</span><small>至 ${displayTime(ad.endsAt)}</small></td>
        <td><span class="ad-status ${status}">${statusName(status)}</span></td>
        <td><label class="switch-label"><input class="switch" type="checkbox" data-ad-toggle="${e(ad.id)}" ${ad.enabled ? 'checked' : ''} aria-label="${e(ad.name)}开启"><span>${ad.enabled ? '开启' : '关闭'}</span></label></td>
        <td><div class="ad-row-actions"><button type="button" class="text-button" data-ad-action="edit" data-ad-id="${e(ad.id)}">编辑</button><button type="button" class="text-button danger" data-ad-action="delete" data-ad-id="${e(ad.id)}">删除</button></div></td>
      </tr>`;
    }).join('') || `<tr><td colspan="8"><div class="ad-empty">${icon('image')}<strong>${records.length ? '没有符合条件的广告' : '暂无广告排期'}</strong><p>${records.length ? '请调整名称或投放状态筛选。' : '点击「新增广告」，上传图片并设置展示周期。'}</p></div></td></tr>`}</tbody></table>
  </div><div class="ad-list-footer">共 ${matches.length} 条广告<span>头部Banner按排序轮播。仅开启且处于展示周期内的广告会展示。</span></div>`;
}

export function renderBannerAdManager() {
  const { records } = loadBannerAds();
  return `<div id="banner-ad-manager">
    <section class="panel ad-list-panel" aria-label="Banner广告排期管理">
      <div class="ad-toolbar">
        <label class="field ad-search"><span class="sr-only">广告名称</span><input type="search" data-ad-filter="keyword" value="${e(filters.keyword)}" placeholder="搜索广告名称" aria-label="广告名称"></label>
        <label class="field"><span class="sr-only">投放状态</span><select data-ad-filter="status" aria-label="筛选投放状态">${options([{value:'',label:'全部投放状态'}, ...adStatuses], filters.status)}</select></label>
        <button type="button" class="button primary" data-ad-action="new">${icon('plus')}新增广告</button>
      </div>
      <div id="ad-list-feedback" class="feedback ad-list-feedback${listFeedbackError ? ' error' : ''}" role="status">${e(listFeedback)}</div>
      <div id="ad-list">${listMarkup(records)}</div>
    </section>
    <dialog id="banner-ad-dialog" class="ad-dialog" aria-labelledby="ad-dialog-title"></dialog>
    <dialog id="banner-ad-delete-dialog" class="ad-dialog ad-delete-dialog" aria-labelledby="ad-delete-title" aria-describedby="ad-delete-description">
      <form id="banner-ad-delete-form">
        <div class="external-link-dialog-header"><h2 id="ad-delete-title">删除广告排期</h2><button type="button" class="icon-button" data-ad-action="cancel-delete" aria-label="关闭删除确认">${icon('x')}</button></div>
        <div class="ad-form-body"><p class="ad-delete-name">确定删除“<strong id="ad-delete-name"></strong>”的广告排期？</p><p id="ad-delete-description">删除后立即移除该排期，正在投放的广告将停止展示。此操作无法撤销。</p></div>
        <div id="ad-delete-feedback" class="feedback ad-form-feedback error" role="status"></div>
        <div class="ad-form-footer"><button type="button" class="button outline" data-ad-action="cancel-delete" autofocus>取消</button><button type="submit" class="button danger">确认删除</button></div>
      </form>
    </dialog>
  </div>`;
}

function targetMarkup(ad) {
  return ad.targetType === 'external'
    ? `<label class="field"><span>跳转链接 <em>*</em></span><input type="url" data-ad-field="externalUrl" value="${e(ad.externalUrl)}" placeholder="https://请输入外部页面链接" maxlength="2048" spellcheck="false"></label>
      <div class="external-link-help"><span>仅支持 HTTPS 域名链接。</span><button type="button" class="text-button" data-external-notice>查看外部链接要求</button></div>`
    : `<label class="field"><span>内部页面 <em>*</em></span><select data-ad-field="target">${options(bannerTargets, ad.target)}</select></label>`;
}

function imageMarkup(ad) {
  return `${ad.imageUrl ? `<img src="${e(ad.imageUrl)}" alt="广告图片预览">` : `<span>${icon('image')}<strong>上传广告图片</strong></span>`}
    <label class="button outline ad-image-button">${icon('upload')}${ad.imageUrl ? '更换图片' : '选择图片'}<input type="file" data-ad-image accept="${bannerImageAccept}" aria-label="广告图片"></label>`;
}

function dialogMarkup(ad, editing) {
  return `<form id="banner-ad-form" novalidate>
    <div class="external-link-dialog-header"><h2 id="ad-dialog-title">${editing ? '编辑广告' : '新增广告'}</h2><button type="button" class="icon-button" data-ad-action="cancel" aria-label="关闭广告编辑">${icon('x')}</button></div>
    <div class="ad-form-body">
      <div class="ad-form-grid">
        <label class="field"><span>广告名称 <em>*</em></span><input data-ad-field="name" value="${e(ad.name)}" placeholder="请输入广告名称" maxlength="60" autofocus></label>
        <div class="field ad-form-full"><span>广告图片 <em>*</em></span><div class="ad-image-upload" id="ad-image-preview">${imageMarkup(ad)}</div><small>支持 PNG、JPG、WebP，不超过 5MB。建议尺寸为 750 × 270。</small></div>
        <label class="field"><span>跳转类型 <em>*</em></span><select data-ad-field="targetType">${options([{value:'internal',label:'内部页面'},{value:'external',label:'外部页面'}], ad.targetType)}</select></label>
        <label class="field"><span>排序 <em>*</em></span><input type="number" data-ad-field="sort" value="${ad.sort}" min="0" max="9999" step="1"><small>0 至 9999，值越小越靠前。</small></label>
        <div class="ad-form-full" id="ad-target-fields">${targetMarkup(ad)}</div>
        <label class="field"><span>展示开始时间 <em>*</em></span><input type="datetime-local" data-ad-field="startsAt" value="${ad.startsAt}"></label>
        <label class="field"><span>展示结束时间 <em>*</em></span><input type="datetime-local" data-ad-field="endsAt" value="${ad.endsAt}"></label>
        <p class="ad-form-hint ad-form-full">时间均为北京时间，到达开始时间后展示，到达结束时间后自动停止。</p>
        <div class="ad-form-full ad-enable-field"><span class="ad-setting-label">广告开关</span><div class="ad-enable-control"><label class="switch-label"><input class="switch" type="checkbox" data-ad-field="enabled" ${ad.enabled ? 'checked' : ''}><span>启用广告</span></label><span class="ad-form-hint">开启后按展示周期投放，关闭后立即停止展示。</span></div></div>
      </div>
    </div>
    <div id="ad-form-feedback" class="feedback ad-form-feedback" role="status"></div>
    <div class="ad-form-footer"><button type="button" class="button outline" data-ad-action="cancel">取消</button><button type="submit" class="button primary" id="ad-save">保存</button></div>
  </form>`;
}

export function refreshBannerAdList(root) {
  const container = root.querySelector('#ad-list');
  if (!container) return;
  const { records } = loadBannerAds();
  container.innerHTML = listMarkup(records);
  root.querySelector('#ad-list-feedback').textContent = listFeedback;
  root.querySelector('#ad-list-feedback').classList.toggle('error', listFeedbackError);
}

function formFeedback(root, message, error = false) {
  const element = root.querySelector('#ad-form-feedback');
  if (element) {
    element.textContent = message;
    element.className = 'feedback ad-form-feedback' + (error ? ' error' : '');
  }
}

function openEditor(root, id) {
  const { records } = loadBannerAds();
  const saved = records.find(ad => ad.id === id);
  if (id && !saved) {
    listFeedback = '该广告排期已不存在，请刷新列表。';
    listFeedbackError = true;
    refreshBannerAdList(root);
    return;
  }
  editingExisting = !!saved;
  draft = saved ? structuredClone(saved) : {
    id: 'ad-' + crypto.randomUUID(), name: '', position: 'header', imageUrl: '',
    targetType: 'internal', target: home, externalUrl: '', sort: Math.min(9999, records.length * 10 + 10),
    startsAt: localSchedule(), endsAt: localSchedule(Date.now() + 7 * 86400000), enabled: true,
  };
  uploadToken = null;
  const dialog = root.querySelector('#banner-ad-dialog');
  dialog.innerHTML = dialogMarkup(draft, !!saved);
  dialog.showModal();
}

function openDeleteConfirm(root, id) {
  const ad = loadBannerAds().records.find(record => record.id === id);
  if (!ad) {
    listFeedback = '该广告排期已不存在，请刷新列表。';
    listFeedbackError = true;
    refreshBannerAdList(root);
    return;
  }
  pendingDeleteId = id;
  root.querySelector('#ad-delete-name').textContent = ad.name;
  root.querySelector('#ad-delete-feedback').textContent = '';
  root.querySelector('#banner-ad-delete-dialog').showModal();
}

async function uploadImage(root, input) {
  const file = input.files?.[0];
  if (!file || !draft) return;
  const editing = draft;
  const token = Symbol();
  uploadToken = token;
  const button = root.querySelector('#ad-save');
  button.disabled = true;
  button.textContent = '图片处理中…';
  formFeedback(root, '正在处理广告图片…');
  try {
    const image = await readBannerImage(file);
    if (draft !== editing || uploadToken !== token || !root.querySelector('#banner-ad-dialog')?.open) return;
    draft.imageUrl = image;
    root.querySelector('#ad-image-preview').innerHTML = imageMarkup(draft);
    formFeedback(root, '图片已上传，保存后生效。');
  } catch (error) {
    if (draft === editing && uploadToken === token) formFeedback(root, error.message, true);
  } finally {
    if (draft === editing && uploadToken === token) {
      uploadToken = null;
      button.disabled = false;
      button.textContent = '保存';
      input.value = '';
    }
  }
}

export function initBannerAds(root) {
  if (initializedRoots.has(root)) return;
  initializedRoots.add(root);
  root.addEventListener('click', event => {
    const button = event.target.closest('[data-ad-action]');
    if (!button) return;
    const action = button.dataset.adAction;
    if (action === 'new' || action === 'edit') openEditor(root, button.dataset.adId);
    else if (action === 'delete') openDeleteConfirm(root, button.dataset.adId);
    else if (action === 'cancel-delete') root.querySelector('#banner-ad-delete-dialog').close();
    else if (action === 'cancel') root.querySelector('#banner-ad-dialog').close();
  });
  root.addEventListener('close', event => {
    if (event.target.id === 'banner-ad-dialog' && !event.target.open) {
      draft = null;
      editingExisting = false;
      uploadToken = null;
    } else if (event.target.id === 'banner-ad-delete-dialog') {
      pendingDeleteId = null;
    } else if (event.target.id === 'external-link-notice' && draft) {
      root.querySelector('[data-ad-field="externalUrl"]')?.focus();
    }
  }, true);
  const edit = event => {
    const field = event.target;
    if (field.dataset.adFilter !== undefined) {
      filters[field.dataset.adFilter] = field.value;
      refreshBannerAdList(root);
      return;
    }
    if (!draft || !field.dataset.adField) return;
    const key = field.dataset.adField;
    const value = field.type === 'checkbox' ? field.checked : field.type === 'number' ? (field.value === '' ? '' : Number(field.value)) : field.value;
    if (draft[key] !== value) formFeedback(root, '');
    draft[key] = value;
    if (event.type === 'change' && key === 'targetType') root.querySelector('#ad-target-fields').innerHTML = targetMarkup(draft);
    if (event.type === 'change' && key === 'externalUrl') {
      draft.externalUrl = field.value = field.value.trim();
      if (field.value) root.querySelector('#external-link-notice').showModal();
    }
  };
  root.addEventListener('input', edit);
  root.addEventListener('change', event => {
    const field = event.target;
    if (field.hasAttribute('data-ad-image')) {
      void uploadImage(root, field);
    } else if (field.dataset.adToggle) {
      const ad = loadBannerAds().records.find(record => record.id === field.dataset.adToggle);
      if (!ad) return;
      const error = saveBannerAd({ ...ad, enabled: field.checked }, { requireExisting: true });
      listFeedback = error?.message || (field.checked ? '广告已开启，将按展示周期投放。' : '广告已关闭。');
      listFeedbackError = !!error;
      refreshBannerAdList(root);
      root.dispatchEvent(new Event('banner-ads-saved'));
      root.querySelector('[data-ad-toggle="' + ad.id + '"]')?.focus();
    } else edit(event);
  });
  root.addEventListener('submit', event => {
    if (event.target.id === 'banner-ad-delete-form') {
      event.preventDefault();
      if (!pendingDeleteId) return;
      const error = deleteBannerAd(pendingDeleteId);
      if (error) { root.querySelector('#ad-delete-feedback').textContent = error.message; return; }
      root.querySelector('#banner-ad-delete-dialog').close();
      listFeedback = '广告排期已删除。';
      listFeedbackError = false;
      refreshBannerAdList(root);
      root.dispatchEvent(new Event('banner-ads-saved'));
      root.querySelector('[data-ad-action="new"]')?.focus();
      return;
    }
    if (event.target.id !== 'banner-ad-form') return;
    event.preventDefault();
    if (!draft || uploadToken) return;
    const error = saveBannerAd(draft, { requireExisting: editingExisting });
    if (error) {
      formFeedback(root, error.message, true);
      root.querySelector(error.field === 'image' ? '[data-ad-image]' : '[data-ad-field="' + error.field + '"]')?.focus();
      return;
    }
    listFeedback = '广告保存成功。';
    listFeedbackError = false;
    root.querySelector('#banner-ad-dialog').close();
    refreshBannerAdList(root);
    root.dispatchEvent(new Event('banner-ads-saved'));
  });
}
