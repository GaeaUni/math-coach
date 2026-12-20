// 方程专题（上）：一、用字母表示数 → 二、等式与方程 → 三、解简单方程 → 四、解两步方程 → 五、解复杂方程
// 给四年级上册的孩子从零学方程：所有方程的解都是正整数，解的过程中不出现负数和除不尽。
// 式子写法：系数和字母之间省略乘号（3x、x 就是 1x），数和数之间写 ×、÷，减号用半角 -；
// 解题过程用 solve() 画成等号对齐的算式块，每一步上面一行「↓ 依据」；最后一行检验。
// 天平图用本文件的 balance()（方块上写式子或数，字母方块蓝色、数方块黄色）。
import { fig, fix, gcd } from '../js/lib.js';

const S = [];
const U1 = '一、用字母表示数', U2 = '二、等式与方程', U3 = '三、解简单方程', U4 = '四、解两步方程', U5 = '五、解复杂方程';

// ---------- 答案 ----------
const num = (value, extra = {}) => ({ kind: 'num', value: fix(value), ...extra });
const uniq = (a) => [...new Set(a)];
/** 选择题：正确答案 + 干扰项（去重、去掉和答案相同的），取 n 个打乱 */
function choice(r, value, wrongs, n = 4) {
  value = String(value);
  const ws = uniq(wrongs.map(String)).filter((w) => w !== value);
  return { kind: 'choice', options: r.shuffle([value, ...r.sample(ws, n - 1)]), value };
}
const judge = (ok) => ({ kind: 'choice', options: ['√', '×'], value: ok ? '√' : '×' });
const yesNo = (ok) => ({ kind: 'choice', options: ['是', '不是'], value: ok ? '是' : '不是' });

