import type {
  BankAccount,
  CommissionRecord,
  Consultant,
  ConsultationBooking,
  CouponItem,
  Course,
  EnrolledCourse,
  MemberProfile,
  NotificationItem,
  Order,
  PointsGiftItem,
  Product,
  PromotionMaterial,
  ShippingAddress,
  TeamMember,
  WalletLedgerEntry,
  WishItem,
  WithdrawalRequest
} from "@/types/domain";

export const INITIAL_MEMBER: MemberProfile = {
  id: "mem-10086",
  memberNo: "10086",
  name: "Ronnie Lim",
  displayName: "Ronnie",
  email: "ronnie@fujing.my",
  phone: "+60 12-886 1086",
  avatarInitials: "RL",
  membershipTier: "VIP",
  promoterActive: true,
  businessRoles: ["CUSTOMER", "PROMOTER", "TEAM_LEADER"],
  systemRole: "MEMBER",
  referralCode: "RON10086",
  sponsorCode: null,
  joinedAt: "2026-03-15",
  birthDate: "1990-08-18",
  birthTime: "09:30",
  birthPlace: "Kuala Lumpur, Malaysia",
  points: 3680,
  couponsCount: 3
};

export const INITIAL_POINTS_GIFTS: PointsGiftItem[] = [
  {
    id: "gift-1",
    name: "商城 RM 20 满减礼券",
    subtitle: "全场满 RM 150 可用 · 自动发放到账",
    pointsCost: 300,
    stock: 99,
    image: "/assets/brand/logo.jpg",
    badge: "人气推荐",
    giftType: "电子礼券"
  },
  {
    id: "gift-2",
    name: "易玺定制丝绸手串锦囊",
    subtitle: "浅青云纹绒布 · 居家随身收纳玉石",
    pointsCost: 480,
    stock: 60,
    image: "/assets/products/jade-bracelet.jpg",
    badge: "限量周边",
    giftType: "实体赠品"
  },
  {
    id: "gift-3",
    name: "老山檀便携随身香管",
    subtitle: "15 支装天然老山檀 · 差旅静心好物",
    pointsCost: 680,
    stock: 45,
    image: "/assets/products/sandalwood-box.jpg",
    badge: "香道精选",
    giftType: "实体赠品"
  },
  {
    id: "gift-4",
    name: "迷你白水晶消磁晶瓶",
    subtitle: "天然白水晶碎石 · 手串日常净场必备",
    pointsCost: 880,
    stock: 35,
    image: "/assets/products/clear-quartz.jpg",
    badge: "实用好礼",
    giftType: "实体赠品"
  },
  {
    id: "gift-5",
    name: "学院课程 RM 50 抵扣券",
    subtitle: "适用于任意线下实体课或直播精修课",
    pointsCost: 1200,
    stock: 50,
    image: "/assets/courses/home-fengshui-cover.jpg",
    badge: "学习礼遇",
    giftType: "电子礼券"
  },
  {
    id: "gift-6",
    name: "易玺限量鎏金书签礼盒",
    subtitle: "黄铜精雕东方云纹 · 附品牌礼盒包装",
    pointsCost: 1500,
    stock: 20,
    image: "/assets/products/brass-gourd.jpg",
    badge: "尊享藏品",
    giftType: "实体赠品"
  }
];

export const INITIAL_ADDRESSES: ShippingAddress[] = [
  {
    id: "addr-1",
    recipient: "Ronnie Lim",
    phone: "+60 12-886 1086",
    addressLine: "Unit 18-06, The Troika, Persiaran KLCC",
    state: "Kuala Lumpur",
    city: "Kuala Lumpur",
    postcode: "50450",
    isDefault: true
  },
  {
    id: "addr-2",
    recipient: "Ronnie Lim (Office)",
    phone: "+60 12-886 1086",
    addressLine: "No. 22, Jalan Bangsar Utama 1",
    state: "Kuala Lumpur",
    city: "Bangsar",
    postcode: "59000",
    isDefault: false
  }
];

export const INITIAL_BANK_ACCOUNTS: BankAccount[] = [
  {
    id: "bank-1",
    bankName: "Maybank Berhad",
    accountHolder: "RONNIE LIM (DEMO)",
    accountNumber: "514012889966",
    isDefault: true
  },
  {
    id: "bank-2",
    bankName: "Public Bank Berhad",
    accountHolder: "RONNIE LIM (DEMO)",
    accountNumber: "489200334411",
    isDefault: false
  }
];

