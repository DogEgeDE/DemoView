// 2026-12-08：登录参考站点，切换至指定组织后逐一展开菜单核对。
// 保留参考站点的名称、标点、顺序、层级和各业务页签差异。
// 教育局研学业务的“研学之声”为用户确认新增的本项目菜单。
import { educationNewsPath, newsRoute } from './news-content.js';
const summary = [
  ['summary', '报表汇总'], ['homework', '作业明细'], ['evaluation', '量化评价明细'],
  ['binding', '绑定明细'], ['courses', '开展课程明细'], ['certificates', '证书明细'],
];
const settings = ['settings', '系统设置', [
  ['accounts', '账号管理'], ['roles', '角色管理'], ['profile', '基础信息'],
]];
const institutions = ['institutions', '机构管理', [
  ['list', '机构管理'], ['assessment', '机构考核'], ['configuration', '考核配置'],
]];
const selfCheck = ['self-check', '校自查管理', [['list', '自查列表'], ['templates', '自查模板']]];
const schoolAssessment = ['school-assessment', '校考核管理', [['list', '考核列表'], ['templates', '考核模板']]];
const website = ['website', '官网管理', [['menus', '菜单配置'], ['content', '内容配置']]];

const definitions = {
  education: {
    name: '教育局端', organization: '辽宁铁西区教育局（先收款）', role: '区/县级教育局', icon: 'building',
    businesses: [
      { id: 'research', name: '研学', menus: [
        ['screen', '数据大屏'], ['dashboard', '数据看板'],
        ['courses', '课程管理', [['institutions', '机构课程'], ['bases', '基地课程'], ['selection', '研学选课']]],
        ['group-study', '集体研学管理', [['templates', '预申报模板'], ['review', '预申报审核']]],
        ['activities', '活动管理', [['review', '集体研学审核'], ['routes', '研学线路']]],
        ['schools', '学校管理'], ['bases', '基地管理'], institutions,
        ['works', '作品管理', [['activities', '研学活动作品'], ['review', '作品审核']]],
        ['reports', '报表管理', [...summary, ['schools', '校级报表'], ['activities', '活动报表'], ['camp-classes', '营期班级统计']]],
        ['students', '学生档案'], ['research-assessment', '研学工作考核'],
        selfCheck, schoolAssessment, ['study-news', '研学之声'], website, settings,
      ] },
      { id: 'after-school', name: '课后服务', menus: [
        ['dashboard', '数据看板'],
        ['evaluation', '评价管理', [['tasks', '评价任务配置'], ['reports', '评价报表']]],
        ['courses', '课程管理', [['institutions', '机构课程']]],
        ['school-courses', '校本课管理'], ['membership', '会员卡管理'],
        ['assessment', '考评管理', [['tasks', '评价任务'], ['courses', '课程考评'], ['institutions', '机构考评']]],
        ['schools', '学校管理'], ['teachers', '机构教师'], institutions,
        ['inspection', '巡课管理'], ['course-selection', '选课总览'],
        ['reports', '报表管理', [
          ['selection', '学生选课报表'], ['course-evaluation', '评课程报表'], ['institution-evaluation', '评机构报表'],
          ['unrecorded', '未点名课时报表'], ['attendance-review', '补点名待审核报表'],
          ['student-courses', '学生评课程'], ['student-institutions', '学生评机构'], ...summary,
        ]],
        ['students', '学生档案'], ['settlement', '结算管理'], settings,
      ] },
      { id: 'labor', name: '劳动课', menus: [
        ['screen', '数据大屏'], ['dashboard', '数据看板'],
        ['labor-week', '劳动周', [['courses', '劳动课'], ['works', '作品管理'], ['review', '作品审核']]],
        ['courses', '课程管理', [['resources', '课程资源']]], ['checklist', '劳动清单'],
        ['activities', '活动管理', [['courses', '课程活动']]],
        ['schools', '学校管理'], ['teachers', '优秀教师'],
        ['works', '作品管理', [['courses', '课程作品']]], ['reports', '报表管理', summary],
        ['students', '学生档案'], ['labor-assessment', '劳动课考评管理'],
        selfCheck, schoolAssessment, website, settings,
      ] },
    ],
  },
  institution: {
    name: '机构端', organization: '辽宁研学业务机构1', role: '机构', icon: 'building',
    businesses: [
      { id: 'research', name: '研学', menus: [
        ['dashboard', '数据看板'], ['courses', '研学课程'], ['hosting', '托管活动管理'],
        ['social-practice', '社会实践'], ['venues', '场地管理'], ['group-study', '集体研学活动'],
        ['tasks', '任务广场'], ['selection', '比选中心'], ['travel', '出行管理'],
        ['reports', '报表管理(研学)', [['hosting-attendance', '托管点名报表']]],
        ['orders', '订单管理（研学）', [['group-study', '集体研学'], ['hosting', '托管活动'], ['social-practice', '社会实践']]],
        ['finance', '财务管理（研学）'], ['hosting-settlement', '托管活动结算'],
        ['group-study-settlement', '集体研学活动结算'], settings, ['feedback', '意见反馈'],
      ] },
      { id: 'after-school', name: '课后服务', menus: [
        ['courses', '课程管理'], ['materials', '物料管理'], ['membership', '会员卡管理'],
        ['tasks', '任务广场'], ['timetable', '教学课表'], ['teachers', '教师管理'], ['support', '客服管理'],
        ['orders', '订单中心', [['management', '订单管理（课后）'], ['enrollment', '报名管理']]],
        ['finance', '财务管理（课后）', [
          ['hours', '课时总表'], ['after-school-bills', '课后账单'], ['management-fees', '管理费账单'],
          ['postpaid', '后付款结算账单'], ['class-records', '上课记录'], ['deductions', '消课管理'], ['settlement', '结算账单'],
        ]],
        ['reports', '报表管理', [
          ['student-hours', '学生课时报表'], ['student-courses', '学生评课程'], ['student-institutions', '学生评机构'],
          ['course-assessment', '课程考评报表'], ['membership-attendance', '销卡点名报表'], ['membership', '会员卡报表'],
        ]],
        ['school-schedules', '学校排课明细'], settings, ['feedback', '意见反馈'],
      ] },
    ],
  },
  base: {
    // 2026-12-09：参考站点切换“基地” → “辽宁测试研学线路课程基地”后核对。
    // 此角色没有顶部业务切换，托管活动与系统设置为可展开菜单。
    name: '基地端', organization: '辽宁测试研学线路课程基地', role: '基地', icon: 'compass',
    showBusinessTabs: false,
    businesses: [
      { id: 'research', name: '基地业务', menus: [
        ['dashboard', '数据看板'], ['courses', '课程管理'],
        ['hosting', '托管活动', [
          ['venues', '场地管理'], ['activities', '托管活动管理'], ['orders', '托管活动订单'],
          ['settlement', '托管活动结算'], ['attendance', '托管活动点名报表'],
        ]],
        ['service-orders', '服务订单'], ['reports', '报表管理'], ['finance', '财务管理'], settings,
      ] },
    ],
  },
};

