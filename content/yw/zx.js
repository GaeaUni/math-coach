// 语文 · 字形（新版全集，不分年级）：形近字、同音字、错别字、部首查字法、笔顺笔画、字的结构。
import { cover, pickOne } from './kit.js';
import { zixing } from './data/zibiao.js';
import XJ1 from './data/zx-xingjin-1.js';
import XJ2 from './data/zx-xingjin-2.js';
import TY from './data/zx-tongyin.js';
import CB from './data/zx-cuobie.js';
import BS, { RAD_INFO } from './data/zx-bushou.js';
import BISHUN from './data/zx-bishun.js';
import JG from './data/zx-jiegou.js';

const UNIT = '字形';
const blank = (s) => s.replace(/\{.\}/, '{0}');
const plain = (s) => s.replace(/\{(.)\}/, '$1');
const quote = (arr) => arr.map((x) => `「${x}」`).join('');

function fillOpts(r, value, prefer = [], pool = [], k = 4) {
  const out = [value];
  for (const x of [...prefer, ...r.shuffle(pool)]) {
    if (out.length >= k) break;
    if (x && !out.includes(x)) out.push(x);
  }
  return r.shuffle(out);
}

// ---------- 1. 形近字 ----------
const XJ_ITEMS = [...XJ1, ...XJ2].flatMap(([grp, why, list]) => {
  const chars = [...grp];
  return list.map(([ans, sent]) => ({ ans, sent, chars, why }));
});

const xingjinSkill = cover({
  id: 'yw-zx-xingjin',
  unit: UNIT,
  name: '形近字辨一辨',
  level: 2,
  tip: '形近字先找不同的偏旁或笔画，再结合句子意思选字',
  lesson: {
    title: '形近字「看偏旁、想意思」法',
    body: [
      '形近字长得像双胞胎，光死记硬背很容易搞混。最管用的办法是**先找不同处，再看偏旁想意思**。',
      '辨字三步走：\n1. **找不同**：圈出两个字不一样的地方（常常是偏旁或某一笔）；\n2. **想偏旁**：汉字的偏旁大多提示字的意思；\n3. **放句中**：把字代进句子里读一读，看意思合不合适。',
      { pre: '四上高频形近字对比：\n暮（日字底，傍晚日落：暮江吟） ｜ 幕（巾字底，布幕：开幕） ｜ 墓（土字底：坟墓）\n辨（中间两点撇，分辨清楚）     ｜ 辩（中间讠，用语言辩论） ｜ 瓣（中间瓜，花瓣）\n灌（氵，引水浇田：灌溉）       ｜ 罐（缶，装东西的瓦罐）\n厉（厂里万，严厉、再接再厉）   ｜ 历（厂里力，历史、日历）\n既（已经：既然、既来之）       ｜ 即（立刻：立即、即使）' },
      '举个例子：「辨、辩、瓣」左右两边都一样，区别全在中间——用语言争论选言字旁的「辩」，花瓜分瓣选瓜字的「瓣」，用心分辨是非选「辨」。',
      '⚠️ 避坑提醒：遇到只差一笔的形近字（如「休/体」「拨/拔」「竞/竟」「耍/要」），先在心里默写一遍，把多一横或少一点的位置盯牢再选！',
    ],
  },
  items: XJ_ITEMS,
  genItem(r, it) {
    const others = r.sample(it.chars.filter((c) => c !== it.ans), Math.min(3, it.chars.length - 1));
    const d = others[0];
    return {
      q: `选字填空：\n${blank(it.sent)}`,
      answer: [pickOne(r, [it.ans, ...others])],
      steps: [
        `${quote([it.ans, ...others])}字形相近，先看偏旁或笔画有什么不同`,
        `「${it.ans}」${it.why[it.ans]}`,
        `「${d}」${it.why[d]}，放在句中意思不对`,
        `所以填「${it.ans}」：${plain(it.sent)}`,
      ],
      hint: '先读懂整句话的意思，再看看哪个字的偏旁或字形和句意对得上',
    };
  },
});

// ---------- 2. 同音字 ----------
const TY_ITEMS = TY.flatMap(([py, grp, why, list]) => {
  const chars = [...grp];
  return list.map(([ans, sent]) => ({ py, ans, sent, chars, why }));
});

