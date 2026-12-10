import { activities, activityThemeTypes, aiDramaTarget, aiDramaVideos, bannerImages, collections, currentStudent, enrolledActivitiesPath, home, searchPlaceholder, tabPages } from './demo-data.js';
import { visible } from './config.js';
import { liveBannerAds } from './banner-ads.js';
import { formatRegistrationPeriod, recommendedActivities, sortActivitiesByDeadline } from './activity-content.js';
import { loadPushedOrganizationRecords } from './organization-content.js';
import { publishedNewsRecords } from './news-content.js';
import { sanitizeNewsHtml } from './news-richtext.js';
import { entranceIcon, escapeHtml as e, icon, link } from './ui.js';

const hues = ['green', 'gold', 'blue', 'violet'];
const activityThemeStyles = { 春假专题: 'spring', 市外研学: 'outbound', 精品路线: 'featured' };

function withOrigin(target, origin) {
  return link(target + '?from=' + encodeURIComponent(origin));
}

function image(src, className = '') {
  return `<img class="${className}" src="${e(src)}" alt="">`;
}

function bottomNav(config, path) {
  return `<nav class="mini-tabs" aria-label="小程序底部导航">
    ${visible(config.tabs).map(tab => `<a class="${path === tab.target ? 'selected' : ''}"
    href="${link(tab.target)}" ${path === tab.target ? 'aria-current="page"' : ''}>${icon(tab.icon)}<span>${e(tab.name)}</span></a>`).join('')}
  </nav>`;
}

function miniHeader(title, back, isHome) {
  return `<div class="mini-header ${isHome ? 'mini-home-header' : ''}">
    <div class="mini-status" aria-hidden="true"><span>9:41</span><span>${icon('reception-4')}${icon('wifi')}${icon('battery-full')}</span></div>
    <div class="mini-navline">
      ${back ? `<a class="mini-back" href="${link(back)}" aria-label="返回">${icon('chevron-left')}</a>` : ''}
      ${isHome ? `<div class="mini-student" role="group" aria-label="学生信息">
        <img class="mini-student-avatar" src="${e(currentStudent.avatar)}" alt="学生头像" width="32" height="32">
        <span class="mini-student-info">
          <strong title="${e(currentStudent.name)}">${e(currentStudent.name)}</strong>
          <span title="${e(currentStudent.grade)} · ${e(currentStudent.className)}">${e(currentStudent.grade)} · ${e(currentStudent.className)}</span>
        </span>
      </div>` : `<strong>${e(title)}</strong>`}
      <span class="wechat-capsule" aria-hidden="true">${icon('three-dots')}<i></i>${icon('circle-fill')}</span>
    </div>
  </div>`;
}

export function homepageBanners(config) {
  return liveBannerAds() ?? visible(config.banners);
}

function bannerMarkup(banners, index) {
  if (!banners.length) return '';
  index %= banners.length;
  const current = banners[index];
  const photo = bannerImages.find(item => item.id === current.image);
  const uploaded = !!current.imageUrl;
  return `<section class="mini-carousel" aria-label="头部banner" aria-roledescription="轮播广告">
    <div class="mini-banner${uploaded ? ' uploaded-banner' : ''}" data-banner="${e(current.id)}" role="img" aria-label="${e(current.name || current.title)}">
      ${image(uploaded ? current.imageUrl : photo.src)}
      ${uploaded ? '' : `<span class="mini-banner-copy"><strong>${e(current.title)}</strong><span>${e(current.subtitle)}</span></span>`}
    </div>
    ${banners.length > 1 ? `<div class="carousel-dots">${banners.map((_, dotIndex) => `
      <button type="button" data-slide="${dotIndex}" aria-label="查看第 ${dotIndex + 1} 张轮播图" aria-pressed="${dotIndex === index}"></button>`).join('')}</div>` : ''}
  </section>`;
}

export function updateCarousel(root, config, index, focus = false) {
  const container = root.querySelector('#mini-carousel');
  if (container) {
    container.innerHTML = bannerMarkup(homepageBanners(config), index);
    if (focus) container.querySelector('[data-slide="' + index + '"]')?.focus();
  }
}

