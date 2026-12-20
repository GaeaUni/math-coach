// 方程专题（下）：六～十章（列方程解应用题 → 二元一次方程 → 方程组 → 列方程组解应用题）。
// 约定（和 fc1 一样）：未知数用 x、y；系数和字母之间省略乘号（3x），数和数之间用 ×；减号用半角 ' - '；
// 解都是正整数，过程中不出现负数。讲解里提到「错的方程」时用「」括起来。
import { fig, gcd } from '../js/lib.js';

const S = [];
const FC = { topic: 'fc', grade: 5, term: 1 };
const U6 = '六、列方程解应用题';
const U7 = '七、列方程解应用题（提高）';
const U8 = '八、二元一次方程';
const U9 = '九、解二元一次方程组';
const U10 = '十、列方程组解应用题';

const num = (value, extra = {}) => ({ kind: 'num', value, ...extra });
const choice = (options, value, extra = {}) => ({ kind: 'choice', options, value, ...extra });
/** 系数 + 字母：1 → x，3 → 3x */
const cx = (k, v = 'x') => (k === 1 ? v : `${k}${v}`);
/** 选择题选项：正确项 + 干扰项（去重，最多 n 个），打乱顺序 */
function opts(r, ok, bad, n = 4) {
  const out = [ok];
  for (const b of bad) if (out.length < n && !out.includes(b)) out.push(b);
  return r.shuffle(out);
}

// ---------- 解一元方程的过程行（不含方程本身） ----------
/** kx + m = n（m 可以是 0） */
function sAdd(k, m, n, v = 'x') {
  const L = [], kx = n - m;
  if (m) L.push(`${cx(k, v)} = ${n} - ${m}`, `${cx(k, v)} = ${kx}`);
  if (k !== 1) L.push(`${v} = ${kx} ÷ ${k}`, `${v} = ${kx / k}`);
  return L;
}
/** kx - m = n */
function sSub(k, m, n, v = 'x') {
  const kx = n + m, L = [`${cx(k, v)} = ${n} + ${m}`, `${cx(k, v)} = ${kx}`];
  if (k !== 1) L.push(`${v} = ${kx} ÷ ${k}`, `${v} = ${kx / k}`);
  return L;
}
/** c - kx = n（x 在减号后面：两边同时加 kx） */
function sRev(c, k, n, v = 'x') {
  const kx = c - n, L = [`${c} = ${n} + ${cx(k, v)}`, `${cx(k, v)} = ${c} - ${n}`, `${cx(k, v)} = ${kx}`];
  if (k !== 1) L.push(`${v} = ${kx} ÷ ${k}`, `${v} = ${kx / k}`);
  return L;
}

/** 应用题讲解：设 → 等量关系 → 列方程 → 解 → 检验 → 答 */
function wsteps({ set, rel, eq, solve, check, say }) {
  return [`设${/^[a-z]/.test(set) ? ' ' : ''}${set}。`, `等量关系：${rel}。`, `列方程：${eq}`, { pre: solve.join('\n') }, `检验：${check}，和题目一致 ✓`, `答：${say}。`];
}

// ================= 六、列方程解应用题 =================

// 一步应用题的情境（选方程、列方程共用）：x 是要求的量
function oneStep(r) {
  const nm = r.name();
  return r.pick([
    () => { const x = r.int(15, 90), a = r.int(8, 60), b = x + a; return { q: `${nm}原来有一些故事书，又买了 ${a} 本，现在有 ${b} 本。原来有多少本？`, x, u: '本', set: '原来有 x 本', rel: '原来的本数 + 又买的本数 = 现在的本数', eq: `x + ${a} = ${b}`, solve: sAdd(1, a, b), check: `${x} + ${a} = ${b}`, say: `原来有 ${x} 本`, bad: [[`x - ${a} = ${b}`, '又买了，书变多了，要用加法'], [`x + ${b} = ${a}`], [`${a}x = ${b}`]] }; },
    () => { const x = r.int(40, 120), a = r.int(10, x - 10), b = x - a; return { q: `一桶油用去 ${a} 千克后，还剩 ${b} 千克。这桶油原来有多少千克？`, x, u: '千克', set: '这桶油原来有 x 千克', rel: '原有的 - 用去的 = 剩下的', eq: `x - ${a} = ${b}`, solve: [`x = ${b} + ${a}`, `x = ${x}`], check: `${x} - ${a} = ${b}`, say: `原来有 ${x} 千克`, bad: [[`x + ${a} = ${b}`, '用去了，油变少了，要用减法'], [`${a} - x = ${b}`], [`x ÷ ${a} = ${b}`]] }; },
    () => { const x = r.int(3, 25), a = r.int(3, 12), b = a * x; return { q: `${nm}买了 ${a} 支同样的钢笔，一共花了 ${b} 元。每支钢笔多少元？`, x, u: '元', set: '每支钢笔 x 元', rel: '单价 × 数量 = 总价', eq: `${a}x = ${b}`, solve: sAdd(a, 0, b), check: `${a} × ${x} = ${b}`, say: `每支钢笔 ${x} 元`, bad: [[`x ÷ ${a} = ${b}`, `每支 x 元，买 ${a} 支是 x 的 ${a} 倍，要乘 ${a}，不是除以 ${a}`], [`x + ${a} = ${b}`], [`${b}x = ${a}`]] }; },
    () => { const a = r.int(3, 9), b = r.int(4, 30), x = a * b; return { q: `一根绳子平均剪成 ${a} 段，每段长 ${b} 米。这根绳子原来长多少米？`, x, u: '米', set: '绳子原来长 x 米', rel: '全长 ÷ 段数 = 每段的长', eq: `x ÷ ${a} = ${b}`, solve: [`x = ${b} × ${a}`, `x = ${x}`], check: `${x} ÷ ${a} = ${b}`, say: `原来长 ${x} 米`, bad: [[`${a}x = ${b}`, '全长不知道，是全长 ÷ 段数 = 每段的长，x 在除号前面'], [`x - ${a} = ${b}`], [`${b} ÷ x = ${a}`]] }; },
    () => { const a = r.int(12, 40), x = r.int(4, a - 2), S0 = a * x; return { q: `一块长方形菜地的面积是 ${S0} 平方米，长是 ${a} 米。宽是多少米？`, x, u: '米', set: '宽是 x 米', rel: '长 × 宽 = 长方形的面积', eq: `${a}x = ${S0}`, solve: sAdd(a, 0, S0), check: `${a} × ${x} = ${S0}`, say: `宽是 ${x} 米`, bad: [[`2(${a} + x) = ${S0}`, '这是周长的算法，题目给的是面积'], [`${a} + x = ${S0}`], [`x ÷ ${a} = ${S0}`]] }; },
    () => { const x = r.int(2, 20), a = r.int(2, 15), b = x + a; return { q: `一支钢笔比一个笔记本贵 ${a} 元，钢笔的价钱是 ${b} 元。笔记本多少元？`, x, u: '元', set: '笔记本 x 元', rel: '笔记本的价钱 + 贵的钱数 = 钢笔的价钱', eq: `x + ${a} = ${b}`, solve: sAdd(1, a, b), check: `${x} + ${a} = ${b}`, say: `笔记本 ${x} 元`, bad: [[`x - ${a} = ${b}`, '笔记本便宜，笔记本的价钱再加上贵的钱数才是钢笔的价钱'], [`x + ${b} = ${a}`], [`${a}x = ${b}`]] }; },
    () => { const a = r.int(2, 6), x = r.int(45, 95), S0 = a * x; return { q: `一辆汽车 ${a} 小时行了 ${S0} 千米。这辆汽车每小时行多少千米？`, x, u: '千米', set: '汽车每小时行 x 千米', rel: '速度 × 时间 = 路程', eq: `${a}x = ${S0}`, solve: sAdd(a, 0, S0), check: `${a} × ${x} = ${S0}`, say: `每小时行 ${x} 千米`, bad: [[`x ÷ ${a} = ${S0}`, `${a} 小时行的路是每小时的 ${a} 倍，要乘 ${a}`], [`${S0}x = ${a}`], [`x + ${a} = ${S0}`]] }; },
    () => { const a = r.int(2, 9), x = r.int(12, 60), b = a * x; return { q: `果园里有苹果树 ${b} 棵，是梨树棵数的 ${a} 倍。梨树有多少棵？`, x, u: '棵', set: '梨树有 x 棵', rel: `梨树的棵数 × ${a} = 苹果树的棵数`, eq: `${a}x = ${b}`, solve: sAdd(a, 0, b), check: `${a} × ${x} = ${b}`, say: `梨树有 ${x} 棵`, bad: [[`x ÷ ${a} = ${b}`, `苹果树是梨树的 ${a} 倍，是梨树 × ${a}，不是 ÷ ${a}`], [`x + ${a} = ${b}`], [`${b}x = ${a}`]] }; },
    () => { const x = r.int(30, 99), b = r.int(5, 25), a = x - b; return { q: `${nm}有 ${a} 张邮票，比表哥少 ${b} 张。表哥有多少张邮票？`, x, u: '张', set: '表哥有 x 张', rel: `表哥的张数 - ${b} = ${nm}的张数`, eq: `x - ${b} = ${a}`, solve: [`x = ${a} + ${b}`, `x = ${x}`], check: `${x} - ${b} = ${a}`, say: `表哥有 ${x} 张邮票`, bad: [[`x + ${b} = ${a}`, `${nm}比表哥少，说明表哥多，表哥的张数减去 ${b} 才等于${nm}的`], [`${a} - x = ${b}`], [`${b}x = ${a}`]] }; },
    () => { const a = r.int(35, 50), b = r.int(35, 50), x = r.int(35, 50), s = a + b + x; return { q: `四年级三个班一共有 ${s} 人，一班 ${a} 人，二班 ${b} 人。三班有多少人？`, x, u: '人', set: '三班有 x 人', rel: '一班 + 二班 + 三班 = 总人数', eq: `${a} + ${b} + x = ${s}`, solve: [`${a + b} + x = ${s}`, `x = ${s} - ${a + b}`, `x = ${x}`], check: `${a} + ${b} + ${x} = ${s}`, say: `三班有 ${x} 人`, bad: [[`${a} + x = ${s}`, '漏掉了二班，三个班都要加上'], [`x - ${a} - ${b} = ${s}`], [`${a} + ${b} = x + ${s}`]] }; },
    () => { const x = r.int(8, 40), C = 4 * x; return { q: `一个正方形花坛的周长是 ${C} 米。它的边长是多少米？`, x, u: '米', set: '边长是 x 米', rel: '边长 × 4 = 正方形的周长', eq: `4x = ${C}`, solve: sAdd(4, 0, C), check: `4 × ${x} = ${C}`, say: `边长是 ${x} 米`, bad: [[`x × x = ${C}`, '边长 × 边长是面积，周长是 4 条边加起来'], [`2x = ${C}`], [`x + 4 = ${C}`]] }; },
  ])();
}

S.push(
  {
    ...FC, id: 'fc-yy-rel', unit: U6, name: '找等量关系（一步）', level: 1,
    tip: '先用文字说出「谁和谁相等」，再把不知道的量换成 x',
    lesson: {
      title: '找等量关系',
      body: [
        '应用题里总藏着一句「谁和谁相等」的话，叫**等量关系**。找到它，方程就列出来了。',
        '例：笑笑有一些贴纸，又买了 12 张，现在有 30 张。原来有几张？',
        '先用文字说：原来的张数 + 又买的张数 = 现在的张数。\n再把不知道的「原来的张数」写成 x：',
        { pre: 'x + 12 = 30' },
        '常用的等量关系：\n部分 + 部分 = 总数\n原有的 - 用去的 = 剩下的\n单价 × 数量 = 总价\n速度 × 时间 = 路程\n大的 - 小的 = 相差的数',
        '选好方程，可以解出来**代回题目**看看：x = 18，18 + 12 = 30，对上了。',
        '⚠️ 常见错误：看到「少」就用减法。「小明比表哥少 5 张」，是表哥多，**表哥 - 5 = 小明**。要按意思想谁多谁少，不要只看字眼。',
      ],
    },
    gen(r) {
      const t = oneStep(r);
      const [b0, why] = t.bad[0];
      return {
        q: `${t.q.replace(/[^。？]*？$/, '')}设${t.set}，下面哪个方程是对的？{0}`,
        answer: [choice(opts(r, t.eq, t.bad.map((b) => b[0])), t.eq)],
        steps: [`等量关系：${t.rel}。`, `把 x 放进去：${t.eq}，选它。`, `最容易错选「${b0}」：${why}。`, `解出来 x = ${t.x}，代回题目：${t.check} ✓`],
        hint: '先用文字说出谁和谁相等',
      };
    },
  },
);

// 两步应用题的情境（选方程、列方程共用）
function twoStep(r) {
  const nm = r.name();
  return r.pick([
    () => { const x = r.int(7, 14), a = r.int(3, 4), b = r.int(1, 8), c = a * x + b; return { q: `${nm}爸爸今年 ${c} 岁，比${nm}年龄的 ${a} 倍还多 ${b} 岁。${nm}今年多少岁？`, x, u: '岁', set: `${nm}今年 x 岁`, rel: `${nm}的年龄 × ${a} + ${b} = 爸爸的年龄`, eq: `${a}x + ${b} = ${c}`, solve: sAdd(a, b, c), check: `${a} × ${x} + ${b} = ${c}`, say: `${nm}今年 ${x} 岁`, bad: [[`${a}x - ${b} = ${c}`, `爸爸比 ${a} 倍还多 ${b} 岁，${a} 倍再加上 ${b} 才是爸爸的年龄`], [`${a}(x + ${b}) = ${c}`], [`${cx(b)} + ${a} = ${c}`]] }; },
    () => { const x = r.int(80, 300), a = r.int(2, 4), b = r.int(10, 60), c = a * x - b; return { q: `学校图书室有故事书 ${c} 本，比科技书的 ${a} 倍少 ${b} 本。科技书有多少本？`, x, u: '本', set: '科技书有 x 本', rel: `科技书的本数 × ${a} - ${b} = 故事书的本数`, eq: `${a}x - ${b} = ${c}`, solve: sSub(a, b, c), check: `${a} × ${x} - ${b} = ${c}`, say: `科技书有 ${x} 本`, bad: [[`${a}x + ${b} = ${c}`, `故事书比 ${a} 倍少 ${b} 本，${a} 倍要减去 ${b}`], [`${a}(x - ${b}) = ${c}`], [`x - ${a} × ${b} = ${c}`]] }; },
    () => { const x = r.int(4, 25), a = r.int(3, 6), b = r.int(8, 40), c = a * x + b; return { q: `${nm}买了 ${a} 个同样的笔记本和一个 ${b} 元的文具盒，一共付了 ${c} 元。每个笔记本多少元？`, x, u: '元', set: '每个笔记本 x 元', rel: '笔记本的钱 + 文具盒的钱 = 一共付的钱', eq: `${a}x + ${b} = ${c}`, solve: sAdd(a, b, c), check: `${a} × ${x} + ${b} = ${c}`, say: `每个笔记本 ${x} 元`, bad: [[`${a}(x + ${b}) = ${c}`, `文具盒只有一个，只加一次 ${b}，不能把 ${b} 也乘 ${a}`], [`${a}x = ${c} + ${b}`], [`x + ${a} + ${b} = ${c}`]] }; },
    () => { const x = r.int(5, 30), a = r.int(2, 5), b = r.int(3, 30), c = a * x + b; return { q: `${nm}带了 ${c} 元去买书，买了 ${a} 本同样的书后还剩 ${b} 元。每本书多少元？`, x, u: '元', set: '每本书 x 元', rel: '带的钱 - 买书用的钱 = 剩下的钱', eq: `${c} - ${a}x = ${b}`, solve: sRev(c, a, b), check: `${c} - ${a} × ${x} = ${b}`, say: `每本书 ${x} 元`, bad: [[`${c} - x = ${b}`, `买了 ${a} 本，用的钱是 ${a}x，不是 x`], [`${a}x - ${c} = ${b}`], [`${c} + ${b} = ${a}x`]] }; },
    () => { const a = r.int(15, 40), x = r.int(5, a - 3), C = 2 * (a + x); return { q: `一个长方形花园的周长是 ${C} 米，长是 ${a} 米。宽是多少米？`, x, u: '米', set: '宽是 x 米', rel: '(长 + 宽) × 2 = 长方形的周长', eq: `2(${a} + x) = ${C}`, solve: [`${a} + x = ${C} ÷ 2`, `${a} + x = ${C / 2}`, `x = ${C / 2} - ${a}`, `x = ${x}`], check: `(${a} + ${x}) × 2 = ${C}`, say: `宽是 ${x} 米`, bad: [[`${a} + x = ${C}`, '周长是长和宽的和的 2 倍，忘了乘 2'], [`${a}x = ${C}`], [`2 × ${a} + x = ${C}`]] }; },
    () => { const x = r.int(20, 60), a = r.int(5, Math.min(25, x - 5)), b = r.until(() => r.int(5, 25), (v) => v !== a), c = x - a + b; return { q: `公交车上原来有一些乘客，到站后下去 ${a} 人，又上来 ${b} 人，现在车上有 ${c} 人。车上原来有多少人？`, x, u: '人', set: '车上原来有 x 人', rel: '原来的人数 - 下车的 + 上车的 = 现在的人数', eq: `x - ${a} + ${b} = ${c}`, solve: [...(a > b ? [`x - ${a - b} = ${c}`, `x = ${c} + ${a - b}`] : a < b ? [`x + ${b - a} = ${c}`, `x = ${c} - ${b - a}`] : []), `x = ${x}`], check: `${x} - ${a} + ${b} = ${c}`, say: `原来有 ${x} 人`, bad: [[`x + ${a} - ${b} = ${c}`, '下车人变少要减，上车人变多要加，正好弄反了'], [`x - ${a} - ${b} = ${c}`], [`x + ${a} + ${b} = ${c}`]] }; },
    () => { const a = r.int(2, 6), x = r.int(15, 60), s = (a + 1) * x; return { q: `养殖场有鸡和鸭一共 ${s} 只，鸡的只数是鸭的 ${a} 倍。鸭有多少只？`, x, u: '只', set: '鸭有 x 只，鸡就有 ' + cx(a) + ' 只', rel: '鸭的只数 + 鸡的只数 = 一共的只数', eq: `x + ${a}x = ${s}`, solve: [`${a + 1}x = ${s}`, `x = ${s} ÷ ${a + 1}`, `x = ${x}`], check: `${x} + ${a} × ${x} = ${s}`, say: `鸭有 ${x} 只`, bad: [[`${a}x = ${s}`, `${s} 是鸡和鸭一共的只数，${a}x 只是鸡，还要加上鸭的 x 只`], [`x + ${a} = ${s}`], [`${a}x - x = ${s}`]] }; },
    () => { const x = r.int(5, 30), a = r.int(2, 6), b = r.int(2, Math.min(20, a * x - 3)), c = a * x - b; return { q: `一个数的 ${a} 倍减去 ${b}，结果是 ${c}。这个数是多少？`, x, u: '', set: '这个数是 x', rel: `这个数 × ${a} - ${b} = ${c}`, eq: `${a}x - ${b} = ${c}`, solve: sSub(a, b, c), check: `${a} × ${x} - ${b} = ${c}`, say: `这个数是 ${x}`, bad: [[`${a}(x - ${b}) = ${c}`, `先乘 ${a} 再减 ${b}，不是先减再乘，不用加括号`], [`${a}x + ${b} = ${c}`], [`${b}x - ${a} = ${c}`]] }; },
  ])();
}

S.push(
  {
    ...FC, id: 'fc-yy-rel2', unit: U6, name: '找等量关系（两步）', level: 2,
    tip: '「比 x 的几倍多几」先写几倍（3x），再加或减；一共的要把几部分都加上',
    lesson: {
      title: '两步的等量关系',
      body: [
        '有的题，一句话里有两层意思，列出来的方程有两步运算。',
        '例：爸爸今年 40 岁，比小明年龄的 3 倍还多 4 岁。小明今年几岁？',
        '先看「小明年龄的 3 倍」：设小明 x 岁，3 倍就是 **3x**。\n再看「还多 4 岁」：3 倍再加 4 才是爸爸。',
        { pre: '小明的年龄 × 3 + 4 = 爸爸的年龄\n3x + 4 = 40' },
        '「比……少几」就用减法：故事书比科技书的 2 倍少 10 本 → 2x - 10 = 故事书。',
        '买几个同样的东西，再加一个别的东西：3 个本子和 1 个 8 元的文具盒 → 3x + 8。8 只加一次。',
        '⚠️ 常见错误：「多」写成减、「少」写成加；把只有一个的东西也乘了倍数，写成「3(x + 8)」。',
      ],
    },
    gen(r) {
      const t = twoStep(r);
      const [b0, why] = t.bad[0];
      return {
        q: `${t.q.replace(/[^。？]*？$/, '')}设${t.set.split('，')[0]}，下面哪个方程是对的？{0}`,
        answer: [choice(opts(r, t.eq, t.bad.map((b) => b[0])), t.eq)],
        steps: [`等量关系：${t.rel}。`, `把 x 放进去：${t.eq}，选它。`, `最容易错选「${b0}」：${why}。`, `解出来 x = ${t.x}，代回题目：${t.check} ✓`],
        hint: '先说清楚：谁的几倍？再多（少）几？',
      };
    },
  },
);

S.push(
  {
    ...FC, id: 'fc-yy-set', unit: U6, name: '设未知数', level: 1,
    tip: '一般问什么设什么；有「几倍」时设 1 倍的量为 x，别的量用含 x 的式子表示',
    lesson: {
      title: '设未知数',
      body: [
        '列方程的第一步是「设」：把一个不知道的量叫做 x。',
        '一般**问什么就设什么**。题里有「几倍」时，设 **1 倍的那个量**为 x，别的量就不用除法。',
        '设好 x，别的量都能用含 x 的式子表示：',
        { pre: '梨有 x 千克，苹果是梨的 3 倍     → 苹果 3x 千克\n苹果比梨的 3 倍多 5 千克         → 苹果 3x + 5 千克\n鸡和兔共 20 只，鸡有 x 只        → 兔 20 - x 只\n妹妹 x 张，姐姐比妹妹多 6 张     → 姐姐 x + 6 张\n每支笔 x 元，买 4 支付 50 元     → 找回 50 - 4x 元' },
        '写出来以后，**代一个数进去想想**：鸡 8 只，兔就是 20 - 8 = 12 只，加起来 20 只，对了。',
        '⚠️ 常见错误：总数减部分写反成「x - 20」；「多」「少」弄反；每个都贵 3 元，4 个就贵 4 个 3 元，要写 4(x + 3)。',
      ],
    },
    gen(r) {
      const nm = r.name();
      const t = r.pick([
        () => { const a = r.int(2, 6), b = r.int(2, 30); return { q: `苹果的重量比梨的 ${a} 倍多 ${b} 千克。设梨有 x 千克，苹果有多少千克？`, ok: `${a}x + ${b}`, bad: [[`${a}x - ${b}`, `多 ${b} 千克要加 ${b}，不是减`], `${a}(x + ${b})`, `x + ${a + b}`], why: `梨的 ${a} 倍是 ${a}x，再多 ${b}，就是 ${a}x + ${b}` }; },
        () => { const a = r.int(2, 5), b = r.int(3, 40); return { q: `故事书的本数比科技书的 ${a} 倍少 ${b} 本。设科技书有 x 本，故事书有多少本？`, ok: `${a}x - ${b}`, bad: [[`${a}x + ${b}`, `少 ${b} 本要减 ${b}`], `${a}(x - ${b})`, `x - ${b}`], why: `科技书的 ${a} 倍是 ${a}x，再少 ${b}，就是 ${a}x - ${b}` }; },
        () => { const n = r.int(12, 60); return { q: `笼子里鸡和兔一共有 ${n} 只。设鸡有 x 只，兔有多少只？`, ok: `${n} - x`, bad: [[`x - ${n}`, '兔的只数 = 总只数 - 鸡的只数，总数要写在减号前面'], `${n} + x`, `${n}x`], why: `兔的只数 = 总只数 - 鸡的只数 = ${n} - x` }; },
        () => { const d = r.int(3, 30); return { q: `姐姐的邮票比妹妹多 ${d} 张。设妹妹有 x 张，姐姐有多少张？`, ok: `x + ${d}`, bad: [[`x - ${d}`, '姐姐的多，要在妹妹的张数上再加'], `${d}x`, `${d} - x`], why: `姐姐比妹妹多 ${d} 张，就是 x + ${d}` }; },
        () => { const d = r.int(2, 9); return { q: `${nm}比哥哥小 ${d} 岁。设哥哥今年 x 岁，${nm}今年多少岁？`, ok: `x - ${d}`, bad: [[`x + ${d}`, `${nm}小，要从哥哥的岁数里减`], `${d} - x`, `${d}x`], why: `比哥哥小 ${d} 岁，就是 x - ${d}` }; },
        () => { const a = r.int(2, 6), c = r.pick([50, 100]); return { q: `每支笔 x 元，${nm}买了 ${a} 支，付了 ${c} 元。应找回多少元？`, ok: `${c} - ${a}x`, bad: [[`${c} - x`, `买了 ${a} 支，用的钱是 ${a}x，不是 x`], `${a}x - ${c}`, `${c} + ${a}x`], why: `买 ${a} 支用 ${a}x 元，找回的钱 = 付的钱 - 用的钱 = ${c} - ${a}x` }; },
        () => { const a = r.int(2, 8); return { q: `一辆汽车每小时行 x 千米，${a} 小时行多少千米？`, ok: `${a}x`, bad: [[`x + ${a}`, '路程 = 速度 × 时间，要乘，不是加'], `x ÷ ${a}`, `${a} ÷ x`], why: `速度 × 时间 = 路程，x × ${a} 写成 ${a}x` }; },
        () => { const n = r.int(2, 9), after = r.bool(); return { q: `儿子今年 x 岁，${n} 年${after ? '后' : '前'}儿子多少岁？`, ok: after ? `x + ${n}` : `x - ${n}`, bad: [[after ? `x - ${n}` : `x + ${n}`, after ? `${n} 年后长大了，要加` : `${n} 年前还小，要减`], `${n}x`, after ? `${n} - x` : `x ÷ ${n}`], why: after ? `每过一年长 1 岁，${n} 年后是 x + ${n}` : `${n} 年前比现在小 ${n} 岁，是 x - ${n}` }; },
        () => { const a = r.int(2, 6), d = r.int(5, 30); return { q: `每个篮球比足球贵 ${d} 元。设每个足球 x 元，买 ${a} 个篮球要多少元？`, ok: `${a}(x + ${d})`, bad: [[`${a}x + ${d}`, `每个篮球都贵 ${d} 元，${a} 个就要贵 ${a} 个 ${d}，要把 (x + ${d}) 整个乘 ${a}`], `${a}(x - ${d})`, `x + ${d} + ${a}`], why: `每个篮球 (x + ${d}) 元，${a} 个就是 ${a}(x + ${d})` }; },
        () => { const a = r.int(2, 5); return { q: `一个长方形的长是宽的 ${a} 倍。设宽是 x 米，周长是多少米？`, ok: `2(${a}x + x)`, bad: [[`${a}x + x`, '长 + 宽只是周长的一半，还要乘 2'], `${a}x × x`, `2(${a} + x)`], why: `长是 ${a}x 米，周长 = (长 + 宽) × 2 = 2(${a}x + x)` }; },
        () => {
          const c = r.pick([
            { s: '苹果树的棵数是梨树的 3 倍', a: '梨树', b: '苹果树', u: '棵', k: 3 },
            { s: '鸡的只数比鸭的 4 倍多 6 只', a: '鸭', b: '鸡', u: '只', k: 4 },
            { s: '爸爸的年龄是儿子的 5 倍', a: '儿子', b: '爸爸', u: '岁', k: 5 },
            { s: '故事书的本数比科技书的 2 倍少 15 本', a: '科技书', b: '故事书', u: '本', k: 2 },
            { s: '甲仓库存粮是乙仓库的 6 倍', a: '乙仓库', b: '甲仓库', u: '吨', k: 6 },
          ]);
          const ok = `设${c.a}为 x ${c.u}`;
          return { q: `${c.s}。列方程时，设哪个量为 x 最方便？`, ok, bad: [[`设${c.b}为 x ${c.u}`, `那样${c.a}就要用 x ÷ ${c.k} 表示，不方便`], `设两个量的和为 x ${c.u}`], why: `${c.a}是 1 倍的量，设它为 x，${c.b}就能写成 ${c.k}x 加减几，不用除法` };
        },
      ])();
      const [b0, w0] = t.bad[0];
      return {
        q: `${t.q}{0}`,
        answer: [choice(opts(r, t.ok, [b0, ...t.bad.slice(1)]), t.ok)],
        steps: [t.why + '。', `所以选「${t.ok}」。`, `最容易错选「${b0}」：${w0}。`],
        hint: '代一个数进去试试，看说得通吗',
      };
    },
  },
  {
    ...FC, id: 'fc-yy-one', unit: U6, name: '列方程解一步应用题', level: 1, process: true,
    tip: '设 → 找等量关系 → 列方程 → 解 → 检验 → 答',
    lesson: {
      title: '列方程解应用题的步骤',
      body: [
        '用方程解应用题，按下面几步走：',
        '① **设**：把要求的量设为 x（带单位）。\n② **找**：找出等量关系。\n③ **列**：按等量关系列方程（方程里不写单位）。\n④ **解**：解方程。\n⑤ **验、答**：把 x 代回题目检验，再写答（带单位）。',
        '例：一桶油用去 18 千克后，还剩 27 千克。这桶油原来有多少千克？',
        { pre: '设：这桶油原来有 x 千克\n等量关系：原有的 - 用去的 = 剩下的\n列方程：x - 18 = 27\n解：x = 27 + 18\n    x = 45\n检验：45 - 18 = 27 ✓\n答：这桶油原来有 45 千克。' },
        '你会发现：方程是**照着题目的顺序**写的，不用先想「该用加法还是减法」，这就是方程的好处。',
        '⚠️ 常见错误：解出 x 就停了，没检验、没写答；「比……少」的题把谁多谁少弄反。',
      ],
    },
    gen(r) {
      const t = oneStep(r);
      return { q: t.q, answer: [num(t.x, { unit: t.u })], steps: wsteps(t), hint: '先用文字说出谁和谁相等，再设 x' };
    },
  },
);

