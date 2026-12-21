// 《史记》能力问题查询台数据（file:// 直开兜底；HTTP 下优先读取 data/json/cq.json）
// 由 research/build_cq.js 生成：语料逐篇实测 + 站内实体数据派生。
window.SHIJI_CQ = {
 "meta": {
  "title": "能力问题 · 作答台",
  "subtitle": "能力问题（Competency Questions）是本体的验收标准：本体若立得住，就应能逐条作答。本页把站内数据可支撑者做成交互入口，数据未备者如实标缺。",
  "counts": {
   "total": 8,
   "answerable": 4,
   "partial": 2,
   "gap": 2
  },
  "axes": [
   "A1 版本注疏",
   "A2 篇章体例",
   "A3 人物谱系",
   "A4 时代典制"
  ],
  "method": [
   "可作答者一律由站内既有数据实时计算，答案可回溯到具体文件与字段，不作生成式发挥。",
   "凡数据未备者标为「待补」，并指出所缺的类与属性，便于后续补数后即时转绿。",
   "统计口径：语料检索以逐篇全文为准，版本互异处并列存疑，不取其一。"
  ],
  "sourceNote": "数据源：catalog.json、figures.json、events.json、themes.json 与 corpus 语料；问题定义取自本体 schema 的 competencyQuestions 字段。"
 },
 "questions": [
  {
   "id": "CQ1",
   "q": "《史记》一百三十篇各属五体何体、居第几卷？",
   "short": "五体·篇卷",
   "by": "A2 × L4",
   "status": "answerable",
   "ui": "chapter",
   "dataset": "catalog.json · chapters（130 篇）＋ bodies（五体）",
   "answer": "选篇即出：所属五体、卷次、篇序、时代、篇旨与该篇库内人物。"
  },
  {
   "id": "CQ2",
   "q": "某篇同名的异文在宋刻本与修订本中如何不同？",
   "short": "异文对校",
   "by": "A1 × L4",
   "status": "gap",
   "ui": "gap",
   "dataset": "需 VariantReading（异文）实例：occursIn / variantKind / variantText / referenceText / annotatedBy",
   "answer": "本体已立 VariantReading 一类并定义五属性，然站内尚未逐篇比勘异文，故此问暂无可引数据。"
  },
  {
   "id": "CQ3",
   "q": "某历史人物出现在哪些篇目中，身份为何？",
   "short": "人物·篇目",
   "by": "A3 × L5",
   "status": "answerable",
   "ui": "figure",
   "dataset": "figures.json · items（245 人：role / chapters[{id,role}]）",
   "answer": "选人即出：身份类目、见于诸篇及其主传／附见／旁见之别，并可跳转篇目。"
  },
  {
   "id": "CQ4",
   "q": "「太史公曰」在哪些篇目出现、涉及哪些史义概念？",
   "short": "太史公曰",
   "by": "A2 × L2",
   "status": "answerable",
   "ui": "taishigong",
   "dataset": "corpus 语料实测（Kanripo 校本）＋ themes.json 八议题",
   "answer": "逐篇列出篇末论赞之有无与处数，并给出所属议题（史义概念层）之关涉篇目。"
  },
  {
   "id": "CQ5",
   "q": "八书各记何种典章制度，其沿革如何？",
   "short": "八书·典制",
   "by": "A4 × L5",
   "status": "answerable",
   "ui": "book",
   "dataset": "catalog.json（body=shu 的 8 篇）＋ 篇旨",
   "answer": "八书一览：卷次、所记制度、篇旨所述沿革。"
  },
  {
   "id": "CQ6",
   "q": "某个诸侯国的世系与都城、重大事件如何串接？",
   "short": "世系·大事",
   "by": "A4 × L3",
   "status": "partial",
   "ui": "state",
   "dataset": "events.json · lineages（20 家）＋ events（人物求交）",
   "answer": "世系与大事可串接；「都城」一项站内无国—都关联数据，如实标缺。"
  },
  {
   "id": "CQ7",
   "q": "某段记载的史源层级是什么（六经旧典还是传闻口述）？",
   "short": "史源层级",
   "by": "A2 × L6",
   "status": "gap",
   "ui": "gap",
   "dataset": "需 sourceTier 逐段标注（classic / preqin / qinhan / hearsay / sighted）",
   "answer": "词表已定义五级史源，然尚未逐段落标，故此问暂无可引数据。"
  },
  {
   "id": "CQ8",
   "q": "《史记》与《左传》《战国策》《汉书》的互文对应在哪里？",
   "short": "互文对照",
   "by": "A4 × L6",
   "status": "partial",
   "ui": "intertext",
   "dataset": "events.json · crossBookMap（10 组，均对《汉书》）",
   "answer": "《汉书》部分可答（10 组篇目对照）；《左传》《战国策》《尚书》待建。"
  }
 ],
 "cq1": {},
 "cq4": {
  "total": 137,
  "chaptersWith": 125,
  "chapters": [
   {
    "id": "sj001",
    "title": "五帝本纪",
    "volume": 1,
    "bodyLabel": "本纪",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.95
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj002",
    "title": "夏本纪",
    "volume": 2,
    "bodyLabel": "本纪",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.97
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj003",
    "title": "殷本纪",
    "volume": 3,
    "bodyLabel": "本纪",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.977
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj004",
    "title": "周本纪",
    "volume": 4,
    "bodyLabel": "本纪",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.985
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj005",
    "title": "秦本纪",
    "volume": 5,
    "bodyLabel": "本纪",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.993
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj006",
    "title": "秦始皇本纪",
    "volume": 6,
    "bodyLabel": "本纪",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.718
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj007",
    "title": "项羽本纪",
    "volume": 7,
    "bodyLabel": "本纪",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.982
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj008",
    "title": "高祖本纪",
    "volume": 8,
    "bodyLabel": "本纪",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.989
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj009",
    "title": "吕太后本纪",
    "volume": 9,
    "bodyLabel": "本纪",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.985
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj010",
    "title": "孝文本纪",
    "volume": 10,
    "bodyLabel": "本纪",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.99
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj011",
    "title": "孝景本纪",
    "volume": 11,
    "bodyLabel": "本纪",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.944
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj012",
    "title": "孝武本纪",
    "volume": 12,
    "bodyLabel": "本纪",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.988
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj013",
    "title": "三代世表",
    "volume": 13,
    "bodyLabel": "表",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.005
    ],
    "roles": [
     "篇首发端"
    ]
   },
   {
    "id": "sj014",
    "title": "十二诸侯年表",
    "volume": 14,
    "bodyLabel": "表",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.021
    ],
    "roles": [
     "篇首发端"
    ]
   },
   {
    "id": "sj015",
    "title": "六国年表",
    "volume": 15,
    "bodyLabel": "表",
    "count": 0,
    "baiwenCount": 0,
    "ratios": [],
    "roles": []
   },
   {
    "id": "sj016",
    "title": "秦楚之际月表",
    "volume": 16,
    "bodyLabel": "表",
    "count": 0,
    "baiwenCount": 0,
    "ratios": [],
    "roles": []
   },
   {
    "id": "sj017",
    "title": "汉兴以来诸侯王年表",
    "volume": 17,
    "bodyLabel": "表",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.002
    ],
    "roles": [
     "篇首发端"
    ]
   },
   {
    "id": "sj018",
    "title": "高祖功臣侯者年表",
    "volume": 18,
    "bodyLabel": "表",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.001
    ],
    "roles": [
     "篇首发端"
    ]
   },
   {
    "id": "sj019",
    "title": "惠景间侯者年表",
    "volume": 19,
    "bodyLabel": "表",
    "count": 0,
    "baiwenCount": 0,
    "ratios": [],
    "roles": []
   },
   {
    "id": "sj020",
    "title": "建元以来侯者年表",
    "volume": 20,
    "bodyLabel": "表",
    "count": 2,
    "baiwenCount": 1,
    "ratios": [
     0.002,
     0.012
    ],
    "roles": [
     "篇首发端",
     "篇首发端"
    ]
   },
   {
    "id": "sj021",
    "title": "建元已来王子侯者年表",
    "volume": 21,
    "bodyLabel": "表",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.007
    ],
    "roles": [
     "篇首发端"
    ]
   },
   {
    "id": "sj022",
    "title": "汉兴以来将相名臣年表",
    "volume": 22,
    "bodyLabel": "表",
    "count": 0,
    "baiwenCount": 0,
    "ratios": [],
    "roles": []
   },
   {
    "id": "sj023",
    "title": "礼书",
    "volume": 23,
    "bodyLabel": "书",
    "count": 2,
    "baiwenCount": 2,
    "ratios": [
     0.005,
     0.822
    ],
    "roles": [
     "篇首发端",
     "篇末论赞"
    ]
   },
   {
    "id": "sj024",
    "title": "乐书",
    "volume": 24,
    "bodyLabel": "书",
    "count": 2,
    "baiwenCount": 2,
    "ratios": [
     0.002,
     0.952
    ],
    "roles": [
     "篇首发端",
     "篇末论赞"
    ]
   },
   {
    "id": "sj025",
    "title": "律书",
    "volume": 25,
    "bodyLabel": "书",
    "count": 2,
    "baiwenCount": 2,
    "ratios": [
     0.274,
     0.979
    ],
    "roles": [
     "篇中夹议",
     "篇末论赞"
    ]
   },
   {
    "id": "sj026",
    "title": "历书",
    "volume": 26,
    "bodyLabel": "书",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.045
    ],
    "roles": [
     "篇首发端"
    ]
   },
   {
    "id": "sj027",
    "title": "天官书",
    "volume": 27,
    "bodyLabel": "书",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.839
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj028",
    "title": "封禅书",
    "volume": 28,
    "bodyLabel": "书",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.993
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj029",
    "title": "河渠书",
    "volume": 29,
    "bodyLabel": "书",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.947
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj030",
    "title": "平准书",
    "volume": 30,
    "bodyLabel": "书",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.929
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj031",
    "title": "吴太伯世家",
    "volume": 31,
    "bodyLabel": "世家",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.981
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj032",
    "title": "齐太公世家",
    "volume": 32,
    "bodyLabel": "世家",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.99
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj033",
    "title": "鲁周公世家",
    "volume": 33,
    "bodyLabel": "世家",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.987
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj034",
    "title": "燕召公世家",
    "volume": 34,
    "bodyLabel": "世家",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.974
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj035",
    "title": "管蔡世家",
    "volume": 35,
    "bodyLabel": "世家",
    "count": 2,
    "baiwenCount": 2,
    "ratios": [
     0.644,
     0.979
    ],
    "roles": [
     "篇中夹议",
     "篇末论赞"
    ]
   },
   {
    "id": "sj036",
    "title": "陈杞世家",
    "volume": 36,
    "bodyLabel": "世家",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.968
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj037",
    "title": "卫康叔世家",
    "volume": 37,
    "bodyLabel": "世家",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.981
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj038",
    "title": "宋微子世家",
    "volume": 38,
    "bodyLabel": "世家",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.974
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj039",
    "title": "晋世家",
    "volume": 39,
    "bodyLabel": "世家",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.994
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj040",
    "title": "楚世家",
    "volume": 40,
    "bodyLabel": "世家",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.993
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj041",
    "title": "越王勾践世家",
    "volume": 41,
    "bodyLabel": "世家",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.978
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj042",
    "title": "郑世家",
    "volume": 42,
    "bodyLabel": "世家",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.986
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj043",
    "title": "赵世家",
    "volume": 43,
    "bodyLabel": "世家",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.993
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj044",
    "title": "魏世家",
    "volume": 44,
    "bodyLabel": "世家",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.985
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj045",
    "title": "韩世家",
    "volume": 45,
    "bodyLabel": "世家",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.976
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj046",
    "title": "田敬仲完世家",
    "volume": 46,
    "bodyLabel": "世家",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.986
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj047",
    "title": "孔子世家",
    "volume": 47,
    "bodyLabel": "世家",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.984
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj048",
    "title": "陈涉世家",
    "volume": 48,
    "bodyLabel": "世家",
    "count": 0,
    "baiwenCount": 0,
    "ratios": [],
    "roles": []
   },
   {
    "id": "sj049",
    "title": "外戚世家",
    "volume": 49,
    "bodyLabel": "世家",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.056
    ],
    "roles": [
     "篇首发端"
    ]
   },
   {
    "id": "sj050",
    "title": "楚元王世家",
    "volume": 50,
    "bodyLabel": "世家",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.878
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj051",
    "title": "荆燕世家",
    "volume": 51,
    "bodyLabel": "世家",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.944
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj052",
    "title": "齐悼惠王世家",
    "volume": 52,
    "bodyLabel": "世家",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.986
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj053",
    "title": "萧相国世家",
    "volume": 53,
    "bodyLabel": "世家",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.957
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj054",
    "title": "曹相国世家",
    "volume": 54,
    "bodyLabel": "世家",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.964
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj055",
    "title": "留侯世家",
    "volume": 55,
    "bodyLabel": "世家",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.974
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj056",
    "title": "陈丞相世家",
    "volume": 56,
    "bodyLabel": "世家",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.973
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj057",
    "title": "绛侯周勃世家",
    "volume": 57,
    "bodyLabel": "世家",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.968
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj058",
    "title": "梁孝王世家",
    "volume": 58,
    "bodyLabel": "世家",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.604
    ],
    "roles": [
     "篇中夹议"
    ]
   },
   {
    "id": "sj059",
    "title": "五宗世家",
    "volume": 59,
    "bodyLabel": "世家",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.963
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj060",
    "title": "三王世家",
    "volume": 60,
    "bodyLabel": "世家",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.508
    ],
    "roles": [
     "篇中夹议"
    ]
   },
   {
    "id": "sj061",
    "title": "伯夷列传",
    "volume": 61,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.151
    ],
    "roles": [
     "篇中夹议"
    ]
   },
   {
    "id": "sj062",
    "title": "管晏列传",
    "volume": 62,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.819
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj063",
    "title": "老子韩非列传",
    "volume": 63,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.965
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj064",
    "title": "司马穰苴列传",
    "volume": 64,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.905
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj065",
    "title": "孙子吴起列传",
    "volume": 65,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.958
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj066",
    "title": "伍子胥列传",
    "volume": 66,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.969
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj067",
    "title": "仲尼弟子列传",
    "volume": 67,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.988
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj068",
    "title": "商君列传",
    "volume": 68,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.968
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj069",
    "title": "苏秦列传",
    "volume": 69,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.988
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj070",
    "title": "张仪列传",
    "volume": 70,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.99
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj071",
    "title": "樗里子甘茂列传",
    "volume": 71,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.976
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj072",
    "title": "穰侯列传",
    "volume": 72,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.966
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj073",
    "title": "白起王翦列传",
    "volume": 73,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.966
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj074",
    "title": "孟子荀卿列传",
    "volume": 74,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.011
    ],
    "roles": [
     "篇首发端"
    ]
   },
   {
    "id": "sj075",
    "title": "孟尝君列传",
    "volume": 75,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.983
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj076",
    "title": "平原君虞卿列传",
    "volume": 76,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.97
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj077",
    "title": "魏公子列传",
    "volume": 77,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.973
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj078",
    "title": "春申君列传",
    "volume": 78,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.977
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj079",
    "title": "范雎蔡泽列传",
    "volume": 79,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.986
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj080",
    "title": "乐毅列传",
    "volume": 80,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.955
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj081",
    "title": "廉颇蔺相如列传",
    "volume": 81,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.981
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj082",
    "title": "田单列传",
    "volume": 82,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.727
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj083",
    "title": "鲁仲连邹阳列传",
    "volume": 83,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.982
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj084",
    "title": "屈原贾生列传",
    "volume": 84,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.973
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj085",
    "title": "吕不韦列传",
    "volume": 85,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.95
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj086",
    "title": "刺客列传",
    "volume": 86,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.984
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj087",
    "title": "李斯列传",
    "volume": 87,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.984
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj088",
    "title": "蒙恬列传",
    "volume": 88,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.942
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj089",
    "title": "张耳陈馀列传",
    "volume": 89,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.975
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj090",
    "title": "魏豹彭越列传",
    "volume": 90,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.94
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj091",
    "title": "黥布列传",
    "volume": 91,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.97
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj092",
    "title": "淮阴侯列传",
    "volume": 92,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.982
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj093",
    "title": "韩信卢绾列传",
    "volume": 93,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.948
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj094",
    "title": "田儋列传",
    "volume": 94,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.934
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj095",
    "title": "樊郦滕灌列传",
    "volume": 95,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.983
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj096",
    "title": "张丞相列传",
    "volume": 96,
    "bodyLabel": "列传",
    "count": 2,
    "baiwenCount": 1,
    "ratios": [
     0.668,
     0.97
    ],
    "roles": [
     "篇末论赞",
     "篇末论赞"
    ]
   },
   {
    "id": "sj097",
    "title": "郦生陆贾列传",
    "volume": 97,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.978
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj098",
    "title": "傅靳蒯成列传",
    "volume": 98,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.925
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj099",
    "title": "刘敬叔孙通列传",
    "volume": 99,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.962
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj100",
    "title": "季布栾布列传",
    "volume": 100,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.93
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj101",
    "title": "袁盎晁错列传",
    "volume": 101,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.964
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj102",
    "title": "张释之冯唐列传",
    "volume": 102,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.961
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj103",
    "title": "万石张叔列传",
    "volume": 103,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.969
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj104",
    "title": "田叔列传",
    "volume": 104,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.472
    ],
    "roles": [
     "篇中夹议"
    ]
   },
   {
    "id": "sj105",
    "title": "扁鹊仓公列传",
    "volume": 105,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.99
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj106",
    "title": "吴王濞列传",
    "volume": 106,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.975
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj107",
    "title": "魏其武安侯列传",
    "volume": 107,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.973
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj108",
    "title": "韩长孺列传",
    "volume": 108,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.972
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj109",
    "title": "李将军列传",
    "volume": 109,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.97
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj110",
    "title": "匈奴列传",
    "volume": 110,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.987
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj111",
    "title": "卫将军骠骑列传",
    "volume": 111,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.982
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj112",
    "title": "平津侯主父列传",
    "volume": 112,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.828
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj113",
    "title": "南越列传",
    "volume": 113,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.963
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj114",
    "title": "东越列传",
    "volume": 114,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.945
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj115",
    "title": "朝鲜列传",
    "volume": 115,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.953
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj116",
    "title": "西南夷列传",
    "volume": 116,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.938
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj117",
    "title": "司马相如列传",
    "volume": 117,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.987
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj118",
    "title": "淮南衡山列传",
    "volume": 118,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.985
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj119",
    "title": "循吏列传",
    "volume": 119,
    "bodyLabel": "列传",
    "count": 2,
    "baiwenCount": 2,
    "ratios": [
     0.014,
     0.945
    ],
    "roles": [
     "篇首发端",
     "篇末论赞"
    ]
   },
   {
    "id": "sj120",
    "title": "汲郑列传",
    "volume": 120,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.96
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj121",
    "title": "儒林列传",
    "volume": 121,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.004
    ],
    "roles": [
     "篇首发端"
    ]
   },
   {
    "id": "sj122",
    "title": "酷吏列传",
    "volume": 122,
    "bodyLabel": "列传",
    "count": 2,
    "baiwenCount": 2,
    "ratios": [
     0.012,
     0.966
    ],
    "roles": [
     "篇首发端",
     "篇末论赞"
    ]
   },
   {
    "id": "sj123",
    "title": "大宛列传",
    "volume": 123,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.983
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj124",
    "title": "游侠列传",
    "volume": 124,
    "bodyLabel": "列传",
    "count": 2,
    "baiwenCount": 2,
    "ratios": [
     0.09,
     0.968
    ],
    "roles": [
     "篇首发端",
     "篇末论赞"
    ]
   },
   {
    "id": "sj125",
    "title": "佞幸列传",
    "volume": 125,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.969
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj126",
    "title": "滑稽列传",
    "volume": 126,
    "bodyLabel": "列传",
    "count": 2,
    "baiwenCount": 2,
    "ratios": [
     0.011,
     0.346
    ],
    "roles": [
     "篇首发端",
     "篇中夹议"
    ]
   },
   {
    "id": "sj127",
    "title": "日者列传",
    "volume": 127,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.795
    ],
    "roles": [
     "篇末论赞"
    ]
   },
   {
    "id": "sj128",
    "title": "龟策列传",
    "volume": 128,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.002
    ],
    "roles": [
     "篇首发端"
    ]
   },
   {
    "id": "sj129",
    "title": "货殖列传",
    "volume": 129,
    "bodyLabel": "列传",
    "count": 1,
    "baiwenCount": 1,
    "ratios": [
     0.015
    ],
    "roles": [
     "篇首发端"
    ]
   },
   {
    "id": "sj130",
    "title": "太史公自序",
    "volume": 130,
    "bodyLabel": "列传",
    "count": 3,
    "baiwenCount": 4,
    "ratios": [
     0.213,
     0.225,
     0.304
    ],
    "roles": [
     "篇中夹议",
     "篇中夹议",
     "篇中夹议"
    ]
   }
  ],
  "noComment": [
   {
    "id": "sj015",
    "title": "六国年表",
    "bodyLabel": "表"
   },
   {
    "id": "sj016",
    "title": "秦楚之际月表",
    "bodyLabel": "表"
   },
   {
    "id": "sj019",
    "title": "惠景间侯者年表",
    "bodyLabel": "表"
   },
   {
    "id": "sj022",
    "title": "汉兴以来将相名臣年表",
    "bodyLabel": "表"
   },
   {
    "id": "sj048",
    "title": "陈涉世家",
    "bodyLabel": "世家"
   }
  ],
  "multi": [
   {
    "id": "sj020",
    "title": "建元以来侯者年表",
    "count": 2
   },
   {
    "id": "sj023",
    "title": "礼书",
    "count": 2
   },
   {
    "id": "sj024",
    "title": "乐书",
    "count": 2
   },
   {
    "id": "sj025",
    "title": "律书",
    "count": 2
   },
   {
    "id": "sj035",
    "title": "管蔡世家",
    "count": 2
   },
   {
    "id": "sj096",
    "title": "张丞相列传",
    "count": 2
   },
   {
    "id": "sj119",
    "title": "循吏列传",
    "count": 2
   },
   {
    "id": "sj122",
    "title": "酷吏列传",
    "count": 2
   },
   {
    "id": "sj124",
    "title": "游侠列传",
    "count": 2
   },
   {
    "id": "sj126",
    "title": "滑稽列传",
    "count": 2
   },
   {
    "id": "sj130",
    "title": "太史公自序",
    "count": 3
   }
  ],
  "source": "corpus/texts/chapters/kanripo（Kanripo 校本·繁体，逐篇全文检索）",
  "crossCheck": {
   "alt": "baiwen（白文繁体）",
   "total": 136,
   "diff": [
    {
     "id": "sj020",
     "title": "建元以来侯者年表",
     "kanripo": 2,
     "baiwen": 1
    },
    {
     "id": "sj096",
     "title": "张丞相列传",
     "kanripo": 2,
     "baiwen": 1
    },
    {
     "id": "sj130",
     "title": "太史公自序",
     "kanripo": 3,
     "baiwen": 4
    }
   ],
   "note": "两本计 3 篇互异：校本传作两见而白文本作一见者，属版本传写之别，非本站漏收，故并列存疑。"
  },
  "concepts": [
   {
    "id": "tianren",
    "title": "天人之际：天道与人事的边界",
    "thesis": "司马迁追问\"天人之际\"，却把解释权交还给人事——天道渺茫可存疑，民心、形势与个人抉择才是历史成败的实据。",
    "chapters": [
     {
      "id": "sj061",
      "title": "伯夷列传"
     },
     {
      "id": "sj007",
      "title": "项羽本纪"
     },
     {
      "id": "sj008",
      "title": "高祖本纪"
     }
    ]
   },
   {
    "id": "tongbian",
    "title": "通古今之变：三千年的变革长链",
    "thesis": "《史记》以\"变\"为史眼，把黄帝到汉武帝三千年串成一条有因有革的链条——不是循环，而是\"事势之流，相激使然\"。",
    "chapters": [
     {
      "id": "sj015",
      "title": "六国年表"
     },
     {
      "id": "sj016",
      "title": "秦楚之际月表"
     },
     {
      "id": "sj030",
      "title": "平准书"
     },
     {
      "id": "sj006",
      "title": "秦始皇本纪"
     }
    ]
   },
   {
    "id": "yijia",
    "title": "成一家之言：史识与批判精神",
    "thesis": "《史记》不是档案汇编，而是带着明确价值判断的\"一家之言\"；褒贬不诉诸口号，而藏在叙事的详略、对比与\"太史公曰\"里。",
    "chapters": [
     {
      "id": "sj109",
      "title": "李将军列传"
     },
     {
      "id": "sj111",
      "title": "卫将军骠骑列传"
     },
     {
      "id": "sj120",
      "title": "汲郑列传"
     },
     {
      "id": "sj130",
      "title": "太史公自序"
     }
    ]
   },
   {
    "id": "wuti",
    "title": "五体结构：纪传体的体例发明",
    "thesis": "本纪、表、书、世家、列传五体各有分工又相互发明，构成一个立体的知识结构——这一体例被后世两千年正史沿袭，故《史记》称\"纪传之祖\"。",
    "chapters": [
     {
      "id": "sj001",
      "title": "五帝本纪"
     },
     {
      "id": "sj007",
      "title": "项羽本纪"
     },
     {
      "id": "sj013",
      "title": "三代世表"
     },
     {
      "id": "sj023",
      "title": "礼书"
     },
     {
      "id": "sj031",
      "title": "吴太伯世家"
     },
     {
      "id": "sj047",
      "title": "孔子世家"
     },
     {
      "id": "sj048",
      "title": "陈涉世家"
     },
     {
      "id": "sj061",
      "title": "伯夷列传"
     },
     {
      "id": "sj110",
      "title": "匈奴列传"
     },
     {
      "id": "sj130",
      "title": "太史公自序"
     }
    ]
   },
   {
    "id": "renwu",
    "title": "以人为纲：列传社会与底层的入史",
    "thesis": "《史记》第一次把\"人\"确立为历史的主体，且把入史的门槛从权贵下移到俳优、刺客、商贾与边裔，这是史学视野的革命。",
    "chapters": [
     {
      "id": "sj086",
      "title": "刺客列传"
     },
     {
      "id": "sj124",
      "title": "游侠列传"
     },
     {
      "id": "sj126",
      "title": "滑稽列传"
     },
     {
      "id": "sj129",
      "title": "货殖列传"
     },
     {
      "id": "sj105",
      "title": "扁鹊仓公列传"
     },
     {
      "id": "sj110",
      "title": "匈奴列传"
     },
     {
      "id": "sj123",
      "title": "大宛列传"
     }
    ]
   },
   {
    "id": "beiju",
    "title": "悲剧英雄：功成者的毁灭与同情",
    "thesis": "《史记》最动人的篇章多是英雄末路——项羽、韩信、李广、屈原；司马迁以自身之遇写千古之恨，赋予失败以尊严。",
    "chapters": [
     {
      "id": "sj007",
      "title": "项羽本纪"
     },
     {
      "id": "sj092",
      "title": "淮阴侯列传"
     },
     {
      "id": "sj109",
      "title": "李将军列传"
     },
     {
      "id": "sj084",
      "title": "屈原贾生列传"
     }
    ]
   },
   {
    "id": "chuangzhi",
    "title": "大一统与制度建构：从封建到郡县",
    "thesis": "《史记》完整记录了中国从分封制走向中央集权郡县制的关键三百年，秦创其制、汉循其轨，大一统由此成为此后历史的主轴。",
    "chapters": [
     {
      "id": "sj006",
      "title": "秦始皇本纪"
     },
     {
      "id": "sj068",
      "title": "商君列传"
     },
     {
      "id": "sj043",
      "title": "赵世家"
     },
     {
      "id": "sj088",
      "title": "蒙恬列传"
     },
     {
      "id": "sj110",
      "title": "匈奴列传"
     },
     {
      "id": "sj111",
      "title": "卫将军骠骑列传"
     },
     {
      "id": "sj112",
      "title": "平津侯主父列传"
     },
     {
      "id": "sj123",
      "title": "大宛列传"
     }
    ]
   },
   {
    "id": "shifa",
    "title": "良史笔法：史料批判与互见之法",
    "thesis": "《史记》的可信来自自觉的史料批判——网罗旧闻而考信于六艺，百家言不雅驯者则不取；叙事上以互见法安排详略、保全人物的完整与真实。",
    "chapters": [
     {
      "id": "sj001",
      "title": "五帝本纪"
     },
     {
      "id": "sj130",
      "title": "太史公自序"
     }
    ]
   }
  ],
  "conceptNote": "史义概念层依本体 A2×L1：schema 立 Concept 一类（实录、天命、德、义、通变、惩恶劝善等十二目）。站内已由主题研究八议题部分兑现，逐篇逐处的概念标注尚待补齐，故此处以八议题所关涉篇目为概念归属。"
 },
 "cq5": {
  "books": [
   {
    "id": "sj023",
    "title": "礼书",
    "volume": 23,
    "scope": "通代",
    "institution": "礼",
    "brief": "论礼之本义与历代礼制沿革。",
    "taishigong": 2,
    "taishigongRatio": 0.005
   },
   {
    "id": "sj024",
    "title": "乐书",
    "volume": 24,
    "scope": "通代",
    "institution": "乐",
    "brief": "论乐之起源、功用与古今乐制变迁。",
    "taishigong": 2,
    "taishigongRatio": 0.002
   },
   {
    "id": "sj025",
    "title": "律书",
    "volume": 25,
    "scope": "通代",
    "institution": "律吕兵律",
    "brief": "论律吕相生与兵律，兼及律历相应之理。",
    "taishigong": 2,
    "taishigongRatio": 0.274
   },
   {
    "id": "sj026",
    "title": "历书",
    "volume": 26,
    "scope": "通代",
    "institution": "历法",
    "brief": "述历法沿革，尤详汉武帝太初改历。",
    "taishigong": 1,
    "taishigongRatio": 0.045
   },
   {
    "id": "sj027",
    "title": "天官书",
    "volume": 27,
    "scope": "通代",
    "institution": "天官星象",
    "brief": "记天文星象、二十八宿分野与占验之术。",
    "taishigong": 1,
    "taishigongRatio": 0.839
   },
   {
    "id": "sj028",
    "title": "封禅书",
    "volume": 28,
    "scope": "通代",
    "institution": "封禅祭祀",
    "brief": "记历代封禅大典与秦皇汉武求仙祭祀之事。",
    "taishigong": 1,
    "taishigongRatio": 0.993
   },
   {
    "id": "sj029",
    "title": "河渠书",
    "volume": 29,
    "scope": "通代",
    "institution": "河渠水利",
    "brief": "记治水与河渠水利，自大禹疏导至汉代开渠。",
    "taishigong": 1,
    "taishigongRatio": 0.947
   },
   {
    "id": "sj030",
    "title": "平准书",
    "volume": 30,
    "scope": "西汉",
    "institution": "平准财计",
    "brief": "论汉初财政经济，及盐铁、均输、平准诸法。",
    "taishigong": 1,
    "taishigongRatio": 0.929
   }
  ],
  "basis": "八书篇目、卷次与篇旨取自 catalog.json；所记制度主题据各书篇题与篇旨归并；其「沿革」以篇旨所述为限，尚未逐条抽取年代序列。"
 },
 "cq6": {
  "lineages": [
   {
    "id": "sjl001",
    "name": "五帝世系",
    "polity": "华夏",
    "ancestor": "sjp001",
    "ancestorName": "黄帝",
    "members": [
     {
      "id": "sjp001",
      "name": "黄帝",
      "era": "上古",
      "role": "emperor"
     },
     {
      "id": "sjp004",
      "name": "颛顼",
      "era": "上古",
      "role": "emperor"
     },
     {
      "id": "sjp005",
      "name": "帝喾",
      "era": "上古",
      "role": "emperor"
     },
     {
      "id": "sjp006",
      "name": "尧",
      "era": "上古",
      "role": "emperor"
     },
     {
      "id": "sjp007",
      "name": "舜",
      "era": "上古",
      "role": "emperor"
     }
    ],
    "memberCount": 5,
    "events": [
     {
      "id": "sje004",
      "name": "大禹治水",
      "year": "约前2100",
      "kind": "河渠营建"
     },
     {
      "id": "sje003",
      "name": "尧舜禅让",
      "year": "约前2200",
      "kind": "继统篡夺"
     },
     {
      "id": "sje001",
      "name": "涿鹿之战",
      "year": "约前2700",
      "kind": "战事"
     },
     {
      "id": "sje002",
      "name": "阪泉之战",
      "year": "约前2700",
      "kind": "战事"
     }
    ],
    "eventCount": 4,
    "chapters": [
     {
      "id": "sj002",
      "title": "夏本纪"
     },
     {
      "id": "sj029",
      "title": "河渠书"
     },
     {
      "id": "sj001",
      "title": "五帝本纪"
     }
    ],
    "note": "黄帝以下五帝相承之统绪。",
    "globalKey": "lineage:sjl001"
   },
   {
    "id": "sjl002",
    "name": "夏后氏",
    "polity": "夏",
    "ancestor": "sjp008",
    "ancestorName": "禹",
    "members": [
     {
      "id": "sjp008",
      "name": "禹",
      "era": "夏",
      "role": "emperor"
     },
     {
      "id": "sjp009",
      "name": "启",
      "era": "夏",
      "role": "emperor"
     },
     {
      "id": "sjp010",
      "name": "太康",
      "era": "夏",
      "role": "emperor"
     },
     {
      "id": "sjp011",
      "name": "少康",
      "era": "夏",
      "role": "emperor"
     },
     {
      "id": "sjp012",
      "name": "孔甲",
      "era": "夏",
      "role": "emperor"
     },
     {
      "id": "sjp013",
      "name": "桀",
      "era": "夏",
      "role": "emperor"
     }
    ],
    "memberCount": 6,
    "events": [
     {
      "id": "sje005",
      "name": "鸣条之战·商汤灭夏",
      "year": "约前1600",
      "kind": "战事"
     },
     {
      "id": "sje004",
      "name": "大禹治水",
      "year": "约前2100",
      "kind": "河渠营建"
     }
    ],
    "eventCount": 2,
    "chapters": [
     {
      "id": "sj003",
      "title": "殷本纪"
     },
     {
      "id": "sj002",
      "title": "夏本纪"
     },
     {
      "id": "sj029",
      "title": "河渠书"
     }
    ],
    "note": "自禹迄桀，凡十四世。",
    "globalKey": "lineage:sjl002"
   },
   {
    "id": "sjl003",
    "name": "商王室",
    "polity": "商",
    "ancestor": "sjp014",
    "ancestorName": "汤",
    "members": [
     {
      "id": "sjp014",
      "name": "汤",
      "era": "商",
      "role": "emperor"
     },
     {
      "id": "sjp016",
      "name": "太甲",
      "era": "商",
      "role": "emperor"
     },
     {
      "id": "sjp017",
      "name": "盘庚",
      "era": "商",
      "role": "emperor"
     },
     {
      "id": "sjp018",
      "name": "武丁",
      "era": "商",
      "role": "emperor"
     },
     {
      "id": "sjp020",
      "name": "纣",
      "era": "商",
      "role": "emperor"
     }
    ],
    "memberCount": 5,
    "events": [
     {
      "id": "sje008",
      "name": "武王伐纣·牧野之战",
      "year": "前1046",
      "kind": "战事"
     },
     {
      "id": "sje007",
      "name": "盘庚迁殷",
      "year": "约前1300",
      "kind": "河渠营建"
     },
     {
      "id": "sje006",
      "name": "伊尹放太甲",
      "year": "约前1580",
      "kind": "继统篡夺"
     },
     {
      "id": "sje005",
      "name": "鸣条之战·商汤灭夏",
      "year": "约前1600",
      "kind": "战事"
     }
    ],
    "eventCount": 4,
    "chapters": [
     {
      "id": "sj004",
      "title": "周本纪"
     },
     {
      "id": "sj003",
      "title": "殷本纪"
     }
    ],
    "note": "子姓，自汤至纣。",
    "globalKey": "lineage:sjl003"
   },
   {
    "id": "sjl004",
    "name": "周王室",
    "polity": "周",
    "ancestor": "sjp024",
    "ancestorName": "后稷",
    "members": [
     {
      "id": "sjp024",
      "name": "后稷",
      "era": "上古",
      "role": "literati"
     },
     {
      "id": "sjp025",
      "name": "文王",
      "era": "西周",
      "role": "emperor"
     },
     {
      "id": "sjp026",
      "name": "武王",
      "era": "西周",
      "role": "emperor"
     },
     {
      "id": "sjp027",
      "name": "周公旦",
      "era": "西周",
      "role": "general"
     },
     {
      "id": "sjp029",
      "name": "成王",
      "era": "西周",
      "role": "emperor"
     },
     {
      "id": "sjp030",
      "name": "康王",
      "era": "西周",
      "role": "emperor"
     },
     {
      "id": "sjp031",
      "name": "穆王",
      "era": "西周",
      "role": "emperor"
     },
     {
      "id": "sjp032",
      "name": "厉王",
      "era": "西周",
      "role": "emperor"
     },
     {
      "id": "sjp033",
      "name": "宣王",
      "era": "西周",
      "role": "emperor"
     },
     {
      "id": "sjp034",
      "name": "幽王",
      "era": "西周",
      "role": "emperor"
     },
     {
      "id": "sjp035",
      "name": "平王",
      "era": "东周",
      "role": "emperor"
     },
     {
      "id": "sjp036",
      "name": "周赧王",
      "era": "战国",
      "role": "emperor"
     }
    ],
    "memberCount": 12,
    "events": [
     {
      "id": "sje008",
      "name": "武王伐纣·牧野之战",
      "year": "前1046",
      "kind": "战事"
     },
     {
      "id": "sje012",
      "name": "犬戎破镐京·平王东迁",
      "year": "前771",
      "kind": "战事"
     },
     {
      "id": "sje011",
      "name": "国人暴动·厉王流彘",
      "year": "前841",
      "kind": "起事举义"
     },
     {
      "id": "sje010",
      "name": "三监之乱·周公东征",
      "year": "约前1040",
      "kind": "起事举义"
     },
     {
      "id": "sje009",
      "name": "文王治岐·演《易》",
      "year": "约前1100",
      "kind": "封禅祭祀"
     }
    ],
    "eventCount": 5,
    "chapters": [
     {
      "id": "sj004",
      "title": "周本纪"
     },
     {
      "id": "sj003",
      "title": "殷本纪"
     },
     {
      "id": "sj033",
      "title": "鲁周公世家"
     },
     {
      "id": "sj035",
      "title": "管蔡世家"
     },
     {
      "id": "sj037",
      "title": "卫康叔世家"
     }
    ],
    "note": "姬姓，自后稷至赧王。",
    "globalKey": "lineage:sjl004"
   },
   {
    "id": "sjl005",
    "name": "姜齐",
    "polity": "齐",
    "ancestor": "sjp037",
    "ancestorName": "姜太公",
    "members": [
     {
      "id": "sjp037",
      "name": "姜太公",
      "era": "西周",
      "role": "general"
     },
     {
      "id": "sjp044",
      "name": "齐桓公",
      "era": "春秋",
      "role": "hegemon"
     },
     {
      "id": "sjp054",
      "name": "齐襄公",
      "era": "春秋",
      "role": "feudalLord"
     },
     {
      "id": "sjp085",
      "name": "齐威王",
      "era": "战国",
      "role": "feudalLord"
     },
     {
      "id": "sjp132",
      "name": "齐湣王",
      "era": "战国",
      "role": "feudalLord"
     },
     {
      "id": "sjp118",
      "name": "田单",
      "era": "战国",
      "role": "general"
     }
    ],
    "memberCount": 6,
    "events": [
     {
      "id": "sje008",
      "name": "武王伐纣·牧野之战",
      "year": "前1046",
      "kind": "战事"
     },
     {
      "id": "sje039",
      "name": "田单复齐·火牛阵",
      "year": "前279",
      "kind": "战事"
     },
     {
      "id": "sje025",
      "name": "五国伐齐·乐毅破齐",
      "year": "前284",
      "kind": "战事"
     },
     {
      "id": "sje013",
      "name": "齐桓公称霸·葵丘之会",
      "year": "前651",
      "kind": "会盟外交"
     }
    ],
    "eventCount": 4,
    "chapters": [
     {
      "id": "sj004",
      "title": "周本纪"
     },
     {
      "id": "sj003",
      "title": "殷本纪"
     },
     {
      "id": "sj082",
      "title": "田单列传"
     },
     {
      "id": "sj080",
      "title": "乐毅列传"
     },
     {
      "id": "sj034",
      "title": "燕召公世家"
     },
     {
      "id": "sj032",
      "title": "齐太公世家"
     }
    ],
    "note": "姜姓之齐，自太公至康公为田氏所代。",
    "globalKey": "lineage:sjl005"
   },
   {
    "id": "sjl006",
    "name": "田齐",
    "polity": "齐（田氏）",
    "ancestor": "sjp067",
    "ancestorName": "陈完",
    "members": [
     {
      "id": "sjp067",
      "name": "陈完",
      "era": "春秋",
      "role": "feudalLord"
     },
     {
      "id": "sjp068",
      "name": "田桓子",
      "era": "春秋",
      "role": "feudalLord"
     },
     {
      "id": "sjp102",
      "name": "孟尝君",
      "era": "战国",
      "role": "feudalLord"
     }
    ],
    "memberCount": 3,
    "events": [
     {
      "id": "sje034",
      "name": "孟尝君脱秦·鸡鸣狗盗",
      "year": "前299",
      "kind": "事变节点"
     }
    ],
    "eventCount": 1,
    "chapters": [
     {
      "id": "sj075",
      "title": "孟尝君列传"
     }
    ],
    "note": "陈完奔齐，田氏代齐。",
    "globalKey": "lineage:sjl006"
   },
   {
    "id": "sjl007",
    "name": "晋室",
    "polity": "晋",
    "ancestor": "sjp048",
    "ancestorName": "晋文公",
    "members": [
     {
      "id": "sjp048",
      "name": "晋文公",
      "era": "春秋",
      "role": "hegemon"
     },
     {
      "id": "sjp049",
      "name": "介子推",
      "era": "春秋",
      "role": "literati"
     },
     {
      "id": "sjp055",
      "name": "晋献公",
      "era": "春秋",
      "role": "feudalLord"
     }
    ],
    "memberCount": 3,
    "events": [
     {
      "id": "sje014",
      "name": "城濮之战",
      "year": "前632",
      "kind": "战事"
     },
     {
      "id": "sje018",
      "name": "骊姬之乱",
      "year": "前656",
      "kind": "继统篡夺"
     }
    ],
    "eventCount": 2,
    "chapters": [
     {
      "id": "sj039",
      "title": "晋世家"
     }
    ],
    "note": "姬姓之晋，后为三家所分。",
    "globalKey": "lineage:sjl007"
   },
   {
    "id": "sjl008",
    "name": "楚室",
    "polity": "楚",
    "ancestor": "sjp051",
    "ancestorName": "楚庄王",
    "members": [
     {
      "id": "sjp051",
      "name": "楚庄王",
      "era": "春秋",
      "role": "hegemon"
     },
     {
      "id": "sjp052",
      "name": "楚成王",
      "era": "春秋",
      "role": "feudalLord"
     },
     {
      "id": "sjp062",
      "name": "伍奢",
      "era": "春秋",
      "role": "general"
     },
     {
      "id": "sjp133",
      "name": "楚怀王",
      "era": "战国",
      "role": "feudalLord"
     },
     {
      "id": "sjp123",
      "name": "屈原",
      "era": "战国",
      "role": "literati"
     },
     {
      "id": "sjp110",
      "name": "春申君",
      "era": "战国",
      "role": "feudalLord"
     }
    ],
    "memberCount": 6,
    "events": [
     {
      "id": "sje037",
      "name": "李园弑春申君",
      "year": "前238",
      "kind": "继统篡夺"
     },
     {
      "id": "sje041",
      "name": "屈原沉江",
      "year": "前278",
      "kind": "事变节点"
     },
     {
      "id": "sje030",
      "name": "张仪欺楚·连横",
      "year": "前313",
      "kind": "会盟外交"
     },
     {
      "id": "sje016",
      "name": "邲之战·问鼎中原",
      "year": "前597",
      "kind": "战事"
     },
     {
      "id": "sje014",
      "name": "城濮之战",
      "year": "前632",
      "kind": "战事"
     },
     {
      "id": "sje015",
      "name": "泓水之战",
      "year": "前638",
      "kind": "战事"
     }
    ],
    "eventCount": 6,
    "chapters": [
     {
      "id": "sj078",
      "title": "春申君列传"
     },
     {
      "id": "sj084",
      "title": "屈原贾生列传"
     },
     {
      "id": "sj070",
      "title": "张仪列传"
     },
     {
      "id": "sj040",
      "title": "楚世家"
     },
     {
      "id": "sj039",
      "title": "晋世家"
     },
     {
      "id": "sj038",
      "title": "宋微子世家"
     }
    ],
    "note": "芈姓熊氏之楚。",
    "globalKey": "lineage:sjl008"
   },
   {
    "id": "sjl009",
    "name": "秦室",
    "polity": "秦",
    "ancestor": "sjp053",
    "ancestorName": "秦穆公",
    "members": [
     {
      "id": "sjp053",
      "name": "秦穆公",
      "era": "春秋",
      "role": "hegemon"
     },
     {
      "id": "sjp090",
      "name": "商鞅",
      "era": "战国",
      "role": "general"
     },
     {
      "id": "sjp096",
      "name": "魏冉",
      "era": "战国",
      "role": "general"
     },
     {
      "id": "sjp097",
      "name": "白起",
      "era": "战国",
      "role": "general"
     },
     {
      "id": "sjp124",
      "name": "秦孝公",
      "era": "战国",
      "role": "feudalLord"
     },
     {
      "id": "sjp125",
      "name": "秦昭襄王",
      "era": "战国",
      "role": "feudalLord"
     },
     {
      "id": "sjp126",
      "name": "秦始皇",
      "era": "秦",
      "role": "emperor"
     },
     {
      "id": "sjp134",
      "name": "秦惠文王",
      "era": "战国",
      "role": "feudalLord"
     },
     {
      "id": "sjp135",
      "name": "秦武王",
      "era": "战国",
      "role": "feudalLord"
     },
     {
      "id": "sjp127",
      "name": "吕不韦",
      "era": "战国",
      "role": "diplomat"
     },
     {
      "id": "sjp128",
      "name": "嫪毐",
      "era": "秦",
      "role": "flatterer"
     },
     {
      "id": "sjp142",
      "name": "李斯",
      "era": "秦",
      "role": "general"
     },
     {
      "id": "sjp143",
      "name": "赵高",
      "era": "秦",
      "role": "flatterer"
     },
     {
      "id": "sjp144",
      "name": "秦二世",
      "era": "秦",
      "role": "emperor"
     },
     {
      "id": "sjp145",
      "name": "扶苏",
      "era": "秦",
      "role": "general"
     },
     {
      "id": "sjp146",
      "name": "子婴",
      "era": "秦",
      "role": "emperor"
     },
     {
      "id": "sjp147",
      "name": "章邯",
      "era": "秦",
      "role": "general"
     },
     {
      "id": "sjp148",
      "name": "王离",
      "era": "秦",
      "role": "general"
     },
     {
      "id": "sjp140",
      "name": "蒙恬",
      "era": "秦",
      "role": "general"
     },
     {
      "id": "sjp141",
      "name": "蒙毅",
      "era": "秦",
      "role": "general"
     }
    ],
    "memberCount": 20,
    "events": [
     {
      "id": "sje049",
      "name": "子婴降汉",
      "year": "前206",
      "kind": "继统篡夺"
     },
     {
      "id": "sje050",
      "name": "巨鹿之战",
      "year": "前207",
      "kind": "战事"
     },
     {
      "id": "sje047",
      "name": "沙丘之变",
      "year": "前210",
      "kind": "继统篡夺"
     },
     {
      "id": "sje048",
      "name": "扶苏赐死",
      "year": "前210",
      "kind": "事变节点"
     },
     {
      "id": "sje043",
      "name": "蒙恬筑长城·北逐匈奴",
      "year": "前214",
      "kind": "河渠营建"
     },
     {
      "id": "sje042",
      "name": "秦并天下·称帝改制",
      "year": "前221",
      "kind": "变法改制"
     },
     {
      "id": "sje046",
      "name": "荆轲刺秦王",
      "year": "前227",
      "kind": "事变节点"
     },
     {
      "id": "sje033",
      "name": "秦灭六国",
      "year": "前230—前221",
      "kind": "战事"
     },
     {
      "id": "sje044",
      "name": "嫪毐之乱",
      "year": "前238",
      "kind": "起事举义"
     },
     {
      "id": "sje032",
      "name": "长平之战",
      "year": "前260",
      "kind": "战事"
     },
     {
      "id": "sje038",
      "name": "范雎献远交近攻",
      "year": "前266",
      "kind": "变法改制"
     },
     {
      "id": "sje031",
      "name": "秦拔宜阳",
      "year": "前307",
      "kind": "战事"
     },
     {
      "id": "sje030",
      "name": "张仪欺楚·连横",
      "year": "前313",
      "kind": "会盟外交"
     },
     {
      "id": "sje028",
      "name": "商鞅变法",
      "year": "前356",
      "kind": "变法改制"
     },
     {
      "id": "sje017",
      "name": "秦穆公霸西戎",
      "year": "前623",
      "kind": "战事"
     }
    ],
    "eventCount": 15,
    "chapters": [
     {
      "id": "sj006",
      "title": "秦始皇本纪"
     },
     {
      "id": "sj008",
      "title": "高祖本纪"
     },
     {
      "id": "sj007",
      "title": "项羽本纪"
     },
     {
      "id": "sj087",
      "title": "李斯列传"
     },
     {
      "id": "sj088",
      "title": "蒙恬列传"
     },
     {
      "id": "sj086",
      "title": "刺客列传"
     },
     {
      "id": "sj073",
      "title": "白起王翦列传"
     },
     {
      "id": "sj085",
      "title": "吕不韦列传"
     },
     {
      "id": "sj081",
      "title": "廉颇蔺相如列传"
     },
     {
      "id": "sj079",
      "title": "范雎蔡泽列传"
     },
     {
      "id": "sj071",
      "title": "樗里子甘茂列传"
     },
     {
      "id": "sj070",
      "title": "张仪列传"
     },
     {
      "id": "sj040",
      "title": "楚世家"
     },
     {
      "id": "sj068",
      "title": "商君列传"
     },
     {
      "id": "sj005",
      "title": "秦本纪"
     }
    ],
    "note": "嬴姓之秦，自穆公至子婴。",
    "globalKey": "lineage:sjl009"
   },
   {
    "id": "sjl010",
    "name": "赵室",
    "polity": "赵",
    "ancestor": "sjp081",
    "ancestorName": "赵武灵王",
    "members": [
     {
      "id": "sjp081",
      "name": "赵武灵王",
      "era": "战国",
      "role": "feudalLord"
     },
     {
      "id": "sjp104",
      "name": "平原君",
      "era": "战国",
      "role": "feudalLord"
     },
     {
      "id": "sjp106",
      "name": "虞卿",
      "era": "战国",
      "role": "diplomat"
     },
     {
      "id": "sjp114",
      "name": "廉颇",
      "era": "战国",
      "role": "general"
     },
     {
      "id": "sjp115",
      "name": "蔺相如",
      "era": "战国",
      "role": "general"
     },
     {
      "id": "sjp116",
      "name": "赵奢",
      "era": "战国",
      "role": "general"
     },
     {
      "id": "sjp117",
      "name": "李牧",
      "era": "战国",
      "role": "general"
     },
     {
      "id": "sjp129",
      "name": "赵括",
      "era": "战国",
      "role": "general"
     },
     {
      "id": "sjp130",
      "name": "赵孝成王",
      "era": "战国",
      "role": "feudalLord"
     }
    ],
    "memberCount": 9,
    "events": [
     {
      "id": "sje033",
      "name": "秦灭六国",
      "year": "前230—前221",
      "kind": "战事"
     },
     {
      "id": "sje035",
      "name": "邯郸之围·毛遂定盟",
      "year": "前258",
      "kind": "会盟外交"
     },
     {
      "id": "sje032",
      "name": "长平之战",
      "year": "前260",
      "kind": "战事"
     },
     {
      "id": "sje024",
      "name": "赵武灵王胡服骑射",
      "year": "前307",
      "kind": "变法改制"
     }
    ],
    "eventCount": 4,
    "chapters": [
     {
      "id": "sj073",
      "title": "白起王翦列传"
     },
     {
      "id": "sj006",
      "title": "秦始皇本纪"
     },
     {
      "id": "sj076",
      "title": "平原君虞卿列传"
     },
     {
      "id": "sj081",
      "title": "廉颇蔺相如列传"
     },
     {
      "id": "sj043",
      "title": "赵世家"
     }
    ],
    "note": "嬴姓之赵，战国强国。",
    "globalKey": "lineage:sjl010"
   },
   {
    "id": "sjl011",
    "name": "魏室",
    "polity": "魏",
    "ancestor": "sjp080",
    "ancestorName": "魏文侯",
    "members": [
     {
      "id": "sjp080",
      "name": "魏文侯",
      "era": "战国",
      "role": "feudalLord"
     },
     {
      "id": "sjp107",
      "name": "侯嬴",
      "era": "战国",
      "role": "literati"
     },
     {
      "id": "sjp108",
      "name": "朱亥",
      "era": "战国",
      "role": "knightErrant"
     },
     {
      "id": "sjp109",
      "name": "信陵君",
      "era": "战国",
      "role": "feudalLord"
     },
     {
      "id": "sjp180",
      "name": "魏豹",
      "era": "西汉",
      "role": "feudalLord"
     }
    ],
    "memberCount": 5,
    "events": [
     {
      "id": "sje036",
      "name": "窃符救赵",
      "year": "前257",
      "kind": "战事"
     }
    ],
    "eventCount": 1,
    "chapters": [
     {
      "id": "sj077",
      "title": "魏公子列传"
     }
    ],
    "note": "姬姓之魏，战国首强。",
    "globalKey": "lineage:sjl011"
   },
   {
    "id": "sjl012",
    "name": "韩室",
    "polity": "韩",
    "ancestor": "sjp084",
    "ancestorName": "韩非",
    "members": [
     {
      "id": "sjp084",
      "name": "韩非",
      "era": "战国",
      "role": "literati"
     }
    ],
    "memberCount": 1,
    "events": [],
    "eventCount": 0,
    "chapters": [],
    "note": "姬姓之韩，为秦所灭。",
    "globalKey": "lineage:sjl012"
   },
   {
    "id": "sjl013",
    "name": "宋室",
    "polity": "宋",
    "ancestor": "sjp023",
    "ancestorName": "微子启",
    "members": [
     {
      "id": "sjp023",
      "name": "微子启",
      "era": "商",
      "role": "literati"
     },
     {
      "id": "sjp050",
      "name": "宋襄公",
      "era": "春秋",
      "role": "hegemon"
     }
    ],
    "memberCount": 2,
    "events": [
     {
      "id": "sje008",
      "name": "武王伐纣·牧野之战",
      "year": "前1046",
      "kind": "战事"
     },
     {
      "id": "sje015",
      "name": "泓水之战",
      "year": "前638",
      "kind": "战事"
     }
    ],
    "eventCount": 2,
    "chapters": [
     {
      "id": "sj004",
      "title": "周本纪"
     },
     {
      "id": "sj003",
      "title": "殷本纪"
     },
     {
      "id": "sj038",
      "title": "宋微子世家"
     }
    ],
    "note": "子姓之宋，微子之后。",
    "globalKey": "lineage:sjl013"
   },
   {
    "id": "sjl014",
    "name": "吴室",
    "polity": "吴",
    "ancestor": "sjp056",
    "ancestorName": "太伯",
    "members": [
     {
      "id": "sjp056",
      "name": "太伯",
      "era": "西周",
      "role": "feudalLord"
     },
     {
      "id": "sjp057",
      "name": "吴王僚",
      "era": "春秋",
      "role": "feudalLord"
     },
     {
      "id": "sjp058",
      "name": "阖闾",
      "era": "春秋",
      "role": "hegemon"
     },
     {
      "id": "sjp059",
      "name": "夫差",
      "era": "春秋",
      "role": "feudalLord"
     },
     {
      "id": "sjp060",
      "name": "季札",
      "era": "春秋",
      "role": "literati"
     },
     {
      "id": "sjp061",
      "name": "伍子胥",
      "era": "春秋",
      "role": "general"
     },
     {
      "id": "sjp137",
      "name": "专诸",
      "era": "春秋",
      "role": "assassin"
     }
    ],
    "memberCount": 7,
    "events": [
     {
      "id": "sje021",
      "name": "越灭吴",
      "year": "前473",
      "kind": "战事"
     },
     {
      "id": "sje020",
      "name": "柏举之战·吴破楚入郢",
      "year": "前506",
      "kind": "战事"
     },
     {
      "id": "sje019",
      "name": "专诸刺吴王僚",
      "year": "前515",
      "kind": "事变节点"
     }
    ],
    "eventCount": 3,
    "chapters": [
     {
      "id": "sj041",
      "title": "越王勾践世家"
     },
     {
      "id": "sj031",
      "title": "吴太伯世家"
     },
     {
      "id": "sj066",
      "title": "伍子胥列传"
     },
     {
      "id": "sj086",
      "title": "刺客列传"
     }
    ],
    "note": "姬姓之吴，太伯之后。",
    "globalKey": "lineage:sjl014"
   },
   {
    "id": "sjl015",
    "name": "越室",
    "polity": "越",
    "ancestor": "sjp064",
    "ancestorName": "勾践",
    "members": [
     {
      "id": "sjp064",
      "name": "勾践",
      "era": "春秋",
      "role": "hegemon"
     },
     {
      "id": "sjp065",
      "name": "范蠡",
      "era": "春秋",
      "role": "general"
     },
     {
      "id": "sjp066",
      "name": "文种",
      "era": "春秋",
      "role": "general"
     }
    ],
    "memberCount": 3,
    "events": [
     {
      "id": "sje021",
      "name": "越灭吴",
      "year": "前473",
      "kind": "战事"
     }
    ],
    "eventCount": 1,
    "chapters": [
     {
      "id": "sj041",
      "title": "越王勾践世家"
     }
    ],
    "note": "姒姓之越，勾践之后。",
    "globalKey": "lineage:sjl015"
   },
   {
    "id": "sjl016",
    "name": "鲁室",
    "polity": "鲁",
    "ancestor": "sjp027",
    "ancestorName": "周公旦",
    "members": [
     {
      "id": "sjp027",
      "name": "周公旦",
      "era": "西周",
      "role": "general"
     },
     {
      "id": "sjp041",
      "name": "鲁隐公",
      "era": "春秋",
      "role": "feudalLord"
     },
     {
      "id": "sjp072",
      "name": "孔子",
      "era": "春秋",
      "role": "confucian"
     },
     {
      "id": "sjp073",
      "name": "颜回",
      "era": "春秋",
      "role": "confucian"
     },
     {
      "id": "sjp074",
      "name": "子路",
      "era": "春秋",
      "role": "confucian"
     },
     {
      "id": "sjp075",
      "name": "子贡",
      "era": "春秋",
      "role": "diplomat"
     },
     {
      "id": "sjp226",
      "name": "申公",
      "era": "西汉",
      "role": "confucian"
     }
    ],
    "memberCount": 7,
    "events": [
     {
      "id": "sje023",
      "name": "子贡一出而存鲁",
      "year": "前484",
      "kind": "会盟外交"
     },
     {
      "id": "sje022",
      "name": "孔子周游列国·设教",
      "year": "前497",
      "kind": "封禅祭祀"
     },
     {
      "id": "sje010",
      "name": "三监之乱·周公东征",
      "year": "约前1040",
      "kind": "起事举义"
     }
    ],
    "eventCount": 3,
    "chapters": [
     {
      "id": "sj067",
      "title": "仲尼弟子列传"
     },
     {
      "id": "sj047",
      "title": "孔子世家"
     },
     {
      "id": "sj033",
      "title": "鲁周公世家"
     },
     {
      "id": "sj004",
      "title": "周本纪"
     },
     {
      "id": "sj035",
      "title": "管蔡世家"
     },
     {
      "id": "sj037",
      "title": "卫康叔世家"
     }
    ],
    "note": "姬姓之鲁，周公之后，儒学所自出。",
    "globalKey": "lineage:sjl016"
   },
   {
    "id": "sjl017",
    "name": "汉室",
    "polity": "汉",
    "ancestor": "sjp158",
    "ancestorName": "刘邦",
    "members": [
     {
      "id": "sjp158",
      "name": "刘邦",
      "era": "西汉",
      "role": "emperor"
     },
     {
      "id": "sjp189",
      "name": "吕后",
      "era": "西汉",
      "role": "woman"
     },
     {
      "id": "sjp190",
      "name": "戚夫人",
      "era": "西汉",
      "role": "woman"
     },
     {
      "id": "sjp191",
      "name": "刘章",
      "era": "西汉",
      "role": "feudalLord"
     },
     {
      "id": "sjp192",
      "name": "汉文帝",
      "era": "西汉",
      "role": "emperor"
     },
     {
      "id": "sjp193",
      "name": "贾谊",
      "era": "西汉",
      "role": "literati"
     },
     {
      "id": "sjp194",
      "name": "汉景帝",
      "era": "西汉",
      "role": "emperor"
     },
     {
      "id": "sjp195",
      "name": "刘濞",
      "era": "西汉",
      "role": "feudalLord"
     },
     {
      "id": "sjp197",
      "name": "汉武帝",
      "era": "西汉",
      "role": "emperor"
     },
     {
      "id": "sjp198",
      "name": "窦太后",
      "era": "西汉",
      "role": "woman"
     },
     {
      "id": "sjp199",
      "name": "卫子夫",
      "era": "西汉",
      "role": "woman"
     },
     {
      "id": "sjp200",
      "name": "刘交",
      "era": "西汉",
      "role": "feudalLord"
     },
     {
      "id": "sjp201",
      "name": "刘贾",
      "era": "西汉",
      "role": "feudalLord"
     },
     {
      "id": "sjp202",
      "name": "刘泽",
      "era": "西汉",
      "role": "feudalLord"
     },
     {
      "id": "sjp203",
      "name": "刘肥",
      "era": "西汉",
      "role": "feudalLord"
     },
     {
      "id": "sjp204",
      "name": "刘武",
      "era": "西汉",
      "role": "feudalLord"
     },
     {
      "id": "sjp205",
      "name": "刘安",
      "era": "西汉",
      "role": "feudalLord"
     },
     {
      "id": "sjp206",
      "name": "刘赐",
      "era": "西汉",
      "role": "feudalLord"
     },
     {
      "id": "sjp222",
      "name": "公孙弘",
      "era": "西汉",
      "role": "confucian"
     },
     {
      "id": "sjp223",
      "name": "主父偃",
      "era": "西汉",
      "role": "diplomat"
     },
     {
      "id": "sjp243",
      "name": "司马相如",
      "era": "西汉",
      "role": "literati"
     },
     {
      "id": "sjp244",
      "name": "司马迁",
      "era": "西汉",
      "role": "literati"
     },
     {
      "id": "sjp245",
      "name": "司马谈",
      "era": "西汉",
      "role": "literati"
     }
    ],
    "memberCount": 23,
    "events": [
     {
      "id": "sje061",
      "name": "漠北之战·封狼居胥",
      "year": "前119",
      "kind": "战事"
     },
     {
      "id": "sje062",
      "name": "推恩令·削藩",
      "year": "前127",
      "kind": "变法改制"
     },
     {
      "id": "sje060",
      "name": "吴楚七国之乱",
      "year": "前154",
      "kind": "起事举义"
     },
     {
      "id": "sje057",
      "name": "诛诸吕·周勃安刘",
      "year": "前180",
      "kind": "继统篡夺"
     },
     {
      "id": "sje059",
      "name": "迎立代王·文帝即位",
      "year": "前180",
      "kind": "继统篡夺"
     },
     {
      "id": "sje063",
      "name": "白登之围",
      "year": "前200",
      "kind": "战事"
     },
     {
      "id": "sje055",
      "name": "垓下之战·汉定天下",
      "year": "前202",
      "kind": "战事"
     },
     {
      "id": "sje049",
      "name": "子婴降汉",
      "year": "前206",
      "kind": "继统篡夺"
     },
     {
      "id": "sje053",
      "name": "鸿门宴",
      "year": "前206",
      "kind": "事变节点"
     },
     {
      "id": "sje056",
      "name": "韩信登坛拜将·定三秦",
      "year": "前206",
      "kind": "事变节点"
     }
    ],
    "eventCount": 10,
    "chapters": [
     {
      "id": "sj111",
      "title": "卫将军骠骑列传"
     },
     {
      "id": "sj110",
      "title": "匈奴列传"
     },
     {
      "id": "sj112",
      "title": "平津侯主父列传"
     },
     {
      "id": "sj106",
      "title": "吴王濞列传"
     },
     {
      "id": "sj057",
      "title": "绛侯周勃世家"
     },
     {
      "id": "sj101",
      "title": "袁盎晁错列传"
     },
     {
      "id": "sj009",
      "title": "吕太后本纪"
     },
     {
      "id": "sj010",
      "title": "孝文本纪"
     },
     {
      "id": "sj099",
      "title": "刘敬叔孙通列传"
     },
     {
      "id": "sj007",
      "title": "项羽本纪"
     },
     {
      "id": "sj008",
      "title": "高祖本纪"
     },
     {
      "id": "sj092",
      "title": "淮阴侯列传"
     },
     {
      "id": "sj006",
      "title": "秦始皇本纪"
     }
    ],
    "note": "刘氏之汉，自高祖至武帝。",
    "globalKey": "lineage:sjl017"
   },
   {
    "id": "sjl018",
    "name": "项氏",
    "polity": "楚（项氏）",
    "ancestor": "sjp152",
    "ancestorName": "项羽",
    "members": [
     {
      "id": "sjp151",
      "name": "项梁",
      "era": "秦末",
      "role": "general"
     },
     {
      "id": "sjp152",
      "name": "项羽",
      "era": "秦末",
      "role": "hegemon"
     },
     {
      "id": "sjp154",
      "name": "项伯",
      "era": "秦末",
      "role": "feudalLord"
     },
     {
      "id": "sjp155",
      "name": "龙且",
      "era": "秦末",
      "role": "general"
     },
     {
      "id": "sjp156",
      "name": "钟离眜",
      "era": "秦末",
      "role": "general"
     },
     {
      "id": "sjp157",
      "name": "虞姬",
      "era": "秦末",
      "role": "woman"
     }
    ],
    "memberCount": 6,
    "events": [
     {
      "id": "sje055",
      "name": "垓下之战·汉定天下",
      "year": "前202",
      "kind": "战事"
     },
     {
      "id": "sje054",
      "name": "潍水之战",
      "year": "前203",
      "kind": "战事"
     },
     {
      "id": "sje053",
      "name": "鸿门宴",
      "year": "前206",
      "kind": "事变节点"
     },
     {
      "id": "sje050",
      "name": "巨鹿之战",
      "year": "前207",
      "kind": "战事"
     },
     {
      "id": "sje052",
      "name": "项梁起兵会稽",
      "year": "前209",
      "kind": "起事举义"
     }
    ],
    "eventCount": 5,
    "chapters": [
     {
      "id": "sj007",
      "title": "项羽本纪"
     },
     {
      "id": "sj008",
      "title": "高祖本纪"
     },
     {
      "id": "sj092",
      "title": "淮阴侯列传"
     },
     {
      "id": "sj006",
      "title": "秦始皇本纪"
     }
    ],
    "note": "下相项氏，起兵反秦而霸。",
    "globalKey": "lineage:sjl018"
   },
   {
    "id": "sjl019",
    "name": "卫室",
    "polity": "卫",
    "ancestor": "sjp040",
    "ancestorName": "卫康叔",
    "members": [
     {
      "id": "sjp040",
      "name": "卫康叔",
      "era": "西周",
      "role": "feudalLord"
     }
    ],
    "memberCount": 1,
    "events": [
     {
      "id": "sje010",
      "name": "三监之乱·周公东征",
      "year": "约前1040",
      "kind": "起事举义"
     }
    ],
    "eventCount": 1,
    "chapters": [
     {
      "id": "sj033",
      "title": "鲁周公世家"
     },
     {
      "id": "sj004",
      "title": "周本纪"
     },
     {
      "id": "sj035",
      "title": "管蔡世家"
     },
     {
      "id": "sj037",
      "title": "卫康叔世家"
     }
    ],
    "note": "姬姓之卫，康叔之后。",
    "globalKey": "lineage:sjl019"
   },
   {
    "id": "sjl020",
    "name": "燕室",
    "polity": "燕",
    "ancestor": "sjp028",
    "ancestorName": "召公奭",
    "members": [
     {
      "id": "sjp028",
      "name": "召公奭",
      "era": "西周",
      "role": "general"
     },
     {
      "id": "sjp082",
      "name": "燕昭王",
      "era": "战国",
      "role": "feudalLord"
     },
     {
      "id": "sjp083",
      "name": "乐毅",
      "era": "战国",
      "role": "general"
     },
     {
      "id": "sjp131",
      "name": "燕王哙",
      "era": "战国",
      "role": "feudalLord"
     },
     {
      "id": "sjp202",
      "name": "刘泽",
      "era": "西汉",
      "role": "feudalLord"
     }
    ],
    "memberCount": 5,
    "events": [
     {
      "id": "sje039",
      "name": "田单复齐·火牛阵",
      "year": "前279",
      "kind": "战事"
     },
     {
      "id": "sje025",
      "name": "五国伐齐·乐毅破齐",
      "year": "前284",
      "kind": "战事"
     },
     {
      "id": "sje045",
      "name": "燕王哙让国·子之之乱",
      "year": "前316",
      "kind": "继统篡夺"
     }
    ],
    "eventCount": 3,
    "chapters": [
     {
      "id": "sj082",
      "title": "田单列传"
     },
     {
      "id": "sj080",
      "title": "乐毅列传"
     },
     {
      "id": "sj034",
      "title": "燕召公世家"
     }
    ],
    "note": "姬姓之燕，召公之后。",
    "globalKey": "lineage:sjl020"
   }
  ],
  "capitals": [],
  "basis": "世系成员与始祖取自 events.json·lineages；大事由世系成员姓名与事件人物字段客观求交，未另作考订。",
  "gap": "诸国「都城」一栏须另建 FeudalState↔Place 关联（国—都—迁都），站内地理层现仅存战役发生地与古今地名对照 35 条，故此项暂缺。"
 },
 "cq8": {
  "汉书": [
   {
    "sjChapter": "sj008",
    "sjTitle": "高祖本纪",
    "counterparts": [
     {
      "bookCode": "hs",
      "chapterId": "hs001",
      "title": "高帝纪"
     }
    ],
    "note": "班固改「本纪」为「纪」；《汉书》另立《惠帝纪》《高后纪》，帝纪更细。"
   },
   {
    "sjChapter": "sj007",
    "sjTitle": "项羽本纪",
    "counterparts": [
     {
      "bookCode": "hs",
      "chapterId": "hs031",
      "title": "陈胜项籍传"
     }
    ],
    "note": "《汉书》不承认项羽本纪，降之入传，与陈胜合传。"
   },
   {
    "sjChapter": "sj006",
    "sjTitle": "秦始皇本纪",
    "counterparts": [],
    "note": "《汉书》不立秦纪，秦事散入《高帝纪》《律历志》等篇。"
   },
   {
    "sjChapter": "sj130",
    "sjTitle": "太史公自序",
    "counterparts": [
     {
      "bookCode": "hs",
      "chapterId": "hs062",
      "title": "司马迁传"
     }
    ],
    "note": "《汉书·司马迁传》载其生平及《报任安书》。"
   },
   {
    "sjChapter": "sj110",
    "sjTitle": "匈奴列传",
    "counterparts": [
     {
      "bookCode": "hs",
      "chapterId": "hs094",
      "title": "匈奴传"
     }
    ],
    "note": "班固承《史记》而续记至西汉末。"
   },
   {
    "sjChapter": "sj111",
    "sjTitle": "卫将军骠骑列传",
    "counterparts": [
     {
      "bookCode": "hs",
      "chapterId": "hs055",
      "title": "卫青霍去病传"
     }
    ],
    "note": "《汉书》合传体例略同。"
   },
   {
    "sjChapter": "sj123",
    "sjTitle": "大宛列传",
    "counterparts": [
     {
      "bookCode": "hs",
      "chapterId": "hs096",
      "title": "西域传"
     }
    ],
    "note": "《汉书·西域传》增叙西域诸国，承张骞凿空之绪。"
   },
   {
    "sjChapter": "sj113",
    "sjTitle": "南越列传",
    "counterparts": [
     {
      "bookCode": "hs",
      "chapterId": "hs095",
      "title": "西南夷两粤朝鲜传"
     }
    ],
    "note": "《汉书》合南越、西南夷、朝鲜为一传。"
   },
   {
    "sjChapter": "sj124",
    "sjTitle": "游侠列传",
    "counterparts": [
     {
      "bookCode": "hs",
      "chapterId": "hs092",
      "title": "游侠传"
     }
    ],
    "note": "《汉书》承其体而记汉世游侠。"
   },
   {
    "sjChapter": "sj129",
    "sjTitle": "货殖列传",
    "counterparts": [
     {
      "bookCode": "hs",
      "chapterId": "hs091",
      "title": "货殖传"
     }
    ],
    "note": "《汉书·货殖传》因《史记》而损益之。"
   }
  ],
  "books": [
   {
    "code": "hs",
    "label": "汉书",
    "status": "built-partial",
    "note": "站内已列 10 组篇目级对照（含《史记》本纪降传、合传改并之例）。"
   },
   {
    "code": "zz",
    "label": "左传",
    "status": "gap",
    "note": "先秦载记之本，schema 已立 IntertextText 一类，篇目级对照尚未建立。"
   },
   {
    "code": "zgc",
    "label": "战国策",
    "status": "gap",
    "note": "《史记》战国纵横诸传多本此书，对照表尚待建。"
   },
   {
    "code": "ss",
    "label": "尚书",
    "status": "gap",
    "note": "《史记》引《书》以叙三代，schema 列作六经旧典，对照表尚待建。"
   }
  ],
  "note": "互文对应现仅落《汉书》一史（10 组），《左传》《战国策》《尚书》待与相应公版本文对读后补入。"
 }
};