// 36 Team Members: Ronnie (root) + 3 direct (Mei 15 sub, Jason 10 sub, Lynn 8 sub) = 3 + 33 = 36 members
function buildTeamMembers(): TeamMember[] {
  const members: TeamMember[] = [
    {
      id: "tm-root",
      memberNo: "10086",
      name: "Ronnie",
      tier: "VIP",
      parentId: null,
      depth: 0,
      joinedAt: "2026-03-15",
      personalSalesSen: 168000,
      teamSalesSen: 868000,
      directCount: 3,
      totalSubCount: 36
    },
    {
      id: "tm-mei",
      memberNo: "10102",
      name: "Mei",
      tier: "VIP",
      parentId: "tm-root",
      depth: 1,
      joinedAt: "2026-04-02",
      personalSalesSen: 142000,
      teamSalesSen: 386000,
      directCount: 5,
      totalSubCount: 15
    },
    {
      id: "tm-jason",
      memberNo: "10118",
      name: "Jason",
      tier: "VIP",
      parentId: "tm-root",
      depth: 1,
      joinedAt: "2026-04-18",
      personalSalesSen: 98000,
      teamSalesSen: 264000,
      directCount: 4,
      totalSubCount: 10
    },
    {
      id: "tm-lynn",
      memberNo: "10135",
      name: "Lynn",
      tier: "PREMIUM",
      parentId: "tm-root",
      depth: 1,
      joinedAt: "2026-05-06",
      personalSalesSen: 88000,
      teamSalesSen: 218000,
      directCount: 3,
      totalSubCount: 8
    }
  ];

  const meiSubNames = [
    "Chloe Tan", "Grace Wong", "Ethan Lee", "Vivian Chong", "Marcus Lim",
    "Serene Ng", "Daniel Goh", "Rachel Koh", "Kelvin Ong", "Amanda Chew",
    "Bryan Teo", "Joyce Lau", "Ivan Yap", "Celine Chia", "Hao Ran"
  ];
  meiSubNames.forEach((name, idx) => {
    const isL2 = idx < 5;
    const parentId = isL2 ? "tm-mei" : `tm-mei-${(idx % 5) + 1}`;
    members.push({
      id: `tm-mei-${idx + 1}`,
      memberNo: String(10201 + idx),
      name,
      tier: idx % 3 === 0 ? "VIP" : "FREE",
      parentId,
      depth: isL2 ? 2 : 3,
      joinedAt: `2026-${String(5 + (idx % 7)).padStart(2, "0")}-${String(10 + idx).padStart(2, "0")}`,
      personalSalesSen: (12 + (idx % 5) * 6) * 1000,
      teamSalesSen: isL2 ? (45 + idx * 8) * 1000 : (12 + (idx % 5) * 6) * 1000,
      directCount: isL2 ? 2 : 0,
      totalSubCount: isL2 ? 2 : 0
    });
  });

  const jasonSubNames = [
    "Kenneth Low", "Michelle Sim", "Darren Ho", "Fiona Ooi", "Nicholas Sia",
    "wendy Pang", "Victor Khor", "Elaine Foo", "Aaron Chin", "Yuki Beh"
  ];
  jasonSubNames.forEach((name, idx) => {
    const isL2 = idx < 4;
    const parentId = isL2 ? "tm-jason" : `tm-jason-${(idx % 4) + 1}`;
    members.push({
      id: `tm-jason-${idx + 1}`,
      memberNo: String(10301 + idx),
      name: name[0].toUpperCase() + name.slice(1),
      tier: idx % 4 === 0 ? "VIP" : "FREE",
      parentId,
      depth: isL2 ? 2 : 3,
      joinedAt: `2026-${String(6 + (idx % 6)).padStart(2, "0")}-${String(12 + idx).padStart(2, "0")}`,
      personalSalesSen: (10 + (idx % 4) * 5) * 1000,
      teamSalesSen: isL2 ? (32 + idx * 7) * 1000 : (10 + (idx % 4) * 5) * 1000,
      directCount: isL2 ? (idx < 2 ? 2 : 1) : 0,
      totalSubCount: isL2 ? (idx < 2 ? 2 : 1) : 0
    });
  });

  const lynnSubNames = [
    "Natalie Yeo", "Samuel Gan", "Joanne Heng", "Ryan Liew",
    "Audrey Chan", "Sean Poh", "Valerie Kuek", "Lucas Yong"
  ];
  lynnSubNames.forEach((name, idx) => {
    const isL2 = idx < 3;
    const parentId = isL2 ? "tm-lynn" : `tm-lynn-${(idx % 3) + 1}`;
    members.push({
      id: `tm-lynn-${idx + 1}`,
      memberNo: String(10401 + idx),
      name,
      tier: idx % 3 === 0 ? "VIP" : "FREE",
      parentId,
      depth: isL2 ? 2 : 3,
      joinedAt: `2026-${String(7 + (idx % 5)).padStart(2, "0")}-${String(8 + idx).padStart(2, "0")}`,
      personalSalesSen: (15 + (idx % 3) * 5) * 1000,
      teamSalesSen: isL2 ? (36 + idx * 6) * 1000 : (15 + (idx % 3) * 5) * 1000,
      directCount: isL2 ? (idx < 2 ? 2 : 1) : 0,
      totalSubCount: isL2 ? (idx < 2 ? 2 : 1) : 0
    });
  });

  return members;
}

export const INITIAL_TEAM_MEMBERS: TeamMember[] = buildTeamMembers();

