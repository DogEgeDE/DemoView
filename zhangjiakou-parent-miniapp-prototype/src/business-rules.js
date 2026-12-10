import { activityThemeTypes, collections } from './demo-data.js';
import { publishedNewsRecords } from './news-content.js';
import { lexueBusinessRulesForRoute } from './lexue-business-rules.js';
import { profileBusinessRulesForRoute } from './profile-business-rules.js';
import { channelVideoBusinessRules, channelVideosPath } from './channel-videos.js';

export const businessRulePages = {
  home: {
    title: '活动首页',
    rules: [
      {
        id: 'BR-01', tag: '业务流程逻辑', title: '首页模块顺序', status: '已确认',
        content: '活动首页左上角展示学生头像、学生姓名和年级班级。下方自上而下展示头部Banner、研学之声广播、金刚区、基地与机构入口卡片、AI短剧Banner、精选活动推荐。底部导航初始为活动、作品、我的、消息。',
      },
      {
        id: 'BR-02', tag: '交互规则', title: '首页与快捷入口', status: '已确认',
        content: '活动首页顶部不展示搜索框，学生信息下方直接展示头部Banner，研学之声广播紧接其下。金刚区初始仅保留春假专题和精品路线，移除整体白色背景卡片和边框，两个入口紧凑居左排列。基地展示与机构展示位于金刚区下方、AI短剧Banner上方，分别以并排的小卡片进入对应列表。研学之声通过广播入口进入，AI短剧通过专题Banner进入。',
      },
      {
        id: 'BR-03', tag: '状态流转', title: '运营配置生效', status: '已确认',
        content: '金刚区沿用运营管理端“内容运营 → 小程序管理 → 金刚区配置”。保存后，小程序按生效配置展示入口名称、图标、顺序和显示状态。',
      },
      {
        id: 'BR-05', tag: '状态流转', title: '头部Banner展示', status: '已确认',
        content: '头部Banner高度为135px，仅展示广告内容，点击图片或文字不跳转，也不显示跳转箭头。多幅广告每四秒轮播，也可通过圆点切换。运营保存该广告位排期后，按已开启且处于展示周期内的广告及排序展示；没有符合条件的排期时隐藏该广告位。',
      },
      {
        id: 'BR-07', tag: '交互规则', title: '研学之声广播', status: '已确认',
        content: '广播内容取自运营端研学之声已发布的资讯与通知，自右向左循环滚动；草稿、已下架内容和政策文件不进入广播。整个广播区域为统一入口，点击研学之声标签、滚动标题、箭头或区域留白均进入资讯列表，再从列表选择文章进入详情。资讯列表可返回活动首页。',
      },
      {
        id: 'BR-08', tag: '业务流程逻辑', title: '精选活动推荐', status: '已确认',
        content: '自动读取归属本区域、审批已通过且已上架的活动，三项条件须同时满足，无需运营端单独配置。其他区域、未通过审批或未上架的活动不进入推荐结果；活动不再满足条件时从推荐结果移除。推荐按报名截止剩余天数从少到多排列。活动以双列卡片展示，单数时最后一张靠左。点击卡片进入同一条活动详情，点击“查看更多”进入全部活动列表。',
      },
      {
        id: 'BR-09', tag: '交互规则', title: '底部页面切换', status: '已确认',
        content: '底部导航初始依次为活动、作品、我的、消息，点击后切换页面并高亮当前项。活动为默认可达入口，导航展示读取运营管理端的菜单配置。',
      },
    ],
  },
  activities: {
    title: '活动列表与卡片',
    rules: [
      {
        id: 'BR-10', tag: '业务流程逻辑', title: '活动记录共用', status: '已确认',
        content: '活动列表、首页推荐、春假专题、精品路线和搜索结果使用同一批活动记录。点击任一入口的活动卡片，按活动标识打开对应详情。',
      },
      {
        id: 'BR-11', tag: '交互规则', title: '卡片展示信息', status: '已确认',
        content: '卡片包含活动封面、名称、价格、报名日期及服务机构名称。报名日期使用浅色标签，按“x月x日至x月x日”展示报名起止日期；不展示出行天数和已报名人数。服务机构使用辅助文字。封面右上角标签读取创建活动时填写的主题类型，新增主题显示为春假专题、市外研学或精品路线；原有七类主题显示对应名称。首页推荐使用每行两张卡片。',
      },
      {
        id: 'BR-39', tag: '业务流程逻辑', title: '报名截止越近越靠前', status: '已确认',
        content: '首页精选活动推荐、全部活动列表、春假专题、精品路线、市外研学及活动搜索结果统一按报名截止剩余天数升序展示，剩余时间越少越靠前。先按各页面已有范围和主题或关键词筛选，再按活动报名结束日期排序，无需运营手动排序。',
      },
      {
        id: 'BR-35', tag: '约束条件', title: '主题类型扩展为十类', status: '已确认',
        content: `创建活动时的主题类型保留原有七类并追加三类，完整选项依次为：${activityThemeTypes.join('、')}。新增主题与原有主题属于同一字段、同一级选项。`,
      },
      {
        id: 'BR-36', tag: '业务流程逻辑', title: '标签与专题筛选共用活动主题', status: '已确认',
        content: '首页推荐卡片和活动列表读取创建活动时填写的主题类型，金刚区专题按同一字段筛选：春假专题对应春假专题，市外研学对应市外研学，精品路线对应精品路线。活动标签与专题归属由活动主题提供，无需另外维护标签或推荐标记。首页推荐仍自动读取本区域内审批通过且已上架的活动，十类主题均可进入符合条件的推荐结果；市外研学主题不改变活动归属区域。',
      },
    ],
  },
  enrolledActivities: {
    title: '已报名活动',
    rules: [
      {
        id: 'BR-42', tag: '业务流程逻辑', title: '查看已报名活动', status: '已确认',
        content: '从活动首页点击“查看更多”进入全部活动列表，再点击“已报名活动”查看当前学生已报名的活动。点击卡片进入对应活动详情，从详情返回时回到已报名活动列表。没有报名记录时显示“暂无已报名活动”。',
      },
    ],
  },
  spring: {
    title: '春假专题',
    rules: [
      {
        id: 'BR-14', tag: '约束条件', title: '按春假专题主题筛选', status: '已确认',
        content: '春假专题列表读取创建活动时填写的主题类型，仅展示主题类型为“春假专题”的记录。点击卡片进入活动详情，返回时回到春假专题。',
      },
    ],
  },
  routes: {
    title: '精品路线',
    rules: [
      {
        id: 'BR-15', tag: '约束条件', title: '按精品路线主题筛选', status: '已确认',
        content: '精品路线列表读取创建活动时填写的主题类型，仅展示主题类型为“精品路线”的记录。点击卡片进入活动详情，返回时回到精品路线。',
      },
    ],
  },
  outbound: {
    title: '市外研学',
    rules: [
      {
        id: 'BR-37', tag: '约束条件', title: '按市外研学主题筛选', status: '已确认',
        content: '市外研学列表读取创建活动时填写的主题类型，仅展示主题类型为“市外研学”的记录，不根据目的地文字推断主题。点击活动进入详情，返回时回到来源列表。',
      },
    ],
  },
  activityDetail: {
    title: '活动详情',
    rules: [
      {
        id: 'BR-16', tag: '交互规则', title: '活动详情占位展示', status: '已确认',
        content: '活动详情统一使用占位页面，正文展示占位图标和“延用现有页面展示方案”。首页推荐、活动列表、专题和搜索结果均进入该占位页面，保留当前活动地址及顶部返回入口，返回时回到进入详情的来源页面。',
      },
    ],
  },
  organizations: {
    title: '机构与基地列表',
    rules: [
      {
        id: 'BR-19', tag: '业务流程逻辑', title: '数据由运营管理端配置', status: '已确认',
        content: '基地展示与机构展示的数据来源于运营管理端配置。Logo、名称、所在地区、封面、简介和相册均以对应的配置记录为依据。仅展示运营端已开启“推送到小程序”的记录；关闭后从小程序列表隐藏且无法打开详情，重新开启恢复展示。',
      },
      {
        id: 'BR-20', tag: '交互规则', title: '列表结构与详情入口', status: '已确认',
        content: '每条列表记录左侧展示机构或基地Logo，右侧展示名称，下方展示省、市、区县。基地列表在名称下方增加评分星等，机构列表保留现有信息结构。点击记录按其标识打开对应详情，返回回到原列表。',
      },
    ],
  },
  institutions: {
    title: '机构展示列表排序',
    rules: [
      {
        id: 'BR-41', tag: '业务流程逻辑', title: '按教育局综合评分排序', status: '已确认',
        content: '小程序「机构展示」对已推送的机构按教育局最新生效的综合评分从高到低排列。教育局更新评分后，列表自动重排，无需手动刷新。未评分机构排在末尾。同分或均未评分时，保持原始列表顺序。',
      },
    ],
  },
  organizationDetail: {
    title: '机构与基地详情',
    rules: [
      {
        id: 'BR-23', tag: '业务流程逻辑', title: '详情读取同一配置记录', status: '已确认',
        content: '详情通过列表记录标识取得运营管理端配置的封面、名称、所在地区、简介和相册。列表与详情对应同一机构或基地。',
      },
      {
        id: 'BR-24', tag: '交互规则', title: '封面与简介相册切换', status: '已确认',
        content: '详情顶部展示封面，下方为“简介”“相册”两个标签，默认选中简介。简介展示名称、地区和介绍；相册标签先显示相册名称、封面和照片数量，点击相册后查看该相册照片，可返回相册列表。切换标签保留顶部封面，返回时回到来源列表。',
      },
    ],
  },
  news: {
    title: '研学之声列表',
    rules: [
      {
        id: 'BR-25', tag: '交互规则', title: '文章列表信息', status: '已确认',
        content: '列表包含运营端研学之声已发布的资讯、通知及政策文件，按发布时间从新到旧展示标题、摘要与日期。草稿、已下架内容不展示，直接访问不可用。点击条目进入对应图文详情，返回回到文章列表。',
      },
    ],
  },
  article: {
    title: '研学之声图文详情',
    rules: [
      {
        id: 'BR-26', tag: '交互规则', title: '图文详情顺序', status: '已确认',
        content: '详情从文章标题开始，随后展示发布时间、阅读人数，再展示图文正文。正文保留运营富文本编辑器中的文字格式、段落、列表及图片顺序，图文混排展示。首页广播先进入资讯列表，从列表选择文章后进入详情，详情返回原列表。',
      },
    ],
  },
  videos: {
    title: 'AI短剧视频列表',
    rules: [
      {
        id: 'BR-29', tag: '业务流程逻辑', title: '视频号内容列表', status: '已确认',
        content: '从首页AI短剧专题Banner进入视频列表。视频内容来自视频号，采用单列布局，每行一张卡片，展示封面、标题、简介、时长和视频号名称。正式小程序使用微信channel-video组件内嵌播放。',
      },
    ],
  },
  tabs: {
    title: '底部导航页面',
    rules: [
      {
        id: 'BR-32', tag: '交互规则', title: '一级页面入口', status: '已确认',
        content: '作品、我的、消息分别提供独立的页面入口。点击底部导航切换目标页面，并高亮对应入口。运营修改导航展示配置后，小程序读取已生效的菜单项。',
      },
    ],
  },
};

