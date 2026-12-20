// 古诗词（新版，不分年级）：统编版一年级上册～四年级上册全部古诗词（56 首）与小古文（4 篇）全集。
// 数据在 ./data/gs-*.js，全为 cover() 全集题型，按册次（一上→四上）排序。
import { cover, pickOne } from './kit.js';
import POEMS from './data/gs-poems.js';
import SHIYI_1 from './data/gs-shiyi.js';
import SHIYI_2 from './data/gs-shiyi-2.js';
import SHIYI_3 from './data/gs-shiyi-3.js';
import QJ_1 from './data/gs-qingjing.js';
import QJ_2 from './data/gs-qingjing-2.js';
import { WY_TEXTS, WY_ITEMS } from './data/gs-wenyan.js';
import WY_ITEMS_2 from './data/gs-wenyan-2.js';

const UNIT = '古诗词';
const DYNS = ['唐', '宋', '明', '清'];

const poemHead = (p) => {
  const by = p.a ? `${p.d}·${p.a}` : (p.src || '');
  return by ? `《${p.t}》（${by}）` : `《${p.t}》`;
};

const poemAuthorLabel = (p) => (p.a ? `${p.d}·${p.a}` : p.src);

const ALL_POETS = [...new Set(POEMS.filter((p) => p.a).map((p) => `${p.d}·${p.a}`))];

function makeMoxieItems(grp) {
  return POEMS.filter((p) => p.grp === grp).flatMap((p) =>
    p.mx.map(([blank, ans, note]) => ({ p, blank, ans, note })),
  );
}

function moxieSkill({ id, name, level, grp }) {
  return cover({
    id, unit: UNIT, name, level,
    tip: '先把整首诗背一遍，找到对应的上下句，再按笔顺把字写准确',
    items: makeMoxieItems(grp),
    genItem(r, { p, blank, ans, note }) {
      const head = poemHead(p);
      return {
        q: `默写古诗：\n${head}\n${blank}`,
        answer: [{ kind: 'hanzi', value: ans }],
        hint: `出自${p.book}，先小声背一遍整首诗，再一笔一笔把字写准。`,
        steps: [
          '先把整首诗完整背一遍，定位到空缺的那一句，再注意易错字笔顺',
          `全诗（${p.book}）：${head} ${p.x}`,
          note,
          `所以写「${ans}」`,
        ],
      };
    },
  });
}

function authorDistractors(r, p) {
  const ans = poemAuthorLabel(p);
  if (!p.a) {
    const otherFolk = p.src === '汉乐府' ? '北朝民歌' : '汉乐府';
    const poets = r.sample(ALL_POETS, 2);
    return [ans, otherFolk, ...poets];
  }
  const wrongDyn = `${r.pick(DYNS.filter((d) => d !== p.d))}·${p.a}`;
  const others = r.sample(ALL_POETS.filter((x) => !x.endsWith(`·${p.a}`)), 2);
  return [ans, wrongDyn, ...others];
}

export default [
  // 1. 古诗默写（一二年级）
  moxieSkill({ id: 'yw-gs-moxie-12', name: '古诗默写（一二年级）', level: 1, grp: 1 }),

  // 2. 古诗默写（三四年级上）
  moxieSkill({ id: 'yw-gs-moxie-34', name: '古诗默写（三四年级上）', level: 2, grp: 2 }),

  // 3. 古诗作者与朝代
  cover({
    id: 'yw-gs-zuozhe', unit: UNIT, name: '古诗作者与朝代', level: 1,
    tip: '背诗时把题目、朝代、作者连起来记：李白杜甫王维白居易是唐朝，苏轼王安石杨万里李清照是宋朝',
    items: POEMS.filter((p) => p.a || p.src),
    genItem(r, p) {
      const ans = poemAuthorLabel(p);
      const opts = authorDistractors(r, p);
      return {
        q: `「${p.quote}」\n这句诗出自《${p.t}》，它的作者（或出处）是：`,
        answer: [pickOne(r, opts)],
        hint: `这首诗学自${p.book}，想一想诗人的朝代和代表作。`,
        steps: [
          '背古诗要把诗名、朝代、作者打包记忆，尤其别把唐宋诗人张冠李戴',
          `「${p.quote}」出自${p.book}的《${p.t}》`,
          p.bio,
          `所以选「${ans}」`,
        ],
      };
    },
  }),

  // 4. 诗意、景物与情感
  cover({
    id: 'yw-gs-shiyi', unit: UNIT, name: '诗意、景物与情感', level: 2,
    tip: '古诗里的字常与现代意思不同，要放回整首诗里结合景物和画面去体会',
    items: [...SHIYI_1, ...SHIYI_2, ...SHIYI_3],
    genItem(r, [q, opts, why, wrong]) {
      return {
        q,
        answer: [pickOne(r, opts)],
        hint: '把诗句放回整首诗里多读两遍，先抓住关键字和画面。',
        steps: [
          '先结合全诗语境抓住关键字词或景物特点，再体会诗人想表达的意思',
          why,
          wrong,
          `所以选「${opts[0]}」`,
        ],
      };
    },
  }),

  // 5. 古诗名句情境运用
  cover({
    id: 'yw-gs-qingjing', unit: UNIT, name: '古诗名句情境运用', level: 3,
    tip: '先看清情境中的季节、画面、节日或道理，再选意思完全吻合的名句',
    items: [...QJ_1, ...QJ_2],
    genItem(r, [q, opts, why, wrong]) {
      return {
        q,
        answer: [pickOne(r, opts)],
        hint: '找准情境里的关键词（季节、景物、心情或道理），排除意思对不上的诗句。',
        steps: [
          '先圈出情境里的关键信息（季节、景物、节日或情感），再逐句比对诗意',
          why,
          wrong,
          `所以选「${opts[0]}」`,
        ],
      };
    },
  }),

  // 6. 小古文全集
  cover({
    id: 'yw-gs-wenyan', unit: UNIT, name: '小古文全集', level: 2,
    tip: '读小古文先逐字解释重点实词虚词，再连成通顺的话，最后体会人物品质和故事道理',
    items: [...WY_ITEMS, ...WY_ITEMS_2],
    genItem(r, it) {
      const meta = WY_TEXTS[it.t];
      return {
        q: it.q,
        answer: [pickOne(r, it.opts)],
        hint: `先回忆一下《${it.t}》的原文，把字词放回句子里理解。`,
        steps: [
          '先把关键字放回小古文原句中联系上下文理解，再排除望文生义的干扰项',
          `原文 · ${meta.book}《${it.t}》：${meta.x}`,
          it.why,
          `${it.wrong} 所以选「${it.opts[0]}」`,
        ],
      };
    },
  }),
];