// 12 Products (including the 6 signature demo products)
export const INITIAL_PRODUCTS: Product[] = [
  {
    id: "prod-1",
    slug: "jade-bracelet",
    sku: "FJ-BR-001",
    name: "翡翠手串",
    category: "手串",
    priceSen: 16800,
    memberPriceSen: 15200,
    stock: 48,
    image: "/assets/products/jade-bracelet.jpg",
    gallery: ["/assets/products/jade-bracelet.jpg", "/assets/products/jade-pixiu-hero.jpg"],
    badge: "热销精选",
    specs: ["8mm 冰润款", "10mm 经典款"],
    description: "严选天然冰润浅青翡翠圆珠，搭配哑光鎏金转运珠，温润清雅，适合日常佩戴与静心养气。",
    usageGuide: "建议佩戴于左手，避免接触强酸碱洗剂；沐浴或剧烈运动时取下置入绒布袋保存。",
    shippingNote: "西马满 RM150 免运费，1-3 个工作日由 PosLaju / J&T 发出；东马 3-5 个工作日送达。",
    returnPolicy: "签收后 7 天内支持未拆封无损退换；天然玉石纹理略有差异属正常现象。",
    featured: true
  },
  {
    id: "prod-2",
    slug: "rose-quartz-tree",
    sku: "FJ-OR-002",
    name: "粉晶树",
    category: "摆件",
    priceSen: 12800,
    memberPriceSen: 11600,
    stock: 32,
    image: "/assets/products/rose-quartz-tree.jpg",
    gallery: ["/assets/products/rose-quartz-tree.jpg"],
    badge: "人缘好物",
    specs: ["桌面雅致款 (18cm)", "客厅臻享款 (26cm)"],
    description: "天然马达加斯加粉晶原石手工绕丝成树，搭配素白青瓷花器，柔和空间氛围、增添亲和人缘。",
    usageGuide: "适合摆放于卧室床头、书房或客厅桃花位，定期以柔软干布轻拭晶叶即可。",
    shippingNote: "定制防震礼盒包装，西马 1-3 个工作日送达。",
    returnPolicy: "运输途中如遇破损，拍照联系客服 48 小时内免费补发。",
    featured: true
  },
  {
    id: "prod-3",
    slug: "brass-gourd",
    sku: "FJ-OR-003",
    name: "铜葫芦",
    category: "摆件",
    priceSen: 9800,
    memberPriceSen: 8800,
    stock: 64,
    image: "/assets/products/brass-gourd.jpg",
    gallery: ["/assets/products/brass-gourd.jpg"],
    badge: "家宅平安",
    specs: ["中号 12cm", "大号 16cm"],
    description: "精工拉丝香槟金纯铜葫芦，线条圆润现代，不显沉重，融入当代轻奢家居审美。",
    usageGuide: "适合放置于玄关、客厅明财位或床头柜，寓意福禄双全、平安顺遂。",
    shippingNote: "西马 1-3 个工作日送达，附赠品牌绒布垫与说明卡。",
    returnPolicy: "签收 7 天内支持无理由退换。",
    featured: true
  },
  {
    id: "prod-4",
    slug: "celadon-incense",
    sku: "FJ-IN-004",
    name: "青瓷香炉",
    category: "香道",
    priceSen: 6800,
    memberPriceSen: 6200,
    stock: 85,
    image: "/assets/products/celadon-incense.jpg",
    gallery: ["/assets/products/celadon-incense.jpg"],
    badge: "静心香器",
    specs: ["天青釉莲花款"],
    description: "龙泉浅青瓷手工拉坯烧制，釉色如雨过天青，搭配防火香棉，适用于盘香、塔香与线香。",
    usageGuide: "点香时请保持室内微通风，远离易燃织物；使用后待香炉冷却再倾倒香灰。",
    shippingNote: "防震气泡礼盒发运，西马 1-3 个工作日送达。",
    returnPolicy: "陶瓷破损包赔，7 天无忧退换。",
    featured: true
  },
  {
    id: "prod-5",
    slug: "clear-quartz",
    sku: "FJ-CR-005",
    name: "白水晶柱",
    category: "水晶",
    priceSen: 18800,
    memberPriceSen: 16900,
    stock: 26,
    image: "/assets/products/clear-quartz.jpg",
    gallery: ["/assets/products/clear-quartz.jpg"],
    badge: "净场聚焦",
    specs: ["约 220g 精选柱体", "约 380g 藏品柱体"],
    description: "天然巴西白水晶六棱单尖柱，通透澄澈，助力办公桌与书房保持专注清明的气场氛围。",
    usageGuide: "可置于书桌左前方或冥想空间；每月以清水轻冲并在晨光下自然风干。",
    shippingNote: "独立定制礼盒包装，西马免运费。",
    returnPolicy: "天然冰裂与棉絮属晶体自然特征，签收 7 天内支持退换。",
    featured: true
  },
  {
    id: "prod-6",
    slug: "sandalwood-box",
    sku: "FJ-IN-006",
    name: "檀香礼盒",
    category: "香道",
    priceSen: 8800,
    memberPriceSen: 7900,
    stock: 110,
    image: "/assets/products/sandalwood-box.jpg",
    gallery: ["/assets/products/sandalwood-box.jpg"],
    badge: "送礼佳品",
    specs: ["老山檀 60支 + 迷你铜插"],
    description: "天然老山檀香研磨制香，无化学助燃剂，香气清甜温润，礼盒内置极简黄铜香插。",
    usageGuide: "每次燃点 1 支，约可静享 30 分钟清雅木香，适合阅读、茶叙与晨间静心。",
    shippingNote: "现货 24 小时内发出。",
    returnPolicy: "未拆封支持 7 天退换。",
    featured: true
  },
  {
    id: "prod-7",
    slug: "jade-pixiu-sculpture",
    sku: "FJ-OR-007",
    name: "冰玉貔貅摆件",
    category: "精选",
    priceSen: 38800,
    memberPriceSen: 34800,
    stock: 15,
    image: "/assets/products/jade-pixiu-hero.jpg",
    gallery: ["/assets/products/jade-pixiu-hero.jpg"],
    badge: "镇店臻品",
    specs: ["浅青翡翠单尊 + 洞石底座"],
    description: "大师精雕玉石貔貅，造型圆润雅致，搭配天然白洞石底座，适合办公室与客厅财位。",
    usageGuide: "摆放时貔貅头部朝向门窗外侧方向，保持桌面整洁明亮。",
    shippingNote: "顺丰/专线保价配送，西马免运费。",
    returnPolicy: "含鉴定证书，签收 7 天内未损可退换。",
    featured: true
  },
  {
    id: "prod-8",
    slug: "home-fengshui-handbook",
    sku: "FJ-BK-008",
    name: "现代家居风水图鉴",
    category: "书籍",
    priceSen: 7800,
    memberPriceSen: 6800,
    stock: 92,
    image: "/assets/products/fengshui-book.svg",
    gallery: ["/assets/products/fengshui-book.svg"],
    specs: ["精装全彩版 (280页)"],
    description: "结合马来西亚现代公寓与排屋户型，用浅显图解讲透采光、动线、玄关与卧室布局要点。",
    usageGuide: "适合搭配《家居风水入门》课程同步阅读练习。",
    shippingNote: "西马 1-3 个工作日送达。",
    returnPolicy: "印刷缺页免费更换。"
  },
  {
    id: "prod-9",
    slug: "amethyst-cluster",
    sku: "FJ-CR-009",
    name: "紫水晶簇摆件",
    category: "水晶",
    priceSen: 22800,
    memberPriceSen: 20500,
    stock: 19,
    image: "/assets/products/amethyst-cluster.svg",
    gallery: ["/assets/products/amethyst-cluster.svg"],
    specs: ["乌拉圭晶簇 300g"],
    description: "晶牙饱满、色泽柔和的天然紫水晶簇，可作为手串日常消磁净化的理想晶座。",
    usageGuide: "晚间可将水晶手串轻放于紫晶簇上静置净化。",
    shippingNote: "防震礼盒发运。",
    returnPolicy: "7 天无忧退换。"
  },
  {
    id: "prod-10",
    slug: "obsidian-bracelet",
    sku: "FJ-BR-010",
    name: "金曜石护身手串",
    category: "手串",
    priceSen: 13800,
    memberPriceSen: 12400,
    stock: 54,
    image: "/assets/products/obsidian-bracelet.svg",
    gallery: ["/assets/products/obsidian-bracelet.svg"],
    specs: ["10mm 经典款", "12mm 大气款"],
    description: "天然墨西哥金曜石，光下泛起细密金色猫眼，沉稳百搭，适合商务人士日常佩戴。",
    usageGuide: "建议佩戴于右手，日常用柔软眼镜布擦拭即可。",
    shippingNote: "现货 24 小时发出。",
    returnPolicy: "7 天无忧退换。"
  },
  {
    id: "prod-11",
    slug: "five-emperor-charm",
    sku: "FJ-OT-011",
    name: "现代鎏金五帝钱挂饰",
    category: "其他",
    priceSen: 5800,
    memberPriceSen: 5200,
    stock: 120,
    image: "/assets/products/copper-coin-charm.svg",
    gallery: ["/assets/products/copper-coin-charm.svg"],
    specs: ["车挂 / 门挂两用款"],
    description: "精选仿古黄铜精铸，搭配极简朱砂色流苏结，轻巧雅致，适合玄关或车内挂饰。",
    usageGuide: "可挂于入户门内侧或车内后视镜。",
    shippingNote: "现货 24 小时发出。",
    returnPolicy: "7 天无忧退换。"
  },
  {
    id: "prod-12",
    slug: "desktop-luopan-ornament",
    sku: "FJ-OT-012",
    name: "书房罗盘镇纸摆件",
    category: "其他",
    priceSen: 15800,
    memberPriceSen: 14200,
    stock: 28,
    image: "/assets/products/compass-ornament.svg",
    gallery: ["/assets/products/compass-ornament.svg"],
    specs: ["黄铜精刻 10cm"],
    description: "以传统罗盘刻度为灵感打造的现代书房镇纸，兼具东方文化底蕴与实用美学。",
    usageGuide: "置于书桌或办公台面作为装饰镇纸。",
    shippingNote: "礼盒包装发运。",
    returnPolicy: "7 天无忧退换。"
  }
];