export function businessRulesForRoute(path) {
  if (path.split('?')[0] === channelVideosPath) return channelVideoBusinessRules;
  const profile = profileBusinessRulesForRoute(path.split('?')[0]);
  if (profile) return profile;
  const admin = lexueBusinessRulesForRoute(path);
  if (admin) return admin;
  const parts = path.split('?')[0].split('/');
  if (parts[1] !== 'miniapp') return null;
  const [, , key, id] = parts;
  const items = key === 'news' || key === 'policies' ? publishedNewsRecords(key === 'policies' ? 'policy' : undefined) : collections[key]?.items;
  if (id && !items?.some(item => item.id === id)) return null;
  let groups;
  let title;
  switch (key) {
    case 'activity': groups = ['home', 'activities']; break;
    case 'activities': groups = id ? ['activityDetail', 'activities'] : ['activities', 'enrolledActivities']; break;
    case 'enrolled-activities': groups = ['enrolledActivities']; break;
    case 'spring': groups = id ? ['activityDetail', 'activities'] : ['spring', 'activities']; break;
    case 'routes': groups = id ? ['activityDetail', 'activities'] : ['routes', 'activities']; break;
    case 'outbound': groups = id ? ['activityDetail', 'activities'] : ['outbound', 'activities']; break;
    case 'bases':
    case 'institutions':
    case 'organizations':
      groups = id ? ['organizationDetail', 'organizations'] : ['organizations'];
      if (key === 'institutions' && !id) groups.push('institutions');
      title = key === 'bases' ? '基地展示' : key === 'institutions' ? '机构展示' : '机构组织';
      if (id) title += '详情';
      break;
    case 'news':
    case 'policies': groups = id ? ['article'] : ['news']; break;
    case 'search': groups = ['activities']; title = '活动搜索'; break;
    case 'ai-drama': groups = ['videos']; break;
    case 'works':
    case 'profile':
    case 'messages':
    case 'learning': groups = ['tabs']; break;
    default: return null;
  }
  return {
    title: title || businessRulePages[groups[0]].title,
    rules: groups.flatMap(group => businessRulePages[group].rules),
  };
}
