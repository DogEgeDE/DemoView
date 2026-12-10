import {
  addChannelVideo, channelsAssistantUrl, channelVideoSelectionKey, feedIdGuideUrl,
  loadChannelVideos, loadSelectedVideoChannel, setChannelVideoStatus, videoChannels,
} from './channel-videos.js';
import { escapeHtml as e, icon, options } from './ui.js';

let selectedChannelId = loadSelectedVideoChannel(), keyword = '', draft = null, message = '', messageError = false;
const initializedRoots = new WeakSet();
const selectedChannel = () => videoChannels.find(channel => channel.id === selectedChannelId);
const displayTime = time => new Date(Date.parse(time) + 8 * 3600000).toISOString().slice(0, 16).replace('T', ' ');

function feedIdGuide() {
  return `<details class="channel-feed-guide" open><summary>${icon('info-circle')}如何获取 feedId</summary>
    <ol><li>使用所选视频号的管理员微信登录 <a href="${channelsAssistantUrl}" target="_blank" rel="noopener noreferrer">视频号助手${icon('arrow-up-right')}</a>。</li>
    <li>进入“动态管理”，找到该视频号已发表的目标视频，复制该视频对应的 <strong>feedId</strong>。</li>
    <li>将完整标识粘贴到上方输入框，并核对视频名称与当前视频号是否一致。</li></ol>
    <p>feedId 是视频的唯一标识，区别于视频号 ID（finderUserName，以 sph 开头）、分享链接及 feed-token。不要填写视频号 ID 或整段分享链接。</p>
    <a class="channel-official-link" href="${feedIdGuideUrl}" target="_blank" rel="noopener noreferrer">查看微信官方获取指引${icon('arrow-up-right')}</a></details>`;
}

function videoListMarkup() {
  const all = loadChannelVideos(selectedChannelId);
  const search = keyword.trim().toLowerCase();
  const records = all.filter(record => record.name.toLowerCase().includes(search) || record.feedId.toLowerCase().includes(search));
  return `<div class="channel-video-table-scroll" role="region" aria-label="所选视频号的视频列表" tabindex="0"><table class="channel-video-table"><colgroup><col class="channel-col-index"><col class="channel-col-name"><col class="channel-col-feed"><col class="channel-col-status"><col class="channel-col-time"><col class="channel-col-actions"></colgroup>
    <thead><tr><th scope="col">序号</th><th scope="col">视频名称</th><th scope="col">视频唯一标识（feedId）</th><th scope="col">状态</th><th scope="col">添加时间</th><th scope="col">操作</th></tr></thead>
    <tbody>${records.map((record, index) => `<tr data-channel-video-id="${e(record.id)}"><td>${index + 1}</td><td><div class="channel-video-name"><span class="channel-video-icon">${icon('camera-video')}</span><div class="channel-video-title"><strong title="${e(record.name)}">${e(record.name)}</strong><p class="channel-video-description" title="${e(record.description || '暂无简介')}">${e(record.description || '暂无简介')}</p></div>${record.isDemo ? '<span class="channel-demo-tag">示例</span>' : ''}</div></td><td><div class="channel-video-feed"><code title="${e(record.feedId)}">${e(record.feedId)}</code><button type="button" class="text-button" data-channel-action="copy" data-channel-video-id="${e(record.id)}" aria-label="复制${e(record.name)}的feedId">复制</button></div></td><td><span class="channel-video-status ${record.status}">${record.status === 'published' ? '已上架' : '已下架'}</span></td><td class="channel-video-time">${displayTime(record.createdAt)}</td><td><button type="button" class="text-button channel-status-action" data-channel-action="${record.status === 'published' ? 'offline' : 'publish'}" data-channel-video-id="${e(record.id)}">${record.status === 'published' ? '下架' : '上架'}</button></td></tr>`).join('') || `<tr><td colspan="6"><div class="org-empty">${icon('camera-video')}<strong>${search ? '暂无匹配的视频' : '该视频号暂无视频内容'}</strong><p>${search ? '请调整视频名称或 feedId 搜索条件。' : '点击“添加视频”，录入视频名称、视频简介和 feedId。'}</p></div></td></tr>`}</tbody></table></div>
    <div class="channel-video-footer">共 ${records.length} 条视频<span>当前视频号：${e(selectedChannel().name)}</span></div>`;
}