function buildMenus(items, prefix) {
  return items.map(([id, name, children]) => {
    const path = `${prefix}/${id}`;
    return children ? { id: path, name, children: buildMenus(children, path) } : { id: path, name, path };
  });
}

export const portals = Object.fromEntries(Object.entries(definitions).map(([id, portal]) => [id, {
  ...portal, id, businesses: portal.businesses.map(business => ({
    ...business, menus: buildMenus(business.menus, `/${id}/${business.id}`),
    home: `/${id}/${business.id}/${id === 'institution' && business.id === 'after-school' ? 'courses' : 'dashboard'}`,
  })),
}]));

export function findPortalMenu(path, nodes, parents = []) {
  for (const node of nodes) {
    const lineage = [...parents, node];
    if (node.path === path) return lineage;
    if (node.children) {
      const found = findPortalMenu(path, node.children, lineage);
      if (found) return found;
    }
  }
  return null;
}

export function portalRoute(path) {
  const [, portalId, businessId] = path.split('/');
  const portal = portals[portalId];
  if (!portal) return null;
  const business = portal.businesses.find(item => item.id === businessId);
  const news = newsRoute(path);
  const menuPath = news?.basePath === educationNewsPath ? educationNewsPath : path;
  const lineage = business && findPortalMenu(menuPath, business.menus);
  return { portal, business, lineage, page: lineage?.at(-1) };
}
