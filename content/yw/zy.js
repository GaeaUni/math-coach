// 语文 · 字音（新版全集，不分年级）：一上～四上课本的多音字、易读错的字、拼音规则、音序和音节查字典。
import { cover, pickOne } from './kit.js';
import { SYL } from './data/pinyin-syl.js';
import DY1 from './data/zy-duoyin-1.js';
import DY2 from './data/zy-duoyin-2.js';
import YIDU from './data/zy-yidu.js';
import GUIZE from './data/zy-guize.js';
import YINXU from './data/zy-yinxu.js';

const UNIT = '字音';
const boldAt = (s) => s.replace(/\{(.)\}/, '**$1**');
const plainAt = (s) => s.replace(/\{(.)\}/, '$1');
const charAt = (s) => s.match(/\{(.)\}/)[1];

// ---------- 1. 多音字 ----------
const DUOYIN_ITEMS = [...DY1, ...DY2].flatMap(([ch, why, list]) =>
  list.map(([py, word, sent]) => ({ ch, py, word, sent, why, allPys: Object.keys(why), list })),
);

const duoyinSkill = cover({
  id: 'yw-zy-duoyin',
  unit: UNIT,
  name: '多音字选读音',
  level: 2,
  tip: '多音字据义定音：先读整句话，想清加点字在这里是什么意思，再选读音',
  lesson: {
    title: '多音字「据义定音」法',
    body: [
      '多音字最怕靠感觉瞎蒙。记住一条总规律：**读音跟着意思走**，这就叫「据义定音」——先搞懂这个字在句子里是什么意思，读音自然就定下来了。',
      '做题三步走：\n1. **读整句**：先通读句子，弄明白话在讲什么事；\n2. **看搭档**：看清加点字和谁组成词语（如「联系」还是「系鞋带」）；\n3. **定读音**：按意思挑读音，放回句子里读一读顺不顺。',
      { pre: '四上高频多音字速记：\n系  xì（关系、联系）        ｜  jì（系鞋带、系扣子，打结）\n露  lù（露水、暴露，书面语）｜  lòu（露面、露马脚，口语动作）\n降  jiàng（降落、下降）     ｜  xiáng（投降、降服）\n曲  qū（弯曲、曲折）        ｜  qǔ（歌曲、乐曲）\n塞  sài（出塞、边塞）       ｜  sāi（塞住） ｜ sè（堵塞）\n宁  níng（安宁、宁静）      ｜  nìng（宁可、宁愿）' },
      '举个四上例子：「他弯腰**系**好鞋带」说的是打结的动作，读 jì；「我们保持联**系**」说的是关联，读 xì。再如「露」：天上的露珠、暴露读 lù，平时说话里「露一手」「露脸」读 lòu。',
      '⚠️ 避坑提醒：千万别把**词性或场合**混了！遇到拿不准的多音字，试着用自己最熟的那个词对比一下（比如想起《出塞》读 sài，就不会和「塞东西」的 sāi 搞混）。',
    ],
  },
  items: DUOYIN_ITEMS,
  genItem(r, it) {
    const others = it.allPys.filter((p) => p !== it.py);
    const otherSteps = others.map((p) => {
      const ex = it.list.find(([x]) => x === p);
      return `读 ${p}：${it.why[p]}${ex ? `（如「${ex[1]}」）` : ''}`;
    });
    return {
      q: `给句子里加点的字选正确的读音：\n${boldAt(it.sent)}`,
      answer: [pickOne(r, [it.py, ...others])],
      steps: [
        `「${it.ch}」是多音字，读音跟着意思走`,
        `读 ${it.py}：${it.why[it.py]}`,
        ...otherSteps,
        `对照意思，句子里的「${it.word}」读 ${it.py}`,
      ],
      hint: `先读懂句子，想一想「${it.word}」里的「${it.ch}」是什么意思`,
    };
  },
});

// ---------- 2. 易读错的字 ----------
const YIDU_METHOD = {
  平翘舌: '分平翘舌：z c s 舌尖平伸，zh ch sh 舌尖翘起',
  前后鼻音: '分前后鼻音：前鼻音收尾是 n，后鼻音收尾是 ng',
  'n/l 边鼻音': '分清鼻音 n 和边音 l：读 n 气流从鼻腔出，读 l 气流从舌头两边出',
  轻声: '轻声读得又轻又短，拼音不标声调符号',
  变调: '「一」「不」在第四声前面常变读第二声，「一」在一二三声前变读第四声',
  形声字误读: '易读错的形声字不要只读半边，要按词典标准读音记牢',
  易错声调: '先读准字音，再分辨第一、二、三、四声，别跟着口语习惯读错',
};

