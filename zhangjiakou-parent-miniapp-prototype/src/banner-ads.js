import { bannerTargets, demoStorageKey } from './demo-data.js';
import { validateExternalLink } from './external-link.js';

export const bannerAdsPath = '/content-ops/miniapp/banner-ads';
export const bannerAdsStorageKey = demoStorageKey + '-banner-ads-v1';
export const adStatuses = [
  { value: 'live', label: '投放中' }, { value: 'pending', label: '待开始' },
  { value: 'ended', label: '已结束' }, { value: 'disabled', label: '已关闭' },
];
export const bannerImageAccept = 'image/png,image/jpeg,image/webp';

export function scheduleTime(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return NaN;
  const time = Date.parse(value + ':00+08:00');
  if (!Number.isFinite(time) || new Date(time + 8 * 3600000).toISOString().slice(0, 16) !== value) return NaN;
  return time;
}

export function localSchedule(time = Date.now()) {
  return new Date(time + 8 * 3600000).toISOString().slice(0, 16);
}

export function isBannerImage(value) {
  return typeof value === 'string' && value.length <= 600000
    && /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(value);
}

export function validateBannerAd(ad) {
  const error = (field, message) => ({ field, message });
  if (!ad?.id || typeof ad.enabled !== 'boolean') return error('name', '广告数据不可用，请重新打开编辑。');
  if (typeof ad.name !== 'string' || !ad.name.trim() || ad.name.length > 60) return error('name', '请填写 1 至 60 字的广告名称。');
  if (ad.position !== 'header') return error('position', '仅支持头部Banner排期。');
  if (!isBannerImage(ad.imageUrl)) return error('image', '请上传有效的广告图片。');
  if (!['internal', 'external'].includes(ad.targetType)) return error('targetType', '请选择跳转类型。');
  if (ad.targetType === 'external') {
    const message = validateExternalLink(ad.externalUrl);
    if (message) return error('externalUrl', message);
  } else if (!bannerTargets.some(target => target.value === ad.target)) return error('target', '请选择有效的内部页面。');
  if (!Number.isInteger(ad.sort) || ad.sort < 0 || ad.sort > 9999) return error('sort', '排序必须为 0 至 9999 的整数。');
  if (!Number.isFinite(scheduleTime(ad.startsAt))) return error('startsAt', '请选择有效的展示开始时间。');
  if (!Number.isFinite(scheduleTime(ad.endsAt))) return error('endsAt', '请选择有效的展示结束时间。');
  if (scheduleTime(ad.endsAt) <= scheduleTime(ad.startsAt)) return error('endsAt', '展示结束时间必须晚于开始时间。');
  return null;
}

export function loadBannerAds() {
  try {
    const saved = JSON.parse(localStorage.getItem(bannerAdsStorageKey));
    if (Array.isArray(saved?.records) && Array.isArray(saved?.managedSlots)) {
      // Keep existing header schedules when reading storage shared with the retired slot.
      const records = saved.records.filter(ad => ad?.position !== 'operations');
      const managedSlots = saved.managedSlots.filter(slot => slot !== 'operations');
      if (records.every(ad => !validateBannerAd(ad))
        && new Set(records.map(ad => ad.id)).size === records.length
        && managedSlots.every(slot => slot === 'header')
        && records.every(ad => managedSlots.includes(ad.position))) return { records, managedSlots };
    }
  } catch { /* Fall back to the original homepage until ads are configured. */ }
  return { records: [], managedSlots: [] };
}

export function saveBannerAd(ad, { requireExisting = false } = {}) {
  const invalid = validateBannerAd(ad);
  if (invalid) return invalid;
  const saved = loadBannerAds();
  const index = saved.records.findIndex(record => record.id === ad.id);
  if (requireExisting && index < 0) return { field: '', message: '该广告排期已删除，请关闭编辑并刷新列表。' };
  const next = { ...ad, name: ad.name.trim(), externalUrl: ad.externalUrl?.trim() || '' };
  if (index < 0) saved.records.push(next);
  else saved.records[index] = next;
  if (!saved.managedSlots.includes(ad.position)) saved.managedSlots.push(ad.position);
  try {
    localStorage.setItem(bannerAdsStorageKey, JSON.stringify(saved));
    return null;
  } catch {
    return { field: '', message: '保存失败，请检查浏览器存储空间或站点存储设置后重试。' };
  }
}

export function deleteBannerAd(id) {
  const saved = loadBannerAds();
  const index = saved.records.findIndex(record => record.id === id);
  if (index < 0) return { field: '', message: '该广告排期已不存在，请取消后刷新列表。' };
  saved.records.splice(index, 1);
  try {
    // Keep managedSlots so deleting the last ad does not restore demo banners.
    localStorage.setItem(bannerAdsStorageKey, JSON.stringify(saved));
    return null;
  } catch {
    return { field: '', message: '删除失败，请检查浏览器存储空间或站点存储设置后重试。' };
  }
}

export function adStatus(ad, now = Date.now()) {
  if (!ad.enabled) return 'disabled';
  if (now < scheduleTime(ad.startsAt)) return 'pending';
  if (now >= scheduleTime(ad.endsAt)) return 'ended';
  return 'live';
}

export function liveBannerAds(schedule = loadBannerAds(), now = Date.now()) {
  if (!schedule.managedSlots.includes('header')) return null;
  return schedule.records.filter(ad => ad.position === 'header' && adStatus(ad, now) === 'live')
    .sort((a, b) => a.sort - b.sort || scheduleTime(a.startsAt) - scheduleTime(b.startsAt) || a.id.localeCompare(b.id));
}

export function nextAdTransition(schedule = loadBannerAds(), now = Date.now()) {
  const times = schedule.records.filter(ad => ad.enabled)
    .flatMap(ad => [scheduleTime(ad.startsAt), scheduleTime(ad.endsAt)]).filter(time => time > now);
  return times.length ? Math.min(...times) : null;
}

export async function readBannerImage(file) {
  if (!bannerImageAccept.split(',').includes(file.type)) throw new Error('请上传 PNG、JPG 或 WebP 格式的广告图片。');
  if (file.size > 5 * 1024 * 1024) throw new Error('广告图片不能超过 5MB，请更换图片。');
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
    const ratio = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
    canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
    const context = canvas.getContext('2d');
    context.imageSmoothingQuality = 'high';
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    let image = canvas.toDataURL('image/webp', .85);
    if (image.length > 600000) image = canvas.toDataURL('image/webp', .6);
    if (!isBannerImage(image)) throw new Error('Image too large');
    return image;
  } catch {
    throw new Error('图片无法处理，请使用有效且大小适中的广告图片。');
  } finally {
    bitmap?.close();
  }
}
