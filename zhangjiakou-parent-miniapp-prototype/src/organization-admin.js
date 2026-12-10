import {
  loadOrganizationRecords, maxAlbumPhotos, maxOrganizationAlbums, organizationImageAccept, organizationPages,
  organizationPath, organizationRoute, readOrganizationImage, saveOrganizationContent, setOrganizationPush, validateOrganizationImage,
} from './organization-content.js';
import { escapeHtml as e, icon, link, options } from './ui.js';

const filters = new Map();
const initializedRoots = new WeakSet();
const listMessages = new Map();
const listErrors = new Set();
let session = null;

function pageInfo(root) {
  const key = root.querySelector('#organization-manager')?.dataset.kind;
  return organizationPages.find(page => page.key === key);
}

function currentFilters(key) {
  if (!filters.has(key)) filters.set(key, { keyword: '', bureau: '' });
  return filters.get(key);
}

export function syncOrganizationRoute(path) {
  const route = organizationRoute(path);
  if (!route || route.mode !== 'edit') { session = null; return; }
  if (session?.page.key === route.page.key && session.record.id === route.id) return;
  const record = loadOrganizationRecords(route.page.key).find(item => item.id === route.id);
  session = record ? { record, page: route.page, pending: new Set(), feedback: '', error: false } : null;
}

function tableMarkup(page) {
  const filter = currentFilters(page.key);
  const matches = loadOrganizationRecords(page.key).filter(record => (!filter.bureau || record.educationBureau === filter.bureau)
    && record.title.toLowerCase().includes(filter.keyword.trim().toLowerCase()));
  const groups = new Map();
  for (const record of matches) {
    if (!groups.has(record.educationBureau)) groups.set(record.educationBureau, []);
    groups.get(record.educationBureau).push(record);
  }
  const body = [...groups.entries()].sort(([a], [b]) => a.localeCompare(b, 'zh-CN')).map(([bureau, records]) =>
    `<tbody data-org-bureau="${e(bureau)}">${records.map((record, index) => `<tr data-org-id="${e(record.id)}">
      ${index ? '' : `<th scope="rowgroup" rowspan="${records.length}" class="org-bureau-cell"><span>${icon('building')}${e(bureau)}</span></th>`}
      <td><div class="org-name-cell"><span class="organization-logo ${e(record.logoTone)}">${icon(record.logoIcon)}<span>${e(record.logoText)}</span></span><strong title="${e(record.title)}">${e(record.title)}</strong></div></td>
      <td>${e(record.region)}</td>
      <td><span class="org-photo-count">${record.albums.length} 个相册<small>${record.albums.reduce((count, album) => count + album.photos.length, 0)} 张照片</small></span></td>
      <td><label class="switch-label org-push-control"><input type="checkbox" role="switch" class="switch" data-org-push="${e(record.id)}" ${record.pushedToMiniapp ? 'checked' : ''} aria-checked="${record.pushedToMiniapp}" aria-label="${e(record.title)}推送到小程序"><span>${record.pushedToMiniapp ? '开启' : '关闭'}</span></label></td>
      <td><div class="org-row-actions"><a class="text-button" href="${link(organizationPath(page, record.id, 'edit'))}">编辑</a><a class="text-button" href="${link(organizationPath(page, record.id, 'detail'))}">详情</a></div></td>
    </tr>`).join('')}</tbody>`).join('');
  return `<div class="org-table-scroll" role="region" aria-label="${page.noun}列表" tabindex="0">
    <table class="org-table"><colgroup><col class="org-col-bureau"><col class="org-col-name"><col class="org-col-region"><col class="org-col-album"><col class="org-col-push"><col class="org-col-actions"></colgroup>
      <thead><tr><th scope="col">归属教育局</th><th scope="col">${page.noun}名称</th><th scope="col">所在地区</th><th scope="col">相册</th><th scope="col">推送到小程序</th><th scope="col">操作</th></tr></thead>
      ${body || `<tbody><tr><td colspan="6"><div class="org-empty">${icon('building')}<strong>暂无匹配的${page.noun}</strong><p>请调整名称或归属教育局筛选条件。</p></div></td></tr></tbody>`}
    </table></div><div class="org-list-footer">共 ${matches.length} 家${page.noun}<span>按归属教育局分组展示</span></div>`;
}

