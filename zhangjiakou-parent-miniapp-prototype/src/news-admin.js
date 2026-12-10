import {
  changeNewsStatus, loadNewsRecords, newsPath, newsRecordPath, newsRoute, newsStatuses,
  newsTypeName, newsTypes, saveNewsRecord,
} from './news-content.js';
import { readOrganizationImage } from './organization-content.js';
import { maxNewsImages, maxNewsText, newsBodyInfo, newsLink, plainNewsHtml, renderNewsRichEditor, sanitizeNewsHtml } from './news-richtext.js';
import { escapeHtml as e, icon, link, options } from './ui.js';

const filters = { keyword: '', type: '', status: '' };
const initializedRoots = new WeakSet();
let session = null, listMessage = '', listError = false, deleteId = null;
const statusName = status => newsStatuses.find(item => item.value === status)?.label || '';

export function syncNewsRoute(path) {
  const route = newsRoute(path);
  if (!route || !['new', 'edit'].includes(route.mode)) { session = null; return; }
  if (session?.basePath === route.basePath && ((route.mode === 'new' && session.isNew) || (route.mode === 'edit' && session.record.id === route.id))) return;
  const record = route.mode === 'new' ? {
    id: 'news-' + crypto.randomUUID(), title: '', type: 'news', category: '资讯', summary: '', body: '', bodyFormat: 'html',
    readCount: 0, status: 'draft', publishedAt: '', updatedAt: new Date().toISOString(), revision: 0,
  } : loadNewsRecords().find(item => item.id === route.id);
  session = record ? { basePath: route.basePath, record: structuredClone(record), isNew: route.mode === 'new', uploading: false, message: '', error: false } : null;
}

function listMarkup(basePath = newsPath) {
  const records = loadNewsRecords().filter(record => (!filters.type || record.type === filters.type)
    && (!filters.status || record.status === filters.status) && record.title.toLowerCase().includes(filters.keyword.trim().toLowerCase()))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id));
  return `<div class="news-table-scroll" tabindex="0" role="region" aria-label="研学之声资讯列表"><table class="news-table">
    <colgroup><col class="news-col-title"><col class="news-col-type"><col class="news-col-status"><col class="news-col-published"><col class="news-col-updated"><col class="news-col-actions"></colgroup>
    <thead><tr><th scope="col">标题</th><th scope="col">内容类型</th><th scope="col">发布状态</th><th scope="col">发布时间</th><th scope="col">更新时间</th><th scope="col">操作</th></tr></thead>
    <tbody>${records.map(record => { const image = newsBodyInfo(record.body).firstImage; return `<tr data-news-id="${e(record.id)}"><td><div class="news-title-cell">${image ? `<img src="${e(image)}" alt="">` : `<span class="news-thumb-placeholder">${icon('file-earmark-text')}</span>`}<strong title="${e(record.title)}">${e(record.title)}</strong></div></td>
      <td>${newsTypeName(record.type)}</td><td><span class="news-status ${record.status}">${statusName(record.status)}</span></td>
      <td class="news-time">${e(record.publishedAt || '—')}</td><td class="news-time">${new Date(Date.parse(record.updatedAt) + 8 * 3600000).toISOString().slice(0, 16).replace('T', ' ')}</td>
      <td><div class="news-row-actions">${deleteId === record.id ? `<span>删除此资讯？</span><button type="button" class="text-button danger" data-news-action="delete" data-news-id="${e(record.id)}">确认删除</button><button type="button" class="text-button" data-news-action="cancel-delete">取消</button>` : `
        <a class="text-button" href="${link(newsRecordPath(record.id, 'edit', basePath))}">编辑</a><a class="text-button" href="${link(newsRecordPath(record.id, 'detail', basePath))}">详情</a>
        <button type="button" class="text-button" data-news-action="${record.status === 'published' ? 'offline' : 'publish'}" data-news-id="${e(record.id)}">${record.status === 'published' ? '下架' : '发布'}</button>
        ${record.status === 'published' ? '' : `<button type="button" class="text-button danger" data-news-action="ask-delete" data-news-id="${e(record.id)}">删除</button>`}`}</div></td></tr>`; }).join('') || '<tr><td colspan="6"><div class="org-empty">'+icon('file-earmark-text')+'<strong>暂无符合条件的资讯</strong><p>可调整筛选条件或新增资讯。</p></div></td></tr>'}
    </tbody></table></div><div class="org-list-footer">共 ${records.length} 条资讯<span>仅已发布内容在小程序展示，资讯和通知同步首页广播。</span></div>`;
}

