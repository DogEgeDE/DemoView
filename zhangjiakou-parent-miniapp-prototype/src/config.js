import {
  bannerImages, bannerTargets, demoStorageKey, entranceLayoutVersion, home, homeLayoutVersion, iconChoices,
  initialConfig, listTargets, tabLayoutVersion, tabTargets,
} from './demo-data.js';
import { isUploadedIcon } from './icon-upload.js';
import { validateExternalLink } from './external-link.js';

const targetOptions = { entrances: listTargets, banners: bannerTargets, tabs: tabTargets };

export function validateConfig(key, rows) {
  if (!Object.hasOwn(targetOptions, key)) return '该内容不支持单独配置。';
  if (!Array.isArray(rows)) return '配置格式不可用。';

  for (const [index, row] of rows.entries()) {
    const label = key === 'banners' ? row?.title : row?.name;
    const item = '第 ' + (index + 1) + ' 项';
    if (!row?.id || typeof row.visible !== 'boolean') return item + '的配置格式不可用。';
    if (typeof label !== 'string' || !label.trim()) return item + '缺少名称。';
    if (key === 'entrances' && !['internal', 'external'].includes(row.targetType ?? 'internal')) {
      return item + '的跳转类型不可用，请重新选择。';
    }
    if (key === 'entrances' && row.targetType === 'external') {
      const error = validateExternalLink(row.externalUrl);
      if (error) return item + '：' + error;
    } else if (!targetOptions[key].some(option => option.value === row.target)) return item + '的跳转目标不可用，请重新选择。';
    if (key === 'banners' && !bannerImages.some(image => image.id === row.image)) return item + '的轮播图片不可用。';
    if (key === 'entrances') {
      if (row.iconImage ? !isUploadedIcon(row.iconImage) : !Object.hasOwn(iconChoices, row.icon)) {
        return item + '请上传有效的入口图标。';
      }
    } else if (key !== 'banners' && !Object.hasOwn(iconChoices, row.icon)) return item + '的图标不可用。';
  }

  if (key === 'tabs') {
    const active = rows.find(row => row.id === 'activity');
    if (!active?.visible || active.target !== home) return '请保留「活动」作为可见的默认入口。';
    const visibleTargets = rows.filter(row => row.visible).map(row => row.target);
    if (new Set(visibleTargets).size !== visibleTargets.length) return '可见菜单项的目标页面不能重复。';
  }
  return '';
}

export function loadConfig() {
  const defaults = structuredClone(initialConfig);
  try {
    const saved = JSON.parse(localStorage.getItem(demoStorageKey));
    for (const key of Object.keys(defaults)) {
      let rows = saved?.[key];
      if (key === 'entrances' && saved?.entranceLayoutVersion !== entranceLayoutVersion && Array.isArray(rows)) {
        rows = rows.filter(row => initialConfig.entrances.some(entrance => entrance.id === row?.id));
      }
      const compatible = key === 'tabs'
        ? saved?.tabLayoutVersion === tabLayoutVersion
        : saved?.homeLayoutVersion === homeLayoutVersion;
      if (saved && compatible && !validateConfig(key, rows)) defaults[key] = rows;
    }
  } catch {
    // Use the bundled demo values if storage is unreadable.
  }
  return defaults;
}

export function applyModule(key, rows) {
  const validation = validateConfig(key, rows);
  if (validation) return validation;
  const latestConfig = loadConfig();
  latestConfig[key] = structuredClone(rows);
  try {
    localStorage.setItem(demoStorageKey, JSON.stringify({ ...latestConfig, homeLayoutVersion, entranceLayoutVersion, tabLayoutVersion }));
  } catch {
    return '演示配置保存失败，请检查浏览器存储空间或站点存储设置后重试。';
  }
  return '';
}

export const visible = rows => rows.filter(row => row.visible);