function listMarkup(page) {
  const filter = currentFilters(page.key);
  const bureaus = [...new Set(loadOrganizationRecords(page.key).map(record => record.educationBureau))].sort((a, b) => a.localeCompare(b, 'zh-CN'));
  return `<section class="panel org-list-panel">
    <div class="org-toolbar"><label class="field"><span class="sr-only">${page.noun}名称</span><input type="search" data-org-filter="keyword" aria-label="${page.noun}名称" value="${e(filter.keyword)}" placeholder="搜索${page.noun}名称"></label>
      <label class="field"><span class="sr-only">归属教育局</span><select data-org-filter="bureau" aria-label="归属教育局">${options([{value:'',label:'全部教育局'}, ...bureaus.map(value => ({value,label:value}))], filter.bureau)}</select></label>
      <button type="button" class="button outline" data-org-action="clear">重置筛选</button></div>
    <div id="org-list-feedback" class="feedback${listErrors.has(page.key) ? ' error' : ''}" role="status">${e(listMessages.get(page.key) || '')}</div><div id="org-list">${tableMarkup(page)}</div></section>`;
}

export function refreshOrganizationList(root) {
  const page = pageInfo(root), container = root.querySelector('#org-list');
  if (page && container) {
    container.innerHTML = tableMarkup(page);
    const feedback = root.querySelector('#org-list-feedback');
    feedback.textContent = listMessages.get(page.key) || '';
    feedback.classList.toggle('error', listErrors.has(page.key));
  }
}

function recordIdentity(record) {
  return `<div class="org-record-identity"><span class="organization-logo ${e(record.logoTone)}">${icon(record.logoIcon)}<span>${e(record.logoText)}</span></span><div><strong>${e(record.title)}</strong><p>${e(record.educationBureau)}<span>·</span>${e(record.region)}</p></div></div>`;
}

function coverMarkup(record, edit) {
  return `<img src="${e(record.cover)}" alt="${e(record.title)}封面">${edit ? `<label class="button outline org-upload-button">${icon('upload')}更换封面<input type="file" data-org-upload="cover" accept="${organizationImageAccept}" aria-label="上传封面" ${session?.pending.size ? 'disabled' : ''}></label>` : ''}`;
}

function photosMarkup(album, edit) {
  return album.photos.map((photo, index) => `<figure class="org-photo" data-org-photo="${index}"><div class="org-photo-frame"><img src="${e(photo.src)}" alt="${e(photo.caption || '相册照片 ' + (index + 1))}" loading="lazy">${edit ? `<button type="button" class="icon-button" data-org-action="remove-photo" data-photo-index="${index}" aria-label="移除第${index + 1}张照片" title="移除照片">${icon('x')}</button>` : ''}</div>
      ${edit ? `<label class="field"><span class="sr-only">第${index + 1}张照片说明</span><input data-org-caption="${index}" value="${e(photo.caption)}" maxlength="60" placeholder="照片说明（选填）" aria-label="第${index + 1}张照片说明"></label>` : `<figcaption>${e(photo.caption)}</figcaption>`}</figure>`).join('')
    || `<div class="org-album-empty">${icon('collection')}<p>该相册暂无照片${edit ? '，点击「上传照片」添加。' : '。'}</p></div>`;
}

function albumsMarkup(record, page, edit) {
  return record.albums.map(album => `<article class="org-album-card" data-org-album="${e(album.id)}">
    <a class="org-album-cover" href="${link(organizationPath(page, record.id, edit ? 'edit' : 'detail', album.id))}" aria-label="${edit ? '管理' : '查看'}${e(album.name)}">${album.photos.length ? `<img src="${e(album.photos[0].src)}" alt="${e(album.name)}封面" loading="lazy">` : `<span>${icon('collection')}<span>暂无照片</span></span>`}<span class="org-album-badge">${album.photos.length} 张照片</span></a>
    <div class="org-album-card-body"><h3 title="${e(album.name)}">${e(album.name)}</h3><div class="org-album-card-actions"><a class="text-button" href="${link(organizationPath(page, record.id, edit ? 'edit' : 'detail', album.id))}">${edit ? '管理照片' : '查看相册'}${icon('chevron-right')}</a></div></div>
  </article>`).join('') || `<div class="org-album-empty">${icon('collection')}<p>${edit ? '暂无相册，请先创建相册，再进入相册上传照片。' : '暂无相册。'}</p></div>`;
}