const tongyinSkill = cover({
  id: 'yw-zx-tongyin',
  unit: UNIT,
  name: '同音字选一选',
  level: 2,
  tip: '同音字读音相同，要放进句子里想词义，再看偏旁定字形',
  lesson: {
    title: '同音字「语境代入」法',
    body: [
      '同音字读起来一模一样，光靠耳朵听肯定分不清。解决同音字，秘诀就是**放进词语和句子里想意思，再靠偏旁定字形**。',
      '做题三步走：\n1. **读懂句意**：看看横线处想表达什么意思；\n2. **拆词组词**：想想每个备选字平时常组什么词（比如「座」是座位，「坐」是坐下）；\n3. **看偏旁定字**：用字义和偏旁做最后确认。',
      { pre: '小学高频同音字速查：\n座（名词，地方/量词：座位、一座山） ｜ 坐（动词，动作：坐下、乘坐）\n在（表示位置/正在：在家、正在）     ｜ 再（表示又一次：再见、再接再厉）\n带（携带、带领：皮带、带领）        ｜ 戴（穿戴在头面手上：戴帽子、爱戴）\n作（动作、工作：作业、作文）        ｜ 做（制造、干活：做事、做饭）\n纪（纪念、纪律、世纪）              ｜ 记（记住、记录、日记）\n幕（大幕、开幕）                    ｜ 暮（日落：暮色、朝朝暮暮）' },
      '举个四上例子：「西门豹发动百姓开凿渠道，引水灌**溉**」说的是浇水，所以选三点水的「溉」；「同学们**专**心听讲」和「一**砖**一瓦」同音，石字旁的「砖」才指砖头。',
      '⚠️ 避坑提醒：不要看选项顺眼就选！把选好的字放回原句默读一遍，问自己：**这个字本身的偏旁和意思，跟这句话搭不搭？**',
    ],
  },
  items: TY_ITEMS,
  genItem(r, it) {
    const others = r.sample(it.chars.filter((c) => c !== it.ans), Math.min(3, it.chars.length - 1));
    const d = others[0];
    return {
      q: `选字填空：\n${blank(it.sent)}`,
      answer: [pickOne(r, [it.ans, ...others])],
      steps: [
        `${quote([it.ans, ...others])}都读 ${it.py}，读音一样，要按词义分辨`,
        `「${it.ans}」${it.why[it.ans]}`,
        `「${d}」${it.why[d]}，放进这句话里意思不通`,
        `所以填「${it.ans}」：${plain(it.sent)}`,
      ],
      hint: '读音相同，想想横线处该用哪个词，看看偏旁来选字',
    };
  },
});

// ---------- 3. 错别字 ----------
const cuobieSkill = cover({
  id: 'yw-zx-cuobie',
  unit: UNIT,
  name: '找错别字并改正',
  level: 2,
  tip: '逐词细读句子，重点检查同音字、形近字和易错偏旁笔画',
  lesson: {
    title: '找错别字「四查法」',
    body: [
      '句子里藏着一个错别字，粗看好像都认识，一不留神就滑过去了。用**「四查法」**逐词扫描，错别字立刻现形！',
      { pre: '找错别字「四查法」：\n一查偏旁  ：偏旁写串了（如「拔草」写成「拨草」、「篮球」写成「蓝球」）\n二查多笔少笔：漏点多撇（如「默」右边是犬不能少点、「燃」左上火字旁与右上一点不能漏）\n三查同音字：读音一样但意思不对（如「再见」写成「在见」、「座位」写成「做位」）\n四查成语本义：成语里的字按原意写（如「迫不及待」不是「急」、「提心吊胆」不是「掉」）' },
      '做题时**用手指着每个词语慢读**，特别留意四字成语和常见动词、名词搭配。比如「山崩地裂」「随遇而安」「奔流不息」，每个字都要和意思对得上。',
      '举个四上高频坑：「**鼓**舞」右边是「支」不是反文旁；「**拳**头」下面是「手」不是「大」；「精卫**衔**微木」中间是金字旁「钅」不是单人旁。',
      '⚠️ 避坑提醒：选择题里常有 3 个本来就写对的字来迷惑你！一定要先确认「原句里那个字确实错了」，千万别把对的字改错。',
    ],
  },
  items: CB,
  genItem(r, it) {
    if (!Array.isArray(it)) {
      return {
        q: it.q,
        answer: [pickOne(r, it.opts)],
        steps: [
          '这是小学最容易写错的字，写的时候要记准关键偏旁和笔画细节',
          it.why,
          `所以正确答案是：${it.opts[0]}`,
        ],
        hint: '在心里把要写的字一笔一笔写一遍，注意偏旁有没有多点或少点',
      };
    }
    const [sent, wrong, right, ds, why] = it;
    const ansOpt = `「${wrong}」改为「${right}」`;
    const distOpts = ds.map(([a, b]) => `「${a}」改为「${b}」`);
    const fixed = sent.replace(wrong, right);
    return {
      q: `下面这句话里有一个错别字，找出来并改正：\n${sent}`,
      answer: [pickOne(r, [ansOpt, ...distOpts])],
      steps: [
        '逐词检查句子，重点排查容易混淆的同音字和形近字',
        why,
        `其余选项里原来的字在句中都是正确的，不能乱改`,
        `正确句子：${fixed}`,
      ],
      hint: '把整句话慢慢读一遍，看看哪个字的意思和词语搭配对不上',
    };
  },
});