export function renderNewsManager(route) {
  const basePath = route.basePath || newsPath;
  if (route.mode === 'list') return `<div id="news-manager" data-base-path="${e(basePath)}" data-mode="list"><section class="panel org-list-panel"><div class="news-toolbar">
    <label class="field"><span class="sr-only">资讯标题</span><input type="search" data-news-filter="keyword" value="${e(filters.keyword)}" placeholder="搜索资讯标题" aria-label="资讯标题"></label>
    <label class="field"><span class="sr-only">内容类型</span><select data-news-filter="type" aria-label="筛选内容类型">${options([{value:'',label:'全部类型'},...newsTypes],filters.type)}</select></label>
    <label class="field"><span class="sr-only">发布状态</span><select data-news-filter="status" aria-label="筛选发布状态">${options([{value:'',label:'全部状态'},...newsStatuses],filters.status)}</select></label>
    <a class="button primary" href="${link(basePath+'/new')}">${icon('plus')}新增资讯</a></div>
    <div id="news-list-feedback" class="feedback${listError ? ' error' : ''}" role="status">${e(listMessage)}</div><div id="news-list">${listMarkup(basePath)}</div></section></div>`;
  const edit = ['new','edit'].includes(route.mode);
  if (edit && (session?.basePath !== basePath || (route.mode === 'new' ? !session.isNew : session.record.id !== route.id))) syncNewsRoute(route.mode==='new'?basePath+'/new':newsRecordPath(route.id, 'edit', basePath));
  const record = edit ? session?.record : loadNewsRecords().find(item=>item.id===route.id);
  if (!record || route.mode==='missing') return `<div id="news-manager" data-base-path="${e(basePath)}"><section class="panel org-missing"><h2>资讯不可用</h2><p>该内容可能已删除，请返回列表查看。</p><a class="button outline" href="${link(basePath)}">返回列表</a></section></div>`;
  if (!edit) return `<div id="news-manager" data-base-path="${e(basePath)}" data-mode="detail"><section class="panel news-detail-page"><div class="news-detail-body"><span class="news-status ${record.status}">${statusName(record.status)}</span><article class="news-admin-article"><h2>${e(record.title)}</h2><p class="news-article-byline">${newsTypeName(record.type)} · 发布时间 ${e(record.publishedAt || '尚未发布')} · 阅读 ${record.readCount} 人</p><div class="news-admin-article-body news-rich-content">${record.summary?`<p>${e(record.summary)}</p>`:''}${sanitizeNewsHtml(record.body)||'<p class="org-hint">正文尚未填写。</p>'}</div></article></div><div class="org-page-footer"><a class="button outline" href="${link(basePath)}">返回列表</a><a class="button primary" href="${link(newsRecordPath(record.id, 'edit', basePath))}">编辑资讯</a></div></section></div>`;
  return `<div id="news-manager" data-base-path="${e(basePath)}" data-mode="edit"><section class="panel"><form id="news-form" novalidate><div class="news-form-body">
    <div class="news-editor-notice"><span class="news-status ${record.status}">${statusName(record.status)}</span><p>${record.status==='published'?'此资讯已发布，点击「保存并发布」后更新小程序内容。':'草稿和已下架内容不在小程序展示，发布后生效。'}</p></div>
    <div class="news-form-grid"><label class="field news-form-full"><span>标题 <em>*</em></span><input data-news-field="title" value="${e(record.title)}" maxlength="100" placeholder="请输入资讯标题"></label>
    <label class="field"><span>内容类型 <em>*</em></span><select data-news-field="type">${options(newsTypes,record.type)}</select></label><div class="news-form-hint">资讯和通知发布后会进入首页广播，政策文件仅进入内容列表。</div>
    <label class="field news-form-full"><span>摘要</span><textarea data-news-field="summary" maxlength="300" rows="3" placeholder="简要介绍内容，用于小程序列表展示">${e(record.summary)}</textarea><small>最多 300 字。</small></label>
    <div class="field news-form-full"><span id="news-body-label">正文 <em>*</em></span>${renderNewsRichEditor(record.body, session.uploading)}<small id="news-body-hint">支持文字排版、链接和图片。最多 ${maxNewsText} 字、${maxNewsImages} 张图片，图片支持 PNG、JPG、WebP，单张不超过 5MB。</small></div></div>
    </div><div id="news-form-feedback" class="feedback org-form-feedback${session.error?' error':''}" role="status">${e(session.message)}</div><div class="org-page-footer">
    <a class="button outline" href="${link(basePath)}">取消</a>${record.status==='published'?'':`<button type="submit" class="button outline" data-news-save="draft" ${session.uploading?'disabled':''}>${record.status==='offline'?'保存修改':'保存草稿'}</button>`}<button type="submit" class="button primary" data-news-save="publish" ${session.uploading?'disabled':''}>${record.status==='published'?'保存并发布':'发布'}</button></div></form></section></div>`;
}

