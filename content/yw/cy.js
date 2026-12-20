// 词语（四上优先，完整涵盖一上～四上 100% 全部课本词语表词语）：每个词放进语境句子里用，全员配系统方法课 lesson。
// 数据都在 data/cy-*.js，格式写在各数据文件开头。
import { cover, pickOne } from './kit.js';
import CI_1A from './data/cy-ci-1a.js';
import CI_1A_2 from './data/cy-ci-1a-2.js';
import CI_1B from './data/cy-ci-1b.js';
import CI_1B_2 from './data/cy-ci-1b-2.js';
import CI_2A from './data/cy-ci-2a.js';
import CI_2A_2 from './data/cy-ci-2a-2.js';
import CI_2B from './data/cy-ci-2b.js';
import CI_2B_2 from './data/cy-ci-2b-2.js';
import CI_3A from './data/cy-ci-3a.js';
import CI_3A_2 from './data/cy-ci-3a-2.js';
import CI_3B from './data/cy-ci-3b.js';
import CI_3B_2 from './data/cy-ci-3b-2.js';
import CI_4A from './data/cy-ci-4a.js';
import CI_4A_2 from './data/cy-ci-4a-2.js';
import JINYI from './data/cy-jinyi.js';
import FANYI from './data/cy-fanyi.js';
import DAPEI from './data/cy-dapei.js';
import LIANGCI from './data/cy-liangci.js';
import JIEGOU from './data/cy-jiegou.js';
import DUOYI from './data/cy-duoyi.js';
import SECAI from './data/cy-secai.js';
import GUILEI from './data/cy-guilei.js';

const UNIT = '词语';
const Q = (w) => `「${w}」`;
const sp = (s) => s.trim().split(/\s+/);

// ---------- 选词填空：'句子（{答案} 是空）|干扰词|讲解' ----------
function parseFill(line, where) {
  const parts = line.split('|');
  if (parts.length !== 3) throw new Error(`${where}：要三段（句子|干扰词|讲解）：${line}`);
  const [s, ds, why] = parts;
  const ms = [...s.matchAll(/\{(.+?)\}/g)];
  if (ms.length !== 1) throw new Error(`${where}：句子里要有且只有一个 {答案}：${s}`);
  const a = ms[0][1];
  const opts = [a, ...sp(ds)];
  if (new Set(opts).size !== opts.length) throw new Error(`${where}：选项重复：${line}`);
  if (opts.length < 3 || opts.length > 4) throw new Error(`${where}：干扰词要 2~3 个：${line}`);
  if (!why.trim()) throw new Error(`${where}：缺讲解：${line}`);
  return { s, a, opts, why: why.trim() };
}
const blank = (s) => s.replace(/\{.+?\}/, '{0}');

/** 一组选词填空条目做成一个全集题型 */
function fillSkill({ id, name, tip, level, lesson, lines, lead, method, hint }) {
  const items = lines.map((l, i) => parseFill(l, `${id} 第 ${i + 1} 条`));
  return cover({
    id, unit: UNIT, name, tip, level, lesson, items,
    genItem(r, it) {
      return {
        q: `${lead}\n${blank(it.s)}`,
        answer: [pickOne(r, it.opts)],
        steps: [method, it.why, `所以填${Q(it.a)}`],
        hint,
      };
    },
  });
}

const CI_LESSON = (termLabel) => ({
  title: `课本词语选词填空方法（${termLabel}）`,
  body: [
    `这一套全集把统编版**${termLabel}**词语表的**全部词语一个不漏**都放进了句子里，用来练「真正会用」，而不只是死记硬背。`,
    '做选词填空按「三步验证法」走：',
    { pre: '1. 读整句，圈出关键线索词（时间、地点、动作、特征、心情）；\n2. 辨选项，想清每个词的意思和常见搭配；\n3. 代进去通读一遍：既符合句意、又符合习惯搭配的才对。' },
    '⚠️ 易错提醒：遇到意思接近的两个词，重点比一比它们的**搭配对象**、**程度轻重**和**具体特征**，不要只看字面猜！',
  ],
});

const CI = {
  lead: '选词填空：',
  method: '把每个词放进句子里读一读，看哪个意思对、搭配通顺',
  hint: '先读懂整句话说的是什么，再把每个词放进去读一读',
  tip: '选词填空：先读懂整句话，再把每个词放进去读一读，意思对、读着通顺的才对',
};

