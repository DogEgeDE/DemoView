import { escapeHtml as e, icon } from './ui.js';
import { organizationImageAccept as imageAccept, readOrganizationImage as readImageAsBase64, validateOrganizationImage as validateImage } from './organization-content.js';

// 两端复用页面结构与交互，各自保存标签、草稿、上传状态和内容。
function createSettingsController({ portalId, label, storageKey, tabs }) {

  let currentTab = 'info';
  let promotionMode = 'view';
  let formData = null;
  let pendingUploads = new Set();
  let feedback = { message: '', error: false };
  let editVersion = 0;

  const maxAlbums = 20;
  const maxAlbumPhotos = 20;

  // 默认数据结构
  function getDefaultData() {
    return {
      // 机构信息
      logo: '',
      organizationName: '',
      contactPerson: '',
      contactPhone: '',
      region: { province: '河北省', city: '张家口市', district: '' },
      detailedAddress: '',
      educationBureau: '',
      businessScope: [], // ['研学', '课后服务']
      legalRepresentative: '',
      legalIdCard: '',
      businessLicense: '', // 图片
      creditReport: '', // 图片
      travelAgencyQualification: '', // 图片
      declarationFiles: [], // 附件列表
      courseTypes: [],
      penaltyReport: '', // 图片
      hasSafetyIncident: false,

      // 宣传信息
      promotionCover: '',
      promotionMedia: '', // 富文本 HTML，支持图文与视频混排
      hostingExperience: '', // 富文本 HTML
      promotionDescription: '', // 富文本 HTML
      albums: [], // [{ id, name, photos: [{ src }] }]

      // 服务评价
      serviceRating: 0,
      evaluationCount: 0,
      evaluations: [],
    };
  }

  // 加载数据，并把旧版纯文本/数组数据转换为富文本
  function loadData() {
    try {
      const saved = localStorage.getItem(storageKey);
      const data = saved ? { ...getDefaultData(), ...JSON.parse(saved) } : getDefaultData();
      data.promotionMedia = normalizeRichValue(data.promotionMedia);
      data.hostingExperience = normalizeRichValue(data.hostingExperience);
      data.promotionDescription = normalizeRichValue(data.promotionDescription);
      return data;
    } catch {
      return getDefaultData();
    }
  }

  // 保存数据
  function saveData(data) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  }

  // 相册操作即时保存，不影响其他未保存的编辑内容
  function persistAlbums() {
    const saved = loadData();
    saved.albums = formData.albums;
    return saveData(saved);
  }

  // 路由识别
  function institutionSettingsRoute(path) {
    const pattern = portalId === 'base'
      ? /^\/base\/(research)\/settings\/profile$/
      : /^\/institution\/(research|after-school)\/settings\/profile$/;
    const match = path.match(pattern);
    if (!match) return null;

    return {
      portal: portalId,
      business: match[1],
      path,
      tab: currentTab,
    };
  }

  // Tab导航
  function tabNavigation() {
    return `<nav class="settings-tabs" role="tablist" aria-label="${label}资料分类">
      ${tabs.map(tab => `<button type="button" role="tab" class="settings-tab${tab.id === currentTab ? ' active' : ''}" id="settings-tab-${tab.id}" data-tab="${tab.id}" aria-selected="${tab.id === currentTab}" aria-controls="tab-${tab.id}">${e(tab.name)}</button>`).join('')}
    </nav>`;
  }

  // 占位页
  function placeholderTabContent(tabId, title, businessName) {
    return `<div class="settings-tab-content" id="tab-${tabId}" role="tabpanel" aria-labelledby="settings-tab-${tabId}" ${currentTab !== tabId ? 'hidden' : ''}>
      <div class="portal-empty settings-placeholder">
        <span class="portal-empty-icon">${icon('window')}</span>
        <h2>页面待设计</h2>
        <p>${e(title)}页面内容将在后续设计中补充。</p>
        <div class="portal-context"><span>${label}端</span>${businessName ? `<b>/</b><span>${e(businessName)}业务</span>` : ''}<b>/</b><span>${e(title)}</span></div>
      </div>
    </div>`;
  }

  function promotionSectionHead(title, description, extra = '') {
    return `<div class="settings-section-head">
      <h3>${title}</h3>
      <p>${description}</p>
      ${extra}
    </div>`;
  }

  function coverMarkup(data, edit) {
    return `<div class="org-cover-preview">
      ${data.promotionCover
        ? `<img src="${e(data.promotionCover)}" alt="${label}宣传封面图">`
        : `<div class="settings-cover-empty">${icon('image')}<p>暂未设置宣传封面图</p></div>`}
      ${edit ? `<label class="button outline org-upload-button">${icon('upload')}${data.promotionCover ? '更换封面' : '上传封面'}<input type="file" data-upload="promotion-cover" accept="${imageAccept}" ${pendingUploads.size ? 'disabled' : ''}></label>` : ''}
      ${edit && data.promotionCover ? `<button type="button" class="icon-button settings-cover-remove" data-action="remove-cover" aria-label="移除宣传封面图">${icon('x')}</button>` : ''}
    </div>`;
  }

  const richAllowedTags = new Set(['P', 'H2', 'H3', 'STRONG', 'EM', 'U', 'S', 'UL', 'OL', 'LI', 'BLOCKQUOTE', 'BR', 'IMG', 'A', 'FIGURE', 'FIGCAPTION', 'VIDEO']);
  const richAliases = { DIV: 'P', B: 'STRONG', I: 'EM', STRIKE: 'S', H1: 'H2', H4: 'H3', H5: 'H3', H6: 'H3' };
  const richDiscardedTags = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'SVG', 'MATH', 'TEMPLATE', 'FORM', 'INPUT', 'BUTTON', 'TEXTAREA', 'SELECT', 'LINK', 'META', 'BASE', 'SOURCE']);

  function safeRichImage(src) {
    return typeof src === 'string' && src.length <= 700000
      && (/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(src) || /^https?:\/\//i.test(src));
  }

  function safeRichVideo(src) {
    return typeof src === 'string' && src.length <= 2000 && /^https?:\/\//i.test(src);
  }

  function sanitizeRichHtml(value) {
    if (typeof value !== 'string' || value.length > 8000000) return '';
    const source = document.createElement('template');
    const output = document.createElement('div');
    source.innerHTML = value;

    function append(parent, node, depth = 0) {
      if (depth > 80) return;
      if (node.nodeType === 3) {
        parent.append(document.createTextNode(node.textContent));
        return;
      }
      if (node.nodeType !== 1 || richDiscardedTags.has(node.tagName)) return;
      const tag = richAliases[node.tagName] || node.tagName;
      if (!richAllowedTags.has(tag)) {
        for (const child of node.childNodes) append(parent, child, depth + 1);
        return;
      }

      const element = document.createElement(tag.toLowerCase());
      if (tag === 'IMG') {
        const src = node.getAttribute('src');
        if (!safeRichImage(src)) return;
        element.setAttribute('src', src);
        element.setAttribute('alt', (node.getAttribute('alt') || '').slice(0, 100));
      }
      if (tag === 'VIDEO') {
        const src = node.getAttribute('src');
        if (!safeRichVideo(src)) return;
        element.setAttribute('src', src);
        element.setAttribute('controls', '');
        element.setAttribute('preload', 'metadata');
      }
      if (tag === 'A') {
        const href = node.getAttribute('href') || '';
        if (!/^https?:\/\//i.test(href)) {
          for (const child of node.childNodes) append(parent, child, depth + 1);
          return;
        }
        element.setAttribute('href', href);
        element.setAttribute('target', '_blank');
        element.setAttribute('rel', 'noopener noreferrer');
      }
      if (['P', 'H2', 'H3', 'BLOCKQUOTE', 'FIGURE'].includes(tag)) {
        const align = node.style.textAlign || node.getAttribute('align');
        if (['left', 'center', 'right'].includes(align)) element.style.textAlign = align;
      }

      for (const child of node.childNodes) append(element, child, depth + 1);
      parent.append(element);
    }

    for (const node of source.content.childNodes) append(output, node);
    return output.innerHTML;
  }

  function richTextLength(value) {
    const template = document.createElement('template');
    template.innerHTML = sanitizeRichHtml(value);
    return template.content.textContent.replace(/\s+/g, '').length;
  }

  function plainToRichHtml(value) {
    return String(value).split(/\n+/).filter(part => part.trim()).map(part => `<p>${e(part)}</p>`).join('');
  }

  function normalizeRichValue(value) {
    if (typeof value === 'string') {
      return /<[a-z][\s\S]*>/i.test(value) ? sanitizeRichHtml(value) : plainToRichHtml(value);
    }
    if (Array.isArray(value)) {
      const html = value.map(item => {
        if (typeof item === 'string') return `<figure><img src="${e(item)}" alt=""></figure>`;
        if (item?.type === 'video') return `<figure><video src="${e(item.src)}" controls></video></figure>`;
        if (item?.src) return `<figure><img src="${e(item.src)}" alt=""></figure>`;
        return '';
      }).join('');
      return sanitizeRichHtml(html);
    }
    return '';
  }

  function richTool(command, label, content) {
    return `<button type="button" class="news-rich-tool" data-rich-command="${command}" aria-label="${label}" title="${label}">${content}</button>`;
  }

  function richEditor(field, value, placeholder) {
    return `<div class="settings-rich" data-rich-editor="${field}">
      <div class="news-rich-editor">
        <div class="news-rich-toolbar" role="toolbar" aria-label="内容格式工具">
          <select data-rich-block aria-label="段落格式">
            <option value="p">正文</option><option value="h2">标题</option><option value="h3">小标题</option><option value="blockquote">引用</option>
          </select>
          <span class="news-rich-tools">${richTool('bold', '加粗', '<b>B</b>')}${richTool('italic', '斜体', '<i>I</i>')}${richTool('underline', '下划线', '<u>U</u>')}</span>
          <span class="news-rich-tools">${richTool('insertUnorderedList', '无序列表', '• ≡')}${richTool('insertOrderedList', '有序列表', '1. ≡')}</span>
          <span class="news-rich-tools">${richTool('justifyLeft', '左对齐', '左')}${richTool('justifyCenter', '居中', '中')}${richTool('justifyRight', '右对齐', '右')}</span>
          <span class="news-rich-tools">${richTool('link', '插入链接', '链接')}${richTool('image', '插入图片', '插入图片')}<input type="file" data-rich-image accept="${imageAccept}" multiple hidden>${richTool('video', '插入视频', '插入视频')}</span>
          <span class="news-rich-tools">${richTool('removeFormat', '清除格式', '清格式')}${richTool('undo', '撤销', '↶')}${richTool('redo', '重做', '↷')}</span>
        </div>
        <div class="news-rich-body news-rich-content" contenteditable="true" data-rich-body="${field}" aria-label="${({promotionMedia:label+'宣传图/视频',hostingExperience:label+'承办经验',promotionDescription:label+'简介'})[field]}" data-placeholder="${placeholder}" role="textbox" aria-multiline="true">${sanitizeRichHtml(value)}</div>
        <div class="news-rich-status"><span>支持文字、图片与视频混排</span><span data-rich-count>${richTextLength(value)} 字</span></div>
      </div>
    </div>`;
  }

  function richView(value, emptyText) {
    const html = sanitizeRichHtml(value);
    return html ? `<div class="news-rich-content settings-rich-view">${html}</div>` : `<p class="settings-readonly-empty">${e(emptyText)}</p>`;
  }

  function albumsMarkup(data, edit) {
    const albums = data.albums || [];
    return `<div class="org-albums-grid">
      ${albums.map(album => `<article class="org-album-card">
        <div class="org-album-cover">
          ${album.photos.length
            ? `<img src="${e(album.photos[0].src)}" alt="${e(album.name)}封面" loading="lazy">`
            : `<span>${icon('collection')}<span>暂无照片</span></span>`}
          <span class="org-album-badge">${album.photos.length} 张照片</span>
        </div>
        <div class="org-album-card-body">
          <h3 title="${e(album.name)}">${e(album.name)}</h3>
          <div class="org-album-card-actions">
            <label class="button outline org-upload-button">${icon('upload')}上传图片<input type="file" data-upload="album-photo" data-album-id="${e(album.id)}" accept="${imageAccept}" multiple ${pendingUploads.size ? 'disabled' : ''}></label>
          </div>
        </div>
      </article>`).join('') || `<div class="org-album-empty">${icon('collection')}<p>${edit ? '暂无相册，点击上方「新建相册」创建。' : '暂无相册，切换到编辑状态后可新建相册。'}</p></div>`}
    </div>`;
  }

  // 宣传信息
  function promotionTabContent(data) {
    const edit = promotionMode === 'edit';
    return `<div class="settings-tab-content" id="tab-promotion" role="tabpanel" aria-labelledby="settings-tab-promotion" ${currentTab !== 'promotion' ? 'hidden' : ''}>
      <section class="settings-section">
        ${promotionSectionHead(label + '宣传封面图', '展示在' + label + '详情页顶部，建议使用 16:9 横图')}
        ${coverMarkup(data, edit)}
      </section>

      <section class="settings-section">
        ${promotionSectionHead(label + '宣传图/视频', '展示' + label + '环境、活动与课程风采，支持图文与视频混排')}
        ${edit
          ? richEditor('promotionMedia', data.promotionMedia, '请输入宣传内容，可在光标位置插入图片或视频')
          : richView(data.promotionMedia, '暂未上传宣传图或视频')}
      </section>

      <section class="settings-section">
        ${promotionSectionHead(label + '承办经验', '介绍' + label + '承接研学活动的经验与案例')}
        ${edit
          ? richEditor('hostingExperience', data.hostingExperience, '请输入' + label + '承办经验，如承接过的活动规模、组织保障与典型案例')
          : richView(data.hostingExperience, '暂未填写' + label + '承办经验')}
      </section>

      <section class="settings-section">
        ${promotionSectionHead(label + '简介', label + '特色、师资与课程优势介绍')}
        ${edit
          ? richEditor('promotionDescription', data.promotionDescription, '请输入' + label + '简介，建议说明特色、师资与课程优势')
          : richView(data.promotionDescription, '暂未填写' + label + '简介')}
      </section>

      <section class="settings-section">
        ${promotionSectionHead(label + '相册', '支持上传照片；编辑状态下可新建相册', `<span class="settings-count">${(data.albums || []).length} 个相册</span>`)}
        ${edit ? `<div class="settings-album-toolbar"><button type="button" class="button outline" data-action="new-album">${icon('plus')}新建相册</button></div>
          <div id="settings-album-creator" class="org-album-creator" hidden>
            <label class="field"><span>相册名称 <em>*</em></span><input type="text" data-new-album-name maxlength="40" placeholder="如：场地环境、研学活动"></label>
            <div class="org-album-creator-actions">
              <button type="button" class="button outline" data-action="cancel-album">取消</button>
              <button type="button" class="button primary" data-action="create-album">创建</button>
            </div>
            <p id="settings-album-error" class="feedback error" role="status"></p>
          </div>` : ''}
        ${albumsMarkup(data, edit)}
        ${edit ? `<p class="org-hint">最多 ${maxAlbums} 个相册，每个相册最多 ${maxAlbumPhotos} 张照片。</p>` : ''}
      </section>
    </div>`;
  }

  function promotionFooterContent() {
    if (promotionMode === 'edit') {
      return `<button type="button" class="button outline" data-action="cancel-promotion">取消</button>
        <button type="submit" class="button primary" ${pendingUploads.size ? 'disabled' : ''}>${pendingUploads.size ? '图片处理中…' : '保存'}</button>`;
    }
    return '<button type="button" class="button primary" data-action="edit-promotion">编辑宣传信息</button>';
  }

  // 渲染表单
  function renderInstitutionSettings(route) {
    if (!formData) {
      formData = loadData();
    }

    const businessName = portalId === 'base' ? '' : route.business === 'research' ? '研学' : '课后服务';
    const isPlaceholder = currentTab !== 'promotion';

    return `<div id="institution-settings" data-settings-portal="${portalId}" data-business="${route.business}">
      <div class="portal-page-heading">
        <div>
          <h1>基础信息</h1>
          <p>维护${label}主体、资质与宣传资料${businessName ? `<span>·</span>${e(businessName)}业务` : ''}</p>
        </div>
      </div>

      <section class="panel org-content-page" aria-label="${label}基础信息">
        ${tabNavigation()}

        <form id="settings-form" novalidate>
          <div class="org-page-body">
            ${tabs.map(tab => tab.id === 'promotion' ? promotionTabContent(formData) : placeholderTabContent(tab.id, tab.name, businessName)).join('')}
          </div>

          <div id="settings-feedback" class="feedback org-form-feedback${feedback.error ? ' error' : ''}" role="status" ${isPlaceholder ? 'hidden' : ''}>${e(feedback.message)}</div>

          <div class="org-page-footer" ${isPlaceholder ? 'hidden' : ''}>
            ${promotionFooterContent()}
          </div>
        </form>

      </section>
    </div>`;
  }

  function isCurrentPage(root) {
    return root.querySelector('#institution-settings')?.dataset.settingsPortal === portalId;
  }

  // 设置反馈消息
  function setFeedback(root, message, error = false) {
    feedback = { message, error };
    if (!isCurrentPage(root)) return;
    const element = root.querySelector('#settings-feedback');
    if (element) {
      element.textContent = message;
      element.classList.toggle('error', error);
    }
  }

  // 切换tab
  function switchTab(root, tabId) {
    currentTab = tabId;

    // 更新tab按钮状态
    root.querySelectorAll('.settings-tab').forEach(btn => {
      const isActive = btn.dataset.tab === tabId;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', isActive);
    });

    // 显示对应的内容
    root.querySelectorAll('.settings-tab-content').forEach(content => {
      content.hidden = content.id !== `tab-${tabId}`;
    });

    // 占位页不展示表单操作栏
    const isPlaceholder = tabId !== 'promotion';
    const footer = root.querySelector('.org-page-footer');
    if (footer) footer.hidden = isPlaceholder;
    const feedbackElement = root.querySelector('#settings-feedback');
    if (feedbackElement) feedbackElement.hidden = isPlaceholder;
    root.dispatchEvent(new Event('settings-tab-changed'));
  }

  // 重新渲染当前页面
  function rerender(root) {
    const container = root.querySelector('#institution-settings');
    if (!container) return;
    const route = institutionSettingsRoute(window.location.hash.substring(1));
    if (!route || !isCurrentPage(root)) return;
    container.outerHTML = renderInstitutionSettings(route);
    initializeInstitutionSettings(root);
  }

  // 把表单中尚未保存的输入同步到内存草稿，避免上传或删除图片后丢失
  function captureDraft(root) {
    root.querySelectorAll('[data-rich-body]').forEach(syncRichBody);
    const draft = collectFormData(root);
    if (draft) formData = draft;
  }

  // 处理宣传素材上传
  async function handleImageUpload(root, input) {
    if (pendingUploads.size) return;
    const field = input.dataset.upload;
    const files = Array.from(input.files || []);
    if (!files.length) return;

    if (field === 'album-photo') {
      await handleAlbumPhotoUpload(root, input, files);
      return;
    }

    if (field === 'promotion-cover') {
      const error = validateImage(files[0]);
      if (error) {
        setFeedback(root, error, true);
        input.value = '';
        return;
      }

      const uploadId = Math.random().toString(36).slice(2, 11);
      const version = editVersion;
      pendingUploads.add(uploadId);
      updateSubmitButton(root);

      try {
        captureDraft(root);
        const image = await readImageAsBase64(files[0]);
        if (version !== editVersion) return;
        formData.promotionCover = image;
        rerender(root);
        setFeedback(root, '封面已更新，保存后生效', false);
      } catch (err) {
        setFeedback(root, '图片上传失败：' + err.message, true);
      } finally {
        pendingUploads.delete(uploadId);
        updateSubmitButton(root);
        input.value = '';
      }
      return;
    }

  }

  // 相册照片上传后立即保存
  async function handleAlbumPhotoUpload(root, input, files) {
    const album = (formData.albums || []).find(item => item.id === input.dataset.albumId);
    if (!album) {
      setFeedback(root, '相册不存在，请刷新后重试', true);
      input.value = '';
      return;
    }

    const remaining = maxAlbumPhotos - album.photos.length;
    if (remaining <= 0) {
      setFeedback(root, `每个相册最多 ${maxAlbumPhotos} 张照片`, true);
      input.value = '';
      return;
    }

    const batch = files.slice(0, remaining);
    const error = batch.map(validateImage).find(Boolean);
    if (error) {
      setFeedback(root, error, true);
      input.value = '';
      return;
    }

    const uploadId = Math.random().toString(36).slice(2, 11);
    const version = editVersion;
    pendingUploads.add(uploadId);
    updateSubmitButton(root);

    try {
      captureDraft(root);
      const images = await Promise.all(batch.map(readImageAsBase64));
      if (version !== editVersion) return;
      const previousPhotos = [...album.photos];
      album.photos.push(...images.map(src => ({ src })));
      if (!persistAlbums()) {
        album.photos = previousPhotos;
        throw new Error('相册保存失败，请检查浏览器存储空间');
      }
      rerender(root);
      setFeedback(root, `已上传 ${images.length} 张相册照片`, false);
    } catch (err) {
      setFeedback(root, '图片上传失败：' + err.message, true);
    } finally {
      pendingUploads.delete(uploadId);
      updateSubmitButton(root);
      input.value = '';
    }
  }

  // 更新提交按钮状态
  function updateSubmitButton(root) {
    if (!isCurrentPage(root)) return;
    const btn = root.querySelector('button[type="submit"]');
    if (btn) {
      btn.disabled = pendingUploads.size > 0;
      btn.textContent = pendingUploads.size ? '图片处理中…' : '保存';
    }
    root.querySelectorAll('[data-upload], [data-rich-image]').forEach(input => { input.disabled = pendingUploads.size > 0; });
  }

  // 收集表单数据
  function collectFormData(root) {
    const form = root.querySelector('#settings-form');
    if (!form) return null;

    const data = { ...formData };

    // 文本输入字段
    form.querySelectorAll('[data-field]').forEach(input => {
      const field = input.dataset.field;
      if (field.includes('.')) {
        const [parent, child] = field.split('.');
        if (!data[parent]) data[parent] = {};
        data[parent][child] = input.value;
      } else if (input.type === 'radio') {
        if (input.checked) {
          data[field] = input.value === 'true';
        }
      } else {
        data[field] = input.value;
      }
    });

    // 多选框
    const checkboxGroups = {};
    form.querySelectorAll('[data-checkbox]').forEach(checkbox => {
      const group = checkbox.dataset.checkbox;
      if (!checkboxGroups[group]) checkboxGroups[group] = [];
      if (checkbox.checked) {
        checkboxGroups[group].push(checkbox.value);
      }
    });
    Object.assign(data, checkboxGroups);

    return data;
  }

  // 验证宣传信息
  function validateForm(data) {
    if (richTextLength(data.hostingExperience) > 2000) return label + '承办经验不能超过 2000 字';
    if (richTextLength(data.promotionDescription) > 2000) return label + '简介不能超过 2000 字';
    return '';
  }

  // 处理表单提交
  function handleSubmit(root, event) {
    event.preventDefault();
    if (pendingUploads.size) return;

    root.querySelectorAll('[data-rich-body]').forEach(syncRichBody);
    const data = collectFormData(root);
    if (!data) return;
    data.promotionMedia = sanitizeRichHtml(data.promotionMedia);
    data.hostingExperience = sanitizeRichHtml(data.hostingExperience);
    data.promotionDescription = sanitizeRichHtml(data.promotionDescription);

    const error = validateForm(data);
    if (error) {
      setFeedback(root, error, true);
      return;
    }

    if (saveData(data)) {
      formData = data;
      promotionMode = 'view';
      rerender(root);
      setFeedback(root, '保存成功', false);

      // 3秒后清除成功消息
      setTimeout(() => {
        if (feedback.message === '保存成功') {
          setFeedback(root, '', false);
        }
      }, 3000);
    } else {
      setFeedback(root, '保存失败，请检查浏览器存储空间', true);
    }
  }

  function handleEditPromotion(root) {
    editVersion++;
    promotionMode = 'edit';
    rerender(root);
    setFeedback(root, '', false);
  }

  function handleCancelPromotion(root) {
    if (!confirm('确定取消编辑吗？未保存的修改将丢失。')) return;
    editVersion++;
    formData = loadData();
    promotionMode = 'view';
    rerender(root);
    setFeedback(root, '', false);
  }

  function handleRemoveCover(root) {
    captureDraft(root);
    formData.promotionCover = '';
    rerender(root);
  }

  let savedRichRange = null;

  function saveRichSelection() {
    const selection = window.getSelection();
    if (!selection || !selection.rangeCount) return;
    const node = selection.anchorNode;
    const element = node?.nodeType === 3 ? node.parentElement : node;
    const body = element?.closest?.('[data-rich-body]');
    if (!body) return;
    savedRichRange = selection.getRangeAt(0).cloneRange();
  }

  function restoreRichSelection(root, field) {
    const body = root.querySelector(`[data-rich-body="${field}"]`);
    if (!body) return null;
    body.focus();
    const selection = window.getSelection();
    if (savedRichRange && body.contains(savedRichRange.commonAncestorContainer)) {
      selection.removeAllRanges();
      selection.addRange(savedRichRange);
    } else {
      const range = document.createRange();
      range.selectNodeContents(body);
      range.collapse(false);
      selection.removeAllRanges();
      selection.addRange(range);
    }
    return body;
  }

  function syncRichBody(body) {
    if (!body) return;
    formData[body.dataset.richBody] = body.innerHTML;
    const wrapper = body.closest('[data-rich-editor]');
    const count = wrapper?.querySelector('[data-rich-count]');
    if (count) count.textContent = `${richTextLength(body.innerHTML)} 字`;
  }

  function handleRichBlock(root, select) {
    const wrapper = select.closest('[data-rich-editor]');
    const body = wrapper?.querySelector('[data-rich-body]');
    if (!body) return;
    restoreRichSelection(root, body.dataset.richBody);
    document.execCommand('formatBlock', false, select.value);
    syncRichBody(body);
  }

  function handleRichCommand(root, button) {
    const wrapper = button.closest('[data-rich-editor]');
    if (!wrapper) return;
    const body = wrapper.querySelector('[data-rich-body]');
    if (!body) return;
    const field = body.dataset.richBody;
    const command = button.dataset.richCommand;

    if (command === 'image') {
      saveRichSelection();
      wrapper.querySelector('[data-rich-image]')?.click();
      return;
    }
    if (command === 'video') {
      handleInsertVideo(root, wrapper);
      return;
    }
    if (command === 'link') {
      handleInsertLink(root, wrapper);
      return;
    }

    restoreRichSelection(root, field);
    document.execCommand(command, false);
    syncRichBody(body);
  }

  function handleInsertVideo(root, wrapper) {
    const body = wrapper.querySelector('[data-rich-body]');
    saveRichSelection();
    const value = prompt('请输入视频链接（http/https）');
    if (!value?.trim()) return;
    if (!safeRichVideo(value.trim())) {
      setFeedback(root, '请输入以 http/https 开头的视频链接', true);
      return;
    }
    restoreRichSelection(root, body.dataset.richBody);
    document.execCommand('insertHTML', false, `<figure><video src="${e(value.trim())}" controls></video></figure><p><br></p>`);
    syncRichBody(body);
  }

  function handleInsertLink(root, wrapper) {
    const body = wrapper.querySelector('[data-rich-body]');
    saveRichSelection();
    const value = prompt('请输入链接地址（http/https）');
    if (!value?.trim()) return;
    if (!/^https?:\/\//i.test(value.trim())) {
      setFeedback(root, '请输入以 http/https 开头的链接地址', true);
      return;
    }
    restoreRichSelection(root, body.dataset.richBody);
    document.execCommand('createLink', false, value.trim());
    syncRichBody(body);
  }

  async function handleRichImage(root, input) {
    if (pendingUploads.size) return;
    const wrapper = input.closest('[data-rich-editor]');
    const body = wrapper?.querySelector('[data-rich-body]');
    if (!body) return;
    const files = Array.from(input.files || []);
    if (!files.length) return;

    const error = files.map(validateImage).find(Boolean);
    if (error) {
      setFeedback(root, error, true);
      input.value = '';
      return;
    }

    const uploadId = Math.random().toString(36).slice(2, 11);
    const version = editVersion;
    pendingUploads.add(uploadId);
    updateSubmitButton(root);

    try {
      const images = await Promise.all(files.map(readImageAsBase64));
      if (version !== editVersion || !isCurrentPage(root)) return;
      restoreRichSelection(root, body.dataset.richBody);
      const html = images.map(src => `<figure><img src="${src}" alt=""></figure>`).join('') + '<p><br></p>';
      document.execCommand('insertHTML', false, html);
      syncRichBody(body);
    } catch (err) {
      setFeedback(root, '图片插入失败：' + err.message, true);
    } finally {
      pendingUploads.delete(uploadId);
      updateSubmitButton(root);
      input.value = '';
    }
  }

  function handleNewAlbum(root) {
    const creator = root.querySelector('#settings-album-creator');
    if (!creator) return;
    creator.hidden = false;
    creator.querySelector('[data-new-album-name]')?.focus();
  }

  function handleCancelAlbum(root) {
    const creator = root.querySelector('#settings-album-creator');
    if (!creator) return;
    creator.hidden = true;
    creator.querySelector('[data-new-album-name]').value = '';
    root.querySelector('#settings-album-error').textContent = '';
  }

  function handleCreateAlbum(root) {
    const input = root.querySelector('[data-new-album-name]');
    const errorElement = root.querySelector('#settings-album-error');
    const name = input?.value.trim() || '';
    const fail = message => {
      if (errorElement) errorElement.textContent = message;
    };

    if (!name) return fail('请输入相册名称');
    if ((formData.albums || []).length >= maxAlbums) return fail(`最多创建 ${maxAlbums} 个相册`);
    if ((formData.albums || []).some(album => album.name.toLowerCase() === name.toLowerCase())) {
      return fail('相册名称不能重复');
    }

    captureDraft(root);
    formData.albums = formData.albums || [];
    formData.albums.push({
      id: `album-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
      name,
      photos: [],
    });
    if (!persistAlbums()) {
      formData.albums.pop();
      return fail('相册保存失败，请检查浏览器存储空间');
    }
    rerender(root);
    setFeedback(root, '相册已创建', false);
  }

  // 初始化事件监听
  function initializeInstitutionSettings(root) {
    const container = root.querySelector('#institution-settings');
    if (!container) return;

    // Tab切换与页面操作
    container.addEventListener('click', event => {
      const tab = event.target.closest('[data-tab]');
      if (tab) {
        switchTab(root, tab.dataset.tab);
        return;
      }

      const richButton = event.target.closest('[data-rich-command]');
      if (richButton) {
        handleRichCommand(root, richButton);
        return;
      }

      const actionElement = event.target.closest('[data-action]');
      const action = actionElement?.dataset.action;
      if (action === 'edit-promotion') handleEditPromotion(root);
      else if (action === 'cancel-promotion') handleCancelPromotion(root);
      else if (action === 'remove-cover') handleRemoveCover(root);
      else if (action === 'new-album') handleNewAlbum(root);
      else if (action === 'cancel-album') handleCancelAlbum(root);
      else if (action === 'create-album') handleCreateAlbum(root);
    });

    // 保持富文本选区
    container.addEventListener('mousedown', event => {
      if (event.target.closest('.news-rich-tool')) {
        event.preventDefault();
        return;
      }
      if (event.target.closest('[data-rich-block]')) saveRichSelection();
    });
    container.addEventListener('mouseup', saveRichSelection);
    container.addEventListener('keyup', saveRichSelection);

    // 回车快捷操作
    container.addEventListener('keydown', event => {
      if (event.key === 'Enter' && event.target.matches('[data-new-album-name]')) {
        event.preventDefault();
        handleCreateAlbum(root);
      }
    });

    // 富文本输入
    container.addEventListener('input', event => {
      const richBody = event.target.closest('[data-rich-body]');
      if (richBody) syncRichBody(richBody);
    });

    // 图片上传与段落格式
    container.addEventListener('change', event => {
      const richBlock = event.target.closest('[data-rich-block]');
      if (richBlock) {
        handleRichBlock(root, richBlock);
        return;
      }

      const richImage = event.target.closest('[data-rich-image]');
      if (richImage && richImage.files?.length) {
        handleRichImage(root, richImage);
        return;
      }

      const upload = event.target.closest('[data-upload]');
      if (upload && upload.files?.length) {
        handleImageUpload(root, upload);
      }
    });

    // 表单提交
    const form = container.querySelector('#settings-form');
    if (form) {
      form.addEventListener('submit', event => handleSubmit(root, event));
    }
  }

  return { route: institutionSettingsRoute, render: renderInstitutionSettings, initialize: initializeInstitutionSettings };
}

const controllers = {
  institution: createSettingsController({
    portalId: 'institution', label: '机构', storageKey: 'institution-settings-data',
    tabs: [{ id: 'info', name: '机构信息' }, { id: 'promotion', name: '宣传信息' }, { id: 'evaluation', name: '服务评价' }],
  }),
  base: createSettingsController({
    portalId: 'base', label: '基地', storageKey: 'base-settings-data',
    tabs: [{ id: 'info', name: '基地信息' }, { id: 'agreement', name: '入驻签约协议' }, { id: 'promotion', name: '宣传信息' }],
  }),
};

export function institutionSettingsRoute(path) {
  return Object.values(controllers).map(controller => controller.route(path)).find(Boolean) || null;
}

export function renderInstitutionSettings(route) {
  return controllers[route.portal || 'institution'].render(route);
}

export function initializeInstitutionSettings(root) {
  const portal = root.querySelector('#institution-settings')?.dataset.settingsPortal;
  controllers[portal]?.initialize(root);
}
