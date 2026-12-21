/**
 * 《史记》深度本体论 · 规范文件（Schema v0.1）
 *
 * 底本：中华书局点校本《史记》修订本（2014，繁体竖排，含三家注与校勘记）。
 * 三家注：南朝宋裴骃《集解》、唐司马贞《索隐》、唐张守节《正义》。
 * 覆盖：十二本纪、十表、八书、三十世家、七十列传，凡一百三十篇。
 *
 * 架构：6 轴 × 7 层 × N 实例（正交本体，兼容 OWL 2 DL）
 *  - 6 轴（横向分类，回答六类互不重叠的问题）：
 *      A1 版本注疏轴 Edition      —— 哪一版、谁作注、何字有异
 *      A2 篇章体例轴 Structure    —— 属五体何体、居第几篇、是何义法
 *      A3 人物谱系轴 Figure       —— 谁、属何世系、居何身份
 *      A4 时代典制轴 Era          —— 何时、何地、何制
 *  - 7 层（纵向抽象阶梯，上层统摄下层）：
 *      L0 元模型 / L1 史义 / L2 论断 / L3 谱系 / L4 文献 / L5 人物叙事 / L6 外延
 *  - N = 类 × 粒度 × 轴 × 层 × 版本；每个实例携带本体坐标 (axis, layer)。
 *
 * 设计原则：
 *  1. 正交分离：轴管"横向属哪一类"，层管"纵向居哪一级"，二者独立取值。
 *  2. 五体为骨：本纪·表·书·世家·列传五体既是篇章分类，也是谱系层的归属骨架。
 *  3. 注疏可追溯：正文 → 集解 → 索隐 → 正义 → 校勘记，逐层挂接、逐层可比。
 *  4. 版本对齐：以修订本篇目为主干，各本单元经 UnitMapping 对齐，异文挂于对齐单元。
 *  5. 系列可扩展：顶层 series 预留二十四史总库接口，新增史书只需追加数据文件。
 */
