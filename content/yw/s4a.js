// 语文 · 四上同步主攻（统编版四年级上册第一～第八单元全集）
// 面向四年级上册基础薄弱的孩子：每单元配有系统「知识速通课」+ 42~43 条必考全集训练
// 覆盖：重点多音字/易错字音、易错字形/形声字、重点词语语境、语文园地词句段运用、日积月累/古诗文、单元阅读要素微语段实战
import { cover, pickOne } from './kit.js';
import { U1_LESSON, U1_ITEMS, U2_LESSON, U2_ITEMS } from './data/s4a-u12.js';
import { U3_LESSON, U3_ITEMS, U4_LESSON, U4_ITEMS } from './data/s4a-u34.js';
import { U5_LESSON, U5_ITEMS, U6_LESSON, U6_ITEMS } from './data/s4a-u56.js';
import { U7_LESSON, U7_ITEMS, U8_LESSON, U8_ITEMS } from './data/s4a-u78.js';

const UNIT = '四上同步主攻';

function unitSkill({ id, name, tip, lesson, items }) {
  return cover({
    id,
    subject: 'yw',
    unit: UNIT,
    name,
    tip,
    level: 2,
    lesson,
    items,
    genItem(r, [q, opts, steps, hint]) {
      return {
        q,
        answer: [pickOne(r, opts)],
        steps,
        hint,
      };
    },
  });
}

export default [
  unitSkill({
    id: 'yw-s4a-u1',
    name: '四上第一单元·自然之美',
    tip: '边读边调动视觉、听觉、嗅觉想象画面；声音成语与时间短的词要放回语境验证',
    lesson: U1_LESSON,
    items: U1_ITEMS,
  }),
  unitSkill({
    id: 'yw-s4a-u2',
    name: '四上第二单元·提问策略',
    tip: '提问分清局部与全文、内容与写法及生活启示；排比强语势，设问必自问自答',
    lesson: U2_LESSON,
    items: U2_ITEMS,
  }),
  unitSkill({
    id: 'yw-s4a-u3',
    name: '四上第三单元·连续观察',
    tip: '圈时间词看连续观察，品「逐渐/最多/大体上」看准确严谨，背准动物的家与秋日气象谚语',
    lesson: U3_LESSON,
    items: U3_ITEMS,
  }),
  unitSkill({
    id: 'yw-s4a-u4',
    name: '四上第四单元·神话世界',
    tip: '串联起因、经过、结果把握神话内容，品味神奇想象；文言实词要区分古今异义',
    lesson: U4_LESSON,
    items: U4_ITEMS,
  }),
  unitSkill({
    id: 'yw-s4a-u5',
    name: '四上第五单元·把事写清',
    tip: '按起因、经过、结果把事理顺，融合看到的、听到的、想到的及动作语言神态写具体',
    lesson: U5_LESSON,
    items: U5_ITEMS,
  }),
  unitSkill({
    id: 'yw-s4a-u6',
    name: '四上第六单元·童年与批注',
    tip: '从写得好、有疑问、有启发、有体会作批注；透过动作语言神态读懂人物心情变化',
    lesson: U6_LESSON,
    items: U6_ITEMS,
  }),
  unitSkill({
    id: 'yw-s4a-u7',
    name: '四上第七单元·家国情怀',
    tip: '先抓主要人物和几件核心事件，再按因果或先后串联概括全文；反问句语气更强烈',
    lesson: U7_LESSON,
    items: U7_ITEMS,
  }),
  unitSkill({
    id: 'yw-s4a-u8',
    name: '四上第八单元·历史故事',
    tip: '按顺序抓关键情节简要复述，主要详讲、次要略说；用删细节、改转述、换概括词做到长话短说',
    lesson: U8_LESSON,
    items: U8_ITEMS,
  }),
];