function activityCard(item, origin) {
  const target = '/miniapp/activities/' + item.id;
  return `<a class="activity-card" href="${withOrigin(target, origin)}">
    <div class="activity-cover">${image(item.image)}
      ${activityThemeTypes.includes(item.themeType) ? `<span class="activity-type ${activityThemeStyles[item.themeType] || ''}" title="${e(item.themeType)}">${e(item.themeType)}</span>` : ''}
    </div>
    <div class="activity-copy">
      <strong>${e(item.title)}</strong>
      <div class="activity-support">
        <span class="activity-registration">报名日期：${e(formatRegistrationPeriod(item))}</span>
        <span class="activity-provider">服务机构 ${e(item.serviceProvider)}</span>
      </div>
      <div class="activity-stats"><span class="activity-price"><span>¥</span>${e(item.price)}</span></div>
    </div>${icon('chevron-right')}
  </a>`;
}

function broadcast() {
  const records = publishedNewsRecords().filter(item => item.type !== 'policy');
  if (!records.length) return '';
  const articles = records.map(item => `<span>${e(item.title)}</span>`).join('');
  return `<a class="mini-broadcast" href="#/miniapp/news" aria-label="研学之声，查看资讯列表">
    <span class="broadcast-label">${icon('megaphone')}<strong>研学之声</strong></span>
    <div class="broadcast-viewport"><div class="broadcast-track">
      <div class="broadcast-copy">${articles}</div><div class="broadcast-copy" aria-hidden="true">${articles}</div>
    </div></div>
    <span class="broadcast-more" aria-hidden="true">${icon('chevron-right')}</span>
  </a>`;
}

function dramaBanner() {
  return `<a class="drama-banner" href="${link(aiDramaTarget.value)}" aria-label="进入AI短剧专题">
    <span class="drama-copy"><strong>AI短剧</strong><span>把研学故事，拍成奇妙冒险</span><span class="drama-cta">进入专题 ${icon('arrow-right')}</span></span>
    <span class="drama-art" aria-hidden="true"><span class="drama-film drama-film-back"></span><span class="drama-film drama-film-front"><i class="drama-play"></i></span></span>
  </a>`;
}

function dramaVideoList() {
  return `<div class="mini-page drama-page">
    <div class="drama-list-source"><span>${icon('camera-video')}视频号内容</span><small>示例内容</small></div>
    <div class="drama-video-list">${aiDramaVideos.map(video => `<article class="drama-video-card" data-channel-video="${e(video.id)}">
      <button type="button" class="channel-video-cover" data-channel-preview="${e(video.id)}" aria-label="预览${e(video.title)}" aria-pressed="false">
        ${image(video.cover)}
        <span class="channel-play" aria-hidden="true">${icon('play-fill')}</span>
        <span class="channel-duration">${e(video.duration)}</span>
        <span class="channel-preview-state" role="status" hidden><span>${icon('camera-video')}</span><strong>视频号内嵌播放区</strong><small>当前为示例预览</small></span>
      </button>
      <div class="drama-video-info"><h2>${e(video.title)}</h2><p>${e(video.summary)}</p>
        <span class="channel-author">${icon('camera-video')}${e(video.channelName)}</span>
      </div>
    </article>`).join('')}</div>
  </div>`;
}

export function previewChannelVideo(root, id) {
  const selected = root.querySelector('[data-channel-preview="' + id + '"]');
  const open = selected?.getAttribute('aria-pressed') !== 'true';
  for (const button of root.querySelectorAll('[data-channel-preview]')) {
    const active = button === selected && open;
    button.setAttribute('aria-pressed', String(active));
    button.querySelector('.channel-preview-state').hidden = !active;
  }
}