function albumSection(record, page, edit) {
  return `<section class="org-content-section org-albums-section"><div class="org-section-heading"><h3>相册 <span id="org-album-count">${record.albums.length} 个</span></h3>${edit ? `<button type="button" class="button outline" data-org-action="new-album">${icon('plus')}创建相册</button>` : ''}</div>
    ${edit ? `<div id="org-album-creator" class="org-album-creator" hidden><label class="field"><span>相册名称 <em>*</em></span><input data-org-new-album-name maxlength="40" placeholder="如：场地环境、研学活动" aria-label="新相册名称"></label><div class="org-album-creator-actions"><button type="button" class="button outline" data-org-action="cancel-album">取消</button><button type="button" class="button primary" data-org-action="create-album">创建</button></div><p id="org-album-create-error" class="feedback error" role="status"></p></div>` : ''}
    <div id="org-albums-grid" class="org-albums-grid">${albumsMarkup(record, page, edit)}</div>
    ${edit ? `<p class="org-hint">先创建相册，再进入「管理照片」上传。最多 ${maxOrganizationAlbums} 个相册，每个相册最多 ${maxAlbumPhotos} 张照片。</p>` : ''}</section>`;
}

function contentMarkup(record, page, edit) {
  return `<div class="org-page-body">${recordIdentity(record)}
    <section class="org-content-section"><h3>封面</h3><div id="org-cover-preview" class="org-cover-preview${edit ? ' is-editing' : ''}">${coverMarkup(record, edit)}</div>${edit ? '<p class="org-hint">支持 PNG、JPG、WebP，单张不超过 5MB，建议使用横向图片。</p>' : ''}</section>
    <section class="org-content-section"><h3>${edit ? '<label for="org-introduction">简介 <em>*</em></label>' : '简介'}</h3>${edit ? `<textarea id="org-introduction" data-org-introduction maxlength="5000" placeholder="请输入${page.noun}简介，支持分段书写">${e(record.introduction)}</textarea><p class="org-hint">最多 5000 字，保存后同步展示在小程序简介中。</p>` : `<div class="org-introduction">${e(record.introduction)}</div>`}</section>
    ${albumSection(record, page, edit)}</div>`;
}

function albumDetailMarkup(record, page, album, edit) {
  return `<div class="org-page-body">${recordIdentity(record)}
    <div class="org-photo-toolbar"><div><h2>${e(album.name)}</h2><p id="org-photo-count">${album.photos.length} / ${maxAlbumPhotos} 张照片</p></div><a class="button outline" href="${link(organizationPath(page, record.id, edit ? 'edit' : 'detail'))}">${icon('arrow-left')}返回相册列表</a></div>
    ${edit ? `<label class="field org-album-name-field"><span>相册名称 <em>*</em></span><input data-org-album-name maxlength="40" value="${e(album.name)}" aria-label="相册名称"></label>
    <div class="org-section-heading org-photos-heading"><h3>相册照片</h3><label class="button outline org-upload-button">${icon('upload')}上传照片<input type="file" data-org-upload="photos" multiple accept="${organizationImageAccept}" aria-label="上传照片" ${session?.pending.size ? 'disabled' : ''}></label></div>` : ''}
    <div id="org-photo-grid" class="org-album-grid">${photosMarkup(album, edit)}</div>
    ${edit ? `<p class="org-hint">可多选上传，最多 ${maxAlbumPhotos} 张，单张不超过 5MB。修改仅在点击「保存」后生效。</p>` : ''}</div>`;
}

function feedbackMarkup() {
  return `<div id="org-form-feedback" class="feedback org-form-feedback${session?.error ? ' error' : ''}" role="status">${e(session?.feedback || '')}</div>`;
}