var SHIJI_ONTOLOGY = {

  meta: {
    id: 'shiji-ontology',
    title: '《史记》深度本体论',
    subtitle: 'Records of the Grand Historian · Deep Ontology',
    enTitle: 'Records of the Grand Historian Deep Ontology',
    iri: 'https://example.org/shiji#',
    prefix: 'sj:',
    version: '0.1',
    updated: '2026-12-15',
    formalism: 'OWL 2 DL 兼容；本文件为可执行规范，可序列化为 Turtle',
    architecture: '6 轴 × 7 层 × N 实例（正交本体）',
    author: '西汉·司马迁',
    scope: '以中华书局点校本《史记》修订本（2014）为底本，汇录裴骃《集解》、司马贞《索隐》、张守节《正义》三家注，覆盖十二本纪、十表、八书、三十世家、七十列传共 130 篇。'
  },

  /* ==================== 二十四史系列接口 ==================== */
  series: {
    id: 'twenty-four-histories',
    title: '二十四史深度本体论',
    desc: '各正史共用同一套「6 轴 × 7 层」坐标：每部史书为独立子站，通过 seriesSlot 挂接到总库。新增史书只需追加 data 文件，页面与统计逻辑不变，即可整体串联。',
    slot: { order: 1, book: '史记', era: '西汉', chapters: 130 },
    aggregator: 'series-index.html'
  },

  /* ============================ 受控词表 ============================ */
  vocabularies: {
    bodyType: {
      label: '五体',
      desc: '《史记》立纪传体之规模，以本纪、表、书、世家、列传五体统摄全书。',
      terms: [
        { id: 'benji', label: '本纪', count: 12, slot: '卷1-12', desc: '帝王传记，以年统事、纲纪天下。' },
        { id: 'biao', label: '表', count: 10, slot: '卷13-22', desc: '世表·年表·月表，以表经纬年月、网罗放失。' },
        { id: 'shu', label: '书', count: 8, slot: '卷23-30', desc: '典章制度专篇，通古今之变。' },
        { id: 'shijia', label: '世家', count: 30, slot: '卷31-60', desc: '诸侯与勋贵世系。' },
        { id: 'liezhuan', label: '列传', count: 70, slot: '卷61-130', desc: '各类人物传记，末篇为《太史公自序》。' }
      ]
    },
    sourceTier: {
      label: '史源层级',
      desc: '正文取材的可溯程度，供史源考辨与虚实评断。',
      terms: [
        { id: 'classic', label: '六经旧典', desc: '取自《尚书》《春秋》《诗经》等经典旧文。' },
        { id: 'preqin', label: '先秦载记', desc: '本于《左传》《国语》《战国策》及诸子书。' },
        { id: 'qinhan', label: '秦汉语录', desc: '据秦记、汉廷档案、诏令奏疏等。' },
        { id: 'hearsay', label: '传闻口述', desc: '采自民间传闻，司马迁已加辨择。' },
        { id: 'sighted', label: '亲历见闻', desc: '司马迁游历实地所得见闻。' }
      ]
    },
    editionSystem: {
      label: '版本系统',
      desc: '《史记》文本传承的几大源流。',
      terms: [
        { id: 'songke', label: '宋刻本', desc: '北宋景祐本、南宋建安本等，存世稀珍。' },
        { id: 'mingke', label: '明刻本', desc: '明监本、凌稚隆《史记评林》等。' },
        { id: 'qingke', label: '清刻本', desc: '清金陵书局本，张文虎校刊，为修订本之底本来源。' },
        { id: 'jiaoben', label: '点校本', desc: '中华书局 1959 年新式标点本，学界通行数十年。' },
        { id: 'revised', label: '修订本', desc: '中华书局 2014 年修订本，广校众本、新撰校勘记。' },
        { id: 'waichao', label: '古钞写本', desc: '日本古钞本残卷、敦煌写本《史记集解》等。' },
        { id: 'huizhu', label: '汇注本', desc: '《史记会注考证》等汇辑旧注之本。' }
      ]
    },
    commentaryKind: {
      label: '注疏类型',
      desc: '三家注与今注的层级分类。',
      terms: [
        { id: 'jijie', label: '集解', desc: '裴骃《史记集解》，辑录旧说以解文。' },
        { id: 'suoyin', label: '索隐', desc: '司马贞《史记索隐》，探赜索引、考订名物。' },
        { id: 'zhengyi', label: '正义', desc: '张守节《史记正义》，详于地理与史实。' },
        { id: 'jiaokan', label: '校勘记', desc: '修订本新撰校勘记，记异文与依据。' },
        { id: 'jinzhu', label: '今注', desc: '现代学者注释，如《今注本二十四史·史记》。' }
      ]
    },
    roleCategory: {
      label: '人物身份类目',
      desc: '列传分类及人物身份标签，供人物谱系与专题抽取。',
      terms: [
        { id: 'emperor', label: '帝王' },
        { id: 'feudalLord', label: '诸侯' },
        { id: 'general', label: '将相' },
        { id: 'literati', label: '文士' },
        { id: 'diplomat', label: '纵横家' },
        { id: 'assassin', label: '刺客' },
        { id: 'knightErrant', label: '游侠' },
        { id: 'merchant', label: '货殖' },
        { id: 'xunli', label: '循吏' },
        { id: 'kuli', label: '酷吏' },
        { id: 'confucian', label: '儒林' },
        { id: 'physician', label: '医者' },
        { id: 'diviner', label: '日者·龟策' },
        { id: 'flatterer', label: '佞幸' },
        { id: 'hegemon', label: '霸主' },
        { id: 'recluse', label: '隐士' },
        { id: 'xiongnu', label: '四夷君长' },
        { id: 'woman', label: '后妃女性' }
      ]
    },
    relationType: {
      label: '人物关系类型',
      desc: 'A3 人物谱系轴的非亲缘关系取值，供跨篇、跨史书的关系图谱用。亲缘单列 kinOf，其余归此。',
      terms: [
        { id: 'sovereign', label: '君臣', desc: '君主与臣属（ruler ↔ subject）。' },
        { id: 'master', label: '师承', desc: '师徒、受学、请业。' },
        { id: 'recommend', label: '荐举', desc: '举荐、延揽、识拔。' },
        { id: 'ally', label: '同盟', desc: '合纵连横、共谋、结盟。' },
        { id: 'enemy', label: '敌对', desc: '兵戎相见、仇雠。' },
        { id: 'rival', label: '政敌/同列', desc: '同朝相争、将相不和、同僚构陷。' },
        { id: 'subordinate', label: '部属', desc: '部将、属吏、家臣。' },
        { id: 'succeed', label: '继任', desc: '继位、代相、承业。' },
        { id: 'comrade', label: '刎颈之交', desc: '结义、知己、患难之交。' },
        { id: 'assassinate', label: '刺', desc: '行刺与被刺（刺客列传人物链）。' }
      ]
    },
    eventKind: {
      label: '事件类别',
      desc: 'A4 时代典制轴·L5 事件与战役的受控分类。',
      terms: [
        { id: 'war', label: '战事', desc: '征伐、对峙、兵变及其结局。' },
        { id: 'reform', label: '变法改制', desc: '变法、改历、定礼、易服等制度更革。' },
        { id: 'succession', label: '继统篡夺', desc: '继位、废立、篡夺、禅让。' },
        { id: 'alliance', label: '会盟外交', desc: '会盟、合纵连横、和亲、出使。' },
        { id: 'uprising', label: '起事举义', desc: '起义、叛乱、举兵。' },
        { id: 'rites', label: '封禅祭祀', desc: '封禅、郊祀、求仙。' },
        { id: 'engineering', label: '河渠营建', desc: '治水、开渠、筑城、修陵。' },
        { id: 'economy', label: '财计举措', desc: '盐铁、均输平准、铸钱等财经大事。' },
        { id: 'crux', label: '事变节点', desc: '宴、刺、狱、廷议等戏剧性转折事件。' }
      ]
    }
  },

  /* ======================= 六轴（A1—A6） ======================= */
  /* A5 时间轴、A6 地理轴为本轮新增，与 A1—A4 正交 */
  axes: [
    {
      id: 'A1', label: '版本注疏轴', en: 'Edition & Commentary Axis',
      desc: '回答「哪一版、谁作注、何字有异」：版本谱系（宋刻→明刻→清刻→点校→修订，含日本古钞与敦煌写本）→ 文本单元（篇/卷）→ 三家注（集解·索隐·正义）→ 校勘记与异文。',
      classes: ['Edition', 'EditionLineage', 'Chapter', 'CommentaryText', 'Annotator', 'VariantReading', 'Paratext']
    },
    {
      id: 'A2', label: '篇章体例轴', en: 'Structure & Genre Axis',
      desc: '回答「属五体何体、居第几篇、是何义法」：五体（本纪/表/书/世家/列传）→ 体例规模与卷次 → 叙事义法（互见法、太史公曰、首尾呼应）→ 篇目论断。',
      classes: ['Body', 'Chapter', 'NarrativeCraft', 'TaishigongComment', 'DoctrineConcept']
    },
    {
      id: 'A3', label: '人物谱系轴', en: 'Figure & Lineage Axis',
      desc: '回答「谁、属何世系、居何身份」：上古帝王 → 诸侯 → 将相谋臣 → 文士 → 刺客游侠 → 货殖循吏酷吏等；兼及世系、亲缘与受封。',
      classes: ['Person', 'Lineage', 'OfficialTitle', 'RoleAssignment']
    },
    {
      id: 'A4', label: '时代典制轴', en: 'Era & Institution Axis',
      desc: '回答「何时、何地、何制」：朝代序列（五帝→夏商周→春秋战国→秦→汉）→ 诸侯方国 → 大事战役 → 地理山川 → 典章制度（礼·乐·律·历·天官·封禅·河渠·平准）。',
      classes: ['Dynasty', 'FeudalState', 'Event', 'Battle', 'Place', 'Institution']
    }
,
    {
      id: 'A5', label: '时间轴', en: 'Temporal Axis',
      desc: '回答「在哪一段纪年」：绝对纪年（公元前/公元后）→ 时代区间（五帝→夏→商→西周→春秋→战国→秦→西汉）→ 王年与公年纪年 → 时间粒度（世、年、月、日）。与 A4 正交：A4 问「何制」，A5 问「何时」。',
      classes: ['TemporalExtent','TimePoint','EraSpan','ChronologyScheme']
    },
    {
      id: 'A6', label: '地理轴', en: 'Geospatial Axis',
      desc: '回答「在何处」：古地名 → 今地名 → 经纬坐标 → 历代异名 → 同地关联（古今叠压与并置）→ 政权疆域快照。与 A4 交叉：Place 属 A4 之「地」，坐标、沿革与边界归 A6。',
      classes: ['GeoEntity','GeoCoordinate','AncientPlaceName','Colocation','PolityBoundary']
    },
  ],

  /* ============================ 七层 ============================ */
  layers: [
    { id: 'L0', order: 0, label: '元模型层', en: 'Meta', desc: '本体的轴、层、粒度与横切维度的自身定义——回答「这套坐标怎么成立」。' },
    { id: 'L1', order: 1, label: '史义层', en: 'Historical Doctrine', desc: '实录、义法、天命与德——「究天人之际，通古今之变，成一家之言」的最高坐标，统摄一切论断。' },
    { id: 'L2', order: 2, label: '论断层', en: 'Judgement', desc: '「太史公曰」与历代史评：司马迁的篇末论断、后世学者的褒贬与虚实辨正。' },
    { id: 'L3', order: 3, label: '谱系层', en: 'Genealogy', desc: '系统性的归属关系：五体归属、帝王世系与宗族谱系、诸侯方国谱系、纪传结构。' },
    { id: 'L4', order: 4, label: '文献层', en: 'Textus', desc: '版本、篇目、卷次、注疏、校勘记与异文——回答「哪一版、哪一篇、什么字」。' },
    { id: 'L5', order: 5, label: '人物叙事层', en: 'Fabula', desc: '人物、事件、战役、地理、制度、官职——回答「谁、何时、何地、做了什么」。' },
    { id: 'L6', order: 6, label: '外延层', en: 'Extension', desc: '正史对照、后世接受、互文文献与学界定论——本书与外部世界的连接面。' }
  ],

  /* ============================ 类（Classes） ============================ */
  classes: [
    /* ---- A1 版本注疏轴 ---- */
    { id: 'Edition', label: '版本/刊本', axis: 'A1', layer: 'L4', estCount: 12,
      def: '一种独立刊刻或整理的《史记》文本实体。',
      props: ['editionSystem', 'year', 'printer', 'holder', 'textStatus', 'derivedFrom', 'hasParatext'],
      examples: ['中华书局点校本修订本', '清金陵书局本', '百衲本'] },
    { id: 'EditionLineage', label: '版本谱系', axis: 'A1', layer: 'L3',
      def: '版本之间的承袭与衍变关系，串成从宋刻到修订本的流传链。',
      props: ['derivedFrom', 'alignNote'] },
    { id: 'CommentaryText', label: '注疏条文', axis: 'A1', layer: 'L4', estCount: 6000,
      def: '逐篇（逐字）注释文字。分集解、索隐、正义、校勘记四系，挂接于篇目或字句。',
      props: ['commentaryKind', 'annotatedBy', 'onChapter', 'onText'] },
    { id: 'Annotator', label: '注家', axis: 'A1', layer: 'L5', estCount: 6,
      def: '《史记》的注释者：裴骃、司马贞、张守节，及张文虎、泷川资言等校刊整理者。',
      props: ['era', 'works', 'kind'],
      examples: ['裴骃（集解）', '司马贞（索隐）', '张守节（正义）', '张文虎（校刊）'] },
    { id: 'VariantReading', label: '异文', axis: 'A1', layer: 'L4',
      def: '同一篇同一句在不同版本中的文字差异，附校勘依据。',
      props: ['occursIn', 'variantKind', 'variantText', 'referenceText', 'annotatedBy'] },
    { id: 'Paratext', label: '序跋/凡例', axis: 'A1', layer: 'L4',
      def: '卷首卷末的非叙事文本：序、凡例、校勘凡例、附记。',
      props: ['inEdition', 'authoredBy'] },

    /* ---- A2 篇章体例轴 ---- */
    { id: 'Body', label: '五体', axis: 'A2', layer: 'L3', estCount: 5,
      def: '本纪·表·书·世家·列传五体，全书的篇章分类骨架。',
      props: ['bodyType', 'chapterCount', 'volumeRange'],
      examples: ['本纪（12篇）', '世家（30篇）', '列传（70篇）'] },
    { id: 'Chapter', label: '篇目', axis: 'A2', layer: 'L4', estCount: 130,
      def: '《史记》一百三十篇之单篇。携带篇名、卷次、一体归属与内容提要，是全站的挂接主干。',
      props: ['inBody', 'volume', 'seq', 'scope', 'brief', 'hasCommentary', 'mentions', 'hasCraft'],
      examples: ['五帝本纪', '河渠书', '货殖列传', '太史公自序'] },
    { id: 'NarrativeCraft', label: '叙事义法', axis: 'A2', layer: 'L5', estCount: 20,
      def: '司马迁的笔法：互见法、寓论断于序事、首尾呼应、夹叙夹议、详略互见等。',
      props: ['craftKind', 'exemplifiedIn', 'notes'] },
    { id: 'TaishigongComment', label: '太史公曰', axis: 'A2', layer: 'L2', estCount: 130,
      def: '篇末「太史公曰」论断，是司马迁史识的集中呈现，逐篇挂接。',
      props: ['onChapter', 'text', 'theme'] },
    { id: 'DoctrineConcept', label: '史义概念', axis: 'A2', layer: 'L1', estCount: 12,
      def: '全书最高义理坐标：实录、天命、德、义、通变、惩恶劝善。',
      props: ['doctrineKind', 'exemplifiedBy'],
      examples: ['实录', '天命', '通古今之变'] },
    { id: 'Assertion', label: '篇论断语', axis: 'A2', layer: 'L2',
      def: '对篇目性质、真伪、体例的判断性表述（如某篇为后人补续）。',
      props: ['about', 'verdict', 'authority'] },

    /* ---- A3 人物谱系轴 ---- */
    { id: 'Person', label: '人物', axis: 'A3', layer: 'L5', estCount: 400,
      def: '《史记》纪传世家所载人物，含帝王、诸侯、将相、文士、刺客、游侠、货殖等。',
      props: ['role', 'lineage', 'birth', 'death', 'officialTitle', 'mentionCount', 'kinOf', 'participatesIn', 'inChapter'],
      examples: ['黄帝', '项羽', '孔子', '韩信', '郭解'] },
    { id: 'Lineage', label: '世系', axis: 'A3', layer: 'L3',
      def: '帝王宗族与诸侯世系（五帝谱系、周室、秦室、六国世系……）。',
      props: ['members', 'ancestor', 'successor'] },
    { id: 'OfficialTitle', label: '官职', axis: 'A3', layer: 'L5',
      def: '官爵名号，供人物任职链查询。',
      props: ['heldBy', 'rank'] },
    { id: 'RoleAssignment', label: '身份归类', axis: 'A3', layer: 'L5',
      def: '人物与身份类目的关联实例，取值受控于 roleCategory 词表。',
      props: ['ofPerson', 'roleCategory'] },

    /* ---- A4 时代典制轴 ---- */
    { id: 'Dynasty', label: '朝代', axis: 'A4', layer: 'L3', estCount: 6,
      def: '五帝 → 夏 → 商 → 周 → 秦 → 汉 的朝代序列，叙事纪年的最高框架。',
      props: ['reignStart', 'reignEnd', 'successor'] },
    { id: 'FeudalState', label: '诸侯方国', axis: 'A4', layer: 'L3', estCount: 40,
      def: '春秋战国诸侯国与汉初封国（齐、晋、楚、吴、越、赵、魏、韩、燕……），世家谱系的地域单元。',
      props: ['ruler', 'capital', 'territory', 'members'],
      examples: ['齐国', '晋国', '楚国', '吴国'] },
    { id: 'Event', label: '事件', axis: 'A4', layer: 'L5', estCount: 200,
      def: '具名历史事件（涿鹿之战、武王伐纣、鸿门宴、七国之乱……），可跨篇出现。',
      props: ['year', 'persons', 'places', 'kind', 'narratedIn', 'sourceTier'],
      examples: ['鸿门宴', '三分晋室', '推恩之令'] },
    { id: 'Battle', label: '战役', axis: 'A4', layer: 'L5', estCount: 60,
      def: '具名战役，含年份、地点、参战人物与结果。',
      props: ['year', 'placeIds', 'keyPersonIds', 'result'],
      examples: ['巨鹿之战', '垓下之战', '马陵之战'] },
    { id: 'Place', label: '地理', axis: 'A4', layer: 'L5', estCount: 120,
      def: '郡县、关隘、山川、城邑，含古今地名对照。',
      props: ['level', 'modernName', 'battleAt', 'capitalOf'],
      examples: ['咸阳', '垓下', '长平'] },
    { id: 'Institution', label: '典章制度', axis: 'A4', layer: 'L5', estCount: 8,
      def: '八书所载制度主题：礼、乐、律、历、天官、封禅、河渠、平准。',
      props: ['inBook', 'scope', 'changes'],
      examples: ['封禅', '太初历', '平准均输', '河渠水利'] },

    /* ---- L6 外延层 ---- */
    { id: 'HistoricalAssessment', label: '史评/虚实辨', axis: 'A2', layer: 'L2', estCount: 80,
      def: '对具体事件、人物、篇目的史源与虚实判词，附出处。',
      props: ['about', 'verdict', 'evidence'] },
    { id: 'ConsensusConclusion', label: '公版结论', axis: 'A2', layer: 'L6', estCount: 60,
      def: '学界公论，出自公版学术文献，须著明出处。',
      props: ['about', 'source', 'confidence'] },
    { id: 'CriticConclusion', label: '名家结论', axis: 'A3', layer: 'L6', estCount: 120,
      def: '具名学者论断（如刘向、班固、鲁迅、顾颉刚、泷川资言等）。',
      props: ['about', 'byCritic', 'source'] },
    { id: 'Work', label: '公版文献', axis: 'A3', layer: 'L6', estCount: 15,
      def: '结论所本的公版文献与书目：《汉书·司马迁传》《史记会注考证》《史记研究》等。',
      props: ['author', 'year', 'workKind'] },
    { id: 'IntertextText', label: '互文文本', axis: 'A4', layer: 'L6', estCount: 10,
      def: '与《史记》构成互文关系的文本节点：《尚书》《左传》《战国策》《汉书》等。',
      props: ['intertextKind', 'relationKind', 'era'] }
,
    { id: 'TemporalExtent', label: '时间范围', axis: 'A5', layer: 'L5', estCount: 320,
      def: '任一实体在时间轴上的起讫区间，以起年 tFrom 与止年 tTo 表示，公元前为负值。',
      props: ['tFrom','tTo','timeGranularity','extentOf'], examples: ['孔子（前551—前479）','秦（前221—前206）'] },
    { id: 'TimePoint', label: '时间点/系年', axis: 'A5', layer: 'L5', estCount: 120,
      def: '事件、战役所系的确定纪年点，用于按年检索与时间轴定位。',
      props: ['yearLabel','yearNum','inEra','calendarScheme'], examples: ['前209 陈胜起义','前202 垓下之战'] },
    { id: 'EraSpan', label: '时代区间', axis: 'A5', layer: 'L3', estCount: 9,
      def: '上古、夏、商、西周、春秋、战国、秦、秦末、西汉等九段时代区间，作为人物与事件的粗粒度归属。',
      props: ['eraLabel','fromYear','toYear','nextEra'], examples: ['战国（前475—前221）','西汉（前202—25）'] },
    { id: 'ChronologyScheme', label: '纪年法', axis: 'A5', layer: 'L4', estCount: 5,
      def: '纪年方式：《史记》用王年与公年纪事，后世追加年号纪年与公元纪年。',
      props: ['schemeName','epochYear','usedInEra'], examples: ['王年纪年','公年纪年','公元纪年'] },
    { id: 'GeoEntity', label: '地理实体', axis: 'A6', layer: 'L5', estCount: 36,
      def: '可定位的地理对象总类，下含城邑、都邑、关隘、山川与方国。Place 为其在 A4 典制轴上的投影。',
      props: ['geoName','geoLevel','hasCoordinate','hasAncientName','colocatedWith'], examples: ['镐京','垓下','龙门'] },
    { id: 'GeoCoordinate', label: '经纬坐标', axis: 'A6', layer: 'L5', estCount: 300,
      def: '地理实体与人物籍贯的 WGS84 经纬度落点，供时空地图定位。',
      props: ['lon','lat','coordinateSystem','precisionNote'], examples: ['临淄 118.31E, 36.83N','郢 112.19E, 30.35N'] },
    { id: 'AncientPlaceName', label: '历代异名', axis: 'A6', layer: 'L4', estCount: 60,
      def: '同一地理实体在不同时代的名称序列，含秦汉旧名与后世改称。',
      props: ['nameValue','nameEra','modernName','isCurrentName'], examples: ['镐京→长安','郢→江陵'] },
    { id: 'Colocation', label: '同地关联', axis: 'A6', layer: 'L3', estCount: 4,
      def: '两处古地名在空间上叠压或并置的关系，用于古今地望辨析。',
      props: ['colocatedWith','relationKind','evidenceNote'], examples: ['镐京 ~ 长安（同地叠压）'] },
    { id: 'PolityBoundary', label: '政权疆域快照', axis: 'A6', layer: 'L5', estCount: 231,
      def: '某一政权在特定年份的疆域轮廓，来自「江山时序」polity 层，作为时空地图底图。',
      props: ['polityOf','snapshotYear','boundarySource','inStage'], examples: ['春秋·齐','西汉·汉'] },
  ],

  /* ============================ 属性（Properties） ============================ */
  properties: [
    { id: 'derivedFrom', label: '承袭自', type: 'object', domain: 'Edition', range: 'Edition', def: '版本谱系：修订本 ← 点校本 ← 金陵书局本 ← 明刻清刻 ← 宋刻。' },
    { id: 'hasParatext', label: '卷首文本', type: 'object', domain: 'Edition', range: 'Paratext' },
    { id: 'hasCommentary', label: '含注疏', type: 'object', domain: 'Chapter', range: 'CommentaryText' },
    { id: 'annotatedBy', label: '注者为', type: 'object', domain: 'CommentaryText', range: 'Annotator' },
    { id: 'occursIn', label: '异文见于', type: 'object', domain: 'VariantReading', range: 'Edition' },
    { id: 'inBody', label: '属于体例', type: 'object', domain: 'Chapter', range: 'Body' },
    { id: 'hasCraft', label: '叙事义法', type: 'object', domain: 'Chapter', range: 'NarrativeCraft' },
    { id: 'hasTaishigongComment', label: '篇末论断', type: 'object', domain: 'Chapter', range: 'TaishigongComment' },
    { id: 'inChapter', label: '见于篇目', type: 'object', domain: 'Person', range: 'Chapter' },
    { id: 'mentions', label: '篇中提及', type: 'object', domain: 'Chapter', range: 'Person' },
    { id: 'kinOf', label: '亲缘', type: 'object', domain: 'Person', range: 'Person', def: '父子/兄弟/婚姻/宗亲。' },
    { id: 'lineageOf', label: '所属世系', type: 'object', domain: 'Person', range: 'Lineage' },
    { id: 'heldTitle', label: '曾任官职', type: 'object', domain: 'Person', range: 'OfficialTitle' },
    { id: 'participatesIn', label: '参与事件', type: 'object', domain: 'Person', range: 'Event' },
    { id: 'foughtIn', label: '参与战役', type: 'object', domain: 'Person', range: 'Battle' },
    { id: 'atPlace', label: '发生地', type: 'object', domain: 'Event', range: 'Place' },
    { id: 'capitalOf', label: '国都', type: 'object', domain: 'Place', range: 'FeudalState' },
    { id: 'ruler', label: '君主', type: 'object', domain: 'FeudalState', range: 'Person' },
    { id: 'embodies', label: '体现史义', type: 'object', domain: 'Person', range: 'DoctrineConcept' },
    { id: 'assessedBy', label: '被评于', type: 'object', domain: 'Person', range: 'HistoricalAssessment' },
    { id: 'recordedIn', label: '正史互见', type: 'object', domain: 'Event', range: 'IntertextText' },
    { id: 'relatedTo', label: '通用关联', type: 'object', domain: 'Thing', range: 'Thing', def: '跨类别通用关联，用于图谱补边。' },
    { id: 'partOfSeries', label: '隶属系列', type: 'object', domain: 'Ontology', range: 'Series', def: '顶层系列挂接，支撑二十四史整体串联。' },
    { id: 'year', label: '年代', type: 'datatype' },
    { id: 'seq', label: '篇序', type: 'datatype' },
    { id: 'volume', label: '卷次', type: 'datatype' },
    { id: 'mentionCount', label: '提及数', type: 'datatype' },
    { id: 'sameAs', label: '即为同人/同事', type: 'object', domain: 'Thing', range: 'Thing',
      def: '跨史书同一实体的等价声明：各史书子站的实体以同一 globalKey 互指，构成二十四史串联的锚点。' },
    { id: 'crossBookRef', label: '他史对应', type: 'object', domain: 'Thing', range: 'Chapter',
      def: '同一实体在其他史书中的对应篇目（如《史记·高祖本纪》↔《汉书·高帝纪》），供互见对照。' },
    { id: 'seriesSlot', label: '系列槽位', type: 'datatype',
      def: '本书在二十四史中的序号与代码，如 { order: 1, bookCode: "sj" }。' }
,
    { id: 'extentOf', label: '所属实体', type: 'object', domain: 'TemporalExtent', range: 'Person' },
    { id: 'tFrom', label: '起年', type: 'integer', domain: 'TemporalExtent', range: 'xsd:integer', def: '区间起始年，公元前记负数，如孔子 tFrom = -551。' },
    { id: 'tTo', label: '止年', type: 'integer', domain: 'TemporalExtent', range: 'xsd:integer', def: '区间终止年，公元前记负数；卒年未详者以所属时代下限填充并加 precisionNote。' },
    { id: 'timeGranularity', label: '时间粒度', type: 'string', domain: 'TemporalExtent', range: 'xsd:string', def: '世 / 年 / 月 / 日，标注纪年的精确程度。' },
    { id: 'yearLabel', label: '纪年原文', type: 'string', domain: 'TimePoint', range: 'xsd:string', def: '史文原样纪年写法，如「约前2700」「前209」。' },
    { id: 'yearNum', label: '系年数值', type: 'integer', domain: 'TimePoint', range: 'xsd:integer' },
    { id: 'inEra', label: '所属时代', type: 'object', domain: 'TimePoint', range: 'EraSpan' },
    { id: 'calendarScheme', label: '纪年法', type: 'object', domain: 'TimePoint', range: 'ChronologyScheme' },
    { id: 'eraLabel', label: '时代名', type: 'string', domain: 'EraSpan', range: 'xsd:string' },
    { id: 'fromYear', label: '时代起年', type: 'integer', domain: 'EraSpan', range: 'xsd:integer' },
    { id: 'toYear', label: '时代止年', type: 'integer', domain: 'EraSpan', range: 'xsd:integer' },
    { id: 'nextEra', label: '次一时代', type: 'object', domain: 'EraSpan', range: 'EraSpan' },
    { id: 'schemeName', label: '纪年法名', type: 'string', domain: 'ChronologyScheme', range: 'xsd:string' },
    { id: 'epochYear', label: '起算之年', type: 'integer', domain: 'ChronologyScheme', range: 'xsd:integer' },
    { id: 'geoName', label: '地名', type: 'string', domain: 'GeoEntity', range: 'xsd:string' },
    { id: 'geoLevel', label: '地理层级', type: 'string', domain: 'GeoEntity', range: 'xsd:string', def: '都 / 郡 / 县 / 关 / 山 / 川 / 地 / 乡，对应 data/json/places.json 之 level。' },
    { id: 'hasCoordinate', label: '有坐标', type: 'object', domain: 'GeoEntity', range: 'GeoCoordinate' },
    { id: 'hasAncientName', label: '有历代名', type: 'object', domain: 'GeoEntity', range: 'AncientPlaceName' },
    { id: 'lon', label: '经度', type: 'decimal', domain: 'GeoCoordinate', range: 'xsd:decimal', def: 'WGS84 经度，东经为正。' },
    { id: 'lat', label: '纬度', type: 'decimal', domain: 'GeoCoordinate', range: 'xsd:decimal', def: 'WGS84 纬度，北纬为正。' },
    { id: 'coordinateSystem', label: '坐标参照系', type: 'string', domain: 'GeoCoordinate', range: 'xsd:string' },
    { id: 'precisionNote', label: '精度说明', type: 'string', domain: 'GeoCoordinate', range: 'xsd:string' },
    { id: 'nameValue', label: '名称值', type: 'string', domain: 'AncientPlaceName', range: 'xsd:string' },
    { id: 'nameEra', label: '名称所属时代', type: 'string', domain: 'AncientPlaceName', range: 'xsd:string' },
    { id: 'modernName', label: '今地名', type: 'string', domain: 'AncientPlaceName', range: 'xsd:string' },
    { id: 'isCurrentName', label: '是否为今名', type: 'boolean', domain: 'AncientPlaceName', range: 'xsd:boolean' },
    { id: 'colocatedWith', label: '同地关联', type: 'object', domain: 'Colocation', range: 'GeoEntity' },
    { id: 'relationKind', label: '关联类型', type: 'string', domain: 'Colocation', range: 'xsd:string', def: '叠压（古今同址）/ 并置（邻近互见）。' },
    { id: 'evidenceNote', label: '考据说明', type: 'string', domain: 'Colocation', range: 'xsd:string' },
    { id: 'polityOf', label: '所属政权', type: 'string', domain: 'PolityBoundary', range: 'xsd:string' },
    { id: 'snapshotYear', label: '快照年份', type: 'integer', domain: 'PolityBoundary', range: 'xsd:integer' },
    { id: 'boundarySource', label: '边界来源', type: 'string', domain: 'PolityBoundary', range: 'xsd:string' },
    { id: 'inStage', label: '所属阶段', type: 'string', domain: 'PolityBoundary', range: 'xsd:string' },
  ],

  /* ==================== 实例字段规范（Instance Field Spec） ==================== */
  instanceSpec: {
    note: '本规范把「6 轴 × 7 层」坐标落到可直接书写的字段上。各史书子站共用同一套字段与 ID 规则，新增史书只需追加数据文件，跨史书关联即自动生效。',

    idScheme: {
      pattern: '<bookCode><classCode><序号>',
      bookCode: { sj: '史记', hs: '汉书', hhs: '后汉书', sgz: '三国志' },
      classCode: { p: '人物 Person', e: '事件 Event', b: '战役 Battle', g: '地理 Place', l: '世系 Lineage' },
      example: 'sjp001 = 史记·人物·001 号；sje001 = 史记·事件·001 号；sjg001 = 史记·地理·001 号',
      rule: '序号按时代先后与篇序编排，一经分配不再改动；各史书段落独立计数，故 sjp001 与 hsp001 互不相撞。'
    },

    globalKey: {
      pattern: '<class>:<slug>',
      example: 'figure:liubang、event:hongmengyan',
      rule: '跨史书同一实体共享同一 globalKey（写入 sameAs 字段）。新史书实体若与已有实体同指，直接引用该 globalKey 即可挂接，页面图谱自动合并节点。'
    },

    fields: {
      Figure: [
        { k: 'id', t: 'string', req: true, def: '本体内唯一 ID（sjp###）' },
        { k: 'name', t: 'string', req: true, def: '通行称谓' },
        { k: 'style', t: 'string', def: '表字' },
        { k: 'alias', t: 'string[]', def: '别称、号、谥号' },
        { k: 'role', t: 'roleCategory', req: true, def: '身份类目，取 roleCategory 词表' },
        { k: 'era', t: 'string', req: true, def: '时代或所属朝代' },
        { k: 'birth', t: 'string', def: '生年，不可考填 null' },
        { k: 'death', t: 'string', def: '卒年' },
        { k: 'nativePlace', t: 'string', def: '籍贯、封地或国别' },
        { k: 'title', t: 'string', def: '官职、爵位' },
        { k: 'globalKey', t: 'string', req: true, def: '跨史书全局键（sameAs 取值）' },
        { k: 'sameAs', t: 'string', def: '跨史书统一键：取 globalKey，他史同指实体引用同键即自动挂接' },
        { k: 'chapters', t: 'object[]', req: true, def: '见于篇目：[{ id, role }]，role 取 main/support/minor' },
        { k: 'kin', t: 'object[]', def: '亲缘：[{ target, label }]，label 如 父·兄·妻·子·宗亲' },
        { k: 'relations', t: 'object[]', def: '非亲缘关系：[{ type, target, label }]，type 取 relationType 词表' },
        { k: 'events', t: 'string[]', def: '参与事件 ID（sje###）' },
        { k: 'crossRefs', t: 'object[]', def: '跨史书对应：[{ bookCode, chapters, note }]' },
        { k: 'note', t: 'string', def: '简注' }
      ],
      Event: [
        { k: 'id', t: 'string', req: true, def: 'sje###' },
        { k: 'name', t: 'string', req: true, def: '事件名' },
        { k: 'year', t: 'string', def: '纪年（公元前用负数，约纪年加「约」）' },
        { k: 'era', t: 'string', req: true, def: '所属时代' },
        { k: 'kind', t: 'string', req: true, def: '事件类别，取 eventKind 词表' },
        { k: 'persons', t: 'string[]', def: '涉及人物 ID' },
        { k: 'places', t: 'string[]', def: '涉及地理 ID' },
        { k: 'chapters', t: 'string[]', def: '载于篇目 ID' },
        { k: 'globalKey', t: 'string', req: true, def: '跨史书全局键' },
        { k: 'sameAs', t: 'string', def: '跨史书统一键：取 globalKey' },
        { k: 'crossRefs', t: 'object[]', def: '跨史书对应' },
        { k: 'note', t: 'string', def: '提要' }
      ],
      Battle: [
        { k: 'id', t: 'string', req: true, def: 'sjb###' },
        { k: 'name', t: 'string', req: true, def: '战役名' },
        { k: 'year', t: 'string', def: '纪年' },
        { k: 'place', t: 'string', def: '战场地理 ID' },
        { k: 'sides', t: 'object[]', def: '交战方：[{ side, persons }]，如 { side: "秦", persons: ["sjp073"] }' },
        { k: 'result', t: 'string', def: '结果' },
        { k: 'chapters', t: 'string[]', def: '载于篇目 ID' },
        { k: 'globalKey', t: 'string', req: true, def: '跨史书全局键' },
        { k: 'sameAs', t: 'string', def: '跨史书统一键：取 globalKey' },
        { k: 'crossRefs', t: 'object[]', def: '跨史书对应' },
        { k: 'note', t: 'string', def: '提要' }
      ],
      Place: [
        { k: 'id', t: 'string', req: true, def: 'sjg###' },
        { k: 'name', t: 'string', req: true, def: '古地名' },
        { k: 'level', t: 'string', def: '地名层级：都/郡/县/关/山/川/国' },
        { k: 'modernName', t: 'string', def: '今地名' },
        { k: 'capitalOf', t: 'string', def: '为都之诸侯国 ID 或朝代' },
        { k: 'globalKey', t: 'string', def: '跨史书全局键（place:<id>）' },
        { k: 'sameAs', t: 'string', def: '跨史书统一键：取 globalKey' },
        { k: 'battles', t: 'string[]', def: '于此发生之战役 ID' },
        { k: 'note', t: 'string', def: '简注' }
      ],
      Lineage: [
        { k: 'id', t: 'string', req: true, def: 'sjl###' },
        { k: 'name', t: 'string', req: true, def: '世系名（如 周室、姜齐）' },
        { k: 'ancestor', t: 'string', def: '宗祖人物 ID' },
        { k: 'members', t: 'string[]', def: '成员人物 ID' },
        { k: 'polity', t: 'string', def: '对应诸侯方国或朝代' },
        { k: 'globalKey', t: 'string', def: '跨史书全局键（lineage:<id>）' },
        { k: 'sameAs', t: 'string', def: '跨史书统一键：取 globalKey' },
        { k: 'note', t: 'string', def: '简注' }
      ]
    }
  },

  /* ============================ 能力问题（示例） ============================ */
  competencyQuestions: [
    { id: 'CQ1', q: '《史记》一百三十篇各属五体何体、居第几卷？', by: 'A2 × L4' },
    { id: 'CQ2', q: '某篇同名的异文在宋刻本与修订本中如何不同？', by: 'A1 × L4' },
    { id: 'CQ3', q: '某历史人物出现在哪些篇目中，身份为何？', by: 'A3 × L5' },
    { id: 'CQ4', q: '「太史公曰」在哪些篇目出现、涉及哪些史义概念？', by: 'A2 × L2' },
    { id: 'CQ5', q: '八书各记何种典章制度，其沿革如何？', by: 'A4 × L5' },
    { id: 'CQ6', q: '某个诸侯国的世系与都城、重大事件如何串接？', by: 'A4 × L3' },
    { id: 'CQ7', q: '某段记载的史源层级是什么（六经旧典还是传闻口述）？', by: 'A2 × L6' },
    { id: 'CQ8', q: '《史记》与《左传》《战国策》《汉书》的互文对应在哪里？', by: 'A4 × L6' }
  ]
};
