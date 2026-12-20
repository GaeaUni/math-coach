// 句子（新版，不分年级，全集）：句式转换、缩句与扩句、关联词与复句关系、修改病句、连词成句、句子排序、仿写句子、把句子写具体生动。
import { cover, pickOne } from './kit.js';
import { LIANCI2, PAIXU2, PAIXU3, BABEI, GAIFAN, GAICHEN, SHUANGFOU, YINYU, KUOSUO } from './data/ju-juzi.js';
import { BING } from './data/ju-bing.js';
import { GX } from './data/ju-guanlian.js';
import { BABEI_NEW, SHUANGFOU_NEW, YINYU_NEW, KUOSUO_NEW } from './data/jz-juzi.js';
import { GL } from './data/jz-guanlian.js';
import { GX_NEW, BING_NEW, GAI_WF } from './data/jz-bing.js';
import { PAIXU_NEW, LIANCI_NEW } from './data/jz-paixu.js';
import { FANGXIE } from './data/jz-fangxie.js';
import { JUTI } from './data/jz-juti.js';

const UNIT = '句子';
const Q = (s) => `「${s}」`;

// ---------- 句式转换数据 ----------
const ALL_BABEI = [...BABEI, ...BABEI_NEW];
const ALL_FANWEN = [
  ...GAIFAN.map((x) => ({ dir: 'f', ...x })),
  ...GAICHEN.map((x) => ({ dir: 'c', ...x })),
];
const ALL_SHUANGFOU = [...SHUANGFOU, ...SHUANGFOU_NEW];
const ALL_YINYU = [...YINYU, ...YINYU_NEW];

// ---------- 扩句与缩句数据（过滤掉含连动状语易有争议的「排着整齐的队伍」） ----------
const ksJoin = (x) => [x.a, x.s, x.d, x.n, x.v, x.b, x.o].map((v) => v || '').join('');
const ksStem = (x) => [x.s, x.n, x.v, x.o].map((v) => v || '').join('');
const ksTarget = (x, k) => (k === 'd' ? x.v : k === 'a' ? x.s : x.o);
const ALL_KUOSUO_RAW = [
  ...KUOSUO.filter((x) => !x.d?.includes('排着整齐的队伍')),
  ...KUOSUO_NEW,
];
// 含否定词或「着/了/过」的全部安排为缩句，其余交替安排缩句和扩句，保证缩句 50 条 + 扩句 40 条
const ALL_KUOSUO = (() => {
  const mustSuo = [], rest = [];
  for (const x of ALL_KUOSUO_RAW) {
    if (x.n || /[着了过]$/.test(x.v)) mustSuo.push({ mode: 'suo', ...x });
    else rest.push(x);
  }
  const needSuo = Math.max(0, 50 - mustSuo.length);
  return [
    ...mustSuo,
    ...rest.slice(0, needSuo).map((x) => ({ mode: 'suo', ...x })),
    ...rest.slice(needSuo).map((x) => ({ mode: 'kuo', ...x })),
  ];
})();

// ---------- 关联词与复句关系 ----------
const glShow = (a) => (a.includes('|') ? a.split('|').map((w) => w + '……').join('') : a);
const glBlank = (s) => s.replace(/__/g, '（　　）');
function glFill(s, a) { const ws = a.split('|'); let i = 0; return s.replace(/__/g, () => ws[i++]); }
const GL_REL = {};
for (const it of GL) if (!GL_REL[it.a]) GL_REL[it.a] = it.t;
const ALL_GX = [...GX, ...GX_NEW];
const REL_DEF = {
  并列: '几件事或几个方面并排放在一起，不分主次',
  递进: '后一部分比前一部分意思更进一层',
  转折: '后一部分的意思和前一部分相反或不一致',
  因果: '一部分说原因，另一部分说结果',
  假设: '先假设一种情况，再说在这种情况下会怎样',
  条件: '一部分是条件，另一部分是满足这个条件后的结果',
  选择: '从几种情况里选一种',
};
const REL_CONF = { 假设: '条件', 条件: '假设', 转折: '递进', 递进: '并列', 并列: '递进', 因果: '假设', 选择: '并列' };