const yiduSkill = cover({
  id: 'yw-zy-yidu',
  unit: UNIT,
  name: '易读错的字',
  level: 2,
  tip: '分清平翘舌、前后鼻音、n/l、轻声和变调，形声字别只读半边',
  lesson: {
    title: '易读错字音辨析窍门',
    body: [
      '很多字我们天天见，却常常因为受方言影响或「读半边」而念错。小学最常考的读音陷阱，集中在这**五类**里。',
      { pre: '五大易错字音辨析表：\n1. 平翘舌  ：z c s 舌尖放平（如 祖 zǔ、髓 suǐ）；zh ch sh 舌尖翘起（如 质 zhì）\n2. 前后鼻音：前鼻音收尾 -n 嘴略扁（如 氛 fēn）；后鼻音收尾 -ng 鼻腔响（如 宁 níng）\n3. 边音鼻音：n 气流从鼻子出（如 怒 nù）；l 气流从舌头两边出（如 露 lù）\n4. 轻声词  ：叠词后字、助词、部分双音词读得又轻又短，不标调（如 葡萄 pú tao、玻璃 bō li）\n5. 「一、不」变调：「一、不」在第四声前变第二声；「一」在一二三声前变第四声' },
      '**「一、不」变调口诀**：单读或放末尾读本调，第四声前变二声（如「一个」「不要」）；「一」在一二三声前变四声（如「一天」「一年」「一起」）；夹在词中间常读轻声（如「看一看」「去不去」）。',
      '**最容易踩的大坑——形声字误读**：很多形声字不能只读半边！比如四上课文《西门豹治邺》里的「灌**溉**」读 gài，不能按右边的「既」读；《精卫填海》里的「**溺**而不返」读 nì，不能按右边的「弱」读。',
      '**声调也要查仔细**：比如「友**谊**」读 yì（四声），「气**氛**」读 fēn（一声），「比**较**」读 jiào（四声），「**符**合」读 fú（二声）。',
      '⚠️ 避坑提醒：做题时小声慢读一遍，专门留心**舌头平还是翘、尾音是 n 还是 ng、声调是几声**，错过的字多读三遍记牢。',
    ],
  },
  items: YIDU,
  genItem(r, it) {
    if (!Array.isArray(it)) {
      return {
        q: it.q,
        answer: [pickOne(r, it.opts)],
        steps: [
          '儿化词里的「儿」不单独成一个音节，要和前一个字合起来卷舌读',
          it.why,
          `所以选「${it.opts[0]}」`,
        ],
        hint: '把每个词自然地读两遍，听听哪个「儿」是和前一个字连在一起卷舌的',
      };
    }
    const [sent, ans, ds, tag, why] = it;
    const ch = charAt(sent);
    const isBiandiao = tag === '变调';
    return {
      q: isBiandiao ? boldAt(sent) : `给句子里加点的字选正确的读音：\n${boldAt(sent)}`,
      answer: [pickOne(r, [ans, ...ds])],
      steps: [
        YIDU_METHOD[tag] || '易读错的字要按规范读音记牢',
        why,
        `所以加点的「${ch}」选 ${ans}`,
      ],
      hint: isBiandiao ? '看看加点字后面紧跟着的字是第几声' : `把「${plainAt(sent)}」轻声读一遍，注意声母、韵母和声调`,
    };
  },
});

// ---------- 3. 拼音规则 ----------
const GUIZE_METHOD = {
  标调规则: '标调口诀：有 a 不放过，没 a 找 o e，i u 并列标在后',
  'ü 的规则': '小 ü 见了 j q x y 要去掉两点；和 n、l 相拼时两点不能去',
  整体认读音节: '整体认读音节 16 个：zhi chi shi ri zi ci si yi wu yu ye yue yuan yin yun ying',
  三拼音节: '三拼音节由「声母 + 介母（i/u/ü）+ 韵母」三部分组成',
  隔音符号: 'a、o、e 开头的音节接在其他音节后面且界限易混时，要用隔音符号「\'」隔开',
  字母表: '汉语拼音字母表：A B C D E F G，H I J K L M N，O P Q，R S T，U V W，X Y Z',
};

const GUIZE_HINT = {
  标调规则: '默念标调口诀：有 a 不放过，没 a 找 o e，i u 并列标在后',
  'ü 的规则': '想一想：小 ü 见了哪几个声母才去掉两点？见了 n、l 呢？',
  整体认读音节: '背一背 16 个整体认读音节，分清哪些直接读、哪些要拼读',
  三拼音节: '看看声母和韵母之间有没有夹着介母 i、u 或 ü',
  隔音符号: '看后面那个音节是不是以 a、o、e 开头，连写后界限会不会混淆',
  字母表: '在心里默唱一遍汉语拼音字母歌，核对大小写和先后顺序',
};