// 几倍多几 / 少几
function timesStep(r) {
  const nm = r.name();
  return r.pick([
    () => { const x = r.int(7, 14), a = r.int(3, 4), b = r.int(1, 8), c = a * x + b; return { q: `${nm}爸爸今年 ${c} 岁，比${nm}年龄的 ${a} 倍还多 ${b} 岁。${nm}今年多少岁？`, x, u: '岁', set: `${nm}今年 x 岁`, rel: `${nm}的年龄 × ${a} + ${b} = 爸爸的年龄`, eq: `${a}x + ${b} = ${c}`, solve: sAdd(a, b, c), check: `${a} × ${x} + ${b} = ${c}`, say: `${nm}今年 ${x} 岁` }; },
    () => { const x = r.int(80, 300), a = r.int(2, 4), b = r.int(10, 60), c = a * x - b; return { q: `学校图书室有故事书 ${c} 本，比科技书的 ${a} 倍少 ${b} 本。科技书有多少本？`, x, u: '本', set: '科技书有 x 本', rel: `科技书的本数 × ${a} - ${b} = 故事书的本数`, eq: `${a}x - ${b} = ${c}`, solve: sSub(a, b, c), check: `${a} × ${x} - ${b} = ${c}`, say: `科技书有 ${x} 本` }; },
    () => { const x = r.int(60, 200), b = r.int(1, 5) * 10, c = 2 * x - b; return { q: `一件上衣 ${c} 元，比一条裤子价钱的 2 倍还少 ${b} 元。一条裤子多少元？`, x, u: '元', set: '一条裤子 x 元', rel: `裤子的价钱 × 2 - ${b} = 上衣的价钱`, eq: `2x - ${b} = ${c}`, solve: sSub(2, b, c), check: `2 × ${x} - ${b} = ${c}`, say: `一条裤子 ${x} 元` }; },
    () => { const x = r.int(20, 90), a = r.int(2, 5), b = r.int(3, 30), c = a * x + b; return { q: `养殖场有鸭 ${c} 只，比鸡的只数的 ${a} 倍多 ${b} 只。鸡有多少只？`, x, u: '只', set: '鸡有 x 只', rel: `鸡的只数 × ${a} + ${b} = 鸭的只数`, eq: `${a}x + ${b} = ${c}`, solve: sAdd(a, b, c), check: `${a} × ${x} + ${b} = ${c}`, say: `鸡有 ${x} 只` }; },
    () => { const x = r.int(40, 80), b = r.int(5, 30), c = 2 * x - b; return { q: `学校操场的长是 ${c} 米，比宽的 2 倍少 ${b} 米。操场宽多少米？`, x, u: '米', set: '操场宽 x 米', rel: `宽 × 2 - ${b} = 长`, eq: `2x - ${b} = ${c}`, solve: sSub(2, b, c), check: `2 × ${x} - ${b} = ${c}`, say: `操场宽 ${x} 米` }; },
    () => { const x = r.int(15, 25) * 100, b = r.int(1, 5) * 100, c = 2 * x - b; return { q: `一头大象重 ${c} 千克，比一头河马体重的 2 倍少 ${b} 千克。这头河马重多少千克？`, x, u: '千克', set: '河马重 x 千克', rel: `河马的体重 × 2 - ${b} = 大象的体重`, eq: `2x - ${b} = ${c}`, solve: sSub(2, b, c), check: `2 × ${x} - ${b} = ${c}`, say: `河马重 ${x} 千克` }; },
    () => { const x = r.int(40, 99), a = r.int(2, 3), b = r.int(5, 40), c = a * x + b; return { q: `${nm}一分钟跳绳 ${c} 下，比妹妹的 ${a} 倍还多 ${b} 下。妹妹一分钟跳多少下？`, x, u: '下', set: '妹妹一分钟跳 x 下', rel: `妹妹跳的 × ${a} + ${b} = ${nm}跳的`, eq: `${a}x + ${b} = ${c}`, solve: sAdd(a, b, c), check: `${a} × ${x} + ${b} = ${c}`, say: `妹妹一分钟跳 ${x} 下` }; },
    () => { const x = r.int(6, 40), a = r.int(3, 9), b = r.int(2, 30), c = a * x + b; return { q: `一个数的 ${a} 倍加上 ${b}，结果是 ${c}。这个数是多少？`, x, u: '', set: '这个数是 x', rel: `这个数 × ${a} + ${b} = ${c}`, eq: `${a}x + ${b} = ${c}`, solve: sAdd(a, b, c), check: `${a} × ${x} + ${b} = ${c}`, say: `这个数是 ${x}` }; },
    () => { const x = r.int(120, 400), a = r.int(2, 3), b = r.int(2, 9) * 10, c = a * x - b; return { q: `一个小区今年种树 ${c} 棵，比去年种的 ${a} 倍少 ${b} 棵。去年种树多少棵？`, x, u: '棵', set: '去年种树 x 棵', rel: `去年种的 × ${a} - ${b} = 今年种的`, eq: `${a}x - ${b} = ${c}`, solve: sSub(a, b, c), check: `${a} × ${x} - ${b} = ${c}`, say: `去年种树 ${x} 棵` }; },
  ])();
}

S.push(
  {
    ...FC, id: 'fc-yy-two', unit: U6, name: '几倍多几、少几', level: 2, process: true,
    tip: '设「1 倍的量」为 x：比它的 a 倍多 b 写成 ax + b，少 b 写成 ax - b',
    lesson: {
      title: '比几倍多几、少几',
      body: [
        '「比一个数的几倍多几（少几）」是最常见的两步应用题，用方程做特别顺。',
        '例：一件上衣 130 元，比一条裤子价钱的 2 倍还少 10 元。一条裤子多少元？',
        '谁的 2 倍？**裤子**的 2 倍。所以设裤子 x 元，2 倍就是 2x；比 2 倍少 10 元，是 2x - 10，它等于上衣的价钱：',
        { pre: '2x - 10 = 130\n2x = 130 + 10\n2x = 140\nx = 140 ÷ 2\nx = 70' },
        '检验：70 × 2 - 10 = 130 ✓。答：一条裤子 70 元。',
        '解的时候把 2x 看成一个整体：先两边加（减），再两边除。',
        '⚠️ 常见错误：设错了 x，要设「几倍」前面的那个量；「少 10」写成「+ 10」；用算术做时把「少 10」又减了一次。',
      ],
    },
    gen(r) {
      const t = timesStep(r);
      return { q: t.q, answer: [num(t.x, { unit: t.u })], steps: wsteps(t), hint: '谁的几倍？就设谁为 x' };
    },
  },
);

/** 长方形示意图：wl 标在下边，hl 标在左边；wall 时上边是墙（篱笆只围三边） */
function rectFig(wl, hl, { wall = false } = {}) {
  const C = fig.colors, x0 = 90, y0 = 36, w = 210, h = 110;
  let s = `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="${C.fill}"/>`;
  if (wall) {
    s += `<rect x="${x0 - 24}" y="${y0 - 14}" width="${w + 48}" height="12" fill="#c9ced8"/>` + fig.text(x0 + w + 34, y0 - 8, '墙', { size: 14, anchor: 'start' });
    s += `<polyline points="${x0},${y0} ${x0},${y0 + h} ${x0 + w},${y0 + h} ${x0 + w},${y0}" fill="none" stroke="${C.line}" stroke-width="3"/>`;
  } else s += `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="none" stroke="${C.line}" stroke-width="3"/>`;
  s += fig.text(x0 + w / 2, y0 + h + 20, wl, { size: 16 }) + fig.text(x0 - 10, y0 + h / 2, hl, { size: 16, anchor: 'end' });
  return fig.raw(x0 + w + 70, y0 + h + 40, s);
}

S.push(
  {
    ...FC, id: 'fc-yy-price', unit: U6, name: '单价、数量和总价', level: 2, process: true,
    tip: '单价 × 数量 = 总价；带的钱 - 用的钱 = 剩下（找回）的钱',
    lesson: {
      title: '单价 × 数量 = 总价',
      body: [
        '买东西的题，最重要的关系是：**单价 × 数量 = 总价**。',
        '题里常常有两样东西，或者有找回、剩下的钱：',
        { pre: '这样东西的钱 + 那样东西的钱 = 一共的钱\n带的钱 - 用的钱 = 剩下（找回）的钱' },
        '例：小红带了 100 元，买了 4 本同样的书，还剩 28 元。每本书多少元？',
        { pre: '设每本书 x 元\n100 - 4x = 28\n100 = 28 + 4x      ← 两边同时加 4x\n4x = 100 - 28\n4x = 72\nx = 72 ÷ 4\nx = 18' },
        'x 在减号后面时，先两边同时加上 4x，把它移到另一边，再求 4x。',
        '检验：100 - 4 × 18 = 28 ✓。答：每本书 18 元。',
        '⚠️ 常见错误：买了 4 本，却只写一个 x；把「100 - 4x」写成「4x - 100」；另一样东西已知单价时，忘了乘它的数量。',
      ],
    },
    gen(r) {
      const nm = r.name();
      const t = r.pick([
        () => { const x = r.int(4, 25), a = r.int(3, 6), b = r.int(8, 40), c = a * x + b; return { q: `${nm}买了 ${a} 个同样的笔记本和一个 ${b} 元的文具盒，一共付了 ${c} 元。每个笔记本多少元？`, x, u: '元', set: '每个笔记本 x 元', rel: '笔记本的钱 + 文具盒的钱 = 一共付的钱', eq: `${a}x + ${b} = ${c}`, solve: sAdd(a, b, c), check: `${a} × ${x} + ${b} = ${c}`, say: `每个笔记本 ${x} 元` }; },
        () => { const x = r.int(5, 30), a = r.int(2, 5), b = r.int(3, 30), c = a * x + b; return { q: `${nm}带了 ${c} 元去书店，买了 ${a} 本同样的书后还剩 ${b} 元。每本书多少元？`, x, u: '元', set: '每本书 x 元', rel: '带的钱 - 买书用的钱 = 剩下的钱', eq: `${c} - ${a}x = ${b}`, solve: sRev(c, a, b), check: `${c} - ${a} × ${x} = ${c} - ${a * x} = ${b}`, say: `每本书 ${x} 元` }; },
        () => { const x = r.int(60, 150), f = r.int(30, 90), a = r.int(2, 6), b = r.int(2, 8), C = a * x + b * f; return { q: `学校买了 ${a} 个篮球和 ${b} 个足球，一共花了 ${C} 元。每个足球 ${f} 元，每个篮球多少元？`, x, u: '元', set: '每个篮球 x 元', rel: '篮球的钱 + 足球的钱 = 一共花的钱', eq: `${a}x + ${f} × ${b} = ${C}`, solve: [`${a}x + ${f * b} = ${C}`, ...sAdd(a, f * b, C)], check: `${a} × ${x} + ${f} × ${b} = ${C}`, say: `每个篮球 ${x} 元` }; },
        () => { const x = r.int(3, 15), b = r.int(2, 8), a = b + r.int(1, 6), c = (a - b) * x; return { q: `每本练习本的价钱一样，买 ${a} 本比买 ${b} 本多花 ${c} 元。每本练习本多少元？`, x, u: '元', set: '每本练习本 x 元', rel: `买 ${a} 本的钱 - 买 ${b} 本的钱 = 多花的钱`, eq: `${a}x - ${b}x = ${c}`, solve: [`(${a} - ${b})x = ${c}`, ...(a - b === 1 ? [`x = ${c}`] : [`${a - b}x = ${c}`, ...sAdd(a - b, 0, c)])], check: `${a} × ${x} - ${b} × ${x} = ${a * x} - ${b * x} = ${c}`, say: `每本练习本 ${x} 元` }; },
        () => { const x = r.int(8, 30), a = r.int(2, 5), d = r.int(5, 40), B = a * x + d; return { q: `一个书包 ${B} 元，比 ${a} 支钢笔的价钱贵 ${d} 元。每支钢笔多少元？`, x, u: '元', set: '每支钢笔 x 元', rel: `${a} 支钢笔的钱 + ${d} = 书包的价钱`, eq: `${a}x + ${d} = ${B}`, solve: sAdd(a, d, B), check: `${a} × ${x} + ${d} = ${B}`, say: `每支钢笔 ${x} 元` }; },
        () => { const x = r.int(6, 20), p = r.int(4, 15), a = r.int(2, 6), b = r.int(2, 6), C = a * x + b * p; return { q: `妈妈买了 ${a} 千克苹果和 ${b} 千克梨，一共花了 ${C} 元。梨每千克 ${p} 元，苹果每千克多少元？`, x, u: '元', set: '苹果每千克 x 元', rel: '苹果的钱 + 梨的钱 = 一共花的钱', eq: `${a}x + ${p} × ${b} = ${C}`, solve: [`${a}x + ${p * b} = ${C}`, ...sAdd(a, p * b, C)], check: `${a} × ${x} + ${p} × ${b} = ${C}`, say: `苹果每千克 ${x} 元` }; },
        () => { const P = r.pick([50, 100]), a = r.int(3, 8), x = r.int(3, Math.min(25, Math.floor((P - 2) / a))), d = P - a * x; return { q: `${nm}拿 ${P} 元买了 ${a} 个同样的面包，售货员找回 ${d} 元。每个面包多少元？`, x, u: '元', set: '每个面包 x 元', rel: '付的钱 - 面包的钱 = 找回的钱', eq: `${P} - ${a}x = ${d}`, solve: sRev(P, a, d), check: `${P} - ${a} × ${x} = ${P} - ${a * x} = ${d}`, say: `每个面包 ${x} 元` }; },
        () => { const h = r.int(20, 60), a = r.int(3, 6), x = r.int(Math.ceil((h + 5) / a), Math.ceil((h + 5) / a) + 15), d = a * x - h; return { q: `买 ${a} 个同样的杯子比买一个 ${h} 元的水壶多花 ${d} 元。每个杯子多少元？`, x, u: '元', set: '每个杯子 x 元', rel: `${a} 个杯子的钱 - 水壶的钱 = 多花的钱`, eq: `${a}x - ${h} = ${d}`, solve: sSub(a, h, d), check: `${a} × ${x} - ${h} = ${d}`, say: `每个杯子 ${x} 元` }; },
      ])();
      return { q: t.q, answer: [num(t.x, { unit: t.u })], steps: wsteps(t), hint: '单价 × 数量 = 总价，先说清楚等量关系' };
    },
  },
  {
    ...FC, id: 'fc-yy-shape', unit: U6, name: '用周长面积公式列方程', level: 2, process: true,
    tip: '把公式当等量关系：长方形周长 = (长 + 宽) × 2，面积 = 长 × 宽，正方形周长 = 边长 × 4',
    lesson: {
      title: '用公式列方程',
      body: [
        '长方形、正方形的公式本身就是等量关系：',
        { pre: '长方形的周长 = (长 + 宽) × 2\n长方形的面积 = 长 × 宽\n正方形的周长 = 边长 × 4' },
        '知道周长（或面积）和一条边，求另一条边：把它设为 x，套进公式。',
        '例：一个长方形的周长是 56 米，长是 18 米。宽是多少米？',
        { pre: '设宽是 x 米\n2(18 + x) = 56\n18 + x = 56 ÷ 2      ← 把 (18 + x) 看成一个整体\n18 + x = 28\nx = 28 - 18\nx = 10' },
        '检验：(18 + 10) × 2 = 56 ✓。答：宽是 10 米。',
        '一边靠墙的篱笆只围三条边：两条宽 + 一条长 = 篱笆的长。',
        '⚠️ 常见错误：周长忘了乘 2；周长和面积的公式用混；靠墙的那条边也算进了篱笆。',
      ],
    },
    gen(r) {
      const nm = r.name();
      const t = r.pick([
        () => { const a = r.int(12, 40), x = r.int(4, a - 2), C = 2 * (a + x), c = r.pick([[`一个长方形花园的周长是 ${C} 米，长是 ${a} 米`, '米'], [`用一根长 ${C} 厘米的铁丝正好围成一个长方形，长是 ${a} 厘米`, '厘米'], [`一个长方形相框的周长是 ${C} 厘米，长是 ${a} 厘米`, '厘米']]); return { q: `${c[0]}。宽是多少${c[1]}？`, fig: rectFig(`${a} ${c[1]}`, `x ${c[1]}`), ans: [num(x, { unit: c[1] })], set: `宽是 x ${c[1]}`, rel: '(长 + 宽) × 2 = 周长', eq: `2(${a} + x) = ${C}`, solve: [`${a} + x = ${C} ÷ 2`, `${a} + x = ${C / 2}`, `x = ${C / 2} - ${a}`, `x = ${x}`], check: `(${a} + ${x}) × 2 = ${C}`, say: `宽是 ${x} ${c[1]}` }; },
        () => { const x = r.int(6, 45), C = 4 * x; return { q: `用一根长 ${C} 厘米的铁丝正好围成一个正方形。正方形的边长是多少厘米？`, ans: [num(x, { unit: '厘米' })], set: '边长是 x 厘米', rel: '边长 × 4 = 周长', eq: `4x = ${C}`, solve: sAdd(4, 0, C), check: `4 × ${x} = ${C}`, say: `边长是 ${x} 厘米` }; },
        () => { const b = r.int(6, 25), x = r.int(b + 2, 60), S0 = b * x; return { q: `一块长方形菜地的面积是 ${S0} 平方米，宽是 ${b} 米。长是多少米？`, fig: rectFig('x 米', `${b} 米`), ans: [num(x, { unit: '米' })], set: '长是 x 米', rel: '长 × 宽 = 面积', eq: `${b}x = ${S0}`, solve: sAdd(b, 0, S0), check: `${x} × ${b} = ${S0}`, say: `长是 ${x} 米` }; },
        () => { const x = r.int(5, 30), d = r.int(2, 20), C = 2 * (2 * x + d); return { q: `一个长方形操场，长比宽多 ${d} 米，周长是 ${C} 米。这个操场的长和宽各是多少米？`, fig: rectFig(`x + ${d} 米`, 'x 米'), ans: [num(x + d, { label: '长', unit: '米' }), num(x, { label: '宽', unit: '米' })], set: `宽是 x 米，长就是 (x + ${d}) 米`, rel: '(长 + 宽) × 2 = 周长', eq: `2(x + ${d} + x) = ${C}`, solve: [`2(2x + ${d}) = ${C}`, `2x + ${d} = ${C} ÷ 2`, `2x + ${d} = ${C / 2}`, ...sAdd(2, d, C / 2), `长：${x} + ${d} = ${x + d}`], check: `(${x + d} + ${x}) × 2 = ${C}`, say: `长 ${x + d} 米，宽 ${x} 米` }; },
        () => { const a = r.int(2, 5), x = r.int(3, 25), C = 2 * (a + 1) * x; return { q: `一个长方形的长是宽的 ${a} 倍，周长是 ${C} 厘米。这个长方形的长和宽各是多少厘米？`, fig: rectFig(`${a}x 厘米`, 'x 厘米'), ans: [num(a * x, { label: '长', unit: '厘米' }), num(x, { label: '宽', unit: '厘米' })], set: `宽是 x 厘米，长就是 ${a}x 厘米`, rel: '(长 + 宽) × 2 = 周长', eq: `2(${a}x + x) = ${C}`, solve: [`${a}x + x = ${C} ÷ 2`, `${a + 1}x = ${C / 2}`, `x = ${C / 2} ÷ ${a + 1}`, `x = ${x}`, `长：${a} × ${x} = ${a * x}`], check: `(${a * x} + ${x}) × 2 = ${C}`, say: `长 ${a * x} 厘米，宽 ${x} 厘米` }; },
        () => { const a = r.int(10, 30), x = r.int(4, Math.min(15, a - 2)), L = a + 2 * x; return { q: `${nm}家用 ${L} 米长的篱笆围一个长方形养鸡场，一边靠墙（靠墙的一边不用篱笆）。靠墙的这条边长 ${a} 米，养鸡场的宽是多少米？`, fig: rectFig(`${a} 米`, 'x 米', { wall: true }), ans: [num(x, { unit: '米' })], set: '宽是 x 米', rel: '宽 + 宽 + 长 = 篱笆的长', eq: `2x + ${a} = ${L}`, solve: sAdd(2, a, L), check: `${x} + ${x} + ${a} = ${L}`, say: `养鸡场的宽是 ${x} 米` }; },
        () => { const a = r.int(6, 30), b = r.int(a + 1, 2 * a - 1), x = 2 * a - b; return { q: `一个长方形和一个正方形的周长相等。正方形的边长是 ${a} 厘米，长方形的长是 ${b} 厘米。长方形的宽是多少厘米？`, ans: [num(x, { unit: '厘米' })], set: '长方形的宽是 x 厘米', rel: '长方形的周长 = 正方形的周长', eq: `2(${b} + x) = 4 × ${a}`, solve: [`2(${b} + x) = ${4 * a}`, `${b} + x = ${4 * a} ÷ 2`, `${b} + x = ${2 * a}`, `x = ${2 * a} - ${b}`, `x = ${x}`], check: `(${b} + ${x}) × 2 = ${4 * a}，${a} × 4 = ${4 * a}`, say: `长方形的宽是 ${x} 厘米` }; },
      ])();
      return { q: t.q, fig: t.fig, answer: t.ans, steps: wsteps(t), hint: '先写出公式，再把知道的数和 x 放进去' };
    },
  },
);

// ================= 七、列方程解应用题（提高） =================

/** 行程示意图：mode='meet' 相向相遇，mode='chase' 同向追及 */
function motionFig(mode, { aLabel, bLabel, distLabel, aName = '甲', bName = '乙' }) {
  const C = fig.colors, W = 440, H = 128, y = 76;
  let s = `<line x1="36" y1="${y}" x2="${W - 36}" y2="${y}" stroke="${C.line}" stroke-width="3"/>`;
  if (mode === 'meet') {
    s += `<circle cx="36" cy="${y}" r="5" fill="${C.line}"/><circle cx="${W - 36}" cy="${y}" r="5" fill="${C.line}"/>`;
    s += `<line x1="56" y1="${y - 26}" x2="156" y2="${y - 26}" stroke="${C.acc}" stroke-width="3"/><path d="M164,${y - 26} l-10,-6 l0,12 z" fill="${C.acc}"/>`;
    s += `<line x1="${W - 56}" y1="${y - 26}" x2="${W - 156}" y2="${y - 26}" stroke="${C.line}" stroke-width="3"/><path d="M${W - 164},${y - 26} l10,-6 l0,12 z" fill="${C.line}"/>`;
    s += fig.text(108, y - 44, `${aName}：${aLabel}`, { size: 14, color: C.acc, weight: 'bold' });
    s += fig.text(W - 108, y - 44, `${bName}：${bLabel}`, { size: 14, color: C.line, weight: 'bold' });
    s += `<path d="M36,${y + 10} L36,${y + 22} L${W - 36},${y + 22} L${W - 36},${y + 10}" fill="none" stroke="${C.dash}" stroke-width="2"/>`;
    s += fig.text(W / 2, y + 38, distLabel, { size: 15, weight: 'bold' });
  } else {
    const mid = 186;
    s += `<circle cx="36" cy="${y}" r="5" fill="${C.acc}"/><circle cx="${mid}" cy="${y}" r="5" fill="${C.line}"/><circle cx="${W - 36}" cy="${y}" r="5" fill="${C.dash}"/>`;
    s += `<line x1="48" y1="${y - 26}" x2="148" y2="${y - 26}" stroke="${C.acc}" stroke-width="3"/><path d="M156,${y - 26} l-10,-6 l0,12 z" fill="${C.acc}"/>`;
    s += `<line x1="${mid + 12}" y1="${y - 26}" x2="${mid + 96}" y2="${y - 26}" stroke="${C.line}" stroke-width="3"/><path d="M${mid + 104},${y - 26} l-10,-6 l0,12 z" fill="${C.line}"/>`;
    s += fig.text(98, y - 44, `${aName}：${aLabel}`, { size: 14, color: C.acc, weight: 'bold' });
    s += fig.text(mid + 54, y - 44, `${bName}：${bLabel}`, { size: 14, color: C.line, weight: 'bold' });
    s += fig.text(W - 36, y - 16, '追上', { size: 13, color: C.dash });
    s += `<path d="M36,${y + 10} L36,${y + 22} L${mid},${y + 22} L${mid},${y + 10}" fill="none" stroke="${C.dash}" stroke-width="2"/>`;
    s += fig.text((36 + mid) / 2, y + 38, distLabel, { size: 15, weight: 'bold' });
  }
  return fig.raw(W, H, s);
}