// ---------- 病句数据（涵盖 8 种常见病因） ----------
const GUILAI_KEYS = ['水果、苹果', '全校师生和老师', '文具和铅笔', '男同学和同学们', '蔬菜、肉、西红柿'];
const ALL_BING = [
  ...BING.map((x) => {
    if (x.t === '用词重复') return { ...x, t: '重复啰嗦' };
    if (x.t === '不合逻辑' && GUILAI_KEYS.some((k) => x.bad.includes(k))) {
      return { ...x, t: '归类不当', x: ['不合逻辑', '重复啰嗦'] };
    }
    return { ...x };
  }),
  ...BING_NEW,
];
const BING_TYPES = ['成分残缺', '搭配不当', '重复啰嗦', '语序不当', '前后矛盾', '不合逻辑', '用词不当', '归类不当'];
const BING_DEF = {
  成分残缺: '句子缺了「谁」或「干什么 / 怎么样」，意思不完整',
  搭配不当: '两个词放在一起配不上，如「戴鞋」应是「穿鞋」',
  重复啰嗦: '意思相同的词用了两遍，显得多余',
  语序不当: '词语或动作的先后顺序放错了',
  前后矛盾: '一句话里前面和后面的说法互相打架',
  不合逻辑: '不符合事理，如因果不成立，或「防止/避免」后多加了「不」',
  用词不当: '词的意思、褒贬色彩或成对关联词用错了',
  归类不当: '把大类和它包含的小类并列在一起，如「水果和苹果」',
};
const BING_BAN = {
  搭配不当: ['用词不当'],
  用词不当: ['搭配不当', '前后矛盾', '不合逻辑'],
  前后矛盾: ['不合逻辑'],
  不合逻辑: ['前后矛盾', '归类不当'],
  归类不当: ['不合逻辑', '重复啰嗦'],
  重复啰嗦: ['归类不当'],
};
const GAI_ITEMS = ALL_BING.filter((x) => GAI_WF[x.bad]).map((x, i) => ({
  ...x,
  wf: GAI_WF[x.bad],
  mode: i < 60 ? 'fix' : i < 80 ? 'ok' : 'bad',
}));

// ---------- 连词成句 ----------
function lianciOrders(c) {
  const mid = [c.P, c.A].filter(Boolean);
  const mids = mid.length === 2 ? [mid, [mid[1], mid[0]]] : [mid];
  const tail = [c.V, c.O].filter(Boolean);
  const out = [];
  for (const m of mids) {
    if (c.T) out.push([c.T, c.S, ...m, ...tail], [c.S, c.T, ...m, ...tail]);
    else out.push([c.S, ...m, ...tail]);
  }
  if (!c.T && c.P && c.P.startsWith('在')) out.push([c.P, c.S, ...(c.A ? [c.A] : []), ...tail]);
  if (c.T && c.P && c.P.startsWith('在')) out.push([c.T, c.P, c.S, ...(c.A ? [c.A] : []), ...tail]);
  const seen = new Set();
  return out.filter((o) => { const k = o.join('|'); if (seen.has(k)) return false; seen.add(k); return true; });
}
const parseRoles = (str) => Object.fromEntries(str.split('|').map((x) => x.split(':')));
const ALL_LIANCI = [
  ...LIANCI2.map((s) => {
    const c = parseRoles(s);
    const [v, ...alts] = lianciOrders(c);
    const note = c.T ? `「${c.T}」放在最前面或「${c.S}」后面都通顺` : '先找「谁」，再连上「在哪里 / 怎么样地」和「干什么」';
    return { v, alts, note };
  }),
  ...LIANCI_NEW.map((x) => ({ ...x, note: '先找句子主干和关联词/「把」「被」字的位置，连好后再通读一遍' })),
];

