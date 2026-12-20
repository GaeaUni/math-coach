// 日积月累（新版，不分年级）：统编版一年级上册～四年级上册全部语文园地日积月累、对韵、节气与传统文化全集。
// 数据在 ./data/jl-*.js，全为 cover() 全集题型，按册次（一上→四上）排序。
import { cover, pickOne } from './kit.js';
import BQ_1 from './data/jl-buquan.js';
import BQ_2 from './data/jl-buquan-2.js';
import YY_1 from './data/jl-yunyong.js';
import YY_2 from './data/jl-yunyong-2.js';
import DZ_1 from './data/jl-duizi.js';
import DZ_2 from './data/jl-duizi-2.js';
import CT_1 from './data/jl-chuantong.js';
import CT_2 from './data/jl-chuantong-2.js';

const UNIT = '日积月累';

export default [
  // 1. 名言谚语歇后语补全
  cover({
    id: 'yw-jl-buquan', unit: UNIT, name: '名言谚语歇后语补全', level: 1,
    tip: '背名言、谚语和歇后语要连着意思一起记，手写时看清同音字和偏旁',
    items: [...BQ_1, ...BQ_2],
    genItem(r, it) {
      if (it.k === 'h') {
        return {
          q: `补全${it.kind}：\n${it.q}`,
          answer: [{ kind: 'hanzi', value: it.a }],
          hint: `出自${it.src}，先小声把整句话背一遍，再按笔顺写准确。`,
          steps: [
            '先结合句意把整句话背完整，再留心易错字的字形与笔顺',
            `出自${it.src}：${it.full}`,
            it.m,
            `所以写「${it.a}」`,
          ],
        };
      }
      return {
        q: `补全${it.kind}：\n${it.q}`,
        answer: [pickOne(r, it.opts)],
        hint: `出自${it.src}，先想想前半句打的比方或表达的道理。`,
        steps: [
          '先理解前半句的意思（歇后语注意谐音和比喻），再对应选出后半句',
          `出自${it.src}：${it.full}`,
          it.m,
          `所以选「${it.a}」`,
        ],
      };
    },
  }),

  // 2. 名言谚语情境运用
  cover({
    id: 'yw-jl-yunyong', unit: UNIT, name: '名言谚语情境运用', level: 2,
    tip: '先抓清生活情境讲的是哪一类道理（惜时、好问、诚信、团结、改过或天气），再把句子代进去验证',
    items: [...YY_1, ...YY_2],
    genItem(r, [q, opts, why, wrong]) {
      return {
        q,
        answer: [pickOne(r, opts)],
        hint: '抓住情境里的关键词，逐个排除主题对不上的选项。',
        steps: [
          '先判断情境表达的核心主题（如惜时、好问、诚信、团结、气象等），再匹配原意完全吻合的句子',
          why,
          wrong,
          `所以选「${opts[0]}」`,
        ],
      };
    },
  }),

  // 3. 对子与对韵
  cover({
    id: 'yw-jl-duizi', unit: UNIT, name: '对子与对韵', level: 1,
    tip: '对对子要做到字数相同、词类相同、结构一致，意思同类或相反（如「山清」对「水秀」）',
    items: [...DZ_1, ...DZ_2],
    genItem(r, [q, opts, why, wrong]) {
      return {
        q,
        answer: [pickOne(r, opts)],
        hint: '逐个位置比对：名词对名词，形容词对形容词，动词对动词，结构要完全一样。',
        steps: [
          '对仗要逐字对齐：字数相同、词性相同、结构一致，意思同类或相反',
          why,
          wrong,
          `所以选「${opts[0]}」`,
        ],
      };
    },
  }),

  // 4. 传统文化与节气习俗
  cover({
    id: 'yw-jl-chuantong', unit: UNIT, name: '传统文化与节气习俗', level: 2,
    tip: '把节气歌、十二生肖、传统节日日期与习俗、文房四宝等分类成串记忆，不容易混淆',
    items: [...CT_1, ...CT_2],
    genItem(r, [q, opts, why, wrong]) {
      return {
        q,
        answer: [pickOne(r, opts)],
        hint: '先回忆一下对应的歌诀或口诀（如二十四节气歌、十二生肖顺序、传统节日歌）。',
        steps: [
          '调动课本学过的文化常识和口诀，逐项排除容易张冠李戴的干扰项',
          why,
          wrong,
          `所以选「${opts[0]}」`,
        ],
      };
    },
  }),
];
