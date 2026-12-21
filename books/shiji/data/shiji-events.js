/**
 * 《史记》深度本体论 · 事件 · 战役 · 地理 · 世系 · 跨史书对照（A4 时代典制轴 · L5/L6）
 * 底本：中华书局点校本《史记》修订本（2014）
 * 离线兜底副本：由 research/enrich_names_places.py 自 data/json/events.json 回写
 */
const SHIJI_EVENTS = {
 "events": [
  {
   "id": "sje001",
   "name": "涿鹿之战",
   "year": "约前2700",
   "era": "上古",
   "kind": "war",
   "persons": [
    "sjp001",
    "sjp002"
   ],
   "places": [
    "sjg001"
   ],
   "chapters": [
    "sj001"
   ],
   "globalKey": "event:zhuolu",
   "note": "黄帝擒杀蚩尤，奠定华夏共主之局。",
   "crossRefs": [],
   "sameAs": "event:zhuolu"
  },
  {
   "id": "sje002",
   "name": "阪泉之战",
   "year": "约前2700",
   "era": "上古",
   "kind": "war",
   "persons": [
    "sjp001",
    "sjp003"
   ],
   "places": [
    "sjg002"
   ],
   "chapters": [
    "sj001"
   ],
   "globalKey": "event:banquan",
   "note": "黄帝败炎帝（共工氏）于阪泉。",
   "crossRefs": [],
   "sameAs": "event:banquan"
  },
  {
   "id": "sje003",
   "name": "尧舜禅让",
   "year": "约前2200",
   "era": "上古",
   "kind": "succession",
   "persons": [
    "sjp006",
    "sjp007"
   ],
   "places": [],
   "chapters": [
    "sj001"
   ],
   "globalKey": "event:yaoshunshamrang",
   "note": "尧老，禅位于舜，为后世禅让之典范。",
   "crossRefs": [],
   "sameAs": "event:yaoshunshamrang"
  },
  {
   "id": "sje004",
   "name": "大禹治水",
   "year": "约前2100",
   "era": "夏",
   "kind": "engineering",
   "persons": [
    "sjp008",
    "sjp007"
   ],
   "places": [],
   "chapters": [
    "sj002",
    "sj029"
   ],
   "globalKey": "event:dayuzhishui",
   "note": "禹疏九河、划九州，为夏之立国奠基。",
   "crossRefs": [],
   "sameAs": "event:dayuzhishui"
  },
  {
   "id": "sje005",
   "name": "鸣条之战·商汤灭夏",
   "year": "约前1600",
   "era": "商",
   "kind": "war",
   "persons": [
    "sjp014",
    "sjp015",
    "sjp013"
   ],
   "places": [
    "sjg003"
   ],
   "chapters": [
    "sj003"
   ],
   "globalKey": "event:mingtiao",
   "note": "汤伐桀于鸣条，夏亡商兴。",
   "crossRefs": [],
   "sameAs": "event:mingtiao"
  },
  {
   "id": "sje006",
   "name": "伊尹放太甲",
   "year": "约前1580",
   "era": "商",
   "kind": "succession",
   "persons": [
    "sjp015",
    "sjp016"
   ],
   "places": [],
   "chapters": [
    "sj003"
   ],
   "globalKey": "event:yiyinfangtaijia",
   "note": "太甲无道，伊尹放之桐宫，三年而复辟。",
   "crossRefs": [],
   "sameAs": "event:yiyinfangtaijia"
  },
  {
   "id": "sje007",
   "name": "盘庚迁殷",
   "year": "约前1300",
   "era": "商",
   "kind": "engineering",
   "persons": [
    "sjp017"
   ],
   "places": [],
   "chapters": [
    "sj003"
   ],
   "globalKey": "event:pangengqianyin",
   "note": "迁都于殷，商室中兴。",
   "crossRefs": [],
   "sameAs": "event:pangengqianyin"
  },
  {
   "id": "sje008",
   "name": "武王伐纣·牧野之战",
   "year": "前1046",
   "era": "商末",
   "kind": "war",
   "persons": [
    "sjp026",
    "sjp020",
    "sjp037",
    "sjp023"
   ],
   "places": [
    "sjg004"
   ],
   "chapters": [
    "sj004",
    "sj003"
   ],
   "globalKey": "event:muye",
   "note": "牧野一战，商纣自焚，周室代兴。",
   "crossRefs": [],
   "sameAs": "event:muye"
  },
  {
   "id": "sje009",
   "name": "文王治岐·演《易》",
   "year": "约前1100",
   "era": "西周",
   "kind": "rites",
   "persons": [
    "sjp025"
   ],
   "places": [],
   "chapters": [
    "sj004"
   ],
   "globalKey": "event:wenwangyanyi",
   "note": "文王被囚羑里而演《周易》，德政得诸侯归心。",
   "crossRefs": [],
   "sameAs": "event:wenwangyanyi"
  },
  {
   "id": "sje010",
   "name": "三监之乱·周公东征",
   "year": "约前1040",
   "era": "西周",
   "kind": "uprising",
   "persons": [
    "sjp027",
    "sjp038",
    "sjp039",
    "sjp040",
    "sjp029"
   ],
   "places": [],
   "chapters": [
    "sj033",
    "sj004",
    "sj035",
    "sj037"
   ],
   "globalKey": "event:sanjianzhiluan",
   "note": "管蔡挟武庚叛，周公东征三年而定。",
   "crossRefs": [],
   "sameAs": "event:sanjianzhiluan"
  },
  {
   "id": "sje011",
   "name": "国人暴动·厉王流彘",
   "year": "前841",
   "era": "西周",
   "kind": "uprising",
   "persons": [
    "sjp032"
   ],
   "places": [],
   "chapters": [
    "sj004"
   ],
   "globalKey": "event:guorenbaodong",
   "note": "厉王专利弭谤，国人暴动，共和行政由此始。",
   "crossRefs": [],
   "sameAs": "event:guorenbaodong"
  },
  {
   "id": "sje012",
   "name": "犬戎破镐京·平王东迁",
   "year": "前771",
   "era": "西周",
   "kind": "war",
   "persons": [
    "sjp034",
    "sjp035"
   ],
   "places": [
    "sjg005",
    "sjg006"
   ],
   "chapters": [
    "sj004"
   ],
   "globalKey": "event:quanrongpojing",
   "note": "幽王死于骊山，平王东迁洛邑，东周肇始。",
   "crossRefs": [],
   "sameAs": "event:quanrongpojing"
  },
  {
   "id": "sje013",
   "name": "齐桓公称霸·葵丘之会",
   "year": "前651",
   "era": "春秋",
   "kind": "alliance",
   "persons": [
    "sjp044",
    "sjp045"
   ],
   "places": [
    "sjg007"
   ],
   "chapters": [
    "sj032"
   ],
   "globalKey": "event:kuaiqiu",
   "note": "九合诸侯，一匡天下，春秋首霸。",
   "crossRefs": [],
   "sameAs": "event:kuaiqiu"
  },
  {
   "id": "sje014",
   "name": "城濮之战",
   "year": "前632",
   "era": "春秋",
   "kind": "war",
   "persons": [
    "sjp048",
    "sjp052"
   ],
   "places": [
    "sjg008"
   ],
   "chapters": [
    "sj039"
   ],
   "globalKey": "event:chengpu",
   "note": "晋文公退避三舍而败楚，践土之盟而霸。",
   "crossRefs": [],
   "sameAs": "event:chengpu"
  },
  {
   "id": "sje015",
   "name": "泓水之战",
   "year": "前638",
   "era": "春秋",
   "kind": "war",
   "persons": [
    "sjp050",
    "sjp052"
   ],
   "places": [
    "sjg009"
   ],
   "chapters": [
    "sj038"
   ],
   "globalKey": "event:hongshui",
   "note": "宋襄公不重伤、不擒二毛，败于楚而伤股。",
   "crossRefs": [],
   "sameAs": "event:hongshui"
  },
  {
   "id": "sje016",
   "name": "邲之战·问鼎中原",
   "year": "前597",
   "era": "春秋",
   "kind": "war",
   "persons": [
    "sjp051",
    "sjp069"
   ],
   "places": [
    "sjg010"
   ],
   "chapters": [
    "sj040"
   ],
   "globalKey": "event:wendingzhongyuan",
   "note": "楚庄王败晋于邲，饮马黄河，问鼎轻重。",
   "crossRefs": [],
   "sameAs": "event:wendingzhongyuan"
  },
  {
   "id": "sje017",
   "name": "秦穆公霸西戎",
   "year": "前623",
   "era": "春秋",
   "kind": "war",
   "persons": [
    "sjp053"
   ],
   "places": [],
   "chapters": [
    "sj005"
   ],
   "globalKey": "event:baxirong",
   "note": "益国十二，开地千里，遂霸西戎。",
   "crossRefs": [],
   "sameAs": "event:baxirong"
  },
  {
   "id": "sje018",
   "name": "骊姬之乱",
   "year": "前656",
   "era": "春秋",
   "kind": "succession",
   "persons": [
    "sjp055",
    "sjp048",
    "sjp049"
   ],
   "places": [],
   "chapters": [
    "sj039"
   ],
   "globalKey": "event:lijizhiluan",
   "note": "献公宠骊姬，杀申生，重耳流亡十九年。",
   "crossRefs": [],
   "sameAs": "event:lijizhiluan"
  },
  {
   "id": "sje019",
   "name": "专诸刺吴王僚",
   "year": "前515",
   "era": "春秋",
   "kind": "crux",
   "persons": [
    "sjp137",
    "sjp057",
    "sjp058"
   ],
   "places": [
    "sjg012"
   ],
   "chapters": [
    "sj086",
    "sj031"
   ],
   "globalKey": "event:zhuanzhuciliao",
   "note": "鱼肠剑藏于炙鱼，专诸刺僚，公子光即位。",
   "crossRefs": [],
   "sameAs": "event:zhuanzhuciliao"
  },
  {
   "id": "sje020",
   "name": "柏举之战·吴破楚入郢",
   "year": "前506",
   "era": "春秋",
   "kind": "war",
   "persons": [
    "sjp058",
    "sjp061",
    "sjp063"
   ],
   "places": [
    "sjg011"
   ],
   "chapters": [
    "sj031",
    "sj066"
   ],
   "globalKey": "event:bowuju",
   "note": "吴用伍子胥、孙武，五战入郢。",
   "crossRefs": [],
   "sameAs": "event:bowuju"
  },
  {
   "id": "sje021",
   "name": "越灭吴",
   "year": "前473",
   "era": "春秋",
   "kind": "war",
   "persons": [
    "sjp064",
    "sjp059",
    "sjp065",
    "sjp066"
   ],
   "places": [
    "sjg012"
   ],
   "chapters": [
    "sj041"
   ],
   "globalKey": "event:yuemiewu",
   "note": "勾践卧薪尝胆，终灭吴，夫差自刎。",
   "crossRefs": [],
   "sameAs": "event:yuemiewu"
  },
  {
   "id": "sje022",
   "name": "孔子周游列国·设教",
   "year": "前497",
   "era": "春秋",
   "kind": "rites",
   "persons": [
    "sjp072",
    "sjp073",
    "sjp074",
    "sjp075"
   ],
   "places": [
    "sjg034"
   ],
   "chapters": [
    "sj047",
    "sj067"
   ],
   "globalKey": "event:kongziyoushui",
   "note": "周游十四年而返鲁，删《诗》《书》，定礼乐。",
   "crossRefs": [],
   "sameAs": "event:kongziyoushui"
  },
  {
   "id": "sje023",
   "name": "子贡一出而存鲁",
   "year": "前484",
   "era": "春秋",
   "kind": "alliance",
   "persons": [
    "sjp075"
   ],
   "places": [],
   "chapters": [
    "sj067"
   ],
   "globalKey": "event:zigongcunlu",
   "note": "一使而存鲁、乱齐、破吴、强晋、霸越。",
   "crossRefs": [],
   "sameAs": "event:zigongcunlu"
  },
  {
   "id": "sje024",
   "name": "赵武灵王胡服骑射",
   "year": "前307",
   "era": "战国",
   "kind": "reform",
   "persons": [
    "sjp081"
   ],
   "places": [
    "sjg017"
   ],
   "chapters": [
    "sj043"
   ],
   "globalKey": "event:hufuqishe",
   "note": "变华夏之服、习骑射之术，赵为强国。",
   "crossRefs": [],
   "sameAs": "event:hufuqishe"
  },
  {
   "id": "sje025",
   "name": "五国伐齐·乐毅破齐",
   "year": "前284",
   "era": "战国",
   "kind": "war",
   "persons": [
    "sjp083",
    "sjp082",
    "sjp132"
   ],
   "places": [
    "sjg007"
   ],
   "chapters": [
    "sj080",
    "sj034"
   ],
   "globalKey": "event:wuguofaqi",
   "note": "乐毅连下齐七十余城，齐湣王走死。",
   "crossRefs": [],
   "sameAs": "event:wuguofaqi"
  },
  {
   "id": "sje026",
   "name": "桂陵之战·围魏救赵",
   "year": "前353",
   "era": "战国",
   "kind": "war",
   "persons": [
    "sjp087",
    "sjp089"
   ],
   "places": [
    "sjg014"
   ],
   "chapters": [
    "sj065"
   ],
   "globalKey": "event:guiling",
   "note": "孙膑围魏救赵，大破庞涓于桂陵。",
   "crossRefs": [],
   "sameAs": "event:guiling"
  },
  {
   "id": "sje027",
   "name": "马陵之战",
   "year": "前341",
   "era": "战国",
   "kind": "war",
   "persons": [
    "sjp087",
    "sjp089"
   ],
   "places": [
    "sjg015"
   ],
   "chapters": [
    "sj065"
   ],
   "globalKey": "event:maling",
   "note": "减灶诱敌，伏弩马陵，庞涓自刎。",
   "crossRefs": [],
   "sameAs": "event:maling"
  },
  {
   "id": "sje028",
   "name": "商鞅变法",
   "year": "前356",
   "era": "战国",
   "kind": "reform",
   "persons": [
    "sjp090",
    "sjp124"
   ],
   "places": [
    "sjg035"
   ],
   "chapters": [
    "sj068",
    "sj005"
   ],
   "globalKey": "event:shangyangbianfa",
   "note": "废井田、开阡陌、明法度，秦由是富强。",
   "crossRefs": [],
   "sameAs": "event:shangyangbianfa"
  },
  {
   "id": "sje029",
   "name": "苏秦合纵",
   "year": "前334",
   "era": "战国",
   "kind": "alliance",
   "persons": [
    "sjp091"
   ],
   "places": [
    "sjg022"
   ],
   "chapters": [
    "sj069"
   ],
   "globalKey": "event:hezong",
   "note": "佩六国相印，合纵以抗强秦。",
   "crossRefs": [],
   "sameAs": "event:hezong"
  },
  {
   "id": "sje030",
   "name": "张仪欺楚·连横",
   "year": "前313",
   "era": "战国",
   "kind": "alliance",
   "persons": [
    "sjp092",
    "sjp133",
    "sjp134"
   ],
   "places": [
    "sjg022"
   ],
   "chapters": [
    "sj070",
    "sj040"
   ],
   "globalKey": "event:zhangyiqichu",
   "note": "许商於六百里而实予六里，楚怀王绝齐于秦。",
   "crossRefs": [],
   "sameAs": "event:zhangyiqichu"
  },
  {
   "id": "sje031",
   "name": "秦拔宜阳",
   "year": "前307",
   "era": "战国",
   "kind": "war",
   "persons": [
    "sjp094",
    "sjp135"
   ],
   "places": [
    "sjg025"
   ],
   "chapters": [
    "sj071"
   ],
   "globalKey": "event:bayiyang",
   "note": "甘茂拔宜阳，秦得通三川之路。",
   "crossRefs": [],
   "sameAs": "event:bayiyang"
  },
  {
   "id": "sje032",
   "name": "长平之战",
   "year": "前260",
   "era": "战国",
   "kind": "war",
   "persons": [
    "sjp097",
    "sjp129",
    "sjp116",
    "sjp114",
    "sjp115",
    "sjp130",
    "sjp125"
   ],
   "places": [
    "sjg016"
   ],
   "chapters": [
    "sj073",
    "sj081"
   ],
   "globalKey": "event:changping",
   "note": "赵括代廉颇而败，白起坑赵卒四十余万。",
   "crossRefs": [],
   "sameAs": "event:changping"
  },
  {
   "id": "sje033",
   "name": "秦灭六国",
   "year": "前230—前221",
   "era": "战国",
   "kind": "war",
   "persons": [
    "sjp098",
    "sjp126",
    "sjp117"
   ],
   "places": [
    "sjg022"
   ],
   "chapters": [
    "sj073",
    "sj006"
   ],
   "globalKey": "event:qinmieliuguo",
   "note": "王翦父子灭赵、燕、楚、齐，天下一统。",
   "crossRefs": [],
   "sameAs": "event:qinmieliuguo"
  },
  {
   "id": "sje034",
   "name": "孟尝君脱秦·鸡鸣狗盗",
   "year": "前299",
   "era": "战国",
   "kind": "crux",
   "persons": [
    "sjp102",
    "sjp103"
   ],
   "places": [
    "sjg022"
   ],
   "chapters": [
    "sj075"
   ],
   "globalKey": "event:mengchangjuntuoqin",
   "note": "盗白狐裘、学鸡鸣，孟尝君夜半出函谷关。",
   "crossRefs": [],
   "sameAs": "event:mengchangjuntuoqin"
  },
  {
   "id": "sje035",
   "name": "邯郸之围·毛遂定盟",
   "year": "前258",
   "era": "战国",
   "kind": "alliance",
   "persons": [
    "sjp104",
    "sjp105",
    "sjp106",
    "sjp130"
   ],
   "places": [
    "sjg017"
   ],
   "chapters": [
    "sj076"
   ],
   "globalKey": "event:handanzhiwei",
   "note": "毛遂自荐，按剑说楚考烈王，歃血定盟。",
   "crossRefs": [],
   "sameAs": "event:handanzhiwei"
  },
  {
   "id": "sje036",
   "name": "窃符救赵",
   "year": "前257",
   "era": "战国",
   "kind": "war",
   "persons": [
    "sjp109",
    "sjp107",
    "sjp108"
   ],
   "places": [
    "sjg017"
   ],
   "chapters": [
    "sj077"
   ],
   "globalKey": "event:qiefujiuzhao",
   "note": "侯嬴设谋，朱亥椎杀晋鄙，信陵君夺军救赵。",
   "crossRefs": [],
   "sameAs": "event:qiefujiuzhao"
  },
  {
   "id": "sje037",
   "name": "李园弑春申君",
   "year": "前238",
   "era": "战国",
   "kind": "succession",
   "persons": [
    "sjp110",
    "sjp111"
   ],
   "places": [
    "sjg011"
   ],
   "chapters": [
    "sj078"
   ],
   "globalKey": "event:liyuanchunsen",
   "note": "李园伏死士于棘门，弑春申君而专楚政。",
   "crossRefs": [],
   "sameAs": "event:liyuanchunsen"
  },
  {
   "id": "sje038",
   "name": "范雎献远交近攻",
   "year": "前266",
   "era": "战国",
   "kind": "reform",
   "persons": [
    "sjp112",
    "sjp125"
   ],
   "places": [
    "sjg022"
   ],
   "chapters": [
    "sj079"
   ],
   "globalKey": "event:yuanjiaojingong",
   "note": "废穰侯、逐四贵，定远交近攻之策。",
   "crossRefs": [],
   "sameAs": "event:yuanjiaojingong"
  },
  {
   "id": "sje039",
   "name": "田单复齐·火牛阵",
   "year": "前279",
   "era": "战国",
   "kind": "war",
   "persons": [
    "sjp118",
    "sjp083"
   ],
   "places": [
    "sjg007"
   ],
   "chapters": [
    "sj082"
   ],
   "globalKey": "event:huoniuzhen",
   "note": "束兵刃于牛角、燔苇于牛尾，夜破燕军复齐。",
   "crossRefs": [],
   "sameAs": "event:huoniuzhen"
  },
  {
   "id": "sje040",
   "name": "赵氏孤儿",
   "year": "前583",
   "era": "春秋",
   "kind": "crux",
   "persons": [
    "sjp121",
    "sjp122"
   ],
   "places": [
    "sjg017"
   ],
   "chapters": [
    "sj043"
   ],
   "globalKey": "event:zhaoshiguer",
   "note": "程婴、公孙杵臼存赵氏遗孤，义烈感后世。",
   "crossRefs": [],
   "sameAs": "event:zhaoshiguer"
  },
  {
   "id": "sje041",
   "name": "屈原沉江",
   "year": "前278",
   "era": "战国",
   "kind": "crux",
   "persons": [
    "sjp123"
   ],
   "places": [
    "sjg011"
   ],
   "chapters": [
    "sj084"
   ],
   "globalKey": "event:quyuantoujiang",
   "note": "郢都既破，怀石投汨罗而死。",
   "crossRefs": [],
   "sameAs": "event:quyuantoujiang"
  },
  {
   "id": "sje042",
   "name": "秦并天下·称帝改制",
   "year": "前221",
   "era": "秦",
   "kind": "reform",
   "persons": [
    "sjp126",
    "sjp142",
    "sjp127",
    "sjp098"
   ],
   "places": [
    "sjg022"
   ],
   "chapters": [
    "sj006",
    "sj087"
   ],
   "globalKey": "event:chengdigaizhi",
   "note": "废封建、置郡县、书同文、车同轨，号始皇帝。",
   "crossRefs": [],
   "sameAs": "event:chengdigaizhi"
  },
  {
   "id": "sje043",
   "name": "蒙恬筑长城·北逐匈奴",
   "year": "前214",
   "era": "秦",
   "kind": "engineering",
   "persons": [
    "sjp140",
    "sjp126"
   ],
   "places": [
    "sjg026"
   ],
   "chapters": [
    "sj088",
    "sj006"
   ],
   "globalKey": "event:zhuchangcheng",
   "note": "却匈奴七百余里，筑长城以拒胡。",
   "crossRefs": [],
   "sameAs": "event:zhuchangcheng"
  },
  {
   "id": "sje044",
   "name": "嫪毐之乱",
   "year": "前238",
   "era": "秦",
   "kind": "uprising",
   "persons": [
    "sjp128",
    "sjp127",
    "sjp126"
   ],
   "places": [
    "sjg022"
   ],
   "chapters": [
    "sj085"
   ],
   "globalKey": "event:laoaizhiluan",
   "note": "嫪毐矫太后玺发兵，败而车裂。",
   "crossRefs": [],
   "sameAs": "event:laoaizhiluan"
  },
  {
   "id": "sje045",
   "name": "燕王哙让国·子之之乱",
   "year": "前316",
   "era": "战国",
   "kind": "succession",
   "persons": [
    "sjp131"
   ],
   "places": [],
   "chapters": [
    "sj034"
   ],
   "globalKey": "event:yanwangkua",
   "note": "禅位于子之，国大乱，齐乘之破燕。",
   "crossRefs": [],
   "sameAs": "event:yanwangkua"
  },
  {
   "id": "sje046",
   "name": "荆轲刺秦王",
   "year": "前227",
   "era": "战国",
   "kind": "crux",
   "persons": [
    "sjp136",
    "sjp126"
   ],
   "places": [
    "sjg022"
   ],
   "chapters": [
    "sj086"
   ],
   "globalKey": "event:jingkeciqin",
   "note": "图穷匕见，环柱而走，刺之不成。",
   "crossRefs": [],
   "sameAs": "event:jingkeciqin"
  },
  {
   "id": "sje047",
   "name": "沙丘之变",
   "year": "前210",
   "era": "秦",
   "kind": "succession",
   "persons": [
    "sjp143",
    "sjp142",
    "sjp144"
   ],
   "places": [
    "sjg033"
   ],
   "chapters": [
    "sj006",
    "sj087"
   ],
   "globalKey": "event:shaqiuzhibian",
   "note": "赵高、李斯矫诏立胡亥，赐死扶苏。",
   "crossRefs": [],
   "sameAs": "event:shaqiuzhibian"
  },
  {
   "id": "sje048",
   "name": "扶苏赐死",
   "year": "前210",
   "era": "秦",
   "kind": "crux",
   "persons": [
    "sjp145",
    "sjp143",
    "sjp144"
   ],
   "places": [],
   "chapters": [
    "sj006"
   ],
   "globalKey": "event:fusucisi",
   "note": "矫诏至，扶苏泣而自杀于上郡。",
   "crossRefs": [],
   "sameAs": "event:fusucisi"
  },
  {
   "id": "sje049",
   "name": "子婴降汉",
   "year": "前206",
   "era": "秦末",
   "kind": "succession",
   "persons": [
    "sjp146",
    "sjp158"
   ],
   "places": [
    "sjg022"
   ],
   "chapters": [
    "sj006",
    "sj008"
   ],
   "globalKey": "event:ziyingjianghan",
   "note": "系颈以组，白马素车，降于轵道旁。",
   "crossRefs": [],
   "sameAs": "event:ziyingjianghan"
  },
  {
   "id": "sje050",
   "name": "巨鹿之战",
   "year": "前207",
   "era": "秦末",
   "kind": "war",
   "persons": [
    "sjp152",
    "sjp147",
    "sjp148"
   ],
   "places": [
    "sjg018"
   ],
   "chapters": [
    "sj007",
    "sj006"
   ],
   "globalKey": "event:juluzhizhan",
   "note": "破釜沉舟，楚战士无不以一当十，大破秦军。",
   "crossRefs": [],
   "sameAs": "event:juluzhizhan"
  },
  {
   "id": "sje051",
   "name": "大泽乡起义",
   "year": "前209",
   "era": "秦末",
   "kind": "uprising",
   "persons": [
    "sjp149",
    "sjp150"
   ],
   "places": [
    "sjg029"
   ],
   "chapters": [
    "sj048"
   ],
   "globalKey": "event:dazeqiyi",
   "note": "鱼腹丹书、篝火狐鸣，中国史上首次大规模农民起义。",
   "crossRefs": [],
   "sameAs": "event:dazeqiyi"
  },
  {
   "id": "sje052",
   "name": "项梁起兵会稽",
   "year": "前209",
   "era": "秦末",
   "kind": "uprising",
   "persons": [
    "sjp151",
    "sjp152"
   ],
   "places": [
    "sjg013"
   ],
   "chapters": [
    "sj007"
   ],
   "globalKey": "event:xianglingqibing",
   "note": "项梁杀会稽守，举吴中兵，立楚怀王孙心。",
   "crossRefs": [],
   "sameAs": "event:xianglingqibing"
  },
  {
   "id": "sje053",
   "name": "鸿门宴",
   "year": "前206",
   "era": "秦末",
   "kind": "crux",
   "persons": [
    "sjp152",
    "sjp158",
    "sjp153",
    "sjp154",
    "sjp161",
    "sjp164",
    "sjp162",
    "sjp167"
   ],
   "places": [
    "sjg030"
   ],
   "chapters": [
    "sj007",
    "sj008"
   ],
   "globalKey": "event:hongmenyan",
   "note": "范增举玦、项庄舞剑，樊哙闯帐，刘邦遁去。",
   "crossRefs": [],
   "sameAs": "event:hongmenyan"
  },
  {
   "id": "sje054",
   "name": "潍水之战",
   "year": "前203",
   "era": "秦末",
   "kind": "war",
   "persons": [
    "sjp160",
    "sjp155"
   ],
   "places": [
    "sjg019"
   ],
   "chapters": [
    "sj092",
    "sj007"
   ],
   "globalKey": "event:weishuizhizhan",
   "note": "韩信壅水半渡而击，杀楚名将龙且。",
   "crossRefs": [],
   "sameAs": "event:weishuizhizhan"
  },
  {
   "id": "sje055",
   "name": "垓下之战·汉定天下",
   "year": "前202",
   "era": "秦末",
   "kind": "war",
   "persons": [
    "sjp158",
    "sjp152",
    "sjp160",
    "sjp157",
    "sjp159"
   ],
   "places": [
    "sjg021"
   ],
   "chapters": [
    "sj007",
    "sj008",
    "sj092"
   ],
   "globalKey": "event:gaixia",
   "note": "四面楚歌，霸王别姬，乌江自刎，汉室一统。",
   "crossRefs": [],
   "sameAs": "event:gaixia"
  },
  {
   "id": "sje056",
   "name": "韩信登坛拜将·定三秦",
   "year": "前206",
   "era": "秦末",
   "kind": "crux",
   "persons": [
    "sjp160",
    "sjp159",
    "sjp158"
   ],
   "places": [
    "sjg023"
   ],
   "chapters": [
    "sj092"
   ],
   "globalKey": "event:handengtanbaijiang",
   "note": "萧何月下追贤，汉王设坛具礼，拜韩信为大将。",
   "crossRefs": [],
   "sameAs": "event:handengtanbaijiang"
  },
  {
   "id": "sje057",
   "name": "诛诸吕·周勃安刘",
   "year": "前180",
   "era": "西汉",
   "kind": "succession",
   "persons": [
    "sjp163",
    "sjp191",
    "sjp189"
   ],
   "places": [
    "sjg024"
   ],
   "chapters": [
    "sj009",
    "sj057"
   ],
   "globalKey": "event:zhuzhulv",
   "note": "吕后崩，周勃、陈平诛诸吕，迎立代王恒。",
   "crossRefs": [],
   "sameAs": "event:zhuzhulv"
  },
  {
   "id": "sje058",
   "name": "井陉之战·韩信破赵",
   "year": "前204",
   "era": "西汉",
   "kind": "war",
   "persons": [
    "sjp160",
    "sjp179",
    "sjp178"
   ],
   "places": [
    "sjg020"
   ],
   "chapters": [
    "sj092",
    "sj089"
   ],
   "globalKey": "event:jingxingzhizhan",
   "note": "背水列阵、拔帜易帜，破赵二十万众。",
   "crossRefs": [],
   "sameAs": "event:jingxingzhizhan"
  },
  {
   "id": "sje059",
   "name": "迎立代王·文帝即位",
   "year": "前180",
   "era": "西汉",
   "kind": "succession",
   "persons": [
    "sjp192",
    "sjp163"
   ],
   "places": [
    "sjg024"
   ],
   "chapters": [
    "sj010"
   ],
   "globalKey": "event:wendijijwei",
   "note": "周勃等迎代王入继大统，遂开文景之治。",
   "crossRefs": [],
   "sameAs": "event:wendijijwei"
  },
  {
   "id": "sje060",
   "name": "吴楚七国之乱",
   "year": "前154",
   "era": "西汉",
   "kind": "uprising",
   "persons": [
    "sjp195",
    "sjp196",
    "sjp194",
    "sjp208"
   ],
   "places": [],
   "chapters": [
    "sj106",
    "sj057",
    "sj101"
   ],
   "globalKey": "event:qiguozhiluan",
   "note": "以「请诛晁错、清君侧」为名，三月而平。",
   "crossRefs": [],
   "sameAs": "event:qiguozhiluan"
  },
  {
   "id": "sje061",
   "name": "漠北之战·封狼居胥",
   "year": "前119",
   "era": "西汉",
   "kind": "war",
   "persons": [
    "sjp220",
    "sjp221",
    "sjp240",
    "sjp197"
   ],
   "places": [
    "sjg026"
   ],
   "chapters": [
    "sj111",
    "sj110"
   ],
   "globalKey": "event:mobeizhan",
   "note": "卫青、霍去病各将五万骑，封狼居胥，匈奴远遁。",
   "crossRefs": [],
   "sameAs": "event:mobeizhan"
  },
  {
   "id": "sje062",
   "name": "推恩令·削藩",
   "year": "前127",
   "era": "西汉",
   "kind": "reform",
   "persons": [
    "sjp223",
    "sjp197"
   ],
   "places": [
    "sjg024"
   ],
   "chapters": [
    "sj112"
   ],
   "globalKey": "event:tui'enling",
   "note": "令诸侯分邑封子弟，藩国自析，中央集权以固。",
   "crossRefs": [],
   "sameAs": "event:tui'enling"
  },
  {
   "id": "sje063",
   "name": "白登之围",
   "year": "前200",
   "era": "西汉",
   "kind": "war",
   "persons": [
    "sjp158",
    "sjp240"
   ],
   "places": [
    "sjg027"
   ],
   "chapters": [
    "sj110",
    "sj099"
   ],
   "globalKey": "event:baideng",
   "note": "高祖被围七日，用陈平秘计得出，始有和亲之议。",
   "crossRefs": [],
   "sameAs": "event:baideng"
  }
 ],
 "battles": [
  {
   "id": "sjb001",
   "name": "涿鹿之战",
   "year": "约前2700",
   "place": "sjg001",
   "sides": [
    {
     "side": "黄帝",
     "persons": [
      "sjp001"
     ]
    },
    {
     "side": "九黎",
     "persons": [
      "sjp002"
     ]
    }
   ],
   "result": "黄帝胜，擒杀蚩尤",
   "event": "sje001",
   "chapters": [
    "sj001"
   ],
   "globalKey": "battle:zhuolu",
   "note": "华夏集团与东夷集团之决战。",
   "crossRefs": [],
   "sameAs": "battle:zhuolu"
  },
  {
   "id": "sjb002",
   "name": "阪泉之战",
   "year": "约前2700",
   "place": "sjg002",
   "sides": [
    {
     "side": "黄帝",
     "persons": [
      "sjp001"
     ]
    },
    {
     "side": "炎帝",
     "persons": [
      "sjp003"
     ]
    }
   ],
   "result": "黄帝胜",
   "event": "sje002",
   "chapters": [
    "sj001"
   ],
   "globalKey": "battle:banquan",
   "note": "炎黄合流之关键一战。",
   "crossRefs": [],
   "sameAs": "battle:banquan"
  },
  {
   "id": "sjb003",
   "name": "鸣条之战",
   "year": "约前1600",
   "place": "sjg003",
   "sides": [
    {
     "side": "商",
     "persons": [
      "sjp014",
      "sjp015"
     ]
    },
    {
     "side": "夏",
     "persons": [
      "sjp013"
     ]
    }
   ],
   "result": "商胜，夏亡",
   "event": "sje005",
   "chapters": [
    "sj003"
   ],
   "globalKey": "battle:mingtiao",
   "note": "汤放桀于鸣条。",
   "crossRefs": [],
   "sameAs": "battle:mingtiao"
  },
  {
   "id": "sjb004",
   "name": "牧野之战",
   "year": "前1046",
   "place": "sjg004",
   "sides": [
    {
     "side": "周",
     "persons": [
      "sjp026",
      "sjp037"
     ]
    },
    {
     "side": "商",
     "persons": [
      "sjp020"
     ]
    }
   ],
   "result": "周胜，商亡",
   "event": "sje008",
   "chapters": [
    "sj004"
   ],
   "globalKey": "battle:muye",
   "note": "纣师倒戈，商军崩于牧野。",
   "crossRefs": [],
   "sameAs": "battle:muye"
  },
  {
   "id": "sjb005",
   "name": "城濮之战",
   "year": "前632",
   "place": "sjg008",
   "sides": [
    {
     "side": "晋",
     "persons": [
      "sjp048"
     ]
    },
    {
     "side": "楚",
     "persons": [
      "sjp052"
     ]
    }
   ],
   "result": "晋胜，文公称霸",
   "event": "sje014",
   "chapters": [
    "sj039"
   ],
   "globalKey": "battle:chengpu",
   "note": "退避三舍之典所出。",
   "crossRefs": [],
   "sameAs": "battle:chengpu"
  },
  {
   "id": "sjb006",
   "name": "泓水之战",
   "year": "前638",
   "place": "sjg009",
   "sides": [
    {
     "side": "宋",
     "persons": [
      "sjp050"
     ]
    },
    {
     "side": "楚",
     "persons": [
      "sjp052"
     ]
    }
   ],
   "result": "楚胜，襄公伤股",
   "event": "sje015",
   "chapters": [
    "sj038"
   ],
   "globalKey": "battle:hongshui",
   "note": "「宋襄之仁」之典所出。",
   "crossRefs": [],
   "sameAs": "battle:hongshui"
  },
  {
   "id": "sjb007",
   "name": "邲之战",
   "year": "前597",
   "place": "sjg010",
   "sides": [
    {
     "side": "楚",
     "persons": [
      "sjp051",
      "sjp069"
     ]
    },
    {
     "side": "晋",
     "persons": []
    }
   ],
   "result": "楚胜，庄王霸中原",
   "event": "sje016",
   "chapters": [
    "sj040"
   ],
   "globalKey": "battle:bi",
   "note": "饮马黄河，问鼎轻重。",
   "crossRefs": [],
   "sameAs": "battle:bi"
  },
  {
   "id": "sjb008",
   "name": "柏举之战",
   "year": "前506",
   "place": "sjg011",
   "sides": [
    {
     "side": "吴",
     "persons": [
      "sjp058",
      "sjp061",
      "sjp063"
     ]
    },
    {
     "side": "楚",
     "persons": [
      "sjp062"
     ]
    }
   ],
   "result": "吴胜，入郢",
   "event": "sje020",
   "chapters": [
    "sj031",
    "sj066"
   ],
   "globalKey": "battle:bowuju",
   "note": "五战及郢，楚昭王出奔。",
   "crossRefs": [],
   "sameAs": "battle:bowuju"
  },
  {
   "id": "sjb009",
   "name": "桂陵之战",
   "year": "前353",
   "place": "sjg014",
   "sides": [
    {
     "side": "齐",
     "persons": [
      "sjp087"
     ]
    },
    {
     "side": "魏",
     "persons": [
      "sjp089"
     ]
    }
   ],
   "result": "齐胜",
   "event": "sje026",
   "chapters": [
    "sj065"
   ],
   "globalKey": "battle:guiling",
   "note": "围魏救赵之典所出。",
   "crossRefs": [],
   "sameAs": "battle:guiling"
  },
  {
   "id": "sjb010",
   "name": "马陵之战",
   "year": "前341",
   "place": "sjg015",
   "sides": [
    {
     "side": "齐",
     "persons": [
      "sjp087"
     ]
    },
    {
     "side": "魏",
     "persons": [
      "sjp089"
     ]
    }
   ],
   "result": "齐胜，庞涓自刎",
   "event": "sje027",
   "chapters": [
    "sj065"
   ],
   "globalKey": "battle:maling",
   "note": "减灶诱敌，万弩齐发。",
   "crossRefs": [],
   "sameAs": "battle:maling"
  },
  {
   "id": "sjb011",
   "name": "长平之战",
   "year": "前260",
   "place": "sjg016",
   "sides": [
    {
     "side": "秦",
     "persons": [
      "sjp097"
     ]
    },
    {
     "side": "赵",
     "persons": [
      "sjp129",
      "sjp114"
     ]
    }
   ],
   "result": "秦胜，赵卒四十万被坑",
   "event": "sje032",
   "chapters": [
    "sj073",
    "sj081"
   ],
   "globalKey": "battle:changping",
   "note": "战国规模最大、最惨烈之决战。",
   "crossRefs": [],
   "sameAs": "battle:changping"
  },
  {
   "id": "sjb012",
   "name": "巨鹿之战",
   "year": "前207",
   "place": "sjg018",
   "sides": [
    {
     "side": "楚",
     "persons": [
      "sjp152"
     ]
    },
    {
     "side": "秦",
     "persons": [
      "sjp147",
      "sjp148"
     ]
    }
   ],
   "result": "楚胜，秦军主力尽覆",
   "event": "sje050",
   "chapters": [
    "sj007"
   ],
   "globalKey": "battle:julu",
   "note": "破釜沉舟之典所出。",
   "crossRefs": [],
   "sameAs": "battle:julu"
  },
  {
   "id": "sjb013",
   "name": "潍水之战",
   "year": "前203",
   "place": "sjg019",
   "sides": [
    {
     "side": "汉",
     "persons": [
      "sjp160"
     ]
    },
    {
     "side": "楚",
     "persons": [
      "sjp155"
     ]
    }
   ],
   "result": "汉胜，龙且战死",
   "event": "sje054",
   "chapters": [
    "sj092",
    "sj007"
   ],
   "globalKey": "battle:weishui",
   "note": "壅水半渡，楚军大溃。",
   "crossRefs": [],
   "sameAs": "battle:weishui"
  },
  {
   "id": "sjb014",
   "name": "井陉之战",
   "year": "前204",
   "place": "sjg020",
   "sides": [
    {
     "side": "汉",
     "persons": [
      "sjp160"
     ]
    },
    {
     "side": "赵",
     "persons": [
      "sjp179",
      "sjp178"
     ]
    }
   ],
   "result": "汉胜，陈馀被杀",
   "event": "sje058",
   "chapters": [
    "sj092",
    "sj089"
   ],
   "globalKey": "battle:jingxing",
   "note": "背水一战之典所出。",
   "crossRefs": [],
   "sameAs": "battle:jingxing"
  },
  {
   "id": "sjb015",
   "name": "垓下之战",
   "year": "前202",
   "place": "sjg021",
   "sides": [
    {
     "side": "汉",
     "persons": [
      "sjp158",
      "sjp160"
     ]
    },
    {
     "side": "楚",
     "persons": [
      "sjp152",
      "sjp157"
     ]
    }
   ],
   "result": "汉胜，项羽自刎",
   "event": "sje055",
   "chapters": [
    "sj007",
    "sj008"
   ],
   "globalKey": "battle:gaixia",
   "note": "四面楚歌之典所出，楚汉之争终局。",
   "crossRefs": [],
   "sameAs": "battle:gaixia"
  },
  {
   "id": "sjb016",
   "name": "漠北之战",
   "year": "前119",
   "place": "sjg026",
   "sides": [
    {
     "side": "汉",
     "persons": [
      "sjp220",
      "sjp221"
     ]
    },
    {
     "side": "匈奴",
     "persons": [
      "sjp240"
     ]
    }
   ],
   "result": "汉胜，封狼居胥",
   "event": "sje061",
   "chapters": [
    "sj111",
    "sj110"
   ],
   "globalKey": "battle:mobei",
   "note": "汉匈决战，匈奴远遁漠北。",
   "crossRefs": [],
   "sameAs": "battle:mobei"
  },
  {
   "id": "sjb017",
   "name": "白登之围",
   "year": "前200",
   "place": "sjg027",
   "sides": [
    {
     "side": "汉",
     "persons": [
      "sjp158"
     ]
    },
    {
     "side": "匈奴",
     "persons": [
      "sjp240"
     ]
    }
   ],
   "result": "汉脱围，始定和亲",
   "event": "sje063",
   "chapters": [
    "sj110",
    "sj099"
   ],
   "globalKey": "battle:baideng",
   "note": "陈平秘计，汉匈和亲之端。",
   "crossRefs": [],
   "sameAs": "battle:baideng"
  }
 ],
 "places": [
  {
   "id": "sjg001",
   "name": "涿鹿",
   "level": "地",
   "modernName": "河北省张家口市涿鹿县",
   "note": "黄帝擒蚩尤处。",
   "globalKey": "place:sjg001",
   "sameAs": "place:sjg001",
   "battles": [
    "sjb001"
   ],
   "coord": [
    115.21,
    40.38
   ],
   "names": [
    {
     "value": "涿鹿之野",
     "type": "古战场名"
    },
    {
     "value": "独鹿",
     "type": "异写"
    }
   ],
   "lineageChain": "黄帝战蚩尤处，汉置涿鹿县，历代因之",
   "searchKeys": [
    "河北省张家口市涿鹿县",
    "涿鹿",
    "涿鹿之野",
    "独鹿"
   ]
  },
  {
   "id": "sjg002",
   "name": "阪泉",
   "level": "地",
   "modernName": "河北省张家口市涿鹿县东南",
   "note": "黄帝败炎帝处。",
   "globalKey": "place:sjg002",
   "sameAs": "place:sjg002",
   "battles": [
    "sjb002"
   ],
   "coord": [
    115.35,
    40.25
   ],
   "names": [
    {
     "value": "阪泉之野",
     "type": "古战场名"
    }
   ],
   "lineageChain": "黄帝战炎帝处，与涿鹿邻近",
   "searchKeys": [
    "河北省张家口市涿鹿县东南",
    "阪泉",
    "阪泉之野"
   ]
  },
  {
   "id": "sjg003",
   "name": "鸣条",
   "level": "地",
   "modernName": "山西省运城市夏县",
   "note": "汤败桀处。",
   "globalKey": "place:sjg003",
   "sameAs": "place:sjg003",
   "battles": [
    "sjb003"
   ],
   "coord": [
    111.22,
    35.14
   ],
   "names": [
    {
     "value": "鸣条之野",
     "type": "古战场名"
    },
    {
     "value": "安邑",
     "type": "附近古邑"
    }
   ],
   "lineageChain": "汤伐桀战处，汉为安邑县地",
   "searchKeys": [
    "安邑",
    "山西省运城市夏县",
    "鸣条",
    "鸣条之野"
   ]
  },
  {
   "id": "sjg004",
   "name": "牧野",
   "level": "地",
   "modernName": "河南省鹤壁市淇县南",
   "note": "武王克商之战场。",
   "globalKey": "place:sjg004",
   "sameAs": "place:sjg004",
   "battles": [
    "sjb004"
   ],
   "coord": [
    114.2,
    35.55
   ],
   "names": [
    {
     "value": "牧野之野",
     "type": "古战场名"
    }
   ],
   "lineageChain": "武王伐纣战处，属殷畿内地",
   "searchKeys": [
    "河南省鹤壁市淇县南",
    "牧野",
    "牧野之野"
   ]
  },
  {
   "id": "sjg005",
   "name": "镐京",
   "level": "都",
   "modernName": "陕西省西安市沣河以东",
   "capitalOf": "西周",
   "note": "西周都城，犬戎所破。",
   "globalKey": "place:sjg005",
   "sameAs": "place:sjg005",
   "battles": [],
   "coord": [
    108.75,
    34.22
   ],
   "names": [
    {
     "value": "宗周",
     "type": "都邑名"
    },
    {
     "value": "镐",
     "type": "简称"
    },
    {
     "value": "西都",
     "type": "与洛邑对举"
    }
   ],
   "lineageChain": "西周都城，平王东迁后废；与汉长安同处关中",
   "coLocated": [
    {
     "id": "sjg024",
     "note": "同处关中，西周镐京与汉长安同在今西安"
    }
   ],
   "searchKeys": [
    "宗周",
    "西都",
    "镐",
    "镐京",
    "陕西省西安市沣河以东"
   ]
  },
  {
   "id": "sjg006",
   "name": "洛邑",
   "level": "都",
   "modernName": "河南省洛阳市",
   "capitalOf": "东周",
   "note": "平王东迁之都。",
   "globalKey": "place:sjg006",
   "sameAs": "place:sjg006",
   "battles": [],
   "coord": [
    112.45,
    34.62
   ],
   "names": [
    {
     "value": "成周",
     "type": "都邑名"
    },
    {
     "value": "洛",
     "type": "简称"
    },
    {
     "value": "东都",
     "type": "与镐京对举"
    }
   ],
   "lineageChain": "周成王营洛邑，平王东迁居此；汉魏洛阳在其东",
   "coLocated": [
    {
     "id": "sjg025",
     "note": "同在今洛阳，西周洛邑与东汉洛阳为先后都城"
    }
   ],
   "searchKeys": [
    "东都",
    "成周",
    "河南省洛阳市",
    "洛",
    "洛邑"
   ]
  },
  {
   "id": "sjg007",
   "name": "临淄",
   "level": "都",
   "modernName": "山东省淄博市临淄区",
   "capitalOf": "齐",
   "note": "齐之国都。",
   "globalKey": "place:sjg007",
   "sameAs": "place:sjg007",
   "battles": [],
   "coord": [
    118.31,
    36.83
   ],
   "names": [
    {
     "value": "营丘",
     "type": "齐初都"
    },
    {
     "value": "临菑",
     "type": "异写"
    }
   ],
   "lineageChain": "齐献公自薄姑徙临淄，历为齐都",
   "searchKeys": [
    "临淄",
    "临菑",
    "山东省淄博市临淄区",
    "营丘"
   ]
  },
  {
   "id": "sjg008",
   "name": "城濮",
   "level": "地",
   "modernName": "山东省菏泽市鄄城县",
   "note": "晋楚决战地。",
   "globalKey": "place:sjg008",
   "sameAs": "place:sjg008",
   "battles": [
    "sjb005"
   ],
   "coord": [
    115.51,
    35.57
   ],
   "names": [
    {
     "value": "城濮之野",
     "type": "古战场名"
    }
   ],
   "lineageChain": "晋楚城濮之战战处",
   "searchKeys": [
    "城濮",
    "城濮之野",
    "山东省菏泽市鄄城县"
   ]
  },
  {
   "id": "sjg009",
   "name": "泓水",
   "level": "川",
   "modernName": "河南省商丘市柘城县",
   "note": "宋楚决战地。",
   "globalKey": "place:sjg009",
   "sameAs": "place:sjg009",
   "battles": [
    "sjb006"
   ],
   "coord": [
    115.31,
    34.09
   ],
   "names": [
    {
     "value": "泓",
     "type": "简称"
    }
   ],
   "lineageChain": "宋楚泓之战战处",
   "searchKeys": [
    "河南省商丘市柘城县",
    "泓",
    "泓水"
   ]
  },
  {
   "id": "sjg010",
   "name": "邲",
   "level": "地",
   "modernName": "河南省郑州市荥阳市",
   "note": "晋楚决战地。",
   "globalKey": "place:sjg010",
   "sameAs": "place:sjg010",
   "battles": [
    "sjb007"
   ],
   "coord": [
    113.38,
    34.79
   ],
   "names": [
    {
     "value": "邲之野",
     "type": "古战场名"
    }
   ],
   "lineageChain": "晋楚邲之战战处",
   "searchKeys": [
    "河南省郑州市荥阳市",
    "邲",
    "邲之野"
   ]
  },
  {
   "id": "sjg011",
   "name": "郢",
   "level": "都",
   "modernName": "湖北省荆州市荆州区",
   "capitalOf": "楚",
   "note": "楚之国都。",
   "globalKey": "place:sjg011",
   "sameAs": "place:sjg011",
   "battles": [
    "sjb008"
   ],
   "coord": [
    112.19,
    30.35
   ],
   "names": [
    {
     "value": "纪南城",
     "type": "遗址名"
    },
    {
     "value": "江陵",
     "type": "秦汉县名"
    }
   ],
   "lineageChain": "楚文王都郢，即纪南城；秦置江陵县",
   "coLocated": [
    {
     "id": "sjg031",
     "note": "皆南方都邑，楚郢与南越番禺并称"
    }
   ],
   "disambiguator": "楚都纪南城（湖北荆州）",
   "searchKeys": [
    "江陵",
    "湖北省荆州市荆州区",
    "纪南城",
    "郢"
   ]
  },
  {
   "id": "sjg012",
   "name": "姑苏",
   "level": "都",
   "modernName": "江苏省苏州市",
   "capitalOf": "吴",
   "note": "吴之国都。",
   "globalKey": "place:sjg012",
   "sameAs": "place:sjg012",
   "battles": [],
   "coord": [
    120.62,
    31.3
   ],
   "names": [
    {
     "value": "吴",
     "type": "国都通称"
    },
    {
     "value": "阖闾城",
     "type": "都邑名"
    },
    {
     "value": "姑胥",
     "type": "异写"
    }
   ],
   "lineageChain": "吴王阖闾徙都于此；秦置吴县",
   "searchKeys": [
    "吴",
    "姑胥",
    "姑苏",
    "江苏省苏州市",
    "阖闾城"
   ]
  },
  {
   "id": "sjg013",
   "name": "会稽",
   "level": "山",
   "modernName": "浙江省绍兴市",
   "note": "越之都会，项梁起兵处。",
   "globalKey": "place:sjg013",
   "sameAs": "place:sjg013",
   "battles": [],
   "coord": [
    120.58,
    30.0
   ],
   "names": [
    {
     "value": "茅山",
     "type": "别名"
    },
    {
     "value": "苗山",
     "type": "异写"
    }
   ],
   "lineageChain": "禹会诸侯处，秦始皇曾上会稽刻石",
   "searchKeys": [
    "会稽",
    "浙江省绍兴市",
    "苗山",
    "茅山"
   ]
  },
  {
   "id": "sjg014",
   "name": "桂陵",
   "level": "地",
   "modernName": "河南省新乡市长垣市",
   "note": "围魏救赵战场。",
   "globalKey": "place:sjg014",
   "sameAs": "place:sjg014",
   "battles": [
    "sjb009"
   ],
   "coord": [
    114.68,
    35.2
   ],
   "names": [
    {
     "value": "桂陵之野",
     "type": "古战场名"
    }
   ],
   "lineageChain": "齐魏桂陵之战战处",
   "searchKeys": [
    "桂陵",
    "桂陵之野",
    "河南省新乡市长垣市"
   ]
  },
  {
   "id": "sjg015",
   "name": "马陵",
   "level": "地",
   "modernName": "山东省聊城市莘县",
   "note": "孙膑破庞涓处。",
   "globalKey": "place:sjg015",
   "sameAs": "place:sjg015",
   "battles": [
    "sjb010"
   ],
   "coord": [
    115.67,
    36.07
   ],
   "names": [
    {
     "value": "马陵道",
     "type": "古战场名"
    }
   ],
   "lineageChain": "齐魏马陵之战战处",
   "searchKeys": [
    "山东省聊城市莘县",
    "马陵",
    "马陵道"
   ]
  },
  {
   "id": "sjg016",
   "name": "长平",
   "level": "地",
   "modernName": "山西省晋城市高平市",
   "note": "白起坑赵卒处。",
   "globalKey": "place:sjg016",
   "sameAs": "place:sjg016",
   "battles": [
    "sjb011"
   ],
   "coord": [
    112.92,
    35.8
   ],
   "names": [
    {
     "value": "长平之野",
     "type": "古战场名"
    }
   ],
   "lineageChain": "秦赵长平之战战处",
   "searchKeys": [
    "山西省晋城市高平市",
    "长平",
    "长平之野"
   ]
  },
  {
   "id": "sjg017",
   "name": "邯郸",
   "level": "都",
   "modernName": "河北省邯郸市",
   "capitalOf": "赵",
   "note": "赵之国都。",
   "globalKey": "place:sjg017",
   "sameAs": "place:sjg017",
   "battles": [],
   "coord": [
    114.49,
    36.61
   ],
   "names": [
    {
     "value": "甘丹",
     "type": "战国金文写法"
    }
   ],
   "lineageChain": "赵敬侯自晋阳徙都邯郸，汉为赵国治",
   "searchKeys": [
    "河北省邯郸市",
    "甘丹",
    "邯郸"
   ]
  },
  {
   "id": "sjg018",
   "name": "巨鹿",
   "level": "地",
   "modernName": "河北省邢台市平乡县",
   "note": "项羽破秦处。",
   "globalKey": "place:sjg018",
   "sameAs": "place:sjg018",
   "battles": [
    "sjb012"
   ],
   "coord": [
    115.03,
    37.06
   ],
   "names": [
    {
     "value": "巨鹿之野",
     "type": "古战场名"
    }
   ],
   "lineageChain": "项羽破秦主力处；秦置巨鹿郡",
   "searchKeys": [
    "巨鹿",
    "巨鹿之野",
    "河北省邢台市平乡县"
   ]
  },
  {
   "id": "sjg019",
   "name": "潍水",
   "level": "川",
   "modernName": "山东省潍河",
   "note": "韩信破龙且处。",
   "globalKey": "place:sjg019",
   "sameAs": "place:sjg019",
   "battles": [
    "sjb013"
   ],
   "coord": [
    119.4,
    36.7
   ],
   "names": [
    {
     "value": "潍",
     "type": "简称"
    }
   ],
   "lineageChain": "韩信破齐楚联军处",
   "searchKeys": [
    "山东省潍河",
    "潍",
    "潍水"
   ]
  },
  {
   "id": "sjg020",
   "name": "井陉",
   "level": "关",
   "modernName": "河北省石家庄市井陉县",
   "note": "韩信背水破赵处。",
   "globalKey": "place:sjg020",
   "sameAs": "place:sjg020",
   "battles": [
    "sjb014"
   ],
   "coord": [
    114.14,
    38.03
   ],
   "names": [
    {
     "value": "井陉口",
     "type": "关隘名"
    },
    {
     "value": "土门关",
     "type": "别称"
    }
   ],
   "lineageChain": "太行八陉之一，韩信破赵处",
   "searchKeys": [
    "井陉",
    "井陉口",
    "土门关",
    "河北省石家庄市井陉县"
   ]
  },
  {
   "id": "sjg021",
   "name": "垓下",
   "level": "地",
   "modernName": "安徽省宿州市灵璧县",
   "note": "项羽败亡处。",
   "globalKey": "place:sjg021",
   "sameAs": "place:sjg021",
   "battles": [
    "sjb015"
   ],
   "coord": [
    117.56,
    33.55
   ],
   "names": [
    {
     "value": "垓下之野",
     "type": "古战场名"
    }
   ],
   "lineageChain": "项羽败亡处，汉定天下",
   "searchKeys": [
    "垓下",
    "垓下之野",
    "安徽省宿州市灵璧县"
   ]
  },
  {
   "id": "sjg022",
   "name": "咸阳",
   "level": "都",
   "modernName": "陕西省咸阳市",
   "capitalOf": "秦",
   "note": "秦之国都。",
   "globalKey": "place:sjg022",
   "sameAs": "place:sjg022",
   "battles": [],
   "coord": [
    108.71,
    34.33
   ],
   "names": [
    {
     "value": "渭城",
     "type": "汉县名"
    },
    {
     "value": "咸阳宫",
     "type": "宫城"
    }
   ],
   "lineageChain": "秦孝公徙都咸阳，秦并天下仍都之；汉改为渭城县",
   "searchKeys": [
    "咸阳",
    "咸阳宫",
    "渭城",
    "陕西省咸阳市"
   ]
  },
  {
   "id": "sjg023",
   "name": "沛",
   "level": "县",
   "modernName": "江苏省徐州市沛县",
   "note": "汉高祖与汉初功臣之故乡。",
   "globalKey": "place:sjg023",
   "sameAs": "place:sjg023",
   "battles": [],
   "coord": [
    116.94,
    34.73
   ],
   "names": [
    {
     "value": "沛邑",
     "type": "邑名"
    },
    {
     "value": "小沛",
     "type": "别称"
    }
   ],
   "lineageChain": "秦置沛县，刘邦起兵于此",
   "searchKeys": [
    "小沛",
    "江苏省徐州市沛县",
    "沛",
    "沛邑"
   ]
  },
  {
   "id": "sjg024",
   "name": "长安",
   "level": "都",
   "modernName": "陕西省西安市",
   "capitalOf": "西汉",
   "note": "西汉都城，刘敬所谏定。",
   "globalKey": "place:sjg024",
   "sameAs": "place:sjg024",
   "battles": [],
   "coord": [
    108.9,
    34.27
   ],
   "names": [
    {
     "value": "京兆",
     "type": "政区名"
    },
    {
     "value": "常安",
     "type": "新莽改名"
    }
   ],
   "lineageChain": "汉高祖定都长安，与西周镐京同在关中",
   "coLocated": [
    {
     "id": "sjg005",
     "note": "同处关中，西周镐京与汉长安同在今西安"
    }
   ],
   "searchKeys": [
    "京兆",
    "常安",
    "长安",
    "陕西省西安市"
   ]
  },
  {
   "id": "sjg025",
   "name": "洛阳",
   "level": "都",
   "modernName": "河南省洛阳市",
   "note": "东周故都，秦拔宜阳通三川。",
   "globalKey": "place:sjg025",
   "sameAs": "place:sjg025",
   "battles": [],
   "coord": [
    112.45,
    34.62
   ],
   "names": [
    {
     "value": "雒阳",
     "type": "汉魏写法"
    },
    {
     "value": "成周",
     "type": "周时名"
    }
   ],
   "lineageChain": "东汉都洛阳；与西周洛邑同地",
   "coLocated": [
    {
     "id": "sjg006",
     "note": "同在今洛阳，西周洛邑与东汉洛阳为先后都城"
    }
   ],
   "searchKeys": [
    "成周",
    "河南省洛阳市",
    "洛阳",
    "雒阳"
   ]
  },
  {
   "id": "sjg026",
   "name": "漠北",
   "level": "地",
   "modernName": "蒙古高原",
   "note": "卫青、霍去病决战之地。",
   "globalKey": "place:sjg026",
   "sameAs": "place:sjg026",
   "battles": [
    "sjb016"
   ],
   "coord": [
    106.0,
    47.0
   ],
   "names": [
    {
     "value": "瀚海",
     "type": "别称"
    },
    {
     "value": "大漠",
     "type": "泛称"
    }
   ],
   "lineageChain": "匈奴腹地，卫青霍去病北伐至此",
   "disambiguator": "匈奴漠北（蒙古高原）",
   "searchKeys": [
    "大漠",
    "漠北",
    "瀚海",
    "蒙古高原"
   ]
  },
  {
   "id": "sjg027",
   "name": "白登",
   "level": "山",
   "modernName": "山西省大同市",
   "note": "汉高祖被围处。",
   "globalKey": "place:sjg027",
   "sameAs": "place:sjg027",
   "battles": [
    "sjb017"
   ],
   "coord": [
    113.3,
    40.09
   ],
   "names": [
    {
     "value": "白登山",
     "type": "全称"
    },
    {
     "value": "白山",
     "type": "简称"
    }
   ],
   "lineageChain": "汉高祖被匈奴围困处",
   "searchKeys": [
    "山西省大同市",
    "白山",
    "白登",
    "白登山"
   ]
  },
  {
   "id": "sjg028",
   "name": "平阳",
   "level": "县",
   "modernName": "山西省临汾市",
   "note": "卫青、霍去病故里。",
   "globalKey": "place:sjg028",
   "sameAs": "place:sjg028",
   "battles": [],
   "coord": [
    111.52,
    36.09
   ],
   "names": [
    {
     "value": "平阳邑",
     "type": "邑名"
    }
   ],
   "lineageChain": "相传尧都平阳；汉置平阳县",
   "disambiguator": "山西临汾之平阳（非山东平阳）",
   "searchKeys": [
    "山西省临汾市",
    "平阳",
    "平阳邑"
   ]
  },
  {
   "id": "sjg029",
   "name": "大泽乡",
   "level": "乡",
   "modernName": "安徽省宿州市埇桥区",
   "note": "陈胜吴广起义处。",
   "globalKey": "place:sjg029",
   "sameAs": "place:sjg029",
   "battles": [],
   "coord": [
    117.0,
    33.63
   ],
   "names": [
    {
     "value": "大泽乡",
     "type": "乡名"
    }
   ],
   "lineageChain": "陈胜吴广起义处",
   "searchKeys": [
    "大泽乡",
    "安徽省宿州市埇桥区"
   ]
  },
  {
   "id": "sjg030",
   "name": "鸿门",
   "level": "地",
   "modernName": "陕西省西安市临潼区",
   "note": "项羽宴刘邦处。",
   "globalKey": "place:sjg030",
   "sameAs": "place:sjg030",
   "battles": [],
   "coord": [
    109.22,
    34.38
   ],
   "names": [
    {
     "value": "鸿门坂",
     "type": "全称"
    },
    {
     "value": "项王营",
     "type": "别称"
    }
   ],
   "lineageChain": "项羽宴刘邦处",
   "searchKeys": [
    "陕西省西安市临潼区",
    "项王营",
    "鸿门",
    "鸿门坂"
   ]
  },
  {
   "id": "sjg031",
   "name": "番禺",
   "level": "都",
   "modernName": "广东省广州市",
   "capitalOf": "南越",
   "note": "南越国都。",
   "globalKey": "place:sjg031",
   "sameAs": "place:sjg031",
   "battles": [],
   "coord": [
    113.26,
    23.13
   ],
   "names": [
    {
     "value": "番禺城",
     "type": "城名"
    }
   ],
   "lineageChain": "南越国都；秦置番禺县",
   "coLocated": [
    {
     "id": "sjg011",
     "note": "皆南方都邑，楚郢与南越番禺并称"
    }
   ],
   "searchKeys": [
    "广东省广州市",
    "番禺",
    "番禺城"
   ]
  },
  {
   "id": "sjg032",
   "name": "敦煌",
   "level": "郡",
   "modernName": "甘肃省酒泉市敦煌市",
   "note": "通往西域之要冲。",
   "globalKey": "place:sjg032",
   "sameAs": "place:sjg032",
   "battles": [],
   "coord": [
    94.66,
    40.14
   ],
   "names": [
    {
     "value": "燉煌",
     "type": "汉简写法"
    },
    {
     "value": "瓜州",
     "type": "别称"
    }
   ],
   "lineageChain": "汉武帝置敦煌郡，河西四郡之一",
   "searchKeys": [
    "敦煌",
    "燉煌",
    "瓜州",
    "甘肃省酒泉市敦煌市"
   ]
  },
  {
   "id": "sjg033",
   "name": "沙丘",
   "level": "地",
   "modernName": "河北省邢台市广宗县",
   "note": "始皇崩、赵高矫诏处。",
   "globalKey": "place:sjg033",
   "sameAs": "place:sjg033",
   "battles": [],
   "coord": [
    115.14,
    37.07
   ],
   "names": [
    {
     "value": "沙丘宫",
     "type": "宫台名"
    }
   ],
   "lineageChain": "赵武灵王、秦始皇崩处",
   "searchKeys": [
    "沙丘",
    "沙丘宫",
    "河北省邢台市广宗县"
   ]
  },
  {
   "id": "sjg034",
   "name": "曲阜",
   "level": "都",
   "modernName": "山东省济宁市曲阜市",
   "capitalOf": "鲁",
   "note": "鲁之国都，孔子故里。",
   "globalKey": "place:sjg034",
   "sameAs": "place:sjg034",
   "battles": [],
   "coord": [
    116.99,
    35.59
   ],
   "names": [
    {
     "value": "鲁城",
     "type": "城名"
    },
    {
     "value": "奄",
     "type": "商奄故地"
    }
   ],
   "lineageChain": "鲁国都，周公封地；汉置鲁县",
   "searchKeys": [
    "奄",
    "山东省济宁市曲阜市",
    "曲阜",
    "鲁城"
   ]
  },
  {
   "id": "sjg035",
   "name": "雍城",
   "level": "都",
   "modernName": "陕西省宝鸡市凤翔区",
   "capitalOf": "秦",
   "note": "秦之旧都，商鞅变法之推行地。",
   "globalKey": "place:sjg035",
   "sameAs": "place:sjg035",
   "battles": [],
   "coord": [
    107.4,
    34.52
   ],
   "names": [
    {
     "value": "雍",
     "type": "简称"
    },
    {
     "value": "岐雍",
     "type": "别称"
    }
   ],
   "lineageChain": "秦德公徙都雍，历十九公；汉置雍县",
   "searchKeys": [
    "岐雍",
    "陕西省宝鸡市凤翔区",
    "雍",
    "雍城"
   ]
  }
 ],
 "lineages": [
  {
   "id": "sjl001",
   "name": "五帝世系",
   "ancestor": "sjp001",
   "members": [
    "sjp001",
    "sjp004",
    "sjp005",
    "sjp006",
    "sjp007"
   ],
   "polity": "华夏",
   "note": "黄帝以下五帝相承之统绪。",
   "globalKey": "lineage:sjl001",
   "sameAs": "lineage:sjl001"
  },
  {
   "id": "sjl002",
   "name": "夏后氏",
   "ancestor": "sjp008",
   "members": [
    "sjp008",
    "sjp009",
    "sjp010",
    "sjp011",
    "sjp012",
    "sjp013"
   ],
   "polity": "夏",
   "note": "自禹迄桀，凡十四世。",
   "globalKey": "lineage:sjl002",
   "sameAs": "lineage:sjl002"
  },
  {
   "id": "sjl003",
   "name": "商王室",
   "ancestor": "sjp014",
   "members": [
    "sjp014",
    "sjp016",
    "sjp017",
    "sjp018",
    "sjp020"
   ],
   "polity": "商",
   "note": "子姓，自汤至纣。",
   "globalKey": "lineage:sjl003",
   "sameAs": "lineage:sjl003"
  },
  {
   "id": "sjl004",
   "name": "周王室",
   "ancestor": "sjp024",
   "members": [
    "sjp024",
    "sjp025",
    "sjp026",
    "sjp027",
    "sjp029",
    "sjp030",
    "sjp031",
    "sjp032",
    "sjp033",
    "sjp034",
    "sjp035",
    "sjp036"
   ],
   "polity": "周",
   "note": "姬姓，自后稷至赧王。",
   "globalKey": "lineage:sjl004",
   "sameAs": "lineage:sjl004"
  },
  {
   "id": "sjl005",
   "name": "姜齐",
   "ancestor": "sjp037",
   "members": [
    "sjp037",
    "sjp044",
    "sjp054",
    "sjp085",
    "sjp132",
    "sjp118"
   ],
   "polity": "齐",
   "note": "姜姓之齐，自太公至康公为田氏所代。",
   "globalKey": "lineage:sjl005",
   "sameAs": "lineage:sjl005"
  },
  {
   "id": "sjl006",
   "name": "田齐",
   "ancestor": "sjp067",
   "members": [
    "sjp067",
    "sjp068",
    "sjp102"
   ],
   "polity": "齐（田氏）",
   "note": "陈完奔齐，田氏代齐。",
   "globalKey": "lineage:sjl006",
   "sameAs": "lineage:sjl006"
  },
  {
   "id": "sjl007",
   "name": "晋室",
   "ancestor": "sjp048",
   "members": [
    "sjp048",
    "sjp049",
    "sjp055"
   ],
   "polity": "晋",
   "note": "姬姓之晋，后为三家所分。",
   "globalKey": "lineage:sjl007",
   "sameAs": "lineage:sjl007"
  },
  {
   "id": "sjl008",
   "name": "楚室",
   "ancestor": "sjp051",
   "members": [
    "sjp051",
    "sjp052",
    "sjp062",
    "sjp133",
    "sjp123",
    "sjp110"
   ],
   "polity": "楚",
   "note": "芈姓熊氏之楚。",
   "globalKey": "lineage:sjl008",
   "sameAs": "lineage:sjl008"
  },
  {
   "id": "sjl009",
   "name": "秦室",
   "ancestor": "sjp053",
   "members": [
    "sjp053",
    "sjp090",
    "sjp096",
    "sjp097",
    "sjp124",
    "sjp125",
    "sjp126",
    "sjp134",
    "sjp135",
    "sjp127",
    "sjp128",
    "sjp142",
    "sjp143",
    "sjp144",
    "sjp145",
    "sjp146",
    "sjp147",
    "sjp148",
    "sjp140",
    "sjp141"
   ],
   "polity": "秦",
   "note": "嬴姓之秦，自穆公至子婴。",
   "globalKey": "lineage:sjl009",
   "sameAs": "lineage:sjl009"
  },
  {
   "id": "sjl010",
   "name": "赵室",
   "ancestor": "sjp081",
   "members": [
    "sjp081",
    "sjp104",
    "sjp106",
    "sjp114",
    "sjp115",
    "sjp116",
    "sjp117",
    "sjp129",
    "sjp130"
   ],
   "polity": "赵",
   "note": "嬴姓之赵，战国强国。",
   "globalKey": "lineage:sjl010",
   "sameAs": "lineage:sjl010"
  },
  {
   "id": "sjl011",
   "name": "魏室",
   "ancestor": "sjp080",
   "members": [
    "sjp080",
    "sjp107",
    "sjp108",
    "sjp109",
    "sjp180"
   ],
   "polity": "魏",
   "note": "姬姓之魏，战国首强。",
   "globalKey": "lineage:sjl011",
   "sameAs": "lineage:sjl011"
  },
  {
   "id": "sjl012",
   "name": "韩室",
   "ancestor": "sjp084",
   "members": [
    "sjp084"
   ],
   "polity": "韩",
   "note": "姬姓之韩，为秦所灭。",
   "globalKey": "lineage:sjl012",
   "sameAs": "lineage:sjl012"
  },
  {
   "id": "sjl013",
   "name": "宋室",
   "ancestor": "sjp023",
   "members": [
    "sjp023",
    "sjp050"
   ],
   "polity": "宋",
   "note": "子姓之宋，微子之后。",
   "globalKey": "lineage:sjl013",
   "sameAs": "lineage:sjl013"
  },
  {
   "id": "sjl014",
   "name": "吴室",
   "ancestor": "sjp056",
   "members": [
    "sjp056",
    "sjp057",
    "sjp058",
    "sjp059",
    "sjp060",
    "sjp061",
    "sjp137"
   ],
   "polity": "吴",
   "note": "姬姓之吴，太伯之后。",
   "globalKey": "lineage:sjl014",
   "sameAs": "lineage:sjl014"
  },
  {
   "id": "sjl015",
   "name": "越室",
   "ancestor": "sjp064",
   "members": [
    "sjp064",
    "sjp065",
    "sjp066"
   ],
   "polity": "越",
   "note": "姒姓之越，勾践之后。",
   "globalKey": "lineage:sjl015",
   "sameAs": "lineage:sjl015"
  },
  {
   "id": "sjl016",
   "name": "鲁室",
   "ancestor": "sjp027",
   "members": [
    "sjp027",
    "sjp041",
    "sjp072",
    "sjp073",
    "sjp074",
    "sjp075",
    "sjp226"
   ],
   "polity": "鲁",
   "note": "姬姓之鲁，周公之后，儒学所自出。",
   "globalKey": "lineage:sjl016",
   "sameAs": "lineage:sjl016"
  },
  {
   "id": "sjl017",
   "name": "汉室",
   "ancestor": "sjp158",
   "members": [
    "sjp158",
    "sjp189",
    "sjp190",
    "sjp191",
    "sjp192",
    "sjp193",
    "sjp194",
    "sjp195",
    "sjp197",
    "sjp198",
    "sjp199",
    "sjp200",
    "sjp201",
    "sjp202",
    "sjp203",
    "sjp204",
    "sjp205",
    "sjp206",
    "sjp222",
    "sjp223",
    "sjp243",
    "sjp244",
    "sjp245"
   ],
   "polity": "汉",
   "note": "刘氏之汉，自高祖至武帝。",
   "globalKey": "lineage:sjl017",
   "sameAs": "lineage:sjl017"
  },
  {
   "id": "sjl018",
   "name": "项氏",
   "ancestor": "sjp152",
   "members": [
    "sjp151",
    "sjp152",
    "sjp154",
    "sjp155",
    "sjp156",
    "sjp157"
   ],
   "polity": "楚（项氏）",
   "note": "下相项氏，起兵反秦而霸。",
   "globalKey": "lineage:sjl018",
   "sameAs": "lineage:sjl018"
  },
  {
   "id": "sjl019",
   "name": "卫室",
   "ancestor": "sjp040",
   "members": [
    "sjp040"
   ],
   "polity": "卫",
   "note": "姬姓之卫，康叔之后。",
   "globalKey": "lineage:sjl019",
   "sameAs": "lineage:sjl019"
  },
  {
   "id": "sjl020",
   "name": "燕室",
   "ancestor": "sjp028",
   "members": [
    "sjp028",
    "sjp082",
    "sjp083",
    "sjp131",
    "sjp202"
   ],
   "polity": "燕",
   "note": "姬姓之燕，召公之后。",
   "globalKey": "lineage:sjl020",
   "sameAs": "lineage:sjl020"
  }
 ],
 "crossBookMap": [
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
 "stats": {
  "events": 63,
  "battles": 17,
  "places": 35,
  "lineages": 20,
  "crossBookMap": 10,
  "figures": 245
 }
};
