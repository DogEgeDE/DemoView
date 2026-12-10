import { aiDramaVideos, demoStorageKey } from './demo-data.js';

export const channelVideosPath = '/content-ops/channel-videos';
export const channelVideosStorageKey = demoStorageKey + '-channel-videos-v1';
export const channelVideoSelectionKey = channelVideosStorageKey + '-selection';
export const videoChannels = [
  { id: 'zhangjiakou-study', name: '张家口研学', note: '演示视频号' },
  { id: 'zhangbei-study', name: '张北草原研学', note: '演示视频号' },
  { id: 'chongli-study', name: '崇礼自然课堂', note: '演示视频号' },
];
export const channelsAssistantUrl = 'https://channels.weixin.qq.com/';
export const feedIdGuideUrl = 'https://developers.weixin.qq.com/miniprogram/dev/framework/open-ability/channels-activity.html';

function initialRecords() {
  return aiDramaVideos.map((video, index) => ({
    id: 'channel-demo-' + video.id, channelId: index < 4 ? videoChannels[0].id : videoChannels[1].id,
    name: video.title, description: video.summary, feedId: 'demo-feed-' + video.id, status: 'published',
    createdAt: '2026-12-09T01:' + String(30 - index).padStart(2, '0') + ':00.000Z', isDemo: true,
  }));
}

export function validateChannelVideo(record, { requireDescription = true } = {}) {
  if (!record?.id || !videoChannels.some(channel => channel.id === record.channelId)) return { field: '', message: '请选择有效的视频号后再添加。' };
  if (typeof record.name !== 'string' || !record.name.trim() || record.name.trim().length > 100) return { field: 'name', message: '请填写 1 至 100 字的视频名称。' };
  if (typeof record.description !== 'string' || record.description.trim().length > 500 || (requireDescription && !record.description.trim())) {
    return { field: 'description', message: '请填写 1 至 500 字的视频简介。' };
  }
  const feedId = typeof record.feedId === 'string' ? record.feedId.trim() : '';
  if (!feedId || feedId.length > 512 || /\s|[<>]/.test(feedId) || /^[a-z][a-z\d+.-]*:\/\//i.test(feedId)) {
    return { field: 'feedId', message: '请填写完整的 feedId，不能包含空格、换行或视频链接，最多 512 字符。' };
  }
  if (!Number.isFinite(Date.parse(record.createdAt))) return { field: '', message: '添加时间不可用，请重新打开表单。' };
  if (typeof record.isDemo !== 'boolean') return { field: '', message: '视频记录不可用，请重新打开表单。' };
  if (!['published', 'offline'].includes(record.status)) return { field: '', message: '视频上下架状态不可用，请刷新列表。' };
  return null;
}

export function loadChannelVideos(channelId) {
  let records = initialRecords();
  try {
    const saved = JSON.parse(localStorage.getItem(channelVideosStorageKey));
    if ([1, 2, 3].includes(saved?.version) && Array.isArray(saved.records)) {
      const compatible = saved.records.map(record => record && ({ ...record, description: record.description ?? '', status: record.status ?? 'published' }));
      if (compatible.every(record => !validateChannelVideo(record, { requireDescription: false }))
        && new Set(compatible.map(record => record.id)).size === compatible.length
        && new Set(compatible.map(record => record.feedId)).size === compatible.length) records = compatible;
    }
  } catch { /* No saved content: display clearly marked demo records. */ }
  return records.filter(record => !channelId || record.channelId === channelId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || a.id.localeCompare(b.id));
}

function persistChannelVideos(records) {
  try {
    localStorage.setItem(channelVideosStorageKey, JSON.stringify({ version: 3, records }));
    return null;
  } catch {
    return { field: '', message: '保存失败，请检查浏览器存储空间或站点存储设置后重试。' };
  }
}

