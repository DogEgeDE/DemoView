import { policies, studyNews } from './demo-data.js';
import { escapeHtml as e } from './ui.js';

export const maxNewsImages = 10;
export const maxNewsText = 20000;
const bundledImages = new Set([...studyNews, ...policies].map(item => item.articleImage));
const allowedTags = new Set(['P', 'H2', 'H3', 'STRONG', 'EM', 'U', 'S', 'UL', 'OL', 'LI', 'BLOCKQUOTE', 'BR', 'IMG', 'A', 'FIGURE', 'FIGCAPTION']);
const aliases = { DIV: 'P', B: 'STRONG', I: 'EM', STRIKE: 'S', H1: 'H2', H4: 'H3', H5: 'H3', H6: 'H3' };
const discardedTags = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'SVG', 'MATH', 'TEMPLATE', 'FORM', 'INPUT', 'BUTTON', 'TEXTAREA', 'SELECT', 'LINK', 'META', 'BASE']);
const maxHtmlLength = maxNewsImages * 600000 + 400000;

export function validNewsImage(value) {
  return typeof value === 'string' && (bundledImages.has(value) || (value.length <= 600000
    && /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(value)));
}

export function newsLink(value) {
  try {
    const url = new URL(value.trim());
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password ? url.href : '';
  } catch { return ''; }
}

// Keep the same small set of article elements on paste, save, and both detail views.
export function sanitizeNewsHtml(value) {
  if (typeof value !== 'string' || value.length > maxHtmlLength) return '';
  const source = document.createElement('template'), output = document.createElement('div');
  source.innerHTML = value;
  function append(parent, node, depth = 0) {
    if (depth > 80) return;
    if (node.nodeType === 3) { parent.append(document.createTextNode(node.textContent)); return; }
    if (node.nodeType !== 1 || discardedTags.has(node.tagName)) return;
    const tag = aliases[node.tagName] || node.tagName;
    if (!allowedTags.has(tag)) { for (const child of node.childNodes) append(parent, child, depth + 1); return; }
    const element = document.createElement(tag.toLowerCase());
    if (tag === 'IMG') {
      const src = node.getAttribute('src');
      if (!validNewsImage(src)) return;
      element.setAttribute('src', src);
      element.setAttribute('alt', (node.getAttribute('alt') || '').slice(0, 100));
    }
    if (tag === 'A') {
      const href = newsLink(node.getAttribute('href') || '');
      if (!href) { for (const child of node.childNodes) append(parent, child, depth + 1); return; }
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

export function newsBodyInfo(html) {
  const content = document.createElement('template');
  content.innerHTML = sanitizeNewsHtml(html);
  const text = content.content.textContent.replace(/[\u200b\ufeff]/g, '').replace(/\u00a0/g, ' ');
  return { text, imageCount: content.content.querySelectorAll('img').length,
    firstImage: content.content.querySelector('img')?.getAttribute('src') || '',
    hasContent: !!text.trim() || !!content.content.querySelector('img') };
}

export function plainNewsHtml(text) {
  return text.split(/\n/).filter(part => part.trim()).map(part => `<p>${e(part)}</p>`).join('');
}

export function normalizeNewsRecord(record) {
  if (!record || typeof record.body !== 'string') return record;
  const { articleImage, articleImageAlt, ...rest } = record;
  const legacyImage = validNewsImage(articleImage) ? `<figure><img src="${e(articleImage)}" alt="${e(articleImageAlt || '')}">${articleImageAlt ? `<figcaption>${e(articleImageAlt)}</figcaption>` : ''}</figure>` : '';
  const body = record.bodyFormat === 'html' ? record.body : legacyImage + plainNewsHtml(record.body);
  return { ...rest, body: sanitizeNewsHtml(body), bodyFormat: 'html' };
}

const tool = (command, label, content) => `<button type="button" class="news-rich-tool" data-news-command="${command}" aria-label="${label}" title="${label}"${['bold', 'italic', 'underline', 'insertUnorderedList', 'insertOrderedList'].includes(command) ? ' aria-pressed="false"' : ''}>${content}</button>`;

export function renderNewsRichEditor(body, uploading = false) {
  const info = newsBodyInfo(body);
  return `<div class="news-rich-editor">
    <div class="news-rich-toolbar" role="toolbar" aria-label="正文格式工具">
      <select data-news-block aria-label="段落格式"><option value="p">正文</option><option value="h2">标题</option><option value="h3">小标题</option><option value="blockquote">引用</option></select>
      <span class="news-rich-tools">${tool('bold', '加粗', '<b>B</b>')}${tool('italic', '斜体', '<i>I</i>')}${tool('underline', '下划线', '<u>U</u>')}</span>
      <span class="news-rich-tools">${tool('insertUnorderedList', '无序列表', '• ≡')}${tool('insertOrderedList', '有序列表', '1. ≡')}</span>
      <span class="news-rich-tools">${tool('justifyLeft', '左对齐', '左')}${tool('justifyCenter', '居中', '中')}${tool('justifyRight', '右对齐', '右')}</span>
      <span class="news-rich-tools">${tool('link', '插入链接', '链接')}<button type="button" class="news-rich-tool news-rich-image-tool" data-news-command="image" ${uploading ? 'disabled' : ''}>插入图片</button><input type="file" data-news-inline-image accept="image/png,image/jpeg,image/webp" multiple hidden></span>
      <span class="news-rich-tools">${tool('removeFormat', '清除格式', '清格式')}${tool('undo', '撤销', '↶')}${tool('redo', '重做', '↷')}</span>
    </div>
    <div class="news-rich-link" data-news-link-panel hidden><label>链接地址<input type="url" data-news-link-url placeholder="https://" aria-label="链接地址"></label><button type="button" class="button primary" data-news-command="apply-link">插入</button><button type="button" class="button outline" data-news-command="cancel-link">取消</button></div>
    <div id="news-body-editor" class="news-rich-body news-rich-content" data-news-field="body" contenteditable="${!uploading}" role="textbox" aria-multiline="true" aria-required="true" aria-labelledby="news-body-label" aria-describedby="news-body-hint" data-placeholder="请输入正文，可在光标位置插入图片，与文字一起排版。">${sanitizeNewsHtml(body)}</div>
    <div class="news-rich-status"><span>图文一起编辑，图片插入到光标位置</span><span data-news-body-count>${info.text.length} / ${maxNewsText} 字 · ${info.imageCount} / ${maxNewsImages} 张图片</span></div>
  </div>`;
}
