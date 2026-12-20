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
