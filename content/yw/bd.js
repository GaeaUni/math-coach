// 标点符号（新版，不分年级，全集）：基础标点与顿逗分号、引号与提示语位置、冒号省略号破折号作用、标点找错与辨析。
import { cover, pickOne } from './kit.js';
import { BD_OK, BD_BAD } from './data/ju-bing.js';
import { BD_JUMO, BD_DUNDOU, BD_FENHAO, BD_SHUMING } from './data/bd-jichu.js';
import { BD_TISHI, BD_YINWEN } from './data/bd-yinhao.js';
import { BD_SHENGLUE, BD_POZHE, BD_MAOHAO } from './data/bd-zuoyong.js';
import { BD_OK_NEW, BD_BAD_NEW } from './data/bd-biansi.js';

const UNIT = '标点符号';
const bold = (s, mark) => s.split(mark).join(`**${mark}**`);

/** 选择题小工具：right 正确项，wrongs [{s, why}]，取 k 个不重复干扰项 */
function mc(r, right, wrongs, k = 3) {
  const seen = new Set([right]), ws = [];
  for (const w of r.shuffle(wrongs)) {
    if (!w || !w.s || seen.has(w.s)) continue;
    seen.add(w.s); ws.push(w);
    if (ws.length === k) break;
  }
  return { answer: pickOne(r, [right, ...ws.map((w) => w.s)]), ws };
}

// ---------- 1. 基础标点与顿号逗号分号（94 条）----------
const JICHU_ITEMS = [
  ...BD_JUMO.map((x) => ({ k: 'jumo', ...x })),
  ...BD_DUNDOU.map((x) => ({ k: 'dundou', ...x })),
  ...BD_FENHAO.map((x) => ({ k: 'fenhao', ...x })),
  ...BD_SHUMING.map((x) => ({ k: 'shuming', ...x })),
];

// ---------- 2. 引号与提示语位置（90 条）----------
const YINHAO_ITEMS = [
  ...BD_TISHI.map((x) => ({ k: 'tishi', ...x })),
  ...BD_YINWEN.map((x) => ({ k: 'yinwen', ...x })),
];

// ---------- 3. 冒号、省略号、破折号的作用（96 条）----------
const SL_F = { 1: '表示列举的省略', 2: '表示说话断断续续', 3: '表示声音的延续', 4: '表示语意未尽、话没说完' };
const SL_WHY = {
  1: '省略号前面列举了好几样，后面还有很多没有一一列出来（注意：用了省略号就不能再加「等」）',
  2: '说话的人因为紧张、害怕、难过或气喘，话被隔成了一截一截的',
  3: '省略号紧跟在拟声词后面，表示声音持续不断地响',
  4: '话说到这里停住了，后面的意思留给读者去体会或想象',
};
const PZ_F = { 1: '表示解释说明', 2: '表示声音的延长', 3: '表示话题的转换', 4: '表示意思的递进' };
const PZ_WHY = {
  1: '破折号后面的内容是在解释、说明前面提到的事物或道理',
  2: '破折号紧跟在声音或呼喊词后面，表示声音拉得很长',
  3: '破折号前后说的是两件毫不相干的事，话题突然转开了',
  4: '破折号后面的意思比前面更进了一层，程度加深或步步推进',
};
const MH_F = {
  1: '提示下文（总起分述）',
  2: '总结上文',
  3: '引出直接说的话',
  4: '用在称呼语后面，提起下文',
};
const MH_WHY = {
  1: '冒号前面总说一句，后面接着分项展开具体描写或列举，是提示下文',
  2: '冒号前面分项列举了好几件事或几个方面，后面用一句话总括，是总结上文',
  3: '冒号用在「说」「问」「宣布」等提示语后面，引出人物直接说的话',
  4: '冒号用在书信、发言稿开头的称呼语后面，提起下面要说的内容',
};
const ZUOYONG_ITEMS = [
  ...BD_SHENGLUE.map((x) => ({ k: 'sl', ...x })),
  ...BD_POZHE.map((x) => ({ k: 'pz', ...x })),
  ...BD_MAOHAO.map((x) => ({ k: 'mh', ...x })),
];