// ---------- 反义词运用：支持语境对比填空（3段）和句中加粗词找反义词（4段） ----------
function parseFanyi(line, where) {
  const parts = line.split('|');
  if (parts.length === 3) {
    const it = parseFill(line, where);
    if (!/\*\*.+?\*\*/.test(it.s)) throw new Error(`${where}：句子里要标出对比的 **原词**：${it.s}`);
    return { kind: 'fill', ...it };
  }
  if (parts.length === 4) {
    const [s, a, ds, why] = parts.map((x) => x.trim());
    const m = s.match(/\*\*(.+?)\*\*/);
    if (!m) throw new Error(`${where}：句子里要有 **原词**：${s}`);
    const opts = [a, ...sp(ds)];
    if (new Set(opts).size !== opts.length) throw new Error(`${where}：选项重复：${line}`);
    if (opts.length < 3 || opts.length > 4) throw new Error(`${where}：干扰词要 2~3 个：${line}`);
    if (!why) throw new Error(`${where}：缺讲解：${line}`);
    return { kind: 'find', s, word: m[1], a, opts, why };
  }
  throw new Error(`${where}：格式应为 3 段或 4 段：${line}`);
}
function fanyiSkill(lines) {
  const items = lines.map((l, i) => parseFanyi(l, `yw-cy-fanyi 第 ${i + 1} 条`));
  return cover({
    id: 'yw-cy-fanyi', unit: UNIT, name: '反义词运用', level: 1, items,
    tip: '反义词意思相反，放进句子里前后对照读一读，别错选成近义词',
    lesson: {
      title: '反义词辨析与运用口诀',
      body: [
        '反义词是**意思正相反或相对**的两个词，并且通常**词性一致、字数相当**（如「宽阔」对「狭窄」，「犹豫」对「果断」）。',
        '找反义词按三步走：',
        { pre: '1. 先把原词放回句子里读懂它的具体意思；\n2. 找意思正相反的词（可先给每个字分别找反义字，如「深—浅」「宽—窄」）；\n3. 代回句子前后对比，看是否通顺自然。' },
        '⚠️ 常见坑：题目明明问「反义词」，粗心选成了**近义词**；或者忽略多义词在句中的具体意思（比如「骄傲」表「自满」时反义词是「谦虚」，表「自豪」时反义词是「自卑」）。',
      ],
    },
    genItem(r, it) {
      if (it.kind === 'fill') {
        return {
          q: `根据语境，填入句中加粗词的反义词：\n${blank(it.s)}`,
          answer: [pickOne(r, it.opts)],
          steps: [
            '先找到句中加粗词的意思，再想意思正相反的词，放进句子里读一读',
            it.why,
            `所以填${Q(it.a)}`,
          ],
          hint: '先看句中加粗词是什么意思，再选意思正相反、放进去通顺的词',
        };
      }
      return {
        q: `选出句中加粗词的反义词：\n${it.s}\n${Q(it.word)}的反义词是：{0}`,
        answer: [pickOne(r, it.opts)],
        steps: [
          `先结合句子想清${Q(it.word)}的意思，再找意思相反的词，注意别错选成近义词`,
          it.why,
          `所以选${Q(it.a)}`,
        ],
        hint: `先想一想${Q(it.word)}在句中是什么意思，再找意思正相反的词`,
      };
    },
  });
}

