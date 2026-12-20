// 成语（新版，不分年级）：统编版一上～四上全集 + 四年级常考成语，全部用 cover() 逐条过关。
// 数据在 data/chengyu-dict-1..5.js、data/chengyu-bu.js、data/chengyu-extra.js、data/chengyu-story.js。
import { cover, pickOne } from './kit.js';
import D1 from './data/chengyu-dict-1.js';
import D2 from './data/chengyu-dict-2.js';
import D3 from './data/chengyu-dict-3.js';
import D4 from './data/chengyu-dict-4.js';
import D5 from './data/chengyu-dict-5.js';
import BU from './data/chengyu-bu.js';
import { FENLEI, JINFAN } from './data/chengyu-extra.js';
import STORY from './data/chengyu-story.js';

const UNIT = '成语';
const Q = (w) => `「${w}」`;
const slot = (s) => s.replace('（ ）', '{0}');

// ---------- 词典预处理 ----------
const parseEntry = ([w, book, m, blanks, catStr, sent, ds, why, trap]) => ({
  w, book, m,
  cats: catStr.trim().split(/\s+/).map((x) => x.split('-')[0]),
  sent,
  ds: ds.trim().split(/\s+/),
  why,
  trap: trap || '',
});

const BATCH1 = [...D1, ...D2].map(parseEntry); // 一上～三上（171 条）
const BATCH2 = [...D3, ...D4, ...D5].map(parseEntry); // 三下～四上 + 常考与典故（249 条）
const ALL = [...BATCH1, ...BATCH2];
const BY = new Map(ALL.map((x) => [x.w, x]));

// 近义成语集合：出「成语的意思」时近义成语绝对不互相当干扰项
const NEAR = new Map();
for (const [a, rel, b] of JINFAN) {
  if (rel !== '近') continue;
  if (!NEAR.has(a)) NEAR.set(a, new Set());
  if (!NEAR.has(b)) NEAR.set(b, new Set());
  NEAR.get(a).add(b);
  NEAR.get(b).add(a);
}

const sameCat = (x, y) => x.cats.some((c) => y.cats.includes(c)) || NEAR.get(x.w)?.has(y.w);

function pickDistractorIdioms(r, x, n, pool) {
  const cands = pool.filter((y) => y.w !== x.w && y.m !== x.m && !sameCat(x, y));
  // 优先抽一个含相同字但大类完全不同的成语，更有辨析价值
  const share = r.shuffle(cands.filter((y) => [...y.w].some((c) => x.w.includes(c))));
  const rest = r.shuffle(cands.filter((y) => !share.includes(y)));
  return [...share.slice(0, 1), ...rest].slice(0, n);
}

// ---------- 1. 成语的意思（一）（二） ----------
function yisiSkill(id, name, level, items) {
  return cover({
    id, unit: UNIT, name, level, items,
    tip: '理解成语：先想关键字的意思，再连起来体会整个成语说的画面或道理，切忌望文生义',
    genItem(r, x) {
      if (x.trap || r.bool()) {
        const need = x.trap ? 2 : 3;
        const others = pickDistractorIdioms(r, x, need, ALL);
        const o = others[0];
        const opts = [x.m, ...(x.trap ? [x.trap] : []), ...others.map((y) => y.m)];
        return {
          q: `「${x.w}」是什么意思？`,
          answer: [pickOne(r, opts)],
          steps: [
            `理解成语要抓住关键字，不能只看字面瞎猜`,
            `「${x.w}」的意思是：${x.m}`,
            x.trap ? `「${x.trap}」是望文生义的错误理解，不对` : `「${o.m}」说的是「${o.w}」，不是「${x.w}」`,
            `所以选「${x.m}」`,
          ],
          hint: '先想一想成语里每个关键字的意思，再放进平时见过的句子里体会',
        };
      }
      const others = pickDistractorIdioms(r, x, 3, ALL);
      const o = others[0];
      return {
        q: `下面哪个成语的意思是：\n${x.m}`,
        answer: [pickOne(r, [x.w, ...others.map((y) => y.w)])],
        steps: [
          '把每个成语放进意思里逐个比对，看哪个最贴合',
          `「${x.w}」的意思正是：${x.m}`,
          `「${o.w}」的意思是「${o.m}」，和题目对不上`,
          `所以选「${x.w}」`,
        ],
        hint: '把四个成语拆开想一想，哪个和这段解释完全对得上？',
      };
    },
  });
}

// ---------- 2. 成语用在句子里（一）（二） ----------
function juziSkill(id, name, level, items) {
  return cover({
    id, unit: UNIT, name, level, items,
    tip: '选成语填空：先读懂句子说的情境，再看成语的意思、感情色彩和适用对象是不是都对得上',
    genItem(r, x) {
      return {
        q: `选出最恰当的成语填空：\n${slot(x.sent)}`,
        answer: [pickOne(r, [x.w, ...x.ds])],
        steps: [
          '先把每个成语放进句子里读一读，核对意思、对象和感情色彩',
          `「${x.w}」的意思是：${x.m}，放进句子里最贴切`,
          x.why,
          `所以填「${x.w}」`,
        ],
        hint: '先想清楚句子描写的是什么场景、对象或心情，再把选项一个个代进去读',
      };
    },
  });
}