S.push(
  {
    ...FC, id: 'fc-yy-hebei', unit: U7, name: '和倍与差倍问题', level: 2, process: true,
    tip: '设 1 倍的量为 x，另一个量写成 kx（或 kx 加减几），再用和或差列方程',
    lesson: {
      title: '用方程解和倍、差倍问题',
      body: [
        '知道两个量的**倍数关系**，又知道它们的**和**（或**差**），叫和倍问题（或差倍问题）。',
        '用方程做只要记住一招：**设 1 倍的量为 x**，另一个量就是几倍的 x。',
        { fig: fig.bars([{ label: '梨树', units: 1, text: 'x 棵' }, { label: '苹果树', units: 3, text: '3x 棵' }], { unitW: 54 }) },
        '例 1（和倍）：苹果树和梨树一共 120 棵，苹果树是梨树的 3 倍。各有多少棵？',
        { pre: '设梨树有 x 棵，苹果树就有 3x 棵\nx + 3x = 120\n4x = 120\nx = 120 ÷ 4\nx = 30\n苹果树：3 × 30 = 90（棵）' },
        '例 2（差倍）：如果题目改成「苹果树比梨树多 60 棵」，等量关系就变成 **苹果树 - 梨树 = 60**：',
        { pre: '3x - x = 60\n2x = 60\nx = 30' },
        '即使题里有「比 3 倍还多 8 棵」，也照样写 3x + 8，比算术背公式顺手多了！',
        '⚠️ 常见错误：和倍写成「3x = 120」（漏加 1 倍的 x）；只算出 x 就交卷，忘了再算另一个量。',
      ],
    },
    gen(r) {
      const pair = r.pick([
        ['苹果树', '梨树', '棵', '苹果树', '梨树'], ['故事书', '科技书', '本', '故事书', '科技书'],
        ['篮球', '排球', '个', '篮球', '排球'], ['甲仓大米', '乙仓大米', '吨', '甲仓', '乙仓'],
        ['哥哥的邮票', '弟弟的邮票', '张', '哥哥', '弟弟'], ['母鸡', '公鸡', '只', '母鸡', '公鸡'],
      ]);
      const [A, B, u, aLab, bLab] = pair;
      const t = r.pick([
        () => {
          const k = r.int(2, 6), x = r.int(10, 50), y = k * x, S0 = x + y;
          return {
            q: `${A}和${B}一共有 ${S0} ${u}，${A}是${B}的 ${k} 倍。${A}和${B}各有多少${u}？`,
            fig: fig.bars([{ label: bLab, units: 1, text: `x ${u}` }, { label: aLab, units: k, text: `${k}x ${u}` }], { unitW: k > 4 ? 42 : 52 }),
            ans: [num(y, { label: aLab, unit: u }), num(x, { label: bLab, unit: u })],
            set: `${B}有 x ${u}，${A}就有 ${k}x ${u}`, rel: `${B} + ${A} = 一共的数量`,
            eq: `x + ${k}x = ${S0}`, solve: [`${k + 1}x = ${S0}`, `x = ${S0} ÷ ${k + 1}`, `x = ${x}`, `${A}：${k} × ${x} = ${y}`],
            check: `${x} + ${y} = ${S0}，${y} ÷ ${x} = ${k}`, say: `${A}有 ${y} ${u}，${B}有 ${x} ${u}`,
          };
        },
        () => {
          const k = r.int(2, 6), x = r.int(10, 50), y = k * x, D = y - x;
          return {
            q: `${A}比${B}多 ${D} ${u}，${A}是${B}的 ${k} 倍。${A}和${B}各有多少${u}？`,
            fig: fig.bars([{ label: bLab, units: 1, text: `x ${u}` }, { label: aLab, units: k, text: `${k}x ${u}` }], { unitW: k > 4 ? 42 : 52 }),
            ans: [num(y, { label: aLab, unit: u }), num(x, { label: bLab, unit: u })],
            set: `${B}有 x ${u}，${A}就有 ${k}x ${u}`, rel: `${A} - ${B} = 相差的数量`,
            eq: `${k}x - x = ${D}`, solve: k === 2 ? [`(2 - 1)x = ${D}`, `x = ${D}`, `${A}：2 × ${x} = ${y}`] : [`${k - 1}x = ${D}`, `x = ${D} ÷ ${k - 1}`, `x = ${x}`, `${A}：${k} × ${x} = ${y}`],
            check: `${y} - ${x} = ${D}，${y} ÷ ${x} = ${k}`, say: `${A}有 ${y} ${u}，${B}有 ${x} ${u}`,
          };
        },
        () => {
          const k = r.int(2, 5), x = r.int(12, 45), more = r.bool(), m = r.int(3, Math.min(25, k * x - 5));
          const y = more ? k * x + m : k * x - m, S0 = x + y;
          return {
            q: `${A}和${B}一共有 ${S0} ${u}，${A}比${B}的 ${k} 倍${more ? '多' : '少'} ${m} ${u}。${B}有多少${u}？`,
            ans: [num(x, { unit: u })],
            set: `${B}有 x ${u}，${A}就有 (${k}x ${more ? '+' : '-'} ${m}) ${u}`, rel: `${B} + ${A} = 一共的数量`,
            eq: `x + ${k}x ${more ? '+' : '-'} ${m} = ${S0}`,
            solve: more ? [`${k + 1}x + ${m} = ${S0}`, ...sAdd(k + 1, m, S0)] : [`${k + 1}x - ${m} = ${S0}`, ...sSub(k + 1, m, S0)],
            check: `${A}是 ${k} × ${x} ${more ? '+' : '-'} ${m} = ${y}，${x} + ${y} = ${S0}`, say: `${B}有 ${x} ${u}`,
          };
        },
        () => {
          const more = r.bool(), k = more ? r.int(2, 5) : r.int(3, 5), x = r.int(10, 45);
          const m = more ? r.int(3, 25) : r.int(3, Math.min(25, (k - 1) * x - 4));
          const y = more ? k * x + m : k * x - m, D = y - x;
          return {
            q: `${A}比${B}多 ${D} ${u}，${A}比${B}的 ${k} 倍${more ? '多' : '少'} ${m} ${u}。${B}有多少${u}？`,
            ans: [num(x, { unit: u })],
            set: `${B}有 x ${u}，${A}就有 (${k}x ${more ? '+' : '-'} ${m}) ${u}`, rel: `${A} - ${B} = 相差的数量`,
            eq: `${k}x ${more ? '+' : '-'} ${m} - x = ${D}`,
            solve: more ? [`${cx(k - 1)} + ${m} = ${D}`, ...sAdd(k - 1, m, D)] : [`${k - 1}x - ${m} = ${D}`, ...sSub(k - 1, m, D)],
            check: `${A}是 ${k} × ${x} ${more ? '+' : '-'} ${m} = ${y}，${y} - ${x} = ${D}`, say: `${B}有 ${x} ${u}`,
          };
        },
      ])();
      return { q: t.q, fig: t.fig, answer: t.ans, steps: wsteps(t), hint: '先找谁是 1 倍的量，设它为 x' };
    },
  },
  {
    ...FC, id: 'fc-yy-hecha', unit: U7, name: '和差与多人问题', level: 2, process: true,
    tip: '设较小的量为 x，其余每个量都用含 x 的式子表示，再按总数或相等关系列方程',
    lesson: {
      title: '和差、移多补少与多人问题',
      body: [
        '不管是 2 个人还是 3 个人，只要把**最小的那个量设为 x**，别人都能用 x 加几（或几倍的 x）写出来。',
        '例 1（和差）：甲、乙两班一共 92 人，甲班比乙班多 6 人。两班各有多少人？',
        { pre: '设乙班有 x 人，甲班就有 (x + 6) 人\nx + x + 6 = 92\n2x + 6 = 92\n2x = 86\nx = 43\n甲班：43 + 6 = 49（人）' },
        '例 2（移多补少）：两人共有 60 张卡片，甲给乙 5 张后两人一样多。设乙原来有 x 张，甲原来有 (60 - x) 张：',
        { pre: '60 - x - 5 = x + 5\n55 - x = x + 5\n55 = 2x + 5\n2x = 50\nx = 25' },
        '如果是三个人（乙比甲多 4，丙比乙多 6），就把三个人的式子加起来等于总数：x + (x + 4) + (x + 10) = 总数。',
        '⚠️ 常见错误：甲给乙 5 张，只写甲减 5、忘了乙同时加 5；三人问题把「丙比乙多 6」误写成「丙比甲多 6」。',
      ],
    },
    gen(r) {
      const [n1, n2, n3] = r.names(3);
      const t = r.pick([
        () => {
          const x = r.int(18, 65), d = r.int(4, 28), y = x + d, S0 = x + y;
          return {
            q: `${n1}和${n2}一共收集了 ${S0} 张邮票，${n1}比${n2}多 ${d} 张。两人各收集了多少张？`,
            ans: [num(y, { label: n1, unit: '张' }), num(x, { label: n2, unit: '张' })],
            set: `${n2}收集了 x 张，${n1}就收集了 (x + ${d}) 张`, rel: `${n2}的张数 + ${n1}的张数 = 一共的张数`,
            eq: `x + x + ${d} = ${S0}`, solve: [`2x + ${d} = ${S0}`, ...sAdd(2, d, S0), `${n1}：${x} + ${d} = ${y}`],
            check: `${y} + ${x} = ${S0}，${y} - ${x} = ${d}`, say: `${n1}收集了 ${y} 张，${n2}收集了 ${x} 张`,
          };
        },
        () => {
          const x = r.int(16, 60), k = r.int(4, 18), y = x + 2 * k, S0 = x + y;
          return {
            q: `${n1}和${n2}一共有 ${S0} 本绘本，如果${n1}给${n2} ${k} 本，两人的绘本就一样多。两人原来各有多少本？`,
            ans: [num(y, { label: n1, unit: '本' }), num(x, { label: n2, unit: '本' })],
            set: `${n2}原来有 x 本，${n1}原来就有 (${S0} - x) 本`, rel: `${n1}给完后剩下的 = ${n2}得到后现在的`,
            eq: `${S0} - x - ${k} = x + ${k}`,
            solve: [`${S0 - k} - x = x + ${k}`, `${S0 - k} = 2x + ${k}`, `2x = ${S0 - k} - ${k}`, `2x = ${2 * x}`, `x = ${2 * x} ÷ 2`, `x = ${x}`, `${n1}：${S0} - ${x} = ${y}`],
            check: `${y} - ${k} = ${y - k}，${x} + ${k} = ${x + k}，一样多`, say: `${n1}原来有 ${y} 本，${n2}原来有 ${x} 本`,
          };
        },
        () => {
          const x = r.int(12, 40), a = r.int(3, 15), b = r.int(3, 15), S0 = 3 * x + 2 * a + b;
          return {
            q: `${n1}、${n2}、${n3}三人一共折了 ${S0} 只纸鹤，${n2}比${n1}多折 ${a} 只，${n3}比${n2}多折 ${b} 只。${n1}折了多少只？`,
            ans: [num(x, { unit: '只' })],
            set: `${n1}折了 x 只，${n2}折了 (x + ${a}) 只，${n3}折了 (x + ${a + b}) 只`, rel: '三人折的纸鹤总数 = 一共的只数',
            eq: `x + (x + ${a}) + (x + ${a + b}) = ${S0}`, solve: [`3x + ${2 * a + b} = ${S0}`, ...sAdd(3, 2 * a + b, S0)],
            check: `${x} + ${x + a} + ${x + a + b} = ${S0}`, say: `${n1}折了 ${x} 只`,
          };
        },
        () => {
          const x = r.int(12, 38), k = r.int(2, 4), a = r.int(4, 18), S0 = (k + 2) * x + a;
          return {
            q: `四年级三个班一共种树 ${S0} 棵，二班比一班多种 ${a} 棵，三班种的棵数是一班的 ${k} 倍。一班种了多少棵？`,
            ans: [num(x, { unit: '棵' })],
            set: `一班种了 x 棵，二班种了 (x + ${a}) 棵，三班种了 ${k}x 棵`, rel: '三个班种的棵数相加 = 总棵数',
            eq: `x + (x + ${a}) + ${k}x = ${S0}`, solve: [`${k + 2}x + ${a} = ${S0}`, ...sAdd(k + 2, a, S0)],
            check: `${x} + ${x + a} + ${k * x} = ${S0}`, say: `一班种了 ${x} 棵`,
          };
        },
        () => {
          const x = r.int(3, 12), p = r.int(5, 12), q = r.int(2, p - 1), rem = r.int(12, 40), A = rem + p * x, B = rem + q * x;
          return {
            q: `甲仓库有大米 ${A} 吨，乙仓库有大米 ${B} 吨。甲仓库每天运出 ${p} 吨，乙仓库每天运出 ${q} 吨，多少天后两个仓库剩下的大米一样多？`,
            ans: [num(x, { unit: '天' })],
            set: 'x 天后两仓库剩下的大米一样多', rel: '甲仓库剩下的 = 乙仓库剩下的',
            eq: `${A} - ${p}x = ${B} - ${q}x`,
            solve: [`${A} = ${B} - ${q}x + ${p}x`, `${A} = ${B} + ${cx(p - q)}`, `${cx(p - q)} = ${A} - ${B}`, `${cx(p - q)} = ${A - B}`, ...(p - q > 1 ? [`x = ${A - B} ÷ ${p - q}`, `x = ${x}`] : [])],
            check: `甲剩 ${A} - ${p} × ${x} = ${rem}，乙剩 ${B} - ${q} × ${x} = ${rem}`, say: `${x} 天后一样多`,
          };
        },
      ])();
      return { q: t.q, answer: t.ans, steps: wsteps(t), hint: '把每个人的量都用含 x 的式子写出来' };
    },
  },
  {
    ...FC, id: 'fc-yy-age', unit: U7, name: '年龄问题', level: 2, process: true,
    tip: '每过 1 年，每个人都同时长 1 岁：x 年后两个人都加 x，x 年前两个人都减 x',
    lesson: {
      title: '用方程解年龄问题',
      body: [
        '年龄问题最关键的规律：**每过 1 年，每个人都同时长 1 岁**，不会只有一个人长大！',
        '所以 x 年后，两个人要**同时加 x**；x 年前，两个人要**同时减 x**。',
        '例：爸爸今年 38 岁，小明今年 10 岁。几年后爸爸的年龄正好是小明的 3 倍？',
        { pre: '设 x 年后爸爸的年龄是小明的 3 倍\n      今年      x 年后\n爸爸   38      38 + x\n小明   10      10 + x\n\n列方程：38 + x = 3(10 + x)\n解：38 + x = 30 + 3x\n    38 = 30 + 2x        ← 两边同时减 x\n    2x = 38 - 30\n    2x = 8\n    x = 4' },
        '检验：4 年后爸爸 42 岁，小明 14 岁，42 ÷ 14 = 3 ✓。',
        '⚠️ 常见错误：只给一个人加 x，忘了另一个人也在长；去括号 3(10 + x) 时写成「30 + x」，漏把 x 也乘 3。',
      ],
    },
    gen(r) {
      const nm = r.name();
      const t = r.pick([
        () => {
          const elder = r.pick(['爸爸', '妈妈']), k = r.int(2, 4);
          const bAfter = k === 2 ? r.int(22, 28) : k === 3 ? r.int(11, 18) : r.int(8, 13);
          const aAfter = k * bAfter, x = r.int(2, Math.min(8, bAfter - 4));
          const B = bAfter - x, A = aAfter - x;
          return {
            q: `${nm}${elder}今年 ${A} 岁，${nm}今年 ${B} 岁。几年后${elder}的年龄正好是${nm}的 ${k} 倍？`,
            ans: [num(x, { unit: '年' })],
            set: `x 年后${elder}的年龄是${nm}的 ${k} 倍`, rel: `x 年后${elder}的年龄 = x 年后${nm}的年龄 × ${k}`,
            eq: `${A} + x = ${k}(${B} + x)`,
            solve: [`${A} + x = ${k * B} + ${k}x`, `${A} = ${k * B} + ${cx(k - 1)}`, `${cx(k - 1)} = ${A} - ${k * B}`, `${cx(k - 1)} = ${A - k * B}`, ...(k - 1 > 1 ? [`x = ${A - k * B} ÷ ${k - 1}`, `x = ${x}`] : [])],
            check: `${x} 年后${elder} ${aAfter} 岁，${nm} ${bAfter} 岁，${aAfter} ÷ ${bAfter} = ${k}`, say: `${x} 年后`,
          };
        },
        () => {
          const elder = r.pick(['爸爸', '妈妈']), k = r.int(3, 5);
          const bBef = k === 3 ? r.int(11, 16) : k === 4 ? r.int(8, 12) : r.int(6, 9);
          const aBef = k * bBef, x = r.int(2, 7);
          const B = bBef + x, A = aBef + x;
          return {
            q: `${nm}${elder}今年 ${A} 岁，${nm}今年 ${B} 岁。几年前${elder}的年龄正好是${nm}的 ${k} 倍？`,
            ans: [num(x, { unit: '年' })],
            set: `x 年前${elder}的年龄是${nm}的 ${k} 倍`, rel: `x 年前${elder}的年龄 = x 年前${nm}的年龄 × ${k}`,
            eq: `${A} - x = ${k}(${B} - x)`,
            solve: [`${A} - x = ${k * B} - ${k}x`, `${A} - x + ${k}x = ${k * B}`, `${A} + ${cx(k - 1)} = ${k * B}`, `${cx(k - 1)} = ${k * B} - ${A}`, `${cx(k - 1)} = ${k * B - A}`, ...(k - 1 > 1 ? [`x = ${k * B - A} ÷ ${k - 1}`, `x = ${x}`] : [])],
            check: `${x} 年前${elder} ${aBef} 岁，${nm} ${bBef} 岁，${aBef} ÷ ${bBef} = ${k}`, say: `${x} 年前`,
          };
        },
        () => {
          const elder = r.pick(['爸爸', '妈妈']), k = r.int(2, 4);
          const bAfter = k === 2 ? r.int(22, 28) : k === 3 ? r.int(11, 18) : r.int(8, 13);
          const m = r.int(2, Math.min(8, bAfter - 4)), x = bAfter - m;
          const aAfter = k * bAfter, A = aAfter - m, d = A - x;
          return {
            q: `${elder}比${nm}大 ${d} 岁，${m} 年后${elder}的年龄正好是${nm}的 ${k} 倍。${nm}今年多少岁？`,
            ans: [num(x, { unit: '岁' })],
            set: `${nm}今年 x 岁，${elder}今年就是 (x + ${d}) 岁`, rel: `${m} 年后${elder}的年龄 = ${m} 年后${nm}的年龄 × ${k}`,
            eq: `x + ${d} + ${m} = ${k}(x + ${m})`,
            solve: [`x + ${d + m} = ${k}x + ${k * m}`, `${d + m} = ${cx(k - 1)} + ${k * m}`, `${cx(k - 1)} = ${d + m} - ${k * m}`, `${cx(k - 1)} = ${(k - 1) * x}`, ...(k - 1 > 1 ? [`x = ${(k - 1) * x} ÷ ${k - 1}`, `x = ${x}`] : [])],
            check: `${m} 年后${nm} ${bAfter} 岁，${elder} ${aAfter} 岁，${aAfter} ÷ ${bAfter} = ${k}`, say: `${nm}今年 ${x} 岁`,
          };
        },
        () => {
          const elder = r.pick(['爸爸', '妈妈', '爷爷']), B = r.int(6, 14), A = elder === '爷爷' ? r.int(58, 72) : r.int(B + 22, B + 36), x = r.int(2, 12), T = A + B + 2 * x;
          return {
            q: `${elder}今年 ${A} 岁，${nm}今年 ${B} 岁。几年后两人的年龄和正好是 ${T} 岁？`,
            ans: [num(x, { unit: '年' })],
            set: `x 年后两人年龄和是 ${T} 岁`, rel: `x 年后${elder}的年龄 + x 年后${nm}的年龄 = ${T}`,
            eq: `(${A} + x) + (${B} + x) = ${T}`,
            solve: [`${A + B} + 2x = ${T}`, ...sAdd(2, A + B, T)],
            check: `${x} 年后两人分别是 ${A + x} 岁和 ${B + x} 岁，${A + x} + ${B + x} = ${T}`, say: `${x} 年后`,
          };
        },
      ])();
      return { q: t.q, answer: t.ans, steps: wsteps(t), hint: '两个人的年龄要同时加（或同时减）相同的年数' };
    },
  },
  {
    ...FC, id: 'fc-yy-jitu', unit: U7, name: '鸡兔同笼（一元）', level: 2, process: true,
    tip: '设一种有 x 个，另一种就是 (总个数 - x) 个，再用总脚数（或总人数、总钱数）列方程',
    lesson: {
      title: '用方程解鸡兔同笼',
      body: [
        '鸡兔同笼有两个已知条件：**总头数**和**总脚数**。',
        '用方程做不需要记「假设法」的绕弯步骤：',
        '① 用第一个条件**设未知数**：设鸡有 x 只，兔就有 **(总头数 - x)** 只。\n② 用第二个条件**列方程**：鸡的脚 + 兔的脚 = 总脚数。',
        '例：笼子里有鸡和兔共 12 只，一共有 34 只脚。鸡和兔各有多少只？',
        { pre: '设鸡有 x 只，兔就有 (12 - x) 只\n2x + 4(12 - x) = 34\n2x + 48 - 4x = 34\n48 - 2x = 34\n48 = 34 + 2x\n2x = 48 - 34\n2x = 14\nx = 7\n兔：12 - 7 = 5（只）' },
        '检验：7 + 5 = 12（只头），2 × 7 + 4 × 5 = 14 + 20 = 34（只脚）✓。',
        '租船、买两种邮票、自行车和三轮车，全都是「鸡兔同笼」的变身！',
        '⚠️ 常见错误：把兔写成「x - 12」（总数要在减号前面）；展开 4(12 - x) 忘了把 x 也乘 4。',
      ],
    },
    gen(r) {
      const sc = r.pick([
        { q: (H, F) => `笼子里有鸡和兔共 ${H} 只，一共有 ${F} 只脚。鸡和兔各有多少只？`, a: '鸡', b: '兔', u: '只', u1: 2, u2: 4, part: '脚数', tot: '总脚数' },
        { q: (H, F) => `四年级同学去划船，一共租了 ${H} 条船，刚好坐满 ${F} 人。每条小船坐 4 人，每条大船坐 6 人。小船和大船各租了几条？`, a: '小船', b: '大船', u: '条', u1: 4, u2: 6, part: '人数', tot: '总人数' },
        { q: (H, F) => `车棚里停着自行车和三轮车共 ${H} 辆，一共有 ${F} 个轮子。自行车和三轮车各有多少辆？`, a: '自行车', b: '三轮车', u: '辆', u1: 2, u2: 3, part: '轮数', tot: '总轮数' },
        { q: (H, F) => `存钱罐里有 2 元和 5 元的纸币共 ${H} 张，合计 ${F} 元。2 元和 5 元纸币各有多少张？`, a: '2元', b: '5元', u: '张', u1: 2, u2: 5, part: '钱数', tot: '总钱数' },
        { q: (H, F) => `公园里小汽车（4 个轮子）和两轮摩托车一共有 ${H} 辆，数一数共有 ${F} 个轮子。摩托车和小汽车各有多少辆？`, a: '摩托车', b: '小汽车', u: '辆', u1: 2, u2: 4, part: '轮数', tot: '总轮数' },
        { q: (H, F) => `水果店用大、小两种礼盒装苹果，共装了 ${H} 盒，一共 ${F} 个苹果。小盒每盒装 5 个，大盒每盒装 8 个。小盒和大盒各有多少盒？`, a: '小盒', b: '大盒', u: '盒', u1: 5, u2: 8, part: '苹果数', tot: '苹果总数' },
      ]);
      const x = r.int(3, 18), y = r.int(3, 18), H = x + y, F = sc.u1 * x + sc.u2 * y, d = sc.u2 - sc.u1;
      const solve = [`${sc.u1}x + ${sc.u2 * H} - ${sc.u2}x = ${F}`, `${sc.u2 * H} - ${cx(d)} = ${F}`, ...sRev(sc.u2 * H, d, F), `${sc.b}：${H} - ${x} = ${y}`];
      return {
        q: sc.q(H, F),
        answer: [num(x, { label: sc.a, unit: sc.u }), num(y, { label: sc.b, unit: sc.u })],
        steps: wsteps({
          set: `${sc.a}有 x ${sc.u}，${sc.b}就有 (${H} - x) ${sc.u}`,
          rel: `${sc.a}的${sc.part} + ${sc.b}的${sc.part} = ${sc.tot}`,
          eq: `${sc.u1}x + ${sc.u2}(${H} - x) = ${F}`, solve,
          check: `${x} + ${y} = ${H}，${sc.u1} × ${x} + ${sc.u2} × ${y} = ${sc.u1 * x} + ${sc.u2 * y} = ${F}`,
          say: `${sc.a}有 ${x} ${sc.u}，${sc.b}有 ${y} ${sc.u}`,
        }),
        hint: `设${sc.a}有 x ${sc.u}，${sc.b}就是 (${H} - x) ${sc.u}`,
      };
    },
  },
  {
    ...FC, id: 'fc-yy-meet', unit: U7, name: '相遇问题', level: 2, process: true,
    tip: '相向相遇时：甲行的路程 + 乙行的路程 = 总路程，也就是 速度和 × 相遇时间 = 总路程',
    lesson: {
      title: '相遇问题',
      body: [
        '两辆车从两地**同时出发、相向而行**，直到碰面，叫相遇问题。',
        { fig: motionFig('meet', { aLabel: '60 千米/时', bLabel: '50 千米/时', distLabel: '总路程 440 千米', aName: '甲车', bName: '乙车' }) },
        '相遇时，两车合起来正好走完一整段路：',
        { pre: '甲车路程 + 乙车路程 = 总路程\n(甲车速度 + 乙车速度) × 相遇时间 = 总路程' },
        '例：甲、乙两地相距 440 千米，甲车每小时行 60 千米，乙车每小时行 50 千米。两车同时相向开出，几小时相遇？',
        { pre: '设 x 小时后两车相遇\n(60 + 50)x = 440\n110x = 440\nx = 440 ÷ 110\nx = 4' },
        '如果反过来，知道总路程、相遇时间和其中一车的速度，求另一车的速度，也用同一个公式列方程！两队从两端同时修路，道理完全一样。',
        '⚠️ 常见错误：把两车的速度相减（相向而行是合起来走，速度要相加）；忘了两车的时间是相同的。',
      ],
    },
    gen(r) {
      const t = r.pick([
        () => {
          const v1 = r.int(45, 85), v2 = r.int(35, 80), x = r.int(2, 8), S0 = (v1 + v2) * x;
          return {
            q: `甲、乙两地相距 ${S0} 千米。两辆汽车同时从两地相向开出，甲车每小时行 ${v1} 千米，乙车每小时行 ${v2} 千米。经过几小时两车相遇？`,
            fig: motionFig('meet', { aLabel: `${v1} 千米/时`, bLabel: `${v2} 千米/时`, distLabel: `${S0} 千米`, aName: '甲车', bName: '乙车' }),
            ans: [num(x, { unit: '小时' })],
            set: '经过 x 小时两车相遇', rel: '(甲车速度 + 乙车速度) × 相遇时间 = 总路程',
            eq: `(${v1} + ${v2})x = ${S0}`, solve: [`${v1 + v2}x = ${S0}`, `x = ${S0} ÷ ${v1 + v2}`, `x = ${x}`],
            check: `(${v1} + ${v2}) × ${x} = ${v1 + v2} × ${x} = ${S0}`, say: `经过 ${x} 小时两车相遇`,
          };
        },
        () => {
          const v1 = r.int(45, 85), x = r.int(35, 85), tm = r.int(2, 7), S0 = (v1 + x) * tm;
          return {
            q: `A、B 两城相距 ${S0} 千米，客车和货车同时从两城相向开出，${tm} 小时后相遇。客车每小时行 ${v1} 千米，货车每小时行多少千米？`,
            fig: motionFig('meet', { aLabel: `${v1} 千米/时`, bLabel: 'x 千米/时', distLabel: `${S0} 千米（${tm} 小时相遇）`, aName: '客车', bName: '货车' }),
            ans: [num(x, { unit: '千米' })],
            set: '货车每小时行 x 千米', rel: '(客车速度 + 货车速度) × 相遇时间 = 总路程',
            eq: `${tm}(${v1} + x) = ${S0}`, solve: [`${v1} + x = ${S0} ÷ ${tm}`, `${v1} + x = ${v1 + x}`, `x = ${v1 + x} - ${v1}`, `x = ${x}`],
            check: `(${v1} + ${x}) × ${tm} = ${v1 + x} × ${tm} = ${S0}`, say: `货车每小时行 ${x} 千米`,
          };
        },
        () => {
          const x = r.int(35, 70), d = r.int(6, 24), tm = r.int(2, 6), S0 = tm * (2 * x + d);
          return {
            q: `两地相距 ${S0} 千米，快车和慢车同时从两地相向开出，${tm} 小时后相遇。已知快车每小时比慢车多行 ${d} 千米，慢车和快车每小时各行多少千米？`,
            fig: motionFig('meet', { aLabel: `x + ${d} 千米/时`, bLabel: 'x 千米/时', distLabel: `${S0} 千米（${tm} 小时相遇）`, aName: '快车', bName: '慢车' }),
            ans: [num(x, { label: '慢车', unit: '千米' }), num(x + d, { label: '快车', unit: '千米' })],
            set: `慢车每小时行 x 千米，快车每小时行 (x + ${d}) 千米`, rel: '(慢车速度 + 快车速度) × 相遇时间 = 总路程',
            eq: `${tm}(x + x + ${d}) = ${S0}`,
            solve: [`2x + ${d} = ${S0} ÷ ${tm}`, `2x + ${d} = ${2 * x + d}`, ...sAdd(2, d, 2 * x + d), `快车：${x} + ${d} = ${x + d}`],
            check: `(${x} + ${x + d}) × ${tm} = ${2 * x + d} × ${tm} = ${S0}`, say: `慢车每小时行 ${x} 千米，快车每小时行 ${x + d} 千米`,
          };
        },
        () => {
          const v1 = r.int(25, 65), x = r.int(25, 65), tm = r.int(4, 12), S0 = (v1 + x) * tm;
          return {
            q: `甲、乙两个工程队同时从一条长 ${S0} 米的公路两端相向修路，${tm} 天正好修完。甲队每天修 ${v1} 米，乙队每天修多少米？`,
            ans: [num(x, { unit: '米' })],
            set: '乙队每天修 x 米', rel: '(甲队每天修的 + 乙队每天修的) × 天数 = 公路总长',
            eq: `${tm}(${v1} + x) = ${S0}`, solve: [`${v1} + x = ${S0} ÷ ${tm}`, `${v1} + x = ${v1 + x}`, `x = ${v1 + x} - ${v1}`, `x = ${x}`],
            check: `(${v1} + ${x}) × ${tm} = ${v1 + x} × ${tm} = ${S0}`, say: `乙队每天修 ${x} 米`,
          };
        },
      ])();
      return { q: t.q, fig: t.fig, answer: t.ans, steps: wsteps(t), hint: '速度和 × 时间 = 总路程' };
    },
  },
  {
    ...FC, id: 'fc-yy-chase', unit: U7, name: '追及问题', level: 3, process: true,
    tip: '同向追及：快者路程 - 慢者路程 = 原来相距的路程，即 (快速度 - 慢速度) × 时间 = 路程差',
    lesson: {
      title: '追及问题',
      body: [
        '一个在前面走，一个在后面**同向**追，直到追上，叫追及问题。',
        { fig: motionFig('chase', { aLabel: '80 千米/时', bLabel: '60 千米/时', distLabel: '相距 60 千米', aName: '快车', bName: '慢车' }) },
        '追上那一刻，快车正好比慢车**多行了原来相差的那段路**：',
        { pre: '快车路程 - 慢车路程 = 原来相距的路程\n(快车速度 - 慢车速度) × 追及时间 = 路程差' },
        '例：慢车在快车前面 60 千米，两车同时同向出发。快车每小时行 80 千米，慢车每小时行 60 千米，几小时后快车追上慢车？',
        { pre: '设 x 小时后快车追上慢车\n80x - 60x = 60\n(80 - 60)x = 60\n20x = 60\nx = 60 ÷ 20\nx = 3' },
        '如果是「弟弟先走 4 分钟，哥哥再出发追」，只要把弟弟多走的那段时间写进括号里：哥哥速度 × x = 弟弟速度 × (x + 4)！',
        '⚠️ 常见错误：把追及写成速度相加；慢者先走一段时，忘了把先走的时间加到慢者身上。',
      ],
    },
    gen(r) {
      const [n1, n2] = r.names(2);
      const t = r.pick([
        () => {
          const v2 = r.int(40, 75), dv = r.int(10, 30), v1 = v2 + dv, x = r.int(2, 9), D = dv * x;
          return {
            q: `甲、乙两车相距 ${D} 千米，乙车在前，甲车在后，两车同时同向出发。甲车每小时行 ${v1} 千米，乙车每小时行 ${v2} 千米，几小时后甲车追上乙车？`,
            fig: motionFig('chase', { aLabel: `${v1} 千米/时`, bLabel: `${v2} 千米/时`, distLabel: `相距 ${D} 千米`, aName: '甲车', bName: '乙车' }),
            ans: [num(x, { unit: '小时' })],
            set: 'x 小时后甲车追上乙车', rel: '甲车行的路程 - 乙车行的路程 = 原来相距的路程',
            eq: `${v1}x - ${v2}x = ${D}`, solve: [`(${v1} - ${v2})x = ${D}`, `${dv}x = ${D}`, `x = ${D} ÷ ${dv}`, `x = ${x}`],
            check: `${v1} × ${x} - ${v2} × ${x} = ${v1 * x} - ${v2 * x} = ${D}`, say: `${x} 小时后追上`,
          };
        },
        () => {
          const v2 = r.int(40, 75), dv = r.int(8, 30), x = v2 + dv, tm = r.int(2, 8), D = dv * tm;
          return {
            q: `慢车在快车前面 ${D} 千米，两车同时同向开出，${tm} 小时后快车正好追上慢车。已知慢车每小时行 ${v2} 千米，快车每小时行多少千米？`,
            fig: motionFig('chase', { aLabel: 'x 千米/时', bLabel: `${v2} 千米/时`, distLabel: `相距 ${D} 千米（${tm} 小时追上）`, aName: '快车', bName: '慢车' }),
            ans: [num(x, { unit: '千米' })],
            set: '快车每小时行 x 千米', rel: '(快车速度 - 慢车速度) × 追及时间 = 原来相距的路程',
            eq: `${tm}(x - ${v2}) = ${D}`, solve: [`x - ${v2} = ${D} ÷ ${tm}`, `x - ${v2} = ${dv}`, `x = ${dv} + ${v2}`, `x = ${x}`],
            check: `(${x} - ${v2}) × ${tm} = ${dv} × ${tm} = ${D}`, say: `快车每小时行 ${x} 千米`,
          };
        },
        () => {
          const x = r.int(35, 70), dv = r.int(8, 30), v1 = x + dv, tm = r.int(2, 8), D = dv * tm;
          return {
            q: `货车在客车前面 ${D} 千米，两车同时同向出发，${tm} 小时后客车追上货车。已知客车每小时行 ${v1} 千米，货车每小时行多少千米？`,
            fig: motionFig('chase', { aLabel: `${v1} 千米/时`, bLabel: 'x 千米/时', distLabel: `相距 ${D} 千米（${tm} 小时追上）`, aName: '客车', bName: '货车' }),
            ans: [num(x, { unit: '千米' })],
            set: '货车每小时行 x 千米', rel: '(客车速度 - 货车速度) × 追及时间 = 原来相距的路程',
            eq: `${tm}(${v1} - x) = ${D}`, solve: [`${v1} - x = ${D} ÷ ${tm}`, `${v1} - x = ${dv}`, ...sRev(v1, 1, dv)],
            check: `(${v1} - ${x}) × ${tm} = ${dv} × ${tm} = ${D}`, say: `货车每小时行 ${x} 千米`,
          };
        },
        () => {
          const g = r.int(6, 12), x = r.int(4, 10), m = r.int(2, 6);
          const v2 = g * x, dv = g * m, v1 = v2 + dv;
          return {
            q: `${n2}从家出发去学校，每分钟走 ${v2} 米。走了 ${m} 分钟后，${n1}发现${n2}忘了带水壶，马上从家出发沿同一条路去追，每分钟走 ${v1} 米。几分钟后${n1}追上${n2}？`,
            ans: [num(x, { unit: '分钟' })],
            set: `x 分钟后${n1}追上${n2}`, rel: `追上时${n1}走的路程 = ${n2}一共走的路程`,
            eq: `${v1}x = ${v2}(x + ${m})`,
            solve: [`${v1}x = ${v2}x + ${v2 * m}`, `${v1}x - ${v2}x = ${v2 * m}`, `${dv}x = ${v2 * m}`, `x = ${v2 * m} ÷ ${dv}`, `x = ${x}`],
            check: `${n1}走了 ${v1} × ${x} = ${v1 * x}，${n2}走了 ${v2} × (${x} + ${m}) = ${v2 * (x + m)}，一样远`, say: `${x} 分钟后追上`,
          };
        },
      ])();
      return { q: t.q, fig: t.fig, answer: t.ans, steps: wsteps(t), hint: '追上时，快者比慢者多走的路正好等于原来的路程差' };
    },
  },
  {
    ...FC, id: 'fc-yy-yingkui', unit: U7, name: '盈亏问题', level: 3, process: true,
    tip: '设人数（或船数、房间数）为 x，把两种分法算出的「物品总数」用等号连起来',
    lesson: {
      title: '用方程解盈亏问题',
      body: [
        '把东西按两种不同方法分，有时**多出来（盈）**，有时**不够分（亏）**，叫盈亏问题。',
        '用算术要背「一盈一亏」「两盈」「两亏」好几个公式；用方程只需要记住一句话：**两种分法，东西的总数是一样的！**',
        '例：老师给小朋友分糖果。如果每人分 4 颗，还多 10 颗；如果每人分 6 颗，还差 8 颗。有几个小朋友？一共有几颗糖果？',
        { pre: '设一共有 x 个小朋友\n第一种分法糖果总数：4x + 10\n第二种分法糖果总数：6x - 8\n\n列方程：4x + 10 = 6x - 8\n解：4x + 10 + 8 = 6x    ← 两边同时加 8\n    4x + 18 = 6x\n    18 = 2x             ← 两边同时减 4x\n    x = 18 ÷ 2\n    x = 9\n糖果总数：4 × 9 + 10 = 46（颗）' },
        '检验：每人分 6 颗要 6 × 9 = 54 颗，54 - 46 = 8 颗，正好差 8 颗 ✓。',
        '不管是一盈一亏、两盈还是两亏，都是把「多」写成加、「少（差）」写成减，两边画等号就行！',
        '⚠️ 常见错误：把「少 8 颗」写成「6x + 8」；解 4x + 10 = 6x - 8 时只加了左边或减反了。',
      ],
    },
    gen(r) {
      const sc = r.pick([
        { pName: '小朋友', wu: '个', item: '糖果', iu: '颗', qIt: '多少颗糖果', sayIt: (N) => `${N} 颗糖果`, act: '分', prefix: '老师给小朋友分糖果' },
        { pName: '同学', wu: '名', item: '苹果', iu: '个', qIt: '多少个苹果', sayIt: (N) => `${N} 个苹果`, act: '分', prefix: '幼儿园给同学分苹果' },
        { pName: '小组', wu: '个', item: '树苗', iu: '棵', qIt: '多少棵树苗', sayIt: (N) => `${N} 棵树苗`, act: '领', prefix: '植树节各小组领树苗', grp: true },
        { pName: '船', wu: '条', item: '同学', iu: '人', qIt: '多少名同学', sayIt: (N) => `${N} 名同学`, act: '坐', prefix: '同学们去公园划船', boat: true },
        { pName: '宿舍', wu: '间', item: '学生', iu: '人', qIt: '多少名学生', sayIt: (N) => `${N} 名学生`, act: '住', prefix: '夏令营给学生分宿舍', room: true },
      ]);
      const pName = sc.pName;
      const perStr = (n) => sc.boat ? `每条船坐 ${n} 人` : sc.room ? `每间住 ${n} 人` : `每${sc.grp ? '组' : '人'}${sc.act} ${n} ${sc.iu}`;
      const moreStr = (k) => sc.boat ? `还多出 ${k} 人没船坐` : sc.room ? `还多出 ${k} 人没地方住` : `还多 ${k} ${sc.iu}`;
      const lessStr = (k) => sc.boat ? `还空出 ${k} 个座位` : sc.room ? `还空出 ${k} 个床位` : `还差 ${k} ${sc.iu}`;
      const exactStr = sc.boat ? '正好全部坐满没有空位' : sc.room ? '正好全部住满没有空床' : '正好分完没有剩余';
      const bothAns = r.bool();

      const t = r.pick([
        () => {
          // 一盈一亏：ax + p = bx - q
          const a = r.int(3, 8), d = r.int(1, 4), b = a + d, x = r.int(6, 22), tot = d * x;
          const p = r.int(2, tot - 2), q = tot - p, N = a * x + p;
          return {
            q: `${sc.prefix}。如果${perStr(a)}，${moreStr(p)}；如果${perStr(b)}，${lessStr(q)}。${bothAns ? `一共有多少${sc.wu}${pName}？有${sc.qIt}？` : `一共有多少${sc.wu}${pName}？`}`,
            x, N, eq: `${a}x + ${p} = ${b}x - ${q}`,
            solve: [`${a}x + ${p} + ${q} = ${b}x`, `${a}x + ${p + q} = ${b}x`, `${cx(d)} = ${p + q}`, ...(d > 1 ? [`x = ${p + q} ÷ ${d}`, `x = ${x}`] : []), ...(bothAns ? [`${sc.item}总数：${a} × ${x} + ${p} = ${N}`] : [])],
            check: `${a} × ${x} + ${p} = ${N}，${b} × ${x} - ${q} = ${N}`,
          };
        },
        () => {
          // 两盈：ax + p = bx + q
          const a = r.int(3, 8), d = r.int(1, 4), b = a + d, x = r.int(5, 18), q = r.int(2, 14), p = q + d * x, N = a * x + p;
          return {
            q: `${sc.prefix}。如果${perStr(a)}，${moreStr(p)}；如果${perStr(b)}，${moreStr(q)}。${bothAns ? `一共有多少${sc.wu}${pName}？有${sc.qIt}？` : `一共有多少${sc.wu}${pName}？`}`,
            x, N, eq: `${a}x + ${p} = ${b}x + ${q}`,
            solve: [`${p} = ${cx(d)} + ${q}`, `${cx(d)} = ${p} - ${q}`, `${cx(d)} = ${p - q}`, ...(d > 1 ? [`x = ${p - q} ÷ ${d}`, `x = ${x}`] : []), ...(bothAns ? [`${sc.item}总数：${a} × ${x} + ${p} = ${N}`] : [])],
            check: `${a} × ${x} + ${p} = ${N}，${b} × ${x} + ${q} = ${N}`,
          };
        },
        () => {
          // 两亏：ax - p = bx - q
          const a = r.int(4, 9), d = r.int(1, 4), b = a + d, x = r.int(6, 18), p = r.int(2, Math.min(16, a * x - 6)), q = p + d * x, N = a * x - p;
          return {
            q: `${sc.prefix}。如果${perStr(a)}，${lessStr(p)}；如果${perStr(b)}，${lessStr(q)}。${bothAns ? `一共有多少${sc.wu}${pName}？有${sc.qIt}？` : `一共有多少${sc.wu}${pName}？`}`,
            x, N, eq: `${a}x - ${p} = ${b}x - ${q}`,
            solve: [`${a}x - ${p} + ${q} = ${b}x`, `${a}x + ${q - p} = ${b}x`, `${cx(d)} = ${q - p}`, ...(d > 1 ? [`x = ${q - p} ÷ ${d}`, `x = ${x}`] : []), ...(bothAns ? [`${sc.item}总数：${a} × ${x} - ${p} = ${N}`] : [])],
            check: `${a} × ${x} - ${p} = ${N}，${b} × ${x} - ${q} = ${N}`,
          };
        },
        () => {
          // 一盈一尽 或 一亏一尽
          const ying = r.bool(), a = r.int(3, 8), d = r.int(1, 4), b = a + d, x = r.int(5, 20), k = d * x;
          const N = ying ? b * x : a * x;
          const eq = ying ? `${a}x + ${k} = ${b}x` : `${a}x = ${b}x - ${k}`;
          const solve = ying
            ? [`${cx(d)} = ${k}`, ...(d > 1 ? [`x = ${k} ÷ ${d}`, `x = ${x}`] : []), ...(bothAns ? [`${sc.item}总数：${b} × ${x} = ${N}`] : [])]
            : [`${a}x + ${k} = ${b}x`, `${cx(d)} = ${k}`, ...(d > 1 ? [`x = ${k} ÷ ${d}`, `x = ${x}`] : []), ...(bothAns ? [`${sc.item}总数：${a} × ${x} = ${N}`] : [])];
          return {
            q: ying
              ? `${sc.prefix}。如果${perStr(a)}，${moreStr(k)}；如果${perStr(b)}，${exactStr}。${bothAns ? `一共有多少${sc.wu}${pName}？有${sc.qIt}？` : `一共有多少${sc.wu}${pName}？`}`
              : `${sc.prefix}。如果${perStr(a)}，${exactStr}；如果${perStr(b)}，${lessStr(k)}。${bothAns ? `一共有多少${sc.wu}${pName}？有${sc.qIt}？` : `一共有多少${sc.wu}${pName}？`}`,
            x, N, eq, solve,
            check: ying ? `${a} × ${x} + ${k} = ${N}，${b} × ${x} = ${N}` : `${a} × ${x} = ${N}，${b} × ${x} - ${k} = ${N}`,
          };
        },
      ])();
      const ans = bothAns ? [num(t.x, { label: pName, unit: sc.wu }), num(t.N, { label: sc.item, unit: sc.iu })] : [num(t.x, { unit: sc.wu })];
      return {
        q: t.q, answer: ans,
        steps: wsteps({
          set: `一共有 x ${sc.wu}${pName}`,
          rel: `两种分法算出的${sc.item}总数相等`,
          eq: t.eq, solve: t.solve, check: t.check,
          say: bothAns ? `一共有 ${t.x} ${sc.wu}${pName}，${sc.sayIt(t.N)}` : `一共有 ${t.x} ${sc.wu}${pName}`,
        }),
        hint: `设${pName}的数量为 x，用两种分法各写出一次总数`,
      };
    },
  },
  {
    ...FC, id: 'fc-yy-buyrev', unit: U7, name: '两种物品与还原问题', level: 3, process: true,
    tip: '买两种东西用一个 x 表示两种单价；还原问题设原来的数为 x，顺着题目顺序直接列方程',
    lesson: {
      title: '买两种东西与逆向还原',
      body: [
        '有两类题用算术想很绕，用方程却特别直白：',
        '**第一类：买两种东西**。知道两种单价相差多少（或成几倍），设便宜的为 x，另一种就是 x + 差（或 kx），再把两样花的总钱数加起来。',
        { pre: '例：买 3 个篮球和 2 个足球共 360 元，篮球比足球贵 20 元\n设足球 x 元，篮球 (x + 20) 元\n3(x + 20) + 2x = 360\n3x + 60 + 2x = 360\n5x + 60 = 360\n5x = 300\nx = 60' },
        '**第二类：逆向还原**。一个数经过「加、乘、减、取一半」好几步得到结果，不用倒推，直接设原来的数是 x，**照着题目的话顺着写方程**：',
        { pre: '例：一筐苹果卖出一半多 4 千克，还剩 18 千克\n设原来有 x 千克\nx ÷ 2 - 4 = 18\nx ÷ 2 = 22\nx = 44' },
        '⚠️ 常见错误：买 3 个篮球每个贵 20 元，写成「3x + 20」漏乘 3；「卖出一半少 4 千克」意味着剩下的是「一半多 4 千克」，要写 x ÷ 2 + 4。',
      ],
    },
    gen(r) {
      const nm = r.name();
      const t = r.pick([
        () => {
          const x = r.int(12, 55), d = r.int(5, 30), a = r.int(2, 6), b = r.int(2, 6), C = a * (x + d) + b * x;
          const [hi, lo, u] = r.pick([['篮球', '足球', '个'], ['故事书', '漫画书', '本'], ['钢笔', '圆珠笔', '支'], ['保温杯', '玻璃杯', '个']]);
          return {
            q: `学校买了 ${a} ${u}${hi}和 ${b} ${u}${lo}，一共花了 ${C} 元。每${u}${hi}比${lo}贵 ${d} 元，每${u}${lo}多少元？`,
            ans: [num(x, { unit: '元' })],
            set: `每${u}${lo} x 元，每${u}${hi}就是 (x + ${d}) 元`, rel: `${hi}的总价 + ${lo}的总价 = 一共花的钱`,
            eq: `${a}(x + ${d}) + ${b}x = ${C}`,
            solve: [`${a}x + ${a * d} + ${b}x = ${C}`, `${a + b}x + ${a * d} = ${C}`, ...sAdd(a + b, a * d, C)],
            check: `${a} × ${x + d} + ${b} × ${x} = ${a * (x + d)} + ${b * x} = ${C}`, say: `每${u}${lo} ${x} 元`,
          };
        },
        () => {
          const x = r.int(4, 22), k = r.int(2, 5), a = r.int(2, 5), b = r.int(2, 8), C = a * k * x + b * x;
          const [hi, lo, u] = r.pick([['文具盒', '笔记本', '个'], ['词典', '练习本', '本'], ['大面包', '小蛋糕', '个'], ['玩具车', '魔方', '个']]);
          return {
            q: `${nm}买了 ${a} ${u}${hi}和 ${b} ${u}${lo}，一共花了 ${C} 元。每${u}${hi}的价钱是${lo}的 ${k} 倍，每${u}${lo}多少元？`,
            ans: [num(x, { unit: '元' })],
            set: `每${u}${lo} x 元，每${u}${hi}是 ${k}x 元，${a} ${u}${hi}就是 ${a * k}x 元`, rel: `${hi}的总价 + ${lo}的总价 = 一共花的钱`,
            eq: `${a * k}x + ${b}x = ${C}`, solve: [`${a * k + b}x = ${C}`, `x = ${C} ÷ ${a * k + b}`, `x = ${x}`],
            check: `${a} × ${k * x} + ${b} × ${x} = ${a * k * x} + ${b * x} = ${C}`, say: `每${u}${lo} ${x} 元`,
          };
        },
        () => {
          const half = r.int(12, 48), x = 2 * half, more = r.bool();
          const a = r.int(2, Math.min(18, half - 4)), b = more ? half - a : half + a;
          const [item, u] = r.pick([['一筐苹果', '千克'], ['一桶油', '千克'], ['一袋大米', '千克'], ['一根彩带', '米']]);
          return {
            q: `${item}，第一天用去一半${more ? '多' : '少'} ${a} ${u}，还剩 ${b} ${u}。原来有多少${u}？`,
            ans: [num(x, { unit: u })],
            set: `原来有 x ${u}`,
            rel: more ? `原来的一半 - ${a} = 剩下的` : `用去一半少 ${a} ${u}，剩下的就是一半多 ${a} ${u}`,
            eq: more ? `x ÷ 2 - ${a} = ${b}` : `x ÷ 2 + ${a} = ${b}`,
            solve: more ? [`x ÷ 2 = ${b} + ${a}`, `x ÷ 2 = ${half}`, `x = ${half} × 2`, `x = ${x}`] : [`x ÷ 2 = ${b} - ${a}`, `x ÷ 2 = ${half}`, `x = ${half} × 2`, `x = ${x}`],
            check: more ? `${x} ÷ 2 - ${a} = ${half} - ${a} = ${b}` : `${x} ÷ 2 + ${a} = ${half} + ${a} = ${b}`,
            say: `原来有 ${x} ${u}`,
          };
        },
        () => {
          const x = r.int(4, 28), a = r.int(3, 15), b = r.int(2, 6), c = r.int(3, Math.min(30, b * (x + a) - 4)), d = b * (x + a) - c;
          return {
            q: `一个数先加上 ${a}，再乘 ${b}，最后减去 ${c}，结果是 ${d}。这个数是多少？`,
            ans: [num(x)],
            set: '这个数是 x', rel: `(这个数 + ${a}) × ${b} - ${c} = ${d}`,
            eq: `${b}(x + ${a}) - ${c} = ${d}`,
            solve: [`${b}(x + ${a}) = ${d} + ${c}`, `${b}(x + ${a}) = ${d + c}`, `x + ${a} = ${d + c} ÷ ${b}`, `x + ${a} = ${x + a}`, `x = ${x + a} - ${a}`, `x = ${x}`],
            check: `${b} × (${x} + ${a}) - ${c} = ${b * (x + a)} - ${c} = ${d}`, say: `这个数是 ${x}`,
          };
        },
        () => {
          const b = r.int(18, 60), a = r.int(6, Math.min(40, 2 * b - 10)), x = 2 * b - a;
          return {
            q: `仓库里原来有一些面粉，先运进 ${a} 吨，后来又运走现在的一半，仓库里还剩 ${b} 吨。仓库原来有多少吨面粉？`,
            ans: [num(x, { unit: '吨' })],
            set: '仓库原来有 x 吨面粉', rel: `(原来的 + 运进的) ÷ 2 = 剩下的`,
            eq: `(x + ${a}) ÷ 2 = ${b}`,
            solve: [`x + ${a} = ${b} × 2`, `x + ${a} = ${2 * b}`, `x = ${2 * b} - ${a}`, `x = ${x}`],
            check: `(${x} + ${a}) ÷ 2 = ${x + a} ÷ 2 = ${b}`, say: `原来有 ${x} 吨`,
          };
        },
      ])();
      return { q: t.q, answer: t.ans, steps: wsteps(t), hint: '设未知数为 x，照着题目的顺序把式子列出来' };
    },
  },
);