export function renderOrganizationManager(route) {
  const { page, mode, albumId } = route;
  if (mode === 'edit' && (!session || session.page.key !== page.key || session.record.id !== route.id)) {
    syncOrganizationRoute(organizationPath(page, route.id, mode, albumId));
  }
  if (mode === 'list') return `<div id="organization-manager" data-kind="${page.key}" data-mode="list">${listMarkup(page)}</div>`;
  const record = mode === 'edit' ? session?.record : loadOrganizationRecords(page.key).find(item => item.id === route.id);
  const album = record?.albums.find(item => item.id === albumId);
  if (!record || (albumId && !album) || mode === 'missing') {
    return `<div id="organization-manager" data-kind="${page.key}"><section class="panel org-missing"><h2>内容不可用</h2><p>未找到对应的${albumId ? '相册' : page.noun}，请返回列表查看。</p><a class="button outline" href="${link(page.path)}">返回列表</a></section></div>`;
  }
  const edit = mode === 'edit';
  return `<div id="organization-manager" data-kind="${page.key}" data-mode="${mode}" data-record-id="${e(record.id)}" ${albumId ? `data-album-id="${e(albumId)}"` : ''}>
    <section class="panel org-content-page">${edit ? '<form id="org-content-form" novalidate>' : '<div>'}
      ${albumId ? albumDetailMarkup(record, page, album, edit) : contentMarkup(record, page, edit)}
      ${edit ? feedbackMarkup() : ''}<div class="org-page-footer">${edit
        ? `<a class="button outline" href="${link(page.path)}">取消</a><button type="submit" class="button primary" id="org-save" ${session.pending.size ? 'disabled' : ''}>${session.pending.size ? '图片处理中…' : '保存'}</button>`
        : `<a class="button outline" href="${link(page.path)}">返回列表</a><a class="button primary" href="${link(organizationPath(page, record.id, 'edit', albumId))}">编辑资料</a>`}</div>
      ${edit ? '</form>' : '</div>'}</section></div>`;
}

function setFeedback(root, text, error = false) {
  if (session) { session.feedback = text; session.error = error; }
  const element = root.querySelector('#org-form-feedback');
  if (element) { element.textContent = text; element.classList.toggle('error', error); }
}

function activeSession(root, current) {
  const manager = root.querySelector('#organization-manager');
  return session === current && manager?.dataset.mode === 'edit' && manager.dataset.recordId === current.record.id;
}

function currentAlbum(root) {
  const id = root.querySelector('#organization-manager')?.dataset.albumId;
  return session?.record.albums.find(album => album.id === id);
}

function refreshAlbums(root) {
  const grid = root.querySelector('#org-albums-grid');
  if (grid && session) {
    grid.innerHTML = albumsMarkup(session.record, session.page, true);
    root.querySelector('#org-album-count').textContent = session.record.albums.length + ' 个';
  }
}

function refreshPhotos(root) {
  const album = currentAlbum(root), grid = root.querySelector('#org-photo-grid');
  if (album && grid) {
    grid.innerHTML = photosMarkup(album, true);
    root.querySelector('#org-photo-count').textContent = `${album.photos.length} / ${maxAlbumPhotos} 张照片`;
  }
}

function syncPending(root) {
  const save = root.querySelector('#org-save');
  if (save && session) { save.disabled = session.pending.size > 0; save.textContent = save.disabled ? '图片处理中…' : '保存'; }
  root.querySelectorAll('[data-org-upload]').forEach(input => { input.disabled = !!session?.pending.size; });
}

async function upload(root, input) {
  if (!session) return;
  const current = session, type = input.dataset.orgUpload;
  const album = currentAlbum(root), files = [...input.files];
  input.value = '';
  if (!files.length || current.pending.size || (type === 'photos' && !album)) return;
  if (type === 'photos' && album.photos.length + files.length > maxAlbumPhotos) {
    setFeedback(root, `每个相册最多保留 ${maxAlbumPhotos} 张照片，请减少选择或先移除已有照片。`, true); return;
  }
  const invalid = files.map(validateOrganizationImage).find(Boolean);
  if (invalid) { setFeedback(root, invalid, true); return; }
  current.pending.add(type); syncPending(root); setFeedback(root, '正在处理图片…');
  try {
    const photos = [];
    for (const file of files) {
      const src = await readOrganizationImage(file);
      if (session !== current) return;
      photos.push({ src, caption: '' });
    }
    if (type === 'cover') current.record.cover = photos[0].src;
    else album.photos.push(...photos);
    if (activeSession(root, current)) {
      const preview = root.querySelector('#org-cover-preview');
      if (preview) preview.innerHTML = coverMarkup(current.record, true);
      refreshPhotos(root); refreshAlbums(root);
    }
    setFeedback(root, '图片已上传，保存后生效。');
  } catch (error) {
    if (session === current) setFeedback(root, error.message, true);
  } finally {
    if (session === current) { current.pending.delete(type); syncPending(root); }
  }
}