// ---------- 3. 补全成语 ----------
const BU_ITEMS = BU.map(([w, groupsStr, note]) => {
  const grps = groupsStr.trim().split(/\s+/).map((g) => {
    const cs = [...g];
    const idx = w.indexOf(cs[0]);
    if (idx < 0) throw new Error(`补全成语「${w}」不含「${cs[0]}」`);
    return { c: cs[0], opts: cs, idx };
  }).sort((a, b) => a.idx - b.idx);
  return { w, grps, note, m: BY.get(w)?.m || '' };
});

const buSkill = cover({
  id: 'yw-chengyu-bu', unit: UNIT, name: '补全成语', level: 2, items: BU_ITEMS,
  tip: '补全成语：先想成语的意思，再按意思选字，别被同音字或形近字骗了',
  genItem(r, it) {
    let q = it.w;
    it.grps.forEach((g, i) => { q = q.replace(g.c, `{${i}}`); });
    const ans = it.grps.map((g) => pickOne(r, g.opts));
    const ansStr = it.grps.map((g) => Q(g.c)).join('、');
    const leak = it.grps.some((g) => it.m.includes(g.c));
    return {
      q: `选择正确的字，把成语补充完整：\n${q}`,
      answer: ans,
      steps: [
        '补全成语要根据字义选字，不要只看读音差不多就乱选',
        ...(it.m ? [`「${it.w}」的意思是：${it.m}`] : []),
        it.note,
        `所以填${ansStr}，组成「${it.w}」`,
      ],
      hint: it.m && !leak ? `这个成语的意思是：${it.m}` : '先想一想这个成语的意思和每个字的偏旁',
    };
  },
});

// ---------- 4. 成语分分类 ----------
const fenleiSkill = cover({
  id: 'yw-chengyu-fenlei', unit: UNIT, name: '成语分分类', level: 2, items: FENLEI,
  tip: '成语分类：看字形结构（数字、动物、身体部位、反义词、叠词）或抓关键字想意思',
  genItem(r, [ask, a, d1, d2, d3, why]) {
    return {
      q: ask,
      answer: [pickOne(r, [a, d1, d2, d3])],
      steps: [
        '一个字一个字地仔细看，或者想想每个成语写的是什么',
        why,
        `所以选「${a}」`,
      ],
      hint: '把四个选项里的每个成语都仔细读一遍，对照题目要求逐个排除',
    };
  },
});

// ---------- 5. 成语近义与反义 ----------
const jinfanSkill = cover({
  id: 'yw-chengyu-jinfan', unit: UNIT, name: '成语近义与反义', level: 2, items: JINFAN,
  tip: '辨近义与反义：先说清题目成语的意思，看清题干问的是「近义」还是「反义」，别选反了',
  genItem(r, [w, rel, a, d1, d2, d3, why]) {
    const label = rel === '近' ? '近义' : '反义';
    const wm = BY.get(w)?.m;
    return {
      q: `「${w}」的**${label}**成语是哪一个？`,
      answer: [pickOne(r, [a, d1, d2, d3])],
      steps: [
        `看清题目要求找「${label}成语」`,
        ...(wm ? [`先想「${w}」的意思：${wm}`] : []),
        why,
        `所以「${w}」的${label}成语是「${a}」`,
      ],
      hint: `先想「${w}」是什么意思，再看选项里哪个和它意思${rel === '近' ? '相近' : '相反'}`,
    };
  },
});

// ---------- 6. 成语故事与道理 ----------
const gushiSkill = cover({
  id: 'yw-chengyu-gushi', unit: UNIT, name: '成语故事与道理', level: 2, items: STORY,
  tip: '成语故事：记住故事的主人翁、主要情节，由情节推出成语要告诉我们的道理',
  genItem(r, [ask, a, d1, d2, d3, why]) {
    return {
      q: ask,
      answer: [pickOne(r, [a, d1, d2, d3])],
      steps: [
        '先回想这个成语背后的故事讲了谁、发生了什么事',
        why,
        `所以选「${a}」`,
      ],
      hint: '想想这个成语里的关键字，回想故事的情节和人物',
    };
  },
});

export default [
  yisiSkill('yw-chengyu-yisi-1', '成语的意思（一）', 1, BATCH1),
  yisiSkill('yw-chengyu-yisi-2', '成语的意思（二）', 2, BATCH2),
  juziSkill('yw-chengyu-juzi-1', '成语用在句子里（一）', 1, BATCH1),
  juziSkill('yw-chengyu-juzi-2', '成语用在句子里（二）', 2, BATCH2),
  buSkill,
  fenleiSkill,
  jinfanSkill,
  gushiSkill,
];
