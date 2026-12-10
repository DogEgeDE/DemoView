import { bannerAdsPath } from './banner-ads.js';
import { entranceConfigPath } from './demo-data.js';
import { educationNewsPath, newsPath, newsRoute } from './news-content.js';
import { organizationRoute } from './organization-content.js';

const rule = (id, tag, title, content) => ({ id, tag, title, content, status: '已确认' });

// Page panels and the exported Markdown use this same set of rules.
export const lexueRuleGroups = {
  common: {
    title: '通用规则',
    rules: [
      rule('LX-C01', '交互规则', '运营配置入口', '小程序金刚区由“内容运营 → 小程序管理 → 金刚区配置”维护。Banner广告管理、机构展示、基地展示和研学之声沿用原页面地址，直接访问时面包屑保留“乐学张垣配置”归组。'),
    ],
  },
  educationNews: {
    title: '教育局研学之声',
    rules: [
      rule('ED-N01', '交互规则', '教育局端独立入口', '入口位于“教育局端 → 研学 → 研学之声”。新增、编辑、详情、取消和保存后均停留在教育局端，当前菜单与面包屑同步定位。'),
    ],
  },
  entrances: {
    title: '金刚区配置',
    rules: [
      rule('LX-E01', '业务流程逻辑', '维护入口并统一保存', '点击“新增入口”创建入口，编辑显示名称、上传图标，并按需调整显示和顺序。新增、编辑、重排、隐藏和删除均先修改草稿，点击“保存”且校验通过后统一生效。页面不提供小程序预览模块或预览按钮。'),
      rule('LX-E02', '交互规则', '顺序与居左展示', '从上到下为入口顺序，上移和下移按钮调整位置，首项不能上移、末项不能下移。保存后仅展示开启“显示”的入口，金刚区无整体白色背景卡片和边框，入口紧凑居左排列，新增入口按可用宽度自动换行。关闭显示会保留配置，删除则在保存后移除入口。'),
      rule('LX-E07', '业务流程逻辑', '活动专题读取创建时的主题类型', '金刚区选择春假专题、市外研学或精品路线列表时，分别按活动创建时填写的同名主题类型筛选。主题类型在原有七类基础上新增这三类，共十类；活动卡片标签也读取同一字段。活动主题在创建活动时维护。首页精选推荐自动读取本区域审批通过且已上架的活动。'),
    ],
  },
  ads: {
    title: 'Banner广告管理',
    rules: [
      rule('LX-A01', '交互规则', '列表筛选与管理入口', '列表可按广告名称和投放状态组合筛选，展示图片与名称、广告位、排序、展示周期、状态、开关及编辑、删除操作，不显示统计卡片。新增和编辑通过弹窗承载，删除须在确认弹窗中再次确认。'),
      rule('LX-A02', '业务流程逻辑', '新增与编辑广告', '填写头部Banner的广告名称，上传图片，设置排序、开始时间、结束时间及开启状态，再点击“保存”。校验成功后关闭弹窗并更新列表；取消、关闭或Esc退出不保存本次编辑。'),
      rule('LX-A04', '状态流转', '北京时间与投放状态', '展示周期按北京时间计算，包含开始时间、不包含结束时间，结束时间必须晚于开始时间。关闭时为“已关闭”；开启后，开始前为“待开始”，开始至结束前为“投放中”，到达结束时间为“已结束”。开启已结束广告不会延长周期，须重新编辑时间。'),
      rule('LX-A05', '交互规则', '头部Banner轮播和排序', '头部Banner允许同一时段开启多条广告，只展示当前处于投放中的记录，排序数字越小越靠前；相同排序按开始时间、记录标识确定顺序。多条有效广告每4秒轮播，支持圆点切换；单条仅展示该图片。首页头部展示高度为135px，仅展示内容，不显示跳转箭头，点击图片或文字不跳转。'),
      rule('LX-A07', '状态流转', '关闭广告与展示联动', '点击列表开关后立即保存。关闭后停止展示，开启后按原周期判断状态。操作失败时恢复原开关状态并提示。'),
      rule('LX-A10', '状态流转', '确认删除广告排期', '各投放状态均可删除。点击“删除”后弹窗展示广告名称并提示删除后停止投放且无法撤销，点击“确认删除”才移除该排期；取消、关闭或Esc退出保留记录。删除后立即从排期与小程序展示中移除，刷新不恢复；删除最后一条后隐藏头部Banner。删除失败时保留记录与确认弹窗供重试。其他页面已打开的旧编辑不能重新保存已删除排期。'),
    ],
  },
  organizationSource: {
    title: '机构与基地的数据来源',
    rules: [
      rule('LX-O01', '业务流程逻辑', '机构与基地的维护范围', '机构展示仅管理机构记录，基地展示仅管理基地记录；当前用于维护封面、简介和相册，不提供新增或删除机构、基地本身。Logo、名称、所在地区和归属教育局只读，详情与列表通过同一记录标识关联。'),
    ],
  },
  organizationList: {
    title: '机构展示与基地展示列表',
    rules: [
      rule('LX-OL01', '交互规则', '教育局分组与筛选', '列表按归属教育局分组，同一组教育局合并单元格。名称关键词与教育局下拉框可组合筛选，输入或选择后即时更新；“重置筛选”清空两个条件。机构和基地分别保留本次会话的筛选条件，无匹配记录时提示调整条件。'),
      rule('LX-OL02', '业务流程逻辑', '列表末列的编辑与详情', '列表末列“操作”仅提供“编辑”和“详情”，分别进入独立页面，不通过弹窗编辑。后台详情可查看已保存的封面、简介及相册，推送关闭不影响后台查看和维护。'),
    ],
  },
  organizationPush: {
    title: '推送到小程序',
    rules: [
      rule('LX-OP01', '状态流转', '推送开关即时生效', '列表“推送到小程序”Switch默认开启，点击立即保存，无需另外点击保存。关闭后保留后台内容，但从小程序机构或基地列表及聚合机构列表隐藏该记录，直接访问详情也显示不可用；重新开启恢复展示。'),
    ],
  },
  organizationEdit: {
    title: '机构与基地编辑',
    rules: [
      rule('LX-OE02', '业务流程逻辑', '先创建相册再管理照片', '编辑页先创建相册，随后进入该相册的独立“管理照片”页面上传；资料编辑页不直接上传散图。相册名称为1至40字，同一记录内去除首尾空白后不重名，英文比较不区分大小写；每条机构或基地最多20个相册，允许无相册或空相册。'),
      rule('LX-OE03', '状态流转', '整条记录保存与草稿保留', '同一记录的资料编辑页和各相册编辑页共享未保存草稿，页面间切换可继续编辑。任一编辑页点击“保存”会校验并保存该记录的封面、简介及全部相册，成功后留在当前页面。取消、返回列表、离开该记录或刷新会丢弃未保存修改，已保存内容保留。'),
    ],
  },
  albumEdit: {
    title: '机构与基地相册编辑',
    rules: [
      rule('LX-AE01', '业务流程逻辑', '相册内上传与修改', '进入已创建相册后，可修改相册名称、多选上传照片、填写照片说明或移除照片。“返回相册列表”回到该记录编辑页并保留草稿；页底“取消”返回机构或基地列表并放弃未保存修改。当前没有整本相册删除及照片手动排序操作。'),
      rule('LX-AE03', '交互规则', '照片顺序与删除生效', '新照片按选择顺序追加，首张照片作为相册封面；移除照片只修改草稿，保存后更新后台详情和小程序。相册页保存的是整条机构或基地记录，不仅是当前相册；若简介等其他字段不符合规则，也会阻止保存并提示返回资料编辑。'),
    ],
  },
  organizationDetail: {
    title: '机构与基地详情',
    rules: [
      rule('LX-OD01', '交互规则', '只读查看与编辑入口', '详情读取已保存内容，展示记录身份、封面、分段简介及相册列表，不显示当前未保存草稿。点击相册进入只读照片页，点击“编辑资料”进入该记录编辑页；“返回列表”回到原机构或基地列表。'),
      rule('LX-OD02', '业务流程逻辑', '小程序展示与内容迁移', '保存成功后小程序读取同一记录的封面、简介和相册，是否可见由推送开关控制。小程序详情顶部保留封面，通过“简介”“相册”切换；相册先显示列表，再进入查看照片。历史散图自动归入“默认相册”，原照片说明保留。'),
    ],
  },
  albumDetail: {
    title: '机构与基地相册详情',
    rules: [
      rule('LX-AD01', '交互规则', '只读查看单个相册', '只展示当前相册已保存的名称、照片与照片说明，空相册提供无照片提示，不在详情中上传、改名或删除。点击“返回相册列表”回到该记录详情，“编辑资料”进入当前相册的编辑页面。'),
    ],
  },
  newsList: {
    title: '研学之声列表',
    rules: [
      rule('LX-NL01', '交互规则', '列表查询与内容类型', '统一管理“资讯”“通知”“政策文件”，可按标题关键词、内容类型与发布状态组合筛选，筛选即时更新。后台按更新时间从新到旧排列，展示标题、类型、状态、发布时间、更新时间及操作；缩略图取正文第一张图片，无图片时使用占位图。'),
      rule('LX-NL02', '业务流程逻辑', '新增、编辑与详情入口', '“新增资讯”进入独立新建页，“编辑”和“详情”分别进入独立编辑及只读详情页。列表可直接发布草稿或已下架内容，但仍须通过正文等字段校验；不符合发布条件时提示原因并保留原状态。'),
      rule('LX-NL03', '状态流转', '发布、下架与确认删除', '已发布记录可下架，草稿和已下架记录可发布；已发布内容不提供直接删除，须先下架。草稿和已下架内容点击“删除”后，在当前行再次“确认删除”才移除，点击“取消”保留记录。删除后刷新不恢复。'),
    ],
  },
  newsPublish: {
    title: '研学之声发布与展示',
    rules: [
      rule('LX-NP01', '状态流转', '小程序只展示已发布内容', '草稿与已下架内容不进入小程序且不能直接打开文章详情；发布后进入研学之声列表，政策文件同时进入政策列表。资讯和通知同步首页广播，政策文件不进入广播；无可用资讯和通知时隐藏广播。下架即时移出上述展示，重新发布恢复。'),
    ],
  },
  newsEdit: {
    title: '研学之声新增与编辑',
    rules: [
      rule('LX-NE02', '交互规则', '正文使用富文本统一编辑', '文字与图片在同一正文编辑器排版，不提供独立正文配图或图片说明模块。工具栏支持正文、标题、小标题、引用、加粗、斜体、下划线、有序或无序列表、对齐、链接、清除格式以及撤销重做。可在正文中选中图片并删除。'),
      rule('LX-NE05', '状态流转', '不同状态对应的保存按钮', '新建内容可“保存草稿”或“发布”；草稿编辑后仍可保存草稿或发布；已下架内容“保存修改”仍保持已下架，点击发布才恢复展示；已发布内容通过“保存并发布”更新。成功保存后返回列表，取消、返回列表、离开编辑页或刷新会丢弃未保存修改。'),
    ],
  },
  newsDetail: {
    title: '研学之声后台详情',
    rules: [
      rule('LX-ND01', '交互规则', '后台详情可查看全部状态', '后台详情可查看草稿、已发布和已下架内容，展示状态、标题、类型、发布时间、阅读人数、摘要及正文，未发布时标明尚未发布。正文保留富文本格式与图文顺序；该页面仅预览，点击“编辑资讯”进入编辑页，不因查看而改变发布状态。'),
      rule('LX-ND02', '业务流程逻辑', '后台与小程序的可见性区别', '后台详情可查看不代表小程序可访问；小程序详情仅对已发布记录开放。后台与小程序均展示经过过滤的同一份正文，保留图片插入位置及标题、列表等格式。文章已删除时后台显示资讯不可用并提供返回列表。'),
    ],
  },
};