export function initOrganizationAdmin(root) {
  if (initializedRoots.has(root)) return;
  initializedRoots.add(root);
  root.addEventListener('click', event => {
    const button = event.target.closest('[data-org-action]');
    if (!button) return;
    const action = button.dataset.orgAction;
    if (action === 'clear') {
      const page = pageInfo(root); if (!page) return;
      filters.set(page.key, {keyword:'',bureau:''});
      root.querySelectorAll('[data-org-filter]').forEach(input => { input.value = ''; });
      refreshOrganizationList(root); return;
    }
    if (!session || !activeSession(root, session)) return;
    if (action === 'new-album') {
      root.querySelector('#org-album-creator').hidden = false;
      root.querySelector('[data-org-new-album-name]').focus();
    } else if (action === 'cancel-album') {
      root.querySelector('#org-album-creator').hidden = true;
    } else if (action === 'create-album') {
      const input = root.querySelector('[data-org-new-album-name]'), name = input.value.trim();
      const message = !name ? '请填写相册名称。' : session.record.albums.length >= maxOrganizationAlbums ? `最多创建 ${maxOrganizationAlbums} 个相册。`
        : session.record.albums.some(album => album.name.trim().toLowerCase() === name.toLowerCase()) ? '相册名称已存在，请使用其他名称。' : '';
      root.querySelector('#org-album-create-error').textContent = message;
      if (message) { input.focus(); return; }
      session.record.albums.push({ id: 'album-' + crypto.randomUUID(), name, photos: [] });
      input.value = ''; root.querySelector('#org-album-creator').hidden = true; refreshAlbums(root);
      setFeedback(root, '相册已创建，请进入「管理照片」上传，保存后生效。');
    } else if (action === 'remove-photo') {
      const album = currentAlbum(root), index = Number(button.dataset.photoIndex);
      if (!album || !Number.isInteger(index) || index < 0 || index >= album.photos.length) return;
      album.photos.splice(index, 1); refreshPhotos(root); setFeedback(root, '照片已移除，保存后生效。');
    }
  });
  const edit = event => {
    const field = event.target;
    if (field.dataset.orgFilter !== undefined) {
      const page = pageInfo(root); if (!page) return;
      currentFilters(page.key)[field.dataset.orgFilter] = field.value; refreshOrganizationList(root); return;
    }
    if (!session || !activeSession(root, session)) return;
    let object, key;
    if (field.hasAttribute('data-org-introduction')) { object = session.record; key = 'introduction'; }
    else if (field.hasAttribute('data-org-album-name')) { object = currentAlbum(root); key = 'name'; }
    else if (field.dataset.orgCaption !== undefined) { object = currentAlbum(root)?.photos[Number(field.dataset.orgCaption)]; key = 'caption'; }
    if (object) { if (object[key] !== field.value) setFeedback(root, ''); object[key] = field.value; }
    if (key === 'name') {
      const title = root.querySelector('.org-photo-toolbar h2'); if (title) title.textContent = field.value || '未命名相册';
    }
  };
  root.addEventListener('input', edit);
  root.addEventListener('change', event => {
    const field = event.target;
    if (field.dataset.orgPush) {
      const page = pageInfo(root); if (!page) return;
      const enabled = field.checked, id = field.dataset.orgPush;
      const error = setOrganizationPush(id, enabled);
      listMessages.set(page.key, error?.message || (enabled ? '已开启推送，将在小程序展示。' : '已关闭推送，小程序不再展示该记录。'));
      if (error) listErrors.add(page.key); else listErrors.delete(page.key);
      refreshOrganizationList(root);
      root.querySelector('[data-org-push="' + id + '"]')?.focus();
    } else if (field.dataset.orgUpload) void upload(root, field);
    else edit(event);
  });
  root.addEventListener('keydown', event => {
    if (event.target.hasAttribute('data-org-new-album-name') && event.key === 'Enter') {
      event.preventDefault(); root.querySelector('[data-org-action="create-album"]').click();
    }
  });
  root.addEventListener('submit', event => {
    if (event.target.id !== 'org-content-form') return;
    event.preventDefault();
    if (!session || session.pending.size) return;
    const error = saveOrganizationContent(session.record);
    if (error) {
      setFeedback(root, error.message, true);
      if (error.field === 'introduction' && !root.querySelector('[data-org-introduction]')) {
        const feedback = root.querySelector('#org-form-feedback');
        feedback.insertAdjacentHTML('beforeend', ` <a class="text-button" href="${link(organizationPath(session.page, session.record.id, 'edit'))}">返回资料编辑</a>`);
      }
      root.querySelector(error.field === 'introduction' ? '[data-org-introduction]' : error.field === 'albums' ? '[data-org-album-name]' : '[data-org-upload="cover"]')?.focus();
      return;
    }
    listMessages.set(session.page.key, '保存成功。');
    listErrors.delete(session.page.key);
    setFeedback(root, '保存成功。');
  });
}
