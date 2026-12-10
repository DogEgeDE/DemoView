import { entranceConfigPath } from './demo-data.js';

// 菜单名称、顺序和路径以《原型框架搭建方案》中的赤峰参考站点为基础。
export const modules = [
  { id: "data-stats", name: "数据统计", children: [
    { id: "overview", name: "总览数据", path: "/data-stats/overview" },
    { id: "after-school", name: "课后服务", path: "/data-stats/after-school" },
    { id: "group-study", name: "集体研学", path: "/data-stats/group-study" },
    { id: "hosting", name: "托管活动", path: "/data-stats/hosting" },
    { id: "social-practice", name: "社会实践", path: "/data-stats/social-practice" },
    { id: "labor-class", name: "劳动课", path: "/data-stats/labor-class" }
  ] },
  { id: "course-study", name: "课程研学", children: [
    { id: "course-center", name: "课程中心", children: [
      { id: "featured", name: "研学精品课", path: "/course-study/course-center/featured" },
      { id: "management", name: "课程管理", path: "/course-study/course-center/management" },
      { id: "package", name: "课程包管理", path: "/course-study/course-center/package" },
      { id: "family-labor", name: "家庭劳动", path: "/course-study/course-center/family-labor" },
      { id: "ai-course", name: "Ai课程", path: "/course-study/course-center/ai-course" },
      { id: "school-based", name: "校本课管理", path: "/course-study/course-center/school-based" },
      { id: "base-course", name: "研学课程（基地）", path: "/course-study/course-center/base-course" },
      { id: "org-course", name: "研学课程（机构）", path: "/course-study/course-center/org-course" },
      { id: "after-school-org", name: "课后课程（机构）", path: "/course-study/course-center/after-school-org" },
      { id: "pre-selection", name: "预选课管理", path: "/course-study/course-center/pre-selection" }
    ] },
    { id: "hosting", name: "托管活动", children: [
      { id: "venue", name: "场地管理", path: "/course-study/hosting/venue" },
      { id: "activity", name: "托管活动管理", path: "/course-study/hosting/activity" },
      { id: "settlement-ratio", name: "结算比例配置", path: "/course-study/hosting/settlement-ratio" },
      { id: "insurance-ratio", name: "保险比例配置", path: "/course-study/hosting/insurance-ratio" }
    ] },
    { id: "group-study", name: "集体研学管理", children: [
      { id: "activity", name: "集体研学活动", path: "/course-study/group-study/activity" },
      { id: "audit", name: "集体研学审核", path: "/course-study/group-study/audit" },
      { id: "settlement-ratio", name: "结算比例配置", path: "/course-study/group-study/settlement-ratio" },
      { id: "prepayment", name: "预付款配置", path: "/course-study/group-study/prepayment" },
      { id: "filing-template", name: "备案材料模版", path: "/course-study/group-study/filing-template" }
    ] },
    { id: "live", name: "直播管理", children: [
      { id: "course", name: "直播课管理", path: "/course-study/live/course" },
      { id: "video-live", name: "视频号直播", path: "/course-study/live/video-live" }
    ] },
    { id: "membership", name: "会员卡管理", path: "/course-study/membership" },
    { id: "independent", name: "自主研学", children: [
      { id: "off-campus", name: "校外活动", path: "/course-study/independent/off-campus" },
      { id: "social-practice", name: "社会实践", path: "/course-study/independent/social-practice" },
      { id: "study-plan", name: "研学计划", path: "/course-study/independent/study-plan" }
    ] },
    { id: "notice", name: "告家长通知书", children: [
      { id: "template", name: "模版管理", path: "/course-study/notice/template" }
    ] }
  ] },
  { id: "order-finance", name: "订单财务", children: [
    { id: "order-center", name: "订单中心", children: [
      { id: "after-school-bill", name: "课后账单", path: "/order-finance/order-center/after-school-bill" },
      { id: "enrollment-record", name: "课后报名记录", path: "/order-finance/order-center/enrollment-record" },
      { id: "approval-record", name: "课后审批记录", path: "/order-finance/order-center/approval-record" },
      { id: "order-management", name: "订单管理", path: "/order-finance/order-center/order-management" },
      { id: "refund-order", name: "退款订单", path: "/order-finance/order-center/refund-order" }
    ] },
    { id: "finance-center", name: "财务中心", children: [
      { id: "school-bill", name: "学校账单", path: "/order-finance/finance-center/school-bill" },
      { id: "postpaid-settlement", name: "后付款结算", path: "/order-finance/finance-center/postpaid-settlement" },
      { id: "reconciliation", name: "对账", path: "/order-finance/finance-center/reconciliation" },
      { id: "settlement", name: "结算", path: "/order-finance/finance-center/settlement" },
      { id: "course-deduction", name: "课后服务消课", path: "/order-finance/finance-center/course-deduction" },
      { id: "transfer-approval", name: "转账与审批", path: "/order-finance/finance-center/transfer-approval" },
      { id: "monthly-statement", name: "月度对账单", path: "/order-finance/finance-center/monthly-statement" },
      { id: "settlement-approval", name: "结算审批", path: "/order-finance/finance-center/settlement-approval" },
      { id: "service-fee-approval", name: "服务费审批", path: "/order-finance/finance-center/service-fee-approval" },
      { id: "account-management", name: "财务账号管理", path: "/order-finance/finance-center/account-management" }
    ] },
    { id: "receiving-account", name: "收款账户管理", children: [
      { id: "platform-config", name: "平台收款配置", path: "/order-finance/receiving-account/platform-config" },
      { id: "split-config", name: "分账配置", path: "/order-finance/receiving-account/split-config" },
      { id: "wechat-merchant", name: "微信商户收款", path: "/order-finance/receiving-account/wechat-merchant" },
      { id: "bank-account", name: "银行账户收款", path: "/order-finance/receiving-account/bank-account" }
    ] },
    { id: "settlement-account", name: "结算账户管理", children: [
      { id: "wechat-merchant", name: "微信商户", path: "/order-finance/settlement-account/wechat-merchant" },
      { id: "bank-account", name: "银行账户", path: "/order-finance/settlement-account/bank-account" }
    ] }
  ] },
  { id: "content-ops", name: "内容运营", children: [
    { id: "course-conflict-config", name: "课程不冲突配置", path: "/content-ops/course-conflict-config" },
    { id: "badge", name: "勋章管理", children: [
      { id: "config", name: "勋章配置", path: "/content-ops/badge/config" },
      { id: "detail", name: "勋章获得明细", path: "/content-ops/badge/detail" }
    ] },
    { id: "miniapp", name: "小程序管理", children: [
      { id: "entrance-config", name: "金刚区配置", path: entranceConfigPath },
      { id: "popup-ad", name: "弹窗广告管理", path: "/content-ops/miniapp/popup-ad" },
      { id: "banner", name: "Banner管理", path: "/content-ops/miniapp/banner" },
      { id: "menu", name: "菜单管理", path: "/content-ops/miniapp/menu" },
      { id: "homepage-config", name: "活动首页配置", path: "/content-ops/miniapp/homepage-config" },
      { id: "lexue-zhangyuan", name: "乐学张垣配置", hiddenFromSidebar: true, children: [
        { id: "banner-ads", name: "Banner广告管理", path: "/content-ops/miniapp/banner-ads" },
        { id: "institutions", name: "机构展示", path: "/content-ops/miniapp/institutions" },
        { id: "bases", name: "基地展示", path: "/content-ops/miniapp/bases" },
        { id: "study-news", name: "研学之声", path: "/content-ops/miniapp/study-news" }
      ] }
    ] },
    { id: "channel-videos", name: "视频号内容管理", path: "/content-ops/channel-videos" },
    { id: "certificate-config", name: "证书配置", path: "/content-ops/certificate-config" },
    { id: "website", name: "官网设置", children: [
      { id: "article", name: "文章管理", path: "/content-ops/website/article" }
    ] }
  ] },
  { id: "marketing", name: "营销分销", children: [
    { id: "distribution", name: "分销管理", children: [
      { id: "distributor", name: "分销商", path: "/marketing/distribution/distributor" },
      { id: "product", name: "分销商品", path: "/marketing/distribution/product" },
      { id: "order", name: "分销订单", path: "/marketing/distribution/order" }
    ] },
    { id: "logistics", name: "物流管理", children: [
      { id: "shipping-order", name: "发货订单", path: "/marketing/logistics/shipping-order" },
      { id: "return-order", name: "退货订单", path: "/marketing/logistics/return-order" }
    ] }
  ] },
  { id: "partnership", name: "合作签约", children: [
    { id: "contract", name: "签约管理", children: [
      { id: "organization", name: "机构签约", path: "/partnership/contract/organization" },
      { id: "base", name: "基地签约", path: "/partnership/contract/base" },
      { id: "school", name: "学校签约", path: "/partnership/contract/school" }
    ] },
    { id: "agreement", name: "合同管理", children: [
      { id: "template", name: "合同模板", path: "/partnership/agreement/template" }
    ] },
    { id: "organization", name: "组织管理", children: [
      { id: "education-bureau", name: "教育局管理", path: "/partnership/organization/education-bureau" },
      { id: "school", name: "学校管理", path: "/partnership/organization/school" },
      { id: "institution", name: "机构管理", path: "/partnership/organization/institution" },
      { id: "base", name: "基地管理", path: "/partnership/organization/base" },
      { id: "others", name: "其它组织", path: "/partnership/organization/others" }
    ] }
  ] },
  { id: "system", name: "系统管理", children: [
    { id: "account-role", name: "账号角色", children: [
      { id: "role", name: "角色管理", path: "/system/account-role/role" },
      { id: "member", name: "成员管理", path: "/system/account-role/member" },
      { id: "menu-permission", name: "菜单权限", path: "/system/account-role/menu-permission" }
    ] },
    { id: "settings", name: "系统设置", children: [
      { id: "evaluation-config", name: "评价配置", path: "/system/settings/evaluation-config" },
      { id: "region", name: "地区设置", path: "/system/settings/region" },
      { id: "customer-service", name: "客服设置", path: "/system/settings/customer-service" },
      { id: "agreement", name: "协议设置", path: "/system/settings/agreement" },
      { id: "course-spec", name: "课程规格管理", path: "/system/settings/course-spec" },
      { id: "course-template", name: "课程模版管理", path: "/system/settings/course-template" },
      { id: "tag", name: "标签设置", path: "/system/settings/tag" }
    ] },
    { id: "subject", name: "学科管理", children: [
      { id: "type", name: "学科类型列表", path: "/system/subject/type" },
      { id: "list", name: "科目列表", path: "/system/subject/list" }
    ] }
  ] },
  { id: "ops", name: "运维服务", children: [
    { id: "message", name: "消息管理", children: [
      { id: "template", name: "消息内容模版", path: "/ops/message/template" },
      { id: "announcement", name: "系统公告", path: "/ops/message/announcement" }
    ] },
    { id: "operation-log", name: "操作日志", path: "/ops/operation-log" },
    { id: "feedback", name: "反馈建议", children: [
      { id: "parent", name: "家长端", path: "/ops/feedback/parent" },
      { id: "teacher", name: "教师端", path: "/ops/feedback/teacher" },
      { id: "institution", name: "机构端", path: "/ops/feedback/institution" }
    ] },
    { id: "platform-log", name: "平台操作日志", path: "/ops/platform-log" }
  ] }
];