// ---------- 式子 ----------
/** 系数和字母：co(1) = 'x'，co(3) = '3x' */
const co = (k, v = 'x') => (k === 1 ? v : `${k}${v}`);
/** 未知数大多用 x，偶尔用 y、n、a */
const pickV = (r) => (r.chance(0.8) ? 'x' : r.pick(['y', 'n', 'a']));
/** 把字母换成数，省略的乘号写回来：subst('3(x + 4)', 5) → '3 × (5 + 4)' */
const subst = (e, val, v = 'x') => String(e)
  .replace(new RegExp(`(\\d)${v}`, 'g'), `$1 × ${v}`)
  .replace(/(\d)\(/g, '$1 × (')
  .replace(new RegExp(v, 'g'), String(val));
/** 算式求值（只用于本文件的一次式）：calc('3(x + 4) - 2x', 5) → 17 */
function calc(e, val = 0, v = 'x') {
  const t = String(e).replace(/\s+/g, '').replace(new RegExp(v, 'g'), 'v');
  let i = 0;
  const atom = () => {
    let k = null;
    if (/\d/.test(t[i])) { let s = ''; while (i < t.length && /[\d.]/.test(t[i])) s += t[i++]; k = Number(s); }
    if (t[i] === 'v') { i++; return (k ?? 1) * val; }
    if (t[i] === '(') { i++; const x = sum(); i++; return (k ?? 1) * x; }
    if (k === null) throw new Error('calc: 看不懂 ' + e);
    return k;
  };
  const term = () => { let x = atom(); while (t[i] === '×' || t[i] === '÷') { const op = t[i++]; const y = atom(); x = op === '×' ? x * y : x / y; } return x; };
  function sum() { let x = term(); while (t[i] === '+' || t[i] === '-') { const op = t[i++]; const y = term(); x = op === '+' ? x + y : x - y; } return x; }
  return fix(sum());
}
const hasV = (e, v) => String(e).includes(v);

// ---------- 讲解 ----------
/** 解方程过程（等号对齐）：rows 里 [左边, 右边] 是一行算式，字符串是下一步的依据，显示成「↓ 依据」 */
function solve(rows) {
  const w = Math.max(...rows.filter(Array.isArray).map(([l]) => String(l).length));
  return { pre: rows.map((row) => (Array.isArray(row) ? `${String(row[0]).padStart(w)} = ${row[1]}` : `  ↓ ${row}`)).join('\n') };
}
/** 检验：把解代回原方程，分别算左边、右边 */
function checkLine(L, R, x, v = 'x') {
  const side = (e) => {
    const s = String(e);
    if (hasV(s, v)) return `${subst(s, x, v)} = ${calc(s, x, v)}`;
    return /[+\-×÷]/.test(s) ? `${s} = ${calc(s, x, v)}` : s;
  };
  return `检验：把 ${v} = ${x} 代入原方程，左边 = ${side(L)}，右边 = ${side(R)}，左边 = 右边 ✓，所以 ${v} = ${x} 是方程的解。`;
}

// ---------- 配图 ----------
const FC = fig.colors;
const BH = 34; // 方块高
const bw = (s) => Math.max(40, 18 + 10.5 * String(s).length);
const isLetter = (s) => /[a-z]/.test(s);
/** 一个方块（左上角 x, y，数字）；gone 表示被拿走（虚线 + 红叉） */
function block(x, y, s, gone = false) {
  const w = bw(s), X = x.toFixed(1), Y = y.toFixed(1);
  if (gone) {
    return `<rect x="${X}" y="${Y}" width="${w}" height="${BH}" rx="6" fill="#fff" stroke="${FC.acc}" stroke-width="2" stroke-dasharray="5 4"/>`
      + fig.text(x + w / 2, y + BH / 2 + 1, s, { size: 18, color: '#b8c0cc' })
      + `<line x1="${(x + 6).toFixed(1)}" y1="${(y + 6).toFixed(1)}" x2="${(x + w - 6).toFixed(1)}" y2="${(y + BH - 6).toFixed(1)}" stroke="${FC.acc}" stroke-width="2.5"/><line x1="${(x + w - 6).toFixed(1)}" y1="${(y + 6).toFixed(1)}" x2="${(x + 6).toFixed(1)}" y2="${(y + BH - 6).toFixed(1)}" stroke="${FC.acc}" stroke-width="2.5"/>`;
  }
  return `<rect x="${X}" y="${Y}" width="${w}" height="${BH}" rx="6" fill="${isLetter(s) ? '#cfe0ff' : FC.fill2}" stroke="${FC.line}" stroke-width="2"/>`
    + fig.text(x + w / 2, y + BH / 2 + 1, s, { size: 18, weight: 'bold' });
}

/**
 * 天平：balance(['x', 'x', '15'], ['42'])
 * 左盘、右盘各是一组方块，方块上写字母、数或式子（'x'、'15'、'36 ÷ 3'）。
 * opts.tilt：0 平衡（默认），-1 左边低，1 右边低；
 * opts.out：被拿走的方块 [['L', 下标], ['R', 下标]]，画成虚线加红叉；opts.caption：图下面一行字。
 */
function balance(left, right, { tilt = 0, out = [], caption = '' } = {}) {
  const W = 600, cx = 300, L = 190, panW = 200, gap = 6;
  const gone = (side, i) => out.some(([s, k]) => s === side && k === i);
  const layout = (items) => {
    const rows = [[]]; let w = 0;
    items.forEach((s, i) => {
      const ww = bw(s);
      if (rows[rows.length - 1].length && w + gap + ww > panW - 8) { rows.push([]); w = 0; }
      const row = rows[rows.length - 1];
      w += (row.length ? gap : 0) + ww; row.push({ s, i, w: ww });
    });
    return rows;
  };
  const sides = [layout(left), layout(right)];
  const nRows = Math.max(...sides.map((x) => x.length));
  const dy = 190 * Math.sin((6 * Math.PI) / 180) * Math.abs(tilt);
  const py = 30 + nRows * (BH + gap) + 22 + dy;
  const H = py + 76 + (caption ? 28 : 0);
  const ends = [[cx - L, py - tilt * dy], [cx + L, py + tilt * dy]];
  let s = `<polygon points="${cx},${py} ${cx - 36},${py + 58} ${cx + 36},${py + 58}" fill="#dfe5ef" stroke="${FC.line}" stroke-width="2.5" stroke-linejoin="round"/>`;
  s += `<rect x="${cx - 70}" y="${py + 58}" width="140" height="10" rx="4" fill="${FC.line}"/>`;
  s += `<line x1="${ends[0][0]}" y1="${ends[0][1].toFixed(1)}" x2="${ends[1][0]}" y2="${ends[1][1].toFixed(1)}" stroke="${FC.line}" stroke-width="7" stroke-linecap="round"/>`;
  s += `<line x1="${cx}" y1="${py}" x2="${(cx + tilt * 40 * Math.sin((6 * Math.PI) / 180)).toFixed(1)}" y2="${py - 40}" stroke="${FC.acc}" stroke-width="3" stroke-linecap="round"/>`;
  s += `<circle cx="${cx}" cy="${py}" r="7" fill="#fff" stroke="${FC.line}" stroke-width="3"/>`;
  sides.forEach((rows, k) => {
    const [ex, ey] = ends[k], side = k ? 'R' : 'L';
    const top = ey - 16;
    s += `<line x1="${ex}" y1="${ey.toFixed(1)}" x2="${ex}" y2="${top.toFixed(1)}" stroke="${FC.line}" stroke-width="4"/>`;
    s += `<rect x="${ex - panW / 2}" y="${(top - 6).toFixed(1)}" width="${panW}" height="7" rx="3" fill="${FC.line}"/>`;
    rows.forEach((row, j) => {
      const rw = row.reduce((a, b) => a + b.w, 0) + gap * (row.length - 1);
      let x = ex - rw / 2;
      const y = top - 6 - (j + 1) * BH - j * gap - 1;
      for (const b of row) { s += block(x, y, b.s, gone(side, b.i)); x += b.w + gap; }
    });
  });
  if (caption) s += fig.text(cx, H - 16, caption, { size: 16, color: FC.text });
  return fig.raw(W, Math.round(H), s);
}

/** 一排方块和符号：strip([['x', 'x'], '+', ['x', 'x', 'x'], '=', ['x', 'x', 'x', 'x', 'x']])；数组是一组（虚线圈起来） */
function strip(items) {
  const gap = 5, y = 14;
  let x = 10, s = '';
  for (const it of items) {
    if (Array.isArray(it)) {
      const x0 = x; x += 7;
      for (const b of it) { s += block(x, y, b); x += bw(b) + gap; }
      x += 2;
      s += `<rect x="${x0}" y="${y - 7}" width="${(x - x0).toFixed(1)}" height="${BH + 14}" rx="10" fill="none" stroke="${FC.dash}" stroke-width="1.5" stroke-dasharray="5 4"/>`;
      x += 8;
    } else if (/^[+\-=×]$/.test(it)) { s += fig.text(x + 12, y + BH / 2 + 1, it, { size: 24, weight: 'bold' }); x += 26; }
    else { s += block(x, y, it); x += bw(it) + 8; }
  }
  return fig.raw(Math.round(x + 8), BH + 30, s);
}

// ======================= 一、用字母表示数 =======================
const ITEMS = [['笔记本', '本'], ['钢笔', '支'], ['面包', '个'], ['足球', '个'], ['毛巾', '条'], ['文具盒', '个']];
S.push(
  {
    id: 'fc-letter-expr', topic: 'fc', grade: 5, term: 1, unit: U1, level: 1, name: '用字母表示数量关系',
    tip: '先用文字说出数量关系，再把数换成字母：比它大就加，比它小就减，几倍就乘，平均分就除',
    lesson: {
      title: '用字母表示数',
      body: [
        '数学里常用字母表示一个**不知道的数**或**会变化的数**，比如 a、b、x、y。',
        '小明今年 a 岁，爸爸比他大 28 岁，爸爸就是 **a + 28** 岁。小明 8 岁时，爸爸 8 + 28 = 36 岁；小明 10 岁时，爸爸 10 + 28 = 38 岁。不管小明几岁，a + 28 都对。',
        '方法：**先用文字说出数量关系**，再把数换成字母。',
        { pre: '有 x 个苹果，吃掉 3 个     剩下 = 原有 - 吃掉     x - 3\n绳子长 x 米，平均剪成 4 段  每段 = 总长 ÷ 段数     x ÷ 4\n每本 a 元，买 5 本          总价 = 单价 × 数量     5a' },
        '数和字母相乘时，乘号可以省略，数写在前面：a × 5 写成 **5a**（下一节细讲）。',
        '字母还能表示两个量之间的**关系**：小明 a 岁，小红 b 岁，小明比小红大 3 岁，可以写成 **a - b = 3**，也可以写成 a = b + 3。',
        '⚠️ 「比 a 大 5」是 a + 5，「比 a 小 5」是 a - 5，不是 5 - a。',
        '⚠️ 「y 是 x 的 3 倍」写成 y = 3x。写成 x = 3y 就成了「x 是 y 的 3 倍」，正好说反了。',
      ],
    },
    gen(r) {
      const [n1, n2] = r.names(2);
      const k = r.int(2, 9), m = r.int(3, 40), K = r.int(22, 35), l = r.pick(['a', 'x', 'n']);
      const [it, mw] = r.pick(ITEMS);
      const t = r.pick([
        () => ({ q: `${n1}今年 ${l} 岁，爸爸比${n1}大 ${K} 岁。爸爸今年多少岁？`, ok: `${l} + ${K}`, bad: [`${l} - ${K}`, `${K}${l}`, `${K} - ${l}`], why: `爸爸的岁数 = ${n1}的岁数 + ${K}，所以是 ${l} + ${K}。`, err: `「比${n1}大」要加，选 ${l} - ${K} 就弄反了。` }),
        () => ({ q: `妈妈今年 ${l} 岁，${n1}比妈妈小 ${K} 岁。${n1}今年多少岁？`, ok: `${l} - ${K}`, bad: [`${l} + ${K}`, `${K} - ${l}`, `${l} ÷ ${K}`], why: `${n1}的岁数 = 妈妈的岁数 - ${K}，所以是 ${l} - ${K}。`, err: `${K} - ${l} 把减的顺序弄反了：是从妈妈的岁数里减去 ${K}。` }),
        () => ({ q: `每${mw}${it} a 元，${n1}买了 ${k} ${mw}，一共要付多少元？`, ok: `${k}a`, bad: [`a + ${k}`, `a ÷ ${k}`, `${k} ÷ a`], why: `总价 = 单价 × 数量 = a × ${k}，乘号省略、数写在前面，写成 ${k}a。`, err: `a + ${k} 是把钱数和${mw}数加在一起，没有意义。` }),
        () => { const M = r.pick([50, 100]); return { q: `每${mw}${it} a 元，${n1}买了 ${k} ${mw}，付了 ${M} 元。应找回多少元？`, ok: `${M} - ${k}a`, bad: [`${k}a - ${M}`, `${M} - a`, `${M} - ${k} - a`], why: `花的钱是 ${k}a 元，找回的钱 = 付的钱 - 花的钱 = ${M} - ${k}a。`, err: `${M} - a 只减了 1 ${mw}的钱；${k}a - ${M} 把顺序弄反了。` }; },
        () => ({ q: `一根绳子长 ${l} 米，平均剪成 ${k} 段，每段长多少米？`, ok: `${l} ÷ ${k}`, bad: [`${k} ÷ ${l}`, `${k}${l}`, `${l} - ${k}`], why: `平均分用除法：每段长 = 总长 ÷ 段数 = ${l} ÷ ${k}。`, err: `${k} ÷ ${l} 把被除数和除数弄反了。` }),
        () => ({ q: `盘子里有 ${l} 个桃，吃掉了 ${k} 个，还剩多少个？`, ok: `${l} - ${k}`, bad: [`${k} - ${l}`, `${l} + ${k}`, `${k}${l}`], why: `剩下的 = 原有的 - 吃掉的 = ${l} - ${k}。`, err: `${k} - ${l} 把顺序弄反了，是从 ${l} 个里拿走 ${k} 个。` }),
        () => ({ q: `${n1}有 ${l} 张邮票，${n2}的邮票是${n1}的 ${k} 倍。${n2}有多少张？`, ok: `${k}${l}`, bad: [`${l} + ${k}`, `${l} ÷ ${k}`, `${k} + ${l}`], why: `求一个数的 ${k} 倍用乘法：${l} × ${k}，写成 ${k}${l}。`, err: `「${k} 倍」不是「多 ${k}」，不能用加法。` }),
        () => ({ q: `一个数是 ${l}，比它的 ${k} 倍多 ${m} 的数是多少？`, ok: `${k}${l} + ${m}`, bad: [`${k}${l} - ${m}`, `${k}(${l} + ${m})`, `${l} + ${k} + ${m}`], why: `先求它的 ${k} 倍：${k}${l}；再多 ${m}，就加上 ${m}：${k}${l} + ${m}。`, err: `${k}(${l} + ${m}) 是先加 ${m} 再乘 ${k}，先后顺序不对。` }),
        () => ({ q: `梨有 ${l} 千克，苹果比梨的 ${k} 倍少 ${m} 千克。苹果有多少千克？`, ok: `${k}${l} - ${m}`, bad: [`${m} - ${k}${l}`, `${k}${l} + ${m}`, `${k}(${l} - ${m})`], why: `梨的 ${k} 倍是 ${k}${l}，少 ${m} 就再减去 ${m}：${k}${l} - ${m}。`, err: `${m} - ${k}${l} 把顺序弄反了，是从 ${k}${l} 里减去 ${m}。` }),
        () => { const V = r.int(8, 18) * 5; return { q: `一辆汽车每小时行 ${V} 千米，t 小时行多少千米？`, ok: `${V}t`, bad: [`${V} + t`, `${V} ÷ t`, `t ÷ ${V}`], why: `路程 = 速度 × 时间 = ${V} × t，写成 ${V}t。`, err: `开的时间越长，走的路越多，要用乘法，不是加法。` }; },
        () => ({ q: `每排坐 ${l} 人，坐了 ${k} 排，还有 ${m} 人站着。一共有多少人？`, ok: `${k}${l} + ${m}`, bad: [`${k}${l} - ${m}`, `${k}(${l} + ${m})`, `${l} + ${k} + ${m}`], why: `坐着的有 ${k} 排，是 ${k}${l} 人；再加上站着的 ${m} 人：${k}${l} + ${m}。`, err: `${l} + ${k} + ${m} 把「${k} 排」当成了 ${k} 个人。` }),
        () => ({ q: `${n1}有 a 本书，${n2}有 b 本书。两人一共有多少本？`, ok: 'a + b', bad: ['ab', 'a - b', '2a'], why: '合起来用加法：a + b。', err: 'ab 表示 a × b，不是相加。' }),
        () => { const d = r.int(1, 6); return { q: `${n1}今年 a 岁，${n2}今年 b 岁，${n1}比${n2}大 ${d} 岁。下面哪个式子表示这个关系？`, ok: `a - b = ${d}`, bad: [`b - a = ${d}`, `a + b = ${d}`, `a + ${d} = b`], why: `大的岁数 - 小的岁数 = 相差的岁数：a - b = ${d}（也可以写成 a = b + ${d}）。`, err: `a + ${d} = b 的意思是${n2}比${n1}大，正好说反了。` }; },
        () => ({ q: `苹果有 x 千克，梨有 y 千克，梨的重量是苹果的 ${k} 倍。下面哪个式子表示这个关系？`, ok: `y = ${k}x`, bad: [`x = ${k}y`, `y = x + ${k}`, `y = x ÷ ${k}`], why: `梨的重量 = 苹果的重量 × ${k}：y = ${k}x。`, err: `x = ${k}y 的意思是苹果是梨的 ${k} 倍，正好说反了。` }),
        () => { const M = r.int(30, 99); return { q: `${n1}和${n2}一共有 ${M} 张卡片，${n1}有 a 张，${n2}有 b 张。下面哪个式子表示这个关系？`, ok: `a + b = ${M}`, bad: [`a - b = ${M}`, `ab = ${M}`, `a = ${M} + b`], why: `两人的张数合起来是 ${M}：a + b = ${M}。`, err: `a = ${M} + b 说${n1}一个人比总数还多，不对。` }; },
        () => r.pick([
          { q: '用 s 表示路程，v 表示速度，t 表示时间。「路程 = 速度 × 时间」用字母写成：', ok: 's = vt', bad: ['s = v + t', 'v = st', 's = v ÷ t'], why: '速度 × 时间写成 vt，所以 s = vt。', err: 'v = st 把路程和速度的位置弄反了。' },
          { q: '用 c 表示总价，a 表示单价，n 表示数量。「总价 = 单价 × 数量」用字母写成：', ok: 'c = an', bad: ['c = a + n', 'a = cn', 'c = a ÷ n'], why: '单价 × 数量写成 an，所以 c = an。', err: 'a = cn 把总价和单价的位置弄反了。' },
        ]),
      ])();
      return { q: `${t.q}\n{0}`, answer: [choice(r, t.ok, t.bad)], steps: [t.why, t.err, `所以选 ${t.ok}。`], hint: '先用文字说出数量关系，再把数换成字母' };
    },
  },
  {
    id: 'fc-letter-times', topic: 'fc', grade: 5, term: 1, unit: U1, level: 1, name: '乘号的省略写法',
    tip: '数和字母、字母和字母相乘，乘号可以省略，数写在前面；a × a 写成 a²；数和数相乘不能省略',
    lesson: {
      title: '乘号的省略写法',
      body: [
        '含有字母的式子里，乘号可以省略不写，这样更简便：',
        { pre: '数 × 字母       5 × a  写成 5a\n字母 × 数       a × 5  写成 5a（数写在前面）\n字母 × 字母     a × b  写成 ab\n同一个字母相乘  a × a  写成 a²' },
        'a² 读作「a 的平方」，表示**两个 a 相乘**。',
        '1 和字母相乘，1 也省略不写：1 × x 写成 **x**。所以 x 就是 1 个 x。',
        '读式子的时候，要把省略的乘号「看出来」：3x 就是 3 × x，4ab 就是 4 × a × b。',
        '⚠️ 数和数相乘，乘号**不能省略**：5 × 6 不能写成 56，56 是五十六。',
        '⚠️ 2a 和 a² 不一样：2a = a + a（两个 a 相加），a² = a × a（两个 a 相乘）。a = 5 时，2a = 10，a² = 25。',
      ],
    },
    gen(r) {
      const [l, l2] = r.sample(['a', 'b', 'c', 'm', 'n', 'x', 'y'], 2).sort();
      const k = r.int(2, 12), p = r.int(2, 9), q = r.int(2, 9), c = r.int(3, 5), v = r.int(3, 12);
      const ch = (stem, ok, bad, why) => ({ q: `${stem}{0}`, a: [choice(r, ok, bad, bad.length + 1)], why, end: `所以选 ${ok}。` });
      const jd = (stmt, ok, why) => ({ q: `判断：${stmt}　{0}`, a: [judge(ok)], why, end: ok ? '这句话是对的，打 √。' : '这句话是错的，打 ×。' });
      const t = r.pick([
        () => ch(`${k} × ${l} 可以写成`, `${k}${l}`, [`${l}${k}`, `${k} + ${l}`], `数和字母相乘，乘号可以省略，数写在字母前面：${k}${l}。`),
        () => ch(`${l} × ${k} 可以写成`, `${k}${l}`, [`${l}${k}`, `${l} + ${k}`], `省略乘号时，数要写在字母前面：${l} × ${k} 写成 ${k}${l}，不写成 ${l}${k}。`),
        () => ch(`${l} × ${l} 可以写成`, `${l}²`, [`2${l}`, `${l} + 2`], `两个相同的字母相乘，写成 ${l}²，读作「${l} 的平方」。2${l} 是 ${l} + ${l}，不是 ${l} × ${l}。`),
        () => ch(`${l} + ${l} 可以写成`, `2${l}`, [`${l}²`, `${l}2`], `2 个 ${l} 相加是 2${l}。${l}² 是 ${l} × ${l}，是相乘。`),
        () => ch(`${l} × ${l2} 可以写成`, `${l}${l2}`, [`${l} + ${l2}`, `${l}²`], `字母和字母相乘，乘号可以省略：${l}${l2}。`),
        () => ch(`1 × ${l} 可以写成`, l, [`1${l}`, `1 + ${l}`], `1 和字母相乘，1 省略不写，就写 ${l}。所以 ${l} 就是 1 个 ${l}。`),
        () => ch(`${l} × ${k} × ${l2} 可以写成`, `${k}${l}${l2}`, [`${l}${k}${l2}`, `${k} + ${l}${l2}`], `乘号都省略，数写在最前面：${k}${l}${l2}。`),
        () => ch(`${l} × ${l} × ${k} 可以写成`, `${k}${l}²`, [`${2 * k}${l}`, `${l}²${k}`], `${l} × ${l} 写成 ${l}²，再乘 ${k}，数写在前面：${k}${l}²。`),
        () => ch(`${Array(c).fill(l).join(' + ')} 可以写成`, `${c}${l}`, [`${l}${c}`, `${c} + ${l}`], `${c} 个 ${l} 相加，就是 ${l} × ${c}，写成 ${c}${l}。`),
        () => ch(`${k}${l} 表示`, `${k} × ${l}`, [`${k} + ${l}`, `${l} ÷ ${k}`], `${k}${l} 是 ${k} × ${l} 省略了乘号。`),
        () => ch(`${l}² 表示`, `${l} × ${l}`, [`${l} × 2`, `${l} + 2`], `${l}² 是两个 ${l} 相乘：${l} × ${l}。`),
        () => jd(`${p} × ${q} 可以写成 ${p}${q}。`, false, `数和数相乘，乘号不能省略。${p}${q} 是一个两位数，而 ${p} × ${q} = ${p * q}。`),
        () => jd(`${l} × ${k} 可以写成 ${l}${k}。`, false, `数要写在字母前面，应该写成 ${k}${l}。`),
        () => jd(`${k} × ${l} 可以写成 ${k}${l}。`, true, `数和字母相乘，乘号可以省略，数写在前面：${k}${l}。`),
        () => jd(`${l}² 和 2${l} 表示的意思一样。`, false, `${l}² = ${l} × ${l}，2${l} = ${l} + ${l}。比如 ${l} = ${v} 时，${l}² = ${v * v}，2${l} = ${2 * v}，不一样。`),
        () => ({ q: `${p} × ${l} × ${q} = {0}${l}`, a: [num(p * q)], why: `数和数先乘：${p} × ${q} = ${p * q}，再省略乘号，写成 ${p * q}${l}。`, end: `所以填 ${p * q}。` }),
        () => ({ q: `当 ${l} = ${v} 时，${l}² = {0}，2${l} = {1}`, a: [num(v * v), num(2 * v)], why: `${l}² = ${l} × ${l} = ${v} × ${v} = ${v * v}；2${l} = 2 × ${l} = 2 × ${v} = ${2 * v}。可见 ${l}² 和 2${l} 不一样。`, end: `所以依次填 ${v * v}、${2 * v}。` }),
      ])();
      return { q: t.q, answer: t.a, steps: [t.why, t.end], hint: '先把省略的乘号写回来，再看看对不对' };
    },
  },
  {
    id: 'fc-letter-eval', topic: 'fc', grade: 5, term: 1, unit: U1, level: 1, name: '含字母的式子求值',
    tip: '把字母换成给的数，省略的乘号要写回来，再按运算顺序算',
    lesson: {
      title: '含字母的式子求值',
      body: [
        '一个含字母的式子，字母是几知道了，式子的值就能算出来。',
        '方法：①把字母换成数；②**省略的乘号要写回来**；③按运算顺序算：先乘除、后加减，有括号先算括号里的。',
        { pre: '当 x = 6 时：\n3x + 7 = 3 × 6 + 7\n       = 18 + 7\n       = 25' },
        { pre: '当 x = 6 时：\n4(x + 5) = 4 × (6 + 5)\n         = 4 × 11\n         = 44' },
        '字母是 a、b 两个时也一样，各换各的：a = 5、b = 3 时，2a + 4b = 2 × 5 + 4 × 3 = 10 + 12 = 22。',
        '⚠️ 3x 不是 36！x = 6 时，3x 是 3 × 6 = 18，不能把 3 和 6 拼在一起。',
        '⚠️ x² 是 x × x：x = 6 时，x² = 6 × 6 = 36，不是 6 × 2 = 12。',
      ],
    },
    gen(r) {
      const v = r.pick(['x', 'x', 'x', 'a', 'n', 'y']);
      const x = r.int(2, 15), k = r.int(2, 9);
      const glue = `注意：${k}${v} 是 ${k} × ${v}，不能把 ${k} 和 ${v} 的值拼在一起写。`;
      const t = r.pick([
        () => { const b = r.int(1, 50); return { e: `${k}${v} + ${b}`, s: `${k} × ${x} + ${b}`, m: `${k * x} + ${b}`, val: k * x + b, warn: glue }; },
        () => { const b = r.int(1, k * x - 1); return { e: `${k}${v} - ${b}`, s: `${k} × ${x} - ${b}`, m: `${k * x} - ${b}`, val: k * x - b, warn: glue }; },
        () => { const b = k * x + r.int(1, 40); return { e: `${b} - ${k}${v}`, s: `${b} - ${k} × ${x}`, m: `${b} - ${k * x}`, val: b - k * x, warn: '先算乘法，再算减法。' }; },
        () => { const b = r.int(1, 20); return { e: `${k}(${v} + ${b})`, s: `${k} × (${x} + ${b})`, m: `${k} × ${x + b}`, val: k * (x + b), warn: `有括号，先算括号里的 ${x} + ${b}。` }; },
        () => { const q = r.int(2, 15), b = r.int(1, 30), X = k * q; return { X, e: `${v} ÷ ${k} + ${b}`, s: `${X} ÷ ${k} + ${b}`, m: `${q} + ${b}`, val: q + b, warn: '先算除法，再算加法。' }; },
        () => { const b = r.int(1, 30); return { e: `${v}² + ${b}`, s: `${x} × ${x} + ${b}`, m: `${x * x} + ${b}`, val: x * x + b, warn: `注意：${v}² 是 ${x} × ${x}，不是 ${x} × 2。` }; },
        () => { const X = r.int(4, 12), kk = r.int(1, X - 1); return { X, e: `${v}² - ${co(kk, v)}`, s: `${X} × ${X} - ${kk === 1 ? X : `${kk} × ${X}`}`, m: `${X * X} - ${kk * X}`, val: X * X - kk * X, warn: `注意：${v}² 是 ${X} × ${X}，不是 ${X} × 2。` }; },
        () => {
          const A = r.int(2, 15), B = r.int(2, 15), p = r.int(2, 6), q = r.int(2, 6);
          return r.pick([
            { A, B, e: `${p}a + ${q}b`, s: `${p} × ${A} + ${q} × ${B}`, m: `${p * A} + ${q * B}`, val: p * A + q * B, warn: '两个字母各换各的数，别换错。' },
            { A, B, e: 'ab', s: `${A} × ${B}`, val: A * B, warn: `ab 是 a × b，不是 a + b。` },
            { A, B, e: `${p}(a + b)`, s: `${p} × (${A} + ${B})`, m: `${p} × ${A + B}`, val: p * (A + B), warn: '有括号，先算括号里的。' },
          ]);
        },
      ])();
      const who = t.A ? `a = ${t.A}，b = ${t.B}` : `${v} = ${t.X ?? x}`;
      const pad = ' '.repeat(t.e.length);
      const lines = [`${t.e} = ${t.s}`, ...(t.m ? [`${pad} = ${t.m}`] : []), `${pad} = ${t.val}`];
      return {
        q: `当 ${who} 时，${t.e} 的值是{0}`,
        answer: [num(t.val)],
        steps: [`把 ${who} 代入，省略的乘号要写回来，再按运算顺序算：`, { pre: lines.join('\n') }, t.warn],
        hint: '把字母换成数，省略的乘号要写回来',
      };
    },
  },
  {
    id: 'fc-letter-formula', topic: 'fc', grade: 5, term: 1, unit: U1, level: 1, name: '用字母表示公式',
    tip: '长方形 C = 2(a + b)、S = ab；正方形 C = 4a、S = a²；路程 s = vt；总价 c = an',
    lesson: {
      title: '用字母表示公式',
      body: [
        '学过的公式也能用字母写，又短又好记。长方形的长用 a、宽用 b，周长用 C、面积用 S：',
        { fig: fig.poly([[0, 0], [1.7, 0], [1.7, 1], [0, 1]], { edgeLabels: ['a（长）', 'b（宽）'], W: 320, H: 200 }) },
        { pre: '长方形周长  C = 2(a + b)\n长方形面积  S = ab\n正方形周长  C = 4a      （a 是边长）\n正方形面积  S = a²\n路程 = 速度 × 时间     s = vt\n总价 = 单价 × 数量     c = an' },
        '用公式求值：把字母换成数，省略的乘号写回来，再计算。',
        { pre: '长方形 a = 12 厘米，b = 8 厘米\nC = 2(a + b) = 2 × (12 + 8) = 40（厘米）\nS = ab = 12 × 8 = 96（平方厘米）' },
        '⚠️ 2(a + b) 是 2 × (a + b)：先算括号里的 a + b，再乘 2。写成 2a + b 就少算了一条宽。',
        '⚠️ 正方形的面积是 a²（a × a），周长是 4a（a × 4），别弄混。',
        '⚠️ 周长的单位是「厘米」，面积的单位是「平方厘米」。',
      ],
    },
    gen(r) {
      const [L, A2] = r.pick([['厘米', '平方厘米'], ['米', '平方米'], ['分米', '平方分米']]);
      const t = r.pick([
        () => { const A = r.int(6, 30), B = r.int(2, A - 1), C = 2 * (A + B); return { intro: '长方形的长是 a，宽是 b，周长是 C。周长公式用字母写成 C =', ok: '2(a + b)', bad: ['ab', '2a + b', 'a + b'], given: '长方形的周长公式是 C = 2(a + b)，a 是长，b 是宽', ask: `当 a = ${A} ${L}，b = ${B} ${L}时，C = {k} ${L}`, val: C, why: '长方形的周长 = (长 + 宽) × 2，用字母写成 C = 2(a + b)。选 2a + b 是忘了宽也有两条。', calc: `C = 2 × (${A} + ${B}) = 2 × ${A + B} = ${C}（${L}）` }; },
        () => { const A = r.int(4, 25), B = r.int(2, Math.min(15, A - 1)), V = A * B; return { intro: '长方形的长是 a，宽是 b，面积是 S。面积公式用字母写成 S =', ok: 'ab', bad: ['2(a + b)', 'a + b', '2ab'], given: '长方形的面积公式是 S = ab，a 是长，b 是宽', ask: `当 a = ${A} ${L}，b = ${B} ${L}时，S = {k} ${A2}`, val: V, why: '长方形的面积 = 长 × 宽，a × b 写成 ab。2(a + b) 是周长公式。', calc: `S = ${A} × ${B} = ${V}（${A2}）` }; },
        () => { const A = r.int(3, 40); return { intro: '正方形的边长是 a，周长是 C。周长公式用字母写成 C =', ok: '4a', bad: ['a²', 'a + 4', '2a'], given: '正方形的周长公式是 C = 4a，a 是边长', ask: `当 a = ${A} ${L}时，C = {k} ${L}`, val: 4 * A, why: '正方形的周长 = 边长 × 4，a × 4 写成 4a。a² 是面积公式。', calc: `C = 4 × ${A} = ${4 * A}（${L}）` }; },
        () => { const A = r.int(2, 15); return { intro: '正方形的边长是 a，面积是 S。面积公式用字母写成 S =', ok: 'a²', bad: ['4a', '2a', 'a + a'], given: '正方形的面积公式是 S = a²，a 是边长', ask: `当 a = ${A} ${L}时，S = {k} ${A2}`, val: A * A, why: '正方形的面积 = 边长 × 边长 = a × a，写成 a²。4a 是周长公式。', calc: `S = ${A} × ${A} = ${A * A}（${A2}）` }; },
        () => { const V = r.int(8, 18) * 5, T = r.int(2, 8); return { intro: '汽车的速度是 v 千米/时，行驶的时间是 t 小时，路程是 s 千米。路程公式用字母写成 s =', ok: 'vt', bad: ['v + t', 'v ÷ t', 't ÷ v'], given: '路程公式是 s = vt，v 是速度，t 是时间', ask: `当 v = ${V}，t = ${T} 时，s = {k} 千米`, val: V * T, why: '路程 = 速度 × 时间，v × t 写成 vt。', calc: `s = ${V} × ${T} = ${V * T}（千米）` }; },
        () => { const A = r.int(3, 25), N = r.int(2, 12); return { intro: '每件衣服 a 元，买了 n 件，一共花了 c 元。总价公式用字母写成 c =', ok: 'an', bad: ['a + n', 'a ÷ n', 'n ÷ a'], given: '总价公式是 c = an，a 是单价，n 是数量', ask: `当 a = ${A}，n = ${N} 时，c = {k} 元`, val: A * N, why: '总价 = 单价 × 数量，a × n 写成 an。', calc: `c = ${A} × ${N} = ${A * N}（元）` }; },
      ])();
      if (r.chance(0.6)) {
        return {
          q: `${t.intro} {0}\n${t.ask.replace('{k}', '{1}')}`,
          answer: [choice(r, t.ok, t.bad), num(t.val)],
          steps: [t.why, `把数代入公式：${t.calc}。`, `所以依次填 ${t.ok}、${t.val}。`],
          hint: '先用文字说出公式，再换成字母',
        };
      }
      return {
        q: `${t.given}。\n${t.ask.replace('{k}', '{0}')}`,
        answer: [num(t.val)],
        steps: ['把字母换成数，省略的乘号写回来，再计算：', `${t.calc}。`],
        hint: '把字母换成数，省略的乘号要写回来',
      };
    },
  },
  {
    id: 'fc-letter-like', topic: 'fc', grade: 5, term: 1, unit: U1, level: 1, name: '合并同类项',
    tip: '3x + 5x 就是 3 个 x 加 5 个 x，等于 8x；x 就是 1x；只有数的项和含 x 的项不能合并',
    lesson: {
      title: '合并同类项',
      body: [
        '把 x 想成一个盒子：2x 是 2 个盒子，3x 是 3 个盒子。2 个盒子加 3 个盒子是 5 个盒子：',
        { fig: strip([['x', 'x'], '+', ['x', 'x', 'x'], '=', ['x', 'x', 'x', 'x', 'x']]) },
        '所以 **2x + 3x = 5x**。合并时，把字母前面的数相加减，**字母不变**：',
        { pre: '3x + 5x = (3 + 5)x = 8x\n9x - 4x = (9 - 4)x = 5x\n x + 6x = (1 + 6)x = 7x' },
        '像 3x 和 5x 这样字母一样的项，叫**同类项**。只有数的项（像 5、12）是另一类，数和数合并：',
        { pre: '3x + 5 + 2x + 4\n= 3x + 2x + 5 + 4\n= 5x + 9' },
        '⚠️ x 就是 1x：x + 6x = 7x，不是 6x；7x - x = 6x，不是 7。',
        '⚠️ 3x + 5 不能合并成 8x：3 个盒子加 5 颗糖，还是 3 个盒子和 5 颗糖。',
        '⚠️ 4x + 2x = 6x，不是 6x²：合并时字母不变。',
      ],
    },
    gen(r) {
      const v = r.pick(['x', 'x', 'x', 'a', 'y', 'n']);
      const a = r.int(2, 15), b = r.int(2, 12);
      const t = r.pick([
        () => ({ q: `${a}${v} + ${b}${v} = {0}${v}`, ans: [a + b], why: `${a} 个 ${v} 加 ${b} 个 ${v}，一共 ${a + b} 个 ${v}：(${a} + ${b})${v} = ${a + b}${v}。` }),
        () => { const A = r.int(6, 20), B = r.int(2, A - 2); return { q: `${A}${v} - ${B}${v} = {0}${v}`, ans: [A - B], why: `${A} 个 ${v} 去掉 ${B} 个 ${v}，还剩 ${A - B} 个 ${v}：(${A} - ${B})${v} = ${A - B}${v}。` }; },
        () => r.pick([
          { q: `${v} + ${a}${v} = {0}${v}`, ans: [a + 1], why: `${v} 就是 1${v}：(1 + ${a})${v} = ${a + 1}${v}。单独的 ${v} 也算 1 个，别漏掉。` },
          { q: `${a}${v} + ${v} = {0}${v}`, ans: [a + 1], why: `${v} 就是 1${v}：(${a} + 1)${v} = ${a + 1}${v}。单独的 ${v} 也算 1 个，别漏掉。` },
          { q: `${a + 2}${v} - ${v} = {0}${v}`, ans: [a + 1], why: `${v} 就是 1${v}：(${a + 2} - 1)${v} = ${a + 1}${v}。` },
        ]),
        () => { const c = r.int(2, a + b - 2); return { q: `${a}${v} + ${b}${v} - ${c}${v} = {0}${v}`, ans: [a + b - c], why: `把 ${v} 前面的数从左往右算：(${a} + ${b} - ${c})${v} = ${a + b - c}${v}。` }; },
        () => { const m = r.int(2, 40); return { q: `${a}${v} + ${m} + ${b}${v} = {0}${v} + {1}`, ans: [a + b, m], why: `含 ${v} 的项合并：${a}${v} + ${b}${v} = ${a + b}${v}；${m} 没有别的数和它合并，照抄。结果是 ${a + b}${v} + ${m}。` }; },
        () => { const m = r.int(10, 50), n = r.int(2, m - 2); return { q: `${a}${v} + ${m} + ${b}${v} - ${n} = {0}${v} + {1}`, ans: [a + b, m - n], why: `含 ${v} 的项合并：${a}${v} + ${b}${v} = ${a + b}${v}；数合并：${m} - ${n} = ${m - n}。结果是 ${a + b}${v} + ${m - n}。` }; },
        () => { const A = r.int(6, 20), B = r.int(2, A - 2), m = r.int(2, 40); return { q: `${A}${v} + ${m} - ${B}${v} = {0}${v} + {1}`, ans: [A - B, m], why: `减号跟着后面的 ${B}${v} 走：${A}${v} - ${B}${v} = ${A - B}${v}；${m} 照抄。结果是 ${A - B}${v} + ${m}。` }; },
        () => { const m = r.int(2, 30), n = r.int(2, 30); return { q: `${m} + ${a}${v} + ${n} + ${b}${v} = {0}${v} + {1}`, ans: [a + b, m + n], why: `含 ${v} 的项合并：${a}${v} + ${b}${v} = ${a + b}${v}；数合并：${m} + ${n} = ${m + n}。习惯把含 ${v} 的项写在前面：${a + b}${v} + ${m + n}。` }; },
        () => {
          const m = r.int(2, 9);
          return r.pick([
            { stmt: `${a}${v} + ${m} = ${a + m}${v}`, ok: false, why: `${a}${v} 含有 ${v}，${m} 只是一个数，不能合并。就像 ${a} 个盒子加 ${m} 颗糖，不能说成 ${a + m} 个盒子。` },
            { stmt: `${a}${v} + ${b}${v} = ${a + b}${v}²`, ok: false, why: `合并时字母不变：${a}${v} + ${b}${v} = ${a + b}${v}，不会变成 ${v}²。` },
            { stmt: `${a + 1}${v} - ${v} = ${a + 1}`, ok: false, why: `${v} 是 1${v}：${a + 1}${v} - ${v} = ${a}${v}，字母不能丢。` },
            { stmt: `${a}${v} + ${b}${v} = ${a + b}${v}`, ok: true, why: `${a} 个 ${v} 加 ${b} 个 ${v} 是 ${a + b} 个 ${v}。` },
            { stmt: `${a + 1}${v} - ${v} = ${a}${v}`, ok: true, why: `${v} 就是 1${v}：(${a + 1} - 1)${v} = ${a}${v}。` },
            { stmt: `${a}x + ${b}y = ${a + b}xy`, ok: false, why: `${a}x 和 ${b}y 的字母不一样，不是同类项，不能合并。` },
          ]);
        },
      ])();
      if (t.stmt) return { q: `判断：${t.stmt}　{0}`, answer: [judge(t.ok)], steps: [t.why, t.ok ? '这句话是对的，打 √。' : '这句话是错的，打 ×。'], hint: '想成盒子：几个盒子加几个盒子？数能和盒子合并吗？' };
      return { q: t.q, answer: t.ans.map((n) => num(n)), steps: [t.why, `所以填 ${t.ans.join('、')}。`], hint: '想成盒子：几个盒子加几个盒子？' };
    },
  },
);

// ======================= 二、等式与方程 =======================
const KIND3 = ['方程', '是等式，但不是方程', '不是等式'];
S.push(
  {
    id: 'fc-eq-what', topic: 'fc', grade: 5, term: 1, unit: U2, level: 1, name: '等式和方程',
    tip: '有等号、两边相等的式子是等式；含有未知数的等式才是方程',
    lesson: {
      title: '等式和方程',
      body: [
        '用等号「=」把两边连起来、表示两边**相等**的式子，叫**等式**。比如 25 + 18 = 43。',
        '等式就像一架平衡的天平：左盘和右盘一样重。',
        { fig: balance(['25', '18'], ['43']) },
        '如果左盘放一个不知道多重的盒子 x，再放 18 克砝码，右盘放 43 克，天平也平衡，就能写成 x + 18 = 43。',
        { fig: balance(['x', '18'], ['43']) },
        '像 x + 18 = 43 这样**含有未知数的等式**，叫做**方程**。',
        { pre: '25 + 18 = 43   是等式，没有未知数，不是方程\nx + 18 = 43    是等式，含有未知数，是方程\nx + 18         没有等号，不是等式\n3x > 20        是大于号，不是等式' },
        '判断方程看两点：①有没有等号（是不是等式）；②有没有未知数。两点都有才是方程。',
        '所以：**方程一定是等式，等式不一定是方程**。',
        '⚠️ 只看有没有 x 不够，3x + 5 有 x 但没有等号，不是方程。',
      ],
    },
    gen(r) {
      const v = pickV(r);
      const a = r.int(2, 9), b = r.int(2, 40), c = r.int(10, 90), x = r.int(2, 20);
      const EQ = [`${a}${v} + ${b} = ${a * x + b}`, `${v} - ${b} = ${c}`, `${a}${v} = ${a * x}`, `${v} ÷ ${a} = ${x}`, `${c + b} - ${v} = ${c}`, `${a + 2}${v} = ${v} + ${(a + 1) * x}`, `x + y = ${c}`];
      const EQN = [`${b} + ${c} = ${b + c}`, `${a} × ${x} = ${a * x}`, `${a * x} ÷ ${a} = ${x}`, `${b + c} - ${b} = ${c}`];
      const NOT = [`${a}${v} + ${b}`, `${a}${v} > ${c}`, `${v} - ${b} < ${c}`, `${b} + ${c}`, `${b + c} > ${b}`];
      const why = (s) => {
        const hasEq = s.includes('='), hasX = /[a-z]/.test(s);
        if (!hasEq) return [`${s}：${/[<>]/.test(s) ? '用的是「>」或「<」，不是等号' : '没有等号'}，不是等式，当然也不是方程。`, '不是等式'];
        if (!hasX) return [`${s}：有等号，左右两边相等，是等式；但是没有未知数，所以不是方程。`, '是等式，但不是方程'];
        return [`${s}：有等号，是等式；又含有未知数，所以是方程。`, '方程'];
      };
      const kind = r.int(0, 2);
      if (kind === 0) {
        const s = r.pick([...EQ, ...EQ, ...EQN, ...NOT]);
        const [w, k] = why(s);
        return { q: `${s}\n这个式子是{0}`, answer: [{ kind: 'choice', options: KIND3, value: k }], steps: ['先看有没有等号，再看有没有未知数。', w, `所以选「${k}」。`], hint: '有没有等号？有没有未知数？' };
      }
      if (kind === 1) {
        const t = r.pick([
          { s: '方程一定是等式。', ok: true, w: '方程是含有未知数的等式，所以方程一定是等式。' },
          { s: '等式一定是方程。', ok: false, w: `等式不一定含有未知数，比如 ${b} + ${c} = ${b + c} 是等式，但不是方程。` },
          { s: '含有未知数的式子叫做方程。', ok: false, w: `还必须是等式才行。比如 ${a}${v} + ${b} 含有未知数，但没有等号，不是方程。` },
          { s: `${v} = ${x} 是方程。`, ok: true, w: `${v} = ${x} 有等号，也含有未知数 ${v}，是方程（最简单的方程）。` },
          { s: `${a}${v} + ${b} 是方程。`, ok: false, w: `${a}${v} + ${b} 没有等号，不是等式，所以不是方程。` },
          { s: `${b} + ${c} = ${b + c} 是方程。`, ok: false, w: `${b} + ${c} = ${b + c} 是等式，但没有未知数，不是方程。` },
          { s: '方程里的未知数只能用 x 表示。', ok: false, w: '未知数也可以用 y、a、n 等别的字母表示。' },
          { s: `${a}${v} > ${c} 是方程。`, ok: false, w: `${a}${v} > ${c} 用的是「>」，不是等式，所以不是方程。` },
          { s: `${c + b} - ${v} = ${c} 是方程。`, ok: true, w: `有等号，也含有未知数 ${v}，是方程。` },
        ]);
        return { q: `判断：${t.s}　{0}`, answer: [judge(t.ok)], steps: ['方程要同时满足两点：①是等式（有等号）；②含有未知数。', t.w, t.ok ? '这句话是对的，打 √。' : '这句话是错的，打 ×。'], hint: '方程 = 有等号 + 有未知数' };
      }
      const ok = r.pick(EQ);
      const wrongs = [r.pick(EQN), ...r.sample(NOT, 2)];
      return {
        q: '下面哪个式子是方程？\n{0}',
        answer: [choice(r, ok, wrongs)],
        steps: ['方程要同时满足：有等号，含有未知数。', ...wrongs.map((s) => why(s)[0]), `${ok}：有等号，含有未知数，是方程。所以选 ${ok}。`],
        hint: '有没有等号？有没有未知数？',
      };
    },
  },
  {
    id: 'fc-eq-balance', topic: 'fc', grade: 5, term: 1, unit: U2, level: 1, name: '看天平列方程',
    tip: '天平平衡：左盘的总重量 = 右盘的总重量；几个同样的盒子写成几x',
    lesson: {
      title: '看天平列方程',
      body: [
        '天平平衡，说明**左盘的总重量 = 右盘的总重量**。把两边的重量各写成一个式子，中间用等号连起来，就是方程。',
        { fig: balance(['x', 'x', 'x', '20'], ['80']) },
        '左盘：3 个同样的盒子（每个 x 克）和 20 克砝码，一共 3x + 20 克；右盘：80 克。所以：',
        { pre: '3x + 20 = 80' },
        '⚠️ 3 个盒子是 x + x + x = 3x，不是 x + 3。',
        '两边都有盒子时，两边都要写上：',
        { fig: balance(['x', 'x', 'x', '10'], ['x', '50']) },
        { pre: '3x + 10 = x + 50' },
        '想一想：两边各拿走一个盒子，天平还平衡吗？后面就会学到这个道理。',
      ],
    },
    gen(r) {
      const W5 = (lo, hi) => r.int(lo / 5, hi / 5) * 5;
      const X = (k) => Array(k).fill('x');
      const t = r.pick([
        () => { const a = W5(10, 60), x = W5(10, 90), b = x + a; return { L: ['x', `${a}`], R: [`${b}`], ok: `x + ${a} = ${b}`, bad: [`x = ${a} + ${b}`, `x - ${a} = ${b}`, `${a} - x = ${b}`], x, eqWhy: `左盘是 x + ${a}，右盘是 ${b}`, xWhy: `两边同时拿走 ${a} 克，天平还平衡：x = ${b} - ${a} = ${x}。` }; },
        () => { const k = r.int(2, 4), x = W5(10, 60), b = k * x; return { L: X(k), R: [`${b}`], ok: `${k}x = ${b}`, bad: [`x + ${k} = ${b}`, `${b}x = ${k}`, `x = ${b} × ${k}`], x, eqWhy: `左盘 ${k} 个盒子是 ${k}x，右盘是 ${b}`, xWhy: `${b} 克平均分给 ${k} 个盒子：x = ${b} ÷ ${k} = ${x}。` }; },
        () => { const k = r.int(2, 3), x = W5(10, 50), a = W5(10, 40), b = k * x + a; return { L: [...X(k), `${a}`], R: [`${b}`], ok: `${k}x + ${a} = ${b}`, bad: [`${k}x = ${a} + ${b}`, `x + ${k} + ${a} = ${b}`, `${k}(x + ${a}) = ${b}`], x, eqWhy: `左盘是 ${k} 个盒子和 ${a} 克，一共 ${k}x + ${a}；右盘是 ${b}`, xWhy: `两边同时拿走 ${a} 克，${k} 个盒子重 ${b - a} 克；再平均分：x = ${b - a} ÷ ${k} = ${x}。` }; },
        () => { const k = r.int(2, 4), x = W5(10, 40), a = W5(5, 30), b = (k - 1) * x + a; return { L: [...X(k), `${a}`], R: ['x', `${b}`], ok: `${k}x + ${a} = x + ${b}`, bad: [`${k}x + ${a} = ${b}`, `${k + 1}x + ${a} = ${b}`, `${k}x = x + ${a} + ${b}`], eqWhy: `左盘是 ${k} 个盒子和 ${a} 克：${k}x + ${a}；右盘是 1 个盒子和 ${b} 克：x + ${b}` }; },
        () => { const k = r.pick([2, 3]), m = r.pick([2, 3, 4].filter((n) => n !== k)), w = W5(10, 40) * k, x = (m * w) / k; return { L: X(k), R: Array(m).fill(`${w}`), ok: `${k}x = ${m * w}`, bad: [`${k}x = ${w}`, `x + ${k} = ${m * w}`, `x = ${m * w}`], x, eqWhy: `左盘是 ${k}x；右盘是 ${m} 个 ${w} 克，一共 ${w} × ${m} = ${m * w} 克`, xWhy: `${m * w} 克平均分给 ${k} 个盒子：x = ${m * w} ÷ ${k} = ${x}。` }; },
        () => { const a = W5(10, 50), b = W5(20, 60), c = W5(10, 60), x = b + c - a; return x <= 0 ? null : { L: ['x', `${a}`], R: [`${b}`, `${c}`], ok: `x + ${a} = ${b} + ${c}`, bad: [`x = ${a} + ${b} + ${c}`, `x + ${a} + ${b} = ${c}`, `x - ${a} = ${b} + ${c}`], x, eqWhy: `左盘是 x + ${a}；右盘是 ${b} + ${c}`, xWhy: `右盘一共 ${b + c} 克，两边同时拿走 ${a} 克：x = ${b + c} - ${a} = ${x}。` }; },
      ].map((f) => () => r.until(f, Boolean)))();
      const two = t.x != null;
      return {
        q: `天平平衡。每个 x 是一个同样重的盒子，方块上的数是砝码的克数。\n表示这架天平的方程是{0}${two ? '\n一个盒子重{1}克' : ''}`,
        fig: balance(t.L, t.R),
        answer: two ? [choice(r, t.ok, t.bad), num(t.x)] : [choice(r, t.ok, t.bad)],
        steps: [`天平平衡，左盘的总重量 = 右盘的总重量。${t.eqWhy}，所以方程是 ${t.ok}。`, ...(two ? [t.xWhy] : [`想一想：两边各拿走 1 个盒子，左盘还剩 ${t.L.length - 2} 个盒子。`]), two ? `所以依次填 ${t.ok}、${t.x}。` : `所以选 ${t.ok}。`],
        hint: '左盘一共多重？右盘一共多重？',
      };
    },
  },
  {
    id: 'fc-eq-prop1', topic: 'fc', grade: 5, term: 1, unit: U2, level: 1, name: '等式的性质（一）',
    tip: '等式两边同时加上或减去同一个数，等式仍然成立',
    lesson: {
      title: '等式的性质（一）',
      body: [
        '天平平衡时，两边**同时放上**一样重的砝码，天平还平衡；两边**同时拿走**一样重的砝码，天平也还平衡。',
        { fig: balance(['x', '15'], ['42'], { caption: 'x + 15 = 42' }) },
        '两边都拿走 15 克：左盘只剩盒子 x，右盘还剩 42 - 15 克，天平仍然平衡。',
        { fig: balance(['x', '15'], ['42 - 15'], { out: [['L', 1]], caption: 'x = 42 - 15' }) },
        '这就是**等式的性质（一）**：等式两边同时**加上或减去同一个数**，等式仍然成立。',
        { pre: 'x + 15 = 42\nx + 15 - 15 = 42 - 15\nx = 27' },
        '为什么要减 15？因为左边是「x 加上 15」，再减去 15 正好抵消，左边就只剩 x 了。',
        '如果是 x - 8 = 30，左边是「x 减去 8」，就两边同时**加上 8**：x - 8 + 8 = 30 + 8，x = 38。',
        '⚠️ 只在一边减，或者两边减的数不一样，天平就歪了，等式也就不成立了。',
      ],
    },
    gen(r) {
      const a = r.int(5, 60), b = a + r.int(5, 80), p = r.int(10, 60), q = r.int(10, 60), k = r.int(2, 9);
      const t = r.pick([
        () => ({ q: `x + ${a} = ${b}\n两边同时减去{0}，左边只剩 x，得到 x = {1}`, ans: [num(a), num(b - a)], steps: [`左边是 x 加上 ${a}，两边同时减去 ${a}，正好抵消：`, solve([[`x + ${a}`, b], `两边同时减去 ${a}`, [`x + ${a} - ${a}`, `${b} - ${a}`], ['x', b - a]]), `所以依次填 ${a}、${b - a}。`] }),
        () => ({ q: `x - ${a} = ${p}\n两边同时加上{0}，左边只剩 x，得到 x = {1}`, ans: [num(a), num(p + a)], steps: [`左边是 x 减去 ${a}，减了几就加回几：两边同时加上 ${a}。`, solve([[`x - ${a}`, p], `两边同时加上 ${a}`, [`x - ${a} + ${a}`, `${p} + ${a}`], ['x', p + a]]), `所以依次填 ${a}、${p + a}。`] }),
        () => { const plus = r.bool(), lead = plus && r.bool(); const eq = plus ? (lead ? `${a} + x = ${b}` : `x + ${a} = ${b}`) : `x - ${a} = ${p}`; return { q: `${eq}\n要让左边只剩 x，两边同时{0} ${a}`, ans: [{ kind: 'choice', options: ['加上', '减去'], value: plus ? '减去' : '加上' }], steps: [plus ? `左边是 x 加上 ${a}，要去掉「+ ${a}」，就两边同时减去 ${a}。` : `左边是 x 减去 ${a}，要去掉「- ${a}」，就两边同时加上 ${a}。`, '加和减互相抵消：加了几就减去几，减了几就加上几。', `所以选「${plus ? '减去' : '加上'}」。`] }; },
        () => ({ q: `天平平衡，x 是一个盒子的重量（克）。\n两边同时拿走{0}克，左盘只剩一个盒子，x = {1}`, fig: balance(['x', `${a}`], [`${b}`]), ans: [num(a), num(b - a)], steps: [`天平上是 x + ${a} = ${b}。左盘要只剩盒子，就要拿走 ${a} 克；为了平衡，右盘也拿走 ${a} 克。`, `x = ${b} - ${a} = ${b - a}。`, `所以依次填 ${a}、${b - a}。`] }),
        () => ({ q: `x = ${p}。两边同时加上 ${a}，得到 x + ${a} = {0}`, ans: [num(p + a)], steps: ['等式两边同时加上同一个数，等式仍然成立。', `左边加上 ${a}，右边也要加上 ${a}：${p} + ${a} = ${p + a}。`, `所以填 ${p + a}。`] }),
        () => { const s = p + q, m = r.int(2, s - 2); return { q: `${p} + ${q} = ${s}。两边同时减去 ${m}，得到 ${p} + ${q} - ${m} = {0}`, ans: [num(s - m)], steps: ['等式两边同时减去同一个数，等式仍然成立。', `右边也减去 ${m}：${s} - ${m} = ${s - m}。验算左边：${p} + ${q} - ${m} = ${s - m}，两边确实相等。`, `所以填 ${s - m}。`] }; },
        () => {
          const j = r.pick([
            { s: `x + ${a} = ${b}，两边同时减去 ${a}，得 x = ${b - a}。`, ok: true, w: `两边同时减去 ${a}，左边只剩 x，右边 ${b} - ${a} = ${b - a}。` },
            { s: `x + ${a} = ${b}，两边同时减去 ${a}，得 x = ${b + a}。`, ok: false, w: `右边应该是 ${b} - ${a} = ${b - a}，不是 ${b + a}。` },
            { s: `x - ${a} = ${p}，两边同时减去 ${a}，就能得到 x。`, ok: false, w: `x - ${a} 再减去 ${a} 不会只剩 x。减了 ${a}，要两边同时加上 ${a}。` },
            { s: '等式两边同时加上同一个数，等式仍然成立。', ok: true, w: '这就是等式的性质（一），像天平两边放上一样重的砝码。' },
            { s: `等式左边加上 ${k}，右边减去 ${k}，等式仍然成立。`, ok: false, w: '两边要做同样的事：都加或者都减同一个数。一边加一边减，天平就歪了。' },
            { s: `如果 a = b，那么 a - ${k} = b - ${k}。`, ok: true, w: `两边同时减去 ${k}，等式仍然成立。` },
            { s: `如果 a = b，那么 a + ${k} = b + ${k + 1}。`, ok: false, w: `两边加的数不一样（${k} 和 ${k + 1}），等式不成立。` },
          ]);
          return { q: `判断：${j.s}　{0}`, ans: [judge(j.ok)], steps: ['等式两边同时加上或减去同一个数，等式仍然成立。', j.w, j.ok ? '这句话是对的，打 √。' : '这句话是错的，打 ×。'] };
        },
      ])();
      return { q: t.q, ...(t.fig ? { fig: t.fig } : {}), answer: t.ans, steps: t.steps, hint: '两边要做同样的事；加了几就减去几，减了几就加上几' };
    },
  },
  {
    id: 'fc-eq-prop2', topic: 'fc', grade: 5, term: 1, unit: U2, level: 1, name: '等式的性质（二）',
    tip: '等式两边同时乘同一个数，或除以同一个不为 0 的数，等式仍然成立',
    lesson: {
      title: '等式的性质（二）',
      body: [
        '天平平衡时，两边的重量**同时变成几倍**，或者**同时平均分成几份**，天平仍然平衡。',
        { fig: balance(['x', 'x', 'x'], ['36'], { caption: '3x = 36' }) },
        '3 个一样的盒子一共 36 克。把两边都平均分成 3 份，每份也一样重：1 个盒子 = 36 ÷ 3 克。',
        { fig: balance(['x'], ['36 ÷ 3'], { caption: 'x = 36 ÷ 3' }) },
        '这就是**等式的性质（二）**：等式两边同时**乘同一个数**，或**除以同一个不为 0 的数**，等式仍然成立。',
        { pre: '3x = 36\n3x ÷ 3 = 36 ÷ 3\nx = 12' },
        '3x 是 3 × x，要去掉「× 3」，就两边同时**除以 3**。x ÷ 4 = 9，要去掉「÷ 4」，就两边同时**乘 4**：x = 9 × 4 = 36。',
        '为什么不能除以 0？因为 0 不能做除数。',
        '⚠️ 3x = 36 不能两边减 3：3x 是 3 乘 x，不是 3 加 x。记住：**加减互相抵消，乘除互相抵消**。',
      ],
    },
    gen(r) {
      const k = r.int(2, 9), x = r.int(2, 30), b = k * x, q = r.int(2, 25);
      const t = r.pick([
        () => ({ q: `${k}x = ${b}\n两边同时除以{0}，左边只剩 x，得到 x = {1}`, ans: [num(k), num(x)], steps: [`${k}x 是 ${k} × x，两边同时除以 ${k}，正好抵消：`, solve([[`${k}x`, b], `两边同时除以 ${k}`, [`${k}x ÷ ${k}`, `${b} ÷ ${k}`], ['x', x]]), `所以依次填 ${k}、${x}。`] }),
        () => ({ q: `x ÷ ${k} = ${q}\n两边同时乘{0}，左边只剩 x，得到 x = {1}`, ans: [num(k), num(k * q)], steps: [`左边是 x 除以 ${k}，除了几就乘几：两边同时乘 ${k}。`, solve([[`x ÷ ${k}`, q], `两边同时乘 ${k}`, [`x ÷ ${k} × ${k}`, `${q} × ${k}`], ['x', k * q]]), `所以依次填 ${k}、${k * q}。`] }),
        () => { const mul = r.bool(); return { q: `${mul ? `${k}x = ${b}` : `x ÷ ${k} = ${q}`}\n要让左边只剩 x，两边同时{0} ${k}`, ans: [{ kind: 'choice', options: ['乘', '除以', '减去'], value: mul ? '除以' : '乘' }], steps: [mul ? `${k}x 是 ${k} 乘 x，要去掉「× ${k}」，两边同时除以 ${k}。选「减去」是把 ${k}x 当成了 ${k} 加 x。` : `左边是 x 除以 ${k}，要去掉「÷ ${k}」，两边同时乘 ${k}。`, '乘和除互相抵消：乘了几就除以几，除以几就乘几。', `所以选「${mul ? '除以' : '乘'}」。`] }; },
        () => { const kk = r.int(2, 4), w = r.int(2, 12) * 5; return { q: `天平平衡，${kk} 个同样的盒子一共 ${kk * w} 克。\n把两边都平均分成 ${kk} 份，一份是一个盒子，x = {0}`, fig: balance(Array(kk).fill('x'), [`${kk * w}`]), ans: [num(w)], steps: [`天平上是 ${kk}x = ${kk * w}。两边同时除以 ${kk}，天平仍然平衡。`, `x = ${kk * w} ÷ ${kk} = ${w}。`, `所以填 ${w}。`] }; },
        () => { const m = r.int(2, 5), w = r.int(3, 18) * 5; return { q: `一个盒子和 ${w} 克砝码一样重。\n左盘放 ${m} 个这样的盒子，右盘要放{0}克砝码，天平才平衡。`, fig: balance(['x'], [`${w}`]), ans: [num(m * w)], steps: [`x = ${w}。左盘变成 ${m} 倍，右盘也要变成 ${m} 倍：两边同时乘 ${m}。`, `${m}x = ${w} × ${m} = ${m * w}。`, `所以填 ${m * w}。`] }; },
        () => { const p = r.int(3, 12), s = r.int(3, 12), m = r.int(2, 6); return { q: `${p} × ${s} = ${p * s}。两边同时乘 ${m}，得到 ${p} × ${s} × ${m} = {0}`, ans: [num(p * s * m)], steps: ['等式两边同时乘同一个数，等式仍然成立。', `右边也乘 ${m}：${p * s} × ${m} = ${p * s * m}。`, `所以填 ${p * s * m}。`] }; },
        () => {
          const j = r.pick([
            { s: '等式两边同时乘同一个数，等式仍然成立。', ok: true, w: '这就是等式的性质（二）。' },
            { s: '等式两边同时除以同一个数，等式一定成立。', ok: false, w: '除数不能是 0。要说「除以同一个不为 0 的数」才对。' },
            { s: `${k}x = ${b}，两边同时除以 ${k}，得 x = ${x}。`, ok: true, w: `${k}x ÷ ${k} = x，${b} ÷ ${k} = ${x}。` },
            { s: `${k}x = ${b}，两边同时减去 ${k}，得 x = ${b - k}。`, ok: false, w: `${k}x 是 ${k} 乘 x，不是 ${k} 加 x，要两边同时除以 ${k}。` },
            { s: `x ÷ ${k} = ${q}，两边同时除以 ${k}，就能得到 x。`, ok: false, w: `x 除以了 ${k}，要两边同时乘 ${k} 才能抵消。` },
            { s: `如果 a = b，那么 ${k}a = ${k}b。`, ok: true, w: `两边同时乘 ${k}，等式仍然成立。` },
            { s: `如果 a = b，那么 a ÷ ${k} = b ÷ ${k + 1}。`, ok: false, w: `两边除以的数不一样（${k} 和 ${k + 1}），等式不成立。` },
          ]);
          return { q: `判断：${j.s}　{0}`, ans: [judge(j.ok)], steps: ['等式两边同时乘同一个数，或除以同一个不为 0 的数，等式仍然成立。', j.w, j.ok ? '这句话是对的，打 √。' : '这句话是错的，打 ×。'] };
        },
      ])();
      return { q: t.q, ...(t.fig ? { fig: t.fig } : {}), answer: t.ans, steps: t.steps, hint: '乘和除互相抵消：乘了几就除以几，除以几就乘几' };
    },
  },
);

// ======================= 三、解简单方程 =======================
S.push(
  {
    id: 'fc-s1-add-step', topic: 'fc', grade: 5, term: 1, unit: U3, level: 1, name: 'x + a = b（分步）',
    tip: '两边同时减去同一个数 a，让等号左边只剩 x，再把解代入原方程检验',
    lesson: {
      title: '解加法方程：x + a = b',
      body: [
        '求方程里未知数的值，叫做**解方程**；求出的这个值，叫做**方程的解**。',
        '例：解方程 x + 15 = 42。把等式想成天平：左盘放着盒子 x 和 15，右盘是 42。',
        { fig: balance(['x', '15'], ['42'], { out: [['L', 1]], caption: '两边同时减去 15，左盘只剩 x' }) },
        '用等式的性质（一），**两边同时减去 15**，把「+ 15」抵消掉：',
        { pre: '      x + 15 = 42\n  ↓ 等式两边同时减去 15\nx + 15 - 15 = 42 - 15\n           x = 27' },
        '解完要**检验**：把 x = 27 代回原方程，左边 = 27 + 15 = 42，右边 = 42，左边 = 右边 ✓。',
        '如果数写在前面，像 15 + x = 42，因为加法可以交换顺序，一样**两边同时减去 15**，得 x = 27。',
        '⚠️ 常见错误：看到「+ 15」就用 42 + 15 = 57。记住要「反着抵消」，加了 15 就两边同时减 15。',
      ],
    },
    gen(r) {
      const v = pickV(r);
      const x = r.int(4, 85), a = r.int(5, 75), b = x + a;
      const lead = r.chance(0.3);
      const L = lead ? `${a} + ${v}` : `${v} + ${a}`;
      const showFig = !lead && v === 'x' && r.chance(0.3);
      const twoStep = r.chance(0.35);
      const q = twoStep
        ? `解方程：${L} = ${b}\n${L} - {0} = ${b} - {1}\n${v} = {2}`
        : `解方程：${L} = ${b}\n等式两边同时减去 {0}，得 ${v} = {1}`;
      const answer = twoStep ? [num(a), num(a), num(x)] : [num(a), num(x)];
      return {
        q,
        ...(showFig ? { fig: balance(['x', `${a}`], [`${b}`]) } : {}),
        answer,
        steps: [
          `左边是 ${v} 加上 ${a}，要让左边只剩 ${v}，等式两边同时减去 ${a}：`,
          solve([[L, b], `等式两边同时减去 ${a}`, [`${L} - ${a}`, `${b} - ${a}`], [v, x]]),
          checkLine(L, b, x, v),
        ],
        hint: `要去掉「+ ${a}」，等式两边同时减去几？`,
      };
    },
  },
  {
    id: 'fc-s1-add', topic: 'fc', grade: 5, term: 1, unit: U3, level: 1, name: '解 x + a = b',
    tip: '看到 x + a = b 或 a + x = b，等式两边同时减去 a，解完代回原方程检验',
    lesson: {
      title: '直接解加法方程',
      body: [
        '熟悉步骤后，就可以直接写出方程的解，在草稿纸上写清每一步。',
        '例 1：解方程 x + 38 = 95。左边加了 38，两边同时减去 38：',
        { pre: '  x + 38 = 95\n  ↓ 等式两边同时减去 38\n       x = 95 - 38\n       x = 57' },
        '例 2：解方程 26 + y = 80。未知数换成了 y，数在前面，方法完全一样：',
        { pre: '  26 + y = 80\n  ↓ 等式两边同时减去 26\n       y = 80 - 26\n       y = 54' },
        '每次算完都在心里检验一下：57 + 38 = 95 ✓，26 + 54 = 80 ✓，这样绝不会算错。',
        '⚠️ 退位减法要细心：95 - 38 = 57，算完用 57 + 38 加回去看是不是 95。',
      ],
    },
    gen(r) {
      const v = pickV(r);
      const x = r.int(6, 180), a = r.int(7, 150), b = x + a;
      const lead = r.chance(0.35);
      const L = lead ? `${a} + ${v}` : `${v} + ${a}`;
      return {
        q: `解方程：${L} = ${b}\n${v} = {0}`,
        answer: [num(x)],
        steps: [
          `左边是 ${v} 加上 ${a}，等式两边同时减去 ${a}：`,
          solve([[L, b], `等式两边同时减去 ${a}`, [`${L} - ${a}`, `${b} - ${a}`], [v, x]]),
          checkLine(L, b, x, v),
        ],
        hint: `等式两边同时减去 ${a}`,
      };
    },
  },
  {
    id: 'fc-s1-sub-step', topic: 'fc', grade: 5, term: 1, unit: U3, level: 1, name: 'x - a = b（分步）',
    tip: '左边减去了一个数 a，等式两边同时加上 a 把它抵消掉',
    lesson: {
      title: '解减法方程：x - a = b',
      body: [
        '例：解方程 x - 18 = 35。',
        '想一想：x 减掉 18 后剩 35，怎样让左边变回原来的 x？把减掉的 18 **加回来**！',
        '为了保持等式平衡，**等式两边同时加上 18**：',
        { pre: '      x - 18 = 35\n  ↓ 等式两边同时加上 18\nx - 18 + 18 = 35 + 18\n           x = 53' },
        '检验：把 x = 53 代入原方程，左边 = 53 - 18 = 35，右边 = 35，左边 = 右边 ✓。',
        '规律：减法用加法来抵消，减了几，就两边同时加上几。',
        '⚠️ 常见错误：看到减号就拿 35 - 18 = 17。检验一下：17 - 18 不够减，说明做错了！',
      ],
    },
    gen(r) {
      const v = pickV(r);
      const a = r.int(5, 75), b = r.int(4, 90), x = a + b;
      const L = `${v} - ${a}`;
      const twoStep = r.chance(0.35);
      const q = twoStep
        ? `解方程：${L} = ${b}\n${L} + {0} = ${b} + {1}\n${v} = {2}`
        : `解方程：${L} = ${b}\n等式两边同时加上 {0}，得 ${v} = {1}`;
      const answer = twoStep ? [num(a), num(a), num(x)] : [num(a), num(x)];
      return {
        q,
        answer,
        steps: [
          `左边是 ${v} 减去 ${a}，要抵消「- ${a}」，等式两边同时加上 ${a}：`,
          solve([[L, b], `等式两边同时加上 ${a}`, [`${L} + ${a}`, `${b} + ${a}`], [v, x]]),
          checkLine(L, b, x, v),
        ],
        hint: `减了 ${a}，要两边同时加上几才能变回 ${v}？`,
      };
    },
  },
  {
    id: 'fc-s1-sub', topic: 'fc', grade: 5, term: 1, unit: U3, level: 1, name: '解 x - a = b',
    tip: '看到 x - a = b，等式两边同时加上 a，得到 x = b + a',
    lesson: {
      title: '直接解减法方程',
      body: [
        '例：解方程 x - 47 = 68。',
        '左边减去了 47，等式两边同时加上 47：',
        { pre: '  x - 47 = 68\n  ↓ 等式两边同时加上 47\n       x = 68 + 47\n       x = 115' },
        '检验：左边 = 115 - 47 = 68，右边 = 68，左边 = 右边 ✓。',
        '也可以用加减法关系帮自己检查：x 是被减数，被减数最大，一定比 47 和 68 都大。',
        '⚠️ 算完一定要把答案代回原方程减一遍，看看是不是等于右边的数。',
      ],
    },
    gen(r) {
      const v = pickV(r);
      const a = r.int(6, 140), b = r.int(5, 160), x = a + b;
      const L = `${v} - ${a}`;
      return {
        q: `解方程：${L} = ${b}\n${v} = {0}`,
        answer: [num(x)],
        steps: [
          `左边是 ${v} 减去 ${a}，等式两边同时加上 ${a}：`,
          solve([[L, b], `等式两边同时加上 ${a}`, [`${L} + ${a}`, `${b} + ${a}`], [v, x]]),
          checkLine(L, b, x, v),
        ],
        hint: `等式两边同时加上 ${a}`,
      };
    },
  },
  {
    id: 'fc-s1-subx-step', topic: 'fc', grade: 5, term: 1, unit: U3, level: 2, name: 'a - x = b（分步）',
    tip: '未知数在减号后面！先等式两边同时加上 x，变成 b + x = a，再两边同时减去 b',
    lesson: {
      title: '未知数在减号后面：a - x = b',
      body: [
        '例：解方程 50 - x = 18。注意！这次 **x 在减号后面**，不是 x - 50 = 18。',
        '先把「- x」消掉：**等式两边同时加上 x**。左边 50 - x + x = 50，右边变成 18 + x：',
        { fig: balance(['50'], ['18', 'x'], { caption: '两边同时加上 x：50 = 18 + x' }) },
        '等式左右调换一下就是 18 + x = 50，这就变成了学过的加法方程！再两边同时减去 18：',
        { pre: '    50 - x = 18\n  ↓ 等式两边同时加上 x\n        50 = 18 + x\n  ↓ 等式左右交换\n    18 + x = 50\n  ↓ 等式两边同时减去 18\n         x = 50 - 18\n         x = 32' },
        '检验：把 x = 32 代入原方程，左边 = 50 - 32 = 18，右边 = 18，左边 = 右边 ✓。',
        '⚠️ 常见大坑：看到减号就算成 50 + 18 = 68！把 68 代回去：50 - 68 根本不够减。**未知数在减号后面，先两边同时加上 x**！',
      ],
    },
    gen(r) {
      const v = pickV(r);
      const x = r.int(4, 75), b = r.int(5, 75), a = x + b;
      const L = `${a} - ${v}`;
      const f1 = r.bool();
      const q = f1
        ? `解方程：${L} = ${b}\n① 等式两边同时加上 ${v}，得 ${b} + ${v} = {0}\n② 再等式两边同时减去 {1}，得 ${v} = {2}`
        : `解方程：${L} = ${b}\n① 等式两边同时加上 ${v}，得 ${a} = {0} + ${v}\n② 再等式两边同时减去 {1}，得 ${v} = {2}`;
      const answer = f1 ? [num(a), num(b), num(x)] : [num(b), num(b), num(x)];
      return {
        q,
        answer,
        steps: [
          `${v} 在减号后面，先等式两边同时加上 ${v}，把「- ${v}」变成「+ ${v}」：`,
          solve([
            [L, b],
            `等式两边同时加上 ${v}`,
            [a, `${b} + ${v}`],
            '等式左右交换',
            [`${b} + ${v}`, a],
            `等式两边同时减去 ${b}`,
            [v, `${a} - ${b}`],
            [v, x],
          ]),
          checkLine(L, b, x, v),
        ],
        hint: `${v} 在减号后面，先等式两边同时加上 ${v}`,
      };
    },
  },
  {
    id: 'fc-s1-subx', topic: 'fc', grade: 5, term: 1, unit: U3, level: 2, name: '解 a - x = b',
    tip: '未知数在减号后面时，先两边同时加 x，再两边同时减 b（也就是 x = a - b）',
    lesson: {
      title: '直接解 a - x = b',
      body: [
        '做减法方程前，先瞪大眼睛看：**x 在减号前面，还是在减号后面**？',
        { pre: 'x - 24 = 60  → x 在前面，两边同时加 24，x = 60 + 24 = 84\n60 - x = 24  → x 在后面，两边同时加 x，24 + x = 60，x = 60 - 24 = 36' },
        '例：解方程 92 - x = 35。',
        { pre: '  92 - x = 35\n  ↓ 等式两边同时加上 x\n      92 = 35 + x\n  ↓ 等式左右交换，两边同时减去 35\n       x = 92 - 35\n       x = 57' },
        '检验：左边 = 92 - 57 = 35，右边 = 35，左边 = 右边 ✓。',
        '⚠️ 记住一个小检查：在 a - x = b 里，x 一定比 a 小。如果你算出的数比 a 还大，准是加成 a + b 了！',
      ],
    },
    gen(r) {
      const v = pickV(r);
      const x = r.int(5, 130), b = r.int(6, 120), a = x + b;
      const L = `${a} - ${v}`;
      return {
        q: `解方程：${L} = ${b}\n${v} = {0}`,
        answer: [num(x)],
        steps: [
          `${v} 在减号后面，先等式两边同时加上 ${v}，再两边同时减去 ${b}：`,
          solve([
            [L, b],
            `等式两边同时加上 ${v}`,
            [a, `${b} + ${v}`],
            `等式左右交换，两边同时减去 ${b}`,
            [v, `${a} - ${b}`],
            [v, x],
          ]),
          checkLine(L, b, x, v),
        ],
        hint: `注意 ${v} 在减号后面！先两边同时加上 ${v}`,
      };
    },
  },
  {
    id: 'fc-s1-mul-step', topic: 'fc', grade: 5, term: 1, unit: U3, level: 1, name: 'ax = b（分步）',
    tip: 'ax 是 a × x，等式两边同时除以 a，得到 x = b ÷ a',
    lesson: {
      title: '解乘法方程：ax = b',
      body: [
        '例：解方程 4x = 36。4x 表示 **4 × x**，就像天平左盘有 4 个一样的盒子，右盘重 36 克。',
        { fig: balance(['x', 'x', 'x', 'x'], ['36'], { caption: '4 个盒子重 36 克，两边同时除以 4' }) },
        '用等式的性质（二），把两边同时平均分成 4 份，也就是**等式两边同时除以 4**：',
        { pre: '     4x = 36\n  ↓ 等式两边同时除以 4\n4x ÷ 4 = 36 ÷ 4\n      x = 9' },
        '检验：把 x = 9 代入原方程，左边 = 4 × 9 = 36，右边 = 36，左边 = 右边 ✓。',
        '规律：乘法用除法来抵消。x 乘了几，就两边同时除以几。',
        '⚠️ 常见错误：把 4x = 36 算成 36 - 4 = 32。记住 4x 是 **4 乘 x**，不是 4 加 x！',
      ],
    },
    gen(r) {
      const v = pickV(r);
      const a = r.int(2, 9), x = r.int(2, 25), b = a * x;
      const L = `${a}${v}`;
      const showFig = a <= 4 && v === 'x' && r.chance(0.3);
      const twoStep = r.chance(0.35);
      const q = twoStep
        ? `解方程：${L} = ${b}\n${L} ÷ {0} = ${b} ÷ {1}\n${v} = {2}`
        : `解方程：${L} = ${b}\n等式两边同时除以 {0}，得 ${v} = {1}`;
      const answer = twoStep ? [num(a), num(a), num(x)] : [num(a), num(x)];
      return {
        q,
        ...(showFig ? { fig: balance(Array(a).fill('x'), [`${b}`]) } : {}),
        answer,
        steps: [
          `${L} 表示 ${a} × ${v}，要让左边只剩 ${v}，等式两边同时除以 ${a}：`,
          solve([[L, b], `等式两边同时除以 ${a}`, [`${L} ÷ ${a}`, `${b} ÷ ${a}`], [v, x]]),
          checkLine(L, b, x, v),
        ],
        hint: `${L} 是 ${a} 乘 ${v}，两边同时除以几？`,
      };
    },
  },
  {
    id: 'fc-s1-mul', topic: 'fc', grade: 5, term: 1, unit: U3, level: 1, name: '解 ax = b',
    tip: '看到 ax = b，等式两边同时除以 a；算完用乘法验算',
    lesson: {
      title: '直接解乘法方程',
      body: [
        '例 1：解方程 7x = 91。等式两边同时除以 7：',
        { pre: '  7x = 91\n  ↓ 等式两边同时除以 7\n   x = 91 ÷ 7\n   x = 13' },
        '例 2：系数是两位数也一样，解方程 15y = 180：',
        { pre: '  15y = 180\n  ↓ 等式两边同时除以 15\n    y = 180 ÷ 15\n    y = 12' },
        '检验：15 × 12 = 180，左边 = 右边 ✓。',
        '⚠️ 除法算完一定要反过来乘一遍，商和除数相乘等于被除数才算对。',
      ],
    },
    gen(r) {
      const v = pickV(r);
      const big = r.chance(0.35);
      const a = big ? r.int(11, 18) : r.int(2, 9);
      const x = big ? r.int(2, 15) : r.int(3, 45);
      const b = a * x;
      const L = `${a}${v}`;
      return {
        q: `解方程：${L} = ${b}\n${v} = {0}`,
        answer: [num(x)],
        steps: [
          `${L} 是 ${a} × ${v}，等式两边同时除以 ${a}：`,
          solve([[L, b], `等式两边同时除以 ${a}`, [`${L} ÷ ${a}`, `${b} ÷ ${a}`], [v, x]]),
          checkLine(L, b, x, v),
        ],
        hint: `等式两边同时除以 ${a}`,
      };
    },
  },
  {
    id: 'fc-s1-div-step', topic: 'fc', grade: 5, term: 1, unit: U3, level: 2, name: '除法方程（分步）',
    tip: 'x ÷ a = b 两边同时乘 a；a ÷ x = b（x 在除号后面）先两边同时乘 x，再除以 b',
    lesson: {
      title: '解除法方程：x ÷ a = b 和 a ÷ x = b',
      body: [
        '除法方程有两种，先看清 **x 在除号前面还是后面**！',
        '【第一种】x 在除号前面：x ÷ 4 = 9。要抵消「÷ 4」，**等式两边同时乘 4**：',
        { pre: '      x ÷ 4 = 9\n  ↓ 等式两边同时乘 4\nx ÷ 4 × 4 = 9 × 4\n          x = 36' },
        '【第二种】x 在除号后面（易错！）：36 ÷ x = 4。这时**先等式两边同时乘 x**，把「÷ x」消掉：',
        { pre: '    36 ÷ x = 4\n  ↓ 等式两边同时乘 x\n        36 = 4x\n  ↓ 等式左右交换\n        4x = 36\n  ↓ 等式两边同时除以 4\n         x = 36 ÷ 4\n         x = 9' },
        '检验：左边 = 36 ÷ 9 = 4，右边 = 4，左边 = 右边 ✓。',
        '⚠️ 常见大坑：把 36 ÷ x = 4 算成 36 × 4 = 144！代回原方程：36 ÷ 144 根本除不开。记住：**x 在除号后面，先两边同时乘 x**！',
      ],
    },
    gen(r) {
      const v = pickV(r);
      if (r.bool()) {
        const a = r.int(2, 9), b = r.int(2, 25), x = a * b;
        const L = `${v} ÷ ${a}`;
        return {
          q: `解方程：${L} = ${b}\n等式两边同时乘 {0}，得 ${v} = {1}`,
          answer: [num(a), num(x)],
          steps: [
            `${v} 在除号前面，要去掉「÷ ${a}」，等式两边同时乘 ${a}：`,
            solve([[L, b], `等式两边同时乘 ${a}`, [`${L} × ${a}`, `${b} × ${a}`], [v, x]]),
            checkLine(L, b, x, v),
          ],
          hint: `${v} 除以了 ${a}，两边同时乘几？`,
        };
      }
      const b = r.int(2, 12), x = r.int(2, 20), a = b * x;
      const L = `${a} ÷ ${v}`;
      const f1 = r.bool();
      const q = f1
        ? `解方程：${L} = ${b}\n① 等式两边同时乘 ${v}，得 ${b}${v} = {0}\n② 再等式两边同时除以 {1}，得 ${v} = {2}`
        : `解方程：${L} = ${b}\n① 等式两边同时乘 ${v}，得 ${a} = {0}${v}\n② 再等式两边同时除以 {1}，得 ${v} = {2}`;
      const answer = f1 ? [num(a), num(b), num(x)] : [num(b), num(b), num(x)];
      return {
        q,
        answer,
        steps: [
          `${v} 在除号后面，先等式两边同时乘 ${v}，变成乘法方程：`,
          solve([
            [L, b],
            `等式两边同时乘 ${v}`,
            [a, `${b}${v}`],
            '等式左右交换',
            [`${b}${v}`, a],
            `等式两边同时除以 ${b}`,
            [v, `${a} ÷ ${b}`],
            [v, x],
          ]),
          checkLine(L, b, x, v),
        ],
        hint: `${v} 在除号后面！先等式两边同时乘 ${v}`,
      };
    },
  },
  {
    id: 'fc-s1-div', topic: 'fc', grade: 5, term: 1, unit: U3, level: 2, name: '解除法方程',
    tip: '先看 x 的位置：x ÷ a = b 用乘法（b × a），a ÷ x = b 用除法（a ÷ b）',
    lesson: {
      title: '直接解除法方程',
      body: [
        '遇到除法方程，先看 **x 是被除数还是除数**，把两种放在一起对比：',
        { pre: 'x ÷ 6 = 12  → x 是被除数，两边同时乘 6，x = 12 × 6 = 72\n72 ÷ x = 6  → x 是除数，两边同时乘 x 得 6x = 72，x = 72 ÷ 6 = 12' },
        '例：解方程 96 ÷ x = 8。',
        { pre: '  96 ÷ x = 8\n  ↓ 等式两边同时乘 x\n      96 = 8x\n  ↓ 等式左右交换，两边同时除以 8\n       x = 96 ÷ 8\n       x = 12' },
        '检验：左边 = 96 ÷ 12 = 8，右边 = 8，左边 = 右边 ✓。',
        '⚠️ 算完一定要代回去除一遍：在 96 ÷ x = 8 里，x 一定比 96 小；在 x ÷ 6 = 12 里，x 一定比 12 大。',
      ],
    },
    gen(r) {
      const v = pickV(r);
      if (r.chance(0.45)) {
        const a = r.int(2, 12), b = r.int(3, 30), x = a * b;
        const L = `${v} ÷ ${a}`;
        return {
          q: `解方程：${L} = ${b}\n${v} = {0}`,
          answer: [num(x)],
          steps: [
            `${v} 在除号前面，等式两边同时乘 ${a}：`,
            solve([[L, b], `等式两边同时乘 ${a}`, [`${L} × ${a}`, `${b} × ${a}`], [v, x]]),
            checkLine(L, b, x, v),
          ],
          hint: `${v} 在除号前面，两边同时乘 ${a}`,
        };
      }
      const b = r.int(2, 15), x = r.int(2, 25), a = b * x;
      const L = `${a} ÷ ${v}`;
      return {
        q: `解方程：${L} = ${b}\n${v} = {0}`,
        answer: [num(x)],
        steps: [
          `${v} 在除号后面，先等式两边同时乘 ${v}，再两边同时除以 ${b}：`,
          solve([
            [L, b],
            `等式两边同时乘 ${v}`,
            [a, `${b}${v}`],
            `等式左右交换，两边同时除以 ${b}`,
            [v, `${a} ÷ ${b}`],
            [v, x],
          ]),
          checkLine(L, b, x, v),
        ],
        hint: `注意 ${v} 在除号后面！先两边同时乘 ${v}`,
      };
    },
  },
  {
    id: 'fc-s1-mix', topic: 'fc', grade: 5, term: 1, unit: U3, level: 2, name: '简单方程综合',
    tip: '先看运算和 x 的位置，再用等式的性质消掉；x 在右边可以左右交换；有算式先算出来',
    lesson: {
      title: '简单方程综合',
      body: [
        '六种一步方程合在一起考，拿到题先看两件事：①是什么运算；②x 在符号前面还是后面。',
        { pre: 'x + a = b  → 两边同时减 a       ax = b     → 两边同时除以 a\nx - a = b  → 两边同时加 a       x ÷ a = b  → 两边同时乘 a\na - x = b  → 先两边同时加 x     a ÷ x = b  → 先两边同时乘 x' },
        '还有两个小变化，其实都不难：',
        '① **未知数在右边**：像 42 = x + 15，天平左右调换还是平衡，先写成 x + 15 = 42 再解！',
        '② **另一边能先算**：像 4x = 18 + 22，先把能算的算出来变成 4x = 40，再两边同时除以 4，得 x = 10。',
        '⚠️ 综合题最容易在 a - x = b 和 a ÷ x = b 上看错方向，每道题解完都口头代回原方程检验！',
      ],
    },
    gen(r) {
      const v = pickV(r);
      const kind = r.int(0, 7);
      let L, R, x, rows, intro, hint;
      if (kind === 0) {
        const a = r.int(8, 95); x = r.int(6, 95); const b = x + a;
        L = r.bool() ? `${v} + ${a}` : `${a} + ${v}`; R = `${b}`;
        intro = `等式两边同时减去 ${a}：`;
        rows = [[L, R], `等式两边同时减去 ${a}`, [v, `${b} - ${a}`], [v, x]];
        hint = `两边同时减去 ${a}`;
      } else if (kind === 1) {
        const a = r.int(8, 85), b = r.int(6, 95); x = a + b;
        L = `${v} - ${a}`; R = `${b}`;
        intro = `等式两边同时加上 ${a}：`;
        rows = [[L, R], `等式两边同时加上 ${a}`, [v, `${b} + ${a}`], [v, x]];
        hint = `两边同时加上 ${a}`;
      } else if (kind === 2) {
        const b = r.int(8, 85); x = r.int(6, 85); const a = x + b;
        L = `${a} - ${v}`; R = `${b}`;
        intro = `${v} 在减号后面，先两边同时加上 ${v}：`;
        rows = [[L, R], `等式两边同时加上 ${v}`, [a, `${b} + ${v}`], `等式两边同时减去 ${b}`, [v, `${a} - ${b}`], [v, x]];
        hint = `${v} 在减号后面，先两边同时加上 ${v}`;
      } else if (kind === 3) {
        const a = r.int(2, 12); x = r.int(3, 35); const b = a * x;
        L = `${a}${v}`; R = `${b}`;
        intro = `等式两边同时除以 ${a}：`;
        rows = [[L, R], `等式两边同时除以 ${a}`, [v, `${b} ÷ ${a}`], [v, x]];
        hint = `两边同时除以 ${a}`;
      } else if (kind === 4) {
        const a = r.int(2, 12), b = r.int(3, 25); x = a * b;
        L = `${v} ÷ ${a}`; R = `${b}`;
        intro = `${v} 在除号前面，等式两边同时乘 ${a}：`;
        rows = [[L, R], `等式两边同时乘 ${a}`, [v, `${b} × ${a}`], [v, x]];
        hint = `两边同时乘 ${a}`;
      } else if (kind === 5) {
        const b = r.int(2, 12); x = r.int(2, 22); const a = b * x;
        L = `${a} ÷ ${v}`; R = `${b}`;
        intro = `${v} 在除号后面，先两边同时乘 ${v}：`;
        rows = [[L, R], `等式两边同时乘 ${v}`, [a, `${b}${v}`], `等式两边同时除以 ${b}`, [v, `${a} ÷ ${b}`], [v, x]];
        hint = `${v} 在除号后面，先两边同时乘 ${v}`;
      } else if (kind === 6) {
        // 未知数在等号右边
        const sub = r.pick(['add', 'mul', 'subx']);
        if (sub === 'add') {
          const a = r.int(8, 60); x = r.int(6, 70); const b = x + a;
          L = `${b}`; R = `${v} + ${a}`;
          intro = `未知数在右边，先把等式左右交换，再两边同时减去 ${a}：`;
          rows = [[L, R], '等式左右交换', [R, L], `等式两边同时减去 ${a}`, [v, `${b} - ${a}`], [v, x]];
          hint = '等式左右交换后再解';
        } else if (sub === 'mul') {
          const a = r.int(3, 9); x = r.int(3, 25); const b = a * x;
          L = `${b}`; R = `${a}${v}`;
          intro = `未知数在右边，先把等式左右交换，再两边同时除以 ${a}：`;
          rows = [[L, R], '等式左右交换', [R, L], `等式两边同时除以 ${a}`, [v, `${b} ÷ ${a}`], [v, x]];
          hint = '等式左右交换后再解';
        } else {
          const b = r.int(8, 55); x = r.int(6, 65); const a = x + b;
          L = `${b}`; R = `${a} - ${v}`;
          intro = `先把等式左右交换，再两边同时加上 ${v}：`;
          rows = [[L, R], '等式左右交换', [R, L], `等式两边同时加上 ${v}`, [a, `${b} + ${v}`], `等式两边同时减去 ${b}`, [v, `${a} - ${b}`], [v, x]];
          hint = '先交换两边，再注意未知数在减号后面';
        }
      } else {
        // 等号右边可以先算出一个数
        const sub = r.bool();
        if (sub) {
          const p = r.int(3, 9), q = r.int(4, 12), val = p * q;
          const a = r.int(5, val - 3); x = val - a;
          L = `${v} + ${a}`; R = `${p} × ${q}`;
          intro = `先把右边能算的算出来（${p} × ${q} = ${val}），再解方程：`;
          rows = [[L, R], `先算右边 ${p} × ${q} = ${val}`, [L, val], `等式两边同时减去 ${a}`, [v, `${val} - ${a}`], [v, x]];
          hint = '先把等号右边的算式算出来';
        } else {
          const a = r.int(2, 9); x = r.int(3, 20); const val = a * x;
          const p = r.int(4, val - 4), q = val - p;
          L = `${a}${v}`; R = `${p} + ${q}`;
          intro = `先把右边能算的算出来（${p} + ${q} = ${val}），再解方程：`;
          rows = [[L, R], `先算右边 ${p} + ${q} = ${val}`, [L, val], `等式两边同时除以 ${a}`, [v, `${val} ÷ ${a}`], [v, x]];
          hint = '先把等号右边的算式算出来';
        }
      }
      return {
        q: `解方程：${L} = ${R}\n${v} = {0}`,
        answer: [num(x)],
        steps: [intro, solve(rows), checkLine(L, R, x, v)],
        hint,
      };
    },
  },
);

// ======================= 四、解两步方程 =======================
S.push(
  {
    id: 'fc-s2-add-step', topic: 'fc', grade: 5, term: 1, unit: U4, level: 1, name: 'ax + b = c（分步）',
    tip: '先把 ax 看成一个整体：第一步两边同时减去 b，第二步两边同时除以 a',
    lesson: {
      title: '两步方程：ax + b = c',
      body: [
        '例：解方程 3x + 8 = 29。左边既有乘法（3x）又有加法（+ 8），分**两步**解！',
        '第一步：**把 3x 看成一个整体**（先不管 3 和 x），就像天平左盘有「3 个盒子」和「8」：先**两边同时减去 8**。',
        { fig: balance(['x', 'x', 'x', '8'], ['29'], { out: [['L', 3]], caption: '先两边同时减去 8，剩 3x = 21' }) },
        '第二步：变成学过的 3x = 21，再**两边同时除以 3**：',
        { pre: '      3x + 8 = 29\n  ↓ 等式两边同时减去 8\n  3x + 8 - 8 = 29 - 8\n          3x = 21\n  ↓ 等式两边同时除以 3\n      3x ÷ 3 = 21 ÷ 3\n           x = 7' },
        '检验：把 x = 7 代入原方程，左边 = 3 × 7 + 8 = 29，右边 = 29，左边 = 右边 ✓。',
        '如果写成 8 + 3x = 29，同样先把 3x 看成一个整体，先两边同时减去 8，再两边同时除以 3。',
        '⚠️ 常见错误：一上来就两边除以 3（忘了 8 也要除以 3，除不开！）。记住口诀：**先消加减，再消乘除**。',
      ],
    },
    gen(r) {
      const v = pickV(r);
      const a = r.int(2, 9), x = r.int(2, 25), b = r.int(3, 55);
      const ax = a * x, c = ax + b;
      const lead = r.chance(0.25);
      const L = lead ? `${b} + ${a}${v}` : `${a}${v} + ${b}`;
      const showFig = !lead && a <= 4 && v === 'x' && r.chance(0.3);
      const f1 = r.chance(0.6);
      const q = f1
        ? `解方程：${L} = ${c}\n① 把 ${a}${v} 看成一个整体，两边同时减去 ${b}，得 ${a}${v} = {0}\n② 再两边同时除以 ${a}，得 ${v} = {1}`
        : `解方程：${L} = ${c}\n① 等式两边同时减去 {0}，得 ${a}${v} = {1}\n② 再两边同时除以 ${a}，得 ${v} = {2}`;
      const answer = f1 ? [num(ax), num(x)] : [num(b), num(ax), num(x)];
      return {
        q,
        ...(showFig ? { fig: balance([...Array(a).fill('x'), `${b}`], [`${c}`]) } : {}),
        answer,
        steps: [
          `先把 ${a}${v} 看成一个整体：先消去「+ ${b}」，再消去「× ${a}」：`,
          solve([
            [L, c],
            `等式两边同时减去 ${b}`,
            [`${a}${v}`, `${c} - ${b}`],
            [`${a}${v}`, ax],
            `等式两边同时除以 ${a}`,
            [v, `${ax} ÷ ${a}`],
            [v, x],
          ]),
          checkLine(L, c, x, v),
        ],
        hint: `先把 ${a}${v} 看成一个整体，两边同时减去 ${b}`,
      };
    },
  },
  {
    id: 'fc-s2-add', topic: 'fc', grade: 5, term: 1, unit: U4, level: 1, name: '解 ax + b = c',
    tip: '先消加减，再消乘除：两边同时减去 b，再两边同时除以 a',
    lesson: {
      title: '直接解 ax + b = c',
      body: [
        '两步方程的核心方法只有八个字：**先消加减，再消乘除**。',
        '例 1：解方程 6x + 17 = 65。',
        { pre: '  6x + 17 = 65\n  ↓ 等式两边同时减去 17\n       6x = 65 - 17\n       6x = 48\n  ↓ 等式两边同时除以 6\n        x = 48 ÷ 6\n        x = 8' },
        '例 2：解方程 25 + 4y = 89。常数 25 写在前面，一样先两边同时减去 25：4y = 64，再除以 4，得 y = 16。',
        '检验：6 × 8 + 17 = 48 + 17 = 65 ✓；25 + 4 × 16 = 25 + 64 = 89 ✓。',
        '⚠️ 算完第一步 c - b，一定要能被 a 整除；如果除不尽，快回去检查减法算错了没有！',
      ],
    },
    gen(r) {
      const v = pickV(r);
      const a = r.int(2, 12), x = r.int(2, 35), b = r.int(4, 85);
      const ax = a * x, c = ax + b;
      const lead = r.chance(0.3);
      const L = lead ? `${b} + ${a}${v}` : `${a}${v} + ${b}`;
      return {
        q: `解方程：${L} = ${c}\n${v} = {0}`,
        answer: [num(x)],
        steps: [
          `先把 ${a}${v} 看成一个整体，先消加法，再消乘法：`,
          solve([
            [L, c],
            `等式两边同时减去 ${b}`,
            [`${a}${v}`, `${c} - ${b}`],
            [`${a}${v}`, ax],
            `等式两边同时除以 ${a}`,
            [v, `${ax} ÷ ${a}`],
            [v, x],
          ]),
          checkLine(L, c, x, v),
        ],
        hint: `先两边同时减去 ${b}，求出 ${a}${v} 是多少`,
      };
    },
  },
  {
    id: 'fc-s2-sub-step', topic: 'fc', grade: 5, term: 1, unit: U4, level: 1, name: 'ax - b = c（分步）',
    tip: '先把 ax 看成一个整体：第一步两边同时加上 b，第二步两边同时除以 a',
    lesson: {
      title: '两步方程：ax - b = c',
      body: [
        '例：解方程 4x - 9 = 27。',
        '同样**把 4x 看成一个整体**：4x 减去 9 得 27，第一步**等式两边同时加上 9**，抵消掉「- 9」：',
        { pre: '      4x - 9 = 27\n  ↓ 等式两边同时加上 9\n  4x - 9 + 9 = 27 + 9\n          4x = 36\n  ↓ 等式两边同时除以 4\n      4x ÷ 4 = 36 ÷ 4\n           x = 9' },
        '检验：把 x = 9 代入原方程，左边 = 4 × 9 - 9 = 36 - 9 = 27，右边 = 27，左边 = 右边 ✓。',
        '和 ax + b = c 对比：同样「先消加减，再消乘除」，只是这里「- b」要用**两边同时加上 b** 来抵消。',
        '⚠️ 常见错误：看到「- 9」又去减 9，算出 4x = 27 - 9 = 18（18 连 4 都除不尽！）。',
      ],
    },
    gen(r) {
      const v = pickV(r);
      const a = r.int(2, 9), x = r.int(3, 25), ax = a * x;
      const b = r.int(2, Math.min(50, ax - 1)), c = ax - b;
      const L = `${a}${v} - ${b}`;
      const f1 = r.chance(0.6);
      const q = f1
        ? `解方程：${L} = ${c}\n① 把 ${a}${v} 看成一个整体，两边同时加上 ${b}，得 ${a}${v} = {0}\n② 再两边同时除以 ${a}，得 ${v} = {1}`
        : `解方程：${L} = ${c}\n① 等式两边同时加上 {0}，得 ${a}${v} = {1}\n② 再两边同时除以 ${a}，得 ${v} = {2}`;
      const answer = f1 ? [num(ax), num(x)] : [num(b), num(ax), num(x)];
      return {
        q,
        answer,
        steps: [
          `先把 ${a}${v} 看成一个整体：先两边同时加上 ${b}，再两边同时除以 ${a}：`,
          solve([
            [L, c],
            `等式两边同时加上 ${b}`,
            [`${a}${v}`, `${c} + ${b}`],
            [`${a}${v}`, ax],
            `等式两边同时除以 ${a}`,
            [v, `${ax} ÷ ${a}`],
            [v, x],
          ]),
          checkLine(L, c, x, v),
        ],
        hint: `先把 ${a}${v} 看成一个整体，两边同时加上 ${b}`,
      };
    },
  },
  {
    id: 'fc-s2-sub', topic: 'fc', grade: 5, term: 1, unit: U4, level: 2, name: '解 ax - b = c',
    tip: '先把 ax 看成一个整体：等式两边同时加上 b，再两边同时除以 a',
    lesson: {
      title: '直接解 ax - b = c',
      body: [
        '例：解方程 8x - 19 = 53。',
        '先消减法（两边同时加上 19），再消乘法（两边同时除以 8）：',
        { pre: '  8x - 19 = 53\n  ↓ 等式两边同时加上 19\n       8x = 53 + 19\n       8x = 72\n  ↓ 等式两边同时除以 8\n        x = 72 ÷ 8\n        x = 9' },
        '检验：把 x = 9 代入原方程，左边 = 8 × 9 - 19 = 72 - 19 = 53，右边 = 53，左边 = 右边 ✓。',
        '⚠️ 算完第一步 c + b，检查是不是 a 的倍数；再把最后答案代回原方程验算一遍。',
      ],
    },
    gen(r) {
      const v = pickV(r);
      const a = r.int(2, 12), x = r.int(3, 32), ax = a * x;
      const b = r.int(3, Math.min(80, ax - 2)), c = ax - b;
      const L = `${a}${v} - ${b}`;
      return {
        q: `解方程：${L} = ${c}\n${v} = {0}`,
        answer: [num(x)],
        steps: [
          `先把 ${a}${v} 看成一个整体，先消减法，再消乘法：`,
          solve([
            [L, c],
            `等式两边同时加上 ${b}`,
            [`${a}${v}`, `${c} + ${b}`],
            [`${a}${v}`, ax],
            `等式两边同时除以 ${a}`,
            [v, `${ax} ÷ ${a}`],
            [v, x],
          ]),
          checkLine(L, c, x, v),
        ],
        hint: `先两边同时加上 ${b}，求出 ${a}${v} 是多少`,
      };
    },
  },
  {
    id: 'fc-s2-subx-step', topic: 'fc', grade: 5, term: 1, unit: U4, level: 2, name: 'b - ax = c（分步）',
    tip: 'ax 在减号后面！把 ax 看成一个整体，先两边同时加上 ax，再减去 c，最后除以 a',
    lesson: {
      title: '易错两步方程：b - ax = c',
      body: [
        '例：解方程 50 - 3x = 14。注意！这次 **3x 在减号后面**！',
        '把 **3x** 整个看成一个大盒子 □，方程就是学过的 50 - □ = 14。',
        '第一步：**等式两边同时加上 3x**，消掉左边的「- 3x」，变成 50 = 14 + 3x（也就是 14 + 3x = 50）。',
        '接下来就是熟悉的 14 + 3x = 50：先两边同时减去 14，再两边同时除以 3！',
        { pre: '    50 - 3x = 14\n  ↓ 等式两边同时加上 3x\n         50 = 14 + 3x\n  ↓ 等式左右交换\n    14 + 3x = 50\n  ↓ 等式两边同时减去 14\n         3x = 50 - 14\n         3x = 36\n  ↓ 等式两边同时除以 3\n          x = 36 ÷ 3\n          x = 12' },
        '检验：把 x = 12 代入原方程，左边 = 50 - 3 × 12 = 50 - 36 = 14，右边 = 14，左边 = 右边 ✓。',
        '⚠️ 常见大坑：算成 3x = 50 + 14 = 64！记住：**3x 在减号后面，先两边同时加上 3x**，最后算出来 3x 一定比 50 小。',
      ],
    },
    gen(r) {
      const v = pickV(r);
      const a = r.int(2, 9), x = r.int(2, 20), ax = a * x;
      const c = r.int(3, 60), b = ax + c;
      const L = `${b} - ${a}${v}`;
      const f1 = r.chance(0.55);
      const q = f1
        ? `解方程：${L} = ${c}\n① 把 ${a}${v} 看成一个整体，两边同时加上 ${a}${v}，得 ${c} + ${a}${v} = {0}\n② 两边同时减去 ${c}，得 ${a}${v} = {1}\n③ 两边同时除以 ${a}，得 ${v} = {2}`
        : `解方程：${L} = ${c}\n① 两边同时加上 ${a}${v}，得 ${b} = ${c} + ${a}${v}\n② 左右交换，两边同时减去 {0}，得 ${a}${v} = {1}\n③ 两边同时除以 ${a}，得 ${v} = {2}`;
      const answer = f1 ? [num(b), num(ax), num(x)] : [num(c), num(ax), num(x)];
      return {
        q,
        answer,
        steps: [
          `${a}${v} 在减号后面，把 ${a}${v} 看成一个整体，先等式两边同时加上 ${a}${v}：`,
          solve([
            [L, c],
            `等式两边同时加上 ${a}${v}`,
            [b, `${c} + ${a}${v}`],
            '等式左右交换',
            [`${c} + ${a}${v}`, b],
            `等式两边同时减去 ${c}`,
            [`${a}${v}`, `${b} - ${c}`],
            [`${a}${v}`, ax],
            `等式两边同时除以 ${a}`,
            [v, `${ax} ÷ ${a}`],
            [v, x],
          ]),
          checkLine(L, c, x, v),
        ],
        hint: `${a}${v} 在减号后面，先等式两边同时加上 ${a}${v}`,
      };
    },
  },
  {
    id: 'fc-s2-subx', topic: 'fc', grade: 5, term: 1, unit: U4, level: 2, name: '解 b - ax = c',
    tip: '把 ax 看成一个整体：先两边同时加 ax，再两边同时减 c，最后两边同时除以 a',
    lesson: {
      title: '直接解 b - ax = c',
      body: [
        '对比这两个方程，长得像，做法可不一样：',
        { pre: '4x - 18 = 30  → 4x 在前面，两边同时加 18，得 4x = 48，x = 12\n70 - 4x = 18  → 4x 在后面，两边同时加 4x，得 18 + 4x = 70，4x = 52，x = 13' },
        '例：解方程 85 - 5x = 25。',
        { pre: '  85 - 5x = 25\n  ↓ 等式两边同时加上 5x\n       85 = 25 + 5x\n  ↓ 等式左右交换，两边同时减去 25\n       5x = 85 - 25\n       5x = 60\n  ↓ 等式两边同时除以 5\n        x = 60 ÷ 5\n        x = 12' },
        '检验：把 x = 12 代入原方程，左边 = 85 - 5 × 12 = 85 - 60 = 25，右边 = 25，左边 = 右边 ✓。',
        '⚠️ 切记：每次遇到减号，先看未知数在前面还是后面！在后面，先把整个 ax 加到右边。',
      ],
    },
    gen(r) {
      const v = pickV(r);
      const a = r.int(2, 12), x = r.int(2, 24), ax = a * x;
      const c = r.int(4, 85), b = ax + c;
      const L = `${b} - ${a}${v}`;
      return {
        q: `解方程：${L} = ${c}\n${v} = {0}`,
        answer: [num(x)],
        steps: [
          `${a}${v} 在减号后面，先等式两边同时加上 ${a}${v}：`,
          solve([
            [L, c],
            `等式两边同时加上 ${a}${v}`,
            [b, `${c} + ${a}${v}`],
            `等式左右交换，两边同时减去 ${c}`,
            [`${a}${v}`, `${b} - ${c}`],
            [`${a}${v}`, ax],
            `等式两边同时除以 ${a}`,
            [v, `${ax} ÷ ${a}`],
            [v, x],
          ]),
          checkLine(L, c, x, v),
        ],
        hint: `${a}${v} 在减号后面，先两边同时加上 ${a}${v}`,
      };
    },
  },
  {
    id: 'fc-s2-div', topic: 'fc', grade: 5, term: 1, unit: U4, level: 2, name: '含除法的两步方程',
    tip: '先把 x ÷ a 看成一个整体，先两边同时减（或加）b，再两边同时乘 a',
    lesson: {
      title: '含除法的两步方程：x ÷ a ± b = c',
      body: [
        '例 1：解方程 x ÷ 4 + 7 = 15。',
        '还是老办法——**先消加减，再消乘除**！把 **x ÷ 4** 看成一个整体，先两边同时减去 7：',
        { pre: '  x ÷ 4 + 7 = 15\n  ↓ 等式两边同时减去 7\n      x ÷ 4 = 15 - 7\n      x ÷ 4 = 8\n  ↓ 等式两边同时乘 4\n          x = 8 × 4\n          x = 32' },
        '例 2：解方程 x ÷ 6 - 5 = 4。把 x ÷ 6 看成一个整体，先两边同时加上 5：',
        { pre: '  x ÷ 6 - 5 = 4\n  ↓ 等式两边同时加上 5\n      x ÷ 6 = 4 + 5\n      x ÷ 6 = 9\n  ↓ 等式两边同时乘 6\n          x = 9 × 6\n          x = 54' },
        '检验：54 ÷ 6 - 5 = 9 - 5 = 4，左边 = 右边 ✓。',
        '⚠️ 常见错误：一上来就乘 4，只把 x ÷ 4 乘了 4，却忘了 7 没乘 4。所以**先把加减消掉**最稳妥！',
      ],
    },
    gen(r) {
      const v = pickV(r);
      const minus = r.chance(0.45);
      const a = r.int(2, 9);
      let L, c, q0, x, b;
      if (minus) {
        b = r.int(2, 35); c = r.int(2, 35); q0 = b + c; x = a * q0;
        L = `${v} ÷ ${a} - ${b}`;
      } else {
        q0 = r.int(2, 25); x = a * q0; b = r.int(3, 50); c = q0 + b;
        L = r.chance(0.25) ? `${b} + ${v} ÷ ${a}` : `${v} ÷ ${a} + ${b}`;
      }
      return {
        q: `解方程：${L} = ${c}\n${v} = {0}`,
        answer: [num(x)],
        steps: [
          `先把 ${v} ÷ ${a} 看成一个整体：先消去${minus ? `「- ${b}」` : `「+ ${b}」`}，再两边同时乘 ${a}：`,
          solve([
            [L, c],
            `等式两边同时${minus ? '加上' : '减去'} ${b}`,
            [`${v} ÷ ${a}`, `${c} ${minus ? '+' : '-'} ${b}`],
            [`${v} ÷ ${a}`, q0],
            `等式两边同时乘 ${a}`,
            [v, `${q0} × ${a}`],
            [v, x],
          ]),
          checkLine(L, c, x, v),
        ],
        hint: `先把 ${v} ÷ ${a} 看成一个整体，先两边同时${minus ? '加上' : '减去'} ${b}`,
      };
    },
  },
  {
    id: 'fc-s2-paren-step', topic: 'fc', grade: 5, term: 1, unit: U4, level: 2, name: '含括号方程（分步）',
    tip: '方法一：把括号看成一个整体，先两边同除 a；方法二：用乘法分配律去括号后再解',
    lesson: {
      title: '含括号的两步方程：a(x ± b) = c',
      body: [
        '例：解方程 3(x + 5) = 33。有两种好方法！',
        '【方法一：把括号看成一个整体】3 乘 (x + 5) 等于 33，先**等式两边同时除以 3**：',
        { pre: '  3(x + 5) = 33\n  ↓ 等式两边同时除以 3\n     x + 5 = 33 ÷ 3\n     x + 5 = 11\n  ↓ 等式两边同时减去 5\n         x = 11 - 5\n         x = 6' },
        '【方法二：乘法分配律去括号】3(x + 5) = 3x + 3 × 5 = 3x + 15，变成熟悉的两步方程：',
        { pre: '  3(x + 5) = 33\n  ↓ 用乘法分配律去括号\n   3x + 15 = 33\n  ↓ 等式两边同时减去 15\n        3x = 18\n  ↓ 等式两边同时除以 3\n         x = 6' },
        '两种方法算出的都是 x = 6！检验：3 × (6 + 5) = 3 × 11 = 33，左边 = 右边 ✓。',
        '如果是 4(x - 3) = 28，做法一样：先两边同时除以 4 得 x - 3 = 7，再两边同时加上 3 得 x = 10。',
        '⚠️ 常见错误：去括号时把 3(x + 5) 写成 3x + 5，忘了 3 也要乘 5！用分配律时，括号里的**每一项都要乘**。',
      ],
    },
    gen(r) {
      const v = pickV(r);
      const a = r.int(2, 9);
      const minus = r.bool();
      const b = r.int(2, 20);
      const inner = r.int(2, 25);
      const x = minus ? inner + b : inner;
      const actualInner = minus ? inner : x + b;
      const c = a * actualInner;
      const op = minus ? '-' : '+';
      const L = `${a}(${v} ${op} ${b})`;
      const byDiv = r.chance(0.6);
      if (byDiv) {
        return {
          q: `解方程：${L} = ${c}\n① 把 (${v} ${op} ${b}) 看成一个整体，两边同时除以 ${a}，得 ${v} ${op} ${b} = {0}\n② 再两边同时${minus ? '加上' : '减去'} ${b}，得 ${v} = {1}`,
          answer: [num(actualInner), num(x)],
          steps: [
            `把 (${v} ${op} ${b}) 看成一个整体，先等式两边同时除以 ${a}：`,
            solve([
              [L, c],
              `等式两边同时除以 ${a}`,
              [`${v} ${op} ${b}`, `${c} ÷ ${a}`],
              [`${v} ${op} ${b}`, actualInner],
              `等式两边同时${minus ? '加上' : '减去'} ${b}`,
              [v, `${actualInner} ${minus ? '+' : '-'} ${b}`],
              [v, x],
            ]),
            checkLine(L, c, x, v),
          ],
          hint: `把括号里看成一个整体，先两边同时除以 ${a}`,
        };
      }
      const ab = a * b, ax = a * x;
      return {
        q: `解方程：${L} = ${c}\n① 用乘法分配律去括号，得 ${a}${v} ${op} {0} = ${c}\n② 两边同时${minus ? '加上' : '减去'}这个数，得 ${a}${v} = {1}\n③ 两边同时除以 ${a}，得 ${v} = {2}`,
        answer: [num(ab), num(ax), num(x)],
        steps: [
          `用乘法分配律去括号，${a} 要分别乘 ${v} 和 ${b}：`,
          solve([
            [L, c],
            `用乘法分配律去括号（${a} × ${b} = ${ab}）`,
            [`${a}${v} ${op} ${ab}`, c],
            `等式两边同时${minus ? '加上' : '减去'} ${ab}`,
            [`${a}${v}`, `${c} ${minus ? '+' : '-'} ${ab}`],
            [`${a}${v}`, ax],
            `等式两边同时除以 ${a}`,
            [v, `${ax} ÷ ${a}`],
            [v, x],
          ]),
          checkLine(L, c, x, v),
        ],
        hint: `去括号时 ${a} 既要乘 ${v}，也要乘 ${b}`,
      };
    },
  },
  {
    id: 'fc-s2-paren', topic: 'fc', grade: 5, term: 1, unit: U4, level: 2, name: '解含括号两步方程',
    tip: '把括号里的式子看成一个整体：外面乘 a 就两边同除 a，外面除以 a 就两边同乘 a',
    lesson: {
      title: '直接解含括号的两步方程',
      body: [
        '只要把括号里的整个式子当成一个「大盒子」，含括号的两步方程立刻变简单！',
        '例 1：解方程 6(x - 8) = 42。先两边同时除以 6：',
        { pre: '  6(x - 8) = 42\n  ↓ 等式两边同时除以 6\n     x - 8 = 7\n  ↓ 等式两边同时加上 8\n         x = 15' },
        '例 2：括号外面是除法也一样！解方程 (x + 7) ÷ 3 = 9。把 (x + 7) 看成整体，先两边同时乘 3：',
        { pre: '  (x + 7) ÷ 3 = 9\n  ↓ 等式两边同时乘 3\n        x + 7 = 27\n  ↓ 等式两边同时减去 7\n            x = 20' },
        '检验：(20 + 7) ÷ 3 = 27 ÷ 3 = 9，左边 = 右边 ✓。',
        '⚠️ 算完一定要把解代回括号里先算括号，再算外面的乘或除！',
      ],
    },
    gen(r) {
      const v = pickV(r);
      const a = r.int(2, 9);
      const minus = r.bool();
      const op = minus ? '-' : '+';
      if (r.chance(0.75)) {
        const b = r.int(2, 25);
        const inner = r.int(2, 28);
        const x = minus ? inner + b : inner;
        const actualInner = minus ? inner : x + b;
        const c = a * actualInner;
        const flip = !minus && r.chance(0.2);
        const inStr = flip ? `${b} + ${v}` : `${v} ${op} ${b}`;
        const L = `${a}(${inStr})`;
        return {
          q: `解方程：${L} = ${c}\n${v} = {0}`,
          answer: [num(x)],
          steps: [
            `把 (${inStr}) 看成一个整体，先等式两边同时除以 ${a}：`,
            solve([
              [L, c],
              `等式两边同时除以 ${a}`,
              [inStr, `${c} ÷ ${a}`],
              [inStr, actualInner],
              `等式两边同时${minus ? '加上' : '减去'} ${b}`,
              [v, `${actualInner} ${minus ? '+' : '-'} ${b}`],
              [v, x],
            ]),
            checkLine(L, c, x, v),
          ],
          hint: `先把括号看成一个整体，两边同时除以 ${a}`,
        };
      }
      // (x ± b) ÷ a = c
      const b = r.int(2, 25);
      let c, inner, x;
      if (minus) {
        c = r.int(2, 20); inner = a * c; x = inner + b;
      } else {
        const minC = Math.ceil((b + 2) / a);
        c = r.int(minC, minC + 14); inner = a * c; x = inner - b;
      }
      const inStr = `${v} ${op} ${b}`;
      const L = `(${inStr}) ÷ ${a}`;
      return {
        q: `解方程：${L} = ${c}\n${v} = {0}`,
        answer: [num(x)],
        steps: [
          `把 (${inStr}) 看成一个整体，先等式两边同时乘 ${a}：`,
          solve([
            [L, c],
            `等式两边同时乘 ${a}`,
            [inStr, `${c} × ${a}`],
            [inStr, inner],
            `等式两边同时${minus ? '加上' : '减去'} ${b}`,
            [v, `${inner} ${minus ? '+' : '-'} ${b}`],
            [v, x],
          ]),
          checkLine(L, c, x, v),
        ],
        hint: `先把括号看成一个整体，两边同时乘 ${a}`,
      };
    },
  },
  {
    id: 'fc-s2-mix', topic: 'fc', grade: 5, term: 1, unit: U4, level: 2, name: '两步方程综合',
    tip: '没有括号时先消加减再消乘除；有括号时先把括号看成一个整体；减号后有 x 先把那块加到另一边',
    lesson: {
      title: '两步方程综合',
      body: [
        '这一章学了五类两步方程，秘诀都是**「看成一个整体，化两步为一步」**：',
        { pre: '3x + 8 = 29     把 3x 看成整体 → 先减 8，再除以 3\n4x - 9 = 27     把 4x 看成整体 → 先加 9，再除以 4\n50 - 3x = 14    把 3x 看成整体 → 先两边加 3x，再减 14，再除以 3\nx ÷ 4 + 7 = 15  把 x ÷ 4 看成整体 → 先减 7，再乘 4\n3(x + 5) = 33   把 (x + 5) 看成整体 → 先除以 3，再减 5' },
        '看一眼方程，先问自己：**这一步要把哪一块看成一个整体？**想清楚再动笔，一步都不会乱。',
        '如果遇到 4(20 - x) = 32 也不怕：先把 (20 - x) 看成整体，两边除以 4 得 20 - x = 8，再解 x = 12！',
        '⚠️ 每道题算完都把答案代回原方程按运算顺序算一遍，左边等于右边才算过关！',
      ],
    },
    gen(r) {
      const v = pickV(r);
      const kind = r.int(0, 6);
      let L, R, x, rows, intro, hint;
      if (kind === 0) {
        const a = r.int(2, 10), b = r.int(4, 65); x = r.int(2, 30); const ax = a * x, c = ax + b;
        L = r.chance(0.3) ? `${b} + ${a}${v}` : `${a}${v} + ${b}`; R = `${c}`;
        intro = `把 ${a}${v} 看成一个整体，先消加法，再消乘法：`;
        rows = [[L, R], `等式两边同时减去 ${b}`, [`${a}${v}`, ax], `等式两边同时除以 ${a}`, [v, x]];
        hint = `先两边同时减去 ${b}`;
      } else if (kind === 1) {
        const a = r.int(2, 10); x = r.int(3, 30); const ax = a * x, b = r.int(3, Math.min(65, ax - 2)), c = ax - b;
        L = `${a}${v} - ${b}`; R = `${c}`;
        intro = `把 ${a}${v} 看成一个整体，先消减法，再消乘法：`;
        rows = [[L, R], `等式两边同时加上 ${b}`, [`${a}${v}`, ax], `等式两边同时除以 ${a}`, [v, x]];
        hint = `先两边同时加上 ${b}`;
      } else if (kind === 2) {
        const a = r.int(2, 10); x = r.int(2, 22); const ax = a * x, c = r.int(4, 65), b = ax + c;
        L = `${b} - ${a}${v}`; R = `${c}`;
        intro = `${a}${v} 在减号后面，先等式两边同时加上 ${a}${v}：`;
        rows = [[L, R], `等式两边同时加上 ${a}${v}`, [b, `${c} + ${a}${v}`], `等式左右交换，两边同时减去 ${c}`, [`${a}${v}`, ax], `等式两边同时除以 ${a}`, [v, x]];
        hint = `${a}${v} 在减号后面，先两边同时加上 ${a}${v}`;
      } else if (kind === 3) {
        const a = r.int(2, 9), minus = r.bool();
        let b, c, q0;
        if (minus) { b = r.int(3, 30); c = r.int(2, 30); q0 = b + c; x = a * q0; L = `${v} ÷ ${a} - ${b}`; }
        else { q0 = r.int(2, 24); x = a * q0; b = r.int(3, 45); c = q0 + b; L = `${v} ÷ ${a} + ${b}`; }
        R = `${c}`;
        intro = `把 ${v} ÷ ${a} 看成一个整体，先消${minus ? '减法' : '加法'}，再两边同时乘 ${a}：`;
        rows = [[L, R], `等式两边同时${minus ? '加上' : '减去'} ${b}`, [`${v} ÷ ${a}`, q0], `等式两边同时乘 ${a}`, [v, x]];
        hint = `先把 ${v} ÷ ${a} 看成一个整体`;
      } else if (kind === 4) {
        const a = r.int(2, 9), minus = r.bool(), b = r.int(2, 22), inner = r.int(2, 24);
        x = minus ? inner + b : inner; const act = minus ? inner : x + b; const c = a * act;
        const op = minus ? '-' : '+';
        L = `${a}(${v} ${op} ${b})`; R = `${c}`;
        intro = `把 (${v} ${op} ${b}) 看成一个整体，先等式两边同时除以 ${a}：`;
        rows = [[L, R], `等式两边同时除以 ${a}`, [`${v} ${op} ${b}`, act], `等式两边同时${minus ? '加上' : '减去'} ${b}`, [v, x]];
        hint = `先两边同时除以 ${a}`;
      } else if (kind === 5) {
        const a = r.int(2, 8), minus = r.bool(), b = r.int(2, 22);
        let c, inner;
        if (minus) { c = r.int(2, 18); inner = a * c; x = inner + b; }
        else { const minC = Math.ceil((b + 2) / a); c = r.int(minC, minC + 12); inner = a * c; x = inner - b; }
        const op = minus ? '-' : '+';
        L = `(${v} ${op} ${b}) ÷ ${a}`; R = `${c}`;
        intro = `把 (${v} ${op} ${b}) 看成一个整体，先等式两边同时乘 ${a}：`;
        rows = [[L, R], `等式两边同时乘 ${a}`, [`${v} ${op} ${b}`, inner], `等式两边同时${minus ? '加上' : '减去'} ${b}`, [v, x]];
        hint = `先两边同时乘 ${a}`;
      } else {
        const a = r.int(2, 8), inner = r.int(2, 20); x = r.int(2, 22); const b = x + inner, c = a * inner;
        L = `${a}(${b} - ${v})`; R = `${c}`;
        intro = `把 (${b} - ${v}) 看成一个整体，先等式两边同时除以 ${a}：`;
        rows = [[L, R], `等式两边同时除以 ${a}`, [`${b} - ${v}`, inner], `等式两边同时加上 ${v}`, [b, `${inner} + ${v}`], `等式左右交换，两边同时减去 ${inner}`, [v, x]];
        hint = `先两边同时除以 ${a}，再注意 ${v} 在减号后面`;
      }
      return {
        q: `解方程：${L} = ${R}\n${v} = {0}`,
        answer: [num(x)],
        steps: [intro, solve(rows), checkLine(L, R, x, v)],
        hint,
      };
    },
  },
);

// ======================= 五、解复杂方程 =======================
S.push(
  {
    id: 'fc-s3-like-step', topic: 'fc', grade: 5, term: 1, unit: U5, level: 2, name: '合并同类项（分步）',
    tip: '先把含 x 的项合并成一项（x 就是 1x），再两边同时除以合并后的系数',
    lesson: {
      title: '合并同类项解方程',
      body: [
        '例 1：解方程 2x + 3x = 45。左边有两个含 x 的项，还记得第一章学的**合并同类项**吗？',
        { fig: strip([['x', 'x'], '+', ['x', 'x', 'x'], '=', ['x', 'x', 'x', 'x', 'x']]) },
        '2 个 x 加 3 个 x 是 5 个 x，先把左边合并成 5x，立刻变成学过的一步方程！',
        { pre: '  2x + 3x = 45\n  ↓ 合并同类项（2 + 3 = 5）\n       5x = 45\n  ↓ 等式两边同时除以 5\n        x = 45 ÷ 5\n        x = 9' },
        '例 2：解方程 7x - x = 42。记住单独的 **x 就是 1x**：',
        { pre: '  7x - x = 42\n  ↓ 合并同类项（7 - 1 = 6）\n      6x = 42\n  ↓ 等式两边同时除以 6\n       x = 7' },
        '检验：7 × 7 - 7 = 49 - 7 = 42，左边 = 右边 ✓。',
        '⚠️ 常见错误：把 x + 4x 算成 4x，或把 7x - x 算成 7。记住：**单独的 x 是 1 个 x**，千万别漏掉 1！',
      ],
    },
    gen(r) {
      const v = pickV(r);
      const minus = r.chance(0.45);
      let a, b, k;
      if (minus) {
        a = r.int(4, 12);
        b = r.chance(0.3) ? 1 : r.int(2, a - 2);
        k = a - b;
      } else {
        a = r.chance(0.25) ? 1 : r.int(2, 9);
        b = a === 1 ? r.int(2, 9) : (r.chance(0.25) ? 1 : r.int(2, 9));
        k = a + b;
      }
      const x = r.int(2, 25), c = k * x;
      const op = minus ? '-' : '+';
      const L = `${co(a, v)} ${op} ${co(b, v)}`;
      const oneTip = a === 1 || b === 1 ? `（${v} 就是 1${v}）` : '';
      return {
        q: `解方程：${L} = ${c}\n① 先合并同类项，得 {0}${v} = ${c}\n② 再解一步乘法方程，得 ${v} = {1}`,
        answer: [num(k), num(x)],
        steps: [
          `先合并左边的同类项${oneTip}，再等式两边同时除以 ${k}：`,
          solve([
            [L, c],
            `合并同类项（${a} ${op} ${b} = ${k}）`,
            [`${k}${v}`, c],
            `等式两边同时除以 ${k}`,
            [v, `${c} ÷ ${k}`],
            [v, x],
          ]),
          checkLine(L, c, x, v),
        ],
        hint: `先算 (${a} ${op} ${b}) 个 ${v}，别忘了单独的 ${v} 是 1${v}`,
      };
    },
  },
  {
    id: 'fc-s3-like', topic: 'fc', grade: 5, term: 1, unit: U5, level: 2, name: '合并同类项解方程',
    tip: '先把所有含 x 的项从左往右合并成一项，再两边同时除以它的系数',
    lesson: {
      title: '直接解合并同类项方程',
      body: [
        '不管左边有两项还是三项含 x 的项，都**先把系数相加减，合并成一项**，再一步解出 x。',
        '例 1：解方程 x + 5x = 78。',
        { pre: '  x + 5x = 78\n  ↓ 合并同类项（1 + 5 = 6）\n      6x = 78\n  ↓ 等式两边同时除以 6\n       x = 13' },
        '例 2：三项也可以一次合并！解方程 4x + 5x - 3x = 42。',
        { pre: '  4x + 5x - 3x = 42\n  ↓ 合并同类项（4 + 5 - 3 = 6）\n            6x = 42\n  ↓ 等式两边同时除以 6\n             x = 7' },
        '如果合并完系数正好是 1，像 3x - 2x = 15，合并后直接就是 x = 15！',
        '检验：4 × 7 + 5 × 7 - 3 × 7 = 28 + 35 - 21 = 42，左边 = 右边 ✓。',
        '⚠️ 合并时看清每一项前面的加号和减号，别把减看成加。',
      ],
    },
    gen(r) {
      const v = pickV(r);
      const kind = r.int(0, 2);
      let L, k, x, c, why;
      if (kind === 0) {
        const a = r.chance(0.25) ? 1 : r.int(2, 10);
        const b = a === 1 ? r.int(2, 10) : (r.chance(0.25) ? 1 : r.int(2, 10));
        k = a + b; x = r.int(2, 28); c = k * x;
        L = `${co(a, v)} + ${co(b, v)}`;
        why = `${a} + ${b} = ${k}`;
      } else if (kind === 1) {
        const a = r.int(3, 14);
        const b = r.chance(0.25) ? 1 : r.int(2, a - 1);
        k = a - b; x = r.int(2, 28); c = k * x;
        L = `${co(a, v)} - ${co(b, v)}`;
        why = `${a} - ${b} = ${k}`;
      } else {
        const a = r.int(2, 9), b = r.int(2, 8), d = r.int(1, a + b - 2);
        k = a + b - d; x = r.int(2, 24); c = k * x;
        L = `${co(a, v)} + ${co(b, v)} - ${co(d, v)}`;
        why = `${a} + ${b} - ${d} = ${k}`;
      }
      const rows = k === 1
        ? [[L, c], `合并同类项（${why}）`, [v, c]]
        : [[L, c], `合并同类项（${why}）`, [`${k}${v}`, c], `等式两边同时除以 ${k}`, [v, `${c} ÷ ${k}`], [v, x]];
      return {
        q: `解方程：${L} = ${c}\n${v} = {0}`,
        answer: [num(x)],
        steps: [`先把左边含 ${v} 的项合并成一项：`, solve(rows), checkLine(L, c, x, v)],
        hint: `先把含 ${v} 的项合并起来`,
      };
    },
  },
  {
    id: 'fc-s3-like2', topic: 'fc', grade: 5, term: 1, unit: U5, level: 2, name: '合并后再两步解',
    tip: '先带着符号把含 x 的项合并（常数不要和 x 合并），再按两步方程解',
    lesson: {
      title: '先合并同类项，再两步解方程',
      body: [
        '例 1：解方程 3x + 8 + 2x = 33。左边既有含 x 的项（3x 和 2x），又有单独的数（+ 8）。',
        '第一步：**只把含 x 的项合并**（3x + 2x = 5x），+ 8 照抄下来，变成两步方程 5x + 8 = 33！',
        { pre: '  3x + 8 + 2x = 33\n  ↓ 合并同类项（3x + 2x = 5x）\n       5x + 8 = 33\n  ↓ 等式两边同时减去 8\n           5x = 25\n  ↓ 等式两边同时除以 5\n            x = 5' },
        '例 2：带减号时，**符号要跟着后面的项一起走**！解方程 6x - 5 + 2x = 43：',
        { pre: '  6x - 5 + 2x = 43\n  ↓ 合并同类项（6x + 2x = 8x，- 5 照抄）\n       8x - 5 = 43\n  ↓ 等式两边同时加上 5\n           8x = 48\n  ↓ 等式两边同时除以 8\n            x = 6' },
        '再看 7x + 4 - 2x = 29：减号在 2x 前面，所以是 7x - 2x = 5x，+ 4 照抄，得 5x + 4 = 29，x = 5。',
        '检验：7 × 5 + 4 - 2 × 5 = 35 + 4 - 10 = 29，左边 = 右边 ✓。',
        '⚠️ 常见错误：①把 3x + 8 合并成 11x（盒子和数不能合并！）；②把 6x - 5 + 2x 算成 4x - 5（减号是 5 的，不是 2x 的）。',
      ],
    },
    gen(r) {
      const v = pickV(r);
      const kind = r.int(0, 3);
      let L, k, b, d, x, plusB, mergeNote;
      if (kind === 0) {
        // ax + b + cx = d
        const a = r.chance(0.25) ? 1 : r.int(2, 7);
        const c0 = a === 1 ? r.int(2, 7) : (r.chance(0.25) ? 1 : r.int(2, 7));
        k = a + c0; x = r.int(2, 20); b = r.int(3, 50); d = k * x + b;
        L = `${co(a, v)} + ${b} + ${co(c0, v)}`;
        plusB = true; mergeNote = `${co(a, v)} + ${co(c0, v)} = ${k}${v}`;
      } else if (kind === 1) {
        // ax - b + cx = d（保证 a*x > b，不出现负数）
        const a = r.int(2, 8), c0 = r.int(1, 7);
        k = a + c0; x = r.int(3, 20);
        b = r.int(2, Math.min(40, a * x - 1)); d = k * x - b;
        L = `${co(a, v)} - ${b} + ${co(c0, v)}`;
        plusB = false; mergeNote = `${co(a, v)} + ${co(c0, v)} = ${k}${v}，- ${b} 照抄`;
      } else if (kind === 2) {
        // ax + b - cx = d
        const a = r.int(4, 11), c0 = r.int(1, a - 2);
        k = a - c0; x = r.int(2, 20); b = r.int(3, 45); d = k * x + b;
        L = `${co(a, v)} + ${b} - ${co(c0, v)}`;
        plusB = true; mergeNote = `${co(a, v)} - ${co(c0, v)} = ${k}${v}，+ ${b} 照抄`;
      } else {
        // ax - b - cx = d（保证 kx > b，且 ax > b）
        const a = r.int(5, 11), c0 = r.int(1, a - 2);
        k = a - c0; x = r.int(3, 20);
        b = r.int(2, Math.min(35, k * x - 2)); d = k * x - b;
        L = `${co(a, v)} - ${b} - ${co(c0, v)}`;
        plusB = false; mergeNote = `${co(a, v)} - ${co(c0, v)} = ${k}${v}，- ${b} 照抄`;
      }
      const kx = k * x;
      const mid = `${k}${v} ${plusB ? '+' : '-'} ${b}`;
      return {
        q: `解方程：${L} = ${d}\n${v} = {0}`,
        answer: [num(x)],
        steps: [
          `先把含 ${v} 的项合并（注意每项前面的符号），变成两步方程再解：`,
          solve([
            [L, d],
            `合并同类项（${mergeNote}）`,
            [mid, d],
            `等式两边同时${plusB ? '减去' : '加上'} ${b}`,
            [`${k}${v}`, `${d} ${plusB ? '-' : '+'} ${b}`],
            [`${k}${v}`, kx],
            `等式两边同时除以 ${k}`,
            [v, `${kx} ÷ ${k}`],
            [v, x],
          ]),
          checkLine(L, d, x, v),
        ],
        hint: `带着符号先把含 ${v} 的项合并，常数不动`,
      };
    },
  },
  {
    id: 'fc-s3-both-step', topic: 'fc', grade: 5, term: 1, unit: U5, level: 2, name: '两边都有 x（分步）',
    tip: '等式两边同时减去右边含 x 的那一项（像天平两边同时拿走同样多的盒子），变成两步方程',
    lesson: {
      title: '两边都有未知数：ax + b = cx + d',
      body: [
        '例：解方程 3x + 8 = x + 24。等号左边和右边**都有 x**，怎么办？',
        '用天平想一想：左盘有 3 个盒子和 8 克，右盘有 1 个盒子和 24 克。',
        { fig: balance(['x', 'x', 'x', '8'], ['x', '24'], { caption: '3x + 8 = x + 24' }) },
        '只要**两边同时拿走 1 个盒子 x**，天平仍然平衡！右盘的 x 就消失了！',
        { fig: balance(['x', 'x', 'x', '8'], ['x', '24'], { out: [['L', 0], ['R', 0]], caption: '两边同时拿走 x，变成 2x + 8 = 24' }) },
        '写成算式，就是**等式两边同时减去 x**，然后按两步方程解：',
        { pre: '  3x + 8 = x + 24\n  ↓ 等式两边同时减去 x\n  2x + 8 = 24\n  ↓ 等式两边同时减去 8\n      2x = 16\n  ↓ 等式两边同时除以 2\n       x = 8' },
        '检验：左边 = 3 × 8 + 8 = 32，右边 = 8 + 24 = 32，左边 = 右边 ✓。',
        '⚠️ 常见错误：把右边的 + 2x 拿到左边时写成 5x + 2x = 7x！记住是**两边同时减去较小的那个 cx**，不是加上。',
      ],
    },
    gen(r) {
      const v = pickV(r);
      const c = r.chance(0.35) ? 1 : r.int(2, 5);
      const k = r.chance(0.15) ? 1 : r.int(2, 6);
      const a = c + k;
      const x = r.int(2, 20), b = r.int(2, 40), d = b + k * x;
      const L = `${co(a, v)} + ${b}`, R = `${co(c, v)} + ${d}`;
      const showFig = v === 'x' && a <= 5 && r.chance(0.5);
      const figObj = showFig ? { fig: balance([...Array(a).fill('x'), `${b}`], [...Array(c).fill('x'), `${d}`]) } : {};
      let q, answer, rows;
      if (k === 1) {
        q = `解方程：${L} = ${R}\n① 等式两边同时减去 ${co(c, v)}，得 ${v} + ${b} = {0}\n② 再两边同时减去 ${b}，得 ${v} = {1}`;
        answer = [num(d), num(x)];
        rows = [
          [L, R],
          `等式两边同时减去 ${co(c, v)}`,
          [`${v} + ${b}`, d],
          `等式两边同时减去 ${b}`,
          [v, `${d} - ${b}`],
          [v, x],
        ];
      } else if (r.chance(0.55)) {
        q = `解方程：${L} = ${R}\n① 等式两边同时减去 ${co(c, v)}，左边剩 {0}${v} + ${b}，右边剩 ${d}\n② 再两边同时减去 ${b}，右边变成 {1}\n③ 最后求出 ${v} = {2}`;
        answer = [num(k), num(d - b), num(x)];
        rows = [
          [L, R],
          `等式两边同时减去 ${co(c, v)}`,
          [`${k}${v} + ${b}`, d],
          `等式两边同时减去 ${b}`,
          [`${k}${v}`, `${d} - ${b}`],
          [`${k}${v}`, d - b],
          `等式两边同时除以 ${k}`,
          [v, `${d - b} ÷ ${k}`],
          [v, x],
        ];
      } else {
        q = `解方程：${L} = ${R}\n① 等式两边同时减去 ${co(c, v)}，得 ${k}${v} + ${b} = {0}\n② 两边同时减去 ${b}，得 ${k}${v} = {1}\n③ 两边同时除以 ${k}，得 ${v} = {2}`;
        answer = [num(d), num(d - b), num(x)];
        rows = [
          [L, R],
          `等式两边同时减去 ${co(c, v)}`,
          [`${k}${v} + ${b}`, d],
          `等式两边同时减去 ${b}`,
          [`${k}${v}`, `${d} - ${b}`],
          [`${k}${v}`, d - b],
          `等式两边同时除以 ${k}`,
          [v, `${d - b} ÷ ${k}`],
          [v, x],
        ];
      }
      return {
        q,
        ...figObj,
        answer,
        steps: [
          `两边都有 ${v}，像天平一样两边同时拿走 ${co(c, v)}，让右边不再含 ${v}：`,
          solve(rows),
          checkLine(L, R, x, v),
        ],
        hint: `等式两边同时减去 ${co(c, v)}`,
      };
    },
  },
  {
    id: 'fc-s3-both', topic: 'fc', grade: 5, term: 1, unit: U5, level: 3, name: '两边都有 x（加号）',
    tip: '哪一边的 x 少，就等式两边同时减去那一个含 x 的项，绝不会出现负数',
    lesson: {
      title: '直接解两边都有 x 的方程',
      body: [
        '例 1：解方程 5x + 6 = 2x + 21。右边 2x 比左边 5x 少，两边同时减去 2x：',
        { pre: '  5x + 6 = 2x + 21\n  ↓ 等式两边同时减去 2x\n  3x + 6 = 21\n  ↓ 等式两边同时减去 6\n      3x = 15\n  ↓ 等式两边同时除以 3\n       x = 5' },
        '例 2：如果**右边的 x 更多**呢？看 2x + 21 = 5x + 6！',
        '聪明的办法：可以**先把等式左右交换**变成 5x + 6 = 2x + 21；或者直接**两边同时减去较小的 2x**：',
        { pre: '  2x + 21 = 5x + 6\n  ↓ 等式两边同时减去 2x\n       21 = 3x + 6\n  ↓ 等式左右交换，两边同时减去 6\n       3x = 15\n  ↓ 等式两边同时除以 3\n        x = 5' },
        '检验：左边 = 2 × 5 + 21 = 31，右边 = 5 × 5 + 6 = 31，左边 = 右边 ✓。',
        '⚠️ 口诀：**两边都有 x，同减小的那个**。这样大减小，永远不会出现不够减！',
      ],
    },
    gen(r) {
      const v = pickV(r);
      const kind = r.int(0, 2);
      const c = r.chance(0.3) ? 1 : r.int(2, 7);
      const k = r.chance(0.15) ? 1 : r.int(2, 7);
      const a = c + k;
      const x = r.int(2, 24);
      let L, R, rows, intro;
      if (kind === 0) {
        const b = r.int(3, 50), d = b + k * x;
        L = `${co(a, v)} + ${b}`; R = `${co(c, v)} + ${d}`;
        intro = `右边 ${co(c, v)} 较小，等式两边同时减去 ${co(c, v)}：`;
        rows = [
          [L, R],
          `等式两边同时减去 ${co(c, v)}`,
          [`${co(k, v)} + ${b}`, d],
          `等式两边同时减去 ${b}`,
          [co(k, v), `${d} - ${b}`],
          ...(k === 1 ? [[v, x]] : [[`${k}${v}`, k * x], `等式两边同时除以 ${k}`, [v, `${k * x} ÷ ${k}`], [v, x]]),
        ];
      } else if (kind === 1) {
        // 右边 x 更多：cx + d = ax + b
        const b = r.int(3, 50), d = b + k * x;
        L = `${co(c, v)} + ${d}`; R = `${co(a, v)} + ${b}`;
        intro = `左边 ${co(c, v)} 较小，等式两边同时减去 ${co(c, v)}（不会出现负数）：`;
        rows = [
          [L, R],
          `等式两边同时减去 ${co(c, v)}`,
          [d, `${co(k, v)} + ${b}`],
          `等式左右交换，两边同时减去 ${b}`,
          [co(k, v), `${d} - ${b}`],
          ...(k === 1 ? [[v, x]] : [[`${k}${v}`, k * x], `等式两边同时除以 ${k}`, [v, `${k * x} ÷ ${k}`], [v, x]]),
        ];
      } else {
        // ax = cx + d 或 cx + d = ax
        const d = k * x;
        const flip = r.bool();
        L = flip ? `${co(c, v)} + ${d}` : co(a, v);
        R = flip ? co(a, v) : `${co(c, v)} + ${d}`;
        intro = `等式两边同时减去 ${co(c, v)}：`;
        rows = flip
          ? [
              [L, R],
              `等式两边同时减去 ${co(c, v)}`,
              [d, co(k, v)],
              ...(k === 1 ? ['等式左右交换', [v, x]] : [`等式左右交换，两边同时除以 ${k}`, [v, `${d} ÷ ${k}`], [v, x]]),
            ]
          : [
              [L, R],
              `等式两边同时减去 ${co(c, v)}`,
              [co(k, v), d],
              ...(k === 1 ? [] : [`等式两边同时除以 ${k}`, [v, `${d} ÷ ${k}`], [v, x]]),
            ];
      }
      return {
        q: `解方程：${L} = ${R}\n${v} = {0}`,
        answer: [num(x)],
        steps: [intro, solve(rows), checkLine(L, R, x, v)],
        hint: `两边都有 ${v}，先两边同时减去系数较小的 ${co(c, v)}`,
      };
    },
  },
  {
    id: 'fc-s3-both-sub', topic: 'fc', grade: 5, term: 1, unit: U5, level: 3, name: '两边都有 x（含减号）',
    tip: '两边有 +cx 就同减较小的 cx；遇到 - dx 就两边同加 dx（两边都是减号时，同加减得更多的那一项）',
    lesson: {
      title: '两边都有 x（含减号）',
      body: [
        '两边都有 x 且带减号时，记住一条总原则：**先消去一边含 x 的项，保证每一步都不会出现不够减！**',
        '【情况 1】5x - 8 = 2x + 13：两边都是「加」着 x，同样**两边同时减去较小的 2x**：',
        { pre: '  5x - 8 = 2x + 13\n  ↓ 等式两边同时减去 2x\n  3x - 8 = 13\n  ↓ 等式两边同时加上 8\n      3x = 21\n  ↓ 等式两边同时除以 3\n       x = 7' },
        '【情况 2】12 + 2x = 47 - 3x：右边是「- 3x」，**两边同时加上 3x**，右边的 3x 就抵消了！',
        { pre: '  12 + 2x = 47 - 3x\n  ↓ 等式两边同时加上 3x\n  12 + 5x = 47\n  ↓ 等式两边同时减去 12\n       5x = 35\n  ↓ 等式两边同时除以 5\n        x = 7' },
        '【情况 3】60 - 5x = 42 - 2x：两边都是减号，5x 减得更多，**两边同时加上 5x**！左边变成 60；右边 42 - 2x + 5x，先用 2x 抵消 - 2x，还多加 3x，变成 42 + 3x：',
        { pre: '  60 - 5x = 42 - 2x\n  ↓ 等式两边同时加上 5x（把 5x 拆成 2x + 3x）\n       60 = 42 + 3x\n  ↓ 等式左右交换，两边同时减去 42\n       3x = 18\n  ↓ 等式两边同时除以 3\n        x = 6' },
        '检验：左边 = 60 - 5 × 6 = 30，右边 = 42 - 2 × 6 = 30，左边 = 右边 ✓。',
        '⚠️ 千万别看错加减号：消去「+ cx」要两边减 cx，消去「- dx」要两边加 dx！',
      ],
    },
    gen(r) {
      const v = pickV(r);
      const kind = r.int(0, 3);
      let L, R, x, rows, intro, hint;
      if (kind === 0) {
        // ax - b = cx + d
        const c = r.chance(0.3) ? 1 : r.int(2, 6);
        const k = r.int(2, 6), a = c + k;
        x = r.int(3, 20);
        const b = r.int(2, Math.min(40, k * x - 2)), d = k * x - b;
        L = `${co(a, v)} - ${b}`; R = `${co(c, v)} + ${d}`;
        intro = `等式两边同时减去 ${co(c, v)}，变成熟悉的两步方程：`;
        rows = [
          [L, R],
          `等式两边同时减去 ${co(c, v)}`,
          [`${k}${v} - ${b}`, d],
          `等式两边同时加上 ${b}`,
          [`${k}${v}`, `${d} + ${b}`],
          [`${k}${v}`, k * x],
          `等式两边同时除以 ${k}`,
          [v, `${k * x} ÷ ${k}`],
          [v, x],
        ];
        hint = `先两边同时减去 ${co(c, v)}`;
      } else if (kind === 1) {
        // cx + d = ax - b
        const c = r.chance(0.3) ? 1 : r.int(2, 6);
        const k = r.int(2, 6), a = c + k;
        x = r.int(3, 20);
        const b = r.int(2, Math.min(40, k * x - 2)), d = k * x - b;
        L = `${co(c, v)} + ${d}`; R = `${co(a, v)} - ${b}`;
        intro = `左边 ${co(c, v)} 较小，先等式两边同时减去 ${co(c, v)}：`;
        rows = [
          [L, R],
          `等式两边同时减去 ${co(c, v)}`,
          [d, `${k}${v} - ${b}`],
          `等式左右交换，两边同时加上 ${b}`,
          [`${k}${v}`, `${d} + ${b}`],
          [`${k}${v}`, k * x],
          `等式两边同时除以 ${k}`,
          [v, `${k * x} ÷ ${k}`],
          [v, x],
        ];
        hint = `先两边同时减去较小的 ${co(c, v)}`;
      } else if (kind === 2) {
        // a + bx = c - dx（或左右调换）
        const b = r.int(1, 6), d = r.int(1, 6), k = b + d;
        x = r.int(2, 18);
        const a = r.int(3, 45), c = a + k * x;
        const flip = r.bool();
        L = flip ? `${c} - ${co(d, v)}` : `${a} + ${co(b, v)}`;
        R = flip ? `${a} + ${co(b, v)}` : `${c} - ${co(d, v)}`;
        intro = `看到「- ${co(d, v)}」，等式两边同时加上 ${co(d, v)}，把减号消掉：`;
        rows = flip
          ? [
              [L, R],
              `等式两边同时加上 ${co(d, v)}`,
              [c, `${a} + ${k}${v}`],
              `等式左右交换，两边同时减去 ${a}`,
              [`${k}${v}`, `${c} - ${a}`],
              [`${k}${v}`, k * x],
              `等式两边同时除以 ${k}`,
              [v, `${k * x} ÷ ${k}`],
              [v, x],
            ]
          : [
              [L, R],
              `等式两边同时加上 ${co(d, v)}`,
              [`${a} + ${k}${v}`, c],
              `等式两边同时减去 ${a}`,
              [`${k}${v}`, `${c} - ${a}`],
              [`${k}${v}`, k * x],
              `等式两边同时除以 ${k}`,
              [v, `${k * x} ÷ ${k}`],
              [v, x],
            ];
        hint = `等式两边同时加上 ${co(d, v)}`;
      } else {
        // a - bx = c - dx（b > d，保证 a > bx 且 c > dx）
        const d = r.chance(0.35) ? 1 : r.int(2, 5);
        const k = r.chance(0.2) ? 1 : r.int(2, 5), b = d + k;
        x = r.int(2, 16);
        const rem = r.int(3, 40), c = rem + d * x, a = rem + b * x;
        const flip = r.chance(0.35);
        L = flip ? `${c} - ${co(d, v)}` : `${a} - ${co(b, v)}`;
        R = flip ? `${a} - ${co(b, v)}` : `${c} - ${co(d, v)}`;
        intro = `两边都减去了含 ${v} 的项，${co(b, v)} 减得更多，等式两边同时加上 ${co(b, v)}：`;
        const splitNote = `等式两边同时加上 ${co(b, v)}（- ${co(d, v)} + ${co(b, v)} = + ${co(k, v)}）`;
        rows = flip
          ? [
              [L, R],
              splitNote,
              [`${c} + ${co(k, v)}`, a],
              `等式两边同时减去 ${c}`,
              [co(k, v), `${a} - ${c}`],
              ...(k === 1 ? [[v, x]] : [[`${k}${v}`, k * x], `等式两边同时除以 ${k}`, [v, `${k * x} ÷ ${k}`], [v, x]]),
            ]
          : [
              [L, R],
              splitNote,
              [a, `${c} + ${co(k, v)}`],
              `等式左右交换，两边同时减去 ${c}`,
              [co(k, v), `${a} - ${c}`],
              ...(k === 1 ? [[v, x]] : [[`${k}${v}`, k * x], `等式两边同时除以 ${k}`, [v, `${k * x} ÷ ${k}`], [v, x]]),
            ];
        hint = `两边同时加上减得更多的 ${co(b, v)}`;
      }
      return {
        q: `解方程：${L} = ${R}\n${v} = {0}`,
        answer: [num(x)],
        steps: [intro, solve(rows), checkLine(L, R, x, v)],
        hint,
      };
    },
  },
  {
    id: 'fc-s3-expand', topic: 'fc', grade: 5, term: 1, unit: U5, level: 3, name: '去括号解方程',
    tip: '先用乘法分配律去括号（外面乘括号里每一项），再合并同类项、按前面学过的方法解',
    lesson: {
      title: '去括号解方程',
      body: [
        '当括号外面还有别的项，或者**等号两边都有括号**时，用**乘法分配律去括号**就能化繁为简！',
        '复习乘法分配律：a(x + b) = ax + ab，a(x - b) = ax - ab。括号外的数要**分别乘括号里的每一项**。',
        '例 1：解方程 3(x + 4) + 2x = 37。先去括号，再合并同类项：',
        { pre: '  3(x + 4) + 2x = 37\n  ↓ 用乘法分配律去括号（3 × 4 = 12）\n  3x + 12 + 2x = 37\n  ↓ 合并同类项（3x + 2x = 5x）\n       5x + 12 = 37\n  ↓ 等式两边同时减去 12\n            5x = 25\n  ↓ 等式两边同时除以 5\n             x = 5' },
        '例 2：两边都有括号！解方程 5(x + 2) = 3(x + 6)。两边同时去括号，变成「两边都有 x」：',
        { pre: '  5(x + 2) = 3(x + 6)\n  ↓ 两边用乘法分配律去括号\n   5x + 10 = 3x + 18\n  ↓ 等式两边同时减去 3x\n   2x + 10 = 18\n  ↓ 等式两边同时减去 10\n        2x = 8\n  ↓ 等式两边同时除以 2\n         x = 4' },
        '检验：左边 = 5 × (4 + 2) = 30，右边 = 3 × (4 + 6) = 30，左边 = 右边 ✓。',
        '⚠️ 常见错误：去括号漏乘第二个数，把 5(x + 2) 写成 5x + 2！记住括号里的每个数都要乘外面的数。',
      ],
    },
    gen(r) {
      const v = pickV(r);
      const kind = r.int(0, 3);
      let L, R, x, rows, intro, hint;
      if (kind === 0) {
        // a(x + b) + c = d
        const a = r.int(2, 8), b = r.int(2, 14), c = r.int(3, 40);
        x = r.int(2, 20);
        const ab = a * b, s = ab + c, d = a * x + s;
        L = `${a}(${v} + ${b}) + ${c}`; R = `${d}`;
        intro = `用乘法分配律去括号，再合并常数后求解：`;
        rows = [
          [L, R],
          `用乘法分配律去括号（${a} × ${b} = ${ab}）`,
          [`${a}${v} + ${ab} + ${c}`, R],
          `合并常数（${ab} + ${c} = ${s}）`,
          [`${a}${v} + ${s}`, R],
          `等式两边同时减去 ${s}`,
          [`${a}${v}`, a * x],
          `等式两边同时除以 ${a}`,
          [v, x],
        ];
        hint = `先用乘法分配律把 ${a}(${v} + ${b}) 展开（也可以先两边同时减去 ${c}）`;
      } else if (kind === 1) {
        // a(x ± b) + cx = d
        const minus = r.bool();
        const a = r.int(2, 7), c = r.int(1, 6), k = a + c;
        const b = r.int(2, 10);
        x = minus ? b + r.int(2, 15) : r.int(2, 18);
        const ab = a * b, op = minus ? '-' : '+';
        const d = minus ? k * x - ab : k * x + ab;
        L = `${a}(${v} ${op} ${b}) + ${co(c, v)}`; R = `${d}`;
        intro = `先用乘法分配律去括号，再合并含 ${v} 的同类项：`;
        rows = [
          [L, R],
          `用乘法分配律去括号（${a} × ${b} = ${ab}）`,
          [`${a}${v} ${op} ${ab} + ${co(c, v)}`, R],
          `合并同类项（${a}${v} + ${co(c, v)} = ${k}${v}）`,
          [`${k}${v} ${op} ${ab}`, R],
          `等式两边同时${minus ? '加上' : '减去'} ${ab}`,
          [`${k}${v}`, k * x],
          `等式两边同时除以 ${k}`,
          [v, x],
        ];
        hint = `先去括号，再把含 ${v} 的项合并`;
      } else if (kind === 2) {
        // a(x + b) = c(x + d)
        const c = r.int(2, 6), k = r.int(1, 5), a = c + k;
        const g = gcd(c, k), step = k / g, u = c / g;
        const b = r.int(1, 9);
        const minM = Math.ceil((b + 2) / u);
        const m = r.int(minM, minM + 9);
        const d = b + m * step;
        x = m * u - b;
        const ab = a * b, cd = c * d;
        L = `${a}(${v} + ${b})`; R = `${c}(${v} + ${d})`;
        intro = `两边都用乘法分配律去括号，再把含 ${v} 的项移到一边：`;
        rows = [
          [L, R],
          '两边同时用乘法分配律去括号',
          [`${a}${v} + ${ab}`, `${c}${v} + ${cd}`],
          `等式两边同时减去 ${c}${v}`,
          [`${co(k, v)} + ${ab}`, cd],
          `等式两边同时减去 ${ab}`,
          [co(k, v), cd - ab],
          ...(k === 1 ? [] : [`等式两边同时除以 ${k}`, [v, x]]),
        ];
        hint = `两边先分别用乘法分配律去括号，别忘了括号里第二个数也要乘`;
      } else {
        // a(x - b) = c(x + d)
        const c = r.int(2, 6), k = r.int(1, 5), a = c + k;
        const g = gcd(c, k), step = k / g, u = c / g;
        const b = r.int(1, 9);
        const minM = Math.floor(b / step) + 1;
        const m = r.int(minM, minM + 7);
        const d = m * step - b;
        x = m * u + b;
        const ab = a * b, cd = c * d;
        L = `${a}(${v} - ${b})`; R = `${c}(${v} + ${d})`;
        intro = `两边先用乘法分配律去括号，再两边同时减去 ${c}${v}：`;
        rows = [
          [L, R],
          '两边同时用乘法分配律去括号',
          [`${a}${v} - ${ab}`, `${c}${v} + ${cd}`],
          `等式两边同时减去 ${c}${v}`,
          [`${co(k, v)} - ${ab}`, cd],
          `等式两边同时加上 ${ab}`,
          [co(k, v), ab + cd],
          ...(k === 1 ? [] : [`等式两边同时除以 ${k}`, [v, x]]),
        ];
        hint = `两边先去括号，再两边同时减去 ${c}${v}`;
      }
      return {
        q: `解方程：${L} = ${R}\n${v} = {0}`,
        answer: [num(x)],
        steps: [intro, solve(rows), checkLine(L, R, x, v)],
        hint,
      };
    },
  },
  {
    id: 'fc-s3-challenge', topic: 'fc', grade: 5, term: 1, unit: U5, level: 3, name: '方程综合挑战',
    tip: '四步通法：①去括号 ②合并同类项 ③两边同加减，把 x 聚到一边 ④两边同乘除；最后必检验',
    lesson: {
      title: '解方程四步通法',
      body: [
        '前五章学的各种方程，全都可以用**「解方程四步通法」**搞定：',
        { pre: '第 1 步  去括号      有括号就用乘法分配律展开（或把括号看成整体）\n第 2 步  合并同类项  把同一边含 x 的项合并、纯数合并\n第 3 步  聚拢 x      两边同加或同减，让含 x 的项只留在一边、数在另一边\n第 4 步  求出 x      两边同时除以 x 前面的系数（或乘以除数）' },
        '哪一步不需要就跳过！看一道综合例题：2(x + 3) + 3(x + 4) = 48。',
        { pre: '  2(x + 3) + 3(x + 4) = 48\n  ↓ 第 1 步：去括号\n      2x + 6 + 3x + 12 = 48\n  ↓ 第 2 步：合并同类项和常数\n              5x + 18 = 48\n  ↓ 第 3 步：等式两边同时减去 18\n                   5x = 30\n  ↓ 第 4 步：等式两边同时除以 5\n                    x = 6' },
        '检验：左边 = 2 × (6 + 3) + 3 × (6 + 4) = 18 + 30 = 48，右边 = 48，左边 = 右边 ✓。',
        '⚠️ 特别留意两个老陷阱：①减号或除号后面是 x（a - x、b - ax、a ÷ x）；②去括号漏乘括号里第二个数。每题做完必须检验！',
      ],
    },
    gen(r) {
      const v = pickV(r);
      const kind = r.int(0, 7);
      let L, R, x, rows, intro, hint;
      if (kind === 0) {
        // 易错一步带右边运算：a ÷ x = p + q 或 a - x = p × q
        if (r.bool()) {
          const p = r.int(2, 7), q = r.int(2, 7), b = p + q;
          x = r.int(3, 22); const a = b * x;
          L = `${a} ÷ ${v}`; R = `${p} + ${q}`;
          intro = `先算右边 ${p} + ${q} = ${b}，再注意 ${v} 在除号后面，两边同时乘 ${v}：`;
          rows = [[L, R], `先算右边 ${p} + ${q} = ${b}`, [L, b], `等式两边同时乘 ${v}`, [a, `${b}${v}`], `等式左右交换，两边同时除以 ${b}`, [v, x]];
          hint = `先算右边，再两边同时乘 ${v}`;
        } else {
          const p = r.int(4, 9), q = r.int(4, 9), b = p * q;
          x = r.int(6, 75); const a = b + x;
          L = `${a} - ${v}`; R = `${p} × ${q}`;
          intro = `先算右边 ${p} × ${q} = ${b}，再两边同时加上 ${v}：`;
          rows = [[L, R], `先算右边 ${p} × ${q} = ${b}`, [L, b], `等式两边同时加上 ${v}`, [a, `${b} + ${v}`], `等式左右交换，两边同时减去 ${b}`, [v, x]];
          hint = `先算右边，再两边同时加上 ${v}`;
        }
      } else if (kind === 1) {
        // b - ax = c
        const a = r.int(3, 12); x = r.int(3, 22); const ax = a * x, c = r.int(5, 75), b = ax + c;
        L = `${b} - ${a}${v}`; R = `${c}`;
        intro = `${a}${v} 在减号后面，先等式两边同时加上 ${a}${v}：`;
        rows = [[L, R], `等式两边同时加上 ${a}${v}`, [b, `${c} + ${a}${v}`], `等式左右交换，两边同时减去 ${c}`, [`${a}${v}`, ax], `等式两边同时除以 ${a}`, [v, x]];
        hint = `把 ${a}${v} 看成整体，先两边同时加上 ${a}${v}`;
      } else if (kind === 2) {
        // x ÷ a ± b = c 或 (x ± b) ÷ a = c
        const a = r.int(2, 9), minus = r.bool();
        if (r.bool()) {
          let b, c, q0;
          if (minus) { b = r.int(4, 30); c = r.int(3, 30); q0 = b + c; x = a * q0; L = `${v} ÷ ${a} - ${b}`; }
          else { q0 = r.int(3, 24); x = a * q0; b = r.int(4, 45); c = q0 + b; L = `${v} ÷ ${a} + ${b}`; }
          R = `${c}`;
          intro = `把 ${v} ÷ ${a} 看成整体，先消加减，再两边同时乘 ${a}：`;
          rows = [[L, R], `等式两边同时${minus ? '加上' : '减去'} ${b}`, [`${v} ÷ ${a}`, q0], `等式两边同时乘 ${a}`, [v, x]];
          hint = `先把 ${v} ÷ ${a} 看成一个整体`;
        } else {
          const b = r.int(3, 24);
          let c, inner;
          if (minus) { c = r.int(3, 18); inner = a * c; x = inner + b; }
          else { const minC = Math.ceil((b + 2) / a); c = r.int(minC, minC + 12); inner = a * c; x = inner - b; }
          const op = minus ? '-' : '+';
          L = `(${v} ${op} ${b}) ÷ ${a}`; R = `${c}`;
          intro = `把 (${v} ${op} ${b}) 看成整体，先两边同时乘 ${a}：`;
          rows = [[L, R], `等式两边同时乘 ${a}`, [`${v} ${op} ${b}`, inner], `等式两边同时${minus ? '加上' : '减去'} ${b}`, [v, x]];
          hint = `先把括号看成一个整体，两边同时乘 ${a}`;
        }
      } else if (kind === 3) {
        // 合并同类项后两步：ax - b + cx = d 或 ax + b - cx = d
        if (r.bool()) {
          const a = r.int(2, 8), c0 = r.int(2, 7), k = a + c0;
          x = r.int(3, 20); const b = r.int(3, Math.min(40, a * x - 1)), d = k * x - b;
          L = `${a}${v} - ${b} + ${c0}${v}`; R = `${d}`;
          intro = `先合并同类项（${a}${v} + ${c0}${v} = ${k}${v}），再按两步方程解：`;
          rows = [[L, R], `合并同类项（${a}${v} + ${c0}${v} = ${k}${v}）`, [`${k}${v} - ${b}`, d], `等式两边同时加上 ${b}`, [`${k}${v}`, k * x], `等式两边同时除以 ${k}`, [v, x]];
          hint = `减号是 ${b} 的，含 ${v} 的项是相加`;
        } else {
          const a = r.int(5, 12), c0 = r.int(2, a - 2), k = a - c0;
          x = r.int(2, 22); const b = r.int(4, 45), d = k * x + b;
          L = `${a}${v} + ${b} - ${c0}${v}`; R = `${d}`;
          intro = `先合并同类项（${a}${v} - ${c0}${v} = ${k}${v}），再按两步方程解：`;
          rows = [[L, R], `合并同类项（${a}${v} - ${c0}${v} = ${k}${v}）`, [`${k}${v} + ${b}`, d], `等式两边同时减去 ${b}`, [`${k}${v}`, k * x], `等式两边同时除以 ${k}`, [v, x]];
          hint = `减号跟着 ${c0}${v} 走，先算 ${a}${v} - ${c0}${v}`;
        }
      } else if (kind === 4) {
        // 两边都有 x（含右边系数更大）：cx + d = ax + b 或 ax + b = cx + d
        const c = r.int(2, 6), k = r.int(2, 6), a = c + k;
        x = r.int(2, 22); const b = r.int(3, 45), d = b + k * x;
        const flip = r.bool();
        L = flip ? `${c}${v} + ${d}` : `${a}${v} + ${b}`;
        R = flip ? `${a}${v} + ${b}` : `${c}${v} + ${d}`;
        intro = `两边都有 ${v}，同时减去系数较小的 ${c}${v}：`;
        rows = flip
          ? [[L, R], `等式两边同时减去 ${c}${v}`, [d, `${k}${v} + ${b}`], `等式左右交换，两边同时减去 ${b}`, [`${k}${v}`, k * x], `等式两边同时除以 ${k}`, [v, x]]
          : [[L, R], `等式两边同时减去 ${c}${v}`, [`${k}${v} + ${b}`, d], `等式两边同时减去 ${b}`, [`${k}${v}`, k * x], `等式两边同时除以 ${k}`, [v, x]];
        hint = `两边同时减去系数较小的 ${c}${v}`;
      } else if (kind === 5) {
        // 两边都有 x 含减号：ax - b = cx + d 或 a - bx = c - dx
        if (r.bool()) {
          const c = r.int(1, 5), k = r.int(2, 6), a = c + k;
          x = r.int(3, 18); const b = r.int(2, Math.min(35, k * x - 2)), d = k * x - b;
          L = `${a}${v} - ${b}`; R = `${co(c, v)} + ${d}`;
          intro = `先两边同时减去 ${co(c, v)}，再两边同时加上 ${b}：`;
          rows = [[L, R], `等式两边同时减去 ${co(c, v)}`, [`${k}${v} - ${b}`, d], `等式两边同时加上 ${b}`, [`${k}${v}`, k * x], `等式两边同时除以 ${k}`, [v, x]];
          hint = `先两边同时减去 ${co(c, v)}`;
        } else {
          const d = r.int(1, 4), k = r.int(2, 5), b = d + k;
          x = r.int(2, 15); const rem = r.int(4, 36), c = rem + d * x, a = rem + b * x;
          L = `${a} - ${b}${v}`; R = `${c} - ${co(d, v)}`;
          intro = `两边都有减号，同时加上减得更多的 ${b}${v}：`;
          rows = [[L, R], `等式两边同时加上 ${b}${v}（- ${co(d, v)} + ${b}${v} = + ${k}${v}）`, [a, `${c} + ${k}${v}`], `等式左右交换，两边同时减去 ${c}`, [`${k}${v}`, k * x], `等式两边同时除以 ${k}`, [v, x]];
          hint = `两边同时加上 ${b}${v}`;
        }
      } else if (kind === 6) {
        // 去括号：a(x + b) = c(x + d) 或 a(x - b) = c(x + d)
        const c = r.int(2, 5), k = r.int(2, 5), a = c + k;
        const g = gcd(c, k), step = k / g, u = c / g;
        const b = r.int(1, 8);
        if (r.bool()) {
          const minM = Math.ceil((b + 2) / u), m = r.int(minM, minM + 7);
          const d = b + m * step; x = m * u - b;
          const ab = a * b, cd = c * d;
          L = `${a}(${v} + ${b})`; R = `${c}(${v} + ${d})`;
          intro = `两边先去括号，再把含 ${v} 的项聚到左边：`;
          rows = [[L, R], '两边用乘法分配律去括号', [`${a}${v} + ${ab}`, `${c}${v} + ${cd}`], `等式两边同时减去 ${c}${v}`, [`${k}${v} + ${ab}`, cd], `等式两边同时减去 ${ab}`, [`${k}${v}`, cd - ab], `等式两边同时除以 ${k}`, [v, x]];
        } else {
          const minM = Math.floor(b / step) + 1, m = r.int(minM, minM + 6);
          const d = m * step - b; x = m * u + b;
          const ab = a * b, cd = c * d;
          L = `${a}(${v} - ${b})`; R = `${c}(${v} + ${d})`;
          intro = `两边先去括号，再两边同时减去 ${c}${v}：`;
          rows = [[L, R], '两边用乘法分配律去括号', [`${a}${v} - ${ab}`, `${c}${v} + ${cd}`], `等式两边同时减去 ${c}${v}`, [`${k}${v} - ${ab}`, cd], `等式两边同时加上 ${ab}`, [`${k}${v}`, ab + cd], `等式两边同时除以 ${k}`, [v, x]];
        }
        hint = '先用乘法分配律把两边的括号都展开';
      } else {
        // 双括号：a(x + b) + c(x + d) = e
        const a = r.int(2, 5), c = r.int(2, 5), k = a + c;
        const b = r.int(1, 9), d = r.int(1, 9);
        x = r.int(2, 16);
        const ab = a * b, cd = c * d, s = ab + cd, e = k * x + s;
        L = `${a}(${v} + ${b}) + ${c}(${v} + ${d})`; R = `${e}`;
        intro = `按四步通法：先去两个括号，再合并同类项和常数，最后两步求解：`;
        rows = [
          [L, R],
          '用乘法分配律去括号',
          [`${a}${v} + ${ab} + ${c}${v} + ${cd}`, R],
          `合并同类项和常数（${a}${v} + ${c}${v} = ${k}${v}，${ab} + ${cd} = ${s}）`,
          [`${k}${v} + ${s}`, R],
          `等式两边同时减去 ${s}`,
          [`${k}${v}`, k * x],
          `等式两边同时除以 ${k}`,
          [v, x],
        ];
        hint = '先分别把两个括号展开，再合并同类项和常数';
      }
      return {
        q: `解方程：${L} = ${R}\n${v} = {0}`,
        answer: [num(x)],
        steps: [intro, solve(rows), checkLine(L, R, x, v)],
        hint,
      };
    },
  },
);

export default S;
