import { demoInstitutionScores, demoStorageKey, organizations } from './demo-data.js';

export const organizationStorageKey = demoStorageKey + '-organization-content-v1';
export const institutionScoreStorageKey = demoStorageKey + '-institution-scores-v1';
export const organizationImageAccept = 'image/png,image/jpeg,image/webp';
export const maxAlbumPhotos = 20;
export const maxOrganizationAlbums = 20;
export const organizationPages = [
  { key: 'institutions', path: '/content-ops/miniapp/institutions', name: '机构展示', noun: '机构', category: '研学机构' },
  { key: 'bases', path: '/content-ops/miniapp/bases', name: '基地展示', noun: '基地', category: '研学基地' },
];
const bundledImages = new Set(organizations.flatMap(record => [record.cover, ...record.album.map(photo => photo.src)]));

export function organizationRoute(path) {
  const page = organizationPages.find(item => path === item.path || path.startsWith(item.path + '/'));
  if (!page) return null;
  if (path === page.path) return { page, mode: 'list' };
  try {
    const parts = path.slice(page.path.length + 1).split('/').map(decodeURIComponent);
    if (['edit', 'detail'].includes(parts[1]) && (parts.length === 2 || (parts.length === 4 && parts[2] === 'albums'))) {
      return { page, id: parts[0], mode: parts[1], albumId: parts[3] };
    }
  } catch { /* Invalid route identifiers are rendered as unavailable content. */ }
  return { page, mode: 'missing' };
}

export function organizationPath(page, id, mode, albumId) {
  return page.path + '/' + encodeURIComponent(id) + '/' + mode
    + (albumId ? '/albums/' + encodeURIComponent(albumId) : '');
}

function legacyAlbums(id, photos) {
  return photos.length ? [{ id: 'album-default-' + id, name: '默认相册', photos: structuredClone(photos) }] : [];
}

function validImage(value) {
  return bundledImages.has(value) || (typeof value === 'string' && value.length <= 600000
    && /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(value));
}

export function validateOrganizationContent(record) {
  if (!organizations.some(item => item.id === record?.id)) return { field: '', message: '该记录已不可用，请刷新后重试。' };
  if (record.pushedToMiniapp !== undefined && typeof record.pushedToMiniapp !== 'boolean') return { field: '', message: '推送状态不可用，请刷新后重试。' };
  if (!validImage(record.cover)) return { field: 'cover', message: '请上传有效的封面图片。' };
  if (typeof record.introduction !== 'string' || !record.introduction.trim() || record.introduction.length > 5000) {
    return { field: 'introduction', message: '请填写 1 至 5000 字的简介。' };
  }
  if (!Array.isArray(record.albums) || record.albums.length > maxOrganizationAlbums) return { field: 'albums', message: `最多创建 ${maxOrganizationAlbums} 个相册。` };
  const ids = new Set(), names = new Set();
  for (const album of record.albums) {
    if (typeof album?.id !== 'string' || !album.id || ids.has(album.id)) return { field: 'albums', message: '相册标识不可用，请重新创建相册。' };
    if (typeof album.name !== 'string' || !album.name.trim() || album.name.length > 40) return { field: 'albums', albumId: album.id, message: '请填写 1 至 40 字的相册名称。' };
    const name = album.name.trim().toLowerCase();
    if (names.has(name)) return { field: 'albums', albumId: album.id, message: '同一机构或基地的相册名称不能重复。' };
    ids.add(album.id); names.add(name);
    if (!Array.isArray(album.photos) || album.photos.length > maxAlbumPhotos) return { field: 'albums', albumId: album.id, message: `每个相册最多保留 ${maxAlbumPhotos} 张照片。` };
    if (album.photos.some(photo => !validImage(photo?.src) || typeof photo.caption !== 'string' || photo.caption.length > 60)) {
      return { field: 'albums', albumId: album.id, message: '相册照片或说明不可用，请重新上传，照片说明不超过 60 字。' };
    }
  }
  return null;
}

function savedOverrides() {
  try {
    const saved = JSON.parse(localStorage.getItem(organizationStorageKey));
    if ([1, 2].includes(saved?.version) && saved.records && !Array.isArray(saved.records) && typeof saved.records === 'object') return saved;
  } catch { /* Use bundled content when browser storage is unavailable. */ }
  return { version: 2, records: {} };
}

