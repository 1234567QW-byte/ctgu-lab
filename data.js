// ============================================================================
// 课题组网站数据配置文件 (直接修改此处即可更新全站中英文内容)
// ============================================================================

window.LAB_DATA = {
  lab: {
    zh: {
      name: "摩擦学与表面工程实验室",
      sub: "Tribology & Surface Engineering Lab · CTGU",
      footerDesc: "依托三峡大学机械与智能制造学院及水电机械设计与维护湖北省重点实验室，聚焦超疏水防结冰、功能表面设计与故障诊断。",
      addr: "湖北省宜昌市大学路8号 · 三峡大学机械与智能制造学院"
    },
    en: {
      name: "Tribology & Surface Engineering Lab",
      sub: "Prof. Meiyun Zhao's Group · China Three Gorges University",
      footerDesc: "Affiliated with College of Mechanical and Intelligent Manufacturing and Hubei Key Laboratory of Hydroelectric Machinery Design & Maintenance, CTGU.",
      addr: "No. 8 Daxue Road, Yichang, Hubei · China Three Gorges University"
    }
  },

  nav: [
    { id: "home", zh: "首页", en: "Home" },
    { id: "research", zh: "研究方向", en: "Research" },
    { id: "news", zh: "新闻中心", en: "News" },
    { id: "publications", zh: "科研成果", en: "Publications" },
    { id: "members", zh: "课题组成员", en: "Members" },
    { id: "activities", zh: "学术活动", en: "Activities" },
    { id: "recruitment", zh: "招生招聘", en: "Join Us" },
    { id: "contact", zh: "联系我们", en: "Contact" },
    { id: "memories", zh: "记忆印象", en: "Memories" }
  ],

  banners: {
    research: {
      kicker: "RESEARCH DIRECTIONS",
      zhTitle: "研究方向",
      enTitle: "Research Directions",
      zhSub: "超疏水防结冰 × 功能表面设计 × 故障诊断",
      enSub: "Superhydrophobic Anti-Icing × Functional Surface Design × Fault Diagnosis"
    },
    news: {
      kicker: "NEWS & UPDATES",
      zhTitle: "新闻中心",
      enTitle: "News & Highlights",
      zhSub: "课题组最新科研进展、项目获批与获奖动态",
      enSub: "Latest research breakthroughs, grants, and group milestones"
    },
    publications: {
      kicker: "PUBLICATIONS & PATENTS",
      zhTitle: "科研成果",
      enTitle: "Publications",
      zhSub: "代表性高水平期刊论文、授权发明专利与开源数据集",
      enSub: "Selected peer-reviewed articles, patents, and open datasets"
    },
    members: {
      kicker: "TEAM & PEOPLE",
      zhTitle: "课题组成员",
      enTitle: "Group Members",
      zhSub: "学科交叉、团结协作的科研创新团队",
      enSub: "An interdisciplinary team driven by curiosity and engineering rigor"
    },
    activities: {
      kicker: "ACADEMIC ACTIVITIES",
      zhTitle: "学术活动",
      enTitle: "Academic Activities",
      zhSub: "国际会议交流、课题组 Seminar 与产学研合作",
      enSub: "Conferences, weekly seminars, and industry collaborations"
    },
    recruitment: {
      kicker: "JOIN AISID LAB",
      zhTitle: "招生招聘",
      enTitle: "Join Us",
      zhSub: "诚邀对表面工程、人工智能与智能运维感兴趣的同学加入",
      enSub: "Recruiting PhD/Master students, Postdocs, and Undergraduate researchers"
    },
    contact: {
      kicker: "GET IN TOUCH",
      zhTitle: "联系我们",
      enTitle: "Contact Us",
      zhSub: "欢迎学术交流、科研合作与报考咨询",
      enSub: "Welcome academic collaborations and prospective student inquiries"
    },
    memories: {
      kicker: "MEMORIES & MOMENTS",
      zhTitle: "记忆印象",
      enTitle: "Memories & Moments",
      zhSub: "记录课题组难忘的科研瞬间、团队合影与精彩视频",
      enSub: "Cherished lab moments, group photos, and memorable videos"
    }
  },

  hero: {
    zh: {
      badge: "三峡大学 · 水电机械设计与维护湖北省重点实验室",
      title: "<span class='highlight'>超疏水防结冰</span>、<span class='highlight'>功能表面设计</span>与<span class='highlight'>故障诊断</span>",
      lead: "立足三峡大学机械与智能制造学院，面向水电装备、风力发电与输电线路防冰及高端旋转机械安全运维需求，深入开展超疏水防结冰机理、激光微纳功能表面设计与机械故障诊断研究。",
      cta1: "探索研究方向",
      cta2: "课题组成员"
    },
    en: {
      badge: "CTGU · Hubei Key Lab of Hydroelectric Machinery Design & Maintenance",
      title: "<span class='highlight'>Anti-Icing</span>, <span class='highlight'>Functional Surfaces</span> &amp; <span class='highlight'>Fault Diagnosis</span>",
      lead: "Based at China Three Gorges University, our group addresses operational reliability in hydro/wind power and transmission systems through superhydrophobic anti-icing, functional surface design, and mechanical fault diagnosis.",
      cta1: "Explore Research",
      cta2: "Meet Our Team"
    },
    metrics: [
      { val: "160°+", zh: "超疏水静态接触角", en: "Water Contact Angle" },
      { val: "Laser", zh: "激光微纳功能表面", en: "Functional Texturing" },
      { val: "AE+DL", zh: "声振融合故障诊断", en: "Acoustic & Vibration PHM" },
      { val: "CTGU", zh: "三峡大学机械与智能制造学院", en: "Mech. & Intelligent Mfg." }
    ]
  },

  researchDirections: [
    {
      id: "anti-icing",
      num: "DIRECTION 01",
      image: "assets/research-anti-icing.svg",
      zhTitle: "超疏水防结冰",
      enTitle: "Superhydrophobic & Anti-Icing",
      zhDesc: "围绕液滴-冷壁面界面相变与润湿动力学，构建兼具超低冰粘附强度与长效服役稳定性的仿生防/除冰界面，抑制异质成核并延长结冰时间。",
      enDesc: "Engineering superhydrophobic interfaces to achieve Cassie-Baxter wetting stability, delayed ice nucleation, ultra-low ice adhesion, and active-passive synergistic de-icing.",
      zhPoints: [
        "Cassie-Baxter 润湿态稳定性与界面气垫调控",
        "过冷水滴撞击回弹动力学与结冰延迟机理",
        "电热/光热协同主动-被动一体化防除冰技术",
        "复合绝缘子与风电叶片极端覆冰防护应用"
      ],
      enPoints: [
        "Cassie-Baxter wetting stability & interfacial air cushion",
        "Supercooled droplet impact & delayed ice nucleation",
        "Electrothermal / photothermal synergistic de-icing",
        "Anti-icing for composite insulators & wind turbine blades"
      ]
    },
    {
      id: "functional-surface",
      num: "DIRECTION 02",
      image: "assets/research-functional-surface.svg",
      zhTitle: "功能表面设计",
      enTitle: "Functional Surface Design",
      zhDesc: "采用超快/皮秒激光微纳加工、表面织构设计与复合涂层改性等手段，在硅橡胶、金属及复合材料基底上实现自清洁、减摩耐磨与耐污闪等多功能集成。",
      enDesc: "Utilizing ultrafast laser micro-nano texturing and surface modification on silicone rubber, metals, and composites to achieve self-cleaning, tribological wear resistance, and durability.",
      zhPoints: [
        "超快/皮秒激光微纳多级织构精确设计与制备",
        "工程表面载流摩擦学与抗磨损延寿机理",
        "无氟环保自清洁、抗污闪与耐腐蚀功能涂层",
        "极端服役环境下的表面结构-性能构效关系"
      ],
      enPoints: [
        "Ultrafast laser hierarchical micro-nano texturing",
        "Current-carrying tribology & wear-resistance mechanisms",
        "Fluorine-free self-cleaning & anti-pollution coatings",
        "Structure-property relationships in harsh environments"
      ]
    },
    {
      id: "fault-diagnosis",
      num: "DIRECTION 03",
      image: "assets/research-fault-diagnosis.svg",
      zhTitle: "故障诊断",
      enTitle: "Mechanical Fault Diagnosis",
      zhDesc: "融合机械动力学机理与智能信号处理算法，针对水电机组、滚动轴承及旋转机械在强噪声、变工况下的早期微弱故障，实现高鲁棒性监测与诊断。",
      enDesc: "Combining mechanical dynamics with intelligent signal processing to detect incipient faults in hydroelectric units, bearings, and rotating machinery under complex conditions.",
      zhPoints: [
        "非平稳振动与声发射信号特征提取及损伤定位",
        "深度学习与物理信息驱动的智能故障识别",
        "水电机组及机械结合部运行状态监测与评估",
        "变工况/覆冰失衡下的设备健康管理与寿命预测"
      ],
      enPoints: [
        "Vibration & acoustic emission feature extraction & localization",
        "Deep learning & physics-informed fault identification",
        "Condition monitoring for hydroelectric units & joints",
        "Health management under variable & icing conditions"
      ]
    }
  ],

  synergy: {
    zhTitle: "学科交叉特色：极端覆冰服役装备「主动防冰 + 智能诊断」一体化",
    enTitle: "Cross-Disciplinary Synergy: Integrated Anti-Icing & Smart Diagnostics",
    zhDesc: "将超疏水防冰表面的界面传感特性与机械振动故障诊断算法深度融合，实现对风电叶片及航空旋转部件结冰状态的早期感知、自适应电热除冰触发与机械健康评估闭环。",
    enDesc: "Integrating surface icing sensing with vibration-based fault diagnostics to achieve early icing awareness, adaptive de-icing triggering, and structural health monitoring for wind turbines and aerospace rotors."
  },

  memberTabs: [
    { id: "pi", zh: "课题组负责人", en: "Principal Investigator" },
    { id: "master", zh: "硕士", en: "Master Students" },
    { id: "undergrad", zh: "本科生", en: "Undergraduates" },
    { id: "alumni", zh: "已毕业学生", en: "Alumni" }
  ],

  pi: {
    photo: "assets/pi-photo.jpg",
    zhName: "赵美云",
    enName: "Prof. Meiyun Zhao",
    zhRole: "课题组负责人 · 三峡大学教授 / 硕士生·博士生导师",
    enRole: "Principal Investigator · Professor, China Three Gorges University",
    tags: ["超疏水防结冰", "功能表面设计", "故障诊断"],
    zhBio: [
      "赵美云，三峡大学机械与智能制造学院教授、课题组负责人，依托水电机械设计与维护湖北省重点实验室开展教学与科研工作。长期致力于表面工程与机械装备可靠性领域的交叉研究。",
      "在超疏水与防冰设计方向，团队重点围绕激光微纳加工（激光雕刻、超快/皮秒激光复合织构）在硅橡胶、金属及复合材料表面构建微纳多级结构，深入揭示 Cassie-Baxter 润湿态稳定性、液滴动态回弹与结冰延迟机理，并探索电热-超疏水主被动协同防除冰技术，服务于电力复合绝缘子防污防冰、风电叶片抗冰等工程场景。",
      "在机械故障诊断与装备运维方向，聚焦水电机组及旋转机械的振动与声发射信号分析、损伤定位、载流摩擦与机械结合部状态监测及智能故障识别研究。注重本科生与研究生的科研训练和工程实践能力培养，欢迎机械工程、材料科学、力学及智能制造等相关专业同学加入课题组。"
    ],
    enBio: [
      "Prof. Meiyun Zhao is a Professor in the College of Mechanical and Intelligent Manufacturing at China Three Gorges University (CTGU), conducting research within the Hubei Key Laboratory of Hydroelectric Machinery Design & Maintenance.",
      "In superhydrophobic and anti-icing surface design, her group utilizes laser micro-nano machining on silicone rubber, metals, and composites to fabricate hierarchical textures, investigating Cassie-Baxter wetting robustness, droplet dynamics, delayed ice nucleation, and electrothermal-superhydrophobic synergistic de-icing for composite insulators and wind turbine blades.",
      "In mechanical fault diagnosis and equipment maintenance, her research covers vibration and acoustic emission signal analysis, damage localization, current-carrying tribology, and intelligent condition monitoring for rotating and hydroelectric machinery."
    ],
    links: [
      { label: "三峡大学机械与智能制造学院", url: "#contact" },
      { label: "代表性研究方向", url: "#research" },
      { label: "Email: zhaomeiyun@ctgu.edu.cn", url: "mailto:zhaomeiyun@ctgu.edu.cn" }
    ]
  },

  members: {
    master: [],
    undergrad: [],
    alumni: []
  },

  // 在下方数组中添加或修改论文，也可直接在网页点击「+ 添加成果」
  publications: [],

  // 在下方数组中添加或修改新闻，也可直接在网页点击「+ 添加新闻」
  news: [],

  // 在下方数组中添加或修改学术活动，也可直接在网页点击「+ 添加活动」
  activities: [],

  // 在下方数组中添加或修改招生招聘板块，也可直接在网页点击「+ 添加招生信息」
  recruitment: [],

  // 记忆印象：可在网页直接点击「+ 上传照片 / 视频」上传保存
  memories: []
};