export function addChannelVideo(record) {
  record = { ...record, name: typeof record?.name === 'string' ? record.name.trim() : record?.name,
    description: typeof record?.description === 'string' ? record.description.trim() : record?.description,
    feedId: typeof record?.feedId === 'string' ? record.feedId.trim() : record?.feedId, isDemo: false, status: 'offline' };
  const error = validateChannelVideo(record);
  if (error) return error;
  const records = loadChannelVideos();
  const duplicate = records.find(item => item.feedId === record.feedId);
  if (duplicate) return { field: 'feedId', message: duplicate.channelId === record.channelId
    ? '该视频号已添加此 feedId，请勿重复添加。'
    : `此 feedId 已添加在“${videoChannels.find(channel => channel.id === duplicate.channelId).name}”下，请核对视频归属。` };
  if (records.some(item => item.id === record.id)) return { field: '', message: '该视频已保存，请返回列表查看。' };
  return persistChannelVideos([...records, record]);
}

export function setChannelVideoStatus(id, channelId, status) {
  if (!['published', 'offline'].includes(status)) return { field: '', message: '请选择有效的上下架状态。' };
  const records = loadChannelVideos();
  const index = records.findIndex(record => record.id === id && record.channelId === channelId);
  if (index < 0) return { field: '', message: '该视频已不可用，请刷新列表后重试。' };
  records[index] = { ...records[index], status };
  return persistChannelVideos(records);
}

export function loadSelectedVideoChannel() {
  try {
    const id = localStorage.getItem(channelVideoSelectionKey);
    if (videoChannels.some(channel => channel.id === id)) return id;
  } catch { /* Keep the default channel when preference storage is unavailable. */ }
  return videoChannels[0].id;
}

export const channelVideoBusinessRules = {
  title: '视频号内容管理',
  rules: [
    { id: 'VC-01', tag: '业务流程逻辑', title: '先选择视频号再添加', status: '已确认', content: '选择视频号后，列表只显示该视频号已添加的记录，可按视频名称或feedId搜索。添加表单锁定所属视频号，需要填写视频名称、视频简介和视频唯一标识feedId，保存成功后加入所选视频号列表，简介显示在视频名称下方。历史未填写简介的记录继续保留并显示“暂无简介”。' },
    { id: 'VC-02', tag: '约束条件', title: '字段及重复校验', status: '原型演示', content: '视频名称必填，最多100字；视频简介必填，为1至500字的多行文字，不接受纯空白，保存时去掉首尾空白并保留正文换行；feedId必填，保留完整字符与原始大小写，不转为数值，最多512字符，不接受空格、换行或整段链接。已添加的feedId不能重复添加，若已归属另一视频号会提示核对归属。' },
    { id: 'VC-03', tag: '业务流程逻辑', title: '获取feedId', status: '已确认', content: '使用所选视频号的管理员微信登录视频号助手，在“动态管理”中找到已发表的视频，复制该视频对应的feedId。feedId与视频号ID、分享链接及feed-token不同。表单附有操作步骤及微信官方指引链接。' },
    { id: 'VC-04', tag: '交互规则', title: '取消与保存失败', status: '已确认', content: '取消、关闭或Esc退出不添加视频。校验失败保留输入并定位问题字段；保存失败保留表单供重试。复制按钮复制对应视频的完整feedId，复制失败可手动选取文本。' },
    { id: 'VC-05', tag: '数据隔离', title: '当前演示范围', status: '原型演示', content: '当前视频号和初始视频为明确标注的演示数据，列表展示本地管理记录，不表示已从微信拉取全部视频或完成授权。新增内容保存在当前浏览器同站点，刷新后保留，其他视频号记录不受影响。此入口暂不改变小程序现有AI短剧展示。' },
    { id: 'VC-06', tag: '权限控制', title: '正式视频号接入', status: '待确认', content: '真实视频号来源、账号授权和微信视频列表同步接口待接入。保存feedId不等于已经验证归属或可播放；正式使用时需核验授权及视频状态。同主体内嵌使用finder-user-name和feed-id，非同主体内嵌按微信官方能力使用feed-token。' },
    { id: 'VC-07', tag: '状态流转', title: '视频上下架', status: '已确认', content: '列表展示“已上架”“已下架”状态，操作列提供对应的“下架”或“上架”按钮，点击即时保存，无需另外提交。新添加视频默认已下架，可在列表手动上架；旧版无状态的记录和初始示例默认已上架。下架保留名称、简介、feedId及所属视频号，仍在后台列表显示，可再次上架。状态变更失败保留原状态，刷新和同站点其他列表保留最新状态。当前仅管理本地内容状态，不操作微信源视频或改变尚未接入该清单的小程序AI短剧。' },
  ],
};