// ================= 八、二元一次方程 =================

/** 写含 x、y 的二元式：eqXY(3, '+', 2, 14) → '3x + 2y = 14' */
const eqXY = (a, op, b, c) => `${cx(a, 'x')} ${op} ${cx(b, 'y')} = ${c}`;
/** 代入后的乘法写法：a=1 时写 5，a=3 时写 3 × 5 */
const subVal = (a, v) => (a === 1 ? String(v) : `${a} × ${v}`);

/** 穷举 ax + by = c 的全部正整数解（按 x 从小到大） */
function posIntSols(a, b, c) {
  const out = [];
  for (let x = 1; a * x < c; x++) {
    const rem = c - a * x;
    if (rem % b === 0) out.push({ x, y: rem / b });
  }
  return out;
}

S.push(
  {
    ...FC, id: 'fc-er-what', unit: U8, name: '认识二元一次方程', level: 1,
    tip: '同时满足三个条件：有 2 个不同的未知数、未知数的次数都是 1（不相乘）、有等号',
    lesson: {
      title: '什么是二元一次方程',
      body: [
        '以前我们学的方程只有 1 个未知数（比如 3x + 5 = 14），叫**一元一次方程**。',
        '如果一个方程里有**两个不同的未知数**（通常是 x 和 y），而且每个未知数的次数都是 **1**，它就叫**二元一次方程**！',
        { pre: '3x + 2y = 16   ✓  有两个未知数，都是一次，有等号\nx - y = 5      ✓  有两个未知数，都是一次，有等号\ny = 2x + 3     ✓  有两个未知数，都是一次，有等号' },
        '怎么判断？记住**三条检查线**：\n① **二元**：正好有 2 个不同的未知数；\n② **一次**：未知数都是一次，没有 x²、y²，也没有 xy（两个未知数相乘）；\n③ **方程**：必须有等号 =。',
        '看看下面这些为什么**不是**：',
        { pre: '3x + 5 = 14    ✗  只有 1 个未知数（一元一次方程）\nx + 2y + 3     ✗  没有等号（不是方程）\nx + y > 8      ✗  是大于号，不是等式\nxy + x = 10    ✗  x 和 y 相乘，合起来是二次\nx² + y = 9     ✗  x 的次数是 2，不是一次\nx + y + z = 6  ✗  有 3 个未知数（三元）' },
        '⚠️ 常见错误：看到有 x 和 y 就以为是二元一次方程，忘了看有没有等号、有没有 xy 或 x²。',
      ],
    },
    gen(r) {
      const mkGood = () => {
        const a = r.int(1, 7), b = r.int(1, 7), c = r.int(5, 35);
        return r.pick([
          `${cx(a)} + ${cx(b, 'y')} = ${c}`,
          `${cx(a)} - ${cx(b, 'y')} = ${c}`,
          `y = ${cx(a)} + ${c}`,
          `${cx(a)} + ${c} = ${cx(b, 'y')}`,
        ]);
      };
      const mkBad = () => {
        const a = r.int(2, 7), b = r.int(1, 7), c = r.int(5, 30);
        return r.pick([
          [`${cx(a)} + ${b} = ${c}`, '只含有 1 个未知数 x，是一元一次方程'],
          [`${cx(a)} + ${cx(b, 'y')} + ${c}`, '没有等号，不是方程'],
          [`${cx(a)} + ${cx(b, 'y')} > ${c}`, '用的是「>」号，不是等式，不是方程'],
          [`x² + ${cx(b, 'y')} = ${c}`, 'x 的次数是 2，不是一次'],
          [`${cx(a)} + y² = ${c}`, 'y 的次数是 2，不是一次'],
          [`xy + ${cx(b)} = ${c}`, '含有 xy（两个未知数相乘），合起来是二次，不是一次'],
          [`x + ${cx(b, 'y')} + z = ${c}`, '含有 x、y、z 三个未知数，不是二元'],
        ]);
      };
      if (r.bool()) {
        const isOk = r.bool();
        if (isOk) {
          const e = mkGood();
          return {
            q: `判断：${e} 是二元一次方程吗？{0}`,
            answer: [choice(['是', '不是'], '是')],
            steps: [`检查三条：① 含有 x 和 y 两个未知数；② 未知数都是一次且没有相乘；③ 有等号。`, `三条都满足，所以选「是」。`],
            hint: '查三条：2 个未知数、都是一次且不相乘、有等号',
          };
        }
        const [e, why] = mkBad();
        return {
          q: `判断：${e} 是二元一次方程吗？{0}`,
          answer: [choice(['是', '不是'], '不是')],
          steps: [`「${e}」${why}。`, `所以它不是二元一次方程，选「不是」。`],
          hint: '查三条：2 个未知数、都是一次且不相乘、有等号',
        };
      }
      const ok = mkGood();
      const bads = [];
      const seenWhy = new Set();
      while (bads.length < 3) {
        const item = mkBad();
        if (!seenWhy.has(item[1]) && item[0] !== ok) { seenWhy.add(item[1]); bads.push(item); }
      }
      return {
        q: `下面哪个式子是二元一次方程？{0}`,
        answer: [choice(opts(r, ok, bads.map((x) => x[0])), ok)],
        steps: [
          `二元一次方程必须同时有 2 个未知数、未知数都是一次（无平方和 xy）、有等号。`,
          `「${ok}」三条都满足，选它。`,
          `其他选项错在：「${bads[0][0]}」${bads[0][1]}；「${bads[1][0]}」${bads[1][1]}；「${bads[2][0]}」${bads[2][1]}。`,
        ],
        hint: '逐个排除：没有等号的、只有 1 个或 3 个未知数的、带平方或 xy 的',
      };
    },
  },
  {
    ...FC, id: 'fc-er-check', unit: U8, name: '判断方程的解', level: 1,
    tip: '把 x 和 y 的值同时代入方程，算出左边和右边：两边相等就是解，不等就不是',
    lesson: {
      title: '二元一次方程的解',
      body: [
        '一元一次方程的解是一个数，二元一次方程的解是**一对数**（一个 x 配一个 y），写成「x = 3，y = 4」。',
        '怎么判断一对数是不是方程的解？**代入检验**：把 x 和 y 放回方程里算左边，看等不等于右边！',
        '例：判断 x = 3，y = 4 是不是方程 2x + 3y = 18 的解。',
        { pre: '把 x = 3，y = 4 代入左边：\n2 × 3 + 3 × 4 = 6 + 12 = 18\n右边 = 18\n左边 = 右边，所以是方程的解 ✓' },
        '如果把 x = 4，y = 3 代进去：2 × 4 + 3 × 3 = 8 + 9 = 17 ≠ 18，就**不是**解！x 和 y 不能弄反。',
        '一个二元一次方程往往有**很多组**不同的解（比如 x = 6，y = 2 也是 2x + 3y = 18 的解）。',
        '⚠️ 常见错误：把 x 和 y 的值代反；只检验了一个数，没把两个数一起代进去算。',
      ],
    },
    gen(r) {
      const op = r.chance(0.65) ? '+' : '-';
      const a = r.int(1, 5), b = r.int(1, 5);
      let x, y, c;
      if (op === '+') {
        x = r.int(1, 10); y = r.int(1, 10); c = a * x + b * y;
      } else {
        y = r.int(1, 8);
        x = r.int(Math.floor((b * y) / a) + 1, Math.floor((b * y) / a) + 8);
        c = a * x - b * y;
      }
      const eq = eqXY(a, op, b, c);
      const calcLHS = (xi, yi) => (op === '+' ? a * xi + b * yi : a * xi - b * yi);
      const evalLine = (xi, yi) => {
        const t1 = a * xi, t2 = b * yi, res = calcLHS(xi, yi);
        const s1 = subVal(a, xi), s2 = subVal(b, yi);
        return (a > 1 || b > 1) ? `${s1} ${op} ${s2} = ${t1} ${op} ${t2} = ${res}` : `${s1} ${op} ${s2} = ${res}`;
      };
      const mkWrongPair = (used) => r.until(() => {
        const cand = r.pick([
          [y, x],
          [x + 1, y],
          [x, y + 1],
          [Math.max(1, x - 1), y + 1],
          [x + 1, Math.max(1, y - 1)],
          [x + 2, y],
          [x + 3, y],
          [x + 4, y],
          [x + 1, y + 1],
          [x + 2, y + 1],
          [x + 1, y + 2],
        ]);
        return cand;
      }, ([xi, yi]) => xi >= 1 && yi >= 1 && calcLHS(xi, yi) >= 0 && calcLHS(xi, yi) !== c && !used.has(`${xi},${yi}`));

      if (r.bool()) {
        const isOk = r.bool();
        const used = new Set([`${x},${y}`]);
        const [tx, ty] = isOk ? [x, y] : mkWrongPair(used);
        const lhs = calcLHS(tx, ty);
        return {
          q: `判断：x = ${tx}，y = ${ty} 是方程 ${eq} 的解吗？{0}`,
          answer: [choice(['是', '不是'], isOk ? '是' : '不是')],
          steps: [
            `把 x = ${tx}，y = ${ty} 代入方程左边：`,
            { pre: `左边 = ${evalLine(tx, ty)}\n右边 = ${c}` },
            isOk ? `左边 = 右边，所以是方程的解，选「是」。` : `${lhs} ≠ ${c}，左边和右边不相等，所以不是方程的解，选「不是」。`,
          ],
          hint: '把 x 和 y 放回左边算一算，看等不等于右边',
        };
      }
      const okStr = `x = ${x}，y = ${y}`;
      const used = new Set([`${x},${y}`]);
      const badPairs = [];
      for (let i = 0; i < 3; i++) {
        const p = mkWrongPair(used);
        used.add(`${p[0]},${p[1]}`);
        badPairs.push(p);
      }
      const [bx, by] = badPairs[0];
      return {
        q: `下面哪一组数是方程 ${eq} 的解？{0}`,
        answer: [choice(opts(r, okStr, badPairs.map(([xi, yi]) => `x = ${xi}，y = ${yi}`)), okStr)],
        steps: [
          `逐个代入方程左边，看哪一组算出 ${c}：`,
          { pre: `把 ${okStr} 代入：${evalLine(x, y)} = 右边 ✓\n例如把 x = ${bx}，y = ${by} 代入：${evalLine(bx, by)} ≠ ${c} ✗` },
          `所以选「${okStr}」。`,
        ],
        hint: '把每个选项的 x 和 y 放回左边算一算，哪组等于右边就选哪组',
      };
    },
  },
  {
    ...FC, id: 'fc-er-find', unit: U8, name: '已知一个求另一个', level: 1,
    tip: '把已知的数代入方程，二元一次方程立刻变成一元一次方程，再解出来',
    lesson: {
      title: '已知 x 求 y（或已知 y 求 x）',
      body: [
        '二元一次方程有两个未知数，只要**先定下其中一个**，另一个就能唯一算出来！',
        '方法：把已知的数代入方程，就变成了我们早已熟练的**一元一次方程**。',
        '例 1：已知方程 2x + 3y = 22，当 x = 5 时，y 是多少？',
        { pre: '把 x = 5 代入方程：\n2 × 5 + 3y = 22\n10 + 3y = 22\n3y = 22 - 10\n3y = 12\ny = 12 ÷ 3\ny = 4' },
        '例 2：已知方程 3x - y = 11，当 y = 4 时，x 是多少？',
        { pre: '把 y = 4 代入方程：\n3x - 4 = 11\n3x = 11 + 4\n3x = 15\nx = 5' },
        '⚠️ 常见错误：代入后忘了算乘积（比如把 2x 写成 25 而不是 2 × 5）；减法方程移项时加减弄反。',
      ],
    },
    gen(r) {
      const mode = r.int(1, 4);
      const askY = r.bool();
      let eq, x, y, solve, lhsCheck, rhsVal;
      if (mode === 1) {
        // ax + by = c
        const a = r.int(1, 6), b = r.int(1, 6);
        x = r.int(2, 12); y = r.int(2, 12);
        const c = a * x + b * y;
        eq = eqXY(a, '+', b, c); rhsVal = c;
        lhsCheck = `${subVal(a, x)} + ${subVal(b, y)} = ${c}`;
        if (askY) solve = [`${subVal(a, x)} + ${cx(b, 'y')} = ${c}`, ...(a > 1 ? [`${a * x} + ${cx(b, 'y')} = ${c}`] : []), ...sAdd(b, a * x, c, 'y')];
        else solve = [`${cx(a, 'x')} + ${subVal(b, y)} = ${c}`, ...(b > 1 ? [`${cx(a, 'x')} + ${b * y} = ${c}`] : []), ...sAdd(a, b * y, c, 'x')];
      } else if (mode === 2) {
        // ax - by = c
        const a = r.int(2, 6), b = r.int(1, 5);
        y = r.int(2, 10);
        x = r.int(Math.floor((b * y) / a) + 2, Math.floor((b * y) / a) + 10);
        const c = a * x - b * y;
        eq = eqXY(a, '-', b, c); rhsVal = c;
        lhsCheck = `${subVal(a, x)} - ${subVal(b, y)} = ${c}`;
        if (askY) solve = [`${subVal(a, x)} - ${cx(b, 'y')} = ${c}`, `${a * x} - ${cx(b, 'y')} = ${c}`, ...sRev(a * x, b, c, 'y')];
        else solve = [`${cx(a, 'x')} - ${subVal(b, y)} = ${c}`, ...(b > 1 ? [`${cx(a, 'x')} - ${b * y} = ${c}`] : []), ...sSub(a, b * y, c, 'x')];
      } else if (mode === 3) {
        // by - ax = c
        const a = r.int(1, 5), b = r.int(2, 6);
        x = r.int(2, 10);
        y = r.int(Math.floor((a * x) / b) + 2, Math.floor((a * x) / b) + 10);
        const c = b * y - a * x;
        eq = `${cx(b, 'y')} - ${cx(a, 'x')} = ${c}`; rhsVal = c;
        lhsCheck = `${subVal(b, y)} - ${subVal(a, x)} = ${c}`;
        if (askY) solve = [`${cx(b, 'y')} - ${subVal(a, x)} = ${c}`, ...(a > 1 ? [`${cx(b, 'y')} - ${a * x} = ${c}`] : []), ...sSub(b, a * x, c, 'y')];
        else solve = [`${subVal(b, y)} - ${cx(a, 'x')} = ${c}`, `${b * y} - ${cx(a, 'x')} = ${c}`, ...sRev(b * y, a, c, 'x')];
      } else {
        // y = ax + d
        const a = r.int(2, 6), d = r.int(2, 18);
        x = r.int(2, 12); y = a * x + d;
        eq = `y = ${cx(a, 'x')} + ${d}`; rhsVal = y;
        lhsCheck = `${subVal(a, x)} + ${d} = ${y}`;
        if (askY) solve = [`y = ${subVal(a, x)} + ${d}`, `y = ${a * x} + ${d}`, `y = ${y}`];
        else solve = [`${y} = ${cx(a, 'x')} + ${d}`, `${cx(a, 'x')} + ${d} = ${y}`, ...sAdd(a, d, y, 'x')];
      }
      const given = askY ? `x = ${x}` : `y = ${y}`;
      const askVar = askY ? 'y' : 'x';
      const ansVal = askY ? y : x;
      return {
        q: `在方程 ${eq} 中，当 ${given} 时，${askVar} 是多少？`,
        answer: [num(ansVal, { label: askVar })],
        steps: [
          `把 ${given} 代入方程 ${eq}：`,
          { pre: solve.join('\n') },
          `检验：${lhsCheck} ✓`,
        ],
        hint: `先把 ${given} 代回方程，再当成一元一次方程来解`,
      };
    },
  },
  {
    ...FC, id: 'fc-er-express', unit: U8, name: '用含 x 的式子表示 y', level: 2,
    tip: '用等式的性质把 y 单独留在等号左边，其余的项都移到右边；可以代入一组解检验',
    lesson: {
      title: '用含 x 的式子表示 y',
      body: [
        '后面学「代入消元法」解方程组，需要先把一个方程改写成 **y = ……** 的样子，叫「用含 x 的式子表示 y」。',
        '办法就是用**等式的性质**，把 y 单独留在等号左边：',
        { pre: '① 加法：3x + y = 15   → 两边同时减 3x   → y = 15 - 3x\n② 减 x：y - 2x = 5    → 两边同时加 2x   → y = 2x + 5\n③ 减 y：2x - y = 6    → 先两边加 y 得 2x = 6 + y\n                      → 再两边减 6      → y = 2x - 6' },
        '如果 y 前面还有系数（比如 2），就把方程**两边同时除以 2**：',
        { pre: '4x + 2y = 14\n2x + y = 7     ← 两边同时除以 2\ny = 7 - 2x     ← 两边同时减 2x' },
        '做完后最保险的办法：**随便找一组原方程的解代进去试一试**，改写前后的两个式子都成立就对了！',
        '⚠️ 常见错误：把 3x 移到右边忘了变号（写成「y = 15 + 3x」）；把 2x - y = 6 写反成「y = 6 - 2x」；两边同除时漏除右边或漏除 x 那一项。',
      ],
    },
    gen(r) {
      const t = r.pick([
        () => {
          const a = r.int(1, 6), c = r.int(a + 3, a + 22), x0 = 1, y0 = c - a;
          const ok = `y = ${c} - ${cx(a)}`;
          const bad = [
            [`y = ${c} + ${cx(a)}`, `两边要同时减去 ${cx(a)}，不能加`],
            `y = ${cx(a)} - ${c}`,
            a === 1 ? `y = ${c} - 2x` : `y = ${c} - x`,
          ];
          return {
            eq: `${cx(a)} + y = ${c}`, ok, bad, x0, y0,
            solve: [`${cx(a)} + y = ${c}`, `y = ${c} - ${cx(a)}`],
            why: `两边同时减去 ${cx(a)}`,
          };
        },
        () => {
          const a = r.int(1, 6), c = r.int(2, 20), x0 = 2, y0 = a * x0 + c;
          const ok = `y = ${cx(a)} + ${c}`;
          const bad = [
            [`y = ${cx(a)} - ${c}`, `两边同时加 ${cx(a)}，右边是 ${cx(a)} + ${c}，不是减`],
            `y = ${c} - ${cx(a)}`,
            a === 1 ? `y = 2x + ${c}` : `y = x + ${c}`,
          ];
          return {
            eq: `y - ${cx(a)} = ${c}`, ok, bad, x0, y0,
            solve: [`y - ${cx(a)} = ${c}`, `y = ${cx(a)} + ${c}`],
            why: `两边同时加上 ${cx(a)}`,
          };
        },
        () => {
          const a = r.int(2, 6), c = r.int(2, 16), x0 = Math.floor(c / a) + 2, y0 = a * x0 - c;
          const ok = `y = ${cx(a)} - ${c}`;
          const bad = [
            [`y = ${c} - ${cx(a)}`, `y 在减号后面，先加 y 得 ${cx(a)} = ${c} + y，再减 ${c} 得 y = ${cx(a)} - ${c}`],
            `y = ${cx(a)} + ${c}`,
            `y = x - ${c}`,
          ];
          return {
            eq: `${cx(a)} - y = ${c}`, ok, bad, x0, y0,
            solve: [`${cx(a)} - y = ${c}`, `${cx(a)} = ${c} + y`, `y = ${cx(a)} - ${c}`],
            why: `先两边同时加 y，再两边同时减 ${c}`,
          };
        },
        () => {
          const k = r.int(2, 4), a = r.int(1, 3), c = r.int(a + 3, a + 12), x0 = 1, y0 = c - a;
          const ok = `y = ${c} - ${cx(a)}`;
          const bad = [
            [`y = ${k * c} - ${cx(a)}`, `两边除以 ${k} 时，右边的 ${k * c} 也要除以 ${k}`],
            `y = ${c} - ${k * a}x`,
            `y = ${c} + ${cx(a)}`,
          ];
          return {
            eq: `${k * a}x + ${k}y = ${k * c}`, ok, bad, x0, y0,
            solve: [`${k * a}x + ${k}y = ${k * c}`, `${cx(a)} + y = ${c}`, `y = ${c} - ${cx(a)}`],
            why: `先两边同时除以 ${k}，再同时减 ${cx(a)}`,
          };
        },
        () => {
          const k = r.int(2, 4), a = r.int(1, 3), c = r.int(2, 10), x0 = 2, y0 = a * x0 + c;
          const ok = `y = ${cx(a)} + ${c}`;
          const bad = [
            [`y = ${cx(a)} + ${k * c}`, `两边除以 ${k} 时，右边的 ${k * c} 也要除以 ${k}`],
            `y = ${k * a}x + ${c}`,
            `y = ${cx(a)} - ${c}`,
          ];
          return {
            eq: `${k}y - ${k * a}x = ${k * c}`, ok, bad, x0, y0,
            solve: [`${k}y - ${k * a}x = ${k * c}`, `y - ${cx(a)} = ${c}`, `y = ${cx(a)} + ${c}`],
            why: `先两边同时除以 ${k}，再同时加 ${cx(a)}`,
          };
        },
      ])();
      const [b0, w0] = t.bad[0];
      return {
        q: `把方程 ${t.eq} 改写成用含 x 的式子表示 y，正确的是？{0}`,
        answer: [choice(opts(r, t.ok, [b0, ...t.bad.slice(1)]), t.ok)],
        steps: [
          `${t.why}：`,
          { pre: t.solve.join('\n') },
          `所以选「${t.ok}」。`,
          `最容易错选「${b0}」：${w0}。`,
        ],
        hint: '把 y 单独留在等号左边，可以找一组解代进去验算',
      };
    },
  },
  {
    ...FC, id: 'fc-er-posint', unit: U8, name: '求正整数解', level: 3,
    tip: '挑系数较大的未知数，从 1 开始有序枚举，算出另一个未知数是不是正整数',
    lesson: {
      title: '枚举二元一次方程的正整数解',
      body: [
        '二元一次方程本来有无数多组解，但如果要求 **x 和 y 都是正整数（1、2、3……）**，就只有有限几组！',
        '方法：**有序枚举**——先挑**系数较大**的未知数，从 1 开始一个一个试，看剩下的数能不能整除另一个系数。',
        '例：求方程 3x + 2y = 19 的所有正整数解。x 的系数 3 比 2 大，从 x = 1 开始试：',
        { pre: 'x = 1 时，剩下 19 - 3 × 1 = 16，y = 16 ÷ 2 = 8  ✓\nx = 2 时，剩下 19 - 3 × 2 = 13，13 除以 2 除不尽  ✗\nx = 3 时，剩下 19 - 3 × 3 = 10，y = 10 ÷ 2 = 5  ✓\nx = 4 时，剩下 19 - 3 × 4 = 7，7 除以 2 除不尽    ✗\nx = 5 时，剩下 19 - 3 × 5 = 4，y = 4 ÷ 2 = 2     ✓\nx = 6 时，剩下 19 - 3 × 6 = 1，1 除以 2 除不尽    ✗\nx = 7 时，3 × 7 = 21 超过 19，停！' },
        '一共有 **3 组**正整数解：(1, 8)、(3, 5)、(5, 2)。',
        '仔细看规律：x 每次多 **2**（y 的系数），y 每次少 **3**（x 的系数）！用这个规律可以快速检查有没有漏。',
        '⚠️ 常见错误：把 0 算成了正整数（0 不是正整数，必须从 1 开始）；没试到超过总数就提前停下。',
      ],
    },
    gen(r) {
      const kind = r.pick(['count', 'count', 'extreme', 'extreme', 'stamp']);
      let a, b, c, sols;
      if (kind === 'stamp') {
        [a, b, c, sols] = r.until(() => {
          const p = r.int(2, 7), q = r.until(() => r.int(2, 7), (v) => v !== p);
          const x0 = r.int(1, 5), y0 = r.int(1, 5), cc = p * x0 + q * y0 + r.int(0, 2) * p * q;
          return [p, q, cc, posIntSols(p, q, cc)];
        }, ([, , cc, s]) => cc <= 60 && s.length >= 2 && s.length <= 6);
      } else {
        [a, b, c, sols] = r.until(() => {
          const p = r.int(1, 6), q = r.int(1, 6);
          const x0 = r.int(1, 4), y0 = r.int(1, 4), cc = p * x0 + q * y0 + r.int(1, 3) * Math.max(p, q);
          return [p, q, cc, posIntSols(p, q, cc)];
        }, ([p, q, cc, s]) => (p > 1 || q > 1) && cc <= 55 && s.length >= 2 && s.length <= 6);
      }
      // 枚举过程：选系数较大的未知数枚举
      const byX = a >= b;
      const lines = [];
      if (byX) {
        for (let xi = 1; a * xi < c; xi++) {
          const rem = c - a * xi;
          if (rem % b === 0) lines.push(`x = ${xi}：剩下 ${c} - ${subVal(a, xi)} = ${rem}，y = ${b === 1 ? rem : `${rem} ÷ ${b} = ${rem / b}`} ✓`);
          else if (lines.length < 10) lines.push(`x = ${xi}：剩下 ${c} - ${subVal(a, xi)} = ${rem}，不能被 ${b} 整除 ✗`);
        }
      } else {
        for (let yi = 1; b * yi < c; yi++) {
          const rem = c - b * yi;
          if (rem % a === 0) lines.push(`y = ${yi}：剩下 ${c} - ${subVal(b, yi)} = ${rem}，x = ${a === 1 ? rem : `${rem} ÷ ${a} = ${rem / a}`} ✓`);
          else if (lines.length < 10) lines.push(`y = ${yi}：剩下 ${c} - ${subVal(b, yi)} = ${rem}，不能被 ${a} 整除 ✗`);
        }
      }
      const listStr = sols.map((s) => `(x = ${s.x}，y = ${s.y})`).join('、');
      const eq = eqXY(a, '+', b, c);
      if (kind === 'stamp') {
        const [item, u] = r.pick([['邮票', '张'], ['纪念币', '枚'], ['纸币', '张']]);
        return {
          q: `用面值 ${a} 元和 ${b} 元的${item}正好凑出 ${c} 元（两种都要用到），一共有多少种不同的凑法？`,
          answer: [num(sols.length, { unit: '种' })],
          steps: [
            `设 ${a} 元的用 x ${u}，${b} 元的用 y ${u}，方程是 ${eq}（x、y 都是正整数）。`,
            `从系数较大的 ${byX ? 'x' : 'y'} = 1 开始有序枚举：`,
            { pre: lines.join('\n') },
            `共有 ${sols.length} 组正整数解：${listStr}。`,
            `答：一共有 ${sols.length} 种凑法。`,
          ],
          hint: `列成 ${eq}，挑系数大的未知数从 1 开始一个一个试`,
        };
      }
      if (kind === 'count') {
        return {
          q: `方程 ${eq} 一共有多少组正整数解？`,
          answer: [num(sols.length, { unit: '组' })],
          steps: [
            `正整数从 1 开始。挑系数较大的 ${byX ? 'x' : 'y'} 从 1 开始枚举：`,
            { pre: lines.join('\n') },
            `一共有 ${sols.length} 组正整数解：${listStr}。`,
          ],
          hint: '注意 0 不是正整数！挑系数较大的字母从 1 开始试',
        };
      }
      const askMax = r.bool();
      const target = askMax ? sols[sols.length - 1] : sols[0];
      return {
        q: `在方程 ${eq} 的所有正整数解中，当 x ${askMax ? '最大' : '最小'}时，x 和 y 分别是多少？`,
        answer: [num(target.x, { label: 'x' }), num(target.y, { label: 'y' })],
        steps: [
          `挑系数较大的 ${byX ? 'x' : 'y'} 从 1 开始枚举所有正整数解：`,
          { pre: lines.join('\n') },
          `全部正整数解是：${listStr}。`,
          `其中 x ${askMax ? '最大' : '最小'}的一组是 x = ${target.x}，y = ${target.y}。`,
        ],
        hint: '先有序枚举出所有正整数解，再挑出符合条件的那一组',
      };
    },
  },
);