export function loadOrganizationRecords(kind) {
  const overrides = savedOverrides();
  const category = organizationPages.find(page => page.key === kind)?.category;
  return organizations.filter(record => !category || record.category === category).map(record => {
    const source = overrides.records[record.id];
    const saved = source && overrides.version === 1
      ? { ...source, albums: Array.isArray(source.album) ? legacyAlbums(record.id, source.album) : null } : source;
    const content = saved && !validateOrganizationContent({ ...saved, id: record.id }) ? saved : {
      cover: record.cover, introduction: [record.summary, record.body].filter(Boolean).join('\n\n'), albums: legacyAlbums(record.id, record.album),
    };
    return { ...record, educationBureau: record.educationBureau || record.location + '教育局',
      pushedToMiniapp: content.pushedToMiniapp ?? true,
      cover: content.cover, introduction: content.introduction, albums: structuredClone(content.albums),
      album: structuredClone(content.albums.flatMap(album => album.photos)) };
  });
}

export function loadPushedOrganizationRecords(kind) {
  const records = loadOrganizationRecords(kind).filter(record => record.pushedToMiniapp);
  if (kind !== 'institutions') return records;

  const scores = loadInstitutionScores();
  const score = ({ id }) => Number.isFinite(scores[id]) ? scores[id] : -Infinity;
  return records.sort((a, b) => (score(b) - score(a)) || 0);
}

function loadInstitutionScores() {
  try {
    const snapshot = JSON.parse(localStorage.getItem(institutionScoreStorageKey));
    if (snapshot && typeof snapshot === 'object' && !Array.isArray(snapshot)) return snapshot;
  } catch { /* Use the bundled scores if the prototype snapshot is unreadable. */ }
  return demoInstitutionScores;
}

function persistOrganizationRecord(record) {
  const error = validateOrganizationContent(record);
  if (error) return error;
  const saved = savedOverrides();
  const content = item => ({ pushedToMiniapp: item.pushedToMiniapp ?? true, cover: item.cover, introduction: item.introduction.trim(), albums: item.albums.map(album => ({
    id: album.id, name: album.name.trim(), photos: structuredClone(album.photos),
  })) });
  const records = Object.fromEntries(loadOrganizationRecords().filter(item => Object.hasOwn(saved.records, item.id)).map(item => [item.id, content(item)]));
  records[record.id] = content(record);
  try {
    localStorage.setItem(organizationStorageKey, JSON.stringify({ version: 2, records }));
    return null;
  } catch {
    return { field: '', message: '保存失败，请检查浏览器存储空间或站点存储设置，或减少相册图片后重试。' };
  }
}

export function saveOrganizationContent(record) {
  const latest = loadOrganizationRecords().find(item => item.id === record?.id);
  return persistOrganizationRecord({ ...record, pushedToMiniapp: latest?.pushedToMiniapp ?? true });
}

export function setOrganizationPush(id, enabled) {
  const record = loadOrganizationRecords().find(item => item.id === id);
  if (!record || typeof enabled !== 'boolean') return { field: '', message: '推送状态保存失败，请刷新后重试。' };
  return persistOrganizationRecord({ ...record, pushedToMiniapp: enabled });
}

export function validateOrganizationImage(file) {
  if (!organizationImageAccept.split(',').includes(file.type)) return '请上传 PNG、JPG 或 WebP 格式的图片。';
  if (file.size > 5 * 1024 * 1024) return '每张图片不能超过 5MB，请更换图片。';
  return '';
}

export async function readOrganizationImage(file) {
  const error = validateOrganizationImage(file);
  if (error) throw new Error(error);
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d');
    context.imageSmoothingQuality = 'high';
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    let image = canvas.toDataURL('image/webp', .85);
    if (image.length > 600000) image = canvas.toDataURL('image/webp', .6);
    if (!validImage(image)) throw new Error('Image too large');
    return image;
  } catch {
    throw new Error('图片无法读取或处理，请更换有效的图片文件。');
  } finally {
    bitmap?.close();
  }
}