export function renderChannelVideoManager() {
  // Leaving the page cancels an unsaved form, while keeping the last channel selection.
  draft = null;
  return `<div id="channel-video-manager"><section class="panel channel-video-panel">
    <div class="channel-video-toolbar"><label class="field channel-picker"><span>选择视频号</span><select data-channel-select aria-label="选择视频号">${options(videoChannels.map(channel => ({ value: channel.id, label: channel.name })), selectedChannelId)}</select></label>
    <label class="field channel-search"><span>搜索视频</span><input type="search" data-channel-search value="${e(keyword)}" placeholder="搜索视频名称或 feedId" aria-label="搜索视频名称或feedId"></label>
    <button type="button" class="button primary" data-channel-action="add">${icon('plus')}添加视频</button></div>
    <div class="channel-video-context"><div><span class="channel-avatar">${icon('camera-video')}</span><div><strong id="channel-current-name">${e(selectedChannel().name)}</strong><span>按视频号分别管理视频内容</span></div></div><span class="channel-demo-label">${e(selectedChannel().note)}</span></div>
    <div id="channel-video-feedback" class="feedback${messageError ? ' error' : ''}" role="status">${e(message)}</div><div id="channel-video-list">${videoListMarkup()}</div>
    </section><p class="channel-prototype-note">当前使用演示视频号与示例记录，新增内容保存在本浏览器。视频号授权与微信视频列表接口待接入。</p>
    <dialog id="channel-video-dialog" class="channel-video-dialog" aria-labelledby="channel-video-dialog-title"></dialog></div>`;
}

export function refreshChannelVideoList(root) {
  const list = root.querySelector('#channel-video-list');
  if (!list) return;
  list.innerHTML = videoListMarkup();
  const feedback = root.querySelector('#channel-video-feedback');
  feedback.textContent = message;
  feedback.classList.toggle('error', messageError);
  root.querySelector('#channel-current-name').textContent = selectedChannel().name;
}

function openAddVideo(root) {
  const channel = selectedChannel();
  if (!channel) return;
  draft = { id: 'channel-video-' + crypto.randomUUID(), channelId: channel.id, name: '', description: '', feedId: '', createdAt: new Date().toISOString(), isDemo: false };
  const dialog = root.querySelector('#channel-video-dialog');
  dialog.innerHTML = `<form id="channel-video-form" novalidate><header class="channel-video-dialog-header"><div><h2 id="channel-video-dialog-title">添加视频</h2><p>添加后默认已下架，可在列表上架。</p></div><button type="button" class="icon-button" data-channel-action="cancel" aria-label="关闭添加视频">${icon('x')}</button></header>
    <div class="channel-video-form-body"><div class="channel-form-owner"><span>所属视频号</span><strong>${e(channel.name)}</strong></div>
    <label class="field"><span>视频名称 <em>*</em></span><input data-channel-field="name" maxlength="100" placeholder="请输入视频名称" autocomplete="off" autofocus></label>
    <label class="field"><span>视频简介 <em>*</em></span><textarea data-channel-field="description" maxlength="500" rows="4" placeholder="请输入视频简介，简要介绍视频内容" aria-required="true"></textarea><small>最多 500 字，支持分段填写。<span data-channel-description-count>0 / 500</span></small></label>
    <label class="field"><span>视频唯一标识（feedId） <em>*</em></span><input data-channel-field="feedId" maxlength="512" placeholder="请粘贴从视频号助手复制的完整 feedId" autocomplete="off" spellcheck="false"><small>仅填写视频标识，保留原始大小写和完整字符。</small></label>
    ${feedIdGuide()}</div><div id="channel-video-form-feedback" class="feedback error" role="status"></div><footer class="channel-video-form-footer"><button type="button" class="button outline" data-channel-action="cancel">取消</button><button type="submit" class="button primary">保存</button></footer></form>`;
  dialog.showModal();
}

