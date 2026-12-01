/* =========================================================
   珠事香宜 · 合香珠学徒日记  —  数据层
   所有文案取自《合香珠学徒日记·图文完善版》设计定稿
   ========================================================= */
(function (global) {
  'use strict';

  /* ---------------- 香材（二十二味） ---------------- */
  var HERBS = [
    {
      id: 'lychee', name: '荔枝壳', tier: '基础', lv: 1, art: 'shell',
      color: '#9c4630', accent: '#e0b078', photo: 'assets/img/herb-lychee-cut.webp',
      look: '褐红薄壳，细密龟裂', smell: '微甜带果酸', nature: '温，理气',
      origin: '岭南，夏末', pair: ['陈皮', '檀香'],
      temp: 1, tones: { clear: 0.35, warm: 0.55, deep: 0.15 },
      notes: { sweet: 0.85, sour: 0.35, wood: 0.2 },
      body: '果壳薄而褐红，满布细密龟裂，凑近有淡淡果甜，尾上带一点酸。性温而能理气，岭南夏末收得最多。合香里常作佐，替清润的方子托一层温软的甜，不抢君香，只把棱角抹圆。与陈皮、檀香同处一碟，闻着便像晒过太阳的窗台。',
      master: '这味别多，半份就够把甜托起来。'
    },
    {
      id: 'pineshell', name: '松子壳', tier: '基础', lv: 1, art: 'shell',
      color: '#6b4a30', accent: '#c9a06a', photo: null,
      look: '深褐硬壳，鳞纹', smell: '松脂清苦', nature: '温',
      origin: '山野，秋', pair: ['沉香', '艾草'],
      temp: 1, tones: { clear: 0.15, warm: 0.65, deep: 0.45 },
      notes: { herb: 0.5, wood: 0.7, bitter: 0.35 },
      body: '深褐硬壳，鳞纹一层层叠着，指间掂着压手。折断有松脂的清苦，气不张扬，却留得久。山野入秋时收，性温。多在温沉一路的方子里作佐，替沉香与艾草垫一层木质的底，叫香气沉得住、不轻飘。',
      master: '松壳性子慢，得配着沉香，等它慢慢出味。'
    },
    {
      id: 'pearskin', name: '梨皮', tier: '基础', lv: 1, art: 'peel',
      color: '#b98a4e', accent: '#e6cf9a', photo: null,
      look: '黄褐微卷，干薄', smell: '清甜微涩', nature: '凉，润',
      origin: '北方，秋', pair: ['薄荷', '陈皮'],
      temp: -1, tones: { clear: 0.8, warm: 0.1, deep: 0.1 },
      notes: { sweet: 0.6, cool: 0.5, sour: 0.2 },
      body: '晒干的梨皮黄褐微卷，薄得透光，闻着清甜里带一点涩。性凉而润，秋后收。常与薄荷、陈皮作伴，给清润的方子添一层水气，像窗外刚下过雨。它不耐久捣，粉要筛得细些，才不至于在珠身上留下粗粒。',
      master: '梨皮轻，捣的时候手下留情，别压碎了。'
    },
    {
      id: 'clove', name: '丁香', tier: '基础', lv: 1, art: 'flower',
      color: '#7b4a3a', accent: '#d9b78a', photo: 'assets/img/herb-clove-cut.webp',
      look: '钉状花蕾，棕褐', smell: '辛香浓郁', nature: '温，温中',
      origin: '南洋，秋', pair: ['沉香', '松子壳'],
      temp: 1, tones: { clear: 0.25, warm: 0.7, deep: 0.45 },
      notes: { spice: 0.9, sweet: 0.4, wood: 0.2 },
      body: '钉状的小花蕾，棕褐油润，辛香浓郁，一嗅便直上。性温，古时便是御香里常用的核心香材，温中辟秽，清雅而持久。力道太满，故在安晚一方里只点极轻的份量作使，替满盘的沉静收一收尾，多一分便扰了。',
      master: '丁香只可点些许，临收尾再点，多一分便扰了神。'
    },
    {
      id: 'sandalwood', name: '檀香', tier: '基础', lv: 1, art: 'wood',
      color: '#c9a165', accent: '#f0ddb4', photo: 'assets/img/herb-sandalwood-cut.webp',
      look: '淡黄木片，纹理直', smell: '奶甜木质，清润', nature: '温，安神',
      origin: '南洋，四时', pair: ['陈皮', '荔枝壳'],
      temp: 1, tones: { clear: 0.65, warm: 0.45, deep: 0.25 },
      notes: { wood: 0.9, sweet: 0.6 },
      body: '淡黄木片，纹理笔直，削开有奶甜的木质气，清润不腻。性温而安神，四时皆可用，是晴窗一方的君。它稳得住整张方子，又不盖住臣佐的声气，像一张铺得平整的宣纸，容得下旁人落笔。新入阁的学徒，多半先由它认起。',
      master: '檀香作君，别贪满，留些余地给臣药。'
    },
    {
      id: 'agarwood', name: '沉香', tier: '基础', lv: 1, art: 'resinwood',
      color: '#4a3527', accent: '#a07a4e', photo: 'assets/img/herb-agarwood-cut.webp',
      look: '褐黑碎块，油线隐现', smell: '沉甜微凉，幽远', nature: '温，安绪',
      origin: '岭南，四时', pair: ['艾草', '丁香'],
      temp: 1, tones: { clear: 0.15, warm: 0.55, deep: 0.8 },
      notes: { wood: 0.8, sweet: 0.6, resin: 0.5 },
      body: '褐黑碎块，油线在光里隐约可辨，气是沉甜里带一线凉，幽远得要隔一会儿才回上来。性温而安绪，是安晚一方的君。它不争不抢，却把整串珠的性子往沉处按，夜里搁在枕边，闻着人便肯松下来。',
      master: '沉香要静着闻，急了只闻得到甜。'
    },
    {
      id: 'mugwort', name: '艾草', tier: '基础', lv: 1, art: 'grass',
      color: '#6f7f63', accent: '#c3cbb2', photo: 'assets/img/herb-mugwort.webp',
      look: '灰绿干叶，背有绒毛', smell: '清苦草药气', nature: '温，安和',
      origin: '处处，端午前后', pair: ['沉香', '松子壳'],
      temp: 1, tones: { clear: 0.3, warm: 0.7, deep: 0.3 },
      notes: { herb: 0.9, bitter: 0.4 },
      body: '灰绿干叶，背面一层细绒，揉开是清苦的草药气。端午前后收得最盛，性温而安和。在温沉一路的方子里作臣，替沉香添一点田野的暖，教香气厚而不闷。干叶脆，捣粉时轻些，筛过一遍再入泥，粉才匀。',
      master: '艾草接地气，配沉香正好，一沉一暖。'
    },
    {
      id: 'bagasse', name: '甘蔗渣', tier: '基础', lv: 1, art: 'fiber',
      color: '#c2a766', accent: '#efe0b8', photo: null,
      look: '淡黄纤维，轻泡', smell: '微甜青气', nature: '平，和中',
      origin: '南方，冬', pair: ['荔枝壳', '陈皮'],
      temp: 0, tones: { clear: 0.4, warm: 0.45, deep: 0.2 },
      notes: { sweet: 0.5, herb: 0.25, wood: 0.2 },
      body: '淡黄的细纤维，轻泡泡的，闻着一点微甜青气。性平而能和中，南方入冬时多见。在方里常居使之位，不显山露水，只把几味香的锋芒轻轻拢到一处，叫它们相处得服帖。看着是边角料，少了它，气息便容易各走各的。',
      master: '别小看这把渣，和气全靠它牵着。'
    },
    {
      id: 'chenpi', name: '陈皮', tier: '基础', lv: 1, art: 'peel',
      color: '#a85a2a', accent: '#e8b877', photo: 'assets/img/herb-chenpi-cut.webp',
      look: '橙褐橘皮，密布油点', smell: '辛香回甘', nature: '温，理气',
      origin: '秋后陈化', pair: ['檀香', '荔枝壳'],
      temp: 1, tones: { clear: 0.55, warm: 0.55, deep: 0.3 },
      notes: { sweet: 0.6, spice: 0.4, bitter: 0.2 },
      body: '橙褐的橘皮，密布油点，辛香里回着甘，越陈越沉。秋后收、经年陈化，性温而理气。晴窗一方里作臣，替檀香开一层清亮的转折，读书久了闻着，胸口也松快。掰一小片在指间捻，油润的，不脆，是陈到年头的样子。',
      master: '陈皮要陈过的，新皮太冲，压不住君。'
    },
    {
      id: 'mint', name: '薄荷', tier: '基础', lv: 1, art: 'leaf',
      color: '#5f7f4a', accent: '#b9cf9a', photo: 'assets/img/herb-mint-cut.webp',
      look: '青绿皱叶，轻脆', smell: '清凉辛冽', nature: '凉，醒神',
      origin: '处处，夏', pair: ['梨皮', '檀香'],
      temp: -1, tones: { clear: 0.9, warm: 0, deep: 0.1 },
      notes: { cool: 0.95, herb: 0.5, spice: 0.3 },
      body: '青绿皱叶，轻脆易碎，一近便有清凉辛冽直冲额角。性凉而醒神，盛夏收得最好。晴窗里作使，份量极轻，只在该提神处点一下；放多了，凉意盖过满盘，反倒叫人握不住笔。干叶筛粉要快，久晾则气散。',
      master: '薄荷点到即止，凉过头就不是醒神了。'
    },
    {
      id: 'huoxiang', name: '藿香', tier: '进阶', lv: 10, art: 'leaf',
      color: '#5b7355', accent: '#aebf9a', photo: null,
      look: '灰绿茎叶，微皱', smell: '芳浊化湿', nature: '微温',
      origin: '南方，夏', pair: ['苍术', '白芷'],
      temp: 0, tones: { clear: 0.55, warm: 0.45, deep: 0.25 },
      notes: { herb: 0.9, sweet: 0.2 },
      body: '灰绿茎叶微皱，气芳而带一点浊，像雨后的湿土里长出来的清。性微温，夏日收。进阶方里常与苍术、白芷同用，替厚重的香开一扇窗，叫气息流转得开，不至于闷在一处。茎比叶耐捣，粉要分开筛过再合。',
      master: '藿香是开窗的，闷方里少不了它。'
    },
    {
      id: 'cangzhu', name: '苍术', tier: '进阶', lv: 10, art: 'root',
      color: '#a89272', accent: '#e3d3b4', photo: null,
      look: '灰白根片，朱点散布', smell: '辛苦燥香', nature: '温',
      origin: '山野，春秋', pair: ['藿香', '甘松'],
      temp: 1, tones: { clear: 0.25, warm: 0.65, deep: 0.35 },
      notes: { bitter: 0.6, spice: 0.5, herb: 0.6 },
      body: '灰白的根片，断面散着朱红小点，辛苦而燥，闻着干脆利落。春秋山野里挖得，性温。与藿香成对，一开一收，专管那些偏湿偏浊的气息。粉质重，过筛时留神别混进粗粒，和泥才不起疙瘩。',
      master: '苍术燥是燥，配对了反倒清爽，别嫌它。'
    },
    {
      id: 'baizhi', name: '白芷', tier: '进阶', lv: 10, art: 'root',
      color: '#cbb994', accent: '#f2e8d0', photo: null,
      look: '白色根片，粉性足', smell: '辛香微甜', nature: '温',
      origin: '北方，秋', pair: ['降真香', '甘松'],
      temp: 1, tones: { clear: 0.45, warm: 0.6, deep: 0.3 },
      notes: { sweet: 0.5, spice: 0.5, herb: 0.4 },
      body: '白色根片，粉性足，掰开有细白的粉，辛香里回着微甜。秋后收，性温。山隐一方作臣，替降真香那点幽远的凉铺一层温润的底，免得清寂转成了孤冷。它是少有的既能帮衬、又不抢话的香材。',
      master: '白芷素来懂事，站得稳，也肯让着君香。'
    },
    {
      id: 'gansong', name: '甘松', tier: '进阶', lv: 10, art: 'root',
      color: '#8a6344', accent: '#cfa87a', photo: null,
      look: '棕褐须根，蓬松', smell: '土甜特异', nature: '温',
      origin: '高原，秋', pair: ['白芷', '龙脑'],
      temp: 1, tones: { clear: 0.1, warm: 0.55, deep: 0.55 },
      notes: { sweet: 0.6, herb: 0.6, wood: 0.4 },
      body: '棕褐须根蓬松成团，气是特别的土甜，厚而带一点药意，闻过不易忘。高原入秋收得，性温。山隐里作佐，把白芷与龙脑之间那段空落落的地方填住，叫整张方子清而不薄。用量宜轻，重了那股土甜便盖过了幽远。',
      master: '甘松认人，头回嫌它怪，往后少不得。'
    },
    {
      id: 'borneol', name: '龙脑', tier: '进阶', lv: 10, art: 'crystal',
      color: '#dfe6e2', accent: '#ffffff', photo: null,
      look: '白色结晶，透亮', smell: '清凉冲冽', nature: '凉',
      origin: '南洋，四时', pair: ['甘松', '降真香'],
      temp: -1, tones: { clear: 0.85, warm: 0, deep: 0.35 },
      notes: { cool: 0.9, resin: 0.3 },
      body: '白色结晶，透亮易碎，气清凉冲冽，开盖便扑面。性凉，自南洋来。山隐一方里居使之位，份量最轻，只在收尾处提一线清气，像雪后松下掠过的风。它性子急，入泥前才研，早放了气便散尽。',
      master: '龙脑临了再放，早一步就白费了。'
    },
    {
      id: 'rosemary', name: '迷迭香', tier: '进阶', lv: 10, art: 'needle',
      color: '#5d7259', accent: '#a8b995', photo: null,
      look: '灰绿针叶，细密', smell: '辛烈草本', nature: '温',
      origin: '海隅，四时', pair: ['薄荷', '陈皮'],
      temp: 1, tones: { clear: 0.5, warm: 0.5, deep: 0.2 },
      notes: { herb: 0.8, spice: 0.4 },
      body: '灰绿针叶细密，揉开是辛烈的草本气，直而不绕。海隅四时可得，性温。进阶方里只作点缀，替清浅的配伍添一点骨力；份量一多，那股辛烈便喧宾夺主。针叶干后易碎，筛粉时轻晃即可。',
      master: '这味性子直，放一点提神，放多就吵了。'
    },
    {
      id: 'lavender', name: '薰衣草', tier: '进阶', lv: 10, art: 'flower',
      color: '#7b6f8e', accent: '#c3b8d6', photo: null,
      look: '紫灰花穗，干碎', smell: '清甜花粉香', nature: '平',
      origin: '园圃，夏', pair: ['艾草', '陈皮'],
      temp: 0, tones: { clear: 0.55, warm: 0.4, deep: 0.2 },
      notes: { floral: 0.9, sweet: 0.6 },
      body: '紫灰的干花穗，指尖一捻便碎成细粒，气是清甜的花粉香，柔而干净。园圃入夏收，性平。与艾草、陈皮同处，能把温沉的方子往软处带一带，夜里闻着不扰。花穗轻，过筛时几乎不用力，粉自己就落了。',
      master: '花材都娇，轻着些，别拿捣木片的手对它。'
    },
    {
      id: 'lingling', name: '零陵香', tier: '稀有', lv: 15, art: 'grass',
      color: '#b7a26b', accent: '#e8d9a8', photo: null,
      look: '枯黄干草，茎细', smell: '甘香浓郁', nature: '温',
      origin: '古方所出', pair: ['安息香', '豆蔻'],
      temp: 1, tones: { clear: 0.2, warm: 0.55, deep: 0.6 },
      notes: { sweet: 0.7, herb: 0.6 },
      body: '枯黄干草，茎细如丝，气甘而浓郁，隔老远便闻得见。古方里常客，性温。与安息香、豆蔻相配，能把一缕香拉得长些、稳些，末了还留一点回甘。干草最怕受潮，收在干燥处，用时才取，取了即封。',
      master: '零陵香留得久，方子收尾常靠它。'
    },
    {
      id: 'suhe', name: '苏合香', tier: '稀有', lv: 15, art: 'resin',
      color: '#96795b', accent: '#d8bd94', photo: null,
      look: '灰棕树脂，微黏', smell: '膏香甘甜', nature: '温',
      origin: '西域古香', pair: ['安息香', '沉香'],
      temp: 1, tones: { clear: 0.1, warm: 0.75, deep: 0.55 },
      notes: { resin: 0.9, sweet: 0.7 },
      body: '灰棕树脂，微黏带光，膏香里透着甘甜，暖而厚。自西域来的古香，性温。与安息香同用，是给稀有的方子定底的，叫众香不散、各守其位。取用时只挑米粒大一点，指尖温过再入泥，多则腻。',
      master: '树脂类的都稠，温一温，手底才化得开。'
    },
    {
      id: 'anxixiang', name: '安息香', tier: '稀有', lv: 15, art: 'resin',
      color: '#8a4f3a', accent: '#d1a17e', photo: null,
      look: '红棕树脂块', smell: '甜暖香草气', nature: '平',
      origin: '古方定香', pair: ['苏合香', '零陵香'],
      temp: 0, tones: { clear: 0.15, warm: 0.7, deep: 0.5 },
      notes: { resin: 0.9, sweet: 0.8 },
      body: '红棕的树脂块，断面有细纹，气是甜暖的香草味，稳稳地托着。古方多拿它定香，性平。与苏合香、零陵香一处，能把清幽的香收住，不叫它散得太快。敲碎时声脆，研粉宜少宜细，宁缺勿滥。',
      master: '安息香是压舱的，有它在，香就不飘。'
    },
    {
      id: 'doukou', name: '豆蔻', tier: '稀有', lv: 15, art: 'seed',
      color: '#b99a6c', accent: '#e9d6ac', photo: null,
      look: '淡褐果实，三棱', smell: '辛凉芳香', nature: '温',
      origin: '岭南，秋', pair: ['零陵香', '丁香'],
      temp: 0, tones: { clear: 0.5, warm: 0.55, deep: 0.3 },
      notes: { spice: 0.7, cool: 0.4, sweet: 0.4 },
      body: '淡褐果实，三棱分明，剥开辛凉芳香，清爽得带一点甜。岭南入秋收，性温。与零陵香、丁香作伴，替厚重的古方开一道透气的缝，叫甜暖里透出清亮。壳硬仁香，须去壳取仁，捣时别把壳的涩味带进去。',
      master: '豆蔻去壳用仁，那点清气全在里头。'
    },
    {
      id: 'jiangzhen', name: '降真香', tier: '稀有', lv: 15, art: 'wood',
      color: '#6a4a44', accent: '#b98f6d', photo: null,
      look: '紫褐木片，油润', smell: '清甜带凉，幽远', nature: '温',
      origin: '山中所出', pair: ['白芷', '甘松'],
      temp: 1, tones: { clear: 0.3, warm: 0.3, deep: 0.9 },
      notes: { wood: 0.7, sweet: 0.5, cool: 0.3 },
      body: '紫褐木片，油润压手，气是清甜里带一线凉，幽远得几乎要退到远处去。山中所出，性温，山隐一方的君。它不肯凑近人，正好合了静坐时那一缕不扰不扬的意思。削片宜薄，久研则凉气散，临和泥前再入粉。',
      master: '降真香要淡着用，太满了，反而不静。'
    }
  ];

  /* ---------------- 古方香材（只在古方中出现） ---------------- */
  var ANCIENT_HERBS = [
    {
      id: 'clovebark', name: '丁香皮', tier: '古方', lv: 1, art: 'wood',
      color: '#7d5642', accent: '#cba983',
      look: '褐红树皮，辛香内敛', smell: '辛香带木', nature: '温', origin: '南洋，古方所载', pair: ['沉香', '白檀香'],
      temp: 1, tones: { clear: 0.25, warm: 0.7, deep: 0.4 },
      notes: { spice: 0.85, wood: 0.3, sweet: 0.3 },
      body: '丁香皮是古方里常见的臣药，辛香不如花蕾冲，木质气更重，能把君香稳稳托住。',
      master: '皮比花蕾缓，才压得住二十八份的重。'
    },
    {
      id: 'whitesandal', name: '白檀香', tier: '古方', lv: 1, art: 'wood',
      color: '#d3b788', accent: '#f4e5c6',
      look: '浅黄木片，纹细而柔', smell: '木质清甜', nature: '温', origin: '南洋，四时', pair: ['沉香', '丁香皮'],
      temp: 1, tones: { clear: 0.6, warm: 0.45, deep: 0.25 },
      notes: { wood: 0.85, sweet: 0.55 },
      body: '白檀比寻常檀香更轻更柔，古方里用来铺一层浅色的底，不叫重香压得人闷。',
      master: '白檀是让路的那一味。'
    },
    {
      id: 'hainanjiangzhen', name: '海南降真香', tier: '古方', lv: 1, art: 'wood',
      color: '#5f4540', accent: '#b38a68',
      look: '紫褐木片，油线密', smell: '油润清甜，幽远带凉', nature: '温', origin: '海南，山中所出', pair: ['白芷', '甘松'],
      temp: 1, tones: { clear: 0.3, warm: 0.3, deep: 0.85 },
      notes: { wood: 0.75, sweet: 0.5, cool: 0.3 },
      body: '海南所出的降真香油线更密，凉意来得慢，尾子长，古方里作使，把满盘香气收住。',
      master: '这一味要等，凉在后头。'
    },
    {
      id: 'camphor', name: '樟脑', tier: '古方', lv: 1, art: 'crystal',
      color: '#dfe0d8', accent: '#ffffff',
      look: '白色结晶，气冲', smell: '清凉冲冽', nature: '凉', origin: '南方，古方所载', pair: ['沉香', '丁香皮'],
      temp: -1, tones: { clear: 0.85, warm: 0, deep: 0.3 },
      notes: { cool: 0.9, resin: 0.3 },
      body: '樟脑气最急，古方里只用极轻的一点，提神醒思，多一分便夺了众香的气。',
      master: '三份已算多，手要稳。'
    },
    {
      id: 'fushen', name: '茯神', tier: '古方', lv: 1, art: 'root',
      color: '#c8b396', accent: '#efe2c9',
      look: '白色菌核，质松', smell: '淡而安', nature: '平', origin: '山中所出', pair: ['夜交藤', '远志'],
      temp: 0, tones: { clear: 0.45, warm: 0.45, deep: 0.35 },
      notes: { herb: 0.6, wood: 0.3 },
      body: '茯神气淡，几乎闻不见，却能叫一炉香安稳下来，是古方里不出声的那一味。',
      master: '闻不见，不等于没有。'
    },
    {
      id: 'yejiaoteng', name: '夜交藤', tier: '古方', lv: 1, art: 'root',
      color: '#8b6a4f', accent: '#c9a67e',
      look: '细藤缠绕，色褐', smell: '微苦带草意', nature: '平', origin: '山野，秋', pair: ['茯神', '合欢皮'],
      temp: 0, tones: { clear: 0.2, warm: 0.6, deep: 0.55 },
      notes: { herb: 0.7, bitter: 0.4 },
      body: '夜交藤缠缠绕绕，气微苦而沉，古方里多与茯神同用，替夜里那点烦躁垫一层底。',
      master: '缠的东西，最知道怎么安静。'
    },
    {
      id: 'yuanzhi', name: '远志', tier: '古方', lv: 1, art: 'root',
      color: '#a48763', accent: '#ddc4a2',
      look: '细根卷曲，色黄褐', smell: '辛苦微温', nature: '温', origin: '山野，春秋', pair: ['茯神', '夜交藤'],
      temp: 1, tones: { clear: 0.3, warm: 0.6, deep: 0.4 },
      notes: { herb: 0.7, bitter: 0.5 },
      body: '远志根细而韧，辛苦里带一点温，古方拿它提一提神，不叫整炉香沉得睡着了。',
      master: '安睡不等于昏沉，要留一线清明。'
    },
    {
      id: 'hehuanpi', name: '合欢皮', tier: '古方', lv: 1, art: 'bark',
      color: '#9a7354', accent: '#d4b18b',
      look: '树皮卷片，纹直', smell: '清香微甘', nature: '平', origin: '山野，夏秋', pair: ['夜交藤', '茯神'],
      temp: 0, tones: { clear: 0.4, warm: 0.55, deep: 0.3 },
      notes: { wood: 0.5, sweet: 0.4, herb: 0.3 },
      body: '合欢皮卷成小片，清香里带一点甘。古方里作使，把几味安神的香拢在一处，闻着不散。',
      master: '把它搁在最后，一炉香才合得拢。'
    },
    {
      id: 'zhanguo', name: '栈香', tier: '古方', lv: 1, art: 'wood',
      color: '#7a5c45', accent: '#c9a97f',
      look: '褐木片，油线较疏', smell: '沉香次一等，气稍薄', nature: '温', origin: '岭南，四时', pair: ['沉香', '乳香'],
      temp: 1, tones: { clear: 0.2, warm: 0.55, deep: 0.6 },
      notes: { wood: 0.7, sweet: 0.4, resin: 0.3 },
      body: '栈香是沉香里的次一等，气薄些，正好与沉香并作君臣，一厚一薄，把甜托得有层次。',
      master: '次一等不是差，是让浓的有个伴。'
    },
    {
      id: 'ruxiang', name: '乳香', tier: '古方', lv: 1, art: 'resin',
      color: '#c9b48c', accent: '#f0e4c6',
      look: '淡黄树脂，粒状', smell: '树脂奶香，温润', nature: '温', origin: '西域，古方所载', pair: ['沉香', '檀香'],
      temp: 1, tones: { clear: 0.25, warm: 0.7, deep: 0.45 },
      notes: { resin: 0.85, sweet: 0.6 },
      body: '乳香是半透明的树脂粒，遇温则软，奶香里带一点松意，古方里替甜香添一层厚度。',
      master: '乳香要温着用，凉了就揉不开。'
    }
  ];

  function findHerb(id) {
    var all = HERBS.concat(ANCIENT_HERBS);
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return null;
  }

  /* ---------------- 香方（七张） ---------------- */
  var FORMULAS = [
    {
      id: 'qingchuang', name: '晴窗', lv: 1, method: '水法', ratio: '四 : 二 : 二 : 半',
      roles: {
        '君': [{ herb: 'sandalwood', parts: 4 }],
        '臣': [{ herb: 'chenpi', parts: 2 }],
        '佐': [{ herb: 'lychee', parts: 2 }],
        '使': [{ herb: 'mint', parts: 0.5 }]
      },
      scent: '清润醒神', guests: ['文人', '书生'], picture: '图三',
      intro: '檀香为君，陈皮作臣，荔枝壳为佐，薄荷为使，水法和泥，清润醒神。多用于伴读的清晨与书函之间。',
      diary: '今日头回自己排晴窗。檀香作君，本想多添些，手却停在半路——君太满，臣就没了说话的余地。末了减了半份，陈皮理气，荔枝壳托一点甜，薄荷只撒了些许。水半勺半勺地加，泥拢成团时掌心温温的。色晕在碟里慢慢淡开，烟直直往上走，窗外的山也亮了一层。原来一方香不是把好去处堆齐，是替每一味留够它该待的地方。',
      ancient: false
    },
    {
      id: 'siye', name: '四叶饼子香', lv: 2, method: '水法', ratio: '一 : 一 : 一 : 一',
      roles: {
        '君': [{ herb: 'lychee', parts: 1 }],
        '臣': [{ herb: 'bagasse', parts: 1 }],
        '佐': [{ herb: 'pineshell', parts: 1 }],
        '使': [{ herb: 'pearskin', parts: 1 }]
      },
      scent: '清甜温润，带淡淡烟火气', guests: ['闺阁女子', '同行学徒'], picture: '图六',
      intro: '四味各一份，甜里带一点果壳的烟火气，是旧时人家案头寻常的一炉。',
      diary: '四叶饼子香排得最省事，四味各一，不必斟酌谁多谁少。荔枝壳托甜，甘蔗渣中和，松子壳垫底，梨皮添一层水气。四样都平平无奇，合在一处却像旧屋梁上晒过太阳的味道。师父说，这方子好就好在谁家都做得起。',
      ancient: false
    },
    {
      id: 'anwan', name: '安晚', lv: 5, method: '蜜法', ratio: '三 : 三 : 二 : 极轻',
      roles: {
        '君': [{ herb: 'agarwood', parts: 3 }],
        '臣': [{ herb: 'mugwort', parts: 3 }],
        '佐': [{ herb: 'pineshell', parts: 2 }],
        '使': [{ herb: 'clove', parts: 0.3 }]
      },
      scent: '温沉安绪', guests: ['医者', '闺阁女子'], picture: '图六',
      intro: '沉香为君，艾草作臣，松子壳为佐，丁香为使，蜜法和泥，温沉安绪。',
      diary: '替睡得浅的人配安晚，手上比平日更慢。沉香作君，气沉甜里带一线凉，隔一会儿才回上来；艾草帮衬，松子壳垫住底，丁香临了只点了极轻的一点点。蜜温过再揉，泥团比水法的润，锁得住香。交付那日来人低头闻了闻，道一声妥帖，帘子便落下了。',
      ancient: false
    },
    {
      id: 'huarui', name: '花蕊夫人', lv: 6, method: '蜜法', ratio: '十五 : 十五 : 四 : 四 : 极轻',
      roles: {
        '君': [{ herb: 'agarwood', parts: 15 }],
        '臣': [{ herb: 'zhanguo', parts: 15 }],
        '佐': [{ herb: 'sandalwood', parts: 4 }, { herb: 'ruxiang', parts: 4 }],
        '使': [{ herb: 'borneol', parts: 0.2 }]
      },
      scent: '温润绵长，补气养血', guests: ['闺阁女子'], picture: '图六',
      intro: '沉香与栈香并作君臣，檀香、乳香为佐，龙脑一点收尾，是旧时闺中常用的暖香。',
      diary: '花蕊夫人的份数写在旧册上，十五、十五、四、四，末了一点龙脑。我照着排，心里却想，这方子像是替一个人慢慢养着的。乳香与檀香把甜托得厚，龙脑只在最后提一线清，多一点都不肯。师父说，暖香最怕腻，这一点凉，是留的透气处。',
      ancient: true
    },
    {
      id: 'xuezhong', name: '雪中春信', lv: 16, method: '蜜法', ratio: '二十六 : 二十八 : 十五 : 十四 : 三',
      roles: {
        '君': [{ herb: 'agarwood', parts: 26 }],
        '臣': [{ herb: 'clovebark', parts: 28 }],
        '佐': [{ herb: 'whitesandal', parts: 15 }],
        '使': [{ herb: 'hainanjiangzhen', parts: 14 }, { herb: 'camphor', parts: 3 }]
      },
      scent: '心平气和，提振精神', guests: ['文人', '书生'], picture: '图八',
      intro: '古方一帖，沉、丁、檀、降与樟脑相和，雪意里藏着一点春信。',
      diary: '雪中春信的方子最重，光是称料就费了半晌。沉香的沉，丁香皮的辛，白檀的柔，海南降真的凉，樟脑只三份，多了便夺气。和泥时手是凉的，蜜香却一点点暖上来。我想这名字起得好：雪还在，春天已先到了一点。',
      ancient: true
    },
    {
      id: 'mengling', name: '梦灵', lv: 19, method: '蜜法', ratio: '十五 : 十 : 十二 : 六 : 十二 : 五 : 四 : 十',
      roles: {
        '君': [{ herb: 'lavender', parts: 15 }, { herb: 'sandalwood', parts: 10 }],
        '臣': [{ herb: 'fushen', parts: 12 }, { herb: 'agarwood', parts: 6 }],
        '佐': [{ herb: 'yejiaoteng', parts: 12 }, { herb: 'yuanzhi', parts: 5 }, { herb: 'anxixiang', parts: 4 }],
        '使': [{ herb: 'hehuanpi', parts: 10 }]
      },
      scent: '温柔安心，草本甜与木质暖', guests: ['医者', '闺阁女子'], picture: '图七',
      intro: '薰衣草与檀香为君，茯神、沉香帮衬，夜交藤、远志、安息香为佐，合欢皮为使。',
      diary: '梦灵排了八味，案上摊得满满一碟。薰衣草的花气先出来，檀香随后把甜压稳，茯神淡淡的，几乎闻不见。师父说，安睡的方子不该有一味跳出来说话，谁也不抢谁，才睡得沉。我封罐时手很轻，像怕惊着谁。',
      ancient: true
    },
    {
      id: 'shanyin', name: '山隐', lv: 15, method: '水法', ratio: '四 : 二 : 一 : 极轻',
      roles: {
        '君': [{ herb: 'jiangzhen', parts: 4 }],
        '臣': [{ herb: 'baizhi', parts: 2 }],
        '佐': [{ herb: 'gansong', parts: 1 }],
        '使': [{ herb: 'borneol', parts: 0.2 }]
      },
      scent: '幽远清寂', guests: ['隐士'], picture: '图八',
      intro: '降真香为君，白芷作臣，甘松为佐，龙脑为使，幽远清寂，合静坐时不扰不扬之意。',
      diary: '山居客下山一趟，只求一缕不肯凑近人的香。降真香作君，清甜里带凉，幽远得几乎要退到远处；白芷铺一层温润的底，免得清寂转成孤冷；甘松填住中间的空，龙脑临收尾才研，提一线雪后松下的风。色晕淡到快看不见，烟若断若续，远山也淡得将没。',
      ancient: false
    }
  ];

  /* ---------------- 十一道工序 ---------------- */
  var STEPS = [
    {
      id: 'select', no: 1, name: '选料净材', short: '择香材', weight: 5, dim: '配比准确度',
      detail: '按方取料、净器净材、辨识外观', action: '拖放香材入分格木盒、读秤',
      hint: '比例尚可，再添半味也不妨', button: '择香材',
      tip: '按方取料，净器净材，慢慢来', picture: '图三',
      body: '一味香入阁，先要认它的干料原貌：色泽、纹理、轻重，都记着它长在哪处、收在哪时。按方取料，分格木盒一格一位，秤上读数只作参照，手上分量才是准头。净器净材是老规矩，器不净，杂味便混进香里，再好的料也浑了。',
      master: '比例尚可，再添半味也不妨，别急着封盒。'
    },
    {
      id: 'grind', no: 2, name: '精细打粉', short: '捣香', weight: 5, dim: '捣制均匀度',
      detail: '中草药捣粉，粗细牵动后续', action: '长按石臼控捣制时长',
      hint: '粉里还带颗粒，回臼再捣捣', button: '捣香',
      tip: '捣到粉细，粗了再回石臼', picture: '图二',
      body: '香材入石臼，捣到粗细合度才停。粉太粗，和泥时结块，烟气散得急；粉太细，又失了草木本来的骨。捣制匀不匀，往后全写在珠面的肌理上。这一手没什么巧，不过是按住性子，一下一下地来，听石臼里的声响由脆转闷。',
      master: '粉里还带颗粒，回臼再捣捣，不碍事。'
    },
    {
      id: 'sieve', no: 3, name: '香粉过筛', short: '过筛', weight: 10, dim: '粉质均匀度',
      detail: '竹筛或金属筛，筛至粉细如霜', action: '拖动筛网、控筛粉时长',
      hint: '粉中尚有细粒，再筛一筛', button: '过筛',
      tip: '轻晃竹筛，粉落如霜便好', picture: '图四',
      body: '捣好的粉还要过一回筛。竹筛或金属筛轻轻晃，细粉落在宣纸上，像一层薄霜，粗粒留在筛上，倒回臼里再捣。筛过的粉匀，和泥时才吃得进水，珠身才不起疙瘩。筛粉急不得，晃得太快，细粉里仍夹着几粒，指腹一抹便知道。',
      master: '香粉要匀，心也要匀，这两样是一回事。'
    },
    {
      id: 'knead', no: 4, name: '和泥', short: '和泥', weight: 18, dim: '含水率／可塑性',
      detail: '水法少量多次加水；蜜法控蜜温', action: '分次点加水，观湿度条；或温蜜揉泥',
      hint: '水急了些，添些香粉回揉便是', button: '和泥',
      tip: '水要少量多次，急了添粉回揉', picture: '图四',
      body: '和泥有两条古路。水法少量多次加水，半勺半勺地找泥性，清冽而好上手；蜜法以炼蜜和香，蜜能锁香、柔化火气，泥团更润，只是要顾着蜜温。两路并无高下，全看香方要往清处走，还是往沉处去。泥拢成团、不粘不裂，便算到了。',
      master: '水急了些，添些香粉回揉便是，不打紧。'
    },
    {
      id: 'rest', no: 5, name: '醒泥静置', short: '醒泥', weight: 8, dim: '泥团致密度',
      detail: '反复擀制摔打、密封静置', action: '摔打小交互、封存计时可跳日',
      hint: '泥性还躁，且再静置片刻', button: '醒泥',
      tip: '裹好密封，泥性还躁，且待片刻', picture: '图四',
      body: '和好的泥不能立刻用。反复擀制、摔打，让粉与水彻底相识，再裹进布里或封进瓷罐，静置片刻。生料的躁气在这段静里慢慢退去，泥性变得致密柔顺，搓丸时才不散不裂。等待不占手上的工夫，泥自会按着时辰，把自己收拾妥帖。',
      master: '泥性还躁，且再静置片刻，急不来。'
    },
    {
      id: 'roll', no: 6, name: '搓丸塑形', short: '搓丸', weight: 8, dim: '丸形均匀度',
      detail: '搓药泥成丸，为入模作准备', action: '分割泥团、掌心轻转搓匀',
      hint: '大小略差，匀一匀再入模', button: '搓丸',
      tip: '掌心轻转，丸子匀些才好入模', picture: '图四',
      body: '醒好的泥分成小份，掌心轻转，搓成大小相仿的丸子。这里搓的不是成品，是替入模备下个匀称的底子：丸子匀，压出来的珠才颗颗一般规格，串起来才服帖。手心稍热，转得急了泥会粘，慢些、松些，反倒圆得自在。',
      master: '大小略差，匀一匀再入模，不慌，慢慢来。'
    },
    {
      id: 'mold', no: 7, name: '入模压制', short: '入模', weight: 14, dim: '圆度饱满、无裂',
      detail: '木质或陶质方模，定圆度规格', action: '对齐模具、控按压力度条',
      hint: '力道稍重，轻些才好', button: '入模',
      tip: '对齐方模，力道轻些，别压急了', picture: '图五',
      body: '木质或陶质的方模上下两片，丸子居中放好，轻轻一压，圆度与规格便定了。手搓再圆，也圆不过模子给的那道准线；力道太重，珠面会压出细裂，轻些反而饱满。压好不急着开，先让它在模里定一定神，脱出来才不走形。',
      master: '力道稍重了些，轻些才好，下回便熟了。'
    },
    {
      id: 'pierce', no: 8, name: '穿孔夹紧', short: '穿孔', weight: 10, dim: '孔道居中、珠面无裂',
      detail: '钢针穿珠心、夹具固定、脱模轻拉针', action: '对准珠心拖拽、夹紧',
      hint: '略偏了些，补一次即可', button: '穿孔',
      tip: '对准珠心，略偏了补一次即可', picture: '图五',
      body: '珠心穿一根细钢针，两侧以小木夹固定，脱模时轻轻拉动针，孔道便留得笔直。孔偏了，串起来珠子会歪；穿得急，珠面易起裂。钢针随后不抽，正好背着珠子立到插板上，一道手脚，把成串的前提与阴干的依托一并备齐。',
      master: '略偏了些，补一次即可，眼力是练出来的。'
    },
    {
      id: 'dry', no: 9, name: '阴干定型', short: '晾珠', weight: 12, dim: '干燥完成度、无开裂',
      detail: '阴凉通风、不可暴晒、三至七日、须完全干燥、钢针立插泡沫插板', action: '择晾珠位、离线计时、按日翻珠',
      hint: '日头太烈，挪回阴凉处', button: '晾珠',
      tip: '挪进阴凉通风处，剩下的交给时间', picture: '图五',
      body: '穿好针的珠子立在泡沫插板上，搁到阴凉通风处，避开日头，静待三至七日，须到完全干燥才算成。暴晒会叫香气散尽、珠身开裂，风太直也不妥。这几日不必守着，按日翻一翻珠，让它四面收得匀。干燥完成度，是等出来的，不是催出来的。',
      master: '日头太烈，挪回阴凉处，剩下的交给时间。'
    },
    {
      id: 'polish', no: 10, name: '打磨修香', short: '修香', weight: 10, dim: '目数顺序、珠面光泽',
      detail: '砂纸 P800→P1000→P1200→P1500 逐级', action: '依序选目数、控打磨圈数',
      hint: '先粗后细，急不得', button: '修香',
      tip: '先粗后细，一级一级换，急不得', picture: '图四',
      body: '阴干透了的珠子表面微糙，浮粉与毛刺还在。砂纸由粗到细逐级换过，粗的去掉浮粉，细的慢慢把光请出来，珠面于是温润、触手细腻，香气也内敛下来。顺序颠倒不得，跨级也磨不匀；光泽不是擦出来的，是一级一级等出来的。',
      master: '先粗后细，急不得，光到时候自己会来。'
    },
    {
      id: 'string', no: 11, name: '串珠成佩', short: '成佩', weight: 0, dim: '不评分，仅收录',
      detail: '串绳、玉珠、水晶隔片、流苏自由配', action: '拖拽配珠、绳色、坠饰',
      hint: '随心意配便是，收进香佩谱', button: '成佩',
      tip: '随心意配绳与坠，收进香佩谱', picture: '图六',
      body: '修好的珠，配串绳、玉珠、水晶隔片与流苏，随心意排成手佩、挂佩或衣襟佩。绳色素麻赭红青绿，坠饰流苏小铃干花，珠数规格也都由人。这一步不评高下，没有该配成什么样，只有想配成什么样；搭好的每一款都存进香佩谱，留作日后的念想。',
      master: '随心意配便是，收进谱里，往后好翻。'
    }
  ];

  /* ---------------- 文化札记（八则） ---------------- */
  var CULTURE = [
    {
      id: 'seasons', name: '四时采香', picture: '图三',
      body: '草木各有时令：艾草重午，薄荷盛夏，陈皮待秋后经霜，甘蔗渣入冬方甜。收得合时，香气才足；早了青，晚了散。阁里的分格木盒便按节气轮换，春格空着的时候，不急着填，等它自己到时候。',
      master: '什么节气收什么料，这事急不得，也记不得。'
    },
    {
      id: 'roles', name: '君臣佐使', picture: '图四',
      body: '一张香方像一小朝廷：君定主气，臣相帮衬，佐补其偏，使引其行、和其余。不靠哪一味独好，靠几味各守其位、彼此留余地。君太满，臣便没了说话的份；使太重，满盘又走了味。配伍的乐趣，正在这分寸之间。',
      master: '不是把好去处堆齐，是替每一味留够地方。'
    },
    {
      id: 'clean', name: '净器净材', picture: '图二',
      body: '做香先净手、净器、净材。陶碟、竹筛、木模用前都以素布擦过，香材上的浮尘轻扫即去，不反复搓洗。除尘不单为洁净，也为去杂味，好教一缕香从头到尾是它自己。这套规矩不出声，却比什么都先做。',
      master: '器先净了，手也静下来，香才肯说实话。'
    },
    {
      id: 'dry', name: '阴干存香', picture: '图五',
      body: '古人藏香，忌日头、忌直风，只取阴凉通风处，让水气一日日自己收干。暴晒则香气挥发、珠身开裂，看着快，其实把一整季的功夫都折了。等，是老手艺里顶要紧的一味，只是它从不出声，也不写在方子上。',
      master: '日头挪开半尺，剩下的交给时间就好。'
    },
    {
      id: 'wear', name: '香佩随身', picture: '图六',
      body: '合香成珠、串珠成佩，古人或系衣襟，或缠腕上，或挂书函，走坐之间隐隐闻见一点。它不为炫人，只算给自己留的一小片安静。绳色、隔片、坠饰随人，戴久了珠身染上体温，香气也跟着变得只属于那一个人。',
      master: '佩得久了，香就认得戴它的那个人了。'
    },
    {
      id: 'archive', name: '记香成谱', picture: '图七',
      body: '旧时人家把认过的香、配过的方、来讨香的人，一笔笔抄进线装册里，日子久了便成一谱。记的不是考据，是天气、手感与谁说过的话。阁里的图鉴柜照着老样子一格格分开，香材、工序、香方、香佩各归其位，翻开来，当日的光景还在。',
      master: '记得就好，不必背，手会替你记住。'
    },
    {
      id: 'hour', name: '一炉香的时辰', picture: '图八',
      body: '白日案头一炉清润伴读，夜里枕边一炉温沉安绪，静坐时几乎不点，只留窗声与远山。一炉香该多久、该多淡，向来随人随事，没有定数。香事搁进日常，便不再是件郑重的事，倒像添了一盏灯、半卷帘那样自然。',
      master: '香是过日子的，不是摆给人看的。'
    },
    {
      id: 'revival', name: '老手艺重拾', picture: '图八',
      body: '这门手艺清淡了许多年，识得它的人渐渐稀了。如今又有人把竹筛、木模与钢针一件件摆回案上，照着旧次序，慢慢做出一串珠子来。不声张，也不必谁喝彩，肯坐下来把粉筛匀、把珠等干，便算把它接住了。',
      master: '只要有人肯慢下来，这门手艺便还在。'
    }
  ];

  /* ---------------- 客人（七位） ---------------- */
  var GUESTS = [
    {
      id: 'master', name: '阁主（师父）', role: '珠事香宜阁主、授艺长者', lv: 1,
      wish: '为香阁制一串镇阁的合香珠', prefers: '温沉笃定，不张扬',
      want: { clear: 0.4, warm: 0.7, deep: 0.5 }, tone: '温沉',
      lines: [
        '你来得不早不晚，正好赶上今春的头料。',
        '香粉要匀，心也要匀，这两样原是一回事。',
        '做淡了不打紧，手熟了，香自然就沉下来。',
        '为师不催你，珠子阴干要几日，就等它几日。',
        '哪天你配出的方子连我都想闻一闻，便算成了。'
      ],
      accept: ['anwan', 'shanyin', 'siye'], service: '为香阁制一串镇阁的合香珠',
      receive: '师父接过去，在灯下转着看了一圈，只说：留下罢。'
    },
    {
      id: 'wenren', name: '文人', role: '城西教书先生', lv: 3,
      wish: '求一串伴读的清润香', prefers: '清润醒神',
      want: { clear: 0.85, warm: 0.35, deep: 0.2 }, tone: '清润',
      lines: [
        '案头那炉太沉了，读不上两页，眼皮便想合下来。',
        '你若有清润些的，替我配一串搁在书函里。',
        '不必浓，翻书时隐隐闻见一点，也就够了。',
        '上回那串晴窗，学生还问是哪家阁子做的。'
      ],
      accept: ['qingchuang', 'xuezhong'], service: '讲学长日，要提神而不燥的读书香',
      receive: '他低头闻了闻，说不必浓，翻书时隐隐闻见一点就够。'
    },
    {
      id: 'yizhe', name: '医者', role: '巷口药庐的大夫', lv: 5,
      wish: '替夜里难眠的人寻一串安绪香', prefers: '温沉安绪',
      want: { clear: 0.2, warm: 0.8, deep: 0.5 }, tone: '温沉',
      lines: [
        '药能治身，睡不着这事，还得靠一点香气陪着。',
        '你别往清处走，沉一沉，人才肯松下来。',
        '丁香只可点些许，多放一分，反倒扰了心神。',
        '那位娘子戴上安晚，昨夜总算睡了整觉。'
      ],
      accept: ['anwan', 'mengling'], service: '给睡得浅的病人配一串随身香佩',
      receive: '隔了几日他捎回一句：那位娘子昨夜总算睡了整觉。'
    },
    {
      id: 'guige', name: '闺阁女子', role: '邻家未嫁的姑娘', lv: 5,
      wish: '想给远行的兄长带一串随身香', prefers: '温甜不腻',
      want: { clear: 0.4, warm: 0.75, deep: 0.25 }, tone: '温甜',
      lines: [
        '兄长要去好远的州府，我想让他带点屋里的气味。',
        '不要太清，山长水远的，闻着该暖些才安心。',
        '绳色用赭红罢，他从前总笑我偏爱这个。',
        '你收进谱里那一页，日后我也想照着再做一串。'
      ],
      accept: ['siye', 'anwan', 'huarui'], service: '一串经得起路途、闻着像家里的香佩',
      receive: '她把香佩收进袖里，道了谢，脚步轻快地走了。'
    },
    {
      id: 'yinshi', name: '隐士', role: '偶尔下山的山居客', lv: 15,
      wish: '求一味清寂无人扰的香', prefers: '幽远清寂',
      want: { clear: 0.3, warm: 0.35, deep: 0.9 }, tone: '幽远',
      lines: [
        '山里什么都不缺，只缺一缕不肯凑近人的香。',
        '你配得再淡些也无妨，太满了反而不静。',
        '降真香那点凉，倒像雪后松下的气味。',
        '下山一趟不易，这串我带回去，够坐一冬了。'
      ],
      accept: ['shanyin'], service: '静坐时焚、不扰不扬的一串珠',
      receive: '他说够坐一冬了，把珠子系在袖口，转身没入巷子。'
    },
    {
      id: 'shusheng', name: '书生', role: '赴考的年轻书生', lv: 3,
      wish: '求一串静心伴读香', prefers: '清润微凉',
      want: { clear: 0.9, warm: 0.3, deep: 0.2 }, tone: '清润',
      lines: [
        '书翻得越快，心里越乱，想借一缕香定一定。',
        '先生说晴窗醒神，我便照着这名儿来了。',
        '薄荷可别多放，凉过头，手就握不住笔了。',
        '待放榜那日，不论如何都来阁里再讨一串。'
      ],
      accept: ['qingchuang', 'xuezhong'], service: '考前置案头、收心的伴读香',
      receive: '他把香佩搁在书函上，长长舒了一口气。'
    },
    {
      id: 'tongmen', name: '同行学徒', role: '早入阁半年的同门', lv: 1,
      wish: '递手法小帖，说些阁里趣事', prefers: '尚在摸索，偏爱清浅',
      want: { clear: 0.6, warm: 0.4, deep: 0.2 }, tone: '清浅',
      lines: [
        '我头回和泥也把水倒急了，师父一样没说重话。',
        '这张小帖你收着，写的是筛粉该晃几下。',
        '晾珠架最里那格避光最好，我替你留着呢。',
        '别急，我到你这时，连珠心都还穿偏着。'
      ],
      accept: ['siye', 'qingchuang'], service: '替新来的学徒捎一张和泥的小帖',
      receive: '他把小帖塞给你，笑说：下回还来讨。'
    }
  ];

  /* ---------------- 等级 ---------------- */
  var LEVELS = [
    { lv: 1, title: '新晋学徒', unlock: '选料净材、打粉过筛、水法和泥、十味基础香料' },
    { lv: 3, title: '识香学徒', unlock: '香道图鉴、熟练度养成、客人委托入口' },
    { lv: 5, title: '制香学徒', unlock: '蜜法和泥、入模压制、穿孔夹紧' },
    { lv: 8, title: '晾珠学徒', unlock: '阴干架、离线计时、泡沫插板' },
    { lv: 10, title: '调香学徒', unlock: '藿香等七味进阶香料、香方配伍（君臣佐使）' },
    { lv: 12, title: '修香学徒', unlock: '打磨修香分段解锁 P800→P1000→P1200→P1500' },
    { lv: 15, title: '知香', unlock: '零陵香等五味稀有古香、自由改方' },
    { lv: 20, title: '调香师', unlock: '出师、自由香方、香佩谱全收录、客人手札全帙' }
  ];

  function xpForLevel(lv) {
    // 累计经验：每级渐增
    var t = 0;
    for (var i = 2; i <= lv; i++) t += 40 + (i - 2) * 18;
    return t;
  }

  /* ---------------- 学徒日记（九页） ---------------- */
  var STORY_DIARY = [
    {
      id: 'd1', day: 1, weather: '晴', title: '入阁第一日', trigger: 'start',
      text: '今日入阁，师父没让我碰香，只把一串旧珠搁在案上，说先看看。珠身不亮，摸着却温，像被谁的手焐过许多回。颗颗都留着一点不圆的地方，串绳也磨得起毛。我数了两遍，没数清，索性不数了。窗外有卖花的走过，阁里却只闻得到一缕将尽的沉味。灯芯爆了一下，我把册子翻到头一页，忽觉往后的日子，大约就是要学着把这样一串珠子，慢慢做出来。',
      learned: '认阁、识器，未动手', master: '先看看。'
    },
    {
      id: 'd2', day: 3, weather: '微雨', title: '初识香', trigger: 'study3',
      text: '认香认到第三日，才分清香甜与回甘不是一回事。荔枝壳凑近是果甜，陈皮要隔一会儿才从舌根泛上来，薄荷最急，一嗅便直冲到额角。师父把十只小碟一字排开，让我闭眼再认，认错也不说破，只把碟子轻轻挪回原位。我把每味都在指间捻过一遍，干叶脆，木片沉，果壳轻。原来认香不靠记，靠手先替我记住。夜里册子上，我替每味都添了半行天气。',
      learned: '十味基础香材逐一认过', master: '认香不靠记，靠手先记住。'
    },
    {
      id: 'd3', day: 5, weather: '晴', title: '头回过筛', trigger: 'firstSieve',
      text: '今日头一回过筛，粉落在宣纸上，细得像一层薄霜。师父说，急不得，香粉要匀，心也要匀。我起先晃得太快，粉里总留着几粒粗的，便倒回臼里再捣，重新筛过。竹筛边沿沾了一圈白，拿素布擦时，日光正斜斜落在案上，细尘在光里慢慢浮。筛到第三回，粉终于匀了，指尖一抹，什么颗粒也摸不着。原来匀这个字，是筛出来的，也是等出来的。',
      learned: '走完打粉、过筛两道工序', master: '香粉要匀，心也要匀。'
    },
    {
      id: 'd4', day: 7, weather: '阴', title: '和泥与水', trigger: 'firstKnead',
      text: '水法和泥，师父只教一句：少量多次。我起先一股脑倒下去，泥团顿时稀得握不住，慌着要添粉，师父按住碗沿，说添些香粉回揉便是。于是半勺半勺地找，湿度条般的泥性，慢慢从散沙拢成一小团，掌心温温的，不粘也不裂。反复擀过、摔过，裹进布里封着，让它自己静一静。我守着瓷罐坐了半晌，什么也没等来，却觉得这一日过得格外踏实。',
      learned: '水法和泥，醒泥封存', master: '水急了些，添些香粉回揉便是。'
    },
    {
      id: 'd5', day: 8, weather: '阴', title: '入模与穿孔', trigger: 'firstMold',
      text: '珠子搓好后才知还有两道手脚。木质方模对齐了轻轻一压，原本歪着的丸子便圆了，边角服帖，像忽然定了性。穿钢针最考眼力，我屏着气对准珠心，还是略偏了些，师父接过去补了一次，说下回便熟了。两侧小木夹一固定，脱模时轻拉针，珠子便稳稳立在针尖上。一排插板排开，颗颗朝天，看得人心里也跟着齐整。原来成串的前提，早藏在这两下里。',
      learned: '搓丸、入模、穿孔', master: '眼力是练出来的。'
    },
    {
      id: 'd6', day: 11, weather: '窗上有霜', title: '阴干', trigger: 'firstDry',
      text: '窗外日头正盛，我把插板往里挪了半尺。阴干的事，交给时间就好。师父说这三几日不必守，日头烈了往阴凉处避，风要通，却不能叫它直吹。我仍每夜来瞧一眼，其实看不出变化，只在珠面上方虚虚一探，凉意一日比一日沉。册子上便只记天气：晴，微阴，窗上有霜。到末一日指腹轻叩，声儿已不闷了，才知它真干透了。等，原来也是一种手上的活。',
      learned: '择阴凉处晾珠，按日翻珠', master: '日头挪开半尺，交给时间。'
    },
    {
      id: 'd7', day: 14, weather: '晴', title: '客人递帖', trigger: 'firstOrder',
      text: '门帘一掀，帖子上还带着巷口的凉气。来人不多说，只道近日睡得浅，话尾轻轻搁住。我把那句在心里搁了搁，翻回香方谱，沉香作君，艾草帮衬，松子壳托底，丁香只点了些许。做珠时手上比平日更慢，像怕惊着谁。交付那日，来人低头闻了闻，道一声妥帖，帘子便又落下了。这一笔收进客人手札，夜里记日记时，我忽然懂了师父说的：读帖，比配香还先一步。',
      learned: '接帖、读需求、选方、交付', master: '读帖，比配香还先一步。'
    },
    {
      id: 'd8', day: 17, weather: '晴', title: '修香出光', trigger: 'firstPolish',
      text: '砂纸从粗到细换过几回，珠子终于有了温润的光。原来光泽不是擦出来的，是等出来的。起先急，想一步磨亮，珠面反倒留了细痕；后来依着顺序一级级换，粗的去掉浮粉，细的慢慢把光请出来，手底下的触感一日柔过一日。灯下转着看，光不刺眼，只从珠里头隐隐透出一层。师父路过没夸，只把最后一叠细砂纸往我这边推了推。我收了工，替这串在香佩谱里留了头一页。',
      learned: '砂纸由粗到细，逐级修香', master: '先粗后细，急不得。'
    },
    {
      id: 'd9', day: 22, weather: '晴', title: '出师', trigger: 'graduate',
      text: '出师那日没什么仪式。师父把那串头一回做的旧珠还我，颗颗仍留着当年不圆的地方，摸着却比新的还温。七类图鉴翻到底，香料谱满了，香佩谱添了许多页，客人手札里收着各色没说尽的话。我把旧珠搁回案头，与炉里将尽的香作伴。窗外白鹤掠过远山，一缕细烟直上。册子合上时我想，往后要记的日子还长，不急，一串一串慢慢来就是。',
      learned: '七类图鉴翻到底，出师', master: '往后一串串来。'
    }
  ];

  /* ---------------- 成就（十四则） ---------------- */
  var ACHIEVEMENTS = [
    { id: 'a1', name: '初入香阁', text: '师父把竹筛递来，手别急' },
    { id: 'a2', name: '头回过筛', text: '粉细如霜，先记下这一页' },
    { id: 'a3', name: '识香十味', text: '草木认得你了，往后慢慢来' },
    { id: 'a4', name: '水法初成', text: '泥性初知，尚可再匀一匀' },
    { id: 'a5', name: '蜜法解锁', text: '蜜温正好，这一团揉得润' },
    { id: 'a6', name: '入模得圆', text: '珠心稳了，往后力道轻些' },
    { id: 'a7', name: '穿孔居中', text: '眼力是练出来的，慢慢稳住' },
    { id: 'a8', name: '阴干挂起', text: '插板挪进阴凉，交给时间' },
    { id: 'a9', name: '修香见光', text: '砂纸换到细处，光自己来' },
    { id: 'a10', name: '首串成佩', text: '收进香佩谱，头一页留着' },
    { id: 'a11', name: '图鉴开卷', text: '香道图鉴添了新的一页' },
    { id: 'a12', name: '晴窗初成', text: '读帖时正清润，添记一笔' },
    { id: 'a13', name: '来客回话', text: '客人收了香，手札又厚一分' },
    { id: 'a14', name: '出师', text: '师父只说慢些，往后一串串来' }
  ];

  /* ---------------- 评第 ---------------- */
  var GRADES = [
    { key: 'wenrun', word: '温润', min: 90, stars: 3, line: '这一手，稳了', seal: '温润' },
    { key: 'shangke', word: '尚可', min: 70, stars: 2, line: '已成模样，还可再匀', seal: '尚可' },
    { key: 'daishu', word: '待熟', min: 0, stars: 1, line: '慢些，下回便熟了', seal: '待熟' }
  ];

  function gradeOf(score) {
    for (var i = 0; i < GRADES.length; i++) if (score >= GRADES[i].min) return GRADES[i];
    return GRADES[GRADES.length - 1];
  }

  /* ---------------- 天气与纪日 ---------------- */
  var WEATHERS = ['晴', '微阴', '微雨', '窗上有霜'];
  var SEASONS = ['初春', '暮春', '初夏', '盛夏', '初秋', '深秋', '孟冬', '岁末'];

  var AUX = {
    cords: [
      { id: 'soma', name: '素麻', color: '#c9bda0', desc: '温润近米白，最寻常也最服帖' },
      { id: 'zhehong', name: '赭红', color: '#8f3b2c', desc: '沉而不艳，像旧年画的边' },
      { id: 'qinglv', name: '青绿', color: '#5c7565', desc: '远山的颜色，清而安静' }
    ],
    spacers: [
      { id: 'jade', name: '玉珠', color: '#b7c4ae' },
      { id: 'crystal', name: '水晶', color: '#d9e2e3' },
      { id: 'wood', name: '木珠', color: '#8a6a45' }
    ],
    tassels: [
      { id: 'none', name: '无坠' },
      { id: 'liusu', name: '流苏' },
      { id: 'ling', name: '小铃' },
      { id: 'flower', name: '干花' }
    ]
  };

  /* ---------------- 经营：料价、铺子升级、季度剧情 ---------------- */
  var PRICES = {
    lychee: 3, pineshell: 3, pearskin: 3, clove: 5, sandalwood: 7,
    agarwood: 10, mugwort: 3, bagasse: 2, chenpi: 4, mint: 3,
    huoxiang: 9, cangzhu: 10, baizhi: 9, gansong: 11, borneol: 14,
    rosemary: 8, lavender: 9,
    lingling: 20, suhe: 26, anxixiang: 24, doukou: 18, jiangzhen: 28,
    clovebark: 12, whitesandal: 14, hainanjiangzhen: 30, camphor: 16,
    fushen: 8, yejiaoteng: 7, yuanzhi: 7, hehuanpi: 6, zhanguo: 12, ruxiang: 18
  };

  var UPGRADES = [
    {
      id: 'counter', name: '临街柜台', max: 3, costs: [320, 760, 1500],
      desc: '柜台宽一尺，每日能多接一单。', effect: '每日可交付 +1 单'
    },
    {
      id: 'tools', name: '趁手工具', max: 3, costs: [260, 620, 1200],
      desc: '好臼、好筛、好砂纸，手上更稳。', effect: '每道工序评第 +2'
    },
    {
      id: 'drying', name: '晾珠架', max: 2, costs: [220, 520],
      desc: '避光通风的架子，阴干少操一份心。', effect: '阴干工序评第 +4'
    },
    {
      id: 'apprentice', name: '收个伙计', max: 2, costs: [450, 980],
      desc: '有伙计看着火，赶工也拿得出手。', effect: '可赶工，赶工品质 +10'
    },
    {
      id: 'storefront', name: '铺面修缮', max: 2, costs: [520, 1300],
      desc: '门面亮堂，来客的预算也松些。', effect: '客人预算 +8%'
    }
  ];

  var QUARTER_NAMES = ['春', '夏', '秋', '冬'];

  var STORY_EVENTS = [
    {
      id: 'q1d3', quarter: 1, day: 3, who: '阁主', title: '头一笔生意',
      lines: [
        '铺子交到你手上，先别急着做大。',
        '柜上再拨三百文周转，料钱、房租、灯油都在里头。',
        '客人要什么，先听清，再动手。'
      ],
      effect: { money: 300, rep: 2 }
    },
    {
      id: 'q1d8', quarter: 1, day: 8, who: '老周', title: '进阶香材',
      lines: [
        '巷口老周送料来了：藿香、苍术、白芷、甘松，还有龙脑。',
        '这些比寻常草木贵，性子也烈。配得好，客人的银子便肯多出。',
        '老周说，往后每旬来一趟。'
      ],
      effect: { advanced: true, rep: 2 }
    },
    {
      id: 'q1d15', quarter: 1, day: 15, who: '阁主', title: '炼蜜的法子',
      lines: [
        '水法做熟了，今日教你蜜法。',
        '蜜能锁香，也能柔化火气。温蜜要看着火候，稠了便揉不开。',
        '往后和泥有两路，看客人的性子挑。'
      ],
      effect: { honey: true, rep: 3 }
    },
    {
      id: 'q1d30', quarter: 1, day: 30, who: '阁主', title: '季末 · 拜师',
      lines: [
        '一季下来，你已能独自看料、接帖、成佩。',
        '从明日起，随我学修香：砂纸由粗到细，急不得。',
        '铺子也添一套趁手工具罢。'
      ],
      effect: { mentor: true, freeUpgrade: 'tools', money: 200, rep: 5 }
    },
    {
      id: 'q2d4', quarter: 2, day: 4, who: '医者', title: '药庐的帖子',
      lines: [
        '巷口药庐的大夫来了，替夜里难眠的人讨一串安绪香。',
        '他说，清润的路子不对，要沉一沉。',
        '往后这样的客人会多起来。'
      ],
      effect: { guests: ['yizhe'], formulas: ['anwan'], rep: 3, money: 80 }
    },
    {
      id: 'q2d12', quarter: 2, day: 12, who: '老周', title: '稀有古香',
      lines: [
        '老周从山外带回一小包零陵香、苏合香、安息香。',
        '这些料贵，出手也慢；可遇着识货的客人，一串抵半月。',
        '柜上得留些本钱压着。'
      ],
      effect: { rare: true, rep: 4 }
    },
    {
      id: 'q2d22', quarter: 2, day: 22, who: '阁主', title: '旧谱里的方',
      lines: [
        '翻旧谱翻出一张「花蕊夫人」，沉香、栈香并作君臣，檀香乳香为佐，龙脑一点收尾。',
        '暖香最怕腻，那一点凉，是留的透气处。',
        '你如今的手，排得动这张方了。'
      ],
      effect: { formulas: ['huarui'], rep: 2 }
    },
    {
      id: 'q2d30', quarter: 2, day: 30, who: '阁主', title: '季末 · 收伙计',
      lines: [
        '铺子忙起来了，该收个伙计。',
        '有他看火、赶工，你便能腾出手做更细的活。',
        '工钱从账上走，别亏待。'
      ],
      effect: { freeUpgrade: 'apprentice', money: 150, rep: 4 }
    },
    {
      id: 'q3d5', quarter: 3, day: 5, who: '文人', title: '城西雅集',
      lines: [
        '城西教书先生带来一单雅集的活，要十二串清润香佩。',
        '他说，不必浓，翻书时隐隐闻见一点就够。',
        '这单做得好，往后读书人都认得珠事香宜。'
      ],
      effect: { money: 220, rep: 6 }
    },
    {
      id: 'q3d15', quarter: 3, day: 15, who: '阁主', title: '雪中春信',
      lines: [
        '旧谱上还有一张「雪中春信」，沉、丁、檀、降，加一点樟脑。',
        '份数重，讲究多，是给懂香的人做的。',
        '你若排得出，便算入了门。'
      ],
      effect: { formulas: ['xuezhong'], rep: 3 }
    },
    {
      id: 'q3d30', quarter: 3, day: 30, who: '隐士', title: '山居客下山',
      lines: [
        '山居客下山一趟，只求一缕不肯凑近人的香。',
        '他说，降真香那点凉，像雪后松下的气味。',
        '往后山里若有稀料，他会带来。'
      ],
      effect: { guests: ['yinshi'], formulas: ['shanyin'], rep: 5, money: 120 }
    },
    {
      id: 'q4d10', quarter: 4, day: 10, who: '阁主', title: '年关',
      lines: [
        '年关将近，账要清，料要盘，欠的人情也要还。',
        '铺子能做到今日，靠的不是一味好香，是每笔账都算得清。',
        '撑过这一季，便算真正立住了。'
      ],
      effect: { money: 260, rep: 4 }
    },
    {
      id: 'q4d20', quarter: 4, day: 20, who: '阁主', title: '出师',
      lines: [
        '你的手已经稳了，眼也够用了。',
        '往后的方子，不必都照旧谱；君臣佐使，你自己排。',
        '铺子是你的了。'
      ],
      effect: { mentor: true, money: 300, rep: 6 }
    },
    {
      id: 'q4d30', quarter: 4, day: 30, who: '旁白', title: '一年',
      lines: [
        '一年过去，柜上的抽屉一格格满了。',
        '香料谱、香方谱、香佩谱、客人手札，都添了厚厚一叠。',
        '明年春天，巷口还会有卖花的走过。'
      ],
      effect: { money: 500, rep: 8 }
    }
  ];

  /* ---------------- 输出 ---------------- */
  global.ZXData = {
    HERBS: HERBS,
    ANCIENT_HERBS: ANCIENT_HERBS,
    FORMULAS: FORMULAS,
    STEPS: STEPS,
    CULTURE: CULTURE,
    GUESTS: GUESTS,
    LEVELS: LEVELS,
    STORY_DIARY: STORY_DIARY,
    ACHIEVEMENTS: ACHIEVEMENTS,
    GRADES: GRADES,
    WEATHERS: WEATHERS,
    SEASONS: SEASONS,
    AUX: AUX,
    PRICES: PRICES,
    UPGRADES: UPGRADES,
    QUARTER_NAMES: QUARTER_NAMES,
    STORY_EVENTS: STORY_EVENTS,
    findHerb: findHerb,
    gradeOf: gradeOf,
    xpForLevel: xpForLevel,
    herbById: function (id) {
      for (var i = 0; i < HERBS.length; i++) if (HERBS[i].id === id) return HERBS[i];
      for (var j = 0; j < ANCIENT_HERBS.length; j++) if (ANCIENT_HERBS[j].id === id) return ANCIENT_HERBS[j];
      return null;
    },
    formulaById: function (id) {
      for (var i = 0; i < FORMULAS.length; i++) if (FORMULAS[i].id === id) return FORMULAS[i];
      return null;
    },
    stepById: function (id) {
      for (var i = 0; i < STEPS.length; i++) if (STEPS[i].id === id) return STEPS[i];
      return null;
    },
    guestById: function (id) {
      for (var i = 0; i < GUESTS.length; i++) if (GUESTS[i].id === id) return GUESTS[i];
      return null;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