// ---------- 词语结构：use（语境填词）/ same（选结构相同）/ diff（选结构不同） ----------
function parseJiegou(line, where) {
  const parts = line.split('|').map((x) => x.trim());
  const mode = parts[0];
  if (mode === 'use') {
    if (parts.length !== 5) throw new Error(`${where}：use 要 5 段：${line}`);
    const [, pat, s, ds, why] = parts;
    const it = parseFill(`${s}|${ds}|${why}`, where);
    return { mode, pat, ...it };
  }
  if (mode === 'same') {
    if (parts.length !== 6) throw new Error(`${where}：same 要 6 段：${line}`);
    const [, eg, pat, a, ds, why] = parts;
    const opts = [a, ...sp(ds)];
    if (new Set(opts).size !== opts.length || opts.length !== 4) throw new Error(`${where}：选项要 4 个且不重复：${line}`);
    if (!why) throw new Error(`${where}：缺讲解：${line}`);
    return { mode, eg, pat, a, opts, why };
  }
  if (mode === 'diff') {
    if (parts.length !== 5) throw new Error(`${where}：diff 要 5 段：${line}`);
    const [, pat, a, ds, why] = parts;
    const opts = [a, ...sp(ds)];
    if (new Set(opts).size !== opts.length || opts.length !== 4) throw new Error(`${where}：选项要 4 个且不重复：${line}`);
    if (!why) throw new Error(`${where}：缺讲解：${line}`);
    return { mode, pat, a, opts, why };
  }
  throw new Error(`${where}：未知模式 ${mode}：${line}`);
}
function jiegouSkill(lines) {
  const items = lines.map((l, i) => parseJiegou(l, `yw-cy-jiegou 第 ${i + 1} 条`));
  return cover({
    id: 'yw-cy-jiegou', unit: UNIT, name: '词语结构', level: 2, items,
    tip: '先看清叠字或固定字的位置（ABB / AABB / ABAB / ABAC / AABC / ABCC / 带然 / 带乎），再放进句子里读一读',
    lesson: {
      title: '小学常见词语结构速记表',
      body: [
        '辨别词语结构最稳的办法，是用字母 **A、B、C** 给每个字标号，相同字标相同字母，不同字标不同字母。',
        { pre: 'ABB ：金灿灿、绿油油、静悄悄（后两字相同）\nAABB：高高兴兴、密密层层、来来往往（前两同、后两同）\nABAB：研究研究、打扫打扫、雪白雪白（两字整体重复）\nABAC：人山人海、自由自在、一五一十（第 1、3 字相同）\nAABC：津津有味、念念不忘、彬彬有礼（前两字相同）\nABCC：得意洋洋、白发苍苍、生机勃勃（后两字相同）' },
        '还有带固定字的词：带「然」（突然、忽然、居然、竟然）和带「乎」（热乎乎、胖乎乎、似乎）。',
        '⚠️ 易错提醒：把「AABB」和「ABAB」混在一起，或者看到「带两字相同」没数清位置就把「AABC」当成「ABCC」；填入句子时还要兼顾句意通顺！',
      ],
    },
    genItem(r, it) {
      if (it.mode === 'use') {
        return {
          q: `选出恰当的「${it.pat}」词语填入句子：\n${blank(it.s)}`,
          answer: [pickOne(r, it.opts)],
          steps: [
            `先看清题目要求的是「${it.pat}」，再把每个词放进句子里看意思是否恰当`,
            it.why,
            `所以填${Q(it.a)}`,
          ],
          hint: `既要符合「${it.pat}」，又要让整句话读起来通顺合理`,
        };
      }
      if (it.mode === 'same') {
        return {
          q: `下面哪一个词和「**${it.eg}**」的结构（${it.pat}）相同？{0}`,
          answer: [pickOne(r, it.opts)],
          steps: [
            `先观察${Q(it.eg)}里哪几个字相同或带什么特征字，再逐个比对选项`,
            it.why,
            `所以选${Q(it.a)}`,
          ],
          hint: `数一数${Q(it.eg)}里相同字的位置，找规律完全一样的那个词`,
        };
      }
      return {
        q: '下面四个词中，词语结构与其他三个不同的一项是：{0}',
        answer: [pickOne(r, it.opts)],
        steps: [
          '逐个观察四个词的叠字或构词规律，找出其中三个相同的结构，剩下的那个就是答案',
          it.why,
          `所以选${Q(it.a)}`,
        ],
        hint: '把四个词按叠字位置（如 AABB、ABAB、AABC、ABCC）标一标，就一眼能看出来',
      };
    },
  });
}