// ================= 九、解二元一次方程组 =================

/** 由方程和解生成代入算式行（如 '2 × 3 + 5 = 6 + 5 = 11'） */
function evalXY(a, op, b, x, y, yFirst = false) {
  const [c1, v1, c2, v2] = yFirst ? [b, y, a, x] : [a, x, b, y];
  const t1 = c1 * v1, t2 = c2 * v2, res = op === '+' ? t1 + t2 : t1 - t2;
  const s1 = subVal(c1, v1), s2 = subVal(c2, v2);
  return { res, str: (c1 > 1 || c2 > 1) ? `${s1} ${op} ${s2} = ${t1} ${op} ${t2} = ${res}` : `${s1} ${op} ${s2} = ${res}` };
}

/** 用已知一个变量回代 ax + by = c 求另一个变量的过程行 */
function backAdd(a, b, c, knownVar, x, y, eqName = '①') {
  if (knownVar === 'x') {
    return [`把 x = ${x} 代入 ${eqName}：${subVal(a, x)} + ${cx(b, 'y')} = ${c}`, ...(a > 1 ? [`${a * x} + ${cx(b, 'y')} = ${c}`] : []), ...sAdd(b, a * x, c, 'y')];
  }
  return [`把 y = ${y} 代入 ${eqName}：${cx(a, 'x')} + ${subVal(b, y)} = ${c}`, ...(b > 1 ? [`${cx(a, 'x')} + ${b * y} = ${c}`] : []), ...sAdd(a, b * y, c, 'x')];
}

S.push(
  {
    ...FC, id: 'fc-zu-what', unit: U9, name: '认识方程组的解', level: 1,
    tip: '方程组的解必须同时满足 ① 和 ② 两个方程，只满足一个不算！',
    lesson: {
      title: '什么是方程组的解',
      body: [
        '把两个含有相同未知数（x 和 y）的二元一次方程合在一起，写成两行标上 ①、②，就组成了一个**二元一次方程组**：',
        { pre: '① x + y = 10\n② x - y = 2' },
        '单个方程 ① 有很多组解（比如 1 和 9、4 和 6、6 和 4……），单个方程 ② 也有很多组解（比如 5 和 3、6 和 4……）。',
        '能**同时**让 ① 和 ② 两边都相等的那一对数，叫做方程组的**公共解**（简称方程组的解）。',
        { pre: '把 x = 6，y = 4 分别代入两个方程：\n① 左边 = 6 + 4 = 10 = 右边  ✓\n② 左边 = 6 - 4 = 2 = 右边   ✓\n两个方程都成立，所以 x = 6，y = 4 是方程组的解！' },
        '如果试 x = 7，y = 3：① 成立（7 + 3 = 10），但 ② 不成立（7 - 3 = 4 ≠ 2），所以**不是**方程组的解。',
        '⚠️ 常见错误：只代回 ① 算对了就选「是」，忘了检验 ②！一定要**两个方程都验**。',
      ],
    },
    gen(r) {
      const useSub = r.bool();
      const [a1, b1, a2, b2, op2, x, y] = r.until(() => {
        const A1 = r.int(1, 4), B1 = r.int(1, 4), A2 = r.int(1, 4), B2 = r.int(1, 4);
        const X = r.int(2, 9), Y = r.int(2, 9);
        const o2 = useSub ? '-' : '+';
        return [A1, B1, A2, B2, o2, X, Y];
      }, ([A1, B1, A2, B2, o2, X, Y]) => {
        const det = o2 === '+' ? A1 * B2 - A2 * B1 : A1 * B2 + A2 * B1;
        return det !== 0 && (o2 === '+' || A2 * X > B2 * Y);
      });
      const c1 = a1 * x + b1 * y;
      const c2 = op2 === '+' ? a2 * x + b2 * y : a2 * x - b2 * y;
      const eq1 = eqXY(a1, '+', b1, c1), eq2 = eqXY(a2, op2, b2, c2);
      const ok1 = (xi, yi) => a1 * xi + b1 * yi === c1;
      const ok2 = (xi, yi) => (op2 === '+' ? a2 * xi + b2 * yi : a2 * xi - b2 * yi) === c2;
      const nonNeg = (xi, yi) => xi >= 1 && yi >= 1 && (op2 === '+' || a2 * xi >= b2 * yi);

      // 优先找「只满足 ① 不满足 ②」或「只满足 ② 不满足 ①」的诱人干扰项
      const only1 = [];
      for (let xi = 1; a1 * xi < c1; xi++) {
        const rem = c1 - a1 * xi;
        if (rem % b1 === 0) { const yi = rem / b1; if (xi !== x && nonNeg(xi, yi) && !ok2(xi, yi)) only1.push([xi, yi]); }
      }
      const only2 = [];
      for (let xi = 1; xi <= 14; xi++) {
        for (let yi = 1; yi <= 14; yi++) {
          if (xi !== x && nonNeg(xi, yi) && ok2(xi, yi) && !ok1(xi, yi)) only2.push([xi, yi]);
        }
      }
      const mkWrong = (used) => {
        const pool = [...only1, ...only2].filter(([xi, yi]) => !used.has(`${xi},${yi}`));
        if (pool.length) return r.pick(pool);
        return r.until(() => r.pick([[y, x], [x + 1, y], [x, y + 1], [x + 2, y], [Math.max(1, x - 1), y + 1]]),
          ([xi, yi]) => nonNeg(xi, yi) && !(ok1(xi, yi) && ok2(xi, yi)) && !used.has(`${xi},${yi}`));
      };

      if (r.bool()) {
        const isOk = r.bool();
        const used = new Set([`${x},${y}`]);
        const [tx, ty] = isOk ? [x, y] : mkWrong(used);
        const e1 = evalXY(a1, '+', b1, tx, ty), e2 = evalXY(a2, op2, b2, tx, ty);
        const p1 = e1.res === c1, p2 = e2.res === c2;
        return {
          q: `判断：x = ${tx}，y = ${ty} 是下面方程组的解吗？\n① ${eq1}\n② ${eq2}  {0}`,
          answer: [choice(['是', '不是'], isOk ? '是' : '不是')],
          steps: [
            `把 x = ${tx}，y = ${ty} 同时代入 ① 和 ② 检验：`,
            { pre: `① 左边 = ${e1.str}${p1 ? ` = ${c1} ✓` : ` ≠ ${c1} ✗`}\n② 左边 = ${e2.str}${p2 ? ` = ${c2} ✓` : ` ≠ ${c2} ✗`}` },
            isOk ? '两个方程都成立，所以是方程组的解，选「是」。' : (p1 || p2 ? '只满足其中一个方程，不是公共解，所以选「不是」。' : '两个方程都不成立，所以选「不是」。'),
          ],
          hint: '必须同时满足 ① 和 ②，两个都要代入算一遍',
        };
      }
      const okStr = `x = ${x}，y = ${y}`;
      const used = new Set([`${x},${y}`]);
      const bads = [];
      for (let i = 0; i < 3; i++) { const p = mkWrong(used); used.add(`${p[0]},${p[1]}`); bads.push(p); }
      const [bx, by] = bads[0];
      const e1 = evalXY(a1, '+', b1, x, y), e2 = evalXY(a2, op2, b2, x, y);
      const be1 = evalXY(a1, '+', b1, bx, by), be2 = evalXY(a2, op2, b2, bx, by);
      return {
        q: `下面哪一组数是这个方程组的解？\n① ${eq1}\n② ${eq2}  {0}`,
        answer: [choice(opts(r, okStr, bads.map(([xi, yi]) => `x = ${xi}，y = ${yi}`)), okStr)],
        steps: [
          `把各组数同时代入 ① 和 ②，找到两个都成立的一组：`,
          { pre: `${okStr}：\n  ① ${e1.str} ✓\n  ② ${e2.str} ✓\n例如 x = ${bx}，y = ${by}：\n  ① ${be1.str}${be1.res === c1 ? ' ✓' : ` ≠ ${c1} ✗`}，② ${be2.str}${be2.res === c2 ? ' ✓' : ` ≠ ${c2} ✗`}` },
          `只有「${okStr}」同时满足两个方程，选它。`,
        ],
        hint: '把选项代入 ① 和 ②，必须两个都成立才行',
      };
    },
  },
  {
    ...FC, id: 'fc-zu-sub-step', unit: U9, name: '相减消元（分步）', level: 1,
    tip: '同一个未知数的系数相同时，用较大的方程减去另一个方程，就能把这个未知数消掉',
    lesson: {
      title: '加减消元（一）：系数相同直接相减',
      body: [
        '解方程组的核心思想只有四个字：**消元**——想办法消掉一个未知数，变成我们会解的一元一次方程！',
        '如果两个方程里，**同一个未知数的系数完全一样**（而且符号都是 +），把两个方程**直接相减**，它就没了！',
        '例：解方程组',
        { pre: '① 5x + 2y = 26\n② 2x + 2y = 14\n\n观察：两个方程里都有「+ 2y」！\n用 ① - ②（左边减左边，右边减右边）：\n(5x + 2y) - (2x + 2y) = 26 - 14\n3x = 12\nx = 12 ÷ 3\nx = 4' },
        '算出 x = 4 后，**代回较简单的方程 ②** 求 y：',
        { pre: '2 × 4 + 2y = 14\n8 + 2y = 14\n2y = 6\ny = 3' },
        '最后检查 ①：5 × 4 + 2 × 3 = 20 + 6 = 26 ✓！',
        '⚠️ 常见错误：左边相减了，右边忘了相减；算完第一个未知数就停了，忘了回代求另一个。',
      ],
    },
    gen(r) {
      const elimY = r.bool();
      const x = r.int(2, 10), y = r.int(2, 10);
      const same = r.int(1, 5);
      const lo = r.int(1, 4), d = r.int(2, 4), hi = lo + d;
      const firstBig = r.bool();
      const bigLabel = firstBig ? '①' : '②', smlLabel = firstBig ? '②' : '①';
      const [a1, b1, a2, b2] = elimY
        ? (firstBig ? [hi, same, lo, same] : [lo, same, hi, same])
        : (firstBig ? [same, hi, same, lo] : [same, lo, same, hi]);
      const c1 = a1 * x + b1 * y, c2 = a2 * x + b2 * y;
      const diffC = Math.abs(c1 - c2);
      const eq1 = eqXY(a1, '+', b1, c1), eq2 = eqXY(a2, '+', b2, c2);
      const keepV = elimY ? 'x' : 'y', dropV = elimY ? 'y' : 'x';
      const keepVal = elimY ? x : y, dropVal = elimY ? y : x;
      const [sa, sb, sc] = firstBig ? [a2, b2, c2] : [a1, b1, c1];
      return {
        q: `① ${eq1}\n② ${eq2}\n用 ${bigLabel} - ${smlLabel} 消去 ${dropV}，得 {0}${keepV} = {1}\n解得 ${keepV} = {2}，再代回 ${smlLabel} 得 ${dropV} = {3}`,
        answer: [num(d), num(diffC), num(keepVal, { label: keepV }), num(dropVal, { label: dropV })],
        steps: [
          `两个方程里都有「+ ${cx(same, dropV)}」，用 ${bigLabel} - ${smlLabel} 消去 ${dropV}：`,
          { pre: `${bigLabel} - ${smlLabel}：${cx(d, keepV)} = ${Math.max(c1, c2)} - ${Math.min(c1, c2)}\n${cx(d, keepV)} = ${diffC}\n${keepV} = ${diffC} ÷ ${d}\n${keepV} = ${keepVal}` },
          { pre: backAdd(sa, sb, sc, keepV, x, y, smlLabel).join('\n') },
          `检验：① ${evalXY(a1, '+', b1, x, y).str} ✓，② ${evalXY(a2, '+', b2, x, y).str} ✓。`,
        ],
        hint: `两边分别相减：系数相减是 ${hi} - ${lo}，右边相减是 ${Math.max(c1, c2)} - ${Math.min(c1, c2)}`,
      };
    },
  },
  {
    ...FC, id: 'fc-zu-sub', unit: U9, name: '相减消元（直接解）', level: 1,
    tip: '找出系数和符号都相同的未知数，用大方程减小方程，消元后再回代求另一个',
    lesson: {
      title: '用直接相减法解方程组',
      body: [
        '这一节自己完整写出解方程组的过程：',
        '① 先观察：哪个未知数在 ① 和 ② 里**一模一样**（比如都是 + 3y，或者都是 - y）；\n② 用较大的方程**减去**较小的方程，消去它，解出第一个未知数；\n③ 把求出的数**代回较简单的方程**，解出第二个未知数；\n④ 把两个数代回**另一个方程**口算检验。',
        '例（两个都是减号也能直接相减）：',
        { pre: '① 4x - y = 13\n② x - y = 1\n\n两个式子都减去了同一个 y，所以 ① 比 ② 正好多了 4x - x = 3x：\n① - ②：3x = 13 - 1\n       3x = 12\n       x = 4\n把 x = 4 代入 ②：4 - y = 1 → y = 3' },
        '检验：① 4 × 4 - 3 = 13 ✓，② 4 - 3 = 1 ✓！',
        '⚠️ 常见错误：没看清大小，用小方程减大方程出现负数；回代后没检验另一个方程。',
      ],
    },
    gen(r) {
      const mode = r.pick(['y+', 'x+', 'y-']);
      const x = r.int(2, 10), y = r.int(2, 10);
      const same = r.int(1, 5);
      let lo, hi, a1, b1, a2, b2, c1, c2, op = '+';
      const firstBig = r.bool();
      const bigLabel = firstBig ? '①' : '②', smlLabel = firstBig ? '②' : '①';
      if (mode === 'y-') {
        op = '-';
        lo = r.int(Math.floor((same * y) / x) + 1, Math.floor((same * y) / x) + 3);
        hi = lo + r.int(1, 4);
        [a1, b1, a2, b2] = firstBig ? [hi, same, lo, same] : [lo, same, hi, same];
        c1 = a1 * x - b1 * y; c2 = a2 * x - b2 * y;
      } else if (mode === 'y+') {
        lo = r.int(1, 4); hi = lo + r.int(1, 4);
        [a1, b1, a2, b2] = firstBig ? [hi, same, lo, same] : [lo, same, hi, same];
        c1 = a1 * x + b1 * y; c2 = a2 * x + b2 * y;
      } else {
        lo = r.int(1, 4); hi = lo + r.int(1, 4);
        [a1, b1, a2, b2] = firstBig ? [same, hi, same, lo] : [same, lo, same, hi];
        c1 = a1 * x + b1 * y; c2 = a2 * x + b2 * y;
      }
      const d = hi - lo, diffC = Math.abs(c1 - c2);
      const eq1 = eqXY(a1, op, b1, c1), eq2 = eqXY(a2, op, b2, c2);
      const elimY = mode !== 'x+';
      const keepV = elimY ? 'x' : 'y', dropV = elimY ? 'y' : 'x';
      const keepVal = elimY ? x : y;
      const [sa, sb, sc] = firstBig ? [a2, b2, c2] : [a1, b1, c1];
      const backLines = op === '+'
        ? backAdd(sa, sb, sc, keepV, x, y, smlLabel)
        : [`把 x = ${x} 代入 ${smlLabel}：${subVal(sa, x)} - ${cx(sb, 'y')} = ${sc}`, ...(sa > 1 ? [`${sa * x} - ${cx(sb, 'y')} = ${sc}`] : []), ...sRev(sa * x, sb, sc, 'y')];
      return {
        q: `解方程组：\n① ${eq1}\n② ${eq2}`,
        answer: [num(x, { label: 'x' }), num(y, { label: 'y' })],
        steps: [
          `两个方程里都是${op === '+' ? '加上' : '减去'} ${cx(same, dropV)}，用 ${bigLabel} - ${smlLabel} 消去 ${dropV}：`,
          { pre: `${bigLabel} - ${smlLabel}：${cx(d, keepV)} = ${Math.max(c1, c2)} - ${Math.min(c1, c2)}\n${cx(d, keepV)} = ${diffC}${d > 1 ? `\n${keepV} = ${diffC} ÷ ${d}\n${keepV} = ${keepVal}` : ''}` },
          { pre: backLines.join('\n') },
          `检验：① ${evalXY(a1, op, b1, x, y).str} ✓，② ${evalXY(a2, op, b2, x, y).str} ✓。`,
        ],
        hint: `找出两个方程中完全相同的那一项，用 ${bigLabel} - ${smlLabel} 消去它`,
      };
    },
  },
  {
    ...FC, id: 'fc-zu-add-step', unit: U9, name: '相加消元（分步）', level: 1,
    tip: '同一个未知数的系数相等、一加一减时，把 ① + ② 直接相加就能把它消掉',
    lesson: {
      title: '加减消元（二）：一加一减直接相加',
      body: [
        '如果一个方程里是**加上 2y**，另一个方程里是**减去 2y**（系数相等、符号相反），把两个方程**直接相加**，它们就正好抵消！',
        '例：解方程组',
        { pre: '① 3x + 2y = 22\n② x - 2y = 2\n\n观察：① 是 + 2y，② 是 - 2y，一加一减正好抵消！\n把 ① + ②：\n(3x + 2y) + (x - 2y) = 22 + 2\n4x = 24\nx = 24 ÷ 4\nx = 6' },
        '算出 x = 6 后，**代回加法方程 ①** 求 y（代加法方程最不容易错）：',
        { pre: '3 × 6 + 2y = 22\n18 + 2y = 22\n2y = 4\ny = 2' },
        '检验 ②：6 - 2 × 2 = 6 - 4 = 2 ✓！',
        '口诀：**同号相减，异号相加**。',
        '⚠️ 常见错误：一加一减却用了相减，结果没消掉；只把左边加起来，忘了把右边两个数也加起来。',
      ],
    },
    gen(r) {
      const elimY = r.chance(0.65);
      const same = r.int(1, 5), k1 = r.int(1, 5), k2 = r.int(1, 5);
      let x, y, eq1, eq2, c1, c2, plusLabel, backLines, check1, check2;
      const firstPlus = r.bool();
      plusLabel = firstPlus ? '①' : '②';
      if (elimY) {
        y = r.int(2, 9);
        const subK = firstPlus ? k2 : k1;
        x = r.int(Math.floor((same * y) / subK) + 1, Math.floor((same * y) / subK) + 8);
        const [op1, op2] = firstPlus ? ['+', '-'] : ['-', '+'];
        c1 = op1 === '+' ? k1 * x + same * y : k1 * x - same * y;
        c2 = op2 === '+' ? k2 * x + same * y : k2 * x - same * y;
        eq1 = eqXY(k1, op1, same, c1); eq2 = eqXY(k2, op2, same, c2);
        backLines = backAdd(firstPlus ? k1 : k2, same, firstPlus ? c1 : c2, 'x', x, y, plusLabel);
        check1 = evalXY(k1, op1, same, x, y).str; check2 = evalXY(k2, op2, same, x, y).str;
      } else {
        x = r.int(2, 9);
        const subK = firstPlus ? k2 : k1;
        y = r.int(Math.floor((same * x) / subK) + 1, Math.floor((same * x) / subK) + 8);
        const [op1, op2] = firstPlus ? ['+', '-'] : ['-', '+'];
        c1 = op1 === '+' ? k1 * y + same * x : k1 * y - same * x;
        c2 = op2 === '+' ? k2 * y + same * x : k2 * y - same * x;
        eq1 = `${cx(k1, 'y')} ${op1} ${cx(same, 'x')} = ${c1}`;
        eq2 = `${cx(k2, 'y')} ${op2} ${cx(same, 'x')} = ${c2}`;
        const py = firstPlus ? k1 : k2, pc = firstPlus ? c1 : c2;
        backLines = [`把 y = ${y} 代入 ${plusLabel}：${subVal(py, y)} + ${cx(same, 'x')} = ${pc}`, ...(py > 1 ? [`${py * y} + ${cx(same, 'x')} = ${pc}`] : []), ...sAdd(same, py * y, pc, 'x')];
        check1 = evalXY(same, op1, k1, x, y, true).str; check2 = evalXY(same, op2, k2, x, y, true).str;
      }
      const sumK = k1 + k2, sumC = c1 + c2;
      const keepV = elimY ? 'x' : 'y', dropV = elimY ? 'y' : 'x';
      const keepVal = elimY ? x : y, dropVal = elimY ? y : x;
      return {
        q: `① ${eq1}\n② ${eq2}\n把 ① + ② 消去 ${dropV}，得 {0}${keepV} = {1}\n解得 ${keepV} = {2}，再代回 ${plusLabel} 得 ${dropV} = {3}`,
        answer: [num(sumK), num(sumC), num(keepVal, { label: keepV }), num(dropVal, { label: dropV })],
        steps: [
          `一个方程是 + ${cx(same, dropV)}，另一个是 - ${cx(same, dropV)}，把 ① + ② 就能消去 ${dropV}：`,
          { pre: `① + ②：${sumK}${keepV} = ${c1} + ${c2}\n${sumK}${keepV} = ${sumC}\n${keepV} = ${sumC} ÷ ${sumK}\n${keepV} = ${keepVal}` },
          { pre: backLines.join('\n') },
          `检验：① ${check1} ✓，② ${check2} ✓。`,
        ],
        hint: `把 ① 和 ② 左边加左边、右边加右边：系数相加是 ${k1} + ${k2}，右边相加是 ${c1} + ${c2}`,
      };
    },
  },
);