// ---------- 句子排序（90 条，全部 4~6 句） ----------
const CUES = ['第一步', '第二步', '第三步', '紧接着', '接着', '然后', '最后', '后来', '终于', '不久', '不一会儿', '过了一会儿', '过了几天', '过了一个星期', '过了一些日子', '又过了', '几年过去了', '从此', '从那以后', '一开始', '刚开始', '刚搬回来时', '第一天', '第三天', '第五天', '半个月后', '早上', '中午', '傍晚', '晚上', '春天', '夏天', '秋天', '冬天', '星期一', '星期三', '星期五', '比赛前', '比赛那天', '比赛开始前', '上台前', '生日那天', '第二天', '一个月后', '半岁时', '一岁多', '雨停后', '写完后', '写好后', '刷完后', '吃过饭', '吃完早饭', '一进门', '一进大厅', '一走进校门', '一进大棚', '原来', '突然', '回来一看', '这时', '放学了', '下课了', '先', '再'];
function cueOf(sen) {
  let best = null, at = Infinity;
  for (const c of CUES) { const i = sen.indexOf(c); if (i >= 0 && (i < at || (i === at && c.length > best.length))) { best = c; at = i; } }
  return best;
}
const ALL_PAIXU = [...PAIXU2.filter((p) => p.length >= 4), ...PAIXU3, ...PAIXU_NEW];

// ---------- 把句子写具体生动（61 条写具体 + 24 条辨描写方法） ----------
const MIAOXIE_TYPES = ['动作描写', '神态描写', '语言描写', '心理描写', '外貌描写', '环境描写'];
const MIAOXIE_DEF = {
  动作描写: '用一连串动词写出人物怎么做的',
  神态描写: '写出人物脸上的表情、眼神和神情变化',
  语言描写: '直接写出人物说的话，常带引号',
  心理描写: '写出人物心里的想法、感受，常有「心想」「心里想」',
  外貌描写: '写出人物或动物的长相、衣着、样子',
  环境描写: '写出周围的天气、景色、声音等环境特点',
};
const JUTI_ITEMS = (() => {
  const byT = {};
  return JUTI.map((it) => {
    byT[it.t] = (byT[it.t] || 0) + 1;
    const askType = byT[it.t] <= 8 && byT[it.t] % 2 === 0;
    return { ...it, mode: askType ? 'type' : 'rich' };
  });
})();