export const lexueRuleDocuments = [
  { title: '金刚区配置', path: entranceConfigPath, groups: ['entrances'] },
  { title: 'Banner广告管理', path: bannerAdsPath, groups: ['ads'] },
  ...['institutions', 'bases'].flatMap(key => {
    const title = key === 'institutions' ? '机构展示' : '基地展示', path = '/content-ops/miniapp/' + key;
    return [
      { title: title + '列表', path, groups: ['organizationList', 'organizationPush', 'organizationSource'] },
      { title: title + '编辑', path: path + '/:id/edit', groups: ['organizationEdit', 'organizationSource', 'organizationPush'] },
      { title: title + '相册编辑', path: path + '/:id/edit/albums/:albumId', groups: ['albumEdit', 'organizationEdit', 'organizationSource'] },
      { title: title + '详情', path: path + '/:id/detail', groups: ['organizationDetail', 'organizationSource', 'organizationPush'] },
      { title: title + '相册详情', path: path + '/:id/detail/albums/:albumId', groups: ['albumDetail', 'organizationDetail', 'organizationSource'] },
    ];
  }),
  { title: '研学之声列表', path: '/content-ops/miniapp/study-news', groups: ['newsList', 'newsPublish'] },
  { title: '新增研学之声', path: '/content-ops/miniapp/study-news/new', groups: ['newsEdit', 'newsPublish'] },
  { title: '编辑研学之声', path: '/content-ops/miniapp/study-news/:id/edit', groups: ['newsEdit', 'newsPublish'] },
  { title: '研学之声详情', path: '/content-ops/miniapp/study-news/:id/detail', groups: ['newsDetail', 'newsPublish'] },
  { title: '教育局研学之声列表', path: educationNewsPath, groups: ['educationNews', 'newsList', 'newsPublish'] },
  { title: '教育局新增研学之声', path: educationNewsPath + '/new', groups: ['educationNews', 'newsEdit', 'newsPublish'] },
  { title: '教育局编辑研学之声', path: educationNewsPath + '/:id/edit', groups: ['educationNews', 'newsEdit', 'newsPublish'] },
  { title: '教育局研学之声详情', path: educationNewsPath + '/:id/detail', groups: ['educationNews', 'newsDetail', 'newsPublish'] },
];

export function lexueBusinessRulesForRoute(path) {
  path = path.split('?')[0];
  let entry = lexueRuleDocuments.find(page => page.path === path);
  const organization = organizationRoute(path), news = newsRoute(path);
  if (organization) {
    const { page, mode, albumId } = organization;
    entry = mode === 'missing' ? { title: page.name + '内容不可用', groups: ['organizationSource'] }
      : lexueRuleDocuments.find(item => item.path === page.path + (mode === 'list' ? '' : '/:id/' + mode + (albumId ? '/albums/:albumId' : '')));
  } else if (news) {
    entry = news.mode === 'missing' ? null
      : lexueRuleDocuments.find(item => item.path === newsPath + (news.mode === 'list' ? '' : '/' + (news.mode === 'new' ? 'new' : ':id/' + news.mode)));
  }
  if (!entry) return null;
  const rules = [...entry.groups, 'common'].flatMap(key => lexueRuleGroups[key].rules);
  return { title: entry.title, rules: news?.basePath === educationNewsPath
    ? [...lexueRuleGroups.educationNews.rules, ...rules.filter(rule => rule.id !== 'LX-C01')] : rules };
}