export function refreshNewsList(root) {
  const list=root.querySelector('#news-list'); if(!list)return;
  list.innerHTML=listMarkup(root.querySelector('#news-manager').dataset.basePath);const feedback=root.querySelector('#news-list-feedback');
  feedback.textContent=listMessage;feedback.classList.toggle('error',listError);
}

function feedback(root,message,error=false){
  if(session){session.message=message;session.error=error;}
  const field=root.querySelector('#news-form-feedback');if(field){field.textContent=message;field.classList.toggle('error',error);}
}

function rememberSelection(root) {
  const editor = root.querySelector('#news-body-editor'), selection = window.getSelection();
  if (!session || !editor || !selection.rangeCount) return;
  const range = selection.getRangeAt(0);
  if (editor.contains(range.commonAncestorContainer)) session.range = range.cloneRange();
}

function restoreSelection(root) {
  const editor = root.querySelector('#news-body-editor');
  if (!editor) return null;
  editor.focus();
  const range = session?.range && editor.contains(session.range.commonAncestorContainer) ? session.range : document.createRange();
  if (range !== session?.range) { range.selectNodeContents(editor); range.collapse(false); }
  const selection = window.getSelection();
  selection.removeAllRanges(); selection.addRange(range);
  return editor;
}

function updateBody(root) {
  const editor = root.querySelector('#news-body-editor');
  if (!session || !editor) return;
  session.record.body = sanitizeNewsHtml(editor.innerHTML);
  const info = newsBodyInfo(session.record.body), counter = root.querySelector('[data-news-body-count]');
  if (counter) counter.textContent = `${info.text.length} / ${maxNewsText} 字 · ${info.imageCount} / ${maxNewsImages} 张图片`;
  feedback(root, info.text.length > maxNewsText ? `正文不能超过 ${maxNewsText} 字。` : info.imageCount > maxNewsImages ? `正文最多插入 ${maxNewsImages} 张图片。` : '', info.text.length > maxNewsText || info.imageCount > maxNewsImages);
  rememberSelection(root);
}

function insertHtml(root, html) {
  if (!restoreSelection(root)) return;
  document.execCommand('insertHTML', false, html);
  updateBody(root);
}

async function uploadInlineImages(root, files) {
  const current = session;
  if (!files.length || !current || current.uploading) return;
  updateBody(root);
  if (newsBodyInfo(current.record.body).imageCount + files.length > maxNewsImages) { feedback(root, `正文最多插入 ${maxNewsImages} 张图片。`, true); return; }
  current.uploading = true;
  const setBusy = busy => {
    root.querySelectorAll('[data-news-save], [data-news-command], [data-news-block], [data-news-inline-image]').forEach(control => control.disabled = busy);
    const editor = root.querySelector('#news-body-editor');
    if (editor) { editor.contentEditable = String(!busy); editor.setAttribute('aria-busy', String(busy)); }
  };
  setBusy(true); feedback(root, '正在处理图片…');
  try {
    const images = [];
    for (const file of files) { images.push(await readOrganizationImage(file)); if (session !== current) return; }
    setBusy(false);
    insertHtml(root, images.map(src => `<img src="${e(src)}" alt="">`).join('') + '<p><br></p>');
    feedback(root, '图片已插入正文，可继续编辑和排版。');
  } catch (error) { if (session === current) feedback(root, error.message, true); }
  finally { if (session === current) { current.uploading = false; setBusy(false); } }
}

function richCommand(root, button) {
  if (!session || session.uploading) return;
  const command = button.dataset.newsCommand;
  if (command === 'image') { rememberSelection(root); root.querySelector('[data-news-inline-image]').click(); return; }
  const panel = root.querySelector('[data-news-link-panel]'), input = root.querySelector('[data-news-link-url]');
  if (command === 'link') { rememberSelection(root); panel.hidden = false; input.value = ''; input.focus(); return; }
  if (command === 'cancel-link') { panel.hidden = true; restoreSelection(root); return; }
  if (command === 'apply-link') {
    const href = newsLink(input.value);
    if (!href) { feedback(root, '请填写有效的 HTTP 或 HTTPS 链接。', true); input.focus(); return; }
    restoreSelection(root);
    if (window.getSelection().isCollapsed) insertHtml(root, `<a href="${e(href)}" target="_blank" rel="noopener noreferrer">${e(href)}</a>`);
    else { document.execCommand('createLink', false, href); updateBody(root); }
    panel.hidden = true; return;
  }
  restoreSelection(root);
  document.execCommand(command, false);
  updateBody(root);
}