S.push(
  {
    ...FC, id: 'fc-zu-add', unit: U9, name: '相加消元（直接解）', level: 2,
    tip: '一个方程加、一个方程减且系数相等，把两个方程直接相加消元，再代回加法方程求另一个',
    lesson: {
      title: '用直接相加法解方程组',
      body: [
        '这一节自己完整用「直接相加」解方程组！',
        '见到最经典的「和差方程组」也可以一秒搞定：',
        { pre: '① x + y = 14\n② x - y = 4\n\n① + ②：2x = 14 + 4\n       2x = 18\n       x = 9\n把 x = 9 代入 ①：9 + y = 14 → y = 5' },
        '不管系数是 1、2 还是 5，只要**一加一减且系数一样**，把 ① 和 ② 直接相加，这一项就立刻消失！',
        '检验：① 9 + 5 = 14 ✓，② 9 - 5 = 4 ✓。',
        '⚠️ 常见错误：把 ② 的常数项写错或漏加；代回减法方程算错减数的位置——**优先代回加法方程**更不容易错！',
      ],
    },
    gen(r) {
      const elimY = r.chance(0.7);
      const same = r.int(1, 5), k1 = r.int(1, 5), k2 = r.int(1, 5);
      const firstPlus = r.bool(), plusLabel = firstPlus ? '①' : '②';
      let x, y, eq1, eq2, c1, c2, backLines, check1, check2;
      if (elimY) {
        y = r.int(2, 10);
        const subK = firstPlus ? k2 : k1;
        x = r.int(Math.floor((same * y) / subK) + 1, Math.floor((same * y) / subK) + 9);
        const [op1, op2] = firstPlus ? ['+', '-'] : ['-', '+'];
        c1 = op1 === '+' ? k1 * x + same * y : k1 * x - same * y;
        c2 = op2 === '+' ? k2 * x + same * y : k2 * x - same * y;
        eq1 = eqXY(k1, op1, same, c1); eq2 = eqXY(k2, op2, same, c2);
        backLines = backAdd(firstPlus ? k1 : k2, same, firstPlus ? c1 : c2, 'x', x, y, plusLabel);
        check1 = evalXY(k1, op1, same, x, y).str; check2 = evalXY(k2, op2, same, x, y).str;
      } else {
        x = r.int(2, 10);
        const subK = firstPlus ? k2 : k1;
        y = r.int(Math.floor((same * x) / subK) + 1, Math.floor((same * x) / subK) + 9);
        const [op1, op2] = firstPlus ? ['+', '-'] : ['-', '+'];
        c1 = op1 === '+' ? k1 * y + same * x : k1 * y - same * x;
        c2 = op2 === '+' ? k2 * y + same * x : k2 * y - same * x;
        eq1 = `${cx(k1, 'y')} ${op1} ${cx(same, 'x')} = ${c1}`;
        eq2 = `${cx(k2, 'y')} ${op2} ${cx(same, 'x')} = ${c2}`;
        const py = firstPlus ? k1 : k2, pc = firstPlus ? c1 : c2;
        backLines = [`把 y = ${y} 代入 ${plusLabel}：${subVal(py, y)} + ${cx(same, 'x')} = ${pc}`, ...(py > 1 ? [`${py * y} + ${cx(same, 'x')} = ${pc}`] : []), ...sAdd(same, py * y, pc, 'x')];
        check1 = evalXY(same, op1, k1, x, y, true).str; check2 = evalXY(same, op2, k2, x, y, true).str;
      }
      const sumK = k1 + k2, sumC = c1 + c2;
      const keepV = elimY ? 'x' : 'y', dropV = elimY ? 'y' : 'x', keepVal = elimY ? x : y;
      return {
        q: `解方程组：\n① ${eq1}\n② ${eq2}`,
        answer: [num(x, { label: 'x' }), num(y, { label: 'y' })],
        steps: [
          `一个方程是 + ${cx(same, dropV)}，另一个是 - ${cx(same, dropV)}，把 ① + ② 直接消去 ${dropV}：`,
          { pre: `① + ②：${sumK}${keepV} = ${c1} + ${c2}\n${sumK}${keepV} = ${sumC}\n${keepV} = ${sumC} ÷ ${sumK}\n${keepV} = ${keepVal}` },
          { pre: backLines.join('\n') },
          `检验：① ${check1} ✓，② ${check2} ✓。`,
        ],
        hint: `一加一减系数相同，把 ① + ② 就能消去 ${dropV}`,
      };
    },
  },
);

/** 生成「把一个方程乘 k 再加/减消元」的题目数据（分步、直接解共用） */
function makeMulSys(r, maxK = 4) {
  const elimY = r.chance(0.65);
  const doAdd = r.chance(0.4);
  const mulSecond = r.bool(); // true 乘 ②，false 乘 ①
  const mulLab = mulSecond ? '②' : '①', othLab = mulSecond ? '①' : '②';
  const k = r.int(2, maxK);
  const u = r.int(1, 2); // 被乘方程中待消变量的系数，另一个方程里是 k*u
  const [p, q, x, y] = r.until(() => {
    const P = r.int(1, 5), Q = r.int(1, 4), X = r.int(2, 9), Y = r.int(2, 9);
    return [P, Q, X, Y];
  }, ([P, Q, X, Y]) => {
    if (!doAdd && P === k * Q) return false;
    if (doAdd) {
      // 被减的那个方程（设在 oth 上如果 elimY）保证左边为正
      if (elimY) return P * X > k * u * Y;
      return P * Y > k * u * X;
    }
    return true;
  });
  // oth 方程的系数：待消的是 k*u，保留的是 p；mul 方程：待消的是 u，保留的是 q
  // 如果是 doAdd，让 oth 用 '-'、mul 用 '+'（这样 mul 方程一定是 '+'，回代超方便！）
  const othOp = doAdd ? '-' : '+';
  const mulOp = '+';
  let eq1, eq2, eq3Left, mulC, othC, c1, c2, resK, resC, combineStr, keepV, dropV, keepVal, dropVal, backLab, backLines, check1, check2;
  if (elimY) {
    keepV = 'x'; dropV = 'y'; keepVal = x; dropVal = y;
    const othA = p, othB = k * u, mulA = q, mulB = u;
    othC = doAdd ? othA * x - othB * y : othA * x + othB * y;
    mulC = mulA * x + mulB * y;
    const eqOth = eqXY(othA, othOp, othB, othC);
    const eqMul = eqXY(mulA, mulOp, mulB, mulC);
    eq1 = mulSecond ? eqOth : eqMul; eq2 = mulSecond ? eqMul : eqOth;
    c1 = mulSecond ? othC : mulC; c2 = mulSecond ? mulC : othC;
    eq3Left = `${cx(k * mulA, 'x')} + ${cx(k * mulB, 'y')}`;
    if (doAdd) {
      resK = othA + k * mulA; resC = othC + k * mulC;
      combineStr = `${othLab} + ③`;
    } else if (othA > k * mulA) {
      resK = othA - k * mulA; resC = othC - k * mulC;
      combineStr = `${othLab} - ③`;
    } else {
      resK = k * mulA - othA; resC = k * mulC - othC;
      combineStr = `③ - ${othLab}`;
    }
    backLab = mulLab;
    backLines = backAdd(mulA, mulB, mulC, 'x', x, y, mulLab);
    check1 = mulSecond ? evalXY(othA, othOp, othB, x, y).str : evalXY(mulA, mulOp, mulB, x, y).str;
    check2 = mulSecond ? evalXY(mulA, mulOp, mulB, x, y).str : evalXY(othA, othOp, othB, x, y).str;
  } else {
    keepV = 'y'; dropV = 'x'; keepVal = y; dropVal = x;
    const othB = p, othA = k * u, mulB = q, mulA = u;
    othC = doAdd ? othB * y - othA * x : othA * x + othB * y;
    mulC = doAdd ? mulB * y + mulA * x : mulA * x + mulB * y;
    const eqOth = doAdd ? `${cx(othB, 'y')} - ${cx(othA, 'x')} = ${othC}` : eqXY(othA, '+', othB, othC);
    const eqMul = doAdd ? `${cx(mulB, 'y')} + ${cx(mulA, 'x')} = ${mulC}` : eqXY(mulA, '+', mulB, mulC);
    eq1 = mulSecond ? eqOth : eqMul; eq2 = mulSecond ? eqMul : eqOth;
    c1 = mulSecond ? othC : mulC; c2 = mulSecond ? mulC : othC;
    eq3Left = doAdd ? `${cx(k * mulB, 'y')} + ${cx(k * mulA, 'x')}` : `${cx(k * mulA, 'x')} + ${cx(k * mulB, 'y')}`;
    if (doAdd) {
      resK = othB + k * mulB; resC = othC + k * mulC;
      combineStr = `${othLab} + ③`;
    } else if (othB > k * mulB) {
      resK = othB - k * mulB; resC = othC - k * mulC;
      combineStr = `${othLab} - ③`;
    } else {
      resK = k * mulB - othB; resC = k * mulC - othC;
      combineStr = `③ - ${othLab}`;
    }
    backLab = mulLab;
    backLines = doAdd
      ? [`把 y = ${y} 代入 ${mulLab}：${subVal(mulB, y)} + ${cx(mulA, 'x')} = ${mulC}`, ...(mulB > 1 ? [`${mulB * y} + ${cx(mulA, 'x')} = ${mulC}`] : []), ...sAdd(mulA, mulB * y, mulC, 'x')]
      : backAdd(mulA, mulB, mulC, 'y', x, y, mulLab);
    check1 = mulSecond
      ? (doAdd ? evalXY(othA, '-', othB, x, y, true).str : evalXY(othA, '+', othB, x, y).str)
      : (doAdd ? evalXY(mulA, '+', mulB, x, y, true).str : evalXY(mulA, '+', mulB, x, y).str);
    check2 = mulSecond
      ? (doAdd ? evalXY(mulA, '+', mulB, x, y, true).str : evalXY(mulA, '+', mulB, x, y).str)
      : (doAdd ? evalXY(othA, '-', othB, x, y, true).str : evalXY(othA, '+', othB, x, y).str);
  }
  return { eq1, eq2, eq3Left, mulLab, othLab, k, mul3C: k * mulC, mulC, othC, resK, resC, combineStr, keepV, dropV, keepVal, dropVal, x, y, backLab, backLines, check1, check2, doAdd };
}

S.push(
  {
    ...FC, id: 'fc-zu-mul-step', unit: U9, name: '先乘再消元（分步）', level: 2,
    tip: '系数成倍数时，先把系数小的方程两边同时乘这个倍数，变成系数相同或相反后再加减',
    lesson: {
      title: '加减消元（三）：先乘一个数再加减',
      body: [
        '如果两个方程里，x 和 y 的系数都**不一样**，直接加减消不掉怎么办？',
        '看看有没有哪个未知数的系数**成倍数**（比如 y 和 2y，或者 x 和 3x）！用等式的性质，把系数小的那个方程**两边同时乘这个倍数**，系数就一样了！',
        '例：解方程组',
        { pre: '① 5x + 2y = 26\n② x + y = 7\n\n观察：② 里的 y 乘 2 就变成 2y，和 ① 一样！\n把 ② 两边同时乘 2（每一项都要乘 2！）：\n③ 2x + 2y = 14\n\n用 ① - ③ 消去 y：\n3x = 26 - 14\n3x = 12\nx = 4\n把 x = 4 代入 ②：4 + y = 7 → y = 3' },
        '检验：① 5 × 4 + 2 × 3 = 26 ✓，② 4 + 3 = 7 ✓！',
        '⚠️ 常见错误：把方程乘 2 时，只乘了左边，**忘了把等号右边的数也乘 2**！记住：等号左边每一项、右边那个数，全部都要乘！',
      ],
    },
    gen(r) {
      const t = makeMulSys(r, 4);
      const solveHead = t.resK === 1
        ? [`${t.mulLab} × ${t.k} 得 ③：${t.eq3Left} = ${t.mul3C}`, `${t.combineStr}：${t.keepV} = ${t.resC}`]
        : [`${t.mulLab} × ${t.k} 得 ③：${t.eq3Left} = ${t.mul3C}`, `${t.combineStr}：${cx(t.resK, t.keepV)} = ${t.resC}`, `${t.keepV} = ${t.resC} ÷ ${t.resK}`, `${t.keepV} = ${t.keepVal}`];
      if (t.resK === 1) {
        return {
          q: `① ${t.eq1}\n② ${t.eq2}\n把 ${t.mulLab} 两边同时乘 ${t.k}，得 ③ ${t.eq3Left} = {0}\n用 ${t.combineStr} 消去 ${t.dropV}，得 ${t.keepV} = {1}，再代回 ${t.backLab} 得 ${t.dropV} = {2}`,
          answer: [num(t.mul3C), num(t.keepVal, { label: t.keepV }), num(t.dropVal, { label: t.dropV })],
          steps: [
            `把 ${t.mulLab} 的每一项和右边都乘 ${t.k}，让 ${t.dropV} 的系数对齐：`,
            { pre: solveHead.join('\n') },
            { pre: t.backLines.join('\n') },
            `检验：① ${t.check1} ✓，② ${t.check2} ✓。`,
          ],
          hint: `${t.mulLab} 右边的 ${t.mulC} 也要乘 ${t.k}`,
        };
      }
      return {
        q: `① ${t.eq1}\n② ${t.eq2}\n把 ${t.mulLab} 两边同时乘 ${t.k}，得 ③ ${t.eq3Left} = {0}\n用 ${t.combineStr} 消去 ${t.dropV}，得 ${t.resK}${t.keepV} = {1}\n解得 ${t.keepV} = {2}，再代回 ${t.backLab} 得 ${t.dropV} = {3}`,
        answer: [num(t.mul3C), num(t.resC), num(t.keepVal, { label: t.keepV }), num(t.dropVal, { label: t.dropV })],
        steps: [
          `把 ${t.mulLab} 的每一项和右边都乘 ${t.k}，让 ${t.dropV} 的系数对齐：`,
          { pre: solveHead.join('\n') },
          { pre: t.backLines.join('\n') },
          `检验：① ${t.check1} ✓，② ${t.check2} ✓。`,
        ],
        hint: `${t.mulLab} 右边的 ${t.mulC} 也要乘 ${t.k}，再用 ${t.combineStr} 消去 ${t.dropV}`,
      };
    },
  },
  {
    ...FC, id: 'fc-zu-mul', unit: U9, name: '先乘再消元（直接解）', level: 2,
    tip: '找一对成倍数的系数，把系数小的方程两边同乘倍数得 ③，再同号相减、异号相加',
    lesson: {
      title: '先乘再加减（完整求解）',
      body: [
        '这一节自己决定「乘哪个方程、乘几、然后相加还是相减」：',
        '① 比较 ① 和 ② 中 x 的系数和 y 的系数，挑一组**成倍数**的；\n② 把系数较小的那个方程**两边同乘倍数**，写出新方程 ③；\n③ **同号相减，异号相加**，消去这个未知数；\n④ 解出第一个未知数，代回最简单的原方程求另一个；\n⑤ 把解代回另一个原方程检验。',
        '例（先乘再相加）：',
        { pre: '① 5x - 3y = 11\n② 2x + y = 11\n\n② × 3 得 ③：6x + 3y = 33\n① + ③：11x = 11 + 33\n       11x = 44\n       x = 4\n把 x = 4 代入 ②：2 × 4 + y = 11 → y = 3' },
        '⚠️ 常见错误：乘完后忘了乘等号右边；新方程 ③ 和原来的方程一加一减却误用了相减。',
      ],
    },
    gen(r) {
      const t = makeMulSys(r, 5);
      const solveHead = t.resK === 1
        ? [`${t.mulLab} × ${t.k} 得 ③：${t.eq3Left} = ${t.mul3C}`, `${t.combineStr}：${t.keepV} = ${t.resC}`]
        : [`${t.mulLab} × ${t.k} 得 ③：${t.eq3Left} = ${t.mul3C}`, `${t.combineStr}：${cx(t.resK, t.keepV)} = ${t.resC}`, `${t.keepV} = ${t.resC} ÷ ${t.resK}`, `${t.keepV} = ${t.keepVal}`];
      return {
        q: `解方程组：\n① ${t.eq1}\n② ${t.eq2}`,
        answer: [num(t.x, { label: 'x' }), num(t.y, { label: 'y' })],
        steps: [
          `把 ${t.mulLab} 两边同时乘 ${t.k}，使 ${t.dropV} 的系数对齐，再${t.doAdd ? '相加' : '相减'}消去 ${t.dropV}：`,
          { pre: solveHead.join('\n') },
          { pre: t.backLines.join('\n') },
          `检验：① ${t.check1} ✓，② ${t.check2} ✓。`,
        ],
        hint: `把 ${t.mulLab} 两边同乘 ${t.k}，再和 ${t.othLab} ${t.doAdd ? '相加' : '相减'}`,
      };
    },
  },
  {
    ...FC, id: 'fc-zu-subin-step', unit: U9, name: '代入消元（分步）', level: 2,
    tip: '当一个方程已经是 y = 含 x 的式子，直接把另一个方程里的 y 替换掉，立刻变成一元一次方程',
    lesson: {
      title: '代入消元（一）：直接替换',
      body: [
        '除了加减消元，解方程组还有第二大法宝：**代入消元法**！',
        '如果有一个方程已经把一个未知数单独写在左边（比如 **y = 3x** 或 **y = x + 4**），就像一张「等价兑换券」：在另一个方程里，见到 y 就直接换成它！',
        '例 1（倍数替换）：',
        { pre: '① y = 3x\n② 2x + y = 25\n\n把 ① 代入 ②（把 y 换成 3x）：\n2x + 3x = 25\n5x = 25\nx = 5\n把 x = 5 代入 ①：y = 3 × 5 = 15' },
        '例 2（加几替换，前面有系数要加括号）：',
        { pre: '① y = x + 4\n② x + 2y = 20\n\n把 ① 代入 ②：\nx + 2(x + 4) = 20\nx + 2x + 8 = 20\n3x = 20 - 8\n3x = 12\nx = 4\n把 x = 4 代入 ①：y = 4 + 4 = 8' },
        '⚠️ 常见错误：把 y = x + 4 代入 2y 时忘了加括号，写成「2x + 4」漏把 4 也乘 2！',
      ],
    },
    gen(r) {
      const subY = r.chance(0.6); // true: ① y = ...；false: ① x = ...
      const isMul = r.bool();
      const a = r.int(1, 4), b = r.int(1, 4);
      if (isMul) {
        const k = r.int(2, 5);
        const base = r.int(2, 9), other = k * base;
        const [x, y] = subY ? [base, other] : [other, base];
        const c = a * x + b * y;
        const eq1 = subY ? `y = ${k}x` : `x = ${k}y`;
        const eq2 = eqXY(a, '+', b, c);
        const keepV = subY ? 'x' : 'y', dropV = subY ? 'y' : 'x';
        const keepK = subY ? a + b * k : b + a * k;
        const subExpr = subY ? `${cx(a)} + ${b === 1 ? `${k}x` : `${b * k}x`} = ${c}` : `${a === 1 ? `${k}y` : `${a * k}y`} + ${cx(b, 'y')} = ${c}`;
        return {
          q: `① ${eq1}\n② ${eq2}\n把 ① 代入 ②，合并得 {0}${keepV} = ${c}\n解得 ${keepV} = {1}，再代回 ① 得 ${dropV} = {2}`,
          answer: [num(keepK), num(base, { label: keepV }), num(other, { label: dropV })],
          steps: [
            `把 ① 中的 ${dropV} = ${k}${keepV} 直接代入 ②：`,
            { pre: `${subExpr}\n${keepK}${keepV} = ${c}\n${keepV} = ${c} ÷ ${keepK}\n${keepV} = ${base}` },
            { pre: `把 ${keepV} = ${base} 代入 ①：${dropV} = ${k} × ${base} = ${other}` },
            `检验：② ${evalXY(a, '+', b, x, y).str} ✓。`,
          ],
          hint: `把 ② 里的 ${dropV} 换成 ${k}${keepV}，再合并同类项`,
        };
      }
      const d = r.int(2, 12), base = r.int(2, 10), other = base + d;
      const [x, y] = subY ? [base, other] : [other, base];
      const c = a * x + b * y;
      const eq1 = subY ? `y = x + ${d}` : `x = y + ${d}`;
      const eq2 = eqXY(a, '+', b, c);
      const keepV = subY ? 'x' : 'y', dropV = subY ? 'y' : 'x';
      const coefDrop = subY ? b : a, coefKeep = subY ? a : b;
      const sumK = a + b, rhs = c - coefDrop * d;
      const line1 = subY
        ? (b === 1 ? `${cx(a)} + x + ${d} = ${c}` : `${cx(a)} + ${b}(x + ${d}) = ${c}`)
        : (a === 1 ? `y + ${d} + ${cx(b, 'y')} = ${c}` : `${a}(y + ${d}) + ${cx(b, 'y')} = ${c}`);
      const expandLines = coefDrop === 1
        ? [line1, `${sumK}${keepV} + ${d} = ${c}`, `${sumK}${keepV} = ${c} - ${d}`, `${sumK}${keepV} = ${rhs}`]
        : [line1, `${cx(coefKeep, keepV)} + ${coefDrop}${keepV} + ${coefDrop * d} = ${c}`, `${sumK}${keepV} + ${coefDrop * d} = ${c}`, `${sumK}${keepV} = ${c} - ${coefDrop * d}`, `${sumK}${keepV} = ${rhs}`];
      return {
        q: `① ${eq1}\n② ${eq2}\n把 ① 代入 ②，整理得 {0}${keepV} = {1}\n解得 ${keepV} = {2}，再代回 ① 得 ${dropV} = {3}`,
        answer: [num(sumK), num(rhs), num(base, { label: keepV }), num(other, { label: dropV })],
        steps: [
          `把 ① 中的 ${dropV} = ${keepV} + ${d} 代入 ②${coefDrop > 1 ? '（注意要加括号）' : ''}：`,
          { pre: [...expandLines, `${keepV} = ${rhs} ÷ ${sumK}`, `${keepV} = ${base}`].join('\n') },
          { pre: `把 ${keepV} = ${base} 代入 ①：${dropV} = ${base} + ${d} = ${other}` },
          `检验：② ${evalXY(a, '+', b, x, y).str} ✓。`,
        ],
        hint: `把 ② 里的 ${dropV} 换成 (${keepV} + ${d})，展开后再把常数移到右边`,
      };
    },
  },
);