// ---------- 4. 部首查字法 ----------
const LOOK_RAD = [
  ['氵', '冫', '讠'], ['扌', '木', '犭', '彳'], ['衤', '礻'], ['亻', '彳'], ['忄', '亻', '扌'],
  ['艹', '宀', '穴'], ['广', '厂', '疒', '尸'], ['门', '囗'], ['日', '目', '月'],
  ['土', '王', '石'], ['纟', '钅', '饣'], ['走', '足', '辶'], ['山', '巾', '弓'], ['火', '米', '禾'],
];
const SIDE_POOL = ['氵', '冫', '扌', '木', '亻', '彳', '忄', '讠', '艹', '宀', '穴', '广', '厂', '疒', '衤', '礻', '纟', '钅', '犭', '辶', '阝', '口', '土', '日', '月', '石', '目', '王', '贝', '马'];

function radDistractors(r, bs, ch) {
  const zx = zixing(ch);
  const avoid = new Set([bs, ...(zx && zx.parts ? zx.parts : [])]);
  const near = [...new Set(LOOK_RAD.filter((g) => g.includes(bs)).flat())].filter((x) => !avoid.has(x) && RAD_INFO[x]);
  const rest = SIDE_POOL.filter((x) => !avoid.has(x) && !near.includes(x) && RAD_INFO[x]);
  return fillOpts(r, bs, r.shuffle(near).slice(0, 3), rest, 4);
}

const bushouSkill = cover({
  id: 'yw-zx-bushou',
  unit: UNIT,
  name: '部首查字法',
  level: 2,
  tip: '先找准部首，再数整个字的总画数，减去部首画数就是除部首外的画数',
  lesson: {
    title: '部首查字法口诀与两步算画',
    body: [
      '遇到**不认识、不知道怎么读**的生字，就要用「部首查字法」。只要两步：**先定准部首，再数除部首外还有几画**。',
      { pre: '部首查字法速记口诀：\n左右结构查左边，上下结构查上边（如 河→氵、花→艹）；\n外框结构查外框（如 园→囗、床→广、病→疒、远→辶）；\n两边都是部首时，先左后右、先上后下、先外后内；\n实在找不出偏旁的独体字，直接查【第一笔（起笔）】（如 门/长/严/乃）。' },
      '**算「除部首外几画」不出错公式**：先数清整个字的总画数，再减去部首的画数。或者把部首盖住，一笔一笔把剩下的部件数清楚！',
      { pre: '最易数错画数的常用部首：\n2 画：讠、冫、亻、刂、力、又、厂、阝（左耳/右耳旁）\n3 画：氵、扌、艹、宀、广、辶（走之底 3 画！）、彳、忄、山、土、口\n4 画：木、火、日、月、心、王、手、方、户、礻（示字旁 4 画！）\n5 画：衤（衣字旁 5 画！）、穴、石、目、禾、立、白、疒' },
      '举个例子：查「**葡**」，上下结构先查草字头「艹」（3 画），整个字 12 画，除部首外还有 12 − 3 = 9 画。再如「**道**」，半包围查走之底「辶」（3 画），里面「首」9 画，除部首外 9 画。',
      '⚠️ 避坑提醒：两大高危失分点——① 把「礻」（4 画）和「衤」（5 画）、「辶」（3 画）的画数记错；② 题目问「除部首外几画」，却不小心选成了整个字的总画数！',
    ],
  },
  items: BS,
  genItem(r, it) {
    const [, bsName] = RAD_INFO[it.bs];
    const bsOpts = radDistractors(r, it.bs, it.ch);
    const nearNums = r.shuffle([it.rest - 2, it.rest - 1, it.rest + 1, it.rest + 2].filter((x) => x >= 1 && x !== it.total));
    const numSet = [it.rest];
    if (it.total !== it.rest && r.chance(0.6)) numSet.push(it.total);
    for (const n of nearNums) {
      if (numSet.length >= 4) break;
      if (!numSet.includes(n)) numSet.push(n);
    }
    const numOpts = numSet.sort((a, b) => a - b).map((n) => `${n} 画`);
    return {
      q: `用部首查字法查「${it.ch}」：\n先查部首 {0}，再查除部首外 {1}`,
      answer: [
        { kind: 'choice', options: bsOpts, value: it.bs },
        { kind: 'choice', options: numOpts, value: `${it.rest} 画` },
      ],
      steps: [
        `「${it.ch}」的部首是「${it.bs}」（${bsName}），部首共 ${it.bsN} 画`,
        `「${it.ch}」整个字一共 ${it.total} 画`,
        `除部首外还有：${it.total} − ${it.bsN} = ${it.rest} 画`,
      ],
      hint: `先认出「${it.ch}」的部首，再把总笔画数减去部首的笔画数`,
    };
  },
});