// 8 Courses
export const INITIAL_COURSES: Course[] = [
  {
    id: "course-1",
    slug: "home-fengshui-intro",
    title: "家居风水入门",
    format: "实体课",
    cover: "/assets/courses/home-fengshui-cover.jpg",
    instructor: "林清远老师",
    instructorBio: "18 年马来西亚住宅与商业空间风水规划经验，擅长将传统理气转化为现代宜居设计。",
    dateLabel: "12月20日",
    timeLabel: "10:00 AM",
    location: "吉隆坡 · KLCC 雅集空间",
    priceSen: 28800,
    memberPriceSen: 25800,
    seatsLeft: 14,
    deadline: "2026-12-18",
    summary: "专为现代都市家庭打造的 1 天实用风水精修课，带你看懂户型图、玄关、客厅、卧室与财位布局。",
    objectives: [
      "学会独立阅读自家公寓/排屋户型图的吉凶格局",
      "掌握玄关、厨房、主卧三大核心空间优化法",
      "避开常见装修风水误区，无需大拆大改即可改善居住感受"
    ],
    syllabus: [
      "01. 现代居住环境与气场流动基础",
      "02. 公寓与排屋户型图实操诊断",
      "03. 明财位与书房文昌位定位技巧",
      "04. 学员自家户型现场点评答疑"
    ],
    refundNote: "开课前 7 天可免费改期或全额退款；7 天内支持转赠名额。",
    featured: true,
    chapters: [
      { id: "ch-1-1", title: "课前预习：如何准备自家户型图", duration: "12:40", videoUrl: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4", completed: true },
      { id: "ch-1-2", title: "第一讲：采光、通风与明堂格局", duration: "18:20", videoUrl: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4", completed: true },
      { id: "ch-1-3", title: "第二讲：玄关与客厅动线优化", duration: "21:15", videoUrl: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4", completed: true },
      { id: "ch-1-4", title: "第三讲：卧室床位与睡眠安神布局", duration: "16:50", videoUrl: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4" },
      { id: "ch-1-5", title: "第四讲：常见缺角与温和化解方案", duration: "19:30", videoUrl: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4" }
    ]
  },
  {
    id: "course-2",
    slug: "bazi-basics",
    title: "八字基础班",
    format: "线上课",
    cover: "/assets/courses/bazi-basics.svg",
    instructor: "陈明轩老师",
    instructorBio: "资深东方命理文化讲师，课程通俗易懂，累计学员超过 6,000 人。",
    dateLabel: "随时开课",
    timeLabel: "录播 12 讲",
    location: "线上学院 · 永久回看",
    priceSen: 12800,
    memberPriceSen: 10800,
    seatsLeft: 99,
    deadline: "长期开放",
    summary: "零基础系统认识天干地支、五行生克与十神性格密码，学会用东方智慧更好地认识自己与团队。",
    objectives: [
      "清晰理解十天干与十二地支的象意",
      "看懂自身五行偏旺与日常调和建议",
      "提升人际沟通与职场协作的洞察力"
    ],
    syllabus: [
      "01. 阴阳五行与四季能量节律",
      "02. 十天干性格画像解析",
      "03. 十二地支与流年互动规律",
      "04. 现代生活中的顺势决策参考"
    ],
    refundNote: "线上课程购买后 7 天内未学习超过 2 讲可申请退款。",
    chapters: [
      { id: "ch-2-1", title: "导论：理性看待东方命理文化", duration: "14:10", videoUrl: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4" },
      { id: "ch-2-2", title: "五行生克与日常平衡", duration: "22:30", videoUrl: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4" },
      { id: "ch-2-3", title: "十天干性格特质速查", duration: "26:00", videoUrl: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4" }
    ]
  },
  {
    id: "course-3",
    slug: "ziwei-intro",
    title: "紫微斗数初阶",
    format: "直播课",
    cover: "/assets/courses/ziwei-intro.svg",
    instructor: "周静宜老师",
    instructorBio: "紫微斗数文化研究员，专注现代女性成长与家庭关系解析。",
    dateLabel: "12月26日",
    timeLabel: "08:00 PM",
    location: "Zoom 互动直播（含回放）",
    priceSen: 18800,
    memberPriceSen: 16800,
    seatsLeft: 22,
    deadline: "2026-12-25",
    summary: "3 晚互动直播带你快速掌握十二宫位与十四主星核心象意，轻松读懂人生阶段节奏。",
    objectives: ["认识命宫、官禄宫、财帛宫、夫妻宫", "掌握十四主星性格特点", "直播现场案例拆解"],
    syllabus: ["第 1 晚：十二宫位全景图", "第 2 晚：十四主星性格密码", "第 3 晚：流年四化与机会把握"],
    refundNote: "首节直播前 24 小时支持全额退款。",
    chapters: [
      { id: "ch-3-1", title: "直播预热：十二宫位结构图", duration: "15:00", videoUrl: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4" }
    ]
  },
  {
    id: "course-4",
    slug: "iching-intro",
    title: "易经入门",
    format: "线上课",
    cover: "/assets/courses/iching-intro.svg",
    instructor: "沈文渊老师",
    instructorBio: "国学与易经文化导师，擅长以现代管理视角解读六十四卦智慧。",
    dateLabel: "随时开课",
    timeLabel: "录播 16 讲",
    location: "线上学院 · 配套讲义",
    priceSen: 16800,
    memberPriceSen: 14800,
    seatsLeft: 99,
    deadline: "长期开放",
    summary: "从八卦象意出发，用平实生动的现代商业与生活案例解读易经思维，培养进退有度的决策定力。",
    objectives: ["掌握先天与后天八卦核心概念", "理解乾坤等 12 个高频卦象智慧", "将易经哲学用于日常决策"],
    syllabus: ["01. 易经三义：简易、变易、不易", "02. 八卦自然象意与人物关系", "03. 进退之道：潜龙勿用与亢龙有悔"],
    refundNote: "7 天内未学习超过 2 讲可退。",
    chapters: [
      { id: "ch-4-1", title: "第一讲：为什么现代人更需要读易经", duration: "19:20", videoUrl: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4" }
    ]
  },
  {
    id: "course-5",
    slug: "office-wealth-layout",
    title: "办公室与商铺风水布局",
    format: "实体课",
    cover: "/assets/courses/home-fengshui-cover.jpg",
    instructor: "林清远老师",
    instructorBio: "商业空间风水顾问，服务超过 300 家马来西亚中小企业与品牌门店。",
    dateLabel: "01月10日",
    timeLabel: "09:30 AM",
    location: "槟城 · George Town 研学馆",
    priceSen: 32800,
    memberPriceSen: 29800,
    seatsLeft: 9,
    deadline: "2027-01-07",
    summary: "聚焦老板办公室、收银台、门面招牌与会议室动线，帮助企业主优化团队凝聚力与客户体验。",
    objectives: ["收银台与主入口动线设计", "老板办公桌方位选择", "门店采光与视觉气场提升"],
    syllabus: ["01. 商业空间选址核心要素", "02. 办公区与会客区布局", "03. 实地商铺案例分析"],
    refundNote: "开课前 7 天可全额退。",
    chapters: []
  },
  {
    id: "course-6",
    slug: "crystal-energy-aesthetics",
    title: "水晶美学与空间净化课",
    format: "线上课",
    cover: "/assets/courses/ziwei-intro.svg",
    instructor: "苏婉清老师",
    instructorBio: "东方香道与水晶疗愈生活美学家。",
    dateLabel: "随时开课",
    timeLabel: "录播 8 讲",
    location: "线上学院",
    priceSen: 9800,
    memberPriceSen: 8800,
    seatsLeft: 99,
    deadline: "长期开放",
    summary: "教你辨别常见天然水晶品质、手串搭配色彩美学及居家定期净化养护方法。",
    objectives: ["识别白水晶、粉晶、紫水晶、翡翠基础特征", "掌握 5 种安全温和的净化方式"],
    syllabus: ["01. 天然水晶品鉴基础", "02. 居家与佩戴搭配法则", "03. 净化与长期养护"],
    refundNote: "7 天无忧退换。",
    chapters: []
  },
  {
    id: "course-7",
    slug: "incense-mindfulness",
    title: "东方香道与静心修习",
    format: "实体课",
    cover: "/assets/courses/iching-intro.svg",
    instructor: "苏婉清老师",
    instructorBio: "传统和香工艺传承人，提倡轻盈松弛的东方生活仪式感。",
    dateLabel: "01月17日",
    timeLabel: "02:30 PM",
    location: "吉隆坡 · Bangsar 茶香美学馆",
    priceSen: 15800,
    memberPriceSen: 13800,
    seatsLeft: 8,
    deadline: "2027-01-15",
    summary: "亲手体验打香篆、品鉴沉香与老山檀香，在慢节奏的东方香韵中释放都市压力。",
    objectives: ["独立完成传统篆香压灰与起篆", "分辨沉香、檀香、柏香的香气层次"],
    syllabus: ["01. 东方香文化简史", "02. 手作篆香实操", "03. 居家静心品香仪轨"],
    refundNote: "开课前 3 天可免费改期。",
    chapters: []
  },
  {
    id: "course-8",
    slug: "annual-fortune-2027",
    title: "2027 流年运势规划直播课",
    format: "直播课",
    cover: "/assets/courses/bazi-basics.svg",
    instructor: "陈明轩老师",
    instructorBio: "福境学院首席年度运势主讲人。",
    dateLabel: "01月05日",
    timeLabel: "08:30 PM",
    location: "线上直播（含电子手册）",
    priceSen: 11800,
    memberPriceSen: 9800,
    seatsLeft: 45,
    deadline: "2027-01-05",
    summary: "全面解析 2027 年度居家九宫飞星方位重点与十二生肖年度规划策略。",
    objectives: ["掌握 2027 居家重要方位布置要点", "制定个人年度事业与生活节奏"],
    syllabus: ["01. 2027 流年大势与九宫方位", "02. 十二生肖年度重点提醒", "03. 互动问答"],
    refundNote: "开播前 24 小时支持全额退。",
    chapters: []
  }
];

export const INITIAL_ENROLLED_COURSES: EnrolledCourse[] = [
  {
    id: "enr-1",
    courseId: "course-1",
    status: "学习中",
    progressPct: 60,
    completedChapterIds: ["ch-1-1", "ch-1-2", "ch-1-3"],
    ticketNo: "FJ-TK-20261220-086",
    sessionLabel: "12月20日 10:00 AM · 吉隆坡",
    attendeeName: "Ronnie Lim",
    attendeePhone: "+60 12-886 1086",
    enrolledAt: "2026-12-01"
  },
  {
    id: "enr-2",
    courseId: "course-2",
    status: "已报名",
    progressPct: 25,
    completedChapterIds: ["ch-2-1"],
    ticketNo: "FJ-TK-ONLINE-102",
    sessionLabel: "线上录播 · 永久有效",
    attendeeName: "Ronnie Lim",
    attendeePhone: "+60 12-886 1086",
    enrolledAt: "2026-12-06"
  }
];

// 5 Consultants
export const INITIAL_CONSULTANTS: Consultant[] = [
  {
    id: "cons-1",
    name: "林清远 老师",
    title: "首席居家与商业风水顾问",
    avatarInitials: "林",
    specialties: ["居家风水", "办公室风水", "择日服务"],
    modes: ["线上咨询", "线下咨询"],
    durationMin: 60,
    priceSen: 38000,
    rating: 4.9,
    bio: "18 年深耕马来西亚现代住宅与商业空间风水布局，注重科学采光动线与传统理气结合。",
    availableSlots: ["10:00", "14:00", "16:30"]
  },
  {
    id: "cons-2",
    name: "陈明轩 老师",
    title: "资深八字与人生规划导师",
    avatarInitials: "陈",
    specialties: ["八字咨询", "个人咨询", "择日服务"],
    modes: ["线上咨询", "线下咨询"],
    durationMin: 60,
    priceSen: 28000,
    rating: 4.9,
    bio: "温和理性、条理清晰，擅长结合传统命理文化提供职业发展与年度规划参考。",
    availableSlots: ["10:30", "15:00", "20:00"]
  },
  {
    id: "cons-3",
    name: "周静宜 老师",
    title: "紫微斗数与情感关系咨询师",
    avatarInitials: "周",
    specialties: ["紫微斗数", "个人咨询"],
    modes: ["线上咨询"],
    durationMin: 45,
    priceSen: 24000,
    rating: 4.8,
    bio: "以细腻同理心陪伴来访者梳理亲密关系、家庭沟通与自我成长议题。",
    availableSlots: ["11:00", "16:00", "20:30"]
  },
  {
    id: "cons-4",
    name: "沈文渊 老师",
    title: "易经决策与企业顾问",
    avatarInitials: "沈",
    specialties: ["办公室风水", "个人咨询", "择日服务"],
    modes: ["线上咨询", "线下咨询"],
    durationMin: 60,
    priceSen: 42000,
    rating: 4.9,
    bio: "长期为创业者与管理层提供开业择日、团队定位与易经思维决策咨询。",
    availableSlots: ["09:30", "14:30", "17:00"]
  },
  {
    id: "cons-5",
    name: "苏婉清 老师",
    title: "空间美学与居家疗愈顾问",
    avatarInitials: "苏",
    specialties: ["居家风水", "个人咨询"],
    modes: ["线上咨询", "线下咨询"],
    durationMin: 45,
    priceSen: 22000,
    rating: 4.8,
    bio: "将东方香道、软装色彩与空间能量美学融入现代公寓，让家更有松弛感。",
    availableSlots: ["10:00", "13:30", "15:30"]
  }
];

export const INITIAL_BOOKINGS: ConsultationBooking[] = [
  {
    id: "bk-1",
    bookingNo: "FJ-BK-20261222",
    consultantId: "cons-1",
    consultantName: "林清远 老师",
    serviceType: "居家风水",
    mode: "线上咨询",
    date: "2026-12-22",
    timeSlot: "14:00",
    priceSen: 38000,
    status: "Confirmed",
    notes: "新居公寓平面图咨询（KLCC）",
    createdAt: "2026-12-10"
  }
];

// 12 Orders
export const INITIAL_ORDERS: Order[] = [
  {
    id: "ord-1",
    orderNo: "FJ2026121301",
    createdAt: "2026-12-13 14:20",
    status: "Shipped",
    items: [
      {
        productId: "prod-1",
        slug: "jade-bracelet",
        name: "翡翠手串",
        image: "/assets/products/jade-bracelet.jpg",
        priceSen: 15200,
        quantity: 1,
        spec: "8mm 冰润款"
      }
    ],
    subtotalSen: 15200,
    discountSen: 0,
    shippingSen: 0,
    totalSen: 15200,
    paymentMethod: "FPX",
    address: INITIAL_ADDRESSES[0],
    trackingNo: "JT-MY-882910442"
  },
  {
    id: "ord-2",
    orderNo: "FJ2026121102",
    createdAt: "2026-12-11 19:05",
    status: "Completed",
    items: [
      {
        productId: "prod-4",
        slug: "celadon-incense",
        name: "青瓷香炉",
        image: "/assets/products/celadon-incense.jpg",
        priceSen: 6200,
        quantity: 1,
        spec: "天青釉莲花款"
      },
      {
        productId: "prod-6",
        slug: "sandalwood-box",
        name: "檀香礼盒",
        image: "/assets/products/sandalwood-box.jpg",
        priceSen: 7900,
        quantity: 1,
        spec: "老山檀 60支 + 迷你铜插"
      }
    ],
    subtotalSen: 14100,
    discountSen: 1000,
    shippingSen: 0,
    totalSen: 13100,
    paymentMethod: "DuitNow QR",
    address: INITIAL_ADDRESSES[0],
    trackingNo: "PL-MY-661209331"
  },
  {
    id: "ord-3",
    orderNo: "FJ2026120903",
    createdAt: "2026-12-09 11:30",
    status: "Processing",
    items: [
      {
        productId: "prod-5",
        slug: "clear-quartz",
        name: "白水晶柱",
        image: "/assets/products/clear-quartz.jpg",
        priceSen: 16900,
        quantity: 1,
        spec: "约 220g 精选柱体"
      }
    ],
    subtotalSen: 16900,
    discountSen: 0,
    shippingSen: 0,
    totalSen: 16900,
    paymentMethod: "FPX",
    address: INITIAL_ADDRESSES[0]
  },
  {
    id: "ord-4",
    orderNo: "FJ2026120504",
    createdAt: "2026-12-05 16:40",
    status: "Pending Payment",
    items: [
      {
        productId: "prod-2",
        slug: "rose-quartz-tree",
        name: "粉晶树",
        image: "/assets/products/rose-quartz-tree.jpg",
        priceSen: 11600,
        quantity: 1,
        spec: "桌面雅致款 (18cm)"
      }
    ],
    subtotalSen: 11600,
    discountSen: 0,
    shippingSen: 800,
    totalSen: 12400,
    paymentMethod: "FPX",
    address: INITIAL_ADDRESSES[0]
  },
  ...Array.from({ length: 8 }, (_, idx): Order => {
    const prod = INITIAL_PRODUCTS[(idx + 2) % INITIAL_PRODUCTS.length];
    return {
      id: `ord-${idx + 5}`,
      orderNo: `FJ202611${String(20 - idx).padStart(2, "0")}${String(idx + 5).padStart(2, "0")}`,
      createdAt: `2026-11-${String(20 - idx).padStart(2, "0")} 10:15`,
      status: idx === 7 ? "Refunded" : "Completed",
      items: [
        {
          productId: prod.id,
          slug: prod.slug,
          name: prod.name,
          image: prod.image,
          priceSen: prod.memberPriceSen,
          quantity: 1,
          spec: prod.specs[0]
        }
      ],
      subtotalSen: prod.memberPriceSen,
      discountSen: 0,
      shippingSen: 0,
      totalSen: prod.memberPriceSen,
      paymentMethod: idx % 2 === 0 ? "FPX" : "Credit / Debit Card",
      address: INITIAL_ADDRESSES[0],
      trackingNo: `JT-MY-771002${idx + 10}`
    };
  })
];

// 10 Commissions: This Month (2026-12) = RM450.00 (Settled RM90.00 + Pending RM360.00)
export const INITIAL_COMMISSIONS: CommissionRecord[] = [
  {
    id: "com-1",
    commissionNo: "CM-202612-001",
    orderNo: "#P1028",
    title: "翡翠手串",
    thumbnail: "/assets/products/jade-bracelet.jpg",
    type: "Product Commission",
    sourceMemberName: "Mei",
    orderAmountSen: 16800,
    commissionableBaseSen: 16800,
    amountSen: 3200, // RM 32.00
    planVersion: "DEMO-STATIC-V1",
    calcNote: "Phase 1 示范佣金记录（正式规则待确认后启用）",
    status: "SETTLED",
    settledAt: "2026-12-12 18:00",
    createdAt: "2026-12-11 15:20",
    month: "2026-12"
  },
  {
    id: "com-2",
    commissionNo: "CM-202612-002",
    orderNo: "#C1027",
    title: "家居风水入门",
    thumbnail: "/assets/courses/home-fengshui-cover.jpg",
    type: "Course Commission",
    sourceMemberName: "Jason",
    orderAmountSen: 28800,
    commissionableBaseSen: 28800,
    amountSen: 5800, // RM 58.00
    planVersion: "DEMO-STATIC-V1",
    calcNote: "Phase 1 示范佣金记录（正式规则待确认后启用）",
    status: "SETTLED",
    settledAt: "2026-12-10 18:00",
    createdAt: "2026-12-09 10:45",
    month: "2026-12"
  },
  {
    id: "com-3",
    commissionNo: "CM-202612-003",
    orderNo: "#C1026",
    title: "八字基础班（团体订单）",
    thumbnail: "/assets/courses/bazi-basics.svg",
    type: "Team Sales Commission",
    sourceMemberName: "Lynn 团队",
    orderAmountSen: 180000,
    commissionableBaseSen: 180000,
    amountSen: 36000, // RM 360.00 (Pending!)
    planVersion: "DEMO-STATIC-V1",
    calcNote: "Phase 1 示范待结算记录（冷静期结束后结算）",
    status: "PENDING",
    createdAt: "2026-12-13 11:10",
    month: "2026-12"
  },
  // Historical November & October records
  ...([
    { no: "#P0998", title: "白水晶柱", img: "/assets/products/clear-quartz.jpg", amt: 3800, m: "2026-11", st: "SETTLED" as const },
    { no: "#P0991", title: "冰玉貔貅摆件", img: "/assets/products/jade-pixiu-hero.jpg", amt: 7800, m: "2026-11", st: "SETTLED" as const },
    { no: "#C0984", title: "紫微斗数初阶", img: "/assets/courses/ziwei-intro.svg", amt: 4200, m: "2026-11", st: "SETTLED" as const },
    { no: "#P0972", title: "粉晶树", img: "/assets/products/rose-quartz-tree.jpg", amt: 2600, m: "2026-11", st: "SETTLED" as const },
    { no: "#P0965", title: "铜葫芦", img: "/assets/products/brass-gourd.jpg", amt: 1800, m: "2026-11", st: "REVERSED" as const },
    { no: "#C0950", title: "易经入门", img: "/assets/courses/iching-intro.svg", amt: 3400, m: "2026-10", st: "SETTLED" as const },
    { no: "#P0941", title: "檀香礼盒", img: "/assets/products/sandalwood-box.jpg", amt: 1900, m: "2026-10", st: "SETTLED" as const }
  ]).map((item, idx): CommissionRecord => ({
    id: `com-${idx + 4}`,
    commissionNo: `CM-${item.m.replace("-", "")}-00${idx + 4}`,
    orderNo: item.no,
    title: item.title,
    thumbnail: item.img,
    type: item.no.startsWith("#C") ? "Course Commission" : "Product Commission",
    sourceMemberName: idx % 2 === 0 ? "Mei" : "Jason",
    orderAmountSen: item.amt * 5,
    commissionableBaseSen: item.amt * 5,
    amountSen: item.amt,
    planVersion: "DEMO-STATIC-V1",
    calcNote: "Phase 1 历史示范记录",
    status: item.st,
    settledAt: item.st === "SETTLED" ? `${item.m}-28 18:00` : undefined,
    createdAt: `${item.m}-${String(20 - idx).padStart(2, "0")} 14:15`,
    month: item.m
  }))
];

// 30 Wallet Ledger Entries (latest balance = RM 1,280.00 = 128000 sen)
function buildWalletLedger(): WalletLedgerEntry[] {
  const entries: WalletLedgerEntry[] = [
    {
      id: "wl-1",
      txNo: "WL-20261213-01",
      type: "INCOME",
      title: "产品销售佣金 · 翡翠手串",
      amountSen: 3200,
      balanceAfterSen: 128000,
      status: "COMPLETED",
      relatedOrderNo: "#P1028",
      createdAt: "2026-12-12 18:00",
      month: "2026-12"
    },
    {
      id: "wl-2",
      txNo: "WL-20261210-02",
      type: "INCOME",
      title: "课程报名佣金 · 家居风水入门",
      amountSen: 5800,
      balanceAfterSen: 124800,
      status: "COMPLETED",
      relatedOrderNo: "#C1027",
      createdAt: "2026-12-10 18:00",
      month: "2026-12"
    },
    {
      id: "wl-3",
      txNo: "WL-20261204-03",
      type: "WITHDRAWAL",
      title: "提现至 Maybank (****9966)",
      amountSen: -100000,
      balanceAfterSen: 119000,
      status: "COMPLETED",
      createdAt: "2026-12-04 11:20",
      month: "2026-12"
    },
    {
      id: "wl-4",
      txNo: "WL-20261125-04",
      type: "WITHDRAWAL",
      title: "提现至 Maybank (****9966)",
      amountSen: -100000,
      balanceAfterSen: 219000,
      status: "COMPLETED",
      createdAt: "2026-11-25 09:45",
      month: "2026-11"
    }
  ];

  let running = 319000;
  for (let i = 5; i <= 30; i++) {
    const isRefund = i % 9 === 0;
    const isAdj = i % 13 === 0;
    const amt = isRefund ? -1800 : isAdj ? 2500 : 12000;
    const month = i <= 16 ? "2026-11" : "2026-10";
    const day = String(Math.max(1, 29 - (i % 25))).padStart(2, "0");
    entries.push({
      id: `wl-${i}`,
      txNo: `WL-${month.replace("-", "")}${day}-${String(i).padStart(2, "0")}`,
      type: isRefund ? "REFUND" : isAdj ? "ADJUSTMENT" : "INCOME",
      title: isRefund
        ? "订单退款佣金冲销"
        : isAdj
          ? "平台推广激励调整"
          : `推广收益结算 · 批次 #${1000 + i}`,
      amountSen: amt,
      balanceAfterSen: running,
      status: isRefund ? "REVERSED" : "COMPLETED",
      relatedOrderNo: `#P0${940 + i}`,
      createdAt: `${month}-${day} 16:30`,
      month
    });
    running = Math.max(0, running - amt);
  }
  return entries;
}

export const INITIAL_WALLET_LEDGER: WalletLedgerEntry[] = buildWalletLedger();

export const INITIAL_WITHDRAWALS: WithdrawalRequest[] = [
  {
    id: "wd-1",
    requestNo: "WD-20261204-001",
    amountSen: 100000,
    feeSen: 0,
    netAmountSen: 100000,
    bankAccount: INITIAL_BANK_ACCOUNTS[0],
    status: "Completed",
    note: "12月第一笔示范提现（已模拟完成）",
    createdAt: "2026-12-04 11:20"
  },
  {
    id: "wd-2",
    requestNo: "WD-20261125-002",
    amountSen: 100000,
    feeSen: 0,
    netAmountSen: 100000,
    bankAccount: INITIAL_BANK_ACCOUNTS[0],
    status: "Completed",
    note: "11月示范提现（已模拟完成）",
    createdAt: "2026-11-25 09:45"
  }
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "nt-1",
    category: "佣金通知",
    title: "新佣金入账 +RM 32.00",
    body: "订单 #P1028（翡翠手串）已结算，收益已转入可提现余额。",
    href: "/commissions",
    read: false,
    createdAt: "2026-12-13 18:05"
  },
  {
    id: "nt-2",
    category: "订单通知",
    title: "您的订单已发货",
    body: "订单 FJ2026121301（翡翠手串）已由 J&T Express 发出，点击查看物流。",
    href: "/orders/ord-1/tracking",
    read: false,
    createdAt: "2026-12-13 15:10"
  },
  {
    id: "nt-3",
    category: "课程通知",
    title: "《家居风水入门》开课提醒",
    body: "实体课将于 12月20日 10:00 AM 在吉隆坡 KLCC 雅集空间举行，请提前出示电子入场券。",
    href: "/my-courses/enr-1",
    read: false,
    createdAt: "2026-12-12 09:00"
  },
  {
    id: "nt-4",
    category: "活动通知",
    title: "冬至静心雅集开启预约",
    body: "VIP 会员可免费领取冬至香道沙龙体验席位，名额有限。",
    href: "/academy",
    read: true,
    createdAt: "2026-12-11 10:30"
  },
  {
    id: "nt-5",
    category: "佣金通知",
    title: "待结算佣金 +RM 360.00",
    body: "Lynn 团队完成八字基础班团体报名（#C1026），预计冷静期后结算。",
    href: "/commissions/com-3",
    read: true,
    createdAt: "2026-12-10 11:15"
  },
  {
    id: "nt-6",
    category: "系统通知",
    title: "福境 2.0 Demo 体验已就绪",
    body: "您当前处于 PHASE 1 交互演示模式，所有支付与提现均为模拟体验。",
    href: "/home",
    read: true,
    createdAt: "2026-12-09 08:00"
  },
  {
    id: "nt-7",
    category: "订单通知",
    title: "订单 FJ2026121102 已签收完成",
    body: "感谢购买青瓷香炉与檀香礼盒，已赠送 68 福气值。",
    href: "/orders/ord-2",
    read: true,
    createdAt: "2026-12-08 16:40"
  },
  {
    id: "nt-8",
    category: "课程通知",
    title: "新上线《2027 流年运势规划》直播课",
    body: "VIP 会员享早鸟优惠价 RM 98.00。",
    href: "/academy/course/annual-fortune-2027",
    read: true,
    createdAt: "2026-12-07 14:00"
  },
  {
    id: "nt-9",
    category: "系统通知",
    title: "提现已模拟到账 RM 1,000.00",
    body: "提现单号 WD-20261204-001 已完成打款至 Maybank (****9966)。",
    href: "/wallet/withdraw/wd-1",
    read: true,
    createdAt: "2026-12-04 16:20"
  },
  {
    id: "nt-10",
    category: "活动通知",
    title: "连续签到赢取额外福气值",
    body: "每日签到领 20 福气值，连续 7 天额外加赠 80 福气值。",
    href: "/check-in",
    read: true,
    createdAt: "2026-12-01 09:00"
  }
];

export const INITIAL_COUPONS: CouponItem[] = [
  {
    id: "cp-1",
    code: "FJ20OFF",
    title: "VIP 满 RM150 立减 RM20",
    discountSen: 2000,
    minSpendSen: 15000,
    expiresAt: "2027-01-31",
    used: false
  },
  {
    id: "cp-2",
    code: "WELCOME10",
    title: "商城无门槛立减 RM10",
    discountSen: 1000,
    minSpendSen: 5000,
    expiresAt: "2027-02-28",
    used: false
  },
  {
    id: "cp-3",
    code: "COURSE30",
    title: "学院实体课专享 RM30 券",
    discountSen: 3000,
    minSpendSen: 20000,
    expiresAt: "2027-03-31",
    used: false
  }
];

export const INITIAL_PROMO_MATERIALS: PromotionMaterial[] = [
  {
    id: "pm-1",
    category: "会员邀请海报",
    title: "福境 · 轻盈东方生活会员邀请",
    subtitle: "加入福境 VIP，共享东方家居美学与课程礼遇",
    highlight: "扫码注册 · 自动绑定推荐人",
    image: "/assets/mascots/fortune-god-3d.jpg"
  },
  {
    id: "pm-2",
    category: "商品海报",
    title: "玉石精选 · 冰玉貔貅与翡翠手串",
    subtitle: "天然玉石匠心手作 · VIP 专享会员价",
    highlight: "全场满 RM150 西马包邮",
    image: "/assets/products/jade-pixiu-hero.jpg"
  },
  {
    id: "pm-3",
    category: "课程海报",
    title: "《家居风水入门》吉隆坡实体精修课",
    subtitle: "12月20日 10:00 AM · 1 天看懂现代户型优化",
    highlight: "早鸟席位 RM288（会员 RM258）",
    image: "/assets/courses/home-fengshui-cover.jpg"
  },
  {
    id: "pm-4",
    category: "品牌海报",
    title: "福境 FUJING · 东方美学新境",
    subtitle: "以浅青水墨之心，筑现代安宁之境",
    highlight: "Malaysia Lifestyle Membership",
    image: "/assets/landscape/hero-ink-cyan.svg"
  },
  {
    id: "pm-5",
    category: "活动海报",
    title: "2027 流年运势规划直播夜",
    subtitle: "九宫飞星布局 + 十二生肖年度提醒",
    highlight: "1月5日 20:30 线上直播",
    image: "/assets/courses/bazi-basics.svg"
  },
  {
    id: "pm-6",
    category: "商品海报",
    title: "清雅香道 · 青瓷香炉与老山檀礼盒",
    subtitle: "一缕清香，安顿都市日常",
    highlight: "组合入手更优惠",
    image: "/assets/products/celadon-incense.jpg"
  }
];

export const INITIAL_WISHES: WishItem[] = [
  {
    id: "wish-1",
    content: "愿家人身体健康，岁岁平安顺遂。",
    category: "平安",
    createdAt: "2026-12-10 21:15",
    privateOnly: true
  },
  {
    id: "wish-2",
    content: "愿新一年团队同心协力，事业稳步向上。",
    category: "事业",
    createdAt: "2026-12-03 08:40",
    privateOnly: true
  }
];

export const TODAY_FORTUNE = {
  dateSolar: "2026年12月14日 · 星期一",
  dateLunar: "丙午年 十一月初六",
  theme: "宜静心",
  keyword: "守静致远",
  luckyColor: "浅青色 · 象牙白",
  luckyNumber: "6 · 8",
  overallScore: 88,
  dimensions: [
    { label: "综合运势", score: 88, note: "气场清朗，适合梳理计划与稳步推进重要事项。" },
    { label: "事业运势", score: 86, note: "专注核心目标，易获团队与伙伴的信任支持。" },
    { label: "感情人际", score: 90, note: "沟通温和顺畅，适合与老友或客户茶叙交流。" },
    { label: "生活状态", score: 85, note: "放慢节奏，傍晚点一炷清香或散步有助舒缓身心。" }
  ],
  suitable: ["整理书桌", "品茶阅读", "团队沟通", "规划年度目标"],
  avoid: ["仓促决定", "情绪焦躁", "熬夜透支"]
};

export const INITIAL_FAVORITE_IDS = [
  "prod-1", "prod-2", "prod-3", "prod-4", "prod-5", "prod-6",
  "prod-7", "prod-8", "prod-9", "prod-10", "prod-11", "prod-12"
];