function homePage(config, slide) {
  const entrances = visible(config.entrances);
  const recommendations = recommendedActivities();
  return `<div class="mini-home">
    <div id="mini-carousel">${bannerMarkup(homepageBanners(config), slide)}</div>
    ${broadcast()}
    ${entrances.length ? `<nav class="entrances" aria-label="活动快捷入口">${entrances.map((item, index) =>
      `<a href="${item.targetType === 'external' ? e(item.externalUrl.trim()) : link(item.target)}" ${item.targetType === 'external' ? 'target="_blank" rel="noopener noreferrer"' : ''}><span class="module-icon ${hues[index % hues.length]} ${item.iconImage ? 'has-image' : ''}">${entranceIcon(item)}</span><strong>${e(item.name)}</strong></a>`
    ).join('')}</nav>` : ''}
    <nav class="organization-shortcuts" aria-label="基地与机构入口">
      <a class="organization-shortcut bases" href="#/miniapp/bases">
        <span class="module-icon green">${icon('pin-map')}</span>
        <span class="organization-shortcut-copy"><strong>基地展示</strong><small>发现研学好去处</small></span>${icon('chevron-right')}
      </a>
      <a class="organization-shortcut institutions" href="#/miniapp/institutions">
        <span class="module-icon blue">${icon('building')}</span>
        <span class="organization-shortcut-copy"><strong>机构展示</strong><small>了解专业研学机构</small></span>${icon('chevron-right')}
      </a>
    </nav>
    ${dramaBanner()}
    ${recommendations.length ? `<section class="mini-section">
      <div class="mini-section-title"><h1>精选活动推荐</h1><a href="#/miniapp/activities">查看更多${icon('chevron-right')}</a></div>
      <div class="activity-list recommendation-grid">${recommendations.map(item => activityCard(item, home)).join('')}</div>
    </section>` : ''}
  </div>`;
}

function emptyState(symbol, title, description, href) {
  return `<div class="mini-empty"><span class="module-icon green">${icon(symbol)}</span><h2>${e(title)}</h2>
    <p>${e(description)}</p>${href ? `<a class="button outline" href="${link(href)}">返回活动首页</a>` : ''}</div>`;
}

function infoCard(item, key, collection) {
  const target = '/miniapp/' + key + '/' + item.id;
  if (collection.organizationList) {
    const hasRating = key === 'bases' && Number.isInteger(item.ratingStars) && item.ratingStars >= 1 && item.ratingStars <= 5;
    const rating = hasRating ? `<span class="base-rating" role="img" aria-label="基地评分：${item.ratingStars}星，满星5星">
      <span class="base-rating-stars" aria-hidden="true">${Array.from({ length: 5 }, (_, index) => icon(index < item.ratingStars ? 'star-fill' : 'star')).join('')}</span>
      <span aria-hidden="true">${item.ratingStars}星</span>
    </span>` : '';
    return `<a class="organization-card" href="${withOrigin(target, '/miniapp/' + key)}">
      <span class="organization-logo ${e(item.logoTone)}" role="img" aria-label="${e(item.title)}示例Logo">${icon(item.logoIcon)}<span>${e(item.logoText)}</span></span>
      <span class="organization-info"><strong>${e(item.title)}</strong>${rating}<span class="organization-region">${icon('geo-alt')}${e(item.region)}</span></span>
      ${icon('chevron-right')}
    </a>`;
  }
  const metadata = key === 'news' ? item.date : `${item.category} · ${item.location || item.date}`;
  return `<a class="info-card" href="${withOrigin(target, '/miniapp/' + key)}"><span class="module-icon ${key === 'policies' ? 'blue' : 'gold'}">${icon(collection.icon)}</span>
    <span><strong>${e(item.title)}</strong><span>${e(item.summary)}</span>
    <small>${e(metadata)}</small></span>${icon('chevron-right')}</a>`;
}

function collectionPage(key, collection) {
  const path = '/miniapp/' + key;
  const isActivityList = key === 'activities' || collection.activityList;
  const items = isActivityList ? sortActivitiesByDeadline(collection.items) : collection.items;
  return `<div class="mini-page"><div class="mini-page-head">
    <h1>${e(collection.title)}</h1>
    ${key === 'activities' ? `<a class="button outline enrolled-activities-link" href="${link(enrolledActivitiesPath)}">${icon('check-circle')}已报名活动</a>` : ''}
    ${collection.activityList ? `<a href="#/miniapp/search" aria-label="搜索研学活动" class="icon-button">${icon('search')}</a>` : ''}
  </div><div class="activity-list">${items.map(item => isActivityList ? activityCard(item, path) : infoCard(item, key, collection)).join('')}</div></div>`;
}