// ---------- 5. 笔顺笔画 ----------
const numbered = (seq) => seq.map((s, i) => `${i + 1}.${s}`).join(' ');

const bishunSkill = cover({
  id: 'yw-zx-bishun',
  unit: UNIT,
  name: '易错笔顺和笔画',
  level: 2,
  tip: '按规范笔顺在心里一笔一笔写，折笔、钩笔一笔写成只算一画',
  lesson: {
    title: '易错笔顺规则与数笔画秘诀',
    body: [
      '写字笔顺不对，既容易多笔少笔，考试问「第几笔是什么」也容易丢分。牢记**七条基本笔顺规则**和几个特例字，就能一笔不差！',
      { pre: '汉字笔顺核心规则：\n1. 先横后竖（十、干）          2. 先撇后捺（人、八、木）\n3. 从上到下（三、花）          4. 从左到右（林、明）\n5. 先外后内（月、同、风）      6. 先外后内再封口（国、园、回）\n7. 先中间后两边（小、水、山、办）\n\n【特殊包围口诀】\n左下包围（辶、廴）：先里后外（如 过、建、延，走之底和建之旁最后写！）\n右上包围（广、厂、疒、尸）：先外后里（如 病、床、原）' },
      '**数笔画一条铁律**：只要笔尖不离开纸面，**拐再多弯也只算一画**！比如「横折钩」「竖弯钩」「横折折撇」「竖折折钩」都只算 1 画，千万别拆成两三画数。',
      { pre: '小学高频易错笔顺红榜：\n火：点、撇、撇、捺（先两点，再中间「人」）\n方：点、横、横折钩、撇（先横折钩，最后撇）\n长：撇、横、竖提、捺（第 1 笔是撇！）\n比：横、竖提、撇、竖弯钩（右边先撇后竖弯钩）\n万：横、横折钩、撇（先横折钩，最后撇）\n乃：横折折折钩、撇（第 1 笔是拐弯大钩！）\n贯：上面先写竖折，再横折、竖、横（共 8 画）' },
      '做题时别光靠眼睛盯，**伸出手指在桌上或空中按规范笔顺写一遍**，一边写一边小声报笔画名和序号，准确率能翻倍。',
      '⚠️ 避坑提醒：「九」先撇后横折弯钩、「力」先横折钩后撇、「区/医/巨」最后一笔才是竖折——这些特例字最爱考，错一次就记进心里！',
    ],
  },
  items: BISHUN,
  genItem(r, it) {
    if (it.ask === 'count') {
      const cands = [it.total - 2, it.total - 1, it.total + 1, it.total + 2].filter((x) => x >= 1);
      const opts = [it.total, ...r.sample(cands, 3)].sort((a, b) => a - b).map((x) => `${x} 画`);
      return {
        q: `「${it.ch}」一共有几画？`,
        answer: [{ kind: 'choice', options: opts, value: `${it.total} 画` }],
        steps: [
          `按规范笔顺一笔一笔数：${numbered(it.seq)}`,
          it.why,
          `所以「${it.ch}」一共 ${it.total} 画`,
        ],
        hint: '拐弯的笔画（如横折钩、竖折折钩、横折折撇）一笔写成，只算一画',
      };
    }
    return {
      q: `按规范笔顺写「${it.ch}」，第 ${it.n} 笔是什么笔画？`,
      answer: [pickOne(r, [it.ans, ...it.ds])],
      steps: [
        `「${it.ch}」的规范笔顺：${numbered(it.seq)}`,
        it.why,
        `数到第 ${it.n} 笔，是「${it.ans}」`,
      ],
      hint: it.n === 1 ? `想想写「${it.ch}」时，落笔第一画先写什么` : `把「${it.ch}」从第 1 笔开始在心里慢慢写一遍，数到第 ${it.n} 笔`,
    };
  },
});