async function copyFeedId(root, id) {
  const record = loadChannelVideos(selectedChannelId).find(item => item.id === id);
  if (!record) return;
  try { await navigator.clipboard.writeText(record.feedId); message = 'feedId 已复制。'; messageError = false; }
  catch { message = '复制失败，请选中 feedId 手动复制。'; messageError = true; }
  refreshChannelVideoList(root);
}

export function initChannelVideos(root) {
  if (initializedRoots.has(root)) return;
  initializedRoots.add(root);
  root.addEventListener('change', event => {
    if (!event.target.matches('[data-channel-select]')) return;
    if (!videoChannels.some(channel => channel.id === event.target.value)) return;
    selectedChannelId = event.target.value;
    keyword = ''; message = ''; messageError = false;
    root.querySelector('[data-channel-search]').value = '';
    try { localStorage.setItem(channelVideoSelectionKey, selectedChannelId); } catch { /* Selection remains usable in memory. */ }
    refreshChannelVideoList(root);
  });
  root.addEventListener('input', event => {
    if (event.target.matches('[data-channel-search]')) { keyword = event.target.value; refreshChannelVideoList(root); }
    else if (draft && event.target.dataset.channelField) {
      draft[event.target.dataset.channelField] = event.target.value;
      if (event.target.dataset.channelField === 'description') root.querySelector('[data-channel-description-count]').textContent = `${event.target.value.length} / 500`;
      root.querySelector('#channel-video-form-feedback').textContent = '';
      event.target.removeAttribute('aria-invalid');
    }
  });
  root.addEventListener('click', event => {
    const button = event.target.closest('[data-channel-action]');
    if (!button) return;
    if (button.dataset.channelAction === 'add') openAddVideo(root);
    else if (button.dataset.channelAction === 'cancel') root.querySelector('#channel-video-dialog').close();
    else if (button.dataset.channelAction === 'copy') void copyFeedId(root, button.dataset.channelVideoId);
    else if (['publish', 'offline'].includes(button.dataset.channelAction)) {
      const status = button.dataset.channelAction === 'publish' ? 'published' : 'offline';
      const id = button.dataset.channelVideoId;
      const error = setChannelVideoStatus(id, selectedChannelId, status);
      message = error?.message || (status === 'published' ? '视频已上架。' : '视频已下架，可再次上架。');
      messageError = !!error;
      refreshChannelVideoList(root);
      Array.from(root.querySelectorAll('.channel-status-action')).find(control => control.dataset.channelVideoId === id)?.focus();
    }
  });
  root.addEventListener('close', event => {
    if (event.target.id === 'channel-video-dialog') { draft = null; root.querySelector('[data-channel-action="add"]')?.focus(); }
  }, true);
  root.addEventListener('submit', event => {
    if (event.target.id !== 'channel-video-form') return;
    event.preventDefault();
    if (!draft) return;
    const error = addChannelVideo({ ...draft, createdAt: new Date().toISOString() });
    if (error) {
      root.querySelector('#channel-video-form-feedback').textContent = error.message;
      const field = root.querySelector('[data-channel-field="' + error.field + '"]');
      field?.setAttribute('aria-invalid', 'true'); field?.focus(); return;
    }
    root.querySelector('#channel-video-dialog').close();
    keyword = ''; root.querySelector('[data-channel-search]').value = '';
    message = `视频已添加到“${selectedChannel().name}”，当前已下架，可在列表上架。`; messageError = false;
    refreshChannelVideoList(root);
  });
}