// ======================================================================
export default [
  // 1. 把字句与被字句
  cover({
    id: 'yw-jz-babei', unit: UNIT, name: '把字句与被字句', level: 1,
    tip: '把字句、被字句互换：做事的人（或物）和被处置的对象交换位置，意思不能变',
    items: ALL_BABEI,
    genItem(r, x) {
      const pre = x.pre || '';
      const ba = `${x.a}${pre}把${x.b}${x.vp}。`, bei = `${x.b}被${x.a}${pre}${x.vp}。`;
      const baSwap = `${x.b}${pre}把${x.a}${x.vp}。`, beiSwap = `${x.a}被${x.b}${pre}${x.vp}。`;
      const toBei = r.bool();
      const [src, ok, w1, w2] = toBei ? [ba, bei, beiSwap, baSwap] : [bei, ba, baSwap, beiSwap];
      return {
        q: `把下面的句子改成「${toBei ? '被' : '把'}」字句，哪一句改得对？\n${src}`,
        answer: [pickOne(r, [ok, w1, w2])],
        steps: [
          toBei ? '把字句改被字句：把「把」后面的事物提到最前面，接着写「被」和做事的人或物，意思不变'
            : '被字句改把字句：把「被」后面做事的人或物提到最前面，接着写「把」和被处置的事物，意思不变',
          `做事的是「${x.a}」，被处置的是「${x.b}」`,
          `「${w1}」把谁对谁做事弄反了，意思变了`,
          `所以选「${ok}」`,
        ],
        hint: '先找准：谁是主动做事的？什么是被处置的？',
      };
    },
  }),

  // 2. 陈述句与反问句
  cover({
    id: 'yw-jz-fanwen', unit: UNIT, name: '陈述句与反问句', level: 2,
    tip: '陈述句、反问句互换：加减「难道……吗」「怎么能……呢」，肯定变否定、否定变肯定，问号句号互换',
    items: ALL_FANWEN,
    genItem(r, it) {
      if (it.dir === 'f') {
        const neg = /不|没/.test(it.c);
        const w2 = it.w2 || it.c.replace(/。$/, '吗？');
        const w3 = it.r.replace(/？$/, '。');
        return {
          q: `把下面的陈述句改成反问句，意思不变：\n${it.c}`,
          answer: [pickOne(r, [it.r, it.w, w2, w3])],
          steps: [
            '陈述句改反问句：加反问词（「难道……吗」或「怎么能……呢」），肯定改否定、否定改肯定，句末用问号',
            neg ? '原句含否定词，改成反问句要去掉它，意思才不变' : '原句是肯定句，改成反问句要加上否定词，意思才不变',
            `「${it.w}」意思和原句相反；「${w2}」只是普通疑问句；「${w3}」句末漏了问号`,
            `所以选「${it.r}」`,
          ],
          hint: '改成反问句后读一读，意思要和原句一样，句末要用问号',
        };
      }
      const w2 = it.r.replace(/。$/, '吗？');
      const w3 = it.f.replace(/？$/, '。');
      return {
        q: `把下面的反问句改成陈述句，意思不变：\n${it.f}`,
        answer: [pickOne(r, [it.r, it.w, w2, w3])],
        steps: [
          '反问句改陈述句：去掉反问词和语气词，否定变肯定、肯定变否定，问号改句号',
          `「${it.f}」真正表达的意思是：${it.r}`,
          `「${it.w}」意思改反了；「${w3}」没有去掉反问词；「${w2}」还是问句`,
          `所以选「${it.r}」`,
        ],
        hint: '先想清楚这个反问句真正想表达什么意思，再去掉反问词、改成句号',
      };
    },
  }),

  // 3. 双重否定句转换
  cover({
    id: 'yw-jz-shuangfou', unit: UNIT, name: '双重否定句转换', level: 2,
    tip: '双重否定等于肯定：不能不 = 必须，没有……不 = 都，不得不 = 只好，非……不可 = 一定要',
    items: ALL_SHUANGFOU,
    genItem(r, x) {
      if (r.bool()) {
        return {
          q: `把下面的句子改成双重否定句，意思不变：\n${x.k}`,
          answer: [pickOne(r, [x.s, x.n, x.f])],
          steps: [
            '双重否定句用两个否定词表示肯定，常用「不能不」「不得不」「没有……不」「非……不可」「无不」',
            `「${x.s}」含两个否定词，意思和原句相同，语气更强`,
            `「${x.n}」只有一个否定，意思反了；「${x.f}」是反问句，不是双重否定句`,
            `所以选「${x.s}」`,
          ],
          hint: '数一数句子里有几个否定词，改成后意思要还是肯定的，且不是问句',
        };
      }
      return {
        q: `把下面的双重否定句改成肯定句，意思不变：\n${x.s}`,
        answer: [pickOne(r, [x.k, x.n, x.f])],
        steps: [
          '双重否定改肯定：把两个否定词一起换成肯定的说法，意思不变',
          `「${x.s}」的意思就是「${x.k}」`,
          `「${x.n}」意思反了；「${x.f}」是反问句，不是肯定的陈述句`,
          `所以选「${x.k}」`,
        ],
        hint: '两个否定抵消后表示肯定，把「不能不」「没有……不」换成肯定说法',
      };
    },
  }),

  // 4. 直述句与转述句
  cover({
    id: 'yw-jz-zhuan', unit: UNIT, name: '直述句与转述句', level: 2,
    tip: '直述改转述：冒号改逗号、去引号，人称跟着说话人和听话人变，「这/来」常改「那/去」',
    items: ALL_YINYU,
    genItem(r, x) {
      const dir = `${x.sp}：“${x.q}${x.e}”`;
      const ind = `${x.sp}，${x.jq}。`;
      const hasDem = (x.q.includes('这') && x.jq.includes('那')) || (x.q.includes('来') && x.jq.includes('去'));
      if (r.bool()) {
        const w1 = `${x.sp}，${x.q}。`;
        const w2 = x.ask ? `${x.sp}，${x.jq}？` : `${x.sp}：“${x.jq}${x.e}”`;
        const w3 = `${x.sp}，${x.wq}。`;
        return {
          q: `把下面的直述句（直接引语）改成转述句（间接引语）：\n${dir}`,
          answer: [pickOne(r, [ind, w1, w2, w3])],
          steps: [
            '直述改转述：①冒号改逗号、去掉引号；②「我」改说话人，「你」改听话人；③问号、感叹号一般改句号' + (hasDem ? '；④「这/来」跟着改「那/去」' : ''),
            `${x.sp}，引号里的「${x.q}」转述后应是「${x.jq}」`,
            `「${w1}」没改人称；「${w2}」${x.ask ? '转述后不再是直接提问，句末应改句号' : '还留着冒号和引号'}；「${w3}」人称改错了`,
            `所以选「${ind}」`,
          ],
          hint: '先去引号、冒号改逗号，再想清楚「我」「你」分别指谁',
        };
      }
      const w1 = `${x.sp}：“${x.jq}${x.e}”`;
      const w2 = `${x.sp}：“${x.wq}${x.e}”`;
      const w3 = `${x.sp}：${x.q}${x.e}`;
      return {
        q: `把下面的转述句（间接引语）改成直述句（直接引语）：\n${ind}`,
        answer: [pickOne(r, [dir, w1, w2, w3])],
        steps: [
          '转述改直述：①逗号改冒号、加上引号；②换回说话人的口气（自称「我」，对听话人称「你」）；③句末标点放引号里',
          `${x.sp}，把「${x.jq}」还原成说话人亲口说的话是「${x.q}」`,
          `「${w1}」人称没改回说话人口气；「${w2}」人称改错了；「${w3}」漏了引号`,
          `所以选「${dir}」`,
        ],
        hint: '想象说话人正面对听话人亲口说出这句话，别忘了冒号和引号',
      };
    },
  }),

  // 5. 缩句与扩句
  cover({
    id: 'yw-jz-kuosuo', unit: UNIT, name: '缩句与扩句', level: 2,
    tip: '缩句去修饰留主干（保留否定词和「着了过」）；扩句主干不变、搭配恰当、语序正确',
    items: ALL_KUOSUO,
    genItem(r, x) {
      if (x.mode === 'suo') {
        const full = ksJoin(x) + '。', ok = ksStem(x) + '。';
        const cand = [];
        if (x.n) cand.push({ s: [x.s, x.v, x.o].map((v) => v || '').join('') + '。', why: `丢了否定词「${x.n}」，意思反了`, prio: 1 });
        const m = x.v.match(/[着了过]$/);
        if (m) cand.push({ s: [x.s, x.n, x.v.slice(0, -1), x.o].map((v) => v || '').join('') + '。', why: `丢了「${m[0]}」，缩句时动词后的「着、了、过」要保留`, prio: 1 });
        if (x.d) cand.push({ s: [x.s, x.d, x.n, x.v, x.o].map((v) => v || '').join('') + '。', why: `「${x.d}」是修饰成分，还没去掉` });
        if (x.a) cand.push({ s: [x.a, x.s, x.n, x.v, x.o].map((v) => v || '').join('') + '。', why: `「${x.a}」是修饰「${x.s}」的，还没去掉` });
        if (x.b) cand.push({ s: [x.s, x.n, x.v, x.b, x.o].map((v) => v || '').join('') + '。', why: `「${x.b}」是修饰「${x.o}」的，还没去掉` });
        if (x.o) cand.push({ s: [x.s, x.n, x.v].map((v) => v || '').join('') + '。', why: `去掉了「${x.o}」，主干不完整` });
        cand.push({ s: [x.n, x.v, x.o].map((v) => v || '').join('') + '。', why: `缺了「谁」：${x.s}` });
        const uniq = cand.filter((c, i) => c.s !== ok && cand.findIndex((d) => d.s === c.s) === i);
        const hi = uniq.filter((c) => c.prio), lo = uniq.filter((c) => !c.prio);
        const ws = [...hi, ...r.sample(lo, Math.max(0, 3 - hi.length))].slice(0, 3);
        const cut = [x.a, x.d, x.b].filter(Boolean).map(Q).join('');
        return {
          q: `把下面的句子缩到最简（保留主干和原意）：\n${full}`,
          answer: [pickOne(r, [ok, ...ws.map((w) => w.s)])],
          steps: [
            '缩句要去掉「的」「地」前的修饰词和时间、地点，留下「谁 + 干什么（+ 什么）」，否定词和「着、了、过」不能删',
            `去掉${cut}，留下主干「${ok}」`,
            `「${ws[0].s}」${ws[0].why}`,
            `所以选「${ok}」`,
          ],
          hint: '先划掉「的」「地」前面的修饰语，再检查否定词和「着、了、过」有没有保留',
        };
      }
      const ok = ksJoin(x) + '。', stem = ksStem(x);
      const altX = { ...x, ...x.alt }, altS = ksJoin(altX) + '。';
      const bk = Object.keys(x.bad)[0], badS = ksJoin({ ...x, ...x.bad }) + '。';
      const luan = [x.s, x.a, x.d, x.n, x.v, x.b, x.o].map((v) => v || '').join('') + '。';
      return {
        q: `给「${stem}」扩句（加修饰词语，不改变原意），哪一句扩得最好？`,
        answer: [pickOne(r, [ok, altS, badS, luan])],
        steps: [
          '扩句要守住三条：主干不能变、加的修饰词要搭配恰当、语序要通顺',
          `「${altS}」把主干改成了「${ksStem(altX)}」，改变了原意`,
          `「${badS}」中「${x.bad[bk]}」与「${ksTarget(x, bk)}」搭配不当；「${luan}」语序不对`,
          `所以选「${ok}」`,
        ],
        hint: '先检查主干有没有被改掉，再读一读搭配和语序通不通顺',
      };
    },
  }),

  // 6. 关联词填空
  cover({
    id: 'yw-jz-guanlian', unit: UNIT, name: '关联词填空', level: 2,
    tip: '选关联词先判断前后分句的关系，再注意成对搭配：只有……才、只要……就、即使……也、无论……都',
    items: GL,
    genItem(r, it) {
      const single = !it.a.includes('|');
      const d0 = it.d.find((d) => GL_REL[d] && GL_REL[d] !== it.t);
      return {
        q: `选择恰当的关联词填空：\n${glBlank(it.s)}`,
        answer: [pickOne(r, [it.a, ...it.d].map(glShow))],
        steps: [
          single ? '关联词常成对出现：先看句中已有的关联词，再找能配对且合乎句意的词'
            : '先读懂前后分句的关系（因果、转折、递进、假设、条件、选择、并列），再选对应关联词',
          `${it.why}，属于${it.t}关系`,
          ...(d0 ? [`「${glShow(d0)}」表${GL_REL[d0]}关系，填进去句意不通`] : []),
          `填好是：${glFill(it.s, it.a)}`,
        ],
        hint: '把每个选项代进句子里读一遍，既要配对正确，又要意思通顺',
      };
    },
  }),

  // 7. 复句关系判断
  cover({
    id: 'yw-jz-guanxi', unit: UNIT, name: '复句关系判断', level: 2,
    tip: '判断复句关系：一看成对关联词，二想前后分句的意思（并列、递进、转折、因果、假设、条件、选择）',
    items: ALL_GX,
    genItem(r, it) {
      const ban = new Set([it.t, ...(it.x || [])]);
      const conf = REL_CONF[it.t] && !ban.has(REL_CONF[it.t]) ? REL_CONF[it.t] : null;
      const rest = Object.keys(REL_DEF).filter((t) => !ban.has(t) && t !== conf);
      const others = conf ? [conf, ...r.sample(rest, 2)] : r.sample(rest, 3);
      return {
        q: `下面句子中的关联词表示什么关系？\n${it.s}`,
        answer: [pickOne(r, [it.t, ...others])],
        steps: [
          '判断复句关系：先圈出句中关联词，再看前后分句的逻辑',
          `「${it.k}」表示${it.t}关系：${REL_DEF[it.t]}`,
          ...(conf ? [`注意区别${conf}关系：${REL_DEF[conf]}`] : []),
          `所以选「${it.t}」`,
        ],
        hint: '先找句子里成对出现的关联词，再想想前后两句话是怎么连在一起的',
      };
    },
  }),

  // 8. 病句：找病因
  cover({
    id: 'yw-jz-bingyin', unit: UNIT, name: '病句：找病因', level: 2,
    tip: '查病句口诀：一查成分残缺，二查搭配用词，三查重复语序，四查前后矛盾、归类与逻辑',
    items: ALL_BING,
    genItem(r, it) {
      const ban = new Set([it.t, ...(it.x || []), ...(BING_BAN[it.t] || [])]);
      const others = r.sample(BING_TYPES.filter((t) => !ban.has(t)), 3);
      return {
        q: `下面这句话有语病，它的病因是什么？\n${it.bad}`,
        answer: [pickOne(r, [it.t, ...others])],
        steps: [
          '找病因先抓主干看缺不缺成分，再查搭配、用词、重复、语序，最后看前后矛盾、归类与逻辑',
          it.why,
          `这属于「${it.t}」：${BING_DEF[it.t]}`,
          `正确改法：${it.fix}`,
        ],
        hint: '把句子慢读一遍，找出读着最别扭的那一处',
      };
    },
  }),

  // 9. 修改病句与判正误
  cover({
    id: 'yw-jz-gaibing', unit: UNIT, name: '修改病句与判正误', level: 2,
    tip: '修改病句要「对症下药、少改原意」；判正误要逐句检查成分、搭配、重复、语序、矛盾和逻辑',
    items: GAI_ITEMS,
    genItem(r, it) {
      if (it.mode === 'fix') {
        return {
          q: `修改下面的病句，哪一句改得完全正确？\n原句：${it.bad}`,
          answer: [pickOne(r, [it.fix, it.bad, it.wf[0], it.wf[1]])],
          steps: [
            '修改病句要先找准病因，只改有毛病的地方，不留残病、不改变原意',
            `原句毛病（${it.t}）：${it.why}`,
            '其他几项要么没把原病改掉，要么改完后又出现了新的语病',
            `所以选「${it.fix}」`,
          ],
          hint: '先找出原句哪里有毛病，再看哪一项正好把这处毛病改通顺了',
        };
      }
      if (it.mode === 'ok') {
        const bads = r.sample(ALL_BING.filter((x) => x.bad !== it.bad && x.fix !== it.fix), 3);
        return {
          q: '下面哪一句没有语病？',
          answer: [pickOne(r, [it.fix, ...bads.map((b) => b.bad)])],
          steps: [
            '逐句查：成分完不完整、搭配和用词对不对、有没有重复、语序和逻辑通不通',
            ...bads.map((b) => `「${b.bad}」${b.why}（${b.t}）`),
            `只有「${it.fix}」没有语病`,
          ],
          hint: '把四个句子逐句读一遍，找出其中三句的毛病',
        };
      }
      const oks = r.sample(ALL_BING.filter((x) => x.bad !== it.bad && x.fix !== it.fix), 3);
      return {
        q: '下面哪一句有语病？',
        answer: [pickOne(r, [it.bad, ...oks.map((o) => o.fix)])],
        steps: [
          '逐句检查主干成分、词语搭配、重复、语序和前后逻辑',
          `「${it.bad}」有语病（${it.t}）：${it.why}`,
          `应改成：${it.fix}`,
        ],
        hint: '四句里只有一句藏着语病，慢读每句找别扭的地方',
      };
    },
  }),

  // 10. 连词成句
  cover({
    id: 'yw-jz-lianci', unit: UNIT, name: '连词成句', level: 1,
    tip: '连词成句：先找「谁」和「干什么」，再放好时间、地点、关联词或「把」「被」字，连完读一遍',
    items: ALL_LIANCI,
    genItem(r, it) {
      return {
        q: '把词语卡片排成一句通顺的话：',
        answer: [{ kind: 'order', value: it.v, alts: it.alts || [], sep: '' }],
        steps: [
          it.note,
          `连成通顺的句子：${it.v.join('')}`,
          ...(it.alts?.length ? [`也可以这样排：${it.alts[0].join('')}`] : []),
        ],
        hint: '先找句子的开头（「谁」、时间词或前一个关联词），再顺着往下接',
      };
    },
  }),

  // 11. 句子排序
  cover({
    id: 'yw-jz-paixu', unit: UNIT, name: '句子排序', level: 2,
    tip: '给一段话排序：先找总起句或开头，再抓时间、步骤、地点变化或承接词顺着排',
    items: ALL_PAIXU,
    genItem(r, v) {
      const cues = v.map(cueOf).filter(Boolean);
      return {
        q: '把下面的句子排成一段通顺的话：',
        answer: [{ kind: 'order', value: v, alts: [], sep: '' }],
        steps: [
          '排序先找开头那句（交代总起或起因），再按时间先后、做事步骤或方位顺序往下接',
          cues.length >= 2 ? `抓住顺序线索：${cues.map(Q).join(' → ')}` : '按事情的起因、经过、结果一步步衔接',
          `排好后通读：${v.join('')}`,
        ],
        hint: '先找哪一句适合当开头，再找「先、接着、然后、最后」或时间词',
      };
    },
  }),

  // 12. 仿写句子
  cover({
    id: 'yw-jz-fangxie', unit: UNIT, name: '仿写句子', level: 2,
    tip: '仿写句子要看清例句的句式结构和修辞特点，不能只看意思像，结构也要完全一致',
    items: FANGXIE,
    genItem(r, it) {
      return {
        q: `下面哪一句和例句的句式或写法一致？\n例句：${it.m}`,
        answer: [pickOne(r, [it.ok, ...it.d])],
        steps: [
          `先看例句的特点：${it.k}`,
          `对照四个选项，只有「${it.ok}」完全符合这个特点`,
          `「${it.d[0]}」和例句的结构或写法不一样`,
          `所以选「${it.ok}」`,
        ],
        hint: '先找出例句里反复出现的词、句式结构或修辞手法，再逐项比对',
      };
    },
  }),

  // 13. 把句子写具体生动
  cover({
    id: 'yw-jz-juti', unit: UNIT, name: '把句子写具体生动', level: 2,
    tip: '把句子写具体不能只加「非常非常」，要运用动作、神态、语言、心理、外貌或环境描写画出画面',
    items: JUTI_ITEMS,
    genItem(r, it) {
      if (it.mode === 'type') {
        const ban = new Set([it.t, ...(it.x || [])]);
        const others = r.sample(MIAOXIE_TYPES.filter((t) => !ban.has(t)), 3);
        return {
          q: `下面这句话把画面写得很具体，它主要运用了什么描写方法？\n${it.rich}`,
          answer: [pickOne(r, [it.t, ...others])],
          steps: [
            '判断描写方法，看句子重点刻画了什么：动作、表情神态、说话内容、内心想法、外貌衣着还是周围环境',
            `这句话通过${MIAOXIE_DEF[it.t]}，把「${it.base.replace(/。$/, '')}」写活了`,
            `所以选「${it.t}」`,
          ],
          hint: '看句子重点写了人物的动作、表情、说话、心里想的，还是周围景色',
        };
      }
      return {
        q: `要把「${it.base}」写得更具体生动，哪一句改得最好？`,
        answer: [pickOne(r, [it.rich, ...it.d])],
        steps: [
          '把句子写具体要写出看得见、听得见的细节，不能只堆砌「非常」「很」，更不能把原意改反',
          `「${it.rich}」运用了${it.t}（${MIAOXIE_DEF[it.t]}），既具体生动又符合原意`,
          `「${it.d[0]}」只是重复或加程度词，仍然空洞；「${it.d[1]}」意思和原句相反了`,
          `所以选「${it.rich}」`,
        ],
        hint: '既要写出具体画面，又不能改变原句想表达的意思',
      };
    },
  }),
];
