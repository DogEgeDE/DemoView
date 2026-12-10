export const demoStorageKey = 'zhangjiakou-study-prototype-v1';
export const homeLayoutVersion = 2;
export const entranceLayoutVersion = 1;
export const tabLayoutVersion = 2;
export const home = '/miniapp/activity';
export const enrolledActivitiesPath = '/miniapp/enrolled-activities';
export const entranceConfigPath = '/content-ops/miniapp/entrance-config';
export const searchPlaceholder = '搜索春假／夏令营／基地／课程';
export const currentActivityRegionId = 'zhangjiakou';

export const activityThemeTypes = Object.freeze([
  '优秀传统文化板块', '革命传统教育板块', '国情教育板块', '国防科工板块',
  '自然生态板块', '青少年综合实践板块', '其它优质资源板块',
  '春假专题', '市外研学', '精品路线',
]);

export const currentStudent = {
  name: '张梓涵',
  grade: '四年级',
  className: '2班',
  enrolledActivityIds: ['grassland', 'forest', 'paper-cutting'],
  avatar: 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="32" fill="#dcebe0"/>
    <path d="M11 64v-8c0-13 9-21 21-21s21 8 21 21v8" fill="#62947b"/>
    <path d="M27 35h10v10c-3 4-7 4-10 0" fill="#e5b991"/>
    <ellipse cx="32" cy="25" rx="14" ry="17" fill="#f2d2ae"/>
    <path d="M18 27c-5-13 2-21 14-21 12 0 18 9 14 22l-3-11c-6 3-13 2-18-1l-6 12" fill="#394b40"/>
    <g fill="#394b40"><circle cx="26" cy="26" r="1.3"/><circle cx="38" cy="26" r="1.3"/></g>
    <path d="M28 33q4 4 8 0" fill="none" stroke="#b77b60" stroke-width="1.6" stroke-linecap="round"/>
    <path d="m25 44 7 6 7-6" fill="none" stroke="#f3f7f0" stroke-width="3" stroke-linejoin="round"/>
  </svg>`),
};

export const activities = [
  {
    id: 'grassland', title: '坝上草原自然观察课', category: '自然探索', location: '张北县',
    themeType: '春假专题', price: 128, enrolled: 86,
    registrationStartDate: '2027-03-01', registrationEndDate: '2027-03-20',
    travelDays: 0.5, serviceProvider: '坝上自然教育中心',
    duration: '半日研学', image: './assets/grassland.jpg', keywords: ['春假', '基地', '课程'],
    summary: '走进坝上草原，记录植被与地貌，完成一份自己的自然观察笔记。',
    body: '从草原样方观察开始，学习辨认常见植物。小组沿观察路线记录风、地形与植被的变化，最后整理观察记录并分享发现。',
  },
  {
    id: 'mountain', title: '崇礼山地地理探索', category: '地理实践', location: '崇礼区',
    themeType: '精品路线', price: 198, enrolled: 128,
    registrationStartDate: '2027-03-05', registrationEndDate: '2027-04-05',
    travelDays: 1, serviceProvider: '崇礼山地研学基地',
    duration: '一日研学', image: './assets/mountain.jpg', keywords: ['春假', '基地', '课程'],
    summary: '从山地剖面到地形图，用步行和测绘认识脚下的地貌。',
    body: '跟随研学导师识读等高线，从山脚到观景点记录坡度、海拔和岩石样本。课程结束后绘制一张简易路线图。',
  },
  {
    id: 'forest', title: '森林里的四季课堂', category: '生态观察', location: '赤城县',
    themeType: '自然生态板块', price: 158, enrolled: 64,
    registrationStartDate: '2027-03-10', registrationEndDate: '2027-03-28',
    travelDays: 0.5, serviceProvider: '赤城森林自然学校',
    duration: '半日研学', image: './assets/forest.jpg', keywords: ['春假', '基地', '课程'],
    summary: '沿森林步道观察树木、落叶与昆虫，了解林地生态。',
    body: '用图鉴识别常见树种，寻找种子传播的线索。通过不同光照环境下的观察，了解植物如何适应森林环境。',
  },
  {
    id: 'wetland', title: '京张高铁与城市发展观察', category: '国情教育', location: '经开区',
    themeType: '国情教育板块', price: 168, enrolled: 56,
    registrationStartDate: '2027-02-15', registrationEndDate: '2027-03-15',
    travelDays: 1, serviceProvider: '张家口城市研学中心',
    duration: '一日研学', image: './assets/mountain.jpg', keywords: ['高铁', '城市发展', '交通', '课程'],
    summary: '从京张铁路到京张高铁，观察交通建设与城市生活的变化。',
    body: '结合铁路发展资料与城市观察任务，认识京张交通建设的历史和成就。小组记录交通设施与公共服务的变化，整理一份城市发展观察报告。',
  },
  {
    id: 'great-wall', title: '长城脚下的历史探访', category: '人文历史', location: '北京市',
    themeType: '市外研学', price: 328, enrolled: 92,
    registrationStartDate: '2027-04-01', registrationEndDate: '2027-04-25',
    travelDays: 1, serviceProvider: '京北长城研学中心',
    duration: '一日研学', image: './assets/mountain.jpg', keywords: ['精品路线', '基地', '课程'],
    summary: '沿历史遗迹认识长城建筑，寻找边塞文化的线索。',
    body: '观察城墙和关隘的建筑特征，结合历史地图了解当地的交通与防御布局，完成一张长城文化观察卡。',
  },
  {
    id: 'farm', title: '航天模型与国防科技体验课', category: '国防科技', location: '宣化区',
    themeType: '国防科工板块', price: 98, enrolled: 120,
    registrationStartDate: '2027-03-12', registrationEndDate: '2027-04-12',
    travelDays: 0.5, serviceProvider: '张家口科普研学中心',
    duration: '半日研学', image: './assets/grassland.jpg', keywords: ['航天', '模型', '国防科技', '课程'],
    summary: '认识航天发展与国防科技，动手制作模型，探索工程设计的基本方法。',
    body: '通过科普展板与模型演示认识航天器结构和应用，了解我国航天科技发展成果。小组使用安全材料制作展示模型，完成结构观察与协作设计任务。',
  },
  {
    id: 'summer-camp', title: '坝上星空自然夏令营', category: '夏令营', location: '张北县',
    themeType: '青少年综合实践板块', price: 1280, enrolled: 36,
    registrationStartDate: '2027-05-01', registrationEndDate: '2027-06-20',
    travelDays: 3, serviceProvider: '坝上自然教育中心',
    duration: '三日研学', image: './assets/grassland.jpg', keywords: ['夏令营', '基地', '课程'],
    summary: '白天探索草原，夜晚认识星空，记录自然中的发现。',
    body: '围绕自然观察、营地协作和星空识读开展三天的主题实践。导师带领小组整理自然笔记，并分享各自的营地见闻。',
  },
  {
    id: 'paper-cutting', title: '蔚县剪纸非遗小课堂', category: '非遗文化', location: '蔚县',
    themeType: '优秀传统文化板块', price: 118, enrolled: 76,
    registrationStartDate: '2027-03-08', registrationEndDate: '2027-03-30',
    travelDays: 0.5, serviceProvider: '蔚县非遗体验中心',
    duration: '半日研学', image: './assets/forest.jpg', keywords: ['春假', '基地', '课程'],
    summary: '了解传统纹样与色彩，动手完成一张剪纸作品。',
    body: '跟随老师认识蔚县剪纸的历史和工艺，观察传统纹样，练习安全的剪刻方法，并为自己的作品设计配色。',
  },
  {
    id: 'geology', title: '张垣红色记忆寻访', category: '革命传统教育', location: '桥东区',
    themeType: '革命传统教育板块', price: 298, enrolled: 48,
    registrationStartDate: '2027-04-10', registrationEndDate: '2027-05-10',
    travelDays: 1, serviceProvider: '张垣红色研学中心',
    duration: '一日研学', image: './assets/mountain.jpg', keywords: ['红色', '革命历史', '爱国教育', '课程'],
    summary: '通过历史资料与主题讲解，寻找张家口的红色记忆，感受革命精神。',
    body: '在导师带领下阅读历史资料、了解革命故事，按时间线梳理地方历史。小组记录人物与事件，制作红色记忆学习卡，并交流自己的研学收获。',
  },
].map(activity => ({
  ...activity,
  regionId: currentActivityRegionId,
  approvalStatus: 'approved',
  listingStatus: 'listed',
}));

export const organizations = [
  {
    id: 'grassland-center', title: '坝上自然教育中心', category: '研学机构', location: '张北县',
    logoText: '自然', logoIcon: 'tree', logoTone: 'green', region: '河北省 · 张家口市 · 张北县',
    cover: './assets/grassland.jpg',
    album: [
      { src: './assets/grassland.jpg', caption: '草原自然课堂' },
      { src: './assets/forest.jpg', caption: '林间观察环境' },
      { src: './assets/mountain.jpg', caption: '户外探索路线' },
    ],
    summary: '围绕草原生态和自然观察开展研学课程，提供户外实践和导师支持。',
    body: '课程面向亲子家庭和学生团体。研学内容包括草原样方记录、地貌观察和自然笔记。',
  },
  {
    id: 'mountain-base', title: '崇礼山地研学基地', category: '研学基地', location: '崇礼区',
    ratingStars: 5,
    logoText: '山地', logoIcon: 'map', logoTone: 'blue', region: '河北省 · 张家口市 · 崇礼区',
    cover: './assets/mountain.jpg',
    album: [
      { src: './assets/mountain.jpg', caption: '山地研学环境' },
      { src: './assets/forest.jpg', caption: '森林观察步道' },
      { src: './assets/grassland.jpg', caption: '自然实践课堂' },
    ],
    summary: '结合山地环境开展地理、生态和户外实践课程。',
    body: '基地示例课程包含地形图识读、山地自然观察与小组测绘。',
  },
  {
    id: 'forest-school', title: '赤城森林自然学校', category: '研学机构', location: '赤城县',
    logoText: '森林', logoIcon: 'tree', logoTone: 'green', region: '河北省 · 张家口市 · 赤城县',
    cover: './assets/forest.jpg',
    album: [
      { src: './assets/forest.jpg', caption: '森林自然课堂' },
      { src: './assets/mountain.jpg', caption: '山地观察路线' },
      { src: './assets/grassland.jpg', caption: '户外小组实践' },
    ],
    summary: '以森林生态为主题，为学生和亲子家庭提供自然教育课程。',
    body: '课程包含树种识别、种子观察和自然笔记。导师带领小组探索森林步道，用记录和分享整理自然观察成果。',
  },
  {
    id: 'wetland-center', title: '洋河生态研学中心', category: '研学机构', location: '宣化区',
    logoText: '生态', logoIcon: 'binoculars', logoTone: 'blue', region: '河北省 · 张家口市 · 宣化区',
    cover: './assets/forest.jpg',
    album: [
      { src: './assets/forest.jpg', caption: '生态观察环境' },
      { src: './assets/grassland.jpg', caption: '自然记录课堂' },
      { src: './assets/mountain.jpg', caption: '户外研学路线' },
    ],
    summary: '围绕湿地保护与鸟类观察设计生态研学和科学实践活动。',
    body: '通过望远镜观察、图鉴检索和小组记录，帮助学生认识水岸生态，了解鸟类栖息环境与湿地保护的关系。',
  },
  {
    id: 'great-wall-center', title: '怀来长城文化研学中心', category: '研学机构', location: '怀来县',
    logoText: '长城', logoIcon: 'building', logoTone: 'blue', region: '河北省 · 张家口市 · 怀来县',
    cover: './assets/mountain.jpg',
    album: [
      { src: './assets/mountain.jpg', caption: '山地文化探访环境' },
      { src: './assets/grassland.jpg', caption: '户外历史课堂' },
      { src: './assets/forest.jpg', caption: '研学步行路线' },
    ],
    summary: '结合长城文化和地方历史，组织人文探访与地理实践课程。',
    body: '学生通过历史地图、建筑观察和任务记录认识地方文化。课程鼓励小组合作，完成文化线索卡和探访报告。',
  },
  {
    id: 'farm-center', title: '蔚县田园研学中心', category: '研学机构', location: '蔚县',
    logoText: '田园', logoIcon: 'tree', logoTone: 'green', region: '河北省 · 张家口市 · 蔚县',
    cover: './assets/grassland.jpg',
    album: [
      { src: './assets/grassland.jpg', caption: '田园实践环境' },
      { src: './assets/forest.jpg', caption: '植物观察课堂' },
      { src: './assets/mountain.jpg', caption: '乡野探索路线' },
    ],
    summary: '面向学生开展农耕体验、植物认知和劳动教育活动。',
    body: '课程从认识种子和农具开始，安排适合季节的种植实践。学生记录作物生长，了解食物来源与田间劳动。',
  },
  {
    id: 'heritage-center', title: '蔚县非遗体验中心', category: '研学机构', location: '蔚县',
    logoText: '非遗', logoIcon: 'collection', logoTone: 'green', region: '河北省 · 张家口市 · 蔚县',
    cover: './assets/grassland.jpg',
    album: [
      { src: './assets/grassland.jpg', caption: '地方文化研学环境' },
      { src: './assets/mountain.jpg', caption: '文化探访路线' },
      { src: './assets/forest.jpg', caption: '户外交流空间' },
    ],
    summary: '以蔚县剪纸等传统工艺为主题，提供非遗认知和手作体验。',
    body: '老师介绍传统纹样与地方故事，指导学生完成剪纸配色和作品创作。活动结束后通过作品分享交流各自的发现。',
  },
  {
    id: 'science-center', title: '张家口科学探索中心', category: '研学机构', location: '桥东区',
    logoText: '科学', logoIcon: 'compass', logoTone: 'blue', region: '河北省 · 张家口市 · 桥东区',
    cover: './assets/mountain.jpg',
    album: [
      { src: './assets/mountain.jpg', caption: '地理科学观察环境' },
      { src: './assets/forest.jpg', caption: '生态实验观察路线' },
      { src: './assets/grassland.jpg', caption: '小组科学实践课堂' },
    ],
    summary: '结合地理、生态与科学观察，提供任务式研学课程。',
    body: '学生在导师带领下提出观察问题，运用简单测量和记录完成小组任务，学习整理证据并表达自己的科学发现。',
  },
  {
    id: 'grassland-base', title: '张北草原自然研学基地', category: '研学基地', location: '张北县',
    ratingStars: 4,
    logoText: '草原', logoIcon: 'tree', logoTone: 'green', region: '河北省 · 张家口市 · 张北县',
    cover: './assets/grassland.jpg',
    album: [
      { src: './assets/grassland.jpg', caption: '草原研学环境' },
      { src: './assets/forest.jpg', caption: '自然观察区域' },
      { src: './assets/mountain.jpg', caption: '地貌探索路线' },
    ],
    summary: '依托坝上草原环境，提供植物观察、自然笔记和营地实践场景。',
    body: '基地设有草原观察路线与小组交流区域。学生可开展样方记录、地貌观察和星空主题实践，认识草原生态。',
  },
  {
    id: 'forest-base', title: '赤城森林生态研学基地', category: '研学基地', location: '赤城县',
    ratingStars: 4,
    logoText: '林地', logoIcon: 'tree', logoTone: 'green', region: '河北省 · 张家口市 · 赤城县',
    cover: './assets/forest.jpg',
    album: [
      { src: './assets/forest.jpg', caption: '森林生态步道' },
      { src: './assets/mountain.jpg', caption: '山林地貌观察点' },
      { src: './assets/grassland.jpg', caption: '自然笔记交流区' },
    ],
    summary: '以森林生态观察为主要内容，提供步道探索和户外教育场地。',
    body: '沿步道设置植物与昆虫观察任务，帮助学生认识森林中的不同生境。实践内容包括树种辨识、落叶记录与生态讨论。',
  },
  {
    id: 'wetland-base', title: '洋河湿地生态研学基地', category: '研学基地', location: '宣化区',
    ratingStars: 5,
    logoText: '湿地', logoIcon: 'binoculars', logoTone: 'blue', region: '河北省 · 张家口市 · 宣化区',
    cover: './assets/forest.jpg',
    album: [
      { src: './assets/forest.jpg', caption: '水岸生态观察环境' },
      { src: './assets/grassland.jpg', caption: '自然记录区域' },
      { src: './assets/mountain.jpg', caption: '研学路线示意环境' },
    ],
    summary: '提供鸟类观察、生态记录与湿地保护主题的研学场景。',
    body: '学生可在导师指导下辨认常见鸟类，记录栖息地特征，并围绕湿地保护完成观察任务和小组分享。',
  },
  {
    id: 'farm-base', title: '蔚县农耕劳动实践基地', category: '研学基地', location: '蔚县',
    ratingStars: 3,
    logoText: '农耕', logoIcon: 'tree', logoTone: 'green', region: '河北省 · 张家口市 · 蔚县',
    cover: './assets/grassland.jpg',
    album: [
      { src: './assets/grassland.jpg', caption: '农耕劳动实践环境' },
      { src: './assets/forest.jpg', caption: '植物认知区域' },
      { src: './assets/mountain.jpg', caption: '乡野观察路线' },
    ],
    summary: '结合农作物认知与季节劳动，为学生提供田间实践场地。',
    body: '基地安排种植体验、农具认知和作物观察等任务。学生通过分组劳动和记录认识农耕过程，理解节约粮食的意义。',
  },
  {
    id: 'great-wall-base', title: '怀来长城文化研学基地', category: '研学基地', location: '怀来县',
    ratingStars: 4,
    logoText: '古道', logoIcon: 'building', logoTone: 'blue', region: '河北省 · 张家口市 · 怀来县',
    cover: './assets/mountain.jpg',
    album: [
      { src: './assets/mountain.jpg', caption: '长城周边山地环境' },
      { src: './assets/grassland.jpg', caption: '历史文化户外课堂' },
      { src: './assets/forest.jpg', caption: '文化探访步道' },
    ],
    summary: '围绕长城历史和边塞文化，提供文化探访与地理实践场景。',
    body: '学生通过地图识读、建筑观察和文化线索任务了解地方历史，记录研学见闻，完成小组探访成果。',
  },
  {
    id: 'geology-base', title: '阳原地质科学研学基地', category: '研学基地', location: '阳原县',
    ratingStars: 3,
    logoText: '地质', logoIcon: 'map', logoTone: 'blue', region: '河北省 · 张家口市 · 阳原县',
    cover: './assets/mountain.jpg',
    album: [
      { src: './assets/mountain.jpg', caption: '地貌观察环境' },
      { src: './assets/grassland.jpg', caption: '地层记录区域' },
      { src: './assets/forest.jpg', caption: '户外研学步道' },
    ],
    summary: '以岩石与地层观察为主题，提供地理科学探索实践环境。',
    body: '学生学习按颜色、纹理和颗粒辨认岩石，用观察记录理解地貌变化，并合作绘制简单的地层示意图。',
  },
];

export const demoInstitutionScores = {
  'grassland-center': 89,
  'forest-school': 95,
  'wetland-center': 87,
  'great-wall-center': 92,
  'farm-center': 84,
  'heritage-center': 90,
  'science-center': 96,
};

export const policies = [
  {
    id: 'activity-guide', title: '研学活动组织与安全指引', category: '安全指引', date: '2026-11-18',
    publishedAt: '2026-11-18 09:30', readCount: 658,
    articleImage: './assets/forest.jpg', articleImageAlt: '户外研学环境示意图',
    summary: '活动前准备、行程管理和应急联络的示例说明。',
    body: '参加活动前，请查看活动行程和适宜人群。出行时听从带队导师安排，完成分组与签到，提前了解天气及返程安排。',
  },
  {
    id: 'family-guide', title: '家长研学出行须知', category: '家长阅读', date: '2026-10-26',
    publishedAt: '2026-10-26 10:00', readCount: 432,
    articleImage: './assets/mountain.jpg', articleImageAlt: '研学出行环境示意图',
    summary: '了解行前物品、健康信息和出行集合要求。',
    body: '根据活动所在地和天气准备衣物、饮水和个人物品。出发前与活动联系人核对集合时间及地点。',
  },
];

export const studyNews = [
  {
    id: 'spring-collection', title: '春假研学专题已上线，草原与山野课堂等你探索', category: '资讯', date: '2026-12-07',
    publishedAt: '2026-12-07 09:00', readCount: 1286,
    articleImage: './assets/grassland.jpg', articleImageAlt: '草原研学主题示意图',
    summary: '春假专题汇集自然观察、人文探访与劳动实践活动。',
    body: '可从活动首页的春假专题查看演示活动，选择感兴趣的主题，进入详情了解地点、时长与课程内容。',
  },
  {
    id: 'travel-notice', title: '研学出行通知：请提前查看天气与集合安排', category: '通知', date: '2026-12-06',
    publishedAt: '2026-12-06 16:30', readCount: 856,
    articleImage: './assets/mountain.jpg', articleImageAlt: '山地研学主题示意图',
    summary: '出行前关注天气变化，与活动组织方核对集合信息。',
    body: '请根据行程准备衣物和饮水，出行前核对集合时间、集合地点及活动联系人信息，并按带队安排参加活动。',
  },
  {
    id: 'summer-preview', title: '夏令营活动抢先看，开启草原星空探索之旅', category: '资讯', date: '2026-12-05',
    publishedAt: '2026-12-05 14:20', readCount: 1024,
    articleImage: './assets/grassland.jpg', articleImageAlt: '自然夏令营主题示意图',
    summary: '用自然观察、营地协作与星空课堂丰富假期。',
    body: '活动列表中的坝上星空自然夏令营提供三日主题研学样例，可查看课程简介和活动地点，了解不同主题的实践内容。',
  },
];

export const collections = {
  activities: { title: '研学活动', icon: 'compass', items: activities },
  organizations: { title: '机构组织', icon: 'building', items: organizations, organizationList: true },
  policies: { title: '政策文件', icon: 'file-earmark-text', items: policies, articleList: true },
  spring: { title: '春假专题', icon: 'tree', get items() { return activities.filter(item => item.themeType === '春假专题'); }, activityList: true },
  routes: { title: '精品路线', icon: 'map', get items() { return activities.filter(item => item.themeType === '精品路线'); }, activityList: true },
  outbound: { title: '市外研学', icon: 'compass', get items() { return activities.filter(item => item.themeType === '市外研学'); }, activityList: true },
  bases: { title: '基地展示', icon: 'pin-map', items: organizations.filter(item => item.category === '研学基地'), organizationList: true },
  institutions: { title: '机构展示', icon: 'building', items: organizations.filter(item => item.category === '研学机构'), organizationList: true },
  news: { title: '研学之声', icon: 'megaphone', items: [...studyNews, ...policies], articleList: true },
};

export const aiDramaTarget = { value: '/miniapp/ai-drama', label: 'AI短剧专题' };

export const aiDramaVideos = [
  {
    id: 'grassland-letter', title: '草原奇遇记 · 风的来信',
    cover: './assets/grassland.jpg', duration: '02:16', channelName: '张家口研学',
    summary: '跟随一封神秘来信，认识坝上草原的植物和地貌。',
  },
  {
    id: 'mountain-map', title: '山野探险队 · 消失的地图',
    cover: './assets/mountain.jpg', duration: '03:08', channelName: '张家口研学',
    summary: '用地形线索拼出探险路线，发现崇礼山地的秘密。',
  },
  {
    id: 'forest-seed', title: '森林小剧场 · 种子的旅行',
    cover: './assets/forest.jpg', duration: '01:52', channelName: '张家口研学',
    summary: '一颗种子的奇妙冒险，带你了解森林里的生命故事。',
  },
  {
    id: 'wall-message', title: '长城时光信 · 古老的约定',
    cover: './assets/mountain.jpg', duration: '02:45', channelName: '张家口研学',
    summary: '在历史与想象之间，寻找长城留下的文化线索。',
  },
  {
    id: 'farm-magic', title: '田野魔法课 · 一粒米的诞生',
    cover: './assets/grassland.jpg', duration: '02:32', channelName: '张家口研学',
    summary: '从种子到收获，用短剧认识餐桌背后的劳动。',
  },
  {
    id: 'summer-stars', title: '星空夏令营 · 寻找北极星',
    cover: './assets/grassland.jpg', duration: '03:20', channelName: '张家口研学',
    summary: '与营地伙伴一起读懂星空，开启夏夜探索之旅。',
  },
];

export const tabs = [
  { id: 'activity', name: '活动', icon: 'compass', target: home, visible: true },
  { id: 'works', name: '作品', icon: 'collection', target: '/miniapp/works', visible: true },
  { id: 'profile', name: '我的', icon: 'person', target: '/miniapp/profile', visible: true },
  { id: 'messages', name: '消息', icon: 'bell', target: '/miniapp/messages', visible: true },
];

export const tabPages = [
  ...tabs,
  { id: 'learning', name: '学习', icon: 'book', target: '/miniapp/learning', visible: true },
];

export const bannerImages = [
  { id: 'grassland', name: '坝上草原', src: './assets/grassland.jpg' },
  { id: 'mountain', name: '崇礼山地', src: './assets/mountain.jpg' },
  { id: 'forest', name: '森林步道', src: './assets/forest.jpg' },
];

export const iconChoices = {
  compass: '指南针', building: '机构', 'file-earmark-text': '文件', book: '书本',
  collection: '作品', bell: '铃铛', person: '个人', map: '地图', tree: '树木',
  binoculars: '望远镜', image: '图片', grid: '方格', people: '团队',
  'pin-map': '基地', megaphone: '广播',
};

export const initialConfig = {
  entrances: [
    { id: 'spring', name: '春假专题', icon: 'tree', target: '/miniapp/spring', visible: true },
    { id: 'routes', name: '精品路线', icon: 'map', target: '/miniapp/routes', visible: true },
  ],
  banners: [
    { id: 'banner-grassland', title: '春假，去自然里上课', subtitle: '踏青观察 · 探索坝上草原', image: 'grassland', target: '/miniapp/spring', visible: true },
    { id: 'banner-mountain', title: '跟着精品路线看山河', subtitle: '走进山野 · 发现人文与地理', image: 'mountain', target: '/miniapp/routes', visible: true },
    { id: 'banner-forest', title: '把森林变成一间教室', subtitle: '生态观察 · 认识自然万物', image: 'forest', target: '/miniapp/activities/forest', visible: true },
    { id: 'banner-summer', title: '这个夏天，向草原出发', subtitle: '星空夏令营 · 收集假日新发现', image: 'grassland', target: '/miniapp/activities/summer-camp', visible: true },
  ],
  tabs,
};

export const configPages = [
  { key: 'entrances', path: entranceConfigPath, name: '金刚区配置', caption: '维护小程序金刚区入口、图标、显示状态及顺序。', icon: 'grid', tone: 'green', section: '快捷入口' },
];

export const listTargets = [...Object.entries(collections).map(([key, collection]) => ({
  value: '/miniapp/' + key,
  label: collection.title + '列表',
})), aiDramaTarget];

export const tabTargets = tabPages.map(tab => ({ value: tab.target, label: tab.name + '页' }));

export const bannerTargets = [
  ...tabTargets,
  ...listTargets,
  ...Object.entries(collections).flatMap(([key, collection]) => collection.items.map(item => ({
    value: '/miniapp/' + key + '/' + item.id,
    label: collection.title + ' · ' + item.title,
  }))),
];

export const overview = '/data-stats/overview';