const guizeSkill = cover({
  id: 'yw-zy-guize',
  unit: UNIT,
  name: '拼音规则全掌握',
  level: 1,
  tip: '熟记标调口诀、ü 去两点、16 个整体认读音节、三拼音节、隔音符号和字母表',
  lesson: {
    title: '拼音标调、ü 去两点与整体认读速记',
    body: [
      '拼音规则看着零碎，其实只要背熟**三张小卡片**（标调口诀、小 ü 规则、16 个整体认读音节），所有基础题都能稳稳拿分。',
      { pre: '【标调口诀】\n有 a 不放过，没 a 找 o e，\ni u 并列标在后，单个韵母不用说。\n例：guī（标在 i 上）、shuǐ（标在 i 上）、liú（标在 u 上）、qiú（标在 u 上）\n\n【小 ü 去两点】\n小 ü 见了 j q x y，擦掉眼泪笑嘻嘻（去两点：ju qu xu yu）；\n小 ü 见了 n 和 l，两点绝对不能省（保留两点：nǚ、lǜ）。' },
      { pre: '【16 个整体认读音节（直接读，不拼读）】\n翘舌 4 个：zhi  chi  shi  ri\n平舌 3 个：zi   ci   si\n大 y/w 类：yi   wu   yu   ye   yue   yuan   yin   yun   ying' },
      '**三拼音节怎么认**：由「声母 + 介母（i、u 或 ü）+ 韵母」三部分连读而成，例如 guā（g-u-ā）、jiā（j-i-ā）、quán（q-ü-án）。注意：整体认读音节（如 yuan、yue）不算三拼音节！',
      '**隔音符号怎么用**：当 a、o、e 开头的音节紧跟在另一个音节后面、连写容易读串时，中间加隔音符号「\'」，比如 pí\'ǎo（皮袄，防止看成 piǎo）、xī\'ān（西安，防止看成 xiān）。',
      '⚠️ 避坑提醒：标调给 i 戴帽子时，**i 上面的点要去掉**；声调永远标在韵母上，绝不标在声母上。',
    ],
  },
  items: GUIZE,
  genItem(r, [q, opts, tag, why]) {
    return {
      q,
      answer: [pickOne(r, opts)],
      steps: [GUIZE_METHOD[tag], why, `所以选：${opts[0]}`],
      hint: GUIZE_HINT[tag],
    };
  },
});

// ---------- 4. 音序 / 音节查字典 ----------
const INI = ['zh', 'ch', 'sh', 'b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h', 'j', 'q', 'x', 'r', 'z', 'c', 's', 'y', 'w'];
const SM_CONF = {
  b: ['p', 'd'], p: ['b', 'f'], m: ['n', 'b'], f: ['h', 'p'], d: ['t', 'b'], t: ['d', 'l'],
  n: ['l', 'm'], l: ['n', 'r'], g: ['k', 'h'], k: ['g', 'h'], h: ['f', 'k'],
  j: ['q', 'x'], q: ['j', 'x'], x: ['q', 'j'],
  zh: ['z', 'ch'], ch: ['c', 'zh'], sh: ['s', 'ch'], r: ['l', 'y'],
  z: ['zh', 'c'], c: ['ch', 'z'], s: ['sh', 'c'], y: ['w', 'l'], w: ['y', 'f'],
};
const YM_CONF = {
  a: ['o', 'e', 'ai'], o: ['e', 'uo', 'ou'], e: ['o', 'ei', 'en'], i: ['u', 'ü', 'ie'], u: ['ü', 'o', 'ou'], ü: ['u', 'i'],
  ai: ['ei', 'ao', 'an'], ei: ['ai', 'ui', 'en'], ui: ['iu', 'ei', 'un'], ao: ['ou', 'iao', 'ai'], ou: ['ao', 'iu', 'uo'], iu: ['ui', 'ou', 'iao'],
  ie: ['üe', 'ei', 'ia'], üe: ['ie', 'ue'], er: ['e', 'en'],
  an: ['ang', 'en', 'ai'], en: ['eng', 'an', 'in'], in: ['ing', 'en', 'un'], un: ['ong', 'en', 'in'],
  ang: ['an', 'eng', 'ong'], eng: ['en', 'ang', 'ing'], ing: ['in', 'eng', 'ong'], ong: ['un', 'eng', 'ang'],
  ia: ['ua', 'ie', 'iao'], ua: ['ia', 'uo', 'uai'], uo: ['ou', 'o', 'ua'], iao: ['ao', 'iu', 'ian'],
  ian: ['iang', 'an', 'in'], iang: ['ian', 'ang', 'ing'], uan: ['uang', 'an', 'un'], uang: ['uan', 'ang', 'ong'], uai: ['ai', 'ui', 'uan'],
  ue: ['ie', 'uo', 'un'], iong: ['ing', 'ong', 'un'],
};
const ALPHA = [...'ABCDEFGHJKLMNPQRSTWXYZ'];