function enrolledActivitiesPage() {
  const enrolledIds = new Set(currentStudent.enrolledActivityIds);
  const items = sortActivitiesByDeadline(activities.filter(activity => enrolledIds.has(activity.id)));
  return `<div class="mini-page">
    <div class="mini-page-head"><h1>已报名活动</h1></div>
    ${items.length ? `<div class="activity-list">${items.map(activity => activityCard(activity, enrolledActivitiesPath)).join('')}</div>`
      : emptyState('check-circle', '暂无已报名活动', '报名成功的活动会显示在这里。')}
  </div>`;
}

function organizationDetail(item) {
  return `<article class="organization-detail">
    <img class="organization-cover" src="${e(item.cover)}" alt="${e(item.title)}封面">
    <div class="organization-detail-tabs" role="tablist" aria-label="机构基地详情">
      <button type="button" id="organization-intro-tab" role="tab" data-organization-tab="intro" aria-selected="true" aria-controls="organization-intro-panel">简介</button>
      <button type="button" id="organization-album-tab" role="tab" data-organization-tab="album" aria-selected="false" aria-controls="organization-album-panel" tabindex="-1">相册</button>
    </div>
    <section class="organization-detail-panel" id="organization-intro-panel" role="tabpanel" aria-labelledby="organization-intro-tab" tabindex="0">
      <h1>${e(item.title)}</h1>
      <p class="organization-region">${icon('geo-alt')}${e(item.region)}</p>
      <div class="organization-introduction">${item.introduction.split(/\n\s*\n|\n/).filter(part => part.trim()).map(part => `<p>${e(part)}</p>`).join('')}</div>
    </section>
    <section class="organization-detail-panel" id="organization-album-panel" role="tabpanel" aria-labelledby="organization-album-tab" tabindex="0" hidden>
      <div class="organization-album-collection organization-album">${item.albums.map(album => `<button type="button" class="organization-album-card" data-organization-album="${e(album.id)}">
        ${album.photos.length ? `<img src="${e(album.photos[0].src)}" alt="${e(album.name)}封面" loading="lazy">` : `<span class="organization-album-placeholder">${icon('collection')}</span>`}
        <strong>${e(album.name)}</strong><small>${album.photos.length} 张照片</small></button>`).join('')}</div>
      ${item.albums.length ? '' : '<p class="sample-note">暂无相册。</p>'}
      ${item.albums.map(album => `<div class="organization-album-content" data-album-id="${e(album.id)}" hidden><div class="organization-album-heading"><button type="button" data-organization-album-back>${icon('chevron-left')}返回相册</button><strong>${e(album.name)}</strong></div>
        <div class="organization-album">${album.photos.map(photo => `<figure><img src="${e(photo.src)}" alt="${e(photo.caption || album.name + '照片')}" loading="lazy"><figcaption>${e(photo.caption)}</figcaption></figure>`).join('')}</div>${album.photos.length ? '' : '<p class="sample-note">该相册暂无照片。</p>'}</div>`).join('')}
    </section>
  </article>`;
}

export function selectOrganizationAlbum(root, id) {
  const collection = root.querySelector('.organization-album-collection');
  if (!collection) return;
  collection.hidden = !!id;
  for (const content of root.querySelectorAll('.organization-album-content')) content.hidden = content.dataset.albumId !== id;
  if (id) root.querySelector('.organization-album-content:not([hidden]) [data-organization-album-back]')?.focus();
  else root.querySelector('[data-organization-album]')?.focus();
}

export function selectOrganizationTab(root, name) {
  for (const tab of root.querySelectorAll('[data-organization-tab]')) {
    const selected = tab.dataset.organizationTab === name;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    root.querySelector('#' + tab.getAttribute('aria-controls')).hidden = !selected;
  }
}

function articleDetail(item) {
  return `<article class="mini-page news-article">
    <header class="news-article-header">
      <h1>${e(item.title)}</h1>
      <div class="news-article-meta"><time datetime="${e(item.publishedAt.replace(' ', 'T'))}+08:00">发布时间 ${e(item.publishedAt)}</time><span>阅读 ${e(item.readCount)} 人</span></div>
    </header>
    <div class="news-article-body news-rich-content">
      ${item.summary ? `<p>${e(item.summary)}</p>` : ''}
      ${sanitizeNewsHtml(item.body)}
    </div>
  </article>`;
}