S.push(
  {
    ...FC, id: 'fc-zu-subin1', unit: U9, name: '代入消元（一）', level: 2,
    tip: '一个方程已经写成 y = … 或 x = … 时，直接把它代入另一个方程（有系数时加括号）',
    lesson: {
      title: '用代入消元法完整解方程组',
      body: [
        '这一节自己用「直接代入」解方程组，不再分步提示。',
        '步骤记住四句话：\n① 找「y = …」或「x = …」的方程；\n② 把它**整块**代进另一个方程（前面有系数一定加括号）；\n③ 解一元一次方程，算出第一个未知数；\n④ 代回那个「y = …」或「x = …」的方程，一眼算出第二个未知数！',
        '例：',
        { pre: '① 3x + 2y = 34\n② y = 2x + 3\n\n把 ② 代入 ①：\n3x + 2(2x + 3) = 34\n3x + 4x + 6 = 34\n7x + 6 = 34\n7x = 28\nx = 4\n把 x = 4 代入 ②：y = 2 × 4 + 3 = 11' },
        '最后检查 ①：3 × 4 + 2 × 11 = 12 + 22 = 34 ✓！',
        '⚠️ 常见错误：把 2x + 3 代入 2y 时写成「4x + 3」（忘了 3 也要乘 2）；算出一个数后忘了代回两个方程检验。',
      ],
    },
    gen(r) {
      const subY = r.chance(0.55);
      const firstSub = r.bool();
      const subLab = firstSub ? '①' : '②', othLab = firstSub ? '②' : '①';
      const kind = r.pick(['mul', 'add', 'lin', 'mulSub']);
      const a = r.int(1, 4), b = r.int(1, 4);
      let x, y, eqSub, eqOth, solveLines, backLine, chkOth;
      if (kind === 'mulSub' && subY) {
        const k = r.int(2, 4), B = r.int(1, 3), A = B * k + r.int(1, 4);
        x = r.int(2, 10); y = k * x;
        const c = A * x - B * y, d = A - B * k;
        eqSub = `y = ${k}x`; eqOth = eqXY(A, '-', B, c);
        solveLines = [`${A}x - ${B * k}x = ${c}`, ...(d === 1 ? [`x = ${c}`] : [`${d}x = ${c}`, `x = ${c} ÷ ${d}`, `x = ${x}`])];
        backLine = `把 x = ${x} 代入 ${subLab}：y = ${k} × ${x} = ${y}`;
        chkOth = evalXY(A, '-', B, x, y).str;
      } else if (kind === 'mul' || kind === 'mulSub') {
        const k = r.int(2, 5), base = r.int(2, 9), other = k * base;
        [x, y] = subY ? [base, other] : [other, base];
        const c = a * x + b * y, keepV = subY ? 'x' : 'y', dropV = subY ? 'y' : 'x';
        const totK = subY ? a + b * k : b + a * k;
        eqSub = `${dropV} = ${k}${keepV}`; eqOth = eqXY(a, '+', b, c);
        const line1 = subY ? `${cx(a)} + ${b * k}x = ${c}` : `${a * k}y + ${cx(b, 'y')} = ${c}`;
        solveLines = [line1, `${totK}${keepV} = ${c}`, `${keepV} = ${c} ÷ ${totK}`, `${keepV} = ${base}`];
        backLine = `把 ${keepV} = ${base} 代入 ${subLab}：${dropV} = ${k} × ${base} = ${other}`;
        chkOth = evalXY(a, '+', b, x, y).str;
      } else {
        const k = kind === 'add' ? 1 : r.int(2, 3), d = r.int(2, 12);
        const base = r.int(2, 9), other = k * base + d;
        [x, y] = subY ? [base, other] : [other, base];
        const c = a * x + b * y, keepV = subY ? 'x' : 'y', dropV = subY ? 'y' : 'x';
        const coefDrop = subY ? b : a, coefKeep = subY ? a : b;
        const expr = `${cx(k, keepV)} + ${d}`, sumK = coefKeep + coefDrop * k, addC = coefDrop * d;
        eqSub = `${dropV} = ${expr}`; eqOth = eqXY(a, '+', b, c);
        const line1 = subY
          ? (b === 1 ? `${cx(a)} + ${expr} = ${c}` : `${cx(a)} + ${b}(${expr}) = ${c}`)
          : (a === 1 ? `${expr} + ${cx(b, 'y')} = ${c}` : `${a}(${expr}) + ${cx(b, 'y')} = ${c}`);
        solveLines = [
          line1,
          ...(coefDrop > 1 ? [`${cx(coefKeep, keepV)} + ${cx(coefDrop * k, keepV)} + ${addC} = ${c}`] : []),
          `${sumK}${keepV} + ${addC} = ${c}`,
          ...sAdd(sumK, addC, c, keepV),
        ];
        backLine = `把 ${keepV} = ${base} 代入 ${subLab}：${dropV} = ${subVal(k, base)} + ${d} = ${other}`;
        chkOth = evalXY(a, '+', b, x, y).str;
      }
      const eq1 = firstSub ? eqSub : eqOth, eq2 = firstSub ? eqOth : eqSub;
      return {
        q: `解方程组：\n① ${eq1}\n② ${eq2}`,
        answer: [num(x, { label: 'x' }), num(y, { label: 'y' })],
        steps: [
          `${subLab} 已经是单独一个未知数，直接把 ${subLab} 代入 ${othLab}：`,
          { pre: solveLines.join('\n') },
          { pre: backLine },
          `检验：${othLab} ${chkOth} ✓。`,
        ],
        hint: `把 ${subLab} 直接代入 ${othLab}，注意括号里每一项都要乘外面的系数`,
      };
    },
  },
  {
    ...FC, id: 'fc-zu-subin2', unit: U9, name: '代入消元（二）', level: 3,
    tip: '找系数是 1 的未知数，先变形写成 y = … 或 x = …，再代入另一个方程',
    lesson: {
      title: '代入消元（二）：先变形再代入',
      body: [
        '如果两个方程都不是「y = …」的样子，还能用代入法吗？**能！只要有一个未知数的系数是 1**，先把它变形出来就行！',
        '例：解方程组',
        { pre: '① x + y = 11\n② 3x + 2y = 28\n\n第一步：把 ① 变形，用含 x 的式子表示 y：\n③ y = 11 - x\n\n第二步：把 ③ 代入 ②：\n3x + 2(11 - x) = 28\n3x + 22 - 2x = 28\nx + 22 = 28\nx = 6\n\n第三步：把 x = 6 代入 ③：\ny = 11 - 6 = 5' },
        '小技巧：如果 ② 里 x 的系数比 y 大（3 > 2），变形出 **y = 11 - x** 代入，化简时 3x - 2x = x，不会出负数；如果 y 的系数比 x 大，就变形出 **x = 11 - y**！',
        '⚠️ 常见错误：变形时忘了变号；把变形后的 ③ 又代回原来的 ①（那样会算出 11 = 11，一定要代入**另一个方程**！）。',
      ],
    },
    gen(r) {
      const firstSim = r.bool();
      const simLab = firstSim ? '①' : '②', othLab = firstSim ? '②' : '①';
      const t = r.pick([
        () => {
          // x + y = S, ax + by = c (a != b, a,b in 2..5)
          const a = r.int(2, 5), b = r.until(() => r.int(2, 5), (v) => v !== a);
          const x = r.int(2, 10), y = r.int(2, 10), S0 = x + y, c = a * x + b * y;
          const eqSim = `x + y = ${S0}`, eqOth = eqXY(a, '+', b, c);
          if (a > b) {
            const d = a - b;
            return {
              x, y, eqSim, eqOth, eq3: `y = ${S0} - x`,
              subLines: [`${a}x + ${b}(${S0} - x) = ${c}`, `${a}x + ${b * S0} - ${b}x = ${c}`, `${cx(d)} + ${b * S0} = ${c}`, ...sAdd(d, b * S0, c, 'x')],
              back: `把 x = ${x} 代入 ③：y = ${S0} - ${x} = ${y}`,
              chk: evalXY(a, '+', b, x, y).str,
            };
          }
          const d = b - a;
          return {
            x, y, eqSim, eqOth, eq3: `x = ${S0} - y`,
            subLines: [`${a}(${S0} - y) + ${b}y = ${c}`, `${a * S0} - ${a}y + ${b}y = ${c}`, `${a * S0} + ${cx(d, 'y')} = ${c}`, ...sAdd(d, a * S0, c, 'y')],
            back: `把 y = ${y} 代入 ③：x = ${S0} - ${y} = ${x}`,
            chk: evalXY(a, '+', b, x, y).str,
          };
        },
        () => {
          // y - kx = d, ax + by = c
          const k = r.int(1, 3), a = r.int(1, 4), b = r.int(2, 4);
          const x = r.int(2, 9), d = r.int(2, 12), y = k * x + d, c = a * x + b * y;
          const eqSim = `y - ${cx(k)} = ${d}`, eqOth = eqXY(a, '+', b, c);
          const sumK = a + b * k;
          return {
            x, y, eqSim, eqOth, eq3: `y = ${cx(k)} + ${d}`,
            subLines: [`${cx(a)} + ${b}(${cx(k)} + ${d}) = ${c}`, `${cx(a)} + ${b * k}x + ${b * d} = ${c}`, `${sumK}x + ${b * d} = ${c}`, ...sAdd(sumK, b * d, c, 'x')],
            back: `把 x = ${x} 代入 ③：y = ${subVal(k, x)} + ${d} = ${y}`,
            chk: evalXY(a, '+', b, x, y).str,
          };
        },
        () => {
          // kx - y = d, ax + by = c
          const k = r.int(2, 4), a = r.int(1, 4), b = r.int(2, 4);
          const y = r.int(2, 9), x = r.int(Math.floor(y / k) + 2, Math.floor(y / k) + 8), d = k * x - y, c = a * x + b * y;
          const eqSim = `${k}x - y = ${d}`, eqOth = eqXY(a, '+', b, c);
          const sumK = a + b * k;
          return {
            x, y, eqSim, eqOth, eq3: `y = ${k}x - ${d}`,
            subLines: [`${cx(a)} + ${b}(${k}x - ${d}) = ${c}`, `${cx(a)} + ${b * k}x - ${b * d} = ${c}`, `${sumK}x - ${b * d} = ${c}`, ...sSub(sumK, b * d, c, 'x')],
            back: `把 x = ${x} 代入 ③：y = ${k} × ${x} - ${d} = ${y}`,
            chk: evalXY(a, '+', b, x, y).str,
          };
        },
        () => {
          // x - ky = d, ax + by = c
          const k = r.int(1, 3), a = r.int(2, 4), b = r.int(1, 4);
          const y = r.int(2, 9), d = r.int(2, 12), x = k * y + d, c = a * x + b * y;
          const eqSim = `x - ${cx(k, 'y')} = ${d}`, eqOth = eqXY(a, '+', b, c);
          const sumK = a * k + b;
          return {
            x, y, eqSim, eqOth, eq3: `x = ${cx(k, 'y')} + ${d}`,
            subLines: [`${a}(${cx(k, 'y')} + ${d}) + ${cx(b, 'y')} = ${c}`, `${a * k}y + ${a * d} + ${cx(b, 'y')} = ${c}`, `${sumK}y + ${a * d} = ${c}`, ...sAdd(sumK, a * d, c, 'y')],
            back: `把 y = ${y} 代入 ③：x = ${subVal(k, y)} + ${d} = ${x}`,
            chk: evalXY(a, '+', b, x, y).str,
          };
        },
      ])();
      const eq1 = firstSim ? t.eqSim : t.eqOth, eq2 = firstSim ? t.eqOth : t.eqSim;
      return {
        q: `解方程组：\n① ${eq1}\n② ${eq2}`,
        answer: [num(t.x, { label: 'x' }), num(t.y, { label: 'y' })],
        steps: [
          `先将系数为 1 的 ${simLab} 变形得 ③：${t.eq3}`,
          `把 ③ 代入 ${othLab}：`,
          { pre: t.subLines.join('\n') },
          { pre: t.back },
          `检验：${othLab} ${t.chk} ✓。`,
        ],
        hint: `先把 ${simLab} 变形写成 ${t.eq3.slice(0, 4)}…，再代入 ${othLab}`,
      };
    },
  },
  {
    ...FC, id: 'fc-zu-method', unit: U9, name: '选更简便的方法', level: 2,
    tip: '一加一减系数同→直接相加；同号系数同→直接相减；已有 y = …→直接代入；系数成倍数→先乘再消',
    lesson: {
      title: '观察方程组，选最简便的方法',
      body: [
        '加减消元和代入消元都能解方程组，但**挑对方法能省一半力气**！动手算之前，花 3 秒看一眼系数：',
        { pre: '① 已有 y = 3x 或 x = y + 5      → 直接代入消元\n② 同一字母一加一减且系数相同    → 直接相加消元\n③ 同一字母同号且系数相同        → 直接相减消元\n④ 系数都不相同，但有一组成倍数  → 先把一个方程乘一个数，再加减消元' },
        '养成「先观察、再动手」的习惯，计算又快又不容易出错！',
        '⚠️ 常见错误：不看方程长什么样，一律硬用同一种方法，结果绕了一大圈还容易算错。',
      ],
    },
    gen(r) {
      const ALL = ['直接相加消元', '直接相减消元', '直接代入消元', '先把一个方程乘一个数，再加减消元'];
      const cat = r.int(0, 3);
      let eq1, eq2, why, sol;
      if (cat === 0) {
        // 直接相加：一加一减且系数相同
        const same = r.int(1, 5), a1 = r.int(1, 5), a2 = r.int(1, 5), y = r.int(2, 8);
        const x = r.int(Math.floor((same * y) / a2) + 1, Math.floor((same * y) / a2) + 7);
        const c1 = a1 * x + same * y, c2 = a2 * x - same * y;
        eq1 = eqXY(a1, '+', same, c1); eq2 = eqXY(a2, '-', same, c2);
        why = `① 是 + ${cx(same, 'y')}，② 是 - ${cx(same, 'y')}，一加一减系数相同，直接把 ① + ② 就能消去 y`;
        sol = `① + ② 得 ${a1 + a2}x = ${c1 + c2}，解得 x = ${x}，y = ${y}`;
      } else if (cat === 1) {
        // 直接相减：同号系数相同
        const same = r.int(1, 5), lo = r.int(1, 4), hi = lo + r.int(1, 4), x = r.int(2, 9), y = r.int(2, 9);
        const c1 = hi * x + same * y, c2 = lo * x + same * y;
        eq1 = eqXY(hi, '+', same, c1); eq2 = eqXY(lo, '+', same, c2);
        why = `① 和 ② 里都有 + ${cx(same, 'y')}，系数和符号完全相同，直接用 ① - ② 就能消去 y`;
        sol = `① - ② 得 ${cx(hi - lo)} = ${c1 - c2}，解得 x = ${x}，y = ${y}`;
      } else if (cat === 2) {
        // 直接代入：已有 y = ... 或 x = ...
        const subY = r.bool(), k = r.int(2, 4), d = r.int(0, 8), a = r.int(1, 4), b = r.int(1, 4);
        const base = r.int(2, 8), other = k * base + d;
        const [x, y] = subY ? [base, other] : [other, base];
        const c = a * x + b * y;
        const expr = d ? `${cx(k, subY ? 'x' : 'y')} + ${d}` : `${k}${subY ? 'x' : 'y'}`;
        eq1 = `${subY ? 'y' : 'x'} = ${expr}`; eq2 = eqXY(a, '+', b, c);
        why = `① 已经写成了「${eq1}」，直接代入 ② 立刻消去 ${subY ? 'y' : 'x'}`;
        sol = `把 ① 代入 ②，解得 x = ${x}，y = ${y}`;
      } else {
        // 先乘一个方程再加减：四个系数都 ≥ 2，且无直接相等，但有一组是 2 倍或 3 倍
        const k = r.int(2, 3), u = r.int(2, 3), a2 = r.int(2, 4);
        const a1 = r.until(() => r.int(2, 7), (v) => v !== a2 && v !== k * a2);
        const x = r.int(2, 8), y = r.int(2, 8);
        const c1 = a1 * x + k * u * y, c2 = a2 * x + u * y;
        eq1 = eqXY(a1, '+', k * u, c1); eq2 = eqXY(a2, '+', u, c2);
        why = `两个方程的系数都不相同也没有 1，但 y 的系数 ${k * u} 是 ${u} 的 ${k} 倍，把 ② 乘 ${k} 再相减最简便`;
        sol = `② × ${k} 后与 ① 相减，解得 x = ${x}，y = ${y}`;
      }
      const ok = ALL[cat];
      return {
        q: `解下面这个方程组，最简便的第一步是？\n① ${eq1}\n② ${eq2}  {0}`,
        answer: [choice(r.shuffle(ALL), ok)],
        steps: [
          `观察两个方程的特点：${why}。`,
          `所以最简便的方法是「${ok}」。`,
          `用这个方法解出来：${sol} ✓`,
        ],
        hint: '先看有没有「y = …」，再看有没有系数相同或成倍数的未知数',
      };
    },
  },
  {
    ...FC, id: 'fc-zu-mix', unit: U9, name: '方程组综合解', level: 3,
    tip: '系数互质时两个方程分别乘以对方系数（找最小公倍数）；带括号先化简；轮换对称可先加再减',
    lesson: {
      title: '复杂方程组的综合解法',
      body: [
        '这一节挑战三类更灵活的方程组：',
        '**类型 1：两个方程都要乘（找最小公倍数）**。比如 ① 有 2y，② 有 3y，最小公倍数是 6：把 ① × 3，② × 2，就都变成 6y！',
        { pre: '① 3x + 2y = 22    → ① × 3 得 ③：9x + 6y = 66\n② 2x + 3y = 23    → ② × 2 得 ④：4x + 6y = 46\n③ - ④：5x = 20 → x = 4，代回得 y = 5' },
        '**类型 2：轮换对称型（巧招！）**。上面这道题里 x 和 y 的系数正好互换（3, 2 和 2, 3），还可以先把 ① + ② 得 5x + 5y = 45 → **x + y = 9**，再把 ② - ① 得 **y - x = 1**，两步口算！',
        '**类型 3：带括号先化简**。比如 ① 2(x + y) = 18，先把两边除以 2 变成 x + y = 9，再和 ② 联手消元。',
        '⚠️ 常见错误：两个方程都乘数时，忘了把两边的常数项也跟着乘；化简括号时漏乘括号里的第二项。',
      ],
    },
    gen(r) {
      const t = r.pick([
        () => {
          // 两个方程都要乘（找最小公倍数消 y，加或减）
          const [b1, b2] = r.pick([[2, 3], [3, 2], [2, 5], [3, 4], [4, 3]]);
          const doAdd = r.bool();
          const [a1, a2, x, y] = r.until(() => [r.int(2, 7), r.int(2, 7), r.int(2, 9), r.int(2, 9)],
            ([A1, A2, X, Y]) => gcd(A1, b1) === 1 && gcd(A2, b2) === 1 && A1 % A2 !== 0 && A2 % A1 !== 0 && (doAdd ? A2 * X > b2 * Y : A1 * b2 !== A2 * b1));
          const op2 = doAdd ? '-' : '+';
          const c1 = a1 * x + b1 * y, c2 = doAdd ? a2 * x - b2 * y : a2 * x + b2 * y;
          const m = b1 * b2;
          const eq1 = eqXY(a1, '+', b1, c1), eq2 = eqXY(a2, op2, b2, c2);
          const A1m = a1 * b2, A2m = a2 * b1, C1m = c1 * b2, C2m = c2 * b1;
          let comb, resK, resC;
          if (doAdd) { comb = '③ + ④'; resK = A1m + A2m; resC = C1m + C2m; }
          else if (A1m > A2m) { comb = '③ - ④'; resK = A1m - A2m; resC = C1m - C2m; }
          else { comb = '④ - ③'; resK = A2m - A1m; resC = C2m - C1m; }
          return {
            x, y, eq1, eq2,
            head: `y 的系数 ${b1} 和 ${b2} 的最小公倍数是 ${m}，把 ① × ${b2}、② × ${b1} 消去 y：`,
            solve: [
              `① × ${b2} 得 ③：${A1m}x + ${m}y = ${C1m}`,
              `② × ${b1} 得 ④：${A2m}x ${op2} ${m}y = ${C2m}`,
              `${comb}：${cx(resK)} = ${resC}`,
              ...(resK > 1 ? [`x = ${resC} ÷ ${resK}`, `x = ${x}`] : []),
              ...backAdd(a1, b1, c1, 'x', x, y, '①'),
            ],
            chk: `① ${evalXY(a1, '+', b1, x, y).str} ✓，② ${evalXY(a2, op2, b2, x, y).str} ✓`,
            hint: `找 y 的系数 ${b1} 和 ${b2} 的最小公倍数 ${m}，分别把两个方程乘一个数`,
          };
        },
        () => {
          // 轮换对称型：ax + by = c1, bx + ay = c2 (a > b >= 2)
          const b = r.int(2, 4), d = r.int(1, 3), a = b + d;
          const x = r.int(2, 10), y = r.until(() => r.int(2, 10), (v) => v !== x);
          const c1 = a * x + b * y, c2 = b * x + a * y, S0 = x + y, D0 = Math.abs(x - y);
          const eq1 = eqXY(a, '+', b, c1), eq2 = eqXY(b, '+', a, c2);
          const xBig = x > y;
          const subLine = xBig
            ? [`① - ②：${cx(d)} - ${cx(d, 'y')} = ${c1 - c2}`, ...(d > 1 ? [`两边除以 ${d} 得 ④：x - y = ${D0}`] : [`即 ④：x - y = ${D0}`]), `③ + ④：2x = ${S0 + D0}`, `x = ${S0 + D0} ÷ 2`, `x = ${x}`, `把 x = ${x} 代入 ③：y = ${S0} - ${x} = ${y}`]
            : [`② - ①：${cx(d, 'y')} - ${cx(d)} = ${c2 - c1}`, ...(d > 1 ? [`两边除以 ${d} 得 ④：y - x = ${D0}`] : [`即 ④：y - x = ${D0}`]), `③ + ④：2y = ${S0 + D0}`, `y = ${S0 + D0} ÷ 2`, `y = ${y}`, `把 y = ${y} 代入 ③：x = ${S0} - ${y} = ${x}`];
          return {
            x, y, eq1, eq2,
            head: `x 和 y 的系数正好轮换（${a}、${b} 和 ${b}、${a}），先相加再相减最巧妙：`,
            solve: [
              `① + ②：${a + b}x + ${a + b}y = ${c1 + c2}`,
              `两边除以 ${a + b} 得 ③：x + y = ${S0}`,
              ...subLine,
            ],
            chk: `① ${evalXY(a, '+', b, x, y).str} ✓，② ${evalXY(b, '+', a, x, y).str} ✓`,
            hint: '系数轮换对称！试试先把 ① + ② 再除以公共系数，再相减',
          };
        },
        () => {
          // 带括号先化简：k(x + y) = k*S 与 ax + by = c (或 ax - y = c)
          const k = r.int(2, 4), x = r.int(2, 10), y = r.int(2, 10), S0 = x + y;
          const a = r.int(2, 5), b = r.until(() => r.int(1, 4), (v) => v !== a);
          const c2 = a * x + b * y;
          const eq1 = `${k}(x + y) = ${k * S0}`, eq2 = eqXY(a, '+', b, c2);
          const mulB = b === 1 ? [`① 化简得 ③：x + y = ${S0}`] : [`① 化简得 ③：x + y = ${S0}`, `③ × ${b} 得 ④：${b}x + ${b}y = ${b * S0}`];
          const [ref, A1, A2, C1, C2] = b === 1 ? ['③', a, 1, c2, S0] : ['④', a, b, c2, b * S0];
          const comb = A1 > A2 ? `② - ${ref}` : `${ref} - ②`;
          const dd = Math.abs(A1 - A2), dc = Math.abs(C1 - C2);
          return {
            x, y, eq1, eq2,
            head: `先把 ① 两边同时除以 ${k} 去掉括号，再消元：`,
            solve: [
              ...mulB,
              `${comb}：${cx(dd)} = ${dc}`,
              ...(dd > 1 ? [`x = ${dc} ÷ ${dd}`, `x = ${x}`] : []),
              `把 x = ${x} 代入 ③：${x} + y = ${S0}`,
              `y = ${S0} - ${x}`,
              `y = ${y}`,
            ],
            chk: `① ${k} × (${x} + ${y}) = ${k * S0} ✓，② ${evalXY(a, '+', b, x, y).str} ✓`,
            hint: `先把 ① 两边同时除以 ${k}，算出 x + y 是多少`,
          };
        },
        () => {
          // 括号展开：k(x + d) + y = c1 与 ax + y = c2
          const k = r.int(2, 4), d = r.int(2, 6), a = r.until(() => r.int(1, 6), (v) => v !== k);
          const x = r.int(2, 10), y = r.int(2, 10);
          const c1 = k * (x + d) + y, c1s = k * x + y, c2 = a * x + y;
          const eq1 = `${k}(x + ${d}) + y = ${c1}`, eq2 = eqXY(a, '+', 1, c2);
          const comb = k > a ? '③ - ②' : '② - ③';
          const dd = Math.abs(k - a), dc = Math.abs(c1s - c2);
          return {
            x, y, eq1, eq2,
            head: `先把 ① 展开化简成标准形式，再和 ② 直接相减消去 y：`,
            solve: [
              `① 展开：${k}x + ${k * d} + y = ${c1}`,
              `两边减 ${k * d} 得 ③：${k}x + y = ${c1s}`,
              `${comb}：${cx(dd)} = ${dc}`,
              ...(dd > 1 ? [`x = ${dc} ÷ ${dd}`, `x = ${x}`] : []),
              ...backAdd(a, 1, c2, 'x', x, y, '②'),
            ],
            chk: `① ${k} × (${x} + ${d}) + ${y} = ${c1} ✓，② ${evalXY(a, '+', 1, x, y).str} ✓`,
            hint: `先展开 ① 里的括号并把常数移到右边，再和 ② 相减消去 y`,
          };
        },
      ])();
      return {
        q: `解方程组：\n① ${t.eq1}\n② ${t.eq2}`,
        answer: [num(t.x, { label: 'x' }), num(t.y, { label: 'y' })],
        steps: [t.head, { pre: t.solve.join('\n') }, `检验：${t.chk}。`],
        hint: t.hint,
      };
    },
  },
);

// ================= 十、列方程组解应用题 =================

/** 列方程组应用题讲解：设 → 两个等量关系 → 列方程组 → 解 → 检验 → 答 */
function sysSteps({ set, rel1, rel2, eq1, eq2, solve, check, say }) {
  return [
    `设${set}。`,
    `等量关系：① ${rel1}；② ${rel2}。`,
    '列方程组：',
    { pre: `① ${eq1}\n② ${eq2}` },
    { pre: solve.join('\n') },
    `检验：${check}，两个条件都满足 ✓`,
    `答：${say}。`,
  ];
}

S.push(
  {
    ...FC, id: 'fc-zu-twoitem', unit: U10, name: '两种物品与和差问题', level: 2, process: true,
    tip: '题目里有两个未知量、两个条件，直接设两个未知数 x 和 y，每个条件列一个方程',
    lesson: {
      title: '列方程组解应用题的思路',
      body: [
        '学了方程组以后，遇到有**两个未知量**的应用题，不用绞尽脑汁用 x 去表示另一个了——直接设成 **x 和 y**！',
        '步骤和一元方程差不多，只是要找**两个等量关系**，列出**两个方程**：\n① **设**：设两个未知数为 x 和 y（带单位）；\n② **找**：从题里找出两个等量关系；\n③ **列**：列出 ①、② 两个方程；\n④ **解**：用加减消元或代入消元解出 x 和 y；\n⑤ **验、答**：两个条件都要验，再写答。',
        '例：动物园成人票 20 元、儿童票 10 元。一个旅游团买了 12 张票，一共花了 170 元。成人票和儿童票各买了几张？',
        { pre: '设成人票买了 x 张，儿童票买了 y 张\n① x + y = 12        （总张数）\n② 20x + 10y = 170   （总钱数）\n\n① × 10 得 ③：10x + 10y = 120\n② - ③：10x = 50 → x = 5\n把 x = 5 代入 ①：y = 12 - 5 = 7' },
        '检验：5 + 7 = 12（张），20 × 5 + 10 × 7 = 100 + 70 = 170（元）✓！',
        '⚠️ 常见错误：只列了一个方程就想解；把两种单价配错了对应的字母（成人票配成 y）。',
      ],
    },
    gen(r) {
      const t = r.pick([
        () => {
          const sc = r.pick([
            { A: '成人票', B: '儿童票', u: '张', p: r.pick([15, 20, 25, 30]), q: r.pick([8, 10, 12]), pre: '动物园门票' },
            { A: '精装书', B: '平装书', u: '本', p: r.pick([18, 22, 24]), q: r.pick([10, 12, 14]), pre: '书店购书' },
            { A: '大礼盒', B: '小礼盒', u: '盒', p: r.pick([30, 35, 40]), q: r.pick([15, 20]), pre: '超市买年货' },
            { A: '甲种茶叶', B: '乙种茶叶', u: '袋', p: r.pick([16, 20, 24]), q: r.pick([9, 10, 12]), pre: '茶庄购物' },
          ]);
          const x = r.int(3, 15), y = r.int(3, 15), N = x + y, C = sc.p * x + sc.q * y, d = sc.p - sc.q;
          return {
            q: `${sc.pre}：${sc.A}每${sc.u} ${sc.p} 元，${sc.B}每${sc.u} ${sc.q} 元。一共买了 ${N} ${sc.u}，共花了 ${C} 元。${sc.A}和${sc.B}各买了多少${sc.u}？`,
            ans: [num(x, { label: sc.A, unit: sc.u }), num(y, { label: sc.B, unit: sc.u })],
            set: `${sc.A}买了 x ${sc.u}，${sc.B}买了 y ${sc.u}`,
            rel1: `${sc.A}的数量 + ${sc.B}的数量 = 总数量`, rel2: `${sc.A}的钱 + ${sc.B}的钱 = 总钱数`,
            eq1: `x + y = ${N}`, eq2: `${sc.p}x + ${sc.q}y = ${C}`,
            solve: [
              `① × ${sc.q} 得 ③：${sc.q}x + ${sc.q}y = ${sc.q * N}`,
              `② - ③：${d}x = ${C} - ${sc.q * N}`,
              `${d}x = ${C - sc.q * N}`,
              `x = ${C - sc.q * N} ÷ ${d}`,
              `x = ${x}`,
              `把 x = ${x} 代入 ①：y = ${N} - ${x} = ${y}`,
            ],
            check: `${x} + ${y} = ${N}，${sc.p} × ${x} + ${sc.q} × ${y} = ${sc.p * x} + ${sc.q * y} = ${C}`,
            say: `${sc.A}买了 ${x} ${sc.u}，${sc.B}买了 ${y} ${sc.u}`,
          };
        },
        () => {
          const [A, B, u, ctx] = r.pick([
            ['甲班', '乙班', '人', '四年级甲、乙两班'],
            ['第一筐', '第二筐', '千克', '两筐苹果'],
            ['哥哥', '妹妹', '张', '哥哥和妹妹的贴纸'],
            ['上午', '下午', '件', '快递站全天派件'],
          ]);
          const y = r.int(18, 60), d = r.int(4, 24), x = y + d, S0 = x + y;
          return {
            q: `${ctx}一共有 ${S0} ${u}，${A}比${B}多 ${d} ${u}。${A}和${B}各有多少${u}？`,
            ans: [num(x, { label: A, unit: u }), num(y, { label: B, unit: u })],
            set: `${A}有 x ${u}，${B}有 y ${u}`,
            rel1: `${A} + ${B} = 总数`, rel2: `${A} - ${B} = 相差的数`,
            eq1: `x + y = ${S0}`, eq2: `x - y = ${d}`,
            solve: [`① + ②：2x = ${S0} + ${d}`, `2x = ${S0 + d}`, `x = ${S0 + d} ÷ 2`, `x = ${x}`, `把 x = ${x} 代入 ①：y = ${S0} - ${x} = ${y}`],
            check: `${x} + ${y} = ${S0}，${x} - ${y} = ${d}`,
            say: `${A}有 ${x} ${u}，${B}有 ${y} ${u}`,
          };
        },
        () => {
          const [A, B, u] = r.pick([['故事书', '连环画', '本'], ['苹果树', '桃树', '棵'], ['篮球', '排球', '个']]);
          const k = r.int(2, 4), y = r.int(12, 45), m = r.int(4, 25), x = k * y + m, S0 = x + y;
          return {
            q: `学校有${A}和${B}一共 ${S0} ${u}，${A}比${B}的 ${k} 倍还多 ${m} ${u}。${A}和${B}各有多少${u}？`,
            ans: [num(x, { label: A, unit: u }), num(y, { label: B, unit: u })],
            set: `${A}有 x ${u}，${B}有 y ${u}`,
            rel1: `${A} + ${B} = 总数`, rel2: `${A} = ${B} × ${k} + ${m}`,
            eq1: `x + y = ${S0}`, eq2: `x = ${k}y + ${m}`,
            solve: [
              `把 ② 代入 ①：${k}y + ${m} + y = ${S0}`,
              `${k + 1}y + ${m} = ${S0}`,
              ...sAdd(k + 1, m, S0, 'y'),
              `把 y = ${y} 代入 ②：x = ${k} × ${y} + ${m} = ${x}`,
            ],
            check: `${x} + ${y} = ${S0}，${k} × ${y} + ${m} = ${x}`,
            say: `${A}有 ${x} ${u}，${B}有 ${y} ${u}`,
          };
        },
      ])();
      return { q: t.q, answer: t.ans, steps: sysSteps(t), hint: '把两个未知量分别设为 x 和 y，根据题里的两个条件列两个方程' };
    },
  },
  {
    ...FC, id: 'fc-zu-jitu', unit: U10, name: '鸡兔同笼（二元）', level: 2, process: true,
    tip: '设两种分别为 x 和 y：总个数列方程 ①，总脚数（或总人数、总分数）列方程 ②',
    lesson: {
      title: '用二元一次方程组解鸡兔同笼',
      body: [
        '以前解鸡兔同笼，设鸡 x 只，兔还得写成 (总头 - x) 只。现在学了方程组，直接**设鸡 x 只、兔 y 只**，更痛快！',
        '例：笼子里有鸡和兔共 15 只，共有 46 只脚。鸡和兔各有多少只？',
        { pre: '设鸡有 x 只，兔有 y 只\n① x + y = 15        （头数：鸡 + 兔 = 15）\n② 2x + 4y = 46      （脚数：鸡脚 + 兔脚 = 46）\n\n① × 2 得 ③：2x + 2y = 30\n② - ③：2y = 46 - 30\n       2y = 16\n       y = 8\n把 y = 8 代入 ①：x = 15 - 8 = 7' },
        '你有没有发现？「① × 2 得 2x + 2y = 30」就好像**假设 15 只全是鸡**一共 30 只脚；「② - ③ 得 2y = 16」就是**多出来的 16 只脚都是兔子的**！原来古老的假设法，就是方程组的加减消元！',
        '⚠️ 常见错误：把 2 和 4 配反了（鸡是 2 只脚，兔是 4 只脚）；乘 ① 的时候漏乘右边的总头数。',
      ],
    },
    gen(r) {
      const sc = r.pick([
        { q: (H, F) => `笼子里有鸡和兔共 ${H} 只，一共有 ${F} 只脚。鸡和兔各有多少只？`, a: '鸡', b: '兔', u: '只', u1: 2, u2: 4, r1: '鸡的只数 + 兔的只数 = 总只数', r2: '鸡的脚数 + 兔的脚数 = 总脚数' },
        { q: (H, F) => `池塘里有仙鹤和乌龟共 ${H} 只，一共有 ${F} 只脚（仙鹤 2 只脚，乌龟 4 只脚）。仙鹤和乌龟各有多少只？`, a: '仙鹤', b: '乌龟', u: '只', u1: 2, u2: 4, r1: '仙鹤 + 乌龟 = 总只数', r2: '仙鹤的脚 + 乌龟的脚 = 总脚数' },
        { q: (H, F) => `同学们租船游玩，共租了 ${H} 条船，刚好坐满 ${F} 人。每条小船坐 4 人，每条大船坐 6 人。小船和大船各租了几条？`, a: '小船', b: '大船', u: '条', u1: 4, u2: 6, r1: '小船条数 + 大船条数 = 总船数', r2: '小船人数 + 大船人数 = 总人数' },
        { q: (H, F) => `车棚里停着自行车和三轮车共 ${H} 辆，共有 ${F} 个轮子。自行车和三轮车各有多少辆？`, a: '自行车', b: '三轮车', u: '辆', u1: 2, u2: 3, r1: '自行车 + 三轮车 = 总辆数', r2: '自行车轮数 + 三轮车轮数 = 总轮数' },
        { q: (H, F) => `一场篮球赛中，小宇一共投进了 ${H} 个球（只有 2 分球和 3 分球），共得了 ${F} 分。2 分球和 3 分球各投进几个？`, a: '2分球', b: '3分球', u: '个', u1: 2, u2: 3, r1: '2 分球个数 + 3 分球个数 = 总进球数', r2: '2 分球得分 + 3 分球得分 = 总得分' },
        { q: (H, F) => `储蓄罐里有 2 元和 5 元纸币共 ${H} 张，合计 ${F} 元。2 元和 5 元纸币各有多少张？`, a: '2元', b: '5元', u: '张', u1: 2, u2: 5, r1: '2 元张数 + 5 元张数 = 总张数', r2: '2 元钱数 + 5 元钱数 = 总钱数' },
      ]);
      const x = r.int(3, 20), y = r.int(3, 20), H = x + y, F = sc.u1 * x + sc.u2 * y, d = sc.u2 - sc.u1;
      return {
        q: sc.q(H, F),
        answer: [num(x, { label: sc.a, unit: sc.u }), num(y, { label: sc.b, unit: sc.u })],
        steps: sysSteps({
          set: `${sc.a}有 x ${sc.u}，${sc.b}有 y ${sc.u}`,
          rel1: sc.r1, rel2: sc.r2,
          eq1: `x + y = ${H}`, eq2: `${sc.u1}x + ${sc.u2}y = ${F}`,
          solve: [
            `① × ${sc.u1} 得 ③：${sc.u1}x + ${sc.u1}y = ${sc.u1 * H}`,
            `② - ③：${cx(d, 'y')} = ${F} - ${sc.u1 * H}`,
            `${cx(d, 'y')} = ${F - sc.u1 * H}`,
            ...(d > 1 ? [`y = ${F - sc.u1 * H} ÷ ${d}`, `y = ${y}`] : []),
            `把 y = ${y} 代入 ①：x = ${H} - ${y} = ${x}`,
          ],
          check: `${x} + ${y} = ${H}，${sc.u1} × ${x} + ${sc.u2} × ${y} = ${sc.u1 * x} + ${sc.u2 * y} = ${F}`,
          say: `${sc.a}有 ${x} ${sc.u}，${sc.b}有 ${y} ${sc.u}`,
        }),
        hint: `设${sc.a} x ${sc.u}、${sc.b} y ${sc.u}，用总个数和总${sc.r2.slice(-2)}各列一个方程`,
      };
    },
  },
  {
    ...FC, id: 'fc-zu-shop', unit: U10, name: '购物对比求单价', level: 2, process: true,
    tip: '设两种物品的单价分别为 x 元、y 元，把两次购物写成两个方程，用加减消元求单价',
    lesson: {
      title: '购物对比问题（消元法最拿手！）',
      body: [
        '「买 3 支笔和 2 个本子花 28 元，买 3 支笔和 5 个本子花 43 元，笔和本子各多少元？」——这类**两次购物对比**的题，天生就是给二元一次方程组准备的！',
        '设每支笔 x 元，每个本子 y 元，照着两句话直接列：',
        { pre: '① 3x + 2y = 28\n② 3x + 5y = 43\n\n② - ①：3y = 43 - 28\n       3y = 15\n       y = 5\n把 y = 5 代入 ①：3x + 2 × 5 = 28 → 3x = 18 → x = 6' },
        '如果两次买的数量**都不一样**（比如一次买 2 支笔 3 个本子，另一次买 4 支笔 5 个本子），就先把其中一个方程**乘一个数**，让同一种东西的数量对齐，再相减！',
        '⚠️ 常见错误：看错两种物品对应的数量；乘方程时忘了把总价也乘上。',
      ],
    },
    gen(r) {
      const [n1, n2] = r.names(2);
      const item = r.pick([
        ['钢笔', '支', '笔记本', '个', [6, 18], [3, 12]],
        ['篮球', '个', '足球', '个', [45, 95], [30, 80]],
        ['苹果', '千克', '梨', '千克', [5, 16], [4, 14]],
        ['故事书', '本', '漫画书', '本', [10, 28], [6, 20]],
        ['面包', '个', '牛奶', '盒', [5, 15], [3, 12]],
        ['大杯果汁', '杯', '小杯果汁', '杯', [10, 22], [6, 16]],
      ]);
      const [A, uA, B, uB, rX, rY] = item;
      const x = r.int(rX[0], rX[1]);
      const y = r.until(() => r.int(rY[0], rY[1]), (v) => v !== x);
      const pat = r.pick(['same', 'mul', 'sym']);
      let a1, b1, a2, b2, solve;
      if (pat === 'same') {
        const sameA = r.bool();
        if (sameA) {
          a1 = a2 = r.int(2, 5);
          b1 = r.int(2, 5); b2 = b1 + r.int(1, 4);
        } else {
          b1 = b2 = r.int(2, 5);
          a1 = r.int(2, 5); a2 = a1 + r.int(1, 4);
        }
        const m1 = a1 * x + b1 * y, m2 = a2 * x + b2 * y;
        if (sameA) {
          const d = b2 - b1;
          solve = [`② - ①：${cx(d, 'y')} = ${m2} - ${m1}`, `${cx(d, 'y')} = ${m2 - m1}`, ...(d > 1 ? [`y = ${m2 - m1} ÷ ${d}`, `y = ${y}`] : []), ...backAdd(a1, b1, m1, 'y', x, y, '①')];
        } else {
          const d = a2 - a1;
          solve = [`② - ①：${cx(d)} = ${m2} - ${m1}`, `${cx(d)} = ${m2 - m1}`, ...(d > 1 ? [`x = ${m2 - m1} ÷ ${d}`, `x = ${x}`] : []), ...backAdd(a1, b1, m1, 'x', x, y, '①')];
        }
      } else if (pat === 'mul') {
        const k = r.int(2, 3);
        a1 = r.int(1, 3); a2 = k * a1;
        b1 = r.int(2, 5); b2 = r.until(() => r.int(2, 9), (v) => v !== k * b1);
        const m1 = a1 * x + b1 * y, m2 = a2 * x + b2 * y;
        const comb = b2 > k * b1 ? '② - ③' : '③ - ②';
        const d = Math.abs(b2 - k * b1), dm = Math.abs(m2 - k * m1);
        solve = [
          `① × ${k} 得 ③：${a2}x + ${k * b1}y = ${k * m1}`,
          `${comb}：${cx(d, 'y')} = ${dm}`,
          ...(d > 1 ? [`y = ${dm} ÷ ${d}`, `y = ${y}`] : []),
          ...backAdd(a1, b1, m1, 'y', x, y, '①'),
        ];
      } else {
        // 轮换对称：a1 = b2, b1 = a2
        b1 = r.int(2, 4); a1 = b1 + r.int(1, 2);
        a2 = b1; b2 = a1;
        const m1 = a1 * x + b1 * y, m2 = a2 * x + b2 * y;
        const d = a1 - b1, S0 = x + y, D0 = Math.abs(x - y);
        const subLines = x > y
          ? [`① - ②：${cx(d)} - ${cx(d, 'y')} = ${m1 - m2}`, ...(d > 1 ? [`两边除以 ${d} 得 ④：x - y = ${D0}`] : [`即 ④：x - y = ${D0}`]), `③ + ④：2x = ${S0 + D0}`, `x = ${S0 + D0} ÷ 2`, `x = ${x}`, `把 x = ${x} 代入 ③：y = ${S0} - ${x} = ${y}`]
          : [`② - ①：${cx(d, 'y')} - ${cx(d)} = ${m2 - m1}`, ...(d > 1 ? [`两边除以 ${d} 得 ④：y - x = ${D0}`] : [`即 ④：y - x = ${D0}`]), `③ + ④：2y = ${S0 + D0}`, `y = ${S0 + D0} ÷ 2`, `y = ${y}`, `把 y = ${y} 代入 ③：x = ${S0} - ${y} = ${x}`];
        solve = [`① + ②：${a1 + b1}x + ${a1 + b1}y = ${m1 + m2}`, `两边除以 ${a1 + b1} 得 ③：x + y = ${S0}`, ...subLines];
      }
      const m1 = a1 * x + b1 * y, m2 = a2 * x + b2 * y;
      return {
        q: `${n1}买了 ${a1} ${uA}${A}和 ${b1} ${uB}${B}，一共花了 ${m1} 元；${n2}买了同样的 ${a2} ${uA}${A}和 ${b2} ${uB}${B}，一共花了 ${m2} 元。每${uA}${A}和每${uB}${B}各多少元？`,
        answer: [num(x, { label: A, unit: '元' }), num(y, { label: B, unit: '元' })],
        steps: sysSteps({
          set: `每${uA}${A} x 元，每${uB}${B} y 元`,
          rel1: `${n1}买东西的总价 = ${m1} 元`, rel2: `${n2}买东西的总价 = ${m2} 元`,
          eq1: eqXY(a1, '+', b1, m1), eq2: eqXY(a2, '+', b2, m2),
          solve,
          check: `${a1} × ${x} + ${b1} × ${y} = ${m1}，${a2} × ${x} + ${b2} × ${y} = ${m2}`,
          say: `每${uA}${A} ${x} 元，每${uB}${B} ${y} 元`,
        }),
        hint: `设每${uA}${A} x 元、每${uB}${B} y 元，把两人的花费写成两个方程再用消元法解`,
      };
    },
  },
);