// ---------- 6. 字的结构 ----------
const ALL_JG = ['独体结构', '左右结构', '上下结构', '左中右结构', '上中下结构', '半包围结构', '全包围结构'];
const JG_CONF = {
  独体结构: ['左右结构', '上下结构', '半包围结构'],
  左右结构: ['左中右结构', '上下结构', '半包围结构'],
  上下结构: ['上中下结构', '左右结构', '半包围结构'],
  左中右结构: ['左右结构', '上中下结构', '半包围结构'],
  上中下结构: ['上下结构', '左中右结构', '半包围结构'],
  半包围结构: ['全包围结构', '左右结构', '上下结构'],
  全包围结构: ['半包围结构', '独体结构', '上下结构'],
};

const jiegouSkill = cover({
  id: 'yw-zx-jiegou',
  unit: UNIT,
  name: '汉字的结构',
  level: 1,
  tip: '先看字能不能拆成几部分，再看是左右、上下、左中右、上中下，还是包围结构',
  lesson: {
    title: '七大汉字结构速记表',
    body: [
      '看清汉字的结构，不仅能把字写得端正漂亮，还能帮我们快速找到部首。小学阶段一共有**七种常见结构**，先看「能不能拆」，再看「怎么摆」。',
      { pre: '七大汉字结构速查表：\n1. 独体结构  ：拆不开的单个整体（如 日、月、水、火、木、手、心）\n2. 左右结构  ：分成左、右两块（如 河、明、好、观、潮）\n3. 上下结构  ：分成上、下两块（如 花、思、星、暮、翠）\n4. 左中右结构：左、中、右并排三块（如 树、班、做、衔、街）\n5. 上中下结构：上、中、下叠成三层（如 高、意、草、莫、翼）\n6. 半包围结构：外框包住两面或三面（如 过、建、病、床、同、风、区、凶）\n7. 全包围结构：大口框「囗」四面全包住（如 国、园、团、围、圆、图）' },
      '判断两步法：\n1. 先问：**能不能拆成独立部件？**拆不开就是「独体结构」；\n2. 再看：**部件怎么排列？**并排两块是左右/上下，三块是左中右/上中下；有外框包着里面，包四面是全包围，包两三面是半包围。',
      '举个容易搞混的例子：「**衔**」「**树**」「**斑**」要分成三部分看，都是左中右结构；「**问**」「**闪**」「**同**」虽然看着像框住，但底下是敞开的，所以是半包围结构，不是全包围！',
      '⚠️ 避坑提醒：只有外面是四面封死的「囗」（如国、圆、困、四）才是**全包围结构**；走之底（远）、广字头（床）、病字头（痛）、门字框（间）统统都是**半包围结构**。',
    ],
  },
  items: JG,
  genItem(r, [ch, kind, detail]) {
    const opts = fillOpts(r, kind, JG_CONF[kind] || [], ALL_JG, 4);
    return {
      q: `「${ch}」是什么结构的字？`,
      answer: [{ kind: 'choice', options: opts, value: kind }],
      steps: [
        '判断字的结构：先看能不能拆开，再看部件怎么排列、有没有外框包住里面',
        detail,
        `所以「${ch}」是${kind}`,
      ],
      hint: `观察「${ch}」能分成几个独立部分，以及它们之间的位置关系`,
    };
  },
});

export default [xingjinSkill, tongyinSkill, cuobieSkill, bushouSkill, bishunSkill, jiegouSkill];