function detailPage(item, collection) {
  if (collection.organizationList) return organizationDetail(item);
  if (collection.articleList) return articleDetail(item);
  return `<div class="activity-detail-placeholder">${icon('window')}<p>延用现有页面展示方案</p></div>`;
}

function searchPage(query) {
  const matches = sortActivitiesByDeadline(activities.filter(item => [item.title, item.themeType, item.category, item.summary, ...item.keywords].join(' ').toLowerCase().includes(query.toLowerCase())));
  const origin = '/miniapp/search?q=' + encodeURIComponent(query);
  return `<div class="mini-page search-page">
    <form class="mini-search-form" id="mini-search" role="search">
      <label>${icon('search')}<input type="search" name="keyword" aria-label="活动关键词" placeholder="${e(searchPlaceholder)}" value="${e(query)}"></label>
      <button class="button primary" type="submit">搜索</button>
    </form>
    ${query ? matches.length ? `<h1 class="search-count">找到 ${matches.length} 项研学活动</h1><div class="activity-list">
      ${matches.map(item => activityCard(item, origin)).join('')}</div>`
      : emptyState('search', '未找到相关活动', '试试其他关键词。')
      : '<p class="mini-search-hint">输入感兴趣的主题，查找研学活动。</p>'}
  </div>`;
}

function allowedOrigin(value) {
  if (value === home || value === enrolledActivitiesPath || Object.keys(collections).some(key => value === '/miniapp/' + key) || value?.startsWith('/miniapp/search?q=')) return value;
  return '';
}

export function renderMini(root, { path, params, config, embedded, slide, adminReturn }) {
  const tab = tabPages.find(item => item.target === path);
  const [key, id] = path.split('/').slice(2);
  const sourceCollection = Object.hasOwn(collections, key) ? collections[key] : null;
  const collection = key === 'news' || key === 'policies' ? { ...sourceCollection, items: publishedNewsRecords(key === 'policies' ? 'policy' : undefined) }
    : sourceCollection?.organizationList ? { ...sourceCollection, items: loadPushedOrganizationRecords(key) } : sourceCollection;
  const item = id && collection?.items.find(record => record.id === id);
  const isHome = path === home;
  const isSearch = path === '/miniapp/search';
  let title = '活动';
  let back = '';
  let body = '';
  if (isHome) {
    body = homePage(config, slide);
  } else if (tab) {
    title = tab.name;
    body = `<div class="mini-page tab-placeholder">${emptyState(tab.icon, tab.name, '页面内容待设计。')}</div>`;
  } else if (isSearch) {
    title = '活动搜索';
    back = home;
    body = searchPage(params.get('q')?.trim() || '');
  } else if (path === enrolledActivitiesPath) {
    title = '已报名活动';
    back = '/miniapp/activities';
    body = enrolledActivitiesPage();
  } else if (path === aiDramaTarget.value) {
    title = aiDramaTarget.label;
    back = home;
    body = dramaVideoList();
  } else if (item) {
    title = collection.title + '详情';
    back = allowedOrigin(params.get('from')) || '/miniapp/' + key;
    body = detailPage(item, collection);
  } else if (collection && !id) {
    title = collection.title;
    back = home;
    body = collectionPage(key, collection);
  } else {
    title = '内容不可用';
    back = collection ? '/miniapp/' + key : home;
    body = emptyState('exclamation-circle', '内容不可用', '该内容可能已经移除。', home);
  }
  root.innerHTML = `<div class="mini-stage ${embedded ? 'embedded' : 'standalone'}">
    ${embedded ? '' : `<div class="demo-bar"><a href="${link(adminReturn)}">${icon('arrow-left')}返回运营端</a><strong>小程序预览</strong></div>`}
    <div class="mini-device">
      ${miniHeader(title, back, isHome)}
      <main class="mini-scroll" id="mini-content">${body}</main>
      ${tab ? bottomNav(config, path) : ''}
    </div>
  </div>`;
}