S.push(
  {
    ...FC, id: 'fc-zu-ageyk', unit: U10, name: '年龄与分配问题', level: 3, process: true,
    tip: '年龄问题设两人今年各 x、y 岁；盈亏分配设人数 x、总数 y，按两句话直接列两个方程',
    lesson: {
      title: '用方程组解年龄与分配问题',
      body: [
        '用两个未知数做年龄问题、盈亏问题和互相赠送问题，不用绕弯，**每句话翻译成一个方程**！',
        '例 1（盈亏二元法）：给小朋友分糖果，每人分 4 颗多 10 颗，每人分 6 颗少 8 颗。设小朋友 x 人，糖果一共 y 颗：',
        { pre: '① y = 4x + 10\n② y = 6x - 8\n\n两个式子都等于 y，所以：\n4x + 10 = 6x - 8\n4x + 18 = 6x → 2x = 18 → x = 9\n代回 ①：y = 4 × 9 + 10 = 46' },
        '例 2（年龄二元法）：今年父子年龄和 48 岁，4 年后爸爸是儿子的 3 倍。设今年爸爸 x 岁、儿子 y 岁：',
        { pre: '① x + y = 48\n② x + 4 = 3(y + 4)  → 化简得 ③：x = 3y + 8\n把 ③ 代入 ①：3y + 8 + y = 48 → 4y = 40 → y = 10\n把 y = 10 代入 ①：x = 48 - 10 = 38' },
        '⚠️ 常见错误：m 年后忘了给两个人都加 m；甲给乙 4 张后一样多，甲减 4、乙同时要加 4（两人原来相差 8 张，不是 4 张）。',
      ],
    },
    gen(r) {
      const [n1, n2] = r.names(2);
      const t = r.pick([
        () => {
          // 年龄：今年年龄和 + m 年后成 k 倍（保证父母年龄差在 22~39 岁之间）
          const elder = r.pick(['爸爸', '妈妈']), k = r.int(2, 4);
          const yAfter = k === 2 ? r.int(22, 28) : k === 3 ? r.int(11, 18) : r.int(8, 13);
          const m = r.int(2, Math.min(7, yAfter - 4)), y = yAfter - m;
          const x = k * yAfter - m, S0 = x + y, addC = (k - 1) * m;
          return {
            q: `今年${elder}和${n1}的年龄和是 ${S0} 岁，${m} 年后${elder}的年龄正好是${n1}的 ${k} 倍。今年${elder}和${n1}各多少岁？`,
            ans: [num(x, { label: elder, unit: '岁' }), num(y, { label: n1, unit: '岁' })],
            set: `今年${elder} x 岁，${n1} y 岁`,
            rel1: `今年两人年龄和 = ${S0}`, rel2: `${m} 年后${elder}的年龄 = ${m} 年后${n1}的年龄 × ${k}`,
            eq1: `x + y = ${S0}`, eq2: `x + ${m} = ${k}(y + ${m})`,
            solve: [
              `把 ② 化简：x + ${m} = ${k}y + ${k * m}`,
              `得 ③：x = ${k}y + ${addC}`,
              `把 ③ 代入 ①：${k}y + ${addC} + y = ${S0}`,
              `${k + 1}y + ${addC} = ${S0}`,
              ...sAdd(k + 1, addC, S0, 'y'),
              `把 y = ${y} 代入 ①：x = ${S0} - ${y} = ${x}`,
            ],
            check: `${x} + ${y} = ${S0}，${m} 年后分别是 ${x + m} 岁和 ${y + m} 岁，${x + m} ÷ ${y + m} = ${k}`,
            say: `今年${elder} ${x} 岁，${n1} ${y} 岁`,
          };
        },
        () => {
          // 年龄：两个未来时间点成倍数 (k1=4,k2=3 或 k1=5,k2=3)
          const elder = r.pick(['爸爸', '妈妈']);
          const use43 = r.bool();
          let k1, k2, y, m, n, x;
          if (use43) {
            k1 = 4; k2 = 3;
            y = r.int(6, 10);
            m = r.pick(y % 2 === 0 ? [2, 4] : [1, 3]);
            n = (3 * m + y) / 2;
            x = 4 * y + 3 * m;
          } else {
            k1 = 5; k2 = 3;
            y = r.int(5, 8); m = r.int(1, 3); n = 2 * m + y; x = 5 * y + 4 * m;
          }
          const c1 = (k1 - 1) * m, c2 = (k2 - 1) * n, dk = k1 - k2;
          return {
            q: `${m} 年后${elder}的年龄是${n1}的 ${k1} 倍，${n} 年后${elder}的年龄是${n1}的 ${k2} 倍。今年${elder}和${n1}各多少岁？`,
            ans: [num(x, { label: elder, unit: '岁' }), num(y, { label: n1, unit: '岁' })],
            set: `今年${elder} x 岁，${n1} y 岁`,
            rel1: `${m} 年后${elder}是${n1}的 ${k1} 倍`, rel2: `${n} 年后${elder}是${n1}的 ${k2} 倍`,
            eq1: `x + ${m} = ${k1}(y + ${m})`, eq2: `x + ${n} = ${k2}(y + ${n})`,
            solve: [
              `① 化简得 ③：x = ${k1}y + ${c1}`,
              `② 化简得 ④：x = ${k2}y + ${c2}`,
              `两式都等于 x：${k1}y + ${c1} = ${k2}y + ${c2}`,
              `${cx(dk, 'y')} + ${c1} = ${c2}`,
              ...sAdd(dk, c1, c2, 'y'),
              `把 y = ${y} 代入 ③：x = ${k1} × ${y} + ${c1} = ${x}`,
            ],
            check: `${m} 年后 ${x + m} ÷ ${y + m} = ${k1}，${n} 年后 ${x + n} ÷ ${y + n} = ${k2}`,
            say: `今年${elder} ${x} 岁，${n1} ${y} 岁`,
          };
        },
        () => {
          // 盈亏二元版（一盈一亏或两盈）
          const sc = r.pick([
            { p: '小朋友', pu: '个', it: '糖果', iu: '颗', qIt: '多少颗糖果', pre: '老师给小朋友分糖果', per: (k) => `每人分 ${k} 颗`, more: (k) => `还多 ${k} 颗`, less: (k) => `还差 ${k} 颗` },
            { p: '同学', pu: '名', it: '苹果', iu: '个', qIt: '多少个苹果', pre: '给同学分苹果', per: (k) => `每人分 ${k} 个`, more: (k) => `还多 ${k} 个`, less: (k) => `还差 ${k} 个` },
            { p: '船', pu: '条', it: '学生', iu: '人', qIt: '多少名学生', pre: '同学们去划船', per: (k) => `每条船坐 ${k} 人`, more: (k) => `有 ${k} 人没船坐`, less: (k) => `还空出 ${k} 个座位` },
          ]);
          const oneLoss = r.bool();
          const a = r.int(3, 7), d = r.int(1, 4), b = a + d, x = r.int(6, 20);
          let p, q, y, eq2, solve, cond2;
          if (oneLoss) {
            p = r.int(2, d * x - 2); q = d * x - p; y = a * x + p;
            eq2 = `y = ${b}x - ${q}`; cond2 = sc.less(q);
            solve = [
              `两个式子都等于 y：${a}x + ${p} = ${b}x - ${q}`,
              `${a}x + ${p + q} = ${b}x`,
              `${cx(d)} = ${p + q}`,
              ...(d > 1 ? [`x = ${p + q} ÷ ${d}`, `x = ${x}`] : []),
              `把 x = ${x} 代入 ①：y = ${a} × ${x} + ${p} = ${y}`,
            ];
          } else {
            q = r.int(2, 14); p = q + d * x; y = a * x + p;
            eq2 = `y = ${b}x + ${q}`; cond2 = sc.more(q);
            solve = [
              `两个式子都等于 y：${a}x + ${p} = ${b}x + ${q}`,
              `${p} = ${cx(d)} + ${q}`,
              `${cx(d)} = ${p} - ${q}`,
              `${cx(d)} = ${p - q}`,
              ...(d > 1 ? [`x = ${p - q} ÷ ${d}`, `x = ${x}`] : []),
              `把 x = ${x} 代入 ①：y = ${a} × ${x} + ${p} = ${y}`,
            ];
          }
          return {
            q: `${sc.pre}。如果${sc.per(a)}，${sc.more(p)}；如果${sc.per(b)}，${cond2}。一共有多少${sc.pu}${sc.p}？有${sc.qIt}？`,
            ans: [num(x, { label: sc.p, unit: sc.pu }), num(y, { label: sc.it, unit: sc.iu })],
            set: `一共有 x ${sc.pu}${sc.p}，${sc.it}有 y ${sc.iu}`,
            rel1: `按第一种分法算出的${sc.it}总数 = y`, rel2: `按第二种分法算出的${sc.it}总数 = y`,
            eq1: `y = ${a}x + ${p}`, eq2,
            solve,
            check: `${a} × ${x} + ${p} = ${y}，${b} × ${x} ${oneLoss ? '-' : '+'} ${q} = ${y}`,
            say: `一共有 ${x} ${sc.pu}${sc.p}，${sc.iu === '人' ? `${y} 名${sc.it}` : `${y} ${sc.iu}${sc.it}`}`,
          };
        },
        () => {
          // 互相赠送（二元）
          const k = r.pick([2, 3]), a = r.int(2, 8), b = r.int(2, 8);
          const y = k === 2 ? 2 * a + 3 * b : a + 2 * b;
          const x = y + 2 * a;
          const [it, u] = r.pick([['贴纸', '张'], ['卡片', '张'], ['绘本', '本']]);
          const rhs = 2 * a + (k + 1) * b;
          return {
            q: `${n1}和${n2}各有一些${it}。如果${n1}给${n2} ${a} ${u}，两人就一样多；如果${n2}给${n1} ${b} ${u}，${n1}的${it}就是${n2}的 ${k} 倍。两人原来各有多少${u}？`,
            ans: [num(x, { label: n1, unit: u }), num(y, { label: n2, unit: u })],
            set: `${n1}原来有 x ${u}，${n2}原来有 y ${u}`,
            rel1: `${n1}给 ${a} ${u}后两人一样多`, rel2: `${n2}给 ${b} ${u}后${n1}是${n2}的 ${k} 倍`,
            eq1: `x - ${a} = y + ${a}`, eq2: `x + ${b} = ${k}(y - ${b})`,
            solve: [
              `由 ① 得 ③：x = y + ${2 * a}`,
              `把 ③ 代入 ②：y + ${2 * a} + ${b} = ${k}(y - ${b})`,
              `y + ${2 * a + b} = ${k}y - ${k * b}`,
              `y + ${rhs} = ${k}y`,
              `${cx(k - 1, 'y')} = ${rhs}`,
              ...(k - 1 > 1 ? [`y = ${rhs} ÷ ${k - 1}`, `y = ${y}`] : []),
              `把 y = ${y} 代入 ③：x = ${y} + ${2 * a} = ${x}`,
            ],
            check: `${x} - ${a} = ${y} + ${a} = ${y + a}，${x} + ${b} = ${x + b} 是 ${y} - ${b} = ${y - b} 的 ${k} 倍`,
            say: `${n1}原来有 ${x} ${u}，${n2}原来有 ${y} ${u}`,
          };
        },
      ])();
      return { q: t.q, answer: t.ans, steps: sysSteps(t), hint: '直接设两个未知数 x、y，把题里的两句话各列成一个方程' };
    },
  },
  {
    ...FC, id: 'fc-zu-digit', unit: U10, name: '两位数数字问题', level: 3, process: true,
    tip: '十位数字 x、个位数字 y 组成的两位数是 10x + y，对调后的新数是 10y + x',
    lesson: {
      title: '两位数的表示与数字问题',
      body: [
        '如果一个两位数的十位数字是 x，个位数字是 y，这个两位数**千万不能写成「xy」**（xy 表示 x × y）！',
        '想一想：十位是 3、个位是 5，组成的数是 3 × 10 + 5 = 35。所以十位是 x、个位是 y 的两位数要写成：**10x + y**！',
        '把十位和个位**对调**后，新数就是：**10y + x**。',
        '这两个数藏着两条超有用的规律：\n① 相加：(10x + y) + (10y + x) = **11(x + y)**（一定是 11 的倍数）；\n② 相减：(10y + x) - (10x + y) = **9(y - x)**（一定是 9 的倍数）。',
        '例：一个两位数，十位数字与个位数字的和是 9；把十位和个位对调后，新数比原数大 27。原来的两位数是多少？',
        { pre: '设十位数字是 x，个位数字是 y\n① x + y = 9\n② (10y + x) - (10x + y) = 27\n\n化简 ②：9y - 9x = 27 → ③ y - x = 3\n① + ③：2y = 12 → y = 6\n代回 ①：x = 9 - 6 = 3\n原来的两位数：10 × 3 + 6 = 36' },
        '检验：3 + 6 = 9，63 - 36 = 27 ✓！',
        '⚠️ 常见错误：把两位数写成「xy」或「x + y」；解出 x 和 y 就停了，忘了拼回两位数 10x + y。',
      ],
    },
    gen(r) {
      const t = r.pick([
        () => {
          // 数字和 + 对调差（新数大或新数小）
          const x = r.int(1, 9), y = r.until(() => r.int(1, 9), (v) => v !== x);
          const S0 = x + y, N = 10 * x + y, M = 10 * y + x, D = Math.abs(M - N), d = Math.abs(y - x);
          const newBig = M > N;
          const eq2 = newBig ? `(10y + x) - (10x + y) = ${D}` : `(10x + y) - (10y + x) = ${D}`;
          const solve = newBig
            ? [`化简 ②：9y - 9x = ${D}`, `两边除以 9 得 ③：y - x = ${d}`, `① + ③：2y = ${S0} + ${d}`, `2y = ${S0 + d}`, `y = ${S0 + d} ÷ 2`, `y = ${y}`, `把 y = ${y} 代入 ①：x = ${S0} - ${y} = ${x}`, `原数：10 × ${x} + ${y} = ${N}`]
            : [`化简 ②：9x - 9y = ${D}`, `两边除以 9 得 ③：x - y = ${d}`, `① + ③：2x = ${S0} + ${d}`, `2x = ${S0 + d}`, `x = ${S0 + d} ÷ 2`, `x = ${x}`, `把 x = ${x} 代入 ①：y = ${S0} - ${x} = ${y}`, `原数：10 × ${x} + ${y} = ${N}`];
          return {
            q: `一个两位数，十位上的数字与个位上的数字之和是 ${S0}；把十位和个位上的数字对调后，得到的新数比原数${newBig ? '大' : '小'} ${D}。原来的两位数是多少？`,
            N, rel1: `十位数字 + 个位数字 = ${S0}`, rel2: newBig ? `新数 - 原数 = ${D}` : `原数 - 新数 = ${D}`,
            eq1: `x + y = ${S0}`, eq2, solve,
            check: `${x} + ${y} = ${S0}，${newBig ? `${M} - ${N}` : `${N} - ${M}`} = ${D}`,
          };
        },
        () => {
          // 数字差或倍数 + 原数与对调数之和
          const useTimes = r.bool();
          let x, y, condText, rel1, eq1, solve2, chk1;
          if (useTimes) {
            const k = r.int(2, 4), xBig = r.bool();
            const sm = r.int(1, Math.floor(9 / k)), lg = k * sm;
            [x, y] = xBig ? [lg, sm] : [sm, lg];
            condText = xBig ? `十位上的数字是个位上数字的 ${k} 倍` : `个位上的数字是十位上数字的 ${k} 倍`;
            rel1 = xBig ? `十位数字 = 个位数字 × ${k}` : `个位数字 = 十位数字 × ${k}`;
            eq1 = xBig ? `x = ${k}y` : `y = ${k}x`;
            chk1 = `${lg} ÷ ${sm} = ${k}`;
            const S0 = x + y;
            solve2 = xBig
              ? [`把 ① 代入 ③：${k}y + y = ${S0}`, `${k + 1}y = ${S0}`, `y = ${S0} ÷ ${k + 1}`, `y = ${y}`, `x = ${k} × ${y} = ${x}`]
              : [`把 ① 代入 ③：x + ${k}x = ${S0}`, `${k + 1}x = ${S0}`, `x = ${S0} ÷ ${k + 1}`, `x = ${x}`, `y = ${k} × ${x} = ${y}`];
          } else {
            x = r.int(1, 9); y = r.until(() => r.int(1, 9), (v) => v !== x);
            const d = Math.abs(x - y), xBig = x > y, S0 = x + y;
            condText = xBig ? `十位上的数字比个位上的数字大 ${d}` : `个位上的数字比十位上的数字大 ${d}`;
            rel1 = xBig ? `十位数字 - 个位数字 = ${d}` : `个位数字 - 十位数字 = ${d}`;
            eq1 = xBig ? `x - y = ${d}` : `y - x = ${d}`;
            chk1 = `${Math.max(x, y)} - ${Math.min(x, y)} = ${d}`;
            solve2 = xBig
              ? [`① + ③：2x = ${d} + ${S0}`, `2x = ${d + S0}`, `x = ${d + S0} ÷ 2`, `x = ${x}`, `y = ${S0} - ${x} = ${y}`]
              : [`① + ③：2y = ${d} + ${S0}`, `2y = ${d + S0}`, `y = ${d + S0} ÷ 2`, `y = ${y}`, `x = ${S0} - ${y} = ${x}`];
          }
          const S0 = x + y, N = 10 * x + y, M = 10 * y + x, T = N + M;
          return {
            q: `一个两位数，${condText}；把它的十位和个位对调后得到一个新两位数，原数与新数的和是 ${T}。原来的两位数是多少？`,
            N, rel1, rel2: `原数 + 新数 = ${T}`,
            eq1, eq2: `(10x + y) + (10y + x) = ${T}`,
            solve: [`化简 ②：11x + 11y = ${T}`, `两边除以 11 得 ③：x + y = ${S0}`, ...solve2, `原数：10 × ${x} + ${y} = ${N}`],
            check: `${chk1}，${N} + ${M} = ${T}`,
          };
        },
        () => {
          // 数字和 + 原数比个位数字的 k 倍多 m
          const [x, y, k, m] = r.until(() => {
            const X = r.int(2, 9), Y = r.int(1, 9), K = r.int(2, 6);
            return [X, Y, K, 10 * X + Y - K * Y];
          }, ([X, Y, K, M]) => X !== Y && M >= 3 && M <= 65);
          const S0 = x + y, N = 10 * x + y, k1 = k - 1;
          return {
            q: `一个两位数，十位数字与个位数字的和是 ${S0}，这个两位数比它个位数字的 ${k} 倍还多 ${m}。原来的两位数是多少？`,
            N, rel1: `十位数字 + 个位数字 = ${S0}`, rel2: `原数 = 个位数字 × ${k} + ${m}`,
            eq1: `x + y = ${S0}`, eq2: `10x + y = ${k}y + ${m}`,
            solve: [
              `化简 ②（两边减 y）：10x = ${cx(k1, 'y')} + ${m}`,
              `由 ① 得 ③：y = ${S0} - x`,
              `把 ③ 代入：10x = ${k1 === 1 ? `${S0} - x` : `${k1}(${S0} - x)`} + ${m}`,
              ...(k1 > 1 ? [`10x = ${k1 * S0} - ${k1}x + ${m}`] : []),
              `${10 + k1}x = ${k1 * S0 + m}`,
              `x = ${k1 * S0 + m} ÷ ${10 + k1}`,
              `x = ${x}`,
              `把 x = ${x} 代入 ③：y = ${S0} - ${x} = ${y}`,
              `原数：10 × ${x} + ${y} = ${N}`,
            ],
            check: `${x} + ${y} = ${S0}，${k} × ${y} + ${m} = ${N}`,
          };
        },
      ])();
      return {
        q: t.q, answer: [num(t.N)],
        steps: sysSteps({
          set: '原来的两位数十位数字是 x，个位数字是 y，原数就是 10x + y',
          rel1: t.rel1, rel2: t.rel2, eq1: t.eq1, eq2: t.eq2,
          solve: t.solve, check: t.check, say: `原来的两位数是 ${t.N}`,
        }),
        hint: '设十位数字 x、个位数字 y，原数是 10x + y，对调后的新数是 10y + x',
      };
    },
  },
  {
    ...FC, id: 'fc-zu-boat', unit: U10, name: '顺逆水与行程综合', level: 3, process: true,
    tip: '顺水速度 = 船速 + 水速 (x + y)，逆水速度 = 船速 - 水速 (x - y)；先求速度和与速度差再相加',
    lesson: {
      title: '顺逆水与行程方程组',
      body: [
        '船在河里行驶时，河水在帮忙推或者往回顶：',
        { pre: '顺水速度 = 静水船速 + 水流速度 = x + y\n逆水速度 = 静水船速 - 水流速度 = x - y' },
        '例：一艘轮船顺水 3 小时行了 72 千米，逆水 4 小时行了 64 千米。求轮船在静水中的速度和水流速度。',
        { pre: '设船在静水中的速度是每小时 x 千米，水速是每小时 y 千米\n① 3(x + y) = 72   → 两边除以 3 得 ③：x + y = 24\n② 4(x - y) = 64   → 两边除以 4 得 ④：x - y = 16\n\n③ + ④：2x = 40 → x = 20\n把 x = 20 代入 ③：y = 24 - 20 = 4' },
        '检验：顺水 3 × (20 + 4) = 72 ✓，逆水 4 × (20 - 4) = 64 ✓！',
        '两车「相向相遇（速度和 x + y）」和「同向追及（速度差 x - y）」结合在一起，列出来的也是完全一样的方程组！',
        '⚠️ 常见错误：把顺水速度写成减法、逆水写成加法；忘了先除以时间，直接拿路程相加减。',
      ],
    },
    gen(r) {
      const t = r.pick([
        () => {
          // 顺水与逆水行船
          const x = r.int(14, 34), y = r.int(2, Math.min(8, x - 6));
          const t1 = r.int(2, 6), t2 = r.int(2, 6), v1 = x + y, v2 = x - y, S1 = v1 * t1, S2 = v2 * t2;
          return {
            q: `一艘轮船在河里航行，顺水 ${t1} 小时行了 ${S1} 千米，逆水 ${t2} 小时行了 ${S2} 千米。轮船在静水中的速度和水流速度分别是每小时多少千米？`,
            ans: [num(x, { label: '船速', unit: '千米' }), num(y, { label: '水速', unit: '千米' })],
            set: '轮船在静水中的速度是每小时 x 千米，水流速度是每小时 y 千米',
            rel1: '顺水时间 × (船速 + 水速) = 顺水路程', rel2: '逆水时间 × (船速 - 水速) = 逆水路程',
            eq1: `${t1}(x + y) = ${S1}`, eq2: `${t2}(x - y) = ${S2}`,
            solve: [
              `① 两边除以 ${t1} 得 ③：x + y = ${v1}`,
              `② 两边除以 ${t2} 得 ④：x - y = ${v2}`,
              `③ + ④：2x = ${v1} + ${v2}`,
              `2x = ${v1 + v2}`,
              `x = ${v1 + v2} ÷ 2`,
              `x = ${x}`,
              `把 x = ${x} 代入 ③：y = ${v1} - ${x} = ${y}`,
            ],
            check: `顺水 ${t1} × (${x} + ${y}) = ${S1}，逆水 ${t2} × (${x} - ${y}) = ${S2}`,
            say: `船在静水中的速度是每小时 ${x} 千米，水流速度是每小时 ${y} 千米`,
          };
        },
        () => {
          // 相遇与追及结合
          const x = r.int(50, 88), y = r.int(30, x - 10);
          const t1 = r.int(2, 5), t2 = r.int(2, 6), v1 = x + y, v2 = x - y, S1 = v1 * t1, S2 = v2 * t2;
          return {
            q: `甲、乙两车分别从两地同时出发（甲车比乙车快）。如果相向而行，${t1} 小时共行 ${S1} 千米后相遇；如果同向而行，经过 ${t2} 小时甲车正好比乙车多行 ${S2} 千米。甲、乙两车每小时各行多少千米？`,
            ans: [num(x, { label: '甲车', unit: '千米' }), num(y, { label: '乙车', unit: '千米' })],
            set: '甲车每小时行 x 千米，乙车每小时行 y 千米',
            rel1: '(甲速 + 乙速) × 相遇时间 = 共行路程', rel2: '(甲速 - 乙速) × 时间 = 多行路程',
            eq1: `${t1}(x + y) = ${S1}`, eq2: `${t2}(x - y) = ${S2}`,
            solve: [
              `① 两边除以 ${t1} 得 ③：x + y = ${v1}`,
              `② 两边除以 ${t2} 得 ④：x - y = ${v2}`,
              `③ + ④：2x = ${v1} + ${v2}`,
              `2x = ${v1 + v2}`,
              `x = ${v1 + v2} ÷ 2`,
              `x = ${x}`,
              `把 x = ${x} 代入 ③：y = ${v1} - ${x} = ${y}`,
            ],
            check: `相向 (${x} + ${y}) × ${t1} = ${S1}，同向 (${x} - ${y}) × ${t2} = ${S2}`,
            say: `甲车每小时行 ${x} 千米，乙车每小时行 ${y} 千米`,
          };
        },
        () => {
          // 分段行程（高速/省道，或下坡/上坡）
          const sc = r.pick([
            { A: '高速公路', B: '普通公路', aL: '高速', bL: '普通', v1: r.pick([80, 90, 100]), v2: r.pick([40, 50, 60]), who: '一辆汽车' },
            { A: '下坡路', B: '上坡路', aL: '下坡', bL: '上坡', v1: r.pick([16, 18, 20]), v2: r.pick([8, 10, 12]), who: '一名骑行队员' },
          ]);
          const x = r.int(2, 7), y = r.int(2, 7), T = x + y, S0 = sc.v1 * x + sc.v2 * y, dv = sc.v1 - sc.v2;
          return {
            q: `${sc.who}一共行驶了 ${T} 小时，总路程是 ${S0} 千米。其中在${sc.A}上每小时行 ${sc.v1} 千米，在${sc.B}上每小时行 ${sc.v2} 千米。在${sc.A}和${sc.B}上各行驶了几小时？`,
            ans: [num(x, { label: sc.aL, unit: '小时' }), num(y, { label: sc.bL, unit: '小时' })],
            set: `在${sc.A}上行驶了 x 小时，在${sc.B}上行驶了 y 小时`,
            rel1: '两段用时相加 = 总时间', rel2: '两段路程相加 = 总路程',
            eq1: `x + y = ${T}`, eq2: `${sc.v1}x + ${sc.v2}y = ${S0}`,
            solve: [
              `① × ${sc.v2} 得 ③：${sc.v2}x + ${sc.v2}y = ${sc.v2 * T}`,
              `② - ③：${dv}x = ${S0} - ${sc.v2 * T}`,
              `${dv}x = ${S0 - sc.v2 * T}`,
              `x = ${S0 - sc.v2 * T} ÷ ${dv}`,
              `x = ${x}`,
              `把 x = ${x} 代入 ①：y = ${T} - ${x} = ${y}`,
            ],
            check: `${x} + ${y} = ${T}，${sc.v1} × ${x} + ${sc.v2} × ${y} = ${sc.v1 * x} + ${sc.v2 * y} = ${S0}`,
            say: `在${sc.A}上行驶了 ${x} 小时，在${sc.B}上行驶了 ${y} 小时`,
          };
        },
      ])();
      return { q: t.q, answer: t.ans, steps: sysSteps(t), hint: '顺水/相遇用 x + y，逆水/追及用 x - y，先化简再相加消元' };
    },
  },
);

export default S;
