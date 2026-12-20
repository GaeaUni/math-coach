// 词语（新版，不分年级）：一上～四上课本里的词放进句子里用。全是全集题型，条目按年级顺序（一上在前）。
// 数据都在 data/cy-*.js，格式写在各数据文件开头。
import { cover, pickOne } from './kit.js';
import CI_1A from './data/cy-ci-1a.js';
import CI_1B from './data/cy-ci-1b.js';
import CI_2A from './data/cy-ci-2a.js';
import CI_2B from './data/cy-ci-2b.js';
import CI_3A from './data/cy-ci-3a.js';
import CI_3B from './data/cy-ci-3b.js';
import CI_4A from './data/cy-ci-4a.js';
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
function fillSkill({ id, name, tip, level, lines, lead, method, hint }) {
  const items = lines.map((l, i) => parseFill(l, `${id} 第 ${i + 1} 条`));
  return cover({
    id, unit: UNIT, name, tip, level, items,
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

export default [
  fillSkill({ id: 'yw-cy-ci-1', name: '词语填空（一年级）', level: 1, lines: [...CI_1A, ...CI_1B], ...CI }),
  fillSkill({ id: 'yw-cy-ci-2', name: '词语填空（二年级）', level: 1, lines: [...CI_2A, ...CI_2B], ...CI }),
  fillSkill({ id: 'yw-cy-ci-3', name: '词语填空（三年级）', level: 2, lines: [...CI_3A, ...CI_3B], ...CI }),
  fillSkill({ id: 'yw-cy-ci-4', name: '词语填空（四年级上册）', level: 2, lines: CI_4A, ...CI }),
  fillSkill({
    id: 'yw-cy-jinyi', name: '近义词辨析', level: 2, lines: JINYI,
    lead: '选出最恰当的词语填入句子：',
    tip: '近义词意思相近，但轻重、搭配对象、使用范围不同，放进句子仔细辨别',
    method: '先辨清几个近义词在搭配、范围或轻重上的差别，再放进句子里读一读',
    hint: '看清前后搭配的对象和句子语气，想想哪个词用在这里最贴切',
  }),
  fanyiSkill(FANYI),
  fillSkill({
    id: 'yw-cy-dapei', name: '词语搭配', level: 1, lines: DAPEI,
    lead: '选出搭配最恰当的词语填入句子：',
    tip: '词语搭配要看清对象：动宾要合动作，形容词要合特点，状语要合情景',
    method: '把每个词和前后词语连起来读一读，看意思和习惯搭配是否恰当',
    hint: '看清横线前后搭配的是什么事物或动作，再把每个选项连起来读一读',
  }),
  fillSkill({
    id: 'yw-cy-liangci', name: '量词搭配', level: 1, lines: LIANGCI,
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
