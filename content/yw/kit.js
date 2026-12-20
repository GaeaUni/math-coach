// 语文题型小工具（新版，不分年级）：全集题型、阅读套题
// 用法见 YW_SPEC.md「全集题型」「阅读理解」两节。

/**
 * 全集题型：一个知识点的全部条目放进 items，App 按顺序一条一条出（错了的过一会儿再出），
 * 每条都做对过一遍算「过完」。genItem(r, item) 用一条出一道题；gen(r) 随机抽一条（校验、例题、测验用）。
 */
export function cover(def) {
  if (!Array.isArray(def.items) || !def.items.length) throw new Error(`${def.id}: items 为空`);
  if (typeof def.genItem !== 'function') throw new Error(`${def.id}: 缺少 genItem`);
  return { subject: 'yw', pool: Math.min(def.items.length, 25), ...def, gen(r) { return def.genItem(r, r.pick(def.items)); } };
}

/**
 * 阅读理解套题：一篇短文 + 一组选择题，App 左边显示短文、右边一题一题作答；每篇是一个条目。
 * passages: [{ title, genre?, by?, p: ['第一段', …], qs: [{ q: '问题', a: ['正确答案', '干扰', '干扰', '干扰'], s: '讲解' }] }]
 */
export function reading({ id, name, tip, level = 2, passages, perDay = 2, ...rest }) {
  return cover({
    id, name, tip, level, unit: '阅读理解', perDay, items: passages, ...rest,
    genItem(r, ps) {
      return {
        passage: { title: ps.title, by: ps.by, p: ps.p },
        q: `读短文《${ps.title}》，回答下面 ${ps.qs.length} 个问题。`,
        answer: ps.qs.map((it, i) => ({ kind: 'choice', label: `${i + 1}. ${it.q}`, options: r.shuffle(it.a), value: it.a[0] })),
        steps: ps.qs.map((it, i) => `第 ${i + 1} 题选「${it.a[0]}」。${it.s}`),
        hint: '每一题都回到短文里找依据：先找到问题说的是哪一段，再读那一段的句子。',
      };
    },
  });
}

/** 选择题小工具：options[0] 是正确答案，自动打乱 */
export const pickOne = (r, options) => ({ kind: 'choice', options: r.shuffle(options), value: options[0] });