// ---------- 一词多义 ----------
function duoyiSkill(groups) {
  const items = [];
  for (const g of groups) {
    if (!g.w || !Array.isArray(g.senses) || g.senses.length < 3) throw new Error(`yw-cy-duoyi：${g.w} 义项不足 3 个`);
    for (const [s, idx, why] of g.cases) {
      if (!s.includes(`**${g.w}**`)) throw new Error(`yw-cy-duoyi：句子缺少 **${g.w}**：${s}`);
      const a = g.senses[idx];
      if (!a) throw new Error(`yw-cy-duoyi：义项下标越界：${g.w} ${idx}`);
      const opts = [a, ...g.senses.filter((_, j) => j !== idx)];
      items.push({ w: g.w, s, a, opts, why: why.trim() });
    }
  }
  return cover({
    id: 'yw-cy-duoyi', unit: UNIT, name: '一词多义', level: 3, items,
    tip: '同一个词在不同句子里意思不同，要把每个义项代回原句读一读再选',
    lesson: {
      title: '一词多义「代入验证法」',
      body: [
        '同一个词在不同句子里意思可能完全不同。比如「新鲜」：',
        { pre: '· 刚摘下来的草莓很新鲜 → 没有变质、刚生产出来\n· 山里的空气真新鲜 → 清新、没有污染\n· 这件新奇的事真新鲜 → 少见、新奇' },
        '解题三步法：\n1. 先看加粗词**描写的是什么对象**（食物？空气？事情？态度？）；\n2. 把每个义项逐一代回原句替换加粗词读一读；\n3. 读起来最贴切、不别扭的那一项就是答案。',
        '⚠️ 易错提醒：不要只记住词语最常用的那一个意思，一定要结合句子上下文判断！',
      ],
    },
    genItem(r, it) {
      return {
        q: `选出句中加粗词语的意思：\n${it.s}\n${Q(it.w)}在这里的意思是：{0}`,
        answer: [pickOne(r, it.opts)],
        steps: [
          `多义词不能只看字面，要联系句子前后文，把各个义项代回句中读一读`,
          it.why,
          `所以选「${it.a}」`,
        ],
        hint: `看看${Q(it.w)}在这句话里描写的是什么对象，把每个意思代进去试一试`,
      };
    },
  });
}

// ---------- 词语感情色彩：judge（句中判色彩）/ fill（语境选褒贬恰当词） ----------
const SECAI_LABEL = {
  褒义: '褒义（称赞、喜爱）',
  贬义: '贬义（批评、讨厌）',
  中性: '中性（不带褒贬）',
};
const SECAI_ALL = Object.values(SECAI_LABEL);
function parseSecai(line, where) {
  const parts = line.split('|').map((x) => x.trim());
  if (parts.length !== 4) throw new Error(`${where}：要 4 段：${line}`);
  const [mode, s, mid, why] = parts;
  if (mode === 'judge') {
    const m = s.match(/\*\*(.+?)\*\*/);
    if (!m) throw new Error(`${where}：句子缺少 **词**：${s}`);
    const a = SECAI_LABEL[mid];
    if (!a) throw new Error(`${where}：色彩只能是 褒义/贬义/中性：${mid}`);
    return { mode, s, word: m[1], a, opts: [a, ...SECAI_ALL.filter((x) => x !== a)], why };
  }
  if (mode === 'fill') {
    const it = parseFill(`${s}|${mid}|${why}`, where);
    return { mode, ...it };
  }
  throw new Error(`${where}：未知模式 ${mode}：${line}`);
}
function secaiSkill(lines) {
  const items = lines.map((l, i) => parseSecai(l, `yw-cy-secai 第 ${i + 1} 条`));
  return cover({
    id: 'yw-cy-secai', unit: UNIT, name: '词语感情色彩', level: 2, items,
    tip: '带着称赞喜爱的是褒义词，带着批评讨厌的是贬义词，客观说明不带褒贬的是中性词',
    lesson: {
      title: '褒义 · 贬义 · 中性词一眼分辨',
      body: [
        '词语像人说话一样，常常带着「夸奖」或「批评」的感情色彩：',
        { pre: '褒义词（夸奖、喜爱）：果断、勤劳、足智多谋、英勇无畏\n贬义词（批评、讨厌）：武断、懒惰、诡计多端、耀武扬威\n中性词（客观说明）：结果、保护、山川、走路' },
        '解题两步走：\n1. 想想这个词平时用来**夸人**还是**批评人**，还是客观陈述事实；\n2. 放进句子里看整句话的语气（表扬用褒义词，批评用贬义词，不能混用）。',
        '⚠️ 易错提醒：像「足智多谋」和「诡计多端」、「果断」和「武断」意思接近，但褒贬正好相反，考试最爱把它们放在一起考！',
      ],
    },
    genItem(r, it) {
      if (it.mode === 'judge') {
        return {
          q: `判断句子中加粗词语的感情色彩：\n${it.s}\n${Q(it.word)}属于：{0}`,
          answer: [pickOne(r, it.opts)],
          steps: [
            `先读懂句子是在称赞、批评还是客观叙述，再想${Q(it.word)}本身带有怎样的感情`,
            it.why,
            `所以选「${it.a}」`,
          ],
          hint: `想想用${Q(it.word)}说一个人或一件事，是在夸它、批评它，还是平平常常地说？`,
        };
      }
      return {
        q: `结合句子感情色彩，选出最恰当的词语：\n${blank(it.s)}`,
        answer: [pickOne(r, it.opts)],
        steps: [
          '先判断整句话是在表扬还是批评，再选感情色彩与句子一致的词语',
          it.why,
          `所以填${Q(it.a)}`,
        ],
        hint: '想想这句话是带着喜爱和赞美，还是带着厌恶和不满？感情色彩反了的词不能选',
      };
    },
  });
}