// ---------- 4. 标点找错与辨析（104 条：52 选正确 + 52 选错误，覆盖全部新旧高频考点）----------
const ALL_BD_OK = [...BD_OK_NEW, ...BD_OK];
const ALL_BD_BAD = [...BD_BAD_NEW, ...BD_BAD];
const BIANSI_ITEMS = [
  ...BD_OK_NEW.map((s) => ({ mode: 'ok', s })),
  ...BD_OK.filter((_, i) => i % 2 === 0).slice(0, 26).map((s) => ({ mode: 'ok', s })),
  ...BD_BAD_NEW.map((b) => ({ mode: 'bad', ...b })),
  ...BD_BAD.filter((_, i) => i % 2 === 0).slice(0, 30).map((b) => ({ mode: 'bad', ...b })),
];

// ======================================================================
export default [
  // 1. 基础标点与顿号逗号分号
  cover({
    id: 'yw-bd-jichu', unit: UNIT, name: '基础标点与顿逗分号', level: 1,
    tip: '无疑而问用句号；并列词语用顿号、概数不用顿号；并列分句含逗号时用分号；作品名才用书名号',
    items: JICHU_ITEMS,
    genItem(r, it) {
      if (it.k === 'jumo') {
        return {
          q: `下面句子末尾该用什么标点？\n${it.s}{0}`,
          answer: [pickOne(r, [it.p, ...['。', '？', '！'].filter((x) => x !== it.p)])],
          steps: [
            '判断句末标点要看整句话的语气：陈述用「。」（含疑问词但不是提问的也用「。」），提问或反问用「？」，强烈感叹用「！」',
            it.why,
            `填好是：${it.s}${it.p}`,
          ],
          hint: '先想清楚整句话是在告诉别人一件事、在提问，还是在强烈赞叹',
        };
      }
      if (it.k === 'dundou') {
        const opts = it.opts || [it.p, it.p === '、' ? '，' : '、'];
        const fill = it.p === '不加标点' ? it.s.replace('__', '') : it.s.replace('__', it.p);
        return {
          q: `句子中横线处应该填什么标点？\n${it.s.replace('__', '{0}')}`,
          answer: [pickOne(r, [it.p, ...opts.filter((x) => x !== it.p)])],
          steps: [
            it.opts
              ? '相邻两个数字连用：表示大概数目（概数）时不用顿号，表示两个确定的项目（确数）时用顿号'
              : '句子里并列词语之间用顿号「、」；分句之间或句中一般停顿用逗号「，」',
            it.why,
            `正确写法：${fill}`,
          ],
          hint: it.opts ? '想一想这里说的是大概的数，还是明确的两个并列项？' : '看看空的前后是并列词语，还是两个分句？',
        };
      }
      if (it.k === 'fenhao') {
        return {
          q: `句子中横线处应该填什么标点？\n${it.s.replace('__', '{0}')}`,
          answer: [pickOne(r, ['；', '，', '、', '：'])],
          steps: [
            '并列分句内部已经用了逗号时，分句之间要用分号「；」来分清层次',
            it.why,
            `填好是：${it.s.replace('__', '；')}`,
          ],
          hint: '看看前后并列的分句里面是不是已经用了逗号，或后面有没有出现分号',
        };
      }
      const right = it.use ? '应该用书名号《 》' : '不用书名号';
      const wrong = it.use ? '不用书名号' : '应该用书名号《 》';
      return {
        q: `下面句子中画线（加点）的名称，应不应该用书名号？\n${it.s}`,
        answer: [pickOne(r, [right, wrong])],
        steps: [
          '书名号《 》只用于书名、文章、诗篇、报刊、歌曲、电影、画作等作品名；活动、比赛、课程、称号、人名、地名都不用书名号',
          it.why,
          `所以选「${right}」`,
        ],
        hint: '先判断画线的名称是不是书、文章、报刊、歌曲、电影或画作等作品名',
      };
    },
  }),

  // 2. 引号与提示语位置
  cover({
    id: 'yw-bd-yinhao', unit: UNIT, name: '引号与提示语位置', level: 2,
    tip: '提示语在前用冒号，在中间用逗号（切忌用冒号），在后面用句号；独立引文标点在引号里，部分引文在引号外',
    items: YINHAO_ITEMS,
    genItem(r, it) {
      if (it.k === 'yinwen') {
        return {
          q: '下面哪一句中引号和句末标点的位置完全正确？',
          answer: [pickOne(r, [it.ok, it.w1, it.w2])],
          steps: [
            '独立完整引用一句话时，前面用冒号，句末标点放引号里面；引文作句子一部分（非独立引用）时，句末句号放引号外面',
            it.why,
            `所以选「${it.ok}」`,
          ],
          hint: '看引号里的话是前面带冒号的完整独立引语，还是嵌在整句话里作一部分',
        };
      }
      const { pos, p, a, b, e } = it;
      const e1 = it.e1 || '，';
      const e2 = e === '。' ? '，' : e;
      let ok, ws, rule;
      if (pos === '前') {
        ok = `${p}：“${a}，${b}${e}”`;
        rule = '提示语在前：提示语后用冒号，说话内容加双引号，句末标点放在引号里面';
        ws = [
          { s: `${p}，“${a}，${b}${e}”`, why: '提示语在前，后面要用冒号，不能用逗号' },
          { s: `${p}：“${a}，${b}”${e}`, why: '完整引语的句末标点要放在引号里面' },
          { s: `${p}“${a}，${b}${e}”`, why: '提示语后面漏了冒号' },
          { s: `${p}：${a}，${b}${e}`, why: '直接说的话漏了双引号' },
        ];
      } else if (pos === '中') {
        ok = `“${a}${e1}”${p}，“${b}${e}”`;
        rule = '提示语在中间：说的话分成两半各自加引号，提示语放在引号外，提示语后面一定要用逗号（不能用冒号）';
        ws = [
          { s: `“${a}${e1}”${p}：“${b}${e}”`, why: '提示语在中间时，后面要用逗号，绝对不能用冒号' },
          { s: `“${a}${e1}${p}，${b}${e}”`, why: '提示语不能放进引号里面' },
          { s: `“${a}${e1}”${p}，${b}${e}`, why: '后一半说的话漏了双引号' },
          { s: `“${a}”${e1}${p}，“${b}${e}”`, why: `前一半末尾的「${e1}」应该放在引号里面` },
        ];
        // 保证「提示语后误用冒号」这个最易错干扰项一定出现
        const m = mc(r, ok, ws.slice(1), 2);
        const opts = r.shuffle([ok, ws[0].s, ...m.ws.map((w) => w.s)]);
        return {
          q: '选出标点符号完全正确的一句（提示语在中间）：',
          answer: [{ kind: 'choice', options: opts, value: ok }],
          steps: [rule, `「${ws[0].s}」${ws[0].why}`, ...m.ws.map((w) => `「${w.s}」${w.why}`), `所以选「${ok}」`],
          hint: '提示语夹在说话中间时，重点检查提示语后面是不是逗号，以及两半话是否都加了引号',
        };
      } else {
        ok = `“${a}，${b}${e2}”${p}。`;
        rule = '提示语在后面：引号里句末的句号改逗号（问号、感叹号不变），提示语后面用句号';
        ws = [
          { s: `“${a}，${b}${e2}”${p}：`, why: '提示语在后面，末尾要用句号，不能用冒号' },
          e === '。'
            ? { s: `“${a}，${b}。”${p}。`, why: '提示语在后面，引号末尾的句号应该改成逗号' }
            : { s: `“${a}，${b}”${e}${p}。`, why: `「${e}」应该放在引号里面` },
          { s: `“${a}，${b}${e2}”，${p}。`, why: '后引号后面不能再多加一个逗号' },
          { s: `“${a}，${b}${e2}”${p}`, why: '提示语末尾漏了句号' },
        ];
      }
      const m = mc(r, ok, ws);
      return {
        q: `选出标点符号完全正确的一句（提示语在${pos}面）：`,
        answer: [m.answer],
        steps: [rule, ...m.ws.map((w) => `「${w.s}」${w.why}`), `所以选「${ok}」`],
        hint: pos === '前' ? '检查提示语后是不是冒号、句末标点是不是在引号里' : '检查引号里是不是逗号/问号/感叹号、提示语后是不是句号',
      };
    },
  }),

  // 3. 冒号、省略号、破折号的作用
  cover({
    id: 'yw-bd-zuoyong', unit: UNIT, name: '冒号省略号破折号', level: 2,
    tip: '结合上下文看标点作用：冒号常提示下文或总结上文，省略号表列举/断续/延续/未尽，破折号表解释/延长/转折/递进',
    items: ZUOYONG_ITEMS,
    genItem(r, it) {
      if (it.k === 'sl') {
        const ban = new Set([it.f, ...(it.x || [])]);
        const others = [1, 2, 3, 4].filter((f) => !ban.has(f));
        return {
          q: `下面句子中省略号的作用是什么？\n${bold(it.s, '……')}`,
          answer: [pickOne(r, [it.f, ...others].map((f) => SL_F[f]))],
          steps: [
            '判断省略号的作用，看省略号前后写的是列举的事物、人物断续的说话、持续的声音，还是留白未说完的意思',
            SL_WHY[it.f],
            `所以选「${SL_F[it.f]}」`,
          ],
          hint: '先看省略号出现在列举中、人物对话中，还是拟声词后面',
        };
      }
      if (it.k === 'pz') {
        const others = [1, 2, 3, 4].filter((f) => f !== it.f);
        return {
          q: `下面句子中破折号的作用是什么？\n${bold(it.s, '——')}`,
          answer: [pickOne(r, [it.f, ...others].map((f) => PZ_F[f]))],
          steps: [
            '判断破折号的作用，看后面是在解释说明前面、拉长声音、突然换话题，还是意思更进一层',
            PZ_WHY[it.f],
            `所以选「${PZ_F[it.f]}」`,
          ],
          hint: '读一读破折号前后的内容：是解释、拉长声音、转话题，还是意思一步步递进？',
        };
      }
      const ban = new Set([it.f, ...(it.x || [])]);
      const others = [1, 2, 3, 4].filter((f) => !ban.has(f));
      return {
        q: `下面句子中冒号的作用是什么？\n${bold(it.s, '：')}`,
        answer: [pickOne(r, [it.f, ...others].map((f) => MH_F[f]))],
        steps: [
          '冒号常见作用：提示下文（总起分述）、总结上文、引出直接说的话、用在称呼语后面提起下文',
          MH_WHY[it.f],
          `所以选「${MH_F[it.f]}」`,
        ],
        hint: '看看冒号前面和后面分别写了什么：是先总后分、先分后总，还是引出说话或称呼？',
      };
    },
  }),

  // 4. 标点找错与辨析
  cover({
    id: 'yw-bd-biansi', unit: UNIT, name: '标点找错与辨析', level: 2,
    tip: '逐句查：句末语气、顿号与「和」及概数、提示语标点、引号内外标点、省略号不连「等」、书名号范围',
    items: BIANSI_ITEMS,
    genItem(r, it) {
      if (it.mode === 'ok') {
        const bads = r.sample(ALL_BD_BAD, 3);
        return {
          q: '下面哪一句标点符号用得完全正确？',
          answer: [pickOne(r, [it.s, ...bads.map((b) => b.s)])],
          steps: [
            '逐句排查常见标点错处：无疑而问用句号、概数不用顿号、顿号不与「和」连用、提示语位置、省略号不连「等」、书名号范围',
            ...bads.map((b) => `「${b.s}」${b.why}`),
            `只有「${it.s}」标点完全正确`,
          ],
          hint: '先找最明显的破绽：问号、顿号、冒号、省略号后面有没有「等」、书名号是不是作品名',
        };
      }
      const oks = r.sample(ALL_BD_OK, 3);
      return {
        q: '下面哪一句标点符号用得有错误？',
        answer: [pickOne(r, [it.s, ...oks])],
        steps: [
          '逐句检查每处标点是否合乎规范',
          `「${it.s}」有错误：${it.why}`,
          '其余三句标点使用均正确',
        ],
        hint: '四句里只有一句标点用错了，重点盯住问号、顿号、冒号、引号、省略号和书名号',
      };
    },
  }),
];
