import { demoStorageKey, policies, studyNews } from './demo-data.js';
import { maxNewsImages, maxNewsText, newsBodyInfo, normalizeNewsRecord } from './news-richtext.js';

export const newsPath = '/content-ops/miniapp/study-news';
export const educationNewsPath = '/education/research/study-news';
export const newsStorageKey = demoStorageKey + '-study-news-v1';
export const newsTypes = [
  { value: 'news', label: '资讯' }, { value: 'notice', label: '通知' }, { value: 'policy', label: '政策文件' },
];
export const newsStatuses = [
  { value: 'draft', label: '草稿' }, { value: 'published', label: '已发布' }, { value: 'offline', label: '已下架' },
];
export const newsTypeName = type => newsTypes.find(item => item.value === type)?.label || '';

export function newsRoute(path) {
  const basePath = [newsPath, educationNewsPath].find(base => path === base || path.startsWith(base + '/'));
  if (!basePath) return null;
  if (path === basePath) return { mode: 'list', basePath };
  if (path === basePath + '/new') return { mode: 'new', basePath };
  try {
    const [id, mode, extra] = path.slice(basePath.length + 1).split('/').map(decodeURIComponent);
    if (id && ['edit', 'detail'].includes(mode) && extra === undefined) return { id, mode, basePath };
  } catch { /* Render an unavailable page for malformed identifiers. */ }
  return { mode: 'missing', basePath };
}

export const newsRecordPath = (id, mode = 'edit', basePath = newsPath) => basePath + '/' + encodeURIComponent(id) + '/' + mode;
export const newsLocalTime = (now = Date.now()) => new Date(now + 8 * 3600000).toISOString().slice(0, 16).replace('T', ' ');

export function validateNewsRecord(record, publish = false) {
  const error = (field, message) => ({ field, message });
  if (!record?.id || !newsStatuses.some(status => status.value === record.status)) return error('', '资讯记录不可用，请返回列表重试。');
  if (typeof record.title !== 'string' || !record.title.trim() || record.title.length > 100) return error('title', '请填写 1 至 100 字的标题。');
  if (!newsTypes.some(type => type.value === record.type)) return error('type', '请选择内容类型。');
  if (typeof record.summary !== 'string' || record.summary.length > 300) return error('summary', '摘要不能超过 300 字。');
  if (typeof record.body !== 'string' || record.bodyFormat !== 'html') return error('body', '正文内容不可用，请重新编辑。');
  const body = newsBodyInfo(record.body);
  if (body.text.length > maxNewsText) return error('body', `正文不能超过 ${maxNewsText} 字。`);
  if (body.imageCount > maxNewsImages) return error('body', `正文最多插入 ${maxNewsImages} 张图片。`);
  if (publish && !body.hasContent) return error('body', '请填写正文后再发布。');
  if (!Number.isInteger(record.revision) || record.revision < 0 || !Number.isInteger(record.readCount) || record.readCount < 0) return error('', '资讯数据不可用，请返回列表重试。');
  if (typeof record.updatedAt !== 'string' || !Number.isFinite(Date.parse(record.updatedAt))) return error('', '更新时间不可用。');
  if (typeof record.publishedAt !== 'string' || (record.publishedAt && !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(record.publishedAt))) return error('', '发布时间不可用。');
  if (record.status === 'published' && !record.publishedAt) return error('', '已发布资讯缺少发布时间。');
  return null;
}

function initialRecords() {
  return [...studyNews.map(item => ({ ...item, type: item.category === '通知' ? 'notice' : 'news' })),
    ...policies.map(item => ({ ...item, type: 'policy' }))].map(item => normalizeNewsRecord({ ...item, status: 'published', revision: 1,
      updatedAt: new Date(item.publishedAt.replace(' ', 'T') + ':00+08:00').toISOString() }));
}

export function loadNewsRecords() {
  try {
    const saved = JSON.parse(localStorage.getItem(newsStorageKey));
    if ([1, 2].includes(saved?.version) && Array.isArray(saved.records)) {
      const records = saved.records.map(normalizeNewsRecord);
      if (records.every(record => !validateNewsRecord(record, record?.status === 'published'))
        && new Set(records.map(record => record.id)).size === records.length) return records;
    }
  } catch { /* Use bundled published articles until content is saved. */ }
  return initialRecords();
}

function persist(records) {
  try {
    localStorage.setItem(newsStorageKey, JSON.stringify({ version: 2, records }));
    return null;
  } catch {
    return { field: '', message: '保存失败，请检查浏览器存储空间或站点存储设置后重试。' };
  }
}

export function saveNewsRecord(record, publish = false) {
  record = normalizeNewsRecord(record);
  const invalid = validateNewsRecord(record, publish);
  if (invalid) return { error: invalid };
  const records = loadNewsRecords(), index = records.findIndex(item => item.id === record.id);
  const latest = records[index];
  if ((latest && latest.revision !== record.revision) || (!latest && record.revision > 0)) {
    return { error: { field: '', message: '该资讯已在其他页面修改或删除，请返回列表后重新编辑。' } };
  }
  if (latest?.status === 'published' && !publish) return { error: { field: '', message: '该资讯已发布，请使用「保存并发布」更新。' } };
  const next = { ...record, title: record.title.trim(), summary: record.summary.trim(), body: record.body.trim(),
    category: newsTypeName(record.type),
    status: publish ? 'published' : latest?.status || 'draft',
    publishedAt: publish && latest?.status !== 'published' ? newsLocalTime() : latest?.publishedAt || '',
    updatedAt: new Date().toISOString(), revision: (latest?.revision || 0) + 1,
  };
  next.date = next.publishedAt.slice(0, 10);
  if (index < 0) records.push(next); else records[index] = next;
  const error = persist(records);
  return error ? { error } : { record: next };
}

export function changeNewsStatus(id, action) {
  const records = loadNewsRecords(), index = records.findIndex(item => item.id === id), record = records[index];
  if (!record) return { field: '', message: '该资讯已不可用，请刷新列表。' };
  if (action === 'publish') return saveNewsRecord(record, true).error || null;
  if (action === 'offline' && record.status === 'published') {
    records[index] = { ...record, status: 'offline', updatedAt: new Date().toISOString(), revision: record.revision + 1 };
  } else if (action === 'delete' && record.status !== 'published') records.splice(index, 1);
  else return { field: '', message: '当前状态不能执行此操作，请刷新后重试。' };
  return persist(records);
}

export function publishedNewsRecords(type) {
  return loadNewsRecords().filter(record => record.status === 'published' && (!type || record.type === type))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id));
}