// ---------- 词语归类找不同 ----------
function parseGuilei(line, where) {
  const parts = line.split('|').map((x) => x.trim());
  if (parts.length !== 3) throw new Error(`${where}：要 3 段（答案|三个同类词|讲解）：${line}`);
  const [a, same3, why] = parts;
  const opts = [a, ...sp(same3)];
  if (opts.length !== 4 || new Set(opts).size !== 4) throw new Error(`${where}：必须 4 个不重复词语：${line}`);
  if (!why) throw new Error(`${where}：缺讲解：${line}`);
  return { a, opts, why };
}
function guileiSkill(lines) {
  const items = lines.map((l, i) => parseGuilei(l, `yw-cy-guilei 第 ${i + 1} 条`));
  return cover({
    id: 'yw-cy-guilei', unit: UNIT, name: '词语归类找不同', level: 1, items,
    tip: '先把三个属于同一类的词找出来，剩下的那一个就是不同类',
    lesson: {
      title: '词语归类「找共同标准法」',
      body: [
        '给四个词找不同类，不能凭第一眼感觉，要找到**其中三个词共同属于哪一类**。',
        '小学常见的五大分类标准：',
        { pre: '1. 按事物类别：水果 / 蔬菜 / 乐器 / 文具 / 昆虫 / 传统节日\n2. 按包含关系：如「铅笔、橡皮、尺子」是具体文具，「文具」是总称\n3. 按感情色彩：三个褒义词 + 一个贬义词\n4. 按季节或时间：三个描写春天 + 一个描写冬天\n5. 按词性或结构：三个动词 + 一个名词' },
        '⚠️ 易错提醒：一定要先说得出「另外三个同属于什么类」，再选落单的那个，确保理由唯一！',
      ],
    },
    genItem(r, it) {
      return {
        q: '下面四个词中，不属于同一类的是：{0}',
        answer: [pickOne(r, it.opts)],
        steps: [
          '先找其中三个词的共同类别，再挑出不属于这一类的那个词',
          it.why,
          `所以选${Q(it.a)}`,
        ],
        hint: '想想哪三个词可以分到同一组里，再找出落单的那一个',
      };
    },
  });
}

const JINYI_LESSON = {
  title: '近义词辨析「四把尺子」',
  body: [
    '近义词意思相近，但在句子里往往只有一个最恰当。遇到拿不准的近义词，用「四把尺子」量一量：',
    { pre: '1. 看搭配对象：如「发现」秘密/规律 vs「发明」电灯/机器\n2. 看程度轻重：如「请求」语气轻 vs「恳求」语气重\n3. 看范围大小：如「事情」范围大 vs「事件」指较重大的事\n4. 看感情色彩：如「鼓励」褒义 vs「怂恿」贬义' },
    '⚠️ 易错提醒：别只看单个词的意思，一定要把两个候选词分别放回原句默读，听一听哪个最贴切自然。',
  ],
};
const DAPEI_LESSON = {
  title: '词语搭配「三类黄金规则」',
  body: [
    '把句子写通顺的关键是词语搭配得当，小学常考三大搭配：',
    { pre: '1. 形容词 + 的 + 名词：抓事物特点（宽阔的马路、柔和的月光）\n2. 副词 + 地 + 动词：抓动作样子（仔细地观察、飞快地奔跑）\n3. 动词 + 名词（动宾）：抓动作与对象（改正错误、端正态度、发扬精神）' },
    '⚠️ 易错提醒：动宾搭配最容易写串——比如可以说「改正错误」「改进方法」「改善生活」，不能说「改进错误」！',
  ],
};
const LIANGCI_LESSON = {
  title: '量词搭配「看形状、想特点」',
  body: [
    '汉语的量词很有画面感，跟着事物的**形状、大小和特点**走：',
    { pre: '细长弯曲 → 一条（小河、围巾、鱼）    平平扁扁 → 一张（纸、桌子、嘴）\n成对成双 → 一双 / 一副（手套、眼镜） 有柄可握 → 一把（伞、椅子、剪刀）\n高大稳重 → 一座（大山、大桥、楼房） 颗粒微小 → 一粒 / 一颗（米、星星）' },
    '⚠️ 易错提醒：同一个事物换个观察角度量词可能变（如「一轮明月」「一弯新月」），一定要结合句子里的形容词来选！',
  ],
};