export function initNewsAdmin(root){
  if(initializedRoots.has(root))return;initializedRoots.add(root);
  document.addEventListener('selectionchange', () => {
    if (!session || !root.querySelector('#news-body-editor')?.contains(window.getSelection()?.anchorNode)) return;
    rememberSelection(root);
    root.querySelectorAll('[data-news-command][aria-pressed]').forEach(button => button.setAttribute('aria-pressed', String(document.queryCommandState(button.dataset.newsCommand))));
    const block = document.queryCommandValue('formatBlock').toLowerCase();
    const select = root.querySelector('[data-news-block]');
    if (select) select.value = ['h2', 'h3', 'blockquote'].includes(block) ? block : 'p';
  });
  root.addEventListener('mousedown', event => {
    if (event.target.closest('[data-news-command]')) { rememberSelection(root); event.preventDefault(); }
    else if (event.target.closest('[data-news-block]')) rememberSelection(root);
  });
  root.addEventListener('paste', event => {
    if (!event.target.closest('#news-body-editor') || !session || session.uploading) return;
    event.preventDefault(); rememberSelection(root);
    const files = [...event.clipboardData.files];
    if (files.length) { void uploadInlineImages(root, files); return; }
    const html = event.clipboardData.getData('text/html');
    const content = sanitizeNewsHtml(html || plainNewsHtml(event.clipboardData.getData('text/plain')));
    if (newsBodyInfo(session.record.body).imageCount + newsBodyInfo(content).imageCount > maxNewsImages) { feedback(root, `正文最多插入 ${maxNewsImages} 张图片。`, true); return; }
    insertHtml(root, content);
  });
  root.addEventListener('drop', event => {
    const editor = event.target.closest('#news-body-editor');
    if (!editor || !session) return;
    event.preventDefault();
    if (session.uploading) return;
    const range = document.caretRangeFromPoint(event.clientX, event.clientY);
    if (range && editor.contains(range.commonAncestorContainer)) session.range = range;
    if (event.dataTransfer.files.length) void uploadInlineImages(root, [...event.dataTransfer.files]);
    else insertHtml(root, sanitizeNewsHtml(event.dataTransfer.getData('text/html') || plainNewsHtml(event.dataTransfer.getData('text/plain'))));
  });
  root.addEventListener('keydown', event => {
    if (event.target.matches('[data-news-link-url]') && event.key === 'Enter') { event.preventDefault(); richCommand(root, root.querySelector('[data-news-command="apply-link"]')); }
    if (event.key === 'Escape' && event.target.closest('.news-rich-editor')) { const panel = root.querySelector('[data-news-link-panel]'); if (panel && !panel.hidden) { panel.hidden = true; restoreSelection(root); } }
  });
  const edit=event=>{
    const field=event.target;
    if(field.dataset.newsFilter!==undefined){filters[field.dataset.newsFilter]=field.value;deleteId=null;refreshNewsList(root);}
    else if (field.closest('#news-body-editor')) updateBody(root);
    else if(session&&field.dataset.newsField){if(session.record[field.dataset.newsField]!==field.value)feedback(root,'');session.record[field.dataset.newsField]=field.value;}
  };
  root.addEventListener('input',edit);
  root.addEventListener('change', event => {
    if (event.target.hasAttribute('data-news-inline-image')) { const files = [...event.target.files]; event.target.value = ''; void uploadInlineImages(root, files); }
    else if (event.target.hasAttribute('data-news-block') && session && !session.uploading) { restoreSelection(root); document.execCommand('formatBlock', false, event.target.value); updateBody(root); }
    else edit(event);
  });
  root.addEventListener('click',event=>{
    const command = event.target.closest('[data-news-command]');
    if (command) { richCommand(root, command); return; }
    const button=event.target.closest('[data-news-action]');if(!button)return;
    const action=button.dataset.newsAction,id=button.dataset.newsId;
    if(action==='ask-delete'){deleteId=id;refreshNewsList(root);return;}
    if(action==='cancel-delete'){deleteId=null;refreshNewsList(root);return;}
    if(!['publish','offline','delete'].includes(action))return;
    const error=changeNewsStatus(id,action);listError=!!error;listMessage=error?.message||({publish:'发布成功。',offline:'已下架，小程序不再展示该资讯。',delete:'资讯已删除。'}[action]);deleteId=null;refreshNewsList(root);
  });
  root.addEventListener('submit',event=>{
    if(event.target.id!=='news-form')return;event.preventDefault();if(!session||session.uploading)return;
    updateBody(root);
    const publish=event.submitter?.dataset.newsSave==='publish';const result=saveNewsRecord(session.record,publish);
    if(result.error){feedback(root,result.error.message,true);root.querySelector('[data-news-field="'+result.error.field+'"]')?.focus();return;}
    session.record=result.record;listError=false;listMessage=publish?'发布成功。':'保存成功。';
    const basePath=session.basePath;session=null;location.hash=basePath;
  });
}