function splitSyl(b) {
  for (const s of INI) if (b.startsWith(s) && b.length > s.length) return [s, b.slice(s.length)];
  return ['', b];
}

function letterOpts(r, letter, sm) {
  const out = [letter];
  const pref = [];
  if (sm.length === 2) pref.push(sm.toUpperCase());
  pref.push(letter.toLowerCase());
  for (const c of SM_CONF[sm] || []) pref.push(c[0].toUpperCase());
  for (const x of [...pref, ...r.shuffle(ALPHA)]) {
    if (out.length >= 4) break;
    if (x && !out.includes(x)) out.push(x);
  }
  return r.shuffle(out);
}

function sylOpts(r, syl) {
  const [sm, ym] = splitSyl(syl);
  const cand = [];
  for (const c of SM_CONF[sm] || []) if (SYL.has(c + ym) && c + ym !== syl) cand.push(c + ym);
  for (const c of YM_CONF[ym] || []) if (SYL.has(sm + c) && sm + c !== syl) cand.push(sm + c);
  // 针对零声母音节（如 e, ou）
  if (!sm) for (const c of ['a', 'o', 'e', 'er', 'ao', 'ou', 'an', 'en']) if (c !== syl && SYL.has(c)) cand.push(c);
  const out = [syl];
  for (const x of r.shuffle([...new Set(cand)])) {
    if (out.length >= 4) break;
    if (!out.includes(x)) out.push(x);
  }
  if (out.length < 4) {
    const sameSm = [...SYL].filter((x) => x !== syl && x.startsWith(sm || syl[0]));
    for (const x of r.shuffle(sameSm)) {
      if (out.length >= 4) break;
      if (!out.includes(x)) out.push(x);
    }
  }
  return r.shuffle(out);
}

const yinxuSkill = cover({
  id: 'yw-zy-yinxu',
  unit: UNIT,
  name: '音序和音节查字典',
  level: 2,
  tip: '音序是音节第一个字母的大写（zh ch sh 只写 Z C S），音节是不带声调的完整拼音',
  lesson: {
    title: '音序查字法两步走',
    body: [
      '遇到**会读但不会写、或者不懂意思**的字，用「音序查字法」最快！只需要填准两个空：**音序**和**音节**。',
      { pre: '音序查字两步法：\n第 1 步 查音序 → 音节第一个字母的【大写】（只能是 1 个大写字母！）\n第 2 步 查音节 → 去掉声调的【完整小写拼音】\n\n示例：\n「潮（cháo）」 → 音序 C（不是 CH！）｜ 音节 chao（不带调）\n「绿（lǜ）」   → 音序 L              ｜ 音节 lü（n、l 后两点保留）\n「居（jū）」   → 音序 J              ｜ 音节 ju（j q x y 后去两点）' },
      '举个四上例子：查「秦朝」的「**秦**（qín）」，第一个字母是 q，大写音序写 **Q**，去掉声调，音节写 **qin**。再如「窗（chuāng）」，虽然声母是 ch，但音序只写第一个字母的大写 **C**，音节写 **chuang**。',
      '顺手背牢汉语拼音字母表（26 个大写字母顺序）：A B C D E F G，H I J K L M N，O P Q，R S T，U V W，X Y Z，给汉字按音序排队时就不会排错。',
      '⚠️ 三大高频坑：① 音序写成了小写（把 Q 写成 q）；② 把翘舌声母 zh/ch/sh 整个写成了 ZH/CH/SH（应只写 Z/C/S）；③ 音节里多加了声调符号！',
    ],
  },
  items: YINXU,
  genItem(r, it) {
    const [sm] = splitSyl(it.syl);
    const lOpts = letterOpts(r, it.letter, sm);
    const sOpts = sylOpts(r, it.syl);
    const boldW = it.word.replace(it.ch, `**${it.ch}**`);
    const steps = [
      '音序查字法：先找音序（音节第一个字母的大写），再找不带声调的音节',
      `「${it.word}」里的「${it.ch}」读 ${it.py}`,
      sm.length === 2
        ? `音节开头是 ${sm}，但音序只写第一个字母的大写 ${it.letter}（不写 ${sm.toUpperCase()}）`
        : `第一个字母是 ${it.syl[0]}，大写音序是 ${it.letter}`,
      `去掉声调，音节是 ${it.syl}`,
    ];
    return {
      q: `读词语「${boldW}」，用音序查字法查加点的字：\n先查音序 {0}，再查音节 {1}`,
      answer: [
        { kind: 'choice', options: lOpts, value: it.letter },
        { kind: 'choice', options: sOpts, value: it.syl },
      ],
      steps,
      hint: `先拼读「${it.word}」里的「${it.ch}」，音序要大写，音节不带声调`,
    };
  },
});

export default [duoyinSkill, yiduSkill, guizeSkill, yinxuSkill];