export default [
  // 四年级上册置顶，紧跟三下→三上→二下→二上→一下→一上，1a~4a 全部 1,602 个课本词 100% 覆盖
  fillSkill({ id: 'yw-cy-ci-4', name: '词语填空（四年级上册）', level: 2, lesson: CI_LESSON('四年级上册'), lines: [...CI_4A, ...CI_4A_2], ...CI }),
  fillSkill({ id: 'yw-cy-ci-3b', name: '词语填空（三年级下册）', level: 2, lesson: CI_LESSON('三年级下册'), lines: [...CI_3B, ...CI_3B_2], ...CI }),
  fillSkill({ id: 'yw-cy-ci-3', name: '词语填空（三年级上册）', level: 2, lesson: CI_LESSON('三年级上册'), lines: [...CI_3A, ...CI_3A_2], ...CI }),
  fillSkill({ id: 'yw-cy-ci-2b', name: '词语填空（二年级下册）', level: 1, lesson: CI_LESSON('二年级下册'), lines: [...CI_2B, ...CI_2B_2], ...CI }),
  fillSkill({ id: 'yw-cy-ci-2', name: '词语填空（二年级上册）', level: 1, lesson: CI_LESSON('二年级上册'), lines: [...CI_2A, ...CI_2A_2], ...CI }),
  fillSkill({ id: 'yw-cy-ci-1b', name: '词语填空（一年级下册）', level: 1, lesson: CI_LESSON('一年级下册'), lines: [...CI_1B, ...CI_1B_2], ...CI }),
  fillSkill({ id: 'yw-cy-ci-1', name: '词语填空（一年级上册）', level: 1, lesson: CI_LESSON('一年级上册'), lines: [...CI_1A, ...CI_1A_2], ...CI }),
  fillSkill({
    id: 'yw-cy-jinyi', name: '近义词辨析', level: 2, lesson: JINYI_LESSON, lines: JINYI,
    lead: '选出最恰当的词语填入句子：',
    tip: '近义词意思相近，但轻重、搭配对象、使用范围不同，放进句子仔细辨别',
    method: '先辨清几个近义词在搭配、范围或轻重上的差别，再放进句子里读一读',
    hint: '看清前后搭配的对象和句子语气，想想哪个词用在这里最贴切',
  }),
  fanyiSkill(FANYI),
  fillSkill({
    id: 'yw-cy-dapei', name: '词语搭配', level: 1, lesson: DAPEI_LESSON, lines: DAPEI,
    lead: '选出搭配最恰当的词语填入句子：',
    tip: '词语搭配要看清对象：动宾要合动作，形容词要合特点，状语要合情景',
    method: '把每个词和前后词语连起来读一读，看意思和习惯搭配是否恰当',
    hint: '看清横线前后搭配的是什么事物或动作，再把每个选项连起来读一读',
  }),
  fillSkill({
    id: 'yw-cy-liangci', name: '量词搭配', level: 1, lesson: LIANGCI_LESSON, lines: LIANGCI,
    lead: '在句子里填入恰当的量词：',
    tip: '量词跟着事物的样子和特点走：细长的用条、平平的用张、有把手的用把',
    method: '先想清句子里说的是什么事物、它有什么样子和特点，再选最贴切的量词',
    hint: '把每个量词和后面的事物连起来念一念，看平时是不是这样说',
  }),
  jiegouSkill(JIEGOU),
  duoyiSkill(DUOYI),
  secaiSkill(SECAI),
  guileiSkill(GUILEI),
];
