// 字义（新版，不分年级）：一字多义、偏旁表义、词语中加点字的意思，全部用 cover() 逐条过关。
// 数据在 data/zyi-duoyi-1..2.js、data/zyi-pianpang.js、data/zyi-jiadian-1..2.js。
import { cover, pickOne } from './kit.js';
import DUOYI1 from './data/zyi-duoyi-1.js';
import DUOYI2 from './data/zyi-duoyi-2.js';
import PIANPANG from './data/zyi-pianpang.js';
import JIADIAN1 from './data/zyi-jiadian-1.js';
import JIADIAN2 from './data/zyi-jiadian-2.js';

const UNIT = '字义';

// ---------- 1. 一字多义（44 字 · 178 条） ----------
const DUOYI_GROUPS = [...DUOYI1, ...DUOYI2];
const DUOYI_ITEMS = DUOYI_GROUPS.flatMap((g) => {
  const all = g.s.map(([m, w, sent]) => ({ c: g.c, m, w, sent }));
  return all.map((it) => ({ ...it, others: all.filter((o) => o !== it) }));
});

const duoyiSkill = cover({
  id: 'yw-zyi-duoyi', unit: UNIT, name: '一字多义', level: 2, items: DUOYI_ITEMS,
  tip: '一字多义：把字典义项一个个代回词语和句子里读一读，意思讲得通的才对',
  genItem(r, it) {
    const others = r.sample(it.others, Math.min(3, it.others.length));
    const o = others[0];
    return {
      q: `读句子，选出加点字「${it.c}」的正确意思：\n${it.sent}`,
      answer: [pickOne(r, [it.m, ...others.map((x) => x.m)])],
      steps: [
        '同一个字在不同词语里意思不同，要放回词语和句子里判断',
        `句中「${it.w}」里的「${it.c}」意思是「${it.m}」`,
        `比一比：「${o.w}」里的「${it.c}」才是「${o.m}」`,
        `所以选「${it.m}」`,
      ],
      hint: `先想一想「${it.w}」整个词的意思，再把每个义项代进句子里试一试`,
    };
  },
});

// ---------- 2. 偏旁表义（100 条） ----------
const pianpangSkill = cover({
  id: 'yw-zyi-pianpang', unit: UNIT, name: '偏旁表义', level: 1, items: PIANPANG,
  tip: '形声字偏旁表义：先看形旁表示哪一类事物或动作，再结合词语和句子选字或猜意思',
  genItem(r, [q, a, d1, d2, d3, why]) {
    const isFill = q.includes('{0}');
    return {
      q,
      answer: [pickOne(r, [a, d1, d2, d3])],
      steps: [
        isFill ? '声旁相同、偏旁不同的字，要看偏旁表示什么意思来选' : '汉字的形旁往往提示字的意思类别',
        why,
        `所以选「${a}」`,
      ],
      hint: isFill ? '看清每个选项的偏旁，想想这句话说的是哪一类事物或动作' : '观察字左边的偏旁或底下的部首，想想它原来像什么、和什么有关',
    };
  },
});

// ---------- 3. 词语中加点字的意思（140 条） ----------
const JIADIAN_ITEMS = [...JIADIAN1, ...JIADIAN2].map(([sent, wc, a, d1, d2, d3, why]) => {
  const [word, ch] = wc.split('|');
  return { sent, word, ch, a, ds: [d1, d2, d3], why };
});

const jiadianSkill = cover({
  id: 'yw-zyi-jiadian', unit: UNIT, name: '词语中加点字的意思', level: 2, items: JIADIAN_ITEMS,
  tip: '解词中字义：先想整个词语在句子里的意思，再拆开看加点字在词里起什么作用',
  genItem(r, it) {
    return {
      q: `读句子，选出「${it.word}」中加点字「${it.ch}」的意思：\n${it.sent}`,
      answer: [pickOne(r, [it.a, ...it.ds])],
      steps: [
        `先结合句子想一想「${it.word}」整个词的意思`,
        it.why,
        `所以「${it.ch}」在这里选「${it.a}」`,
      ],
      hint: `把每个意思代回「${it.word}」里连起来读一读，看哪个和整句话的意思对得上`,
    };
  },
});

export default [
  duoyiSkill,
  pianpangSkill,
  jiadianSkill,
];
