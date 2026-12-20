// 四年级下册提高题（x4b）：每个单元的提高 / 拓展题型。
// 单元名和 g4.js 下册一字不差；id 用 g4b-x-…；level 2 提高、3 拓展。
import { fig, fmt, fix, gcd, decimals, round, frac, readInt, vAdd, vSub } from '../js/lib.js';

// ===== 小工具 =====
const uniq = (a) => [...new Set(a)];
/** 选择题：答案 + 干扰项（去重、去掉和答案相同的），取 n 个打乱 */
function choice(r, value, wrongs, n = 4) {
  value = String(value);
  const ws = uniq(wrongs.map(String)).filter((w) => w !== value);
  return { kind: 'choice', options: r.shuffle([value, ...r.sample(ws, n - 1)]), value };
}
/** 选项固定（不抽样，只打乱） */
const pickOne = (r, value, options) => ({ kind: 'choice', options: r.shuffle(options.slice()), value: String(value) });
/** 数字答案（自动 fix） */
function num(value, unit, label) {
  const a = { kind: 'num', value: fix(value) };
  if (unit) a.unit = unit;
  if (label) a.label = label;
  return a;
}
const sum = (a) => a.reduce((x, y) => x + y, 0);
/** 脱式（等号对齐）：tuo('120 + 35 × 4', ['120 + 140', '260']) */
const tuo = (first, rest) => ({ pre: ['  ' + first, ...rest.map((s) => '= ' + s)].join('\n') });
/** 不是整十数的随机数 */
const nz = (r, a, b) => r.until(() => r.int(a, b), (v) => v % 10 !== 0);
const CN = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];
/** 算一个算式字符串（+ - × ÷、小括号、中括号、小数）；除以 0 得 NaN */
function calc(s) {
  const t = s.replace(/\[/g, '(').replace(/\]/g, ')').match(/\d+(?:\.\d+)?|[-+×÷()]/g);
  let i = 0;
  const atom = () => { if (t[i] === '(') { i++; const v = expr(); i++; return v; } return +t[i++]; };
  const term = () => { let v = atom(); while (t[i] === '×' || t[i] === '÷') { const o = t[i++], w = atom(); v = o === '×' ? v * w : w === 0 ? NaN : v / w; } return v; };
  function expr() { let v = term(); while (t[i] === '+' || t[i] === '-') { const o = t[i++], w = term(); v = o === '+' ? v + w : v - w; } return v; }
  return fix(expr());
}
/** 「多」还是「少」 */
const moreLess = (d) => (d > 0 ? '多' : '少');
/** 固定位数小数字符串 */
const dstr = (x, d) => (d ? fix(x).toFixed(d) : String(Math.round(x)));
/** 读小数字符串（末尾 0 也读） */
const DIG = '零一二三四五六七八九';
const readDecStr = (s) => { const [i, d] = s.split('.'); return readInt(+i) + (d ? '点' + [...d].map((c) => DIG[+c]).join('') : ''); };
/** 竖式填空标记 ⟪行/行⟫（支持小数点列） */
function vgridMark(rows) {
  const W = Math.max(...rows.filter((x) => x !== '-').map((x) => x.s.length)) + 1;
  let k = 0;
  return '⟪' + rows.map((x) => {
    if (x === '-') return '-';
    const cells = Array(W).fill('');
    if (x.sign) cells[0] = x.sign;
    const st = W - x.s.length;
    [...x.s].forEach((ch, i) => { cells[st + i] = ch === '?' ? `{${k++}}` : ch; });
    return cells.join(',');
  }).join('/') + '⟫';
}

// ================= 四则运算 =================
const OPS4 = [
  {
    id: 'g4b-x-ops-steps3', grade: 4, term: 2, unit: '四则运算', name: '三步算式合成综合算式', level: 2,
    tip: '从最后一步往前代：用前一步的算式换掉它的得数；换进去的部分如果不会被先算，就要加括号',
    gen(r) {
      return r.until(() => {
        const k = r.int(0, 7), o = r.pick(['+', '-']);
        const pair = (A) => { if (o === '+') { const x = r.int(1, A - 1); return [x, A - x]; } const y = r.int(5, 99); return [A + y, y]; };
        let s1, s2, s3, mid, right, wrongs, why, A, B, C, all;
        if (k === 0) {
          A = r.int(12, 60); const z = r.int(2, 9); B = A * z; const w = B + r.int(20, 500); C = w - B; const [x, y] = pair(A);
          s1 = `${x} ${o} ${y}`; s2 = `${A} × ${z}`; s3 = `${w} - ${B}`; mid = `${w} - ${A} × ${z}`; right = `${w} - (${x} ${o} ${y}) × ${z}`;
          wrongs = [`${w} - ${x} ${o} ${y} × ${z}`, `(${w} - ${x} ${o} ${y}) × ${z}`, `[${w} - (${x} ${o} ${y})] × ${z}`, `${w} - (${x} ${o} ${y} × ${z})`];
          why = `${x} ${o} ${y} 要最先算，给它加小括号；乘法本来就比减法先算，外面不用再加中括号`; all = [x, y, z, w];
        } else if (k === 1) {
          A = r.int(3, 15); const z = r.int(2, 9); B = A * z; C = r.int(2, 20); const w = B * C; const [x, y] = pair(A);
          s1 = `${x} ${o} ${y}`; s2 = `${A} × ${z}`; s3 = `${w} ÷ ${B}`; mid = `${w} ÷ (${A} × ${z})`; right = `${w} ÷ [(${x} ${o} ${y}) × ${z}]`;
          wrongs = [`${w} ÷ (${x} ${o} ${y}) × ${z}`, `${w} ÷ ${x} ${o} ${y} × ${z}`, `(${w} ÷ ${x} ${o} ${y}) × ${z}`, `${w} ÷ (${x} ${o} ${y} × ${z})`];
          why = `${w} 要除以第二步的积，第二步整个要括起来；第二步里又要先算 ${x} ${o} ${y}，里面用小括号，外面就用中括号`; all = [x, y, z, w];
        } else if (k === 2) {
          const x = r.int(12, 45), y = r.int(2, 9), z = r.int(2, 9); A = x * y; C = r.int(5, 60); B = z * C; const w = A + B;
          s1 = `${x} × ${y}`; s2 = `${w} - ${A}`; s3 = `${B} ÷ ${z}`; mid = `(${w} - ${A}) ÷ ${z}`; right = `(${w} - ${x} × ${y}) ÷ ${z}`;
          wrongs = [`${w} - ${x} × ${y} ÷ ${z}`, `(${w} - ${x}) × ${y} ÷ ${z}`, `${w} - (${x} × ${y} ÷ ${z})`, `${w} - ${x} × (${y} ÷ ${z})`];
          why = `第二步的差要整个除以 ${z}，所以 ${w} - ${x} × ${y} 要加小括号；括号里本来就先算乘法`; all = [x, y, z, w];
        } else if (k === 3) {
          const y = r.int(2, 9); A = r.int(6, 40); const x = y * A, z = r.int(5, 60); B = A + z; const w = r.int(2, 9); C = B * w;
          s1 = `${x} ÷ ${y}`; s2 = `${A} + ${z}`; s3 = `${B} × ${w}`; mid = `(${A} + ${z}) × ${w}`; right = `(${x} ÷ ${y} + ${z}) × ${w}`;
          wrongs = [`${x} ÷ ${y} + ${z} × ${w}`, `${x} ÷ (${y} + ${z}) × ${w}`, `${x} ÷ [(${y} + ${z}) × ${w}]`, `${x} ÷ (${y} + ${z} × ${w})`];
          why = `第二步的和要整个乘 ${w}，给它加小括号；括号里先算除法，不用再加括号`; all = [x, y, z, w];
        } else if (k === 4) {
          A = r.int(12, 99); B = r.int(2, 9); C = A * B; const x = r.int(5, A - 5), y = A - x, w = r.int(5, 60), z = w + B;
          s1 = `${x} + ${y}`; s2 = `${z} - ${w}`; s3 = `${A} × ${B}`; mid = `${A} × (${z} - ${w})`; right = `(${x} + ${y}) × (${z} - ${w})`;
          wrongs = [`${x} + ${y} × ${z} - ${w}`, `(${x} + ${y}) × ${z} - ${w}`, `${x} + ${y} × (${z} - ${w})`, `(${x} + ${y} × ${z}) - ${w}`];
          why = '第一步的和、第二步的差都要先算，两个都要加小括号'; all = [x, y, z, w];
        } else if (k === 5) {
          A = r.int(3, 20); B = r.int(3, 30); const z = A * B, w = r.int(5, 300); C = B + w; const y = r.int(5, 99), x = y + A;
          s1 = `${x} - ${y}`; s2 = `${z} ÷ ${A}`; s3 = `${B} + ${w}`; mid = `${z} ÷ ${A} + ${w}`; right = `${z} ÷ (${x} - ${y}) + ${w}`;
          wrongs = [`${z} ÷ ${x} - ${y} + ${w}`, `${z} ÷ (${x} - ${y} + ${w})`, `${z} ÷ [${x} - (${y} + ${w})]`, `(${z} ÷ ${x} - ${y}) + ${w}`];
          why = `${z} 要除以 ${x} - ${y} 的差，给差加小括号；除法本来就比加法先算，后面的 + ${w} 不用括号`; all = [x, y, z, w];
        } else if (k === 6) {
          const z = r.int(2, 9); B = r.int(4, 30); A = z * B; const x = r.int(1, A - 1), y = A - x, w = r.int(2, 9); C = B * w;
          s1 = `${x} + ${y}`; s2 = `${A} ÷ ${z}`; s3 = `${B} × ${w}`; mid = `${A} ÷ ${z} × ${w}`; right = `(${x} + ${y}) ÷ ${z} × ${w}`;
          wrongs = [`${x} + ${y} ÷ ${z} × ${w}`, `(${x} + ${y}) ÷ (${z} × ${w})`, `${x} + ${y} ÷ (${z} × ${w})`, `${x} + (${y} ÷ ${z}) × ${w}`];
          why = `先算 ${x} + ${y}，加小括号；后面的除和乘是同一级，本来就从左往右算，不用再加括号`; all = [x, y, z, w];
        } else {
          const [x, y, z, w] = r.until(() => [r.int(12, 45), r.int(2, 9), r.int(12, 45), r.int(2, 9)], (v) => v[0] * v[1] > v[2] * v[3]);
          A = x * y; B = z * w; C = A - B;
          s1 = `${x} × ${y}`; s2 = `${z} × ${w}`; s3 = `${A} - ${B}`; mid = `${A} - ${z} × ${w}`; right = `${x} × ${y} - ${z} × ${w}`;
          wrongs = [`(${x} × ${y} - ${z}) × ${w}`, `${x} × (${y} - ${z}) × ${w}`, `${x} × (${y} - ${z} × ${w})`, `${x} × ${y} - ${z} + ${w}`];
          why = '乘法本来就比减法先算，两个乘法直接写进去，不用加括号'; all = [x, y, z, w];
        }
        if (new Set([...all, A, B, C]).size !== all.length + 3) return null;
        const ws = wrongs.filter((e) => calc(e) !== C);
        if (ws.length < 3 || calc(right) !== C) return null;
        return {
          q: `把下面三个分步算式合成一个综合算式：\n${s1} = ${A}\n${s2} = ${B}\n${s3} = ${C}`,
          answer: [choice(r, right, ws)],
          steps: [`从最后一步往前代。第三步 ${s3} 里的 ${B} 是第二步的得数，换成 ${s2}：${mid}`, `${A} 是第一步的得数，再换成 ${s1}：${right}`, why, `检查：按 ${right} 的顺序算，正好先算第一步，再算第二步，最后算第三步 ✓`],
          hint: '从最后一步往前代，每换进去一个算式，想一想它会不会被先算',
        };
      }, (v) => v);
    },
  },
  {
    id: 'g4b-x-ops-wrong-order', grade: 4, term: 2, unit: '四则运算', name: '弄错运算顺序求正确得数', level: 2,
    tip: '先按错的算式倒推出 □ 是几，再按正确的运算顺序重新算',
    gen(r) {
      const name = r.name(), k = r.int(0, 5);
      let q, back, e, lines;
      if (k === 0) {
        const x = r.int(12, 200), a = r.int(5, 60), b = r.int(2, 9), W = x + a * b;
        q = `${name}计算 (□ + ${a}) × ${b} 时，漏写了小括号，算成了 □ + ${a} × ${b}，结果是 ${W}。（两个 □ 是同一个数）`;
        back = [`他算的 □ + ${a} × ${b} 先算乘法：${a} × ${b} = ${a * b}，所以 □ + ${a * b} = ${W}`, `倒推：□ = ${W} - ${a * b} = ${x}`];
        e = `(${x} + ${a}) × ${b}`; lines = [`${x + a} × ${b}`, `${(x + a) * b}`];
      } else if (k === 1) {
        const a = r.int(3, 20), b = r.int(2, 9), d = r.int(a * (b - 1) + 1, a * (b - 1) + 150), W = d * b, x = d + a;
        q = `${name}计算 □ - ${a} × ${b} 时，先算了减法，结果是 ${W}。`;
        back = [`他先算减法，算的是 (□ - ${a}) × ${b} = ${W}`, `倒推：□ - ${a} = ${W} ÷ ${b} = ${d}，□ = ${d} + ${a} = ${x}`];
        e = `${x} - ${a} × ${b}`; lines = [`${x} - ${a * b}`, `${x - a * b}`];
      } else if (k === 2) {
        const kk = r.int(2, 30), a = r.int(2, 9), b = r.until(() => r.int(2, 9), (v) => v !== a), x = kk * a * b, W = kk * b * b;
        q = `${name}计算 □ ÷ (${a} × ${b}) 时，漏写了小括号，算成了 □ ÷ ${a} × ${b}，结果是 ${W}。（两个 □ 是同一个数）`;
        back = [`他算的 □ ÷ ${a} × ${b} 从左往右算：先算 □ ÷ ${a}，再乘 ${b}，得 ${W}`, `倒推：□ ÷ ${a} = ${W} ÷ ${b} = ${W / b}，□ = ${W / b} × ${a} = ${x}`];
        e = `${x} ÷ (${a} × ${b})`; lines = [`${x} ÷ ${a * b}`, `${kk}`];
      } else if (k === 3) {
        const b = r.int(2, 9), kk = r.int(5, 60), m = r.int(3, 40), x = kk * b, a = m * b, W = m + kk;
        q = `${name}计算 ${a} + □ ÷ ${b} 时，先算了加法，结果是 ${W}。`;
        back = [`他先算加法，算的是 (${a} + □) ÷ ${b} = ${W}`, `倒推：${a} + □ = ${W} × ${b} = ${W * b}，□ = ${W * b} - ${a} = ${x}`];
        e = `${a} + ${x} ÷ ${b}`; lines = [`${a} + ${kk}`, `${a + kk}`];
      } else if (k === 4) {
        const x = r.int(12, 60), a = r.int(12, 40), b = r.int(2, a - 2), W = x * a - b;
        q = `${name}计算 □ × (${a} - ${b}) 时，漏写了小括号，算成了 □ × ${a} - ${b}，结果是 ${W}。（两个 □ 是同一个数）`;
        back = [`他算的 □ × ${a} - ${b} = ${W}，所以 □ × ${a} = ${W} + ${b} = ${W + b}`, `倒推：□ = ${W + b} ÷ ${a} = ${x}`];
        e = `${x} × (${a} - ${b})`; lines = [`${x} × ${a - b}`, `${x * (a - b)}`];
      } else {
        const a = r.int(12, 99), b = r.int(12, 99), x = a + b + r.int(20, 500), W = x - a + b;
        q = `${name}计算 □ - (${a} + ${b}) 时，漏写了小括号，算成了 □ - ${a} + ${b}，结果是 ${W}。（两个 □ 是同一个数）`;
        back = [`他算的 □ - ${a} + ${b} = ${W}，倒推：□ - ${a} = ${W} - ${b} = ${W - b}`, `□ = ${W - b} + ${a} = ${x}`];
        e = `${x} - (${a} + ${b})`; lines = [`${x} - ${a + b}`, `${x - a - b}`];
      }
      return {
        q: `${q}正确的结果应该是多少？`, answer: [num(+lines[lines.length - 1])],
        steps: [...back, `再按正确的运算顺序算：`, tuo(e, lines)],
        hint: '先根据他算错的算式，倒推出 □ 是几',
      };
    },
  },
  {
    id: 'g4b-x-ops-verbal', grade: 4, term: 2, unit: '四则运算', name: '文字题列综合算式', level: 2, process: true,
    tip: '先找最后一步算什么（和、差、积、商），再找它的两个部分；「用 A 去除 B」是 B ÷ A',
    gen(r) {
      const k = r.int(0, 8);
      let q, plan, e, lines;
      if (k === 0) {
        const b = r.int(12, 45), c = r.int(2, 9), d = r.int(2, 9), Q = r.int(5, 60), a = b * c + d * Q;
        q = `${a} 减去 ${b} 与 ${c} 的积，所得的差再除以 ${d}，商是多少？`;
        plan = [`最后一步是「除以 ${d}」，被除数是「${a} 减去 ${b} 与 ${c} 的积」的差`, `差要整个除以 ${d}，所以差要加小括号`];
        e = `(${a} - ${b} × ${c}) ÷ ${d}`; lines = [`(${a} - ${b * c}) ÷ ${d}`, `${a - b * c} ÷ ${d}`, `${Q}`];
      } else if (k === 1) {
        const a = r.int(15, 60), b = r.int(3, a - 3);
        q = `${a} 与 ${b} 的和乘它们的差，积是多少？`;
        plan = [`「它们的差」就是 ${a} - ${b}`, '最后一步是乘法，和与差都要先算，各加小括号'];
        e = `(${a} + ${b}) × (${a} - ${b})`; lines = [`${a + b} × ${a - b}`, `${(a + b) * (a - b)}`];
      } else if (k === 2) {
        const s = r.int(2, 12), qq = r.int(3, 30), a = s * qq, c = r.int(5, 60), b = c + s, d = r.int(2, 9);
        q = `${a} 除以 ${b} 与 ${c} 的差，所得的商再乘 ${d}，积是多少？`;
        plan = [`${a} 除以的是「${b} 与 ${c} 的差」，差要加小括号`, `得到的商再乘 ${d}：除和乘是同一级，从左往右算，不用再加括号`];
        e = `${a} ÷ (${b} - ${c}) × ${d}`; lines = [`${a} ÷ ${s} × ${d}`, `${qq} × ${d}`, `${qq * d}`];
      } else if (k === 3) {
        const a = r.int(12, 60), b = r.int(12, 60), d = r.int(12, 60), c = d + r.int(2, 9);
        q = `${a} 与 ${b} 的和，乘 ${c} 与 ${d} 的差，积是多少？`;
        plan = ['最后一步是乘法：一个因数是和，另一个因数是差', '和与差都要先算，各加小括号'];
        e = `(${a} + ${b}) × (${c} - ${d})`; lines = [`${a + b} × ${c - d}`, `${(a + b) * (c - d)}`];
      } else if (k === 4) {
        const a = r.int(12, 45), kk = r.int(2, 9), T = a * kk + r.int(20, 300), b = r.int(12, T - 12), c = T - b;
        q = `${a} 的 ${kk} 倍比 ${b} 与 ${c} 的和少多少？`;
        plan = [`「${a} 的 ${kk} 倍」是 ${a} × ${kk}，「${b} 与 ${c} 的和」是 ${b} + ${c}`, '求少多少：用和减去积；乘法本来就先算'];
        e = `${b} + ${c} - ${a} × ${kk}`; lines = [`${b} + ${c} - ${a * kk}`, `${T} - ${a * kk}`, `${T - a * kk}`];
      } else if (k === 5) {
        const b = r.int(12, 45), c = r.int(2, 9), P = b * c, kk = r.int(2, 9), x = r.int(2, Math.floor((P - 5) / kk)), a = P - kk * x;
        q = `一个数的 ${kk} 倍加上 ${a}，正好等于 ${b} 与 ${c} 的积。这个数是多少？`;
        plan = [`倒着想：一个数的 ${kk} 倍 = ${b} × ${c} - ${a}`, `这个数 = (${b} × ${c} - ${a}) ÷ ${kk}`];
        e = `(${b} × ${c} - ${a}) ÷ ${kk}`; lines = [`(${P} - ${a}) ÷ ${kk}`, `${P - a} ÷ ${kk}`, `${x}`];
      } else if (k === 6) {
        const b = r.int(2, 9), qq = r.int(12, 60), a = b * qq, [c, d] = r.until(() => [r.int(12, 45), r.int(2, 9)], (v) => v[0] * v[1] > qq + 5);
        q = `${a} 除以 ${b} 的商，比 ${c} 与 ${d} 的积少多少？`;
        plan = [`「${a} 除以 ${b} 的商」是 ${a} ÷ ${b}，「${c} 与 ${d} 的积」是 ${c} × ${d}`, '求少多少：积 - 商；乘除都比减法先算，不用加括号'];
        e = `${c} × ${d} - ${a} ÷ ${b}`; lines = [`${c * d} - ${qq}`, `${c * d - qq}`];
      } else if (k === 7) {
        const s = r.int(5, 30), qq = r.int(5, 40), a = s * qq, b = r.int(2, s - 2), c = s - b, d = r.int(1, qq - 1);
        q = `用 ${b} 与 ${c} 的和去除 ${a}，所得的商再减去 ${d}，差是多少？`;
        plan = [`「用 A 去除 B」就是 B ÷ A：用 ${b} 与 ${c} 的和去除 ${a}，就是 ${a} ÷ (${b} + ${c})`, `所得的商再减去 ${d}`];
        e = `${a} ÷ (${b} + ${c}) - ${d}`; lines = [`${a} ÷ ${s} - ${d}`, `${qq} - ${d}`, `${qq - d}`];
      } else {
        const b = r.int(2, 9), qq = r.int(12, 60), a = b * qq, c = r.int(20, 500);
        q = `一个数减去 ${a} 除以 ${b} 的商，差是 ${c}。这个数是多少？`;
        plan = ['倒着想：被减数 = 差 + 减数', `减数是「${a} 除以 ${b} 的商」：${a} ÷ ${b}`];
        e = `${c} + ${a} ÷ ${b}`; lines = [`${c} + ${qq}`, `${c + qq}`];
      }
      return { q, answer: [num(+lines[lines.length - 1])], steps: [...plan, '列综合算式：', tuo(e, lines)], hint: '最后一步算的是和、差、积还是商？' };
    },
  },
  {
    id: 'g4b-x-ops-zero', grade: 4, term: 2, unit: '四则运算', name: '含 0 算式辨析', level: 2,
    tip: '先按运算顺序算，再用 0 的规律：乘 0 得 0，0 除以不是 0 的数得 0，加减 0 不变，0 不能作除数',
    gen(r) {
      const a = r.int(12, 99), b = r.int(2, 9), k = r.int(0, 3);
      if (k === 3) {
        const c = r.int(12, 99);
        const T = r.pick([
          [`(${a} - □) × ${b} = 0`, a, `积是 0，${b} 不是 0，所以括号里的 ${a} - □ 一定是 0`, `□ = ${a}`],
          [`□ × ${b} + ${c} = ${c}`, 0, `加上 □ × ${b} 后还是 ${c}，说明 □ × ${b} = 0`, '□ = 0'],
          [`要使 ${a} ÷ (□ - ${b}) 没有意义`, b, `0 不能作除数：除数 □ - ${b} 是 0 时算式没有意义`, `□ = ${b}`],
          [`(□ - ${a}) ÷ ${b} = 0`, a, `商是 0，被除数 □ - ${a} 一定是 0`, `□ = ${a}`],
          [`${a} + □ × ${b} = ${a}`, 0, `${a} 加上 □ × ${b} 还是 ${a}，说明 □ × ${b} = 0`, '□ = 0'],
          [`${a} × (□ - ${b}) = 0`, b, `积是 0，${a} 不是 0，所以 □ - ${b} = 0`, `□ = ${b}`],
          [`□ ÷ ${a} × ${b} = 0`, 0, `乘 ${b} 得 0，说明 □ ÷ ${a} = 0，被除数 □ 是 0`, '□ = 0'],
        ]);
        return { q: `${T[0]}，□ 里应该填 {0}`, answer: [num(T[1])], steps: [T[2], T[3]], hint: '什么时候积是 0？什么时候算式没有意义？' };
      }
      const I = [
        [`(${a} - ${a}) × ${b}`, `括号里 ${a} - ${a} = 0，0 × ${b} = 0`],
        [`0 ÷ ${a} × ${b}`, `0 ÷ ${a} = 0，0 × ${b} = 0`],
        [`${a} × 0 ÷ ${b}`, `${a} × 0 = 0，0 ÷ ${b} = 0`],
        [`${a} - ${a} × 1`, `先算 ${a} × 1 = ${a}，${a} - ${a} = 0`],
        [`0 ÷ (${a} + ${b})`, '0 除以不是 0 的数得 0'],
        [`${a} × ${b} × 0`, '任何数乘 0 都得 0'],
        [`${a} - ${a} ÷ 1`, `先算 ${a} ÷ 1 = ${a}，${a} - ${a} = 0`],
        [`${a} + 0 × ${b}`, `先算 0 × ${b} = 0，${a} + 0 = ${a}`],
        [`${a} × 0 + ${b}`, `先算 ${a} × 0 = 0，0 + ${b} = ${b}`],
        [`${a} ÷ ${a}`, '相同的两个数相除，商是 1，不是 0'],
        [`0 ÷ ${a} + ${b}`, `0 ÷ ${a} = 0，0 + ${b} = ${b}`],
        [`${a} - 0 ÷ ${b}`, `先算 0 ÷ ${b} = 0，${a} - 0 = ${a}`],
        [`(${a} + 0) × 1`, `${a} + 0 = ${a}，${a} × 1 = ${a}`],
        [`${a} - ${a} ÷ ${a}`, `先算 ${a} ÷ ${a} = 1，${a} - 1 = ${a - 1}`],
        [`${a} × 1 - 0`, `${a} × 1 = ${a}，${a} - 0 = ${a}`],
        [`(${a} + 0) × 0`, `${a} + 0 = ${a}，${a} × 0 = 0`],
        [`${a} + ${b} × 0`, `先算 ${b} × 0 = 0，${a} + 0 = ${a}`],
        [`(${a} + ${b}) × 0`, '任何数乘 0 都得 0'],
        [`${a} ÷ 1 - 0`, `${a} ÷ 1 = ${a}，${a} - 0 = ${a}`],
        [`${a} ÷ (${b} - ${b})`, `除数 ${b} - ${b} = 0，0 不能作除数，没有意义`],
        [`${a} ÷ 0 × ${b}`, '除数是 0，没有意义'],
        [`0 ÷ (${a} - ${a})`, `除数 ${a} - ${a} = 0，没有意义`],
        [`(${a} + ${b}) ÷ 0`, '除数是 0，没有意义'],
        [`${b} ÷ (${a} × 0)`, `除数 ${a} × 0 = 0，没有意义`],
        [`0 ÷ ${a}`, `0 ÷ ${a} = 0，0 可以作被除数，有意义`],
        [`(${b} - ${b}) ÷ ${a}`, `被除数是 0：0 ÷ ${a} = 0，有意义`],
      ].map(([e, why]) => ({ e, why, v: calc(e) }));
      const [ask, ok] = [['结果是 0 的是', (v) => v === 0], [`结果等于 ${a} 的是`, (v) => v === a], ['没有意义的是', (v) => Number.isNaN(v)]][k];
      const R = r.pick(I.filter((x) => ok(x.v))), W = r.sample(I.filter((x) => !ok(x.v) && (k === 2 || !Number.isNaN(x.v))), 3);
      const opts = r.shuffle([R, ...W]);
      return {
        q: `下面的算式中，${ask} {0}`,
        answer: [{ kind: 'choice', options: opts.map((x) => x.e), value: R.e }],
        steps: [...opts.map((x) => `${x.e}：${x.why}`), `所以选 ${R.e}`],
        hint: '每个算式都先想清楚先算哪一步',
      };
    },
  },
  {
    id: 'g4b-x-ops-newop', grade: 4, term: 2, unit: '四则运算', name: '定义新运算', level: 3,
    tip: '照着规定把数代进去：先弄清 a、b 分别换成几；有括号先算括号里的',
    gen(r) {
      const sym = r.pick(['★', '▲', '◆']), d = r.int(0, 4), kk = r.int(2, 5);
      const D = [
        { rule: `a ${sym} b = a × b - a - b`, f: (a, b) => a * b - a - b, ex: (a, b) => `${a} × ${b} - ${a} - ${b}`, e: [5, 3] },
        { rule: `a ${sym} b = a × ${kk} + b`, f: (a, b) => a * kk + b, ex: (a, b) => `${a} × ${kk} + ${b}`, e: [4, 3] },
        { rule: `a ${sym} b = a × b + a + b`, f: (a, b) => a * b + a + b, ex: (a, b) => `${a} × ${b} + ${a} + ${b}`, e: [2, 3] },
        { rule: `a ${sym} b = (a + b) × (a - b)`, f: (a, b) => (a > b ? (a + b) * (a - b) : NaN), ex: (a, b) => `(${a} + ${b}) × (${a} - ${b})`, e: [5, 3] },
        { rule: `a ${sym} b 表示从 a 开始的 b 个连续自然数相加`, f: (a, b) => b * a + (b * (b - 1)) / 2, ex: (a, b) => Array.from({ length: b }, (_, i) => a + i).join(' + '), e: [3, 4] },
      ][d];
      const qk = d === 3 ? r.int(0, 1) : d === 4 ? r.pick([0, 2]) : r.int(0, 2);
      const head = `规定：${D.rule}。例如：${D.e[0]} ${sym} ${D.e[1]} = ${D.ex(...D.e)} = ${D.f(...D.e)}。\n`;
      if (qk < 2) {
        const R = [[3, 9, 2, 9, 2, 5], [2, 20, 1, 20, 1, 20], [2, 9, 2, 9, 2, 5], [3, 9, 1, 8, 1, 9], [1, 12, 2, 4, 2, 3]][d];
        const [x, y, z, v1, v2] = d === 3 && qk === 1
          ? (() => {
            const yy = r.int(2, 7), zz = r.int(1, yy - 1), vv1 = D.f(yy, zz);
            const xx = r.int(vv1 + 1, Math.min(vv1 + 15, 60));
            return [xx, yy, zz, vv1, D.f(xx, vv1)];
          })()
          : r.until(() => {
            const x = r.int(R[0], R[1]), y = r.int(R[2], R[3]), z = r.int(R[4], R[5]);
            const v1 = qk === 0 ? D.f(x, y) : D.f(y, z), v2 = qk === 0 ? D.f(v1, z) : D.f(x, v1);
            return [x, y, z, v1, v2];
          }, ([, , , v1, v2]) => v1 >= 2 && v1 <= 60 && v2 >= 2 && v2 <= 3000);
        const ask = qk === 0 ? `(${x} ${sym} ${y}) ${sym} ${z}` : `${x} ${sym} (${y} ${sym} ${z})`;
        const st = qk === 0
          ? [`先算括号里：${x} ${sym} ${y} = ${D.ex(x, y)} = ${v1}`, `再算 ${v1} ${sym} ${z} = ${D.ex(v1, z)} = ${v2}`]
          : [`先算括号里：${y} ${sym} ${z} = ${D.ex(y, z)} = ${v1}`, `再算 ${x} ${sym} ${v1} = ${D.ex(x, v1)} = ${v2}`];
        return { q: `${head}${ask} = {0}`, answer: [num(v2)], steps: [`按规定：${D.rule}，a 换成 ${sym} 前面的数，b 换成后面的数`, ...st], hint: '先算括号里的，把得数当成新的 a 或 b' };
      }
      const y = d === 4 ? r.int(3, 5) : r.int(3, 9), x = r.int(2, d === 1 ? 40 : 20), N = D.f(x, y);
      let st;
      if (d === 0) st = [`□ ${sym} ${y} = □ × ${y} - □ - ${y}`, `□ × ${y} - □ 就是 ${y - 1} 个 □，所以 ${y - 1} 个 □ - ${y} = ${N}`, `${y - 1} 个 □ = ${N} + ${y} = ${N + y}，□ = ${N + y} ÷ ${y - 1} = ${x}`];
      else if (d === 1) st = [`□ ${sym} ${y} = □ × ${kk} + ${y} = ${N}`, `□ × ${kk} = ${N} - ${y} = ${N - y}`, `□ = ${N - y} ÷ ${kk} = ${x}`];
      else if (d === 2) st = [`□ ${sym} ${y} = □ × ${y} + □ + ${y}`, `□ × ${y} + □ 就是 ${y + 1} 个 □，所以 ${y + 1} 个 □ + ${y} = ${N}`, `${y + 1} 个 □ = ${N} - ${y} = ${N - y}，□ = ${N - y} ÷ ${y + 1} = ${x}`];
      else {
        const t = (y * (y - 1)) / 2;
        st = [`□ ${sym} ${y} 是从 □ 开始的 ${y} 个连续自然数：□、□ + 1、……、□ + ${y - 1}`, `合起来是 ${y} 个 □，再加上 ${Array.from({ length: y - 1 }, (_, i) => i + 1).join(' + ')} = ${t}`, `${y} 个 □ = ${N} - ${t} = ${N - t}，□ = ${N - t} ÷ ${y} = ${x}`];
      }
      return { q: `${head}如果 □ ${sym} ${y} = ${N}，那么 □ = {0}`, answer: [num(x)], steps: [...st, `检验：${x} ${sym} ${y} = ${D.ex(x, y)} = ${N} ✓`], hint: '先把 □ ★ b 按规定写出来，再倒推' };
    },
  },
  {
    id: 'g4b-x-ops-plan', grade: 4, term: 2, unit: '四则运算', name: '租船与买票最优方案', level: 3, process: true,
    tip: '租船先比单人价、多租便宜的再调空位；买票别忘了试「大人和部分小孩凑团体票，其余小孩买儿童票」',
    gen(r) {
      if (r.bool()) {
        // 租船/租车最优方案：穷举所有 (nb, ns) 找最少花费，确保有调整空位的价值
        const o = r.until(() => {
          const veh = r.pick([
            { b: '大船', s: '小船', u: '条', caps: [[6, 4], [8, 6], [6, 5], [8, 5]] },
            { b: '大客车', s: '小客车', u: '辆', caps: [[40, 25], [45, 30], [36, 24], [30, 18]] },
          ]);
          const [cb, cs] = r.pick(veh.caps);
          const isBus = cb >= 18;
          const [pb, ps] = isBus
            ? (cb === 40 ? r.pick([[600, 420], [560, 400], [640, 450]]) : cb === 45 ? r.pick([[720, 540], [680, 500]]) : cb === 36 ? r.pick([[540, 400], [500, 380]]) : r.pick([[480, 330], [450, 320]]))
            : (cb === 6 && cs === 4 ? r.pick([[30, 24], [36, 28], [24, 20], [42, 32]]) : cb === 8 && cs === 6 ? r.pick([[48, 42], [40, 36], [56, 48]]) : cb === 6 && cs === 5 ? r.pick([[30, 28], [36, 32]]) : r.pick([[48, 35], [40, 30]]));
          const N = isBus ? r.int(cb * 2 + 5, cb * 5 + cs - 2) : r.int(cb * 3 + 1, cb * 7 + cs - 1);
          let best = Infinity, bestPair = null;
          const maxB = Math.ceil(N / cb);
          for (let nb = 0; nb <= maxB; nb++) {
            const rem = Math.max(0, N - nb * cb);
            const ns = Math.ceil(rem / cs);
            const cost = nb * pb + ns * ps;
            if (cost < best) { best = cost; bestPair = [nb, ns]; }
          }
          const gB = Math.floor(N / cb), rem0 = N - gB * cb;
          const costGreedy = gB * pb + Math.ceil(rem0 / cs) * ps;
          const costAllB = maxB * pb;
          // 一半出「调 1 条大船换小船更省钱」，一半出「直接尽量多租大船最省钱」，避免套路固定
          const adjustBetter = best < costGreedy && best < costAllB;
          return { veh, cb, cs, pb, ps, N, best, bestPair, gB, rem0, costGreedy, costAllB, adjustBetter };
        }, (v) => v.rem0 > 0 && v.pb * v.cs < v.ps * v.cb && (r.chance(0.65) ? v.adjustBetter : !v.adjustBetter));
        const { veh, cb, cs, pb, ps, N, best, bestPair: [bb, bs], gB, rem0, costGreedy, costAllB } = o;
        const gS = Math.ceil(rem0 / cs);
        const st = [
          `先比每个座位谁便宜：${veh.b}（${pb} 元坐 ${cb} 人）比${veh.s}（${ps} 元坐 ${cs} 人）单人更便宜，优先多租${veh.b}`,
          `方案一（尽量多租${veh.b}）：${N} ÷ ${cb} = ${gB}（${veh.u}）…… ${rem0}（人），剩下 ${rem0} 人租 ${gS} ${veh.u}${veh.s}，共 ${gB} × ${pb} + ${gS} × ${ps} = ${costGreedy}（元）`,
          `方案二（全租${veh.b}）：需要 ${Math.ceil(N / cb)} ${veh.u}，共 ${Math.ceil(N / cb)} × ${pb} = ${costAllB}（元）`,
        ];
        if (bb < gB) {
          st.push(`方案三（少租 ${gB - bb} ${veh.u}${veh.b}，把人匀到${veh.s}减少空位）：租 ${bb} ${veh.u}${veh.b}和 ${bs} ${veh.u}${veh.s}，共坐 ${bb * cb + bs * cs} 人，花 ${bb} × ${pb} + ${bs} × ${ps} = ${best}（元）`);
        }
        st.push(`比较各方案，最少要花 ${best} 元（租 ${bb} ${veh.u}${veh.b}、${bs} ${veh.u}${veh.s}）`);
        return {
          q: `有 ${N} 人去游玩，需要租车或租船。${veh.b}每${veh.u}限坐 ${cb} 人、租金 ${pb} 元，${veh.s}每${veh.u}限坐 ${cs} 人、租金 ${ps} 元。怎样租最省钱？最少要花多少元？`.replace('租车或租船', veh.u === '条' ? '租船' : '租车'),
          answer: [num(best, '元')],
          steps: st,
          hint: `先比单人价钱，再算少租 1 ${veh.u}${veh.b}换${veh.s}会不会减少空位、更省钱`,
        };
      }
      // 买票最优方案：各自买 vs 全买团体票 vs 大人和部分小孩凑团体票+其余小孩买儿童票
      const o = r.until(() => {
        const M = r.pick([8, 10, 10, 12]);
        const [pA, pC, pG] = r.pick([[120, 60, 80], [100, 50, 70], [80, 40, 60], [150, 60, 100], [90, 40, 60], [140, 60, 90]]);
        const A = r.int(3, M - 2), C = r.int(M - A + 1, M + 5);
        const cSep = A * pA + C * pC;
        const cAll = (A + C) * pG;
        const cMix = M * pG + (A + C - M) * pC;
        let best = Math.min(cSep, cAll, cMix);
        // 穷举所有合法团体票张数 g ∈ {0} ∪ [M, A+C]
        for (let g = M; g <= A + C; g++) {
          const remC = Math.min(C, A + C - g);
          const remA = A + C - g - remC;
          best = Math.min(best, g * pG + remA * pA + remC * pC);
        }
        return { M, pA, pC, pG, A, C, cSep, cAll, cMix, best };
      }, (v) => v.cMix === v.best && v.cMix < v.cSep && v.cMix < v.cAll);
      const { M, pA, pC, pG, A, C, cSep, cAll, cMix, best } = o;
      const needC = M - A, leftC = C - needC;
      return {
        q: `景区门票价格如下：成人票每人 ${pA} 元，儿童票每人 ${pC} 元，团体票（${M} 人及以上）每人 ${pG} 元。现在有 ${A} 名成人和 ${C} 名儿童去游玩，怎样买票最合算？最少要花多少元？`,
        answer: [num(best, '元')],
        steps: [
          `方案一（分别买票）：${A} × ${pA} + ${C} × ${pC} = ${A * pA} + ${C * pC} = ${cSep}（元）`,
          `方案二（全部买团体票）：(${A} + ${C}) × ${pG} = ${A + C} × ${pG} = ${cAll}（元）`,
          `方案三（合买：成人票贵，${A} 名成人和 ${needC} 名儿童正好凑 ${M} 人买团体票，剩下 ${leftC} 名儿童买儿童票）：${M} × ${pG} + ${leftC} × ${pC} = ${M * pG} + ${leftC * pC} = ${cMix}（元）`,
          `比较：${cMix} < ${Math.min(cSep, cAll)}，合买最省钱，最少要花 ${best} 元`,
        ],
        hint: `成人买团体票更便宜，儿童买儿童票更便宜：能不能让成人和部分儿童凑够 ${M} 人买团体票？`,
      };
    },
  },
];

// ================= 运算定律 =================
const LAWS = [
  {
    id: 'g4b-x-law-split', grade: 4, term: 2, unit: '运算定律', name: '拆数凑整与基准数巧算', level: 2,
    tip: '见 25 找 4，见 125 找 8；几个接近同一个整百数的数相加，先定基准数，再把多出的加上、少了的减去',
    gen(r) {
      const k = r.int(0, 2);
      if (k === 0) {
        // 拆数配对：25 配 4，125 配 8
        const cands = [
          () => {
            const t = r.pick([1, 2, 3, 4, 5, 6, 7, 9]);
            const M = t <= 3 ? 32 * t : 32, extra = t > 3 ? t : 1;
            const e = extra > 1 ? `25 × 32 × 125 × ${extra}` : `25 × ${M} × 125`;
            const ans = 100000 * t;
            return {
              e, ans,
              st: [
                `把 ${M} 拆成 ${M === 32 ? '4 × 8' : `4 × 8 × ${t}`}`,
                '先算 25 × 4 = 100，125 × 8 = 1000',
                tuo(e, [
                  extra > 1 ? `(25 × 4) × (8 × 125) × ${extra}` : t === 1 ? '(25 × 4) × (8 × 125)' : `(25 × 4) × (8 × 125) × ${t}`,
                  extra > 1 ? `100 × 1000 × ${extra}` : t === 1 ? '100 × 1000' : `100 × 1000 × ${t}`,
                  `${ans}`,
                ]),
              ],
            };
          },
          () => {
            const t = r.pick([3, 5, 6, 7, 9, 11]), M = 8 * t, P = r.pick([5, 15, 25, 50]);
            const e = `125 × ${M} × ${P}`, ans = 125 * M * P;
            return {
              e, ans,
              st: [`125 的好朋友是 8：把 ${M} 拆成 8 × ${t}`, `先算 125 × 8 = 1000，再算 ${t} × ${P} = ${t * P}`, tuo(e, [`(125 × 8) × (${t} × ${P})`, `1000 × ${t * P}`, `${ans}`])],
            };
          },
          () => {
            const t = r.pick([3, 5, 6, 7, 9, 11, 13]), M = 4 * t, P = r.pick([2, 5, 20, 50]);
            const e = `25 × ${M} × ${P}`, ans = 25 * M * P;
            return {
              e, ans,
              st: [`25 的好朋友是 4：把 ${M} 拆成 4 × ${t}`, `先算 25 × 4 = 100，再算 ${t} × ${P} = ${t * P}`, tuo(e, [`(25 × 4) × (${t} × ${P})`, `100 × ${t * P}`, `${ans}`])],
            };
          },
        ];
        const it = r.pick(cands)();
        return { q: `用简便方法计算：${it.e} = {0}`, answer: [num(it.ans)], steps: it.st, hint: '把中间的数拆成 4 × 几 或 8 × 几' };
      }
      if (k === 1) {
        // 基准数凑整：4~5 个接近同一整百数的数相加
        const B = r.pick([100, 200, 300, 400, 500]), cnt = r.int(4, 5);
        const ds = r.until(() => Array.from({ length: cnt }, () => r.pick([-4, -3, -2, -1, 1, 2, 3, 4])), (v) => new Set(v).size >= 3 && sum(v) !== 0);
        const xs = ds.map((d) => B + d), total = cnt * B + sum(ds);
        const adj = ds.map((d) => (d > 0 ? `+ ${d}` : `- ${-d}`)).join(' ');
        const sd = sum(ds);
        return {
          q: `用简便方法计算：\n${xs.join(' + ')} = {0}`, answer: [num(total)],
          steps: [`这 ${cnt} 个数都接近整百数 ${B}，把 ${B} 当作基准数`, `每个数都写成 ${B} 加几或减几，一共 ${cnt} 个 ${B}，再把尾数合起来`, tuo(xs.join(' + '), [`${B} × ${cnt} ${adj}`, `${B * cnt} ${sd > 0 ? `+ ${sd}` : `- ${-sd}`}`, `${total}`])],
          hint: `这几个数都接近哪个整百数？`,
        };
      }
      // 连续接近整百/整千数：如 98 + 199 + 297 + 396（全比整百少一点）
      const bases = r.sample([100, 200, 300, 400, 500, 600], r.int(3, 4)).sort((a, b) => a - b);
      const offs = bases.map(() => r.int(1, 4)), xs = bases.map((b, i) => b - offs[i]);
      const baseSum = sum(bases), offSum = sum(offs), ans = baseSum - offSum;
      return {
        q: `用简便方法计算：\n${xs.join(' + ')} = {0}`, answer: [num(ans)],
        steps: [`每个数都比整百数少一点：先把它们都看成整百数相加，再减去多算的部分`, tuo(xs.join(' + '), [`(${bases.join(' + ')}) - (${offs.join(' + ')})`, `${baseSum} - ${offSum}`, `${ans}`])],
        hint: '把每个数先补成整百数，再减去多加的',
      };
    },
  },
  {
    id: 'g4b-x-law-pad', grade: 4, term: 2, unit: '运算定律', name: '添项去项与拆分巧算', level: 2,
    tip: '缺 1 就借 1（凑整后再还回去）；看到 99 × 99 + 199，把 199 拆成 99 + 100 就能连用两次分配律',
    gen(r) {
      const k = r.int(0, 3);
      if (k === 0) {
        // 9 + 99 + 999 (+ 9999) + tail 或 19 + 199 + 1999
        const base = r.pick([[9, 99, 999], [9, 99, 999, 9999], [98, 998, 9998], [97, 997, 9997], [19, 199, 1999], [29, 299, 2999]]);
        const rounds = base.map((x) => Math.ceil(x / 10) * 10);
        const diffs = base.map((x, i) => rounds[i] - x), dSum = sum(diffs);
        const withExtra = r.bool();
        const extra = withExtra ? dSum + r.int(0, 9) : 0;
        const expr = withExtra ? `${base.join(' + ')} + ${extra}` : base.join(' + ');
        const rSum = sum(rounds), ans = sum(base) + extra;
        const st = withExtra
          ? [`每个加数都接近整十、整百、整千，从 ${extra} 里拆出 ${diffs.join('、')} 分别补给它们`, extra === dSum ? `${extra} 正好分完` : `${extra} 拆完还剩 ${extra - dSum}`, tuo(expr, [extra === dSum ? rounds.join(' + ') : `${rounds.join(' + ')} + ${extra - dSum}`, `${ans}`])]
          : [`每个数分别补上 ${diffs.join('、')} 就变成 ${rounds.join('、')}，最后再减去多加的 ${dSum}`, tuo(expr, [`(${rounds.join(' + ')}) - ${dSum}`, `${rSum} - ${dSum}`, `${ans}`])];
        return { q: `用简便方法计算：\n${expr} = {0}`, answer: [num(ans)], steps: st, hint: '每个数离整十、整百、整千各差多少？' };
      }
      if (k === 1) {
        // 经典二次分配律拆项：n × n + (2n + 1) 型，n ∈ {99, 98, 49, 199, 29, 39, 59, 69, 79, 89}
        const N = r.pick([30, 40, 50, 60, 70, 80, 90, 100, 200]), n = N - 1, add = n + N;
        const ans = N * N;
        return {
          q: `用简便方法计算：${n} × ${n} + ${add} = {0}`, answer: [num(ans)],
          steps: [`把 ${add} 拆成 ${n} + ${N}，让前面多出一个 ${n} × 1`, `先用一次乘法分配律把 ${n} 提出来，再用一次把 ${N} 提出来`, tuo(`${n} × ${n} + ${add}`, [`${n} × ${n} + ${n} + ${N}`, `${n} × (${n} + 1) + ${N}`, `${n} × ${N} + ${N}`, `(${n} + 1) × ${N}`, `${N} × ${N}`, `${ans}`])],
          hint: `把 ${add} 拆成 ${n} + ${N} 试试`,
        };
      }
      if (k === 2) {
        // a × 99 + b（把 b 拆成 a + rest）或 a × 101 - b
        const plus = r.bool(), M = r.pick([100, 100, 200, 1000]), m = plus ? M - 1 : M + 1;
        const a = nz(r, 12, 88), rest = nz(r, 11, 79), b = a + rest;
        const expr = plus ? `${a} × ${m} + ${b}` : `${a} × ${m} - ${b}`;
        const ans = plus ? a * M + rest : a * M - rest;
        return {
          q: `用简便方法计算：${expr} = {0}`, answer: [num(ans)],
          steps: [`${a} × ${m} 差 1 个 ${a} 就能凑成 ${a} × ${M}`, `把 ${b} 拆成 ${a} + ${rest}`, tuo(expr, [plus ? `${a} × ${m} + ${a} + ${rest}` : `${a} × ${m} - ${a} - ${rest}`, `${a} × (${m} ${plus ? '+' : '-'} 1) ${plus ? '+' : '-'} ${rest}`, `${a} × ${M} ${plus ? '+' : '-'} ${rest}`, `${a * M} ${plus ? '+' : '-'} ${rest}`, `${ans}`])],
          hint: `把 ${b} 拆成 ${a} 和另一个数的和`,
        };
      }
      // 整千/整百连减近整百数：T - 99 - 98 - 97 ...
      const cnt = r.int(3, 4), offs = r.sample([1, 2, 3, 4, 5], cnt), subs = offs.map((o) => 100 - o);
      const T = r.pick([500, 600, 800, 1000]), sOff = sum(offs), ans = T - cnt * 100 + sOff;
      return {
        q: `用简便方法计算：\n${T} - ${subs.join(' - ')} = {0}`, answer: [num(ans)],
        steps: [`每个减数都接近 100：先把它们都当作 100 来减，多减了一共 ${offs.join(' + ')} = ${sOff}，要再加回来`, tuo(`${T} - ${subs.join(' - ')}`, [`${T} - ${cnt} × 100 + (${offs.join(' + ')})`, `${T - cnt * 100} + ${sOff}`, `${ans}`])],
        hint: '每个减数都看成 100，多减了多少要加回来',
      };
    },
  },
  {
    id: 'g4b-x-law-move', grade: 4, term: 2, unit: '运算定律', name: '带符号搬家与添去括号', level: 2,
    tip: '加减混合里，数要带着前面的符号一起搬家；括号前是「-」，去括号时括号里的「+」「-」都要变号',
    gen(r) {
      const k = r.int(0, 3);
      if (k === 0) {
        // a - (b - c)：括号前是减号，去括号变加号！
        const cMatch = r.bool();
        if (cMatch) {
          const T = r.pick([300, 400, 500, 600, 800, 1000]), a = nz(r, 120, T - 120), c = T - a, b = nz(r, c + 25, Math.min(T - 20, c + 350));
          const ans = T - b;
          return {
            q: `用简便方法计算：${a} - (${b} - ${c}) = {0}`, answer: [num(ans)],
            steps: [`括号前面是减号，去掉括号后，里面的减号要变成加号：${a} - ${b} + ${c}`, `${a} 和 ${c} 能凑成 ${T}，带着前面的符号搬家先算 ${a} + ${c}`, tuo(`${a} - (${b} - ${c})`, [`${a} - ${b} + ${c}`, `${a} + ${c} - ${b}`, `${T} - ${b}`, `${ans}`])],
            hint: '括号前面是减号，去掉括号后「- ' + c + '」会变成什么？',
          };
        }
        const H = r.pick([100, 200, 300, 400, 500]), b = nz(r, 115, 480), a = b + H, c = nz(r, 12, b - 12);
        const ans = H + c;
        return {
          q: `用简便方法计算：${a} - (${b} - ${c}) = {0}`, answer: [num(ans)],
          steps: [`括号前面是减号，去掉括号后里面要变号：${a} - ${b} + ${c}`, `先算 ${a} - ${b} = ${H}，再加上 ${c}`, tuo(`${a} - (${b} - ${c})`, [`${a} - ${b} + ${c}`, `${H} + ${c}`, `${ans}`])],
          hint: '去括号时注意变号',
        };
      }
      if (k === 1) {
        // 四项加减混合：a - b + c - d = (a + c) - (b + d)
        const T1 = r.pick([400, 500, 600, 800, 1000]), T2 = r.pick([100, 200, 300].filter((x) => x < T1));
        const a = nz(r, 120, T1 - 120), c = T1 - a, b = nz(r, 15, T2 - 15), d = T2 - b;
        const ans = T1 - T2;
        return {
          q: `用简便方法计算：\n${a} - ${b} + ${c} - ${d} = {0}`, answer: [num(ans)],
          steps: [`观察：${a} + ${c} = ${T1}，${b} + ${d} = ${T2}`, `数带着前面的符号搬家，再把两个减数括起来相加`, tuo(`${a} - ${b} + ${c} - ${d}`, [`(${a} + ${c}) - (${b} + ${d})`, `${T1} - ${T2}`, `${ans}`])],
          hint: '哪些数前面是加号、哪些前面是减号？分别凑整',
        };
      }
      if (k === 2) {
        // 乘除带符号搬家：a × b ÷ c 或 a ÷ b × c ÷ d
        if (r.bool()) {
          const c = nz(r, 12, 49), q = r.pick([10, 20, 30, 40, 50, 100]), a = c * q, b = nz(r, 13, 89);
          return {
            q: `用简便方法计算：${a} × ${b} ÷ ${c} = {0}`, answer: [num(q * b)],
            steps: [`只有乘除法，可以带着数前面的符号搬家：先算 ${a} ÷ ${c} = ${q}`, tuo(`${a} × ${b} ÷ ${c}`, [`${a} ÷ ${c} × ${b}`, `${q} × ${b}`, `${q * b}`])],
            hint: `先算 ${a} 除以 ${c} 试试`,
          };
        }
        const b = r.int(3, 9), d = nz(r, 12, 39), q1 = r.pick([10, 20, 30, 50]), q2 = r.int(2, 9);
        const a = d * q1, c = b * q2;
        return {
          q: `用简便方法计算：${a} ÷ ${b} × ${c} ÷ ${d} = {0}`, answer: [num(q1 * q2)],
          steps: [`乘除同级，带着符号搬家：${a} 配 ÷ ${d}，${c} 配 ÷ ${b}`, tuo(`${a} ÷ ${b} × ${c} ÷ ${d}`, [`(${a} ÷ ${d}) × (${c} ÷ ${b})`, `${q1} × ${q2}`, `${q1 * q2}`])],
          hint: '哪两个数相除正好是整十数或一位数？带着符号搬家',
        };
      }
      // 配对加减链：如 100 - 98 + 96 - 94 + ... (4~6 组)
      const pairs = r.int(4, 7), step = r.pick([1, 2, 3]), start = r.int(pairs * 2 * step + 10, 100);
      const terms = [];
      for (let i = 0; i < pairs * 2; i++) terms.push(start - i * step);
      const expr = terms.map((v, i) => (i === 0 ? `${v}` : i % 2 === 1 ? `- ${v}` : `+ ${v}`)).join(' ');
      const ans = pairs * step;
      return {
        q: `用简便方法计算：\n${expr} = {0}`, answer: [num(ans)],
        steps: [`从左往右每两个数分成一组：(${terms[0]} - ${terms[1]}) + (${terms[2]} - ${terms[3]}) + ……`, `每一组的差都是 ${step}，一共有 ${pairs} 组`, tuo(expr, [`${step} × ${pairs}`, `${ans}`])],
        hint: '每相邻两个数配成一对，每一对的差都是几？',
      };
    },
  },
  {
    id: 'g4b-x-law-div', grade: 4, term: 2, unit: '运算定律', name: '除法性质综合巧算', level: 2,
    tip: 'a ÷ (b ÷ c) = a ÷ b × c；除数相同时 (a ± b) ÷ c = a ÷ c ± b ÷ c；除以 25/125 可用商不变性质同乘 4/8',
    gen(r) {
      const k = r.int(0, 3);
      if (k === 0) {
        // a ÷ (b ÷ c) = a ÷ b × c
        const c = r.int(2, 9), q = r.pick([10, 20, 30, 40, 50, 100]), b = nz(r, 12, 48), a = b * q;
        return {
          q: `用简便方法计算：${a} ÷ (${b} ÷ ${c}) = {0}`, answer: [num(q * c)],
          steps: [`括号前面是除号，去掉括号后，里面的除号要变成乘号`, `先算 ${a} ÷ ${b} = ${q}，再乘 ${c}`, tuo(`${a} ÷ (${b} ÷ ${c})`, [`${a} ÷ ${b} × ${c}`, `${q} × ${c}`, `${q * c}`])],
          hint: '括号前面是除号，去掉括号时里面的 ÷ 要变成什么？',
        };
      }
      if (k === 1) {
        // 除数相同的分配律：a ÷ c ± b ÷ c = (a ± b) ÷ c
        const c = nz(r, 12, 39), plus = r.bool(), q = r.pick([10, 20, 30, 40, 50, 100]);
        const T = c * q;
        const [a, b] = r.until(() => {
          if (plus) { const a = nz(r, 25, T - 25); return [a, T - a]; }
          const b = nz(r, 25, 350); return [b + T, b];
        }, ([a, b]) => a % c !== 0 && b % c !== 0);
        const op = plus ? '+' : '-';
        return {
          q: `用简便方法计算：${a} ÷ ${c} ${op} ${b} ÷ ${c} = {0}`, answer: [num(q)],
          steps: [`两个除法算式的除数都是 ${c}，可以先算被除数的${plus ? '和' : '差'}，再除以 ${c}`, tuo(`${a} ÷ ${c} ${op} ${b} ÷ ${c}`, [`(${a} ${op} ${b}) ÷ ${c}`, `${T} ÷ ${c}`, `${q}`]), '注意：只有除数相同时才能这样合并，被除数相同时不能合'],
          hint: `两个算式的除数都是 ${c}，先把被除数合起来试试`,
        };
      }
      if (k === 2) {
        // 商不变性质：÷ 25 同乘 4；÷ 125 同乘 8
        const is25 = r.bool(), d = is25 ? 25 : 125, m = is25 ? 4 : 8, base = is25 ? 100 : 1000;
        const k1 = nz(r, 11, is25 ? 99 : 49), a = k1 * d;
        return {
          q: `用简便方法计算：${a} ÷ ${d} = {0}`, answer: [num(k1)],
          steps: [`被除数和除数同时乘 ${m}，商不变`, `${d} × ${m} = ${base}，除以 ${base} 直接去掉末尾的 ${is25 ? '两' : '三'}个 0`, tuo(`${a} ÷ ${d}`, [`(${a} × ${m}) ÷ (${d} × ${m})`, `${a * m} ÷ ${base}`, `${k1}`])],
          hint: `利用商不变的性质，被除数和除数同时乘 ${m}`,
        };
      }
      // 拆除数连除：如 4200 ÷ 28 = 4200 ÷ 7 ÷ 4
      const [f1, f2] = r.pick([[7, 4], [7, 5], [9, 4], [9, 5], [9, 2], [8, 4], [6, 5], [7, 6], [8, 5], [9, 6]]);
      const q = r.pick([5, 10, 15, 20, 25, 30, 50]), a = f1 * f2 * q, d = f1 * f2;
      return {
        q: `用简便方法计算：${a} ÷ ${d} = {0}`, answer: [num(q)],
        steps: [`把 ${d} 拆成 ${f1} × ${f2}，再用除法的性质变成连除`, `先算 ${a} ÷ ${f1} = ${a / f1}，再除以 ${f2}`, tuo(`${a} ÷ ${d}`, [`${a} ÷ (${f1} × ${f2})`, `${a} ÷ ${f1} ÷ ${f2}`, `${a / f1} ÷ ${f2}`, `${q}`])],
        hint: `把 ${d} 拆成哪两个一位数的积，${a} 更好除？`,
      };
    },
  },
  {
    id: 'g4b-x-law-dist-pro', grade: 4, term: 2, unit: '运算定律', name: '乘法分配律复杂变形', level: 3,
    tip: '没有直接相同的因数时，先看有没有倍数关系：用积不变性质把一个积变形，构造出相同的因数',
    gen(r) {
      const k = r.int(0, 3);
      if (k === 0) {
        // 三项分配律含隐形 ×1：a × b + a × c - a 或 a × b - a × c + a
        const a = nz(r, 13, 89), T = r.pick([100, 100, 200]), minusLast = r.bool();
        if (minusLast) {
          const b = nz(r, 25, T - 20), c = T + 1 - b;
          return {
            q: `用简便方法计算：\n${a} × ${b} + ${a} × ${c} - ${a} = {0}`, answer: [num(a * T)],
            steps: [`最后单独的 ${a} 可以看成 ${a} × 1`, `三部分都有相同因数 ${a}，把 ${a} 提出来`, tuo(`${a} × ${b} + ${a} × ${c} - ${a}`, [`${a} × ${b} + ${a} × ${c} - ${a} × 1`, `${a} × (${b} + ${c} - 1)`, `${a} × ${T}`, `${a * T}`])],
            hint: `把最后的 - ${a} 看成 - ${a} × 1`,
          };
        }
        const c = nz(r, 15, 65), b = T - 1 + c;
        return {
          q: `用简便方法计算：\n${a} × ${b} - ${a} × ${c} + ${a} = {0}`, answer: [num(a * T)],
          steps: [`最后单独的 ${a} 可以看成 ${a} × 1`, `三部分都有相同因数 ${a}，把 ${a} 提出来`, tuo(`${a} × ${b} - ${a} × ${c} + ${a}`, [`${a} × ${b} - ${a} × ${c} + ${a} × 1`, `${a} × (${b} - ${c} + 1)`, `${a} × ${T}`, `${a * T}`])],
          hint: `把最后的 + ${a} 看成 + ${a} × 1`,
        };
      }
      if (k === 1) {
        // 倍数构造公因数：u × (m×b) + (m×u) × c = (m×u) × (b + c)，如 25 × 84 + 75 × 72
        const m = r.pick([2, 3, 4, 5]), u = nz(r, 11, Math.floor(95 / m)), bigU = m * u;
        const plus = r.bool(), T = r.pick([100, 100, 200]);
        let b, c;
        if (plus) { b = nz(r, 12, Math.min(T - 12, Math.floor(240 / m))); c = T - b; }
        else { c = nz(r, 11, Math.floor(150 / m)); b = c + T; }
        const op = plus ? '+' : '-';
        const expr = plus ? `${u} × ${m * b} + ${bigU} × ${c}` : `${bigU} × ${b} - ${u} × ${m * c}`;
        const t1 = plus ? `${u} × (${m} × ${b}) + ${bigU} × ${c}` : `${bigU} × ${b} - ${u} × (${m} × ${c})`;
        const t2 = plus ? `${bigU} × ${b} + ${bigU} × ${c}` : `${bigU} × ${b} - ${bigU} × ${c}`;
        const ans = bigU * T;
        return {
          q: `用简便方法计算：\n${expr} = {0}`, answer: [num(ans)],
          steps: [`观察 ${u} 和 ${bigU}：${bigU} 是 ${u} 的 ${m} 倍（${u} × ${m} = ${bigU}）`, `把 ${plus ? m * b : m * c} 拆成 ${m} × ${plus ? b : c}，凑出相同因数 ${bigU}`, tuo(expr, [t1, t2, `${bigU} × (${b} ${op} ${c})`, `${bigU} × ${T}`, `${ans}`])],
          hint: `${bigU} 是 ${u} 的几倍？试着把另一个因数拆一拆`,
        };
      }
      if (k === 2) {
        // 积不变（×10 / ÷10）：a × (10b) + (10a) × c，如 45 × 680 + 450 × 32
        const a = nz(r, 12, 89), plus = r.bool(), T = 100;
        const b = plus ? nz(r, 12, 88) : nz(r, 112, 188), c = plus ? T - b : b - T;
        const op = plus ? '+' : '-';
        const expr = `${a} × ${b * 10} ${op} ${a * 10} × ${c}`;
        const ans = a * 10 * T;
        return {
          q: `用简便方法计算：\n${expr} = {0}`, answer: [num(ans)],
          steps: [`利用积不变性质：一个因数乘 10，另一个因数除以 10，积不变`, `${a} × ${b * 10} = ${a * 10} × ${b}，这样两边就都有相同因数 ${a * 10} 了`, tuo(expr, [`${a * 10} × ${b} ${op} ${a * 10} × ${c}`, `${a * 10} × (${b} ${op} ${c})`, `${a * 10} × ${T}`, `${ans}`])],
          hint: `${a} 和 ${a * 10} 相差 10 倍，用积不变性质变形`,
        };
      }
      // 三项纯加减提公因数：a × b + a × c + a × d（b + c + d = 100 或 200）
      const a = nz(r, 13, 89), T = r.pick([100, 200]);
      const [b, c, d] = r.until(() => { const b = nz(r, 15, T - 40), c = nz(r, 15, T - b - 15); return [b, c, T - b - c]; }, ([b, c, d]) => d >= 11 && d % 10 !== 0 && new Set([b, c, d]).size === 3);
      const expr = `${a} × ${b} + ${c} × ${a} + ${a} × ${d}`;
      return {
        q: `用简便方法计算：\n${expr} = {0}`, answer: [num(a * T)],
        steps: [`三项乘法里都有相同的因数 ${a}（中间一项 ${c} × ${a} = ${a} × ${c}）`, `把 ${a} 提出来，先算括号里的和：${b} + ${c} + ${d} = ${T}`, tuo(expr, [`${a} × (${b} + ${c} + ${d})`, `${a} × ${T}`, `${a * T}`])],
        hint: '三项里都有哪一个相同的因数？',
      };
    },
  },
  {
    id: 'g4b-x-law-mistake', grade: 4, term: 2, unit: '运算定律', name: '找出用错运算定律的算式', level: 2,
    tip: '除法对除数没有分配律；括号前是减号或除号，去括号要变号；分清乘法结合律和乘法分配律',
    gen(r) {
      const a = nz(r, 12, 48), b = r.int(2, 8), c = r.until(() => r.int(2, 9), (v) => v !== b);
      const x = r.int(300, 700), y = nz(r, 21, 95), z = r.until(() => nz(r, 12, y - 5), (v) => v !== y);
      const d1 = r.pick([2, 4, 5]), d2 = r.pick([3, 6, 8, 9]), dv = d1 * d2 * r.int(3, 12);
      const k = r.int(2, 8), p = r.int(2, 6), q = r.int(2, 6), s = (p + q) * k;
      const rights = [
        [`${x} - (${y} - ${z}) = ${x} - ${y} + ${z}`, '括号前是减号，去掉括号里变号：正确'],
        [`${dv} ÷ (${d1} × ${d2}) = ${dv} ÷ ${d1} ÷ ${d2}`, '除法的性质：除以两数之积等于连除：正确'],
        [`${a} × 99 + ${a} = ${a} × (99 + 1)`, '把单独的 ' + a + ' 看成 ' + a + ' × 1，用分配律：正确'],
        [`(${p * k} + ${q * k}) ÷ ${k} = ${p * k} ÷ ${k} + ${q * k} ÷ ${k}`, '除数相同时，两数之和除以同一个数可以分开除：正确'],
        [`25 × (${b} + ${c}) = 25 × ${b} + 25 × ${c}`, '乘法分配律：两个加数分别乘 25 再相加：正确'],
        [`125 × 32 = 125 × 8 × 4`, '32 = 8 × 4，再用乘法结合律：正确'],
        [`${x} - ${y} + ${z} = ${x} + ${z} - ${y}`, '带着数前面的符号搬家：正确'],
      ];
      const wrongs = [
        [`${dv} ÷ (${d1} + ${d2}) = ${dv} ÷ ${d1} + ${dv} ÷ ${d2}`, '除法没有「除数分配律」，不能把除数拆开分别除'],
        [`25 × (${b} × ${c}) = 25 × ${b} + 25 × ${c}`, '括号里是乘号，不能用乘法分配律，应用乘法结合律'],
        [`${x} - (${y} - ${z}) = ${x} - ${y} - ${z}`, `括号前是减号，去括号后「- ${z}」应该变成「+ ${z}」`],
        [`${dv} ÷ ${d1} × ${d2} = ${dv} ÷ (${d1} × ${d2})`, `乘除混合不能直接加括号：左边是先除再乘，右边是连除`],
        [`${a} × 99 + 1 = ${a} × (99 + 1)`, `后面加的是 1，不是 ${a}，不能合并成 ${a} × 100`],
        [`125 × 88 = 125 × 8 × 80`, '88 = 8 × 11，不是 8 × 80；若拆成 80 + 8 则中间应是加号'],
        [`${x} - ${y} + ${z} = ${x} - (${y} + ${z})`, `加括号后前面是减号，里面要变号，应为 ${x} - (${y} - ${z})`],
      ];
      const askWrong = r.chance(0.7);
      const ans = askWrong ? r.pick(wrongs) : r.pick(rights);
      const others = r.sample(askWrong ? rights : wrongs, 3);
      const opts = r.shuffle([ans, ...others]);
      return {
        q: askWrong ? '下面哪个简便计算的变形是**错误**的？{0}' : '下面哪个简便计算的变形是**正确**的？{0}',
        answer: [{ kind: 'choice', options: opts.map((o) => o[0]), value: ans[0] }],
        steps: [...opts.map((o) => `${o[0]}：${o[1]}`), `所以选：${ans[0]}`],
        hint: '拿不准时，把等号两边各算一算，或检查括号前是不是减号、除号',
      };
    },
  },
];

// ================= 小数的意义和性质 =================
const DEC_MEAN = [
  {
    id: 'g4b-x-dec-shift-chain', grade: 4, term: 2, unit: '小数的意义和性质', name: '小数点连续移动与反推', level: 2,
    tip: '连续移动小数点时，先算合起来一共向左还是向右移了几位；反推原数就往相反方向移回去',
    gen(r) {
      const k = r.int(0, 2), cn = ['', '一', '两', '三', '四'];
      if (k === 0) {
        // 三步连续移动反推原数
        const [x, s1, s2, s3, y] = r.until(() => {
          const x = fix(nz(r, 11, 999) / 10 ** r.int(1, 2));
          const s1 = r.pick([-2, -1, 1, 2]), s2 = r.pick([-3, -2, -1, 1, 2, 3]), s3 = r.pick([-2, -1, 1, 2]);
          const net = s1 + s2 + s3;
          return [x, s1, s2, s3, fix(x * 10 ** net)];
        }, ([x, s1, s2, s3, y]) => {
          const net = s1 + s2 + s3;
          return net !== 0 && Math.abs(net) <= 3 && s1 * s2 < 0 && decimals(y) <= 4 && y < 100000 && y >= 0.001;
        });
        const say = (s) => (s > 0 ? (r.bool() ? `扩大到原来的 ${10 ** s} 倍` : `把小数点向右移动${cn[s]}位`) : (r.bool() ? `缩小到原来的 ${frac(1, 10 ** -s)}` : `把小数点向左移动${cn[-s]}位`));
        const net = s1 + s2 + s3, m1 = fix(x * 10 ** s1), m2 = fix(m1 * 10 ** s2);
        return {
          q: `一个小数先${say(s1)}，再${say(s2)}，最后${say(s3)}，得到 ${fmt(y)}。这个小数原来是 {0}`,
          answer: [num(x)],
          steps: [
            `把三次移动合起来看：向${s1 > 0 ? '右' : '左'}移 ${Math.abs(s1)} 位、向${s2 > 0 ? '右' : '左'}移 ${Math.abs(s2)} 位、向${s3 > 0 ? '右' : '左'}移 ${Math.abs(s3)} 位`,
            `合起来相当于向${net > 0 ? '右' : '左'}移动了 ${Math.abs(net)} 位`,
            `倒推原数：把 ${fmt(y)} 的小数点向${net > 0 ? '左' : '右'}移动${cn[Math.abs(net)]}位，得 ${fmt(x)}`,
            `检验：${fmt(x)} → ${fmt(m1)} → ${fmt(m2)} → ${fmt(y)} ✓`,
          ],
          hint: '先算三次合起来一共往哪边移动了几位，再倒着移回去',
        };
      }
      if (k === 1) {
        // 甲右移 s1 位等于乙左移 s2 位，已知其一求另一
        const [a, b, s1, s2] = r.until(() => {
          const s1 = r.int(1, 2), s2 = r.int(1, 2);
          const a = fix(nz(r, 12, 989) / 10 ** r.int(1, 3));
          const b = fix(a * 10 ** (s1 + s2));
          return [a, b, s1, s2];
        }, ([a, b, s1, s2]) => s1 + s2 <= 3 && b < 100000 && decimals(b) <= 2);
        const askA = r.bool(), mid = fix(a * 10 ** s1);
        return {
          q: `把甲数的小数点向右移动${cn[s1]}位，正好和乙数的小数点向左移动${cn[s2]}位后的数相等。如果${askA ? `乙数是 ${fmt(b)}，甲数` : `甲数是 ${fmt(a)}，乙数`}是 {0}`,
          answer: [num(askA ? a : b)],
          steps: askA
            ? [`先把乙数 ${fmt(b)} 的小数点向左移动${cn[s2]}位，得到 ${fmt(mid)}`, `这个 ${fmt(mid)} 是甲数小数点向右移动${cn[s1]}位后得到的`, `倒推：把 ${fmt(mid)} 的小数点向左移动${cn[s1]}位，甲数是 ${fmt(a)}`]
            : [`先把甲数 ${fmt(a)} 的小数点向右移动${cn[s1]}位，得到 ${fmt(mid)}`, `这个 ${fmt(mid)} 是乙数小数点向左移动${cn[s2]}位后得到的`, `倒推：把 ${fmt(mid)} 的小数点向右移动${cn[s2]}位，乙数是 ${fmt(b)}`],
          hint: '先算出两个数移动后相等的那个中间数，再倒推',
        };
      }
      // 小数点移动后再加/减一个数，倒推原数
      const [x, s, d, y, isAdd] = r.until(() => {
        const s = r.pick([-2, -1, 1, 2]), x = fix(nz(r, 12, 999) / 10 ** r.int(1, 2));
        const m = fix(x * 10 ** s), isAdd = r.bool();
        const d = fix(nz(r, 11, 250) / 10 ** r.int(1, 2));
        const y = fix(isAdd ? m + d : m - d);
        return [x, s, d, y, isAdd];
      }, ([x, s, d, y]) => y > 0.5 && y < 5000 && decimals(y) <= 3);
      const m = fix(x * 10 ** s), dir = s > 0 ? '右' : '左', rev = s > 0 ? '左' : '右';
      return {
        q: `把一个小数的小数点向${dir}移动${cn[Math.abs(s)]}位后，再${isAdd ? '加上' : '减去'} ${fmt(d)}，结果是 ${fmt(y)}。原来的小数是 {0}`,
        answer: [num(x)],
        steps: [
          `倒推第一步：${isAdd ? '加上' : '减去'} ${fmt(d)} 得 ${fmt(y)}，所以移动后的数是 ${fmt(y)} ${isAdd ? '-' : '+'} ${fmt(d)} = ${fmt(m)}`,
          `倒推第二步：把 ${fmt(m)} 的小数点向${rev}移动${cn[Math.abs(s)]}位`,
          `原来的小数是 ${fmt(x)}`,
        ],
        hint: `先倒推出移动小数点后的那个数（把「${isAdd ? '加' : '减'} ${fmt(d)}」反过来算）`,
      };
    },
  },
  {
    id: 'g4b-x-dec-shift-sumdiff', grade: 4, term: 2, unit: '小数的意义和性质', name: '小数点移动的和倍差倍', level: 3, process: true,
    tip: '小数点右移一位扩大到 10 倍：和是原数的 11 倍，差是原数的 9 倍；用计数单位换成整数除法来算',
    gen(r) {
      const k = r.int(0, 3);
      if (k === 0) {
        // 小数点右移一位，新数与原数的和是 S (11 倍)
        const dp = r.pick([1, 2]), m = nz(r, dp === 1 ? 11 : 105, dp === 1 ? 99 : 899);
        const x = fix(m / 10 ** dp), nx = fix(x * 10), S = fix(x + nx);
        const u = dp === 1 ? '0.1' : '0.01';
        return {
          q: `把一个小数的小数点向右移动一位后，得到的新数与原数的和是 ${fmt(S)}。原来的小数是多少？`,
          answer: [num(x)],
          steps: [
            '小数点向右移动一位，新数是原数的 10 倍',
            '新数与原数的和是原数的 10 + 1 = 11 倍',
            `把 ${fmt(S)} 看成 ${11 * m} 个 ${u}：${11 * m} ÷ 11 = ${m}，即 ${m} 个 ${u}，是 ${fmt(x)}`,
            `检验：${fmt(x)} + ${fmt(nx)} = ${fmt(S)} ✓`,
          ],
          hint: '新数是原数的 10 倍，新数和原数合起来是原数的几倍？',
        };
      }
      if (k === 1) {
        // 小数点左移一位，新数与原数的和是 S
        const m = nz(r, 12, 98), y = fix(m / 100), x = fix(y * 10), S = fix(x + y);
        return {
          q: `把一个小数的小数点向左移动一位后，新数与原数的和是 ${fmt(S)}。原来的小数是多少？`,
          answer: [num(x)],
          steps: [
            '小数点向左移动一位，原数是新数的 10 倍',
            '两数之和是新数的 10 + 1 = 11 倍',
            `${fmt(S)} 里有 ${11 * m} 个 0.01：${11 * m} ÷ 11 = ${m} 个 0.01，所以新数是 ${fmt(y)}`,
            `原数是新数的 10 倍：${fmt(y)} × 10 = ${fmt(x)}`,
            `检验：${fmt(x)} + ${fmt(y)} = ${fmt(S)} ✓`,
          ],
          hint: '把较小的那个新数看作 1 份，原数是几份？',
        };
      }
      if (k === 2) {
        // 漏写小数点（两位小数 → 100 倍，或一位小数 → 10 倍），与原数和或差
        const two = r.bool(), isSum = r.bool();
        const m = nz(r, two ? 105 : 12, two ? 899 : 98);
        const x = fix(m / (two ? 100 : 10)), mult = two ? 100 : 10, u = two ? '0.01' : '0.1';
        const factor = isSum ? mult + 1 : mult - 1;
        const val = fix(isSum ? m + x : m - x);
        const name = r.name();
        return {
          q: `${name}写一个${two ? '两' : '一'}位小数时，漏写了小数点，结果${isSum ? `与原数相加得 ${fmt(val)}` : `比原数大了 ${fmt(val)}`}。原来的小数是多少？`,
          answer: [num(x)],
          steps: [
            `${two ? '两' : '一'}位小数漏写小数点，相当于小数点向右移动了${two ? '两' : '一'}位，扩大到原来的 ${mult} 倍`,
            isSum ? `写错的数与原数合起来是原数的 ${mult} + 1 = ${factor} 倍` : `写错的数比原数多 ${mult} - 1 = ${factor} 倍`,
            `${fmt(val)} 里有 ${factor * m} 个 ${u}：${factor * m} ÷ ${factor} = ${m} 个 ${u}，即 ${fmt(x)}`,
            `检验：${m} ${isSum ? '+' : '-'} ${fmt(x)} = ${fmt(val)} ✓`,
          ],
          hint: `${two ? '两' : '一'}位小数漏写小数点，相当于扩大到原来的多少倍？`,
        };
      }
      // 甲乙两数和或差为 S，把甲小数点右移一位等于乙，求甲、乙
      const isSum = r.bool(), dp = r.pick([1, 2]), m = nz(r, dp === 1 ? 11 : 105, dp === 1 ? 99 : 699);
      const a = fix(m / 10 ** dp), b = fix(a * 10), u = dp === 1 ? '0.1' : '0.01';
      const factor = isSum ? 11 : 9, val = fix(isSum ? a + b : b - a);
      return {
        q: `甲、乙两个数的${isSum ? '和' : '差'}是 ${fmt(val)}，把甲数的小数点向右移动一位就正好等于乙数。甲数和乙数各是多少？`,
        answer: [num(a, '', '甲数'), num(b, '', '乙数')],
        steps: [
          '甲数的小数点向右移动一位等于乙数，说明乙数是甲数的 10 倍',
          isSum ? '甲、乙两数的和是甲数的 10 + 1 = 11 倍' : '乙数比甲数大 10 - 1 = 9 倍',
          `${fmt(val)} 里有 ${factor * m} 个 ${u}：${factor * m} ÷ ${factor} = ${m} 个 ${u}，甲数是 ${fmt(a)}`,
          `乙数 = ${fmt(a)} × 10 = ${fmt(b)}`,
          `检验：${fmt(b)} ${isSum ? '+' : '-'} ${fmt(a)} = ${fmt(val)} ✓`,
        ],
        hint: '把甲数的小数点向右移动一位等于乙数，说明乙数是甲数的几倍？',
      };
    },
  },
  {
    id: 'g4b-x-dec-approx-pro', grade: 4, term: 2, unit: '小数的意义和性质', name: '近似数反推与数位推理', level: 3,
    tip: '四舍五入只看要保留数位的下一位；反推三位小数最大填 49、最小填 50（若要求末位非 0 则填 51）',
    gen(r) {
      const k = r.int(0, 3);
      if (k === 0) {
        // 三位小数（千分位不是 0）保留一位小数是 A.b，求最大和最小
        const n = r.int(11, 99), A = fix(n / 10), As = dstr(A, 1);
        const mx = fix(A + 0.049), mn = fix(A - 0.049);
        return {
          q: `一个三位小数（千分位上的数字不是 0），精确到十分位后约是 ${As}。这个三位小数最大是 {0}，最小是 {1}`,
          answer: [num(mx, '', '最大'), num(mn, '', '最小')],
          steps: [
            `精确到十分位（保留一位小数），要看百分位上的数`,
            `最大用「四舍」：十分位不变，百分位最大是 4，千分位最大是 9，得 ${dstr(mx, 3)}`,
            `最小用「五入」：十分位比 ${As} 少 0.1，百分位最小是 5，又因为千分位不能是 0，千分位最小是 1，得 ${dstr(mn, 3)}`,
            `检验：${dstr(mx, 3)} ≈ ${As}，${dstr(mn, 3)} ≈ ${As} ✓`,
          ],
          hint: '保留一位小数只看百分位，最大时千分位尽量大，最小时千分位尽量小且不能是 0',
        };
      }
      if (k === 1) {
        // 两位小数（百分位非 0）保留一位小数是 A.b，且十分位与百分位数字之和为 s，求原数（唯一解）
        const o = r.until(() => {
          const I = r.int(1, 25), b = r.int(1, 9), A = fix(I + b / 10);
          const cands = [];
          for (let h = 1; h <= 4; h++) cands.push([b, h, fix(I + b / 10 + h / 100)]);
          for (let h = 5; h <= 9; h++) cands.push([b - 1, h, fix(I + (b - 1) / 10 + h / 100)]);
          const pick = r.pick(cands), s = pick[0] + pick[1];
          const matches = cands.filter(([t, h]) => t + h === s);
          return { I, b, A, pick, s, matches };
        }, (v) => v.matches.length === 1);
        const { I, b, A, pick: [t, h, x], s } = o, As = dstr(A, 1);
        const down = t === b;
        return {
          q: `一个两位小数（百分位不是 0），保留一位小数约是 ${As}，且它的十分位与百分位上的数字之和是 ${s}。这个两位小数是 {0}`,
          answer: [num(x)],
          steps: [
            `保留一位小数约是 ${As} 的两位小数（百分位非 0）分两种情况：`,
            `① 四舍：${I}.${b}1 ～ ${I}.${b}4（十分位与百分位数字和在 ${b + 1} ～ ${b + 4} 之间）`,
            `② 五入：${I}.${b - 1}5 ～ ${I}.${b - 1}9（十分位与百分位数字和在 ${b + 4} ～ ${b + 8} 之间）`,
            `数字和是 ${s}，只能是「${down ? '四舍' : '五入'}」里的 ${dstr(x, 2)}（${t} + ${h} = ${s}）`,
          ],
          hint: `先列出四舍和五入两种情况的范围，再找哪一个的十分位与百分位之和正好是 ${s}`,
        };
      }
      if (k === 2) {
        // 含万作单位 + 保留一位小数反推原整数最大最小
        const n = r.int(12, 98), W = fix(n / 10), Ws = dstr(W, 1);
        const base = n * 1000, mx = base + 499, mn = base - 500;
        return {
          q: `一个整数改写成用「万」作单位的数后，再保留一位小数约是 ${Ws} 万。这个整数最大是 {0}，最小是 {1}`,
          answer: [num(mx, '', '最大'), num(mn, '', '最小')],
          steps: [
            `${Ws} 万 = ${base}，改写成用「万」作单位后，十分位就是原来的千位，保留一位小数要看百位`,
            `最大用「四舍」：千位及以上不变，百位最大是 4，十位和个位都是 9，最大是 ${mx}`,
            `最小用「五入」：百位最小是 5，十位和个位都是 0，千位比原来少 1，最小是 ${mn}`,
            `检验：${mx} = ${fmt(mx / 10000)} 万 ≈ ${Ws} 万，${mn} = ${fmt(mn / 10000)} 万 ≈ ${Ws} 万 ✓`,
          ],
          hint: '用「万」作单位时，小数点后第一位（十分位）对应整数的哪一位？',
        };
      }
      // 数位 □ 里填几（含进位陷阱和跨位干扰）
      const I = r.int(1, 29), tail = r.int(6, 9);
      const T = r.pick([
        [`${I}.□${tail} ≈ ${I}（保留整数）`, '最大', 4, `保留整数只看十分位，不用管百分位上的 ${tail}`, `要「四舍」，□ 里能填 0～4，最大填 4`],
        [`${I}.□${r.int(1, 4)} ≈ ${I + 1}（保留整数）`, '最小', 5, '保留整数只看十分位，百分位不影响', '要「五入」，□ 里能填 5～9，最小填 5'],
        [`${I}.0□${tail} ≈ ${I}.0（保留一位小数）`, '最大', 4, `保留一位小数只看百分位，不管千分位上的 ${tail}`, '要「四舍」，□ 里能填 0～4，最大填 4'],
        [`${I}.9□ ≈ ${I + 1}.0（保留一位小数）`, '最小', 5, `从 ${I}.9□ 变成 ${I + 1}.0，说明百分位向十分位进了 1（9 + 1 = 10 再向个位进 1）`, '要「五入」，□ 里能填 5～9，最小填 5'],
      ]);
      return {
        q: `${T[0]}，□ 里${T[1]}能填 {0}`, answer: [num(T[2])],
        steps: [T[3], T[4]],
        hint: '先找准决定四舍五入的是哪一位，别被后面的数位干扰',
      };
    },
  },
  {
    id: 'g4b-x-dec-compose', grade: 4, term: 2, unit: '小数的意义和性质', name: '按条件用卡片组小数', level: 2,
    tip: '组最接近某整数的小数时，先看整数部分（可以比它小 1 再接最大小数，或等于它再接最小小数）；读数时小数部分每个 0 都要读',
    gen(r) {
      const k = r.int(0, 2);
      if (k === 0) {
        // 用 4 张不同非 0 数字卡片组最接近某整数的小数（穷举所有排列与小数点位置，确认唯一最优）
        const o = r.until(() => {
          const ds = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 4);
          const target = r.pick([r.pick(ds), r.pick(ds) * 10]);
          const all = [];
          const perm = (arr, cur = []) => {
            if (!arr.length) {
              for (let p = 1; p <= 3; p++) {
                const s = cur.slice(0, p).join('') + '.' + cur.slice(p).join('');
                all.push({ s, v: +s, dist: fix(Math.abs(+s - target)) });
              }
              return;
            }
            arr.forEach((x, i) => perm([...arr.slice(0, i), ...arr.slice(i + 1)], [...cur, x]));
          };
          perm(ds);
          all.sort((a, b) => a.dist - b.dist);
          return { ds, target, best: all[0], second: all[1] };
        }, (v) => v.best.dist < v.second.dist - 1e-6 && v.best.dist < 1.5);
        const { ds, target, best, second } = o;
        return {
          q: `用 ${ds.join('、')} 这四张数字卡片和一张小数点卡片（每张都要用且只用一次），组成最接近 ${target} 的小数是 {0}`,
          answer: [num(best.v)],
          steps: [
            `要最接近 ${target}，整数部分可以选 ${target}（小数部分尽量小）或比 ${target} 小 1（小数部分尽量大）`,
            `比较两种最接近的拼法：${best.s}（相差 ${fmt(best.dist)}）和 ${second.s}（相差 ${fmt(second.dist)}）`,
            `${fmt(best.dist)} < ${fmt(second.dist)}，所以最接近 ${target} 的小数是 ${best.s}`,
          ],
          hint: `试试把整数部分拼成 ${target}（小数尽量小）和比 ${target} 小 1（小数尽量大），比一比谁离 ${target} 更近`,
        };
      }
      if (k === 1) {
        // 用含两个 0 的 4 张卡片按读数条件组小数（选择题，保留字符串精确格式）
        const [a, b] = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 2).sort((x, y) => x - y);
        const cards = r.shuffle([0, 0, a, b]);
        const sub = r.int(0, 2);
        if (sub === 0) {
          const right = `${a}00.${b}`;
          const wrongs = [`${b}00.${a}`, `${a}0.0${b}`, `${a}.00${b}`, `0.0${a}${b}`, `${a}0.${b}0`];
          return {
            q: `用 ${cards.join('、')} 和小数点组成一个「一个零都不读」的最小小数是 {0}`,
            answer: [choice(r, right, wrongs)],
            steps: ['小数部分不管 0 在哪都要读出来，所以「一个零都不读」必须把两个 0 都放在整数部分的末尾', `可以组成 ${a}00.${b}（读作${readDecStr(`${a}00.${b}`)}）和 ${b}00.${a}（读作${readDecStr(`${b}00.${a}`)}）`, `较小的是 ${right}`],
            hint: '小数部分的 0 一定要读出来，所以两个 0 必须放在哪里？',
          };
        }
        if (sub === 1) {
          const right = `${a}0.0${b}`;
          const wrongs = [`${a}00.${b}`, `${a}.00${b}`, `0.${a}0${b}`, `${a}0.${b}0`, `${b}0.0${a}`];
          return {
            q: `用 ${cards.join('、')} 和小数点组成一个「只读一个零」的最小两位小数是 {0}`,
            answer: [choice(r, right, wrongs)],
            steps: ['「只读一个零」且是两位小数，可以把一个 0 放在整数部分末尾（不读），另一个 0 放在小数部分（读一次）', `整数部分最小是 ${a}0，小数部分最小是 0${b}，组成 ${right}（读作${readDecStr(right)}）`, `注意：0.${a}${b} 或 ${a}.00${b} 不是两位小数或读了两个零`],
            hint: '要把一个 0 藏在整数部分末尾不读，另一个 0 放小数部分',
          };
        }
        const right = `0.0${a}${b}`;
        const wrongs = [`0.${a}0${b}`, `0.${a}${b}0`, `${a}.00${b}`, `${a}0.0${b}`, `0.0${b}${a}`];
        return {
          q: `用 ${cards.join('、')} 和小数点组成一个「两个零都要读」的最小小数是 {0}`,
          answer: [choice(r, right, wrongs)],
          steps: ['要使小数最小，整数部分尽量小，放 0，十分位也尽量小，再放 0', `百分位放 ${a}，千分位放 ${b}，得到 ${right}`, `读作：${readDecStr(right)}，两个零都读出来了 ✓`],
          hint: '整数部分放 0，小数部分高位尽量放小数字',
        };
      }
      // 给定 4 张不同数字卡片（含 1 个 0），求满足条件的最大/最小小数
      const [a, b, c] = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 3).sort((x, y) => x - y);
      const cards = r.shuffle([0, a, b, c]), sub = r.int(0, 2);
      if (sub === 0) {
        const right = +`0.${a}${b}${c}`;
        return {
          q: `用 ${cards.join('、')} 和小数点（每张只用一次）组成的最小三位小数是 {0}`,
          answer: [num(right)],
          steps: ['三位小数说明小数点后面有 3 位，整数部分有 1 位', '要最小，高位尽量放小数字：整数部分放 0，小数部分从小到大排', `最小的三位小数是 0.${a}${b}${c}`],
          hint: '三位小数小数点后面有 3 位，整数部分可以放 0',
        };
      }
      if (sub === 1) {
        // 避免末尾是 0：求「不读出零的最小两位小数」→ a0.bc
        const ans = +`${a}0.${b}${c}`;
        return {
          q: `用 ${cards.join('、')} 和小数点（每张只用一次）组成「一个零都不读」的最小两位小数是 {0}`,
          answer: [num(ans)],
          steps: ['一个零都不读，0 必须放在整数部分的末尾（个位），不能放在小数部分', `十位放最小的非 0 数字 ${a}，个位放 0，小数部分从小到大排 ${b}${c}`, `这个数是 ${a}0.${b}${c}（读作${readDecStr(`${a}0.${b}${c}`)}）`],
          hint: '0 放在哪一位才不会读出来？',
        };
      }
      // 不含 0 的 4 张卡片：最大的两位小数和最小的两位小数之差
      const [d1, d2, d3, d4] = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 4).sort((x, y) => x - y);
      const mx = fix(+`${d4}${d3}.${d2}${d1}`), mn = fix(+`${d1}${d2}.${d3}${d4}`), diff = fix(mx - mn);
      return {
        q: `用 ${r.shuffle([d1, d2, d3, d4]).join('、')} 和小数点（每张只用一次）组成两位小数，最大的两位小数比最小的两位小数大 {0}`,
        answer: [num(diff)],
        steps: [`最大的两位小数（从大到小排）：${fmt(mx)}`, `最小的两位小数（从小到大排）：${fmt(mn)}`, `相差：${fmt(mx)} - ${fmt(mn)} = ${fmt(diff)}`, vSub(mx, mn)],
        hint: '先分别找出最大的两位小数和最小的两位小数，再相减',
      };
    },
  },
  {
    id: 'g4b-x-dec-unit-order', grade: 4, term: 2, unit: '小数的意义和性质', name: '复名数换算与排序比较', level: 2,
    tip: '单位不同不能直接比，先全部统一成同一个单位（注意 3 米 5 厘米 = 3.05 米，别漏写 0）再比较或计算',
    gen(r) {
      const k = r.int(0, 2);
      if (k === 0) {
        // 4 个不同单位的量从小到大排列（含复名数易错零占位）
        const dim = r.pick([
          { hi: '米', mid: '分米', lo: '厘米', r1: 10, r2: 100 },
          { hi: '吨', mid: null, lo: '千克', r1: 10, r2: 1000 },
          { hi: '千米', mid: null, lo: '米', r1: 10, r2: 1000 },
          { hi: '元', mid: '角', lo: '分', r1: 10, r2: 100 },
        ]);
        const A = r.int(1, 9), d = r.int(2, 8);
        const items = dim.r2 === 100
          ? [
              { s: `${A} ${dim.hi} ${d} ${dim.lo}`, v: fix(A + d / 100) },
              { s: `${A}.${d} ${dim.hi}`, v: fix(A + d / 10) },
              { s: `${A * 100 + d * 10 + r.int(1, 9)} ${dim.lo}`, v: 0 },
              { s: `${fix(A * 10 + d - 0.5)} ${dim.mid}`, v: 0 },
            ]
          : [
              { s: `${A} ${dim.hi} ${d} ${dim.lo}`, v: fix(A + d / 1000) },
              { s: `${A} ${dim.hi} ${d * 10} ${dim.lo}`, v: fix(A + d / 100) },
              { s: `${A}.${d} ${dim.hi}`, v: fix(A + d / 10) },
              { s: `${A * 1000 + d * 100 + r.int(1, 9) * 10} ${dim.lo}`, v: 0 },
            ];
        if (dim.r2 === 100) {
          const c3 = A * 100 + d * 10 + r.int(1, 9), c4 = A * 10 + r.until(() => r.int(1, 9), (x) => x !== d);
          items[2] = { s: `${c3} ${dim.lo}`, v: fix(c3 / 100) };
          items[3] = { s: `${c4} ${dim.mid}`, v: fix(c4 / 10) };
        } else {
          const c4 = A * 1000 + d * 100 + r.int(1, 9) * 10;
          items[3] = { s: `${c4} ${dim.lo}`, v: fix(c4 / 1000) };
        }
        const shown = r.shuffle(items);
        const asc = items.slice().sort((x, y) => x.v - y.v);
        const right = asc.map((x) => x.s).join(' < ');
        const sw = (i, j) => { const a = asc.slice(); [a[i], a[j]] = [a[j], a[i]]; return a.map((x) => x.s).join(' < '); };
        const wrongs = [sw(0, 1), sw(1, 2), sw(2, 3), asc.slice().reverse().map((x) => x.s).join(' < ')];
        return {
          q: `把下面的数量按从小到大的顺序排列：\n${shown.map((x) => x.s).join('　')}`,
          answer: [choice(r, right, wrongs)],
          steps: [
            `全部统一化成「${dim.hi}」作单位：`,
            ...shown.map((x) => `${x.s} = ${fmt(x.v)} ${dim.hi}`),
            `比较大小：${asc.map((x) => fmt(x.v)).join(' < ')}`,
            `所以从小到大是：${right}`,
          ],
          hint: `先把四个量都化成用「${dim.hi}」作单位的小数，再比大小`,
        };
      }
      if (k === 1) {
        // 复名数小数加减（统一单位后再算）
        const [hi, lo, rate] = r.pick([['米', '厘米', 100], ['吨', '千克', 1000], ['千米', '米', 1000], ['千克', '克', 1000], ['元', '分', 100]]);
        const plus = r.bool();
        const a1 = r.int(3, 15), b1 = r.int(2, rate === 100 ? 9 : 89), x1 = fix(a1 + b1 / rate);
        const a2 = plus ? r.int(1, 12) : r.int(1, a1 - 1), b2 = r.int(11, rate === 100 ? 95 : 950), x2 = fix(a2 + b2 / rate);
        const ans = fix(plus ? x1 + x2 : x1 - x2), op = plus ? '+' : '-';
        const s1 = `${a1} ${hi} ${b1} ${lo}`, s2 = r.bool() ? `${fmt(x2)} ${hi}` : `${a2} ${hi} ${b2} ${lo}`;
        return {
          q: `先把单位统一成「${hi}」，再用小数计算：\n${s1} ${op} ${s2} = {0} ${hi}`,
          answer: [num(ans)],
          steps: [
            `1 ${hi} = ${rate} ${lo}，${s1} = ${fmt(x1)} ${hi}` + (s2.includes(lo) ? `，${s2} = ${fmt(x2)} ${hi}` : ''),
            `${fmt(x1)} ${op} ${fmt(x2)} = ${fmt(ans)}（${hi}）`,
            plus ? vAdd(x1, x2) : vSub(x1, x2),
          ],
          hint: `${b1} ${lo}化成${hi}时要注意用 0 占位`,
        };
      }
      // 3 个带不同单位的量，求最大比最小多多少
      const [hi, lo, rate, what] = r.pick([['米', '厘米', 100, '长度'], ['千克', '克', 1000, '质量'], ['吨', '千克', 1000, '质量']]);
      const A = r.int(2, 9), b1 = r.int(2, 9), b2 = r.int(2, 8);
      const list = [
        { s: `${A} ${hi} ${b1} ${lo}`, v: fix(A + b1 / rate) },
        { s: `${A}.${b2} ${hi}`, v: fix(A + b2 / 10) },
        { s: `${A * rate + r.int(1, 9) * (rate / 10) + r.int(1, 9)} ${lo}`, v: 0 },
      ];
      const c3 = parseInt(list[2].s, 10);
      list[2].v = fix(c3 / rate);
      const sorted = list.slice().sort((x, y) => x.v - y.v);
      const diff = fix(sorted[2].v - sorted[0].v);
      return {
        q: `有三个${what}分别是：${r.shuffle(list).map((x) => x.s).join('、')}。最大的比最小的多 {0} ${hi}`,
        answer: [num(diff)],
        steps: [
          `都化成用「${hi}」作单位的小数：${list.map((x) => `${x.s} = ${fmt(x.v)} ${hi}`).join('，')}`,
          `最大的是 ${sorted[2].s}（${fmt(sorted[2].v)} ${hi}），最小的是 ${sorted[0].s}（${fmt(sorted[0].v)} ${hi}）`,
          `相差：${fmt(sorted[2].v)} - ${fmt(sorted[0].v)} = ${fmt(diff)}（${hi}）`,
        ],
        hint: `先都化成用「${hi}」作单位，找到最大和最小再相减`,
      };
    },
  },
  {
    id: 'g4b-x-dec-count-between', grade: 4, term: 2, unit: '小数的意义和性质', name: '小数计数单位与进位推理', level: 2,
    tip: '10 个 0.1 是 1，100 个 0.01 是 1；把小数的计数单位全部统一成最小的那一个再加减',
    gen(r) {
      const k = r.int(0, 2);
      if (k === 0) {
        // 至少添上多少个计数单位变成整数 N
        const dp = r.pick([2, 2, 3]), u = dp === 2 ? '0.01' : '0.001', base = 10 ** dp;
        const I = r.int(1, 8), fracPart = nz(r, 11, base - 11), x = fix(I + fracPart / base);
        const N = I + r.pick([1, 2, 3]);
        const need = Math.round((N - x) * base);
        return {
          q: `${fmt(x)} 至少添上 {0} 个 ${u}，才能变成整数 ${N}`,
          answer: [num(need)],
          steps: [
            `先算 ${fmt(x)} 离 ${N} 还差多少：${N} - ${fmt(x)} = ${fmt(fix(N - x))}`,
            `1 里面有 ${base} 个 ${u}，${fmt(fix(N - x))} 里面有 ${need} 个 ${u}`,
            `也可以直接数：${N} 有 ${N * base} 个 ${u}，${fmt(x)} 有 ${Math.round(x * base)} 个 ${u}，差 ${N * base} - ${Math.round(x * base)} = ${need}（个）`,
          ],
          hint: `先用 ${N} 减去 ${fmt(x)}，再看差里面有多少个 ${u}`,
        };
      }
      if (k === 1) {
        // 跨位进位组成小数：如 a 个 0.1 和 b 个 0.01（a > 10, b > 10）合起来是多少
        const a = r.int(12, 48), b = r.int(12, 85), use3 = r.bool();
        const x = fix(use3 ? a * 0.1 + b * 0.001 : a * 0.1 + b * 0.01);
        const u2 = use3 ? '0.001' : '0.01';
        return {
          q: `由 ${a} 个 0.1 和 ${b} 个 ${u2} 组成的数是 {0}`,
          answer: [num(x)],
          steps: [
            `${a} 个 0.1 是 ${fmt(fix(a * 0.1))}（满 10 个 0.1 就向前一位进 1）`,
            `${b} 个 ${u2} 是 ${fmt(fix(b * (use3 ? 0.001 : 0.01)))}`,
            `合起来：${fmt(fix(a * 0.1))} + ${fmt(fix(b * (use3 ? 0.001 : 0.01)))} = ${fmt(x)}`,
          ],
          hint: `先把「${a} 个 0.1」和「${b} 个 ${u2}」分别写成小数，再相加`,
        };
      }
      // 区间内满足条件的一位小数个数（不含整数）或相邻整数夹逼
      if (r.bool()) {
        const a = fix(r.int(1, 6) + r.int(1, 8) / 10);
        const b = fix(Math.floor(a) + r.int(1, 3) + r.int(1, 9) / 10);
        const cnt = Math.round(fix((b - a) * 10)) - 1 - (Math.floor(b) - Math.floor(a));
        const ints = [];
        for (let t = Math.floor(a) + 1; t <= Math.floor(b); t++) ints.push(t);
        return {
          q: `大于 ${fmt(a)} 且小于 ${fmt(b)} 的一位小数（不包含整数）一共有 {0} 个`,
          answer: [num(cnt)],
          steps: [
            `从 ${fmt(fix(a + 0.1))} 到 ${fmt(fix(b - 0.1))}，按每次加 0.1 数，共有 ${Math.round(fix((b - a) * 10)) - 1} 个数`,
            `其中包含 ${ints.length} 个整数：${ints.join('、')}，要去掉`,
            `所以一位小数一共有 ${Math.round(fix((b - a) * 10)) - 1} - ${ints.length} = ${cnt}（个）`,
          ],
          hint: '先按每次加 0.1 数一共有几个，再去掉中间的整数',
        };
      }
      const x = fix(r.int(2, 15) + nz(r, 11, 89) / 100), y = fix(r.int(2, 15) + nz(r, 11, 89) / 100);
      const s = fix(x + y), lo = Math.floor(s), hi = lo + 1;
      if (Number.isInteger(s)) return { q: `与 ${fmt(fix(x + 0.03))} 最相邻的两个整数分别是 {0} 和 {1}（从小到大填）`, answer: [num(Math.floor(x + 0.03)), num(Math.floor(x + 0.03) + 1)], steps: [`${fmt(fix(x + 0.03))} 的整数部分是 ${Math.floor(x + 0.03)}，比它大的下一个整数是 ${Math.floor(x + 0.03) + 1}`, `所以填 ${Math.floor(x + 0.03)} 和 ${Math.floor(x + 0.03) + 1}`], hint: '看它的整数部分是多少' };
      return {
        q: `在两个相邻的整数之间填数：{0} < ${fmt(x)} + ${fmt(y)} < {1}`,
        answer: [num(lo), num(hi)],
        steps: [`先算出和：${fmt(x)} + ${fmt(y)} = ${fmt(s)}`, `${fmt(s)} 的整数部分是 ${lo}，比 ${lo} 大、比 ${hi} 小`, `所以填 ${lo} 和 ${hi}`],
        hint: '先算出中间加法的结果，再看它在哪两个相邻整数之间',
      };
    },
  },
];

// ================= 小数的加法和减法 =================
const DEC_OPS = [
  {
    id: 'g4b-x-dec-simp-pro', grade: 4, term: 2, unit: '小数的加法和减法', name: '小数加减巧算进阶', level: 2,
    tip: '去括号看前面的符号：减号后面去括号，里面要变号；接近整数的小数先看成整数，再把多算或少算的调回来',
    gen(r) {
      const k = r.int(0, 3);
      if (k === 0) {
        // a - (b - c) 去括号变号凑整
        const H = r.int(6, 18), p1 = nz(r, 11, 89), matchC = r.bool();
        if (matchC) {
          const a = fix(r.int(2, H - 3) + p1 / 100), c = fix(H - a), b = fix(r.int(Math.ceil(c), H - 1) + nz(r, 11, 89) / 100);
          const ans = fix(H - b);
          return {
            q: `用简便方法计算：\n${fmt(a)} - (${fmt(b)} - ${fmt(c)}) = {0}`, answer: [num(ans)],
            steps: [`括号前是减号，去掉括号里面要变号：${fmt(a)} - ${fmt(b)} + ${fmt(c)}`, `${fmt(a)} 和 ${fmt(c)} 凑成整数 ${H}，带着符号搬家先加`, tuo(`${fmt(a)} - (${fmt(b)} - ${fmt(c)})`, [`${fmt(a)} - ${fmt(b)} + ${fmt(c)}`, `${fmt(a)} + ${fmt(c)} - ${fmt(b)}`, `${H} - ${fmt(b)}`, fmt(ans)])],
            hint: '括号前面是减号，去掉括号后里面的减号变成什么？',
          };
        }
        const b = fix(r.int(2, 12) + p1 / 100), a = fix(b + H), c = fix(r.int(0, Math.floor(b) - 1) + nz(r, 11, 89) / 100);
        const ans = fix(H + c);
        return {
          q: `用简便方法计算：\n${fmt(a)} - (${fmt(b)} - ${fmt(c)}) = {0}`, answer: [num(ans)],
          steps: [`括号前是减号，去掉括号里面要变号：${fmt(a)} - ${fmt(b)} + ${fmt(c)}`, `先算 ${fmt(a)} - ${fmt(b)} = ${H}，再加 ${fmt(c)}`, tuo(`${fmt(a)} - (${fmt(b)} - ${fmt(c)})`, [`${fmt(a)} - ${fmt(b)} + ${fmt(c)}`, `${H} + ${fmt(c)}`, fmt(ans)])],
          hint: '去掉括号时注意变号，看看哪两个数相减正好是整数',
        };
      }
      if (k === 1) {
        // 四项混合凑整：a - b + c - d = (a + c) - (b + d)
        const T1 = r.int(10, 25), T2 = r.int(2, T1 - 3);
        const a = fix(r.int(2, T1 - 3) + nz(r, 11, 89) / 100), c = fix(T1 - a);
        const b = fix(r.int(1, T2 - 1) + nz(r, 11, 89) / 100), d = fix(T2 - b);
        const ans = T1 - T2;
        return {
          q: `用简便方法计算：\n${fmt(a)} - ${fmt(b)} + ${fmt(c)} - ${fmt(d)} = {0}`, answer: [num(ans)],
          steps: [`观察小数部分：${fmt(a)} + ${fmt(c)} = ${T1}，${fmt(b)} + ${fmt(d)} = ${T2}`, '带着数前面的符号搬家，再把两个减数括起来相加', tuo(`${fmt(a)} - ${fmt(b)} + ${fmt(c)} - ${fmt(d)}`, [`(${fmt(a)} + ${fmt(c)}) - (${fmt(b)} + ${fmt(d)})`, `${T1} - ${T2}`, `${ans}`])],
          hint: '加数和加数凑整，减数和减数凑整',
        };
      }
      if (k === 2) {
        // 近整数小数加减：a ± 9.98 / 19.97 / 10.02 等
        const N = r.pick([5, 10, 10, 20, 30]), e = r.pick([-0.01, -0.02, -0.03, -0.1, 0.01, 0.02, 0.03, 0.1]);
        const m = fix(N + e), add = r.bool(), E = Math.abs(e);
        const a = fix(r.int(add ? 5 : N + 3, 55) + nz(r, 12, 88) / 100);
        const ans = fix(add ? a + m : a - m), op = add ? '+' : '-';
        const s1 = add
          ? (e < 0 ? `把 ${fmt(m)} 看成 ${N}，多加了 ${fmt(E)}，要再减去 ${fmt(E)}` : `把 ${fmt(m)} 看成 ${N}，少加了 ${fmt(E)}，要再加上 ${fmt(E)}`)
          : (e < 0 ? `把 ${fmt(m)} 看成 ${N}，多减了 ${fmt(E)}，要再加上 ${fmt(E)}` : `把 ${fmt(m)} 看成 ${N}，少减了 ${fmt(E)}，要再减去 ${fmt(E)}`);
        const adjOp = (add ? e < 0 : e > 0) ? '-' : '+';
        const mid = fix(add ? a + N : a - N);
        return {
          q: `用简便方法计算：${fmt(a)} ${op} ${fmt(m)} = {0}`, answer: [num(ans)],
          steps: [`${fmt(m)} 接近整数 ${N}`, s1, tuo(`${fmt(a)} ${op} ${fmt(m)}`, [`${fmt(a)} ${op} ${N} ${adjOp} ${fmt(E)}`, `${fmt(mid)} ${adjOp} ${fmt(E)}`, fmt(ans)])],
          hint: `${fmt(m)} 很接近哪个整数？`,
        };
      }
      // 多个 9.9 + 9.99 + ... 凑整
      const B = r.pick([[0.9, 9.9, 99.9], [0.99, 9.99, 99.99], [1.9, 19.9, 199.9], [0.98, 9.98, 99.98], [2.9, 29.9, 299.9], [4.9, 14.9, 24.9]]);
      const rs = B.map((x) => Math.ceil(x)), diffs = B.map((x, i) => fix(rs[i] - x)), dSum = fix(sum(diffs));
      const withTail = r.bool(), tail = withTail ? fix(dSum + r.pick([0, 0.1, 0.2, 0.5])) : 0;
      const expr = withTail ? `${B.map(fmt).join(' + ')} + ${fmt(tail)}` : B.map(fmt).join(' + ');
      const rSum = sum(rs), ans = fix(sum(B) + tail);
      return {
        q: `用简便方法计算：\n${expr} = {0}`, answer: [num(ans)],
        steps: withTail
          ? [`每个数都接近整数 ${rs.join('、')}，从 ${fmt(tail)} 里拆出 ${diffs.map(fmt).join('、')} 分别补给它们`, tuo(expr, [tail === dSum ? rs.join(' + ') : `${rs.join(' + ')} + ${fmt(fix(tail - dSum))}`, fmt(ans)])]
          : [`把每个数都补成整数 ${rs.join('、')}，一共多加了 ${fmt(dSum)}，最后减去 ${fmt(dSum)}`, tuo(expr, [`(${rs.join(' + ')}) - ${fmt(dSum)}`, `${rSum} - ${fmt(dSum)}`, fmt(ans)])],
        hint: '把每个数先看成最接近的整数，再算多加了多少',
      };
    },
  },
  {
    id: 'g4b-x-dec-misread', grade: 4, term: 2, unit: '小数的加法和减法', name: '看错小数求正确结果', level: 2, process: true,
    tip: '加法中加数多看就减去多看的；减法中减数多看、差反而变小，要加回来；漏看小数点时先按错式倒推原来的数',
    gen(r) {
      const name = r.name(), k = r.int(0, 3);
      if (k === 0) {
        // 加法同时看错两位（一位十分位、一位百分位）
        const [d1, w1, d2, w2] = r.until(() => [r.int(1, 9), r.int(1, 9), r.int(1, 9), r.int(1, 9)], ([a, b, c, d]) => a !== b && c !== d);
        const right = fix(r.int(10, 45) + nz(r, 11, 89) / 100);
        const delta1 = fix((w1 - d1) * 0.1), delta2 = fix((w2 - d2) * 0.01);
        const wrong = fix(right + delta1 + delta2);
        if (wrong <= 1) return this.gen(r);
        const s1 = w1 > d1 ? `十分位把 ${d1} 看成 ${w1}，多加了 ${fmt(delta1)}` : `十分位把 ${d1} 看成 ${w1}，少加了 ${fmt(-delta1)}`;
        const s2 = w2 > d2 ? `百分位把 ${d2} 看成 ${w2}，多加了 ${fmt(delta2)}` : `百分位把 ${d2} 看成 ${w2}，少加了 ${fmt(-delta2)}`;
        const op1 = delta1 > 0 ? `- ${fmt(delta1)}` : `+ ${fmt(-delta1)}`;
        const op2 = delta2 > 0 ? `- ${fmt(delta2)}` : `+ ${fmt(-delta2)}`;
        return {
          q: `${name}计算一道小数加法题时，把一个加数十分位上的 ${d1} 看成了 ${w1}，又把另一个加数百分位上的 ${d2} 看成了 ${w2}，算得的和是 ${fmt(wrong)}。正确的和是多少？`,
          answer: [num(right)],
          steps: [
            `分析看错带来的变化：${s1}；${s2}`,
            '多加的要减去，少加的要加上',
            tuo(`${fmt(wrong)} ${op1} ${op2}`, [`${fmt(fix(wrong - delta1))} ${op2}`, fmt(right)]),
            `答：正确的和是 ${fmt(right)}。`,
          ],
          hint: '分别看十分位和百分位多加了还是少加了多少',
        };
      }
      if (k === 1) {
        // 减法看错被减数和减数某一位（经典陷阱：减数多减，差反而变小！）
        const [d1, w1, d2, w2] = r.until(() => [r.int(1, 9), r.int(1, 9), r.int(1, 9), r.int(1, 9)], ([a, b, c, d]) => a !== b && c !== d);
        const right = fix(r.int(12, 45) + nz(r, 11, 89) / 100);
        const dA = fix((w1 - d1) * 0.1), dB = fix((w2 - d2) * 0.01);
        const wrong = fix(right + dA - dB);
        if (wrong <= 1) return this.gen(r);
        const opA = dA > 0 ? `- ${fmt(dA)}` : `+ ${fmt(-dA)}`;
        const opB = dB > 0 ? `+ ${fmt(dB)}` : `- ${fmt(-dB)}`;
        return {
          q: `${name}计算一道小数减法题时，把被减数十分位上的 ${d1} 看成了 ${w1}，把减数百分位上的 ${d2} 看成了 ${w2}，算出的差是 ${fmt(wrong)}。正确的差是多少？`,
          answer: [num(right)],
          steps: [
            `被减数十分位 ${d1} → ${w1}：被减数${dA > 0 ? '大了' : '小了'} ${fmt(Math.abs(dA))}，差也跟着${dA > 0 ? '大了' : '小了'} ${fmt(Math.abs(dA))}`,
            `减数百分位 ${d2} → ${w2}：减数${dB > 0 ? '大了' : '小了'} ${fmt(Math.abs(dB))}，多减反而差变小，所以差${dB > 0 ? '小了' : '大了'} ${fmt(Math.abs(dB))}`,
            `调回正确的差：${fmt(wrong)} ${opA} ${opB} = ${fmt(right)}`,
            `答：正确的差是 ${fmt(right)}。`,
          ],
          hint: '注意：减数看大了，算出的差反而变小了，要加回来',
        };
      }
      if (k === 2) {
        // 漏看小数点/末位对齐当成整数加减，倒推原数再求正确结果
        const isAdd = r.bool(), known = fix(r.int(3, 18) + nz(r, 11, 89) / 100);
        const raw = nz(r, 12, 95), x = fix(raw / 10); // 一位小数漏看小数点变成整数 raw
        const wrong = isAdd ? fix(known + raw) : fix(raw - known);
        const right = isAdd ? fix(known + x) : fix(x - known);
        if (!isAdd && right <= 0.5) return this.gen(r);
        return {
          q: `${name}计算 ${isAdd ? `${fmt(known)} 加上一个一位小数` : `一个一位小数减去 ${fmt(known)}`} 时，错把这个一位小数的小数点看漏了（当成了整数），算出的结果是 ${fmt(wrong)}。正确的结果是多少？`,
          answer: [num(right)],
          steps: [
            isAdd ? `按错算式倒推看漏小数点后的整数：${fmt(wrong)} - ${fmt(known)} = ${raw}` : `按错算式倒推看漏小数点后的整数：${fmt(wrong)} + ${fmt(known)} = ${raw}`,
            `点回一位小数点，原来这个一位小数是 ${fmt(x)}`,
            `再算正确结果：${isAdd ? `${fmt(known)} + ${fmt(x)}` : `${fmt(x)} - ${fmt(known)}`} = ${fmt(right)}`,
            `答：正确的结果是 ${fmt(right)}。`,
          ],
          hint: '先按算错的结果倒推出那个当成整数来算的数，再把小数点点回去',
        };
      }
      // 末位对齐（没有小数点对齐）：如 a.b + c.de 错把 a.b 当成 0.ab 来加
      const [a, b] = r.until(() => [fix(r.int(1, 9) + r.int(1, 9) / 10), fix(r.int(1, 9) + nz(r, 11, 89) / 100)], ([x, y]) => x > 1 && y > 1);
      const aMis = fix(a / 10), wrong = fix(aMis + b), right = fix(a + b);
      return {
        q: `${name}列竖式计算 ${fmt(a)} 加上一个两位小数时，粗心地把两个数的末位对齐了（没有把小数点对齐），算出的和是 ${fmt(wrong)}。正确的和是多少？`,
        answer: [num(right)],
        steps: [
          `把一位小数 ${fmt(a)} 和两位小数末位对齐，相当于把 ${fmt(a)} 缩小到了它的 ${frac(1, 10)}，当成了 ${fmt(aMis)} 来加`,
          `倒推另一个两位小数：${fmt(wrong)} - ${fmt(aMis)} = ${fmt(b)}`,
          `再算正确的和：${fmt(a)} + ${fmt(b)} = ${fmt(right)}`,
          vAdd(a, b),
        ],
        hint: `一位小数和两位小数末位对齐，相当于把 ${fmt(a)} 的小数点向左移了一位`,
      };
    },
  },
  {
    id: 'g4b-x-dec-vgrid', grade: 4, term: 2, unit: '小数的加法和减法', name: '小数加减竖式谜', level: 3,
    tip: '小数加减竖式和整数一样，从最低位（百分位）一列一列往前推，注意进位、退位和小数点对齐',
    gen(r) {
      for (let t = 0; t < 100; t++) {
        const sub = r.bool();
        let A, B, C;
        if (!sub) {
          A = r.int(111, 889); B = r.int(111, 989); C = A + B;
          if (A % 10 === 0 || B % 10 === 0 || C % 10 === 0) continue;
        } else {
          A = r.int(311, 1689); B = r.int(111, A - 105); C = A - B;
          if (A % 10 === 0 || B % 10 === 0 || C % 10 === 0 || C < 105) continue;
        }
        const sa = dstr(A / 100, 2), sb = dstr(B / 100, 2), sc = dstr(C / 100, 2);
        const rows = [{ s: sa }, { sign: sub ? '-' : '+', s: sb }, '-', { s: sc }];
        // 收集所有可挖数字位：[rowIdx, strIdx, colFromRight]
        const cells = [];
        [0, 1, 3].forEach((ri) => {
          const s = rows[ri].s;
          for (let j = 0; j < s.length; j++) if (s[j] !== '.') cells.push([ri, j, s.length - 1 - j]);
        });
        const cols = uniq(cells.map((c) => c[2]));
        const hideN = r.int(3, Math.min(4, cols.length));
        const pickedCols = r.sample(cols, hideN);
        const hid = pickedCols.map((col) => r.pick(cells.filter((c) => c[2] === col))).sort((x, y) => x[0] - y[0] || x[1] - y[1]);
        // 要求至少 2 行有空格，且至少包含 1 个小数位
        if (new Set(hid.map((h) => h[0])).size < 2 || !hid.some((h) => h[2] < 2)) continue;
        // 穷举验证唯一解
        const cur = [sa, sb, null, sc].map((s) => (s ? [...s] : null));
        let count = 0;
        const rec = (h) => {
          if (count > 1) return;
          if (h === hid.length) {
            const v0 = +cur[0].filter((c) => c !== '.').join('');
            const v1 = +cur[1].filter((c) => c !== '.').join('');
            const v3 = +cur[3].filter((c) => c !== '.').join('');
            if (sub ? v0 - v1 === v3 : v0 + v1 === v3) count++;
            return;
          }
          const [ri, j] = hid[h];
          const lo = j === 0 && cur[ri][1] !== '.' ? 1 : 0;
          for (let d = lo; d <= 9; d++) { cur[ri][j] = String(d); rec(h + 1); }
          cur[ri][j] = rows[ri].s[j];
        };
        rec(0);
        if (count !== 1) continue;
        const isHid = (ri, j) => hid.some(([a, b]) => a === ri && b === j);
        const gridRows = rows.map((x, ri) => (x === '-' ? '-' : { ...x, s: [...x.s].map((ch, j) => (isHid(ri, j) ? '?' : ch)).join('') }));
        const vals = hid.map(([ri, j]) => +rows[ri].s[j]);
        const posNames = ['百分位', '十分位', '', '个位', '十位'];
        const st = ['从最低位（百分位）开始，一列一列往前推，别忘了进位或退位：'];
        let carry = 0;
        const maxLen = Math.max(sa.length, sb.length, sc.length);
        for (let k = 0; k < maxLen; k++) {
          if (k === 2) continue; // 小数点列
          const g = (s) => (k < s.length ? +s[s.length - 1 - k] : null);
          const da = g(sa), db = g(sb), dc = g(sc), pn = posNames[k];
          if (!sub) {
            const s = (da ?? 0) + (db ?? 0) + carry;
            st.push(`${pn}：${da ?? 0} + ${db ?? 0}${carry ? ' + 1（进位）' : ''} = ${s}，写 ${dc}${s >= 10 ? '，向前一位进 1' : ''}`);
            carry = s >= 10 ? 1 : 0;
          } else {
            const top = (da ?? 0) - carry, need = top < (db ?? 0), v = need ? top + 10 : top;
            const resTxt = dc === null ? '0（最高位是 0，不写）' : String(dc);
            st.push(`${pn}：${da ?? 0}${carry ? ' 被借走 1' : ''}${need ? ` 不够减 ${db ?? 0}，向前借 1 得 ${v}` : ''}，${v} - ${db ?? 0} = ${resTxt}`);
            carry = need ? 1 : 0;
          }
        }
        st.push(`完整算式：${sa} ${sub ? '-' : '+'} ${sb} = ${sc} ✓`);
        st.push(`从上到下、从左到右依次填：${vals.join('、')}`);
        return {
          q: `在竖式的 □ 里填上合适的数字，使算式成立：\n${vgridMark(gridRows)}`,
          answer: vals.map((v) => num(v)),
          steps: st,
          hint: '从最右边的百分位算起，注意进位和借位',
        };
      }
      throw new Error('dec vgrid 生成失败');
    },
  },
  {
    id: 'g4b-x-dec-word-pro', grade: 4, term: 2, unit: '小数的加法和减法', name: '购物满减与接长应用题', level: 2, process: true,
    tip: '接长重叠：总长 = 两段之和 - 重叠部分；油桶连桶倒出一半：前后两次重量之差就是半桶油的重',
    gen(r) {
      const name = r.name(), k = r.int(0, 3);
      if (k === 0) {
        // 满减优惠购物（3 件商品，可能满减也可能再找零）
        const [th, off] = r.pick([[50, 8], [50, 10], [80, 12], [100, 15], [100, 20]]);
        const a = fix(r.int(12, Math.floor(th * 0.45)) + r.pick([0.5, 0.8, 0.6, 0.25, 0.45]));
        const b = fix(r.int(12, Math.floor(th * 0.45)) + r.pick([0.5, 0.2, 0.75, 0.35, 0.85]));
        const c = fix(r.int(Math.max(8, Math.ceil(th - a - b + 1)), Math.max(15, Math.ceil(th - a - b + 22))) + r.pick([0.4, 0.6, 0.8, 0.3, 0.5]));
        const total = fix(a + b + c), pay = fix(total - off);
        const askChange = r.bool() && pay < 100;
        const paid = pay < 50 ? 50 : pay < 100 ? 100 : 200;
        if (askChange) {
          const chg = fix(paid - pay);
          return {
            q: `超市搞活动「满 ${th} 元减 ${off} 元」。${name}买了书包 ${fmt(a)} 元、文具盒 ${fmt(b)} 元和彩笔 ${fmt(c)} 元，付给收银员 ${paid} 元，应找回多少元？`,
            answer: [num(chg, '元')],
            steps: [
              `先算三件商品原价一共多少元：${fmt(a)} + ${fmt(b)} + ${fmt(c)} = ${fmt(total)}（元）`,
              `${fmt(total)} 元已经满 ${th} 元，可以减 ${off} 元，实际应付：${fmt(total)} - ${off} = ${fmt(pay)}（元）`,
              `应找回：${paid} - ${fmt(pay)} = ${fmt(chg)}（元）`,
              `答：应找回 ${fmt(chg)} 元。`,
            ],
            hint: `先算三件一共多少元，看有没有满 ${th} 元`,
          };
        }
        return {
          q: `书店搞活动「满 ${th} 元减 ${off} 元」。${name}买了三本书，价格分别是 ${fmt(a)} 元、${fmt(b)} 元和 ${fmt(c)} 元。实际需要付多少元？`,
          answer: [num(pay, '元')],
          steps: [
            `先算三本书原价一共多少元：${fmt(a)} + ${fmt(b)} + ${fmt(c)} = ${fmt(total)}（元）`,
            `${fmt(total)} 元满 ${th} 元，立减 ${off} 元`,
            `实际应付：${fmt(total)} - ${off} = ${fmt(pay)}（元）`,
            `答：实际需要付 ${fmt(pay)} 元。`,
          ],
          hint: '先算总价，再减去优惠的钱',
        };
      }
      if (k === 1) {
        // 两根或三根木条/绳子接长重叠（正推或逆推重叠长）
        const a = fix(r.int(12, 35) / 10), b = fix(r.int(12, 35) / 10);
        const ov = fix(r.int(15, 45) / 100);
        const total = fix(a + b - ov);
        const three = r.chance(0.35);
        if (three) {
          const c = fix(r.int(12, 30) / 10), tot3 = fix(a + b + c - ov - ov);
          return {
            q: `把三根木条接成一根长木条，长度分别是 ${fmt(a)} 米、${fmt(b)} 米和 ${fmt(c)} 米。每个接头处都重叠 ${fmt(ov)} 米，接好后的木条长多少米？`,
            answer: [num(tot3, '米')],
            steps: [
              '三根木条接在一起，中间有 2 个接头，所以重叠了 2 次',
              `三根木条原来的总长：${fmt(a)} + ${fmt(b)} + ${fmt(c)} = ${fmt(fix(a + b + c))}（米）`,
              `减去两个接头重叠的部分：${fmt(fix(a + b + c))} - ${fmt(ov)} - ${fmt(ov)} = ${fmt(tot3)}（米）`,
              `答：接好后的木条长 ${fmt(tot3)} 米。`,
            ],
            hint: '三根木条接在一起，有几个接头？',
          };
        }
        if (r.bool()) {
          return {
            q: `把两根分别长 ${fmt(a)} 米和 ${fmt(b)} 米的绳子接在一起，接头处重叠了 ${fmt(ov)} 米。接好后的绳子长多少米？`,
            answer: [num(total, '米')],
            steps: [`接头处重叠的部分被算了两次，要减掉一次`, `接好后的长度 = ${fmt(a)} + ${fmt(b)} - ${fmt(ov)} = ${fmt(fix(a + b))} - ${fmt(ov)} = ${fmt(total)}（米）`, `答：接好后的绳子长 ${fmt(total)} 米。`],
            hint: '两根绳子接在一起，重叠部分要减去一次',
          };
        }
        return {
          q: `把两根分别长 ${fmt(a)} 米和 ${fmt(b)} 米的木板钉在一起，钉好后的总长是 ${fmt(total)} 米。中间重叠部分长多少米？`,
          answer: [num(ov, '米')],
          steps: [`如果不重叠，两根木板一共长：${fmt(a)} + ${fmt(b)} = ${fmt(fix(a + b))}（米）`, `现在总长是 ${fmt(total)} 米，少掉的长度就是重叠部分`, `重叠部分：${fmt(fix(a + b))} - ${fmt(total)} = ${fmt(ov)}（米）`, `答：重叠部分长 ${fmt(ov)} 米。`],
          hint: '原来的长度之和减去接好后的总长，就是重叠部分',
        };
      }
      if (k === 2) {
        // 竹竿插水池测水深
        const mud = fix(r.int(25, 85) / 100), water = fix(r.int(120, 280) / 100), air = fix(r.int(45, 135) / 100);
        const L = fix(mud + water + air);
        if (r.bool()) {
          return {
            q: `把一根长 ${fmt(L)} 米的竹竿竖直插入水池底部，插入泥中的部分是 ${fmt(mud)} 米，露出水面的部分是 ${fmt(air)} 米。水池的水深是多少米？`,
            answer: [num(water, '米')],
            steps: ['竹竿分成三段：入泥部分 + 水中部分（水深）+ 露出水面部分 = 竹竿全长', `水深 = ${fmt(L)} - ${fmt(mud)} - ${fmt(air)} = ${fmt(fix(L - mud))} - ${fmt(air)} = ${fmt(water)}（米）`, `答：水深是 ${fmt(water)} 米。`],
            hint: '竹竿分成了哪三段？',
          };
        }
        return {
          q: `一根竹竿竖直插进水池底，入泥部分长 ${fmt(mud)} 米，水深 ${fmt(water)} 米，竹竿露出水面 ${fmt(air)} 米。这根竹竿全长多少米？`,
          answer: [num(L, '米')],
          steps: ['竹竿全长 = 入泥部分 + 水深 + 露出水面部分', `${fmt(mud)} + ${fmt(water)} + ${fmt(air)} = ${fmt(fix(mud + water))} + ${fmt(air)} = ${fmt(L)}（米）`, `答：竹竿全长 ${fmt(L)} 米。`],
          hint: '把三段长度加起来',
        };
      }
      // 一桶油/一筐水果连桶重，倒出一半后连桶重（只用小数加减！）
      const half = fix(r.int(21, 78) / 10), bucket = fix(r.int(6, 24) / 10);
      const oil = fix(half + half), full = fix(oil + bucket), after = fix(half + bucket);
      const [item, box] = r.pick([['油', '桶'], ['牛奶', '瓶'], ['苹果', '筐'], ['蜂蜜', '罐']]);
      return {
        q: `一${box}${item}连${box}共重 ${fmt(full)} 千克，倒出一半${item}后，连${box}共重 ${fmt(after)} 千克。原来${item}重多少千克？${box}重多少千克？`,
        answer: [num(oil, '千克', item), num(bucket, '千克', box)],
        steps: [
          `前后两次的重量差，就是倒出去的那一半${item}的重量`,
          `一半${item}重：${fmt(full)} - ${fmt(after)} = ${fmt(half)}（千克）`,
          `原来整${box}${item}重：${fmt(half)} + ${fmt(half)} = ${fmt(oil)}（千克）`,
          `${box}重：${fmt(full)} - ${fmt(oil)} = ${fmt(bucket)}（千克）（也可以用 ${fmt(after)} - ${fmt(half)} = ${fmt(bucket)}）`,
        ],
        hint: `倒出一半${item}，${box}的重量变了吗？两次重量的差是谁的重量？`,
      };
    },
  },
  {
    id: 'g4b-x-dec-split-seq', grade: 4, term: 2, unit: '小数的加法和减法', name: '小数连环推理应用题', level: 3, process: true,
    tip: '三人两两求和：甲乙和 + 乙丙和 - 三人总和 = 乙；两人合买缺钱问题，先想每人差的钱正好是谁付的',
    gen(r) {
      const [n1, n2, n3] = r.names(3), k = r.int(0, 2);
      if (k === 0) {
        // 三人容斥连环和：甲+乙+丙=T，甲+乙=S1，乙+丙=S2，求乙（或甲、乙、丙）
        const a = fix(r.int(12, 35) + r.int(1, 9) / 10), b = fix(r.int(12, 35) + r.int(1, 9) / 10), c = fix(r.int(12, 35) + r.int(1, 9) / 10);
        const T = fix(a + b + c), S1 = fix(a + b), S2 = fix(b + c);
        const ctx = r.pick([
          { u: '元', q: `${n1}、${n2}、${n3}三人一共带了 ${fmt(T)} 元买书，${n1}和${n2}一共带了 ${fmt(S1)} 元，${n2}和${n3}一共带了 ${fmt(S2)} 元。${n2}带了多少元？` },
          { u: '千克', q: `三筐水果一共重 ${fmt(T)} 千克，第一、二筐共重 ${fmt(S1)} 千克，第二、三筐共重 ${fmt(S2)} 千克。第二筐重多少千克？` },
          { u: '米', q: `三根彩带一共长 ${fmt(T)} 米，第一根和第二根共长 ${fmt(S1)} 米，第二根和第三根共长 ${fmt(S2)} 米。第二根彩带长多少米？` },
        ]);
        return {
          q: ctx.q, answer: [num(b, ctx.u)],
          steps: [
            `把前两个的和与后两个的和加起来：${fmt(S1)} + ${fmt(S2)} = ${fmt(fix(S1 + S2))}（${ctx.u}）`,
            '这里面中间那一份被多算了一次',
            `减去三份的总和：${fmt(fix(S1 + S2))} - ${fmt(T)} = ${fmt(b)}（${ctx.u}）`,
            `检验：第一份 ${fmt(a)} + 第二份 ${fmt(b)} + 第三份 ${fmt(c)} = ${fmt(T)} ✓`,
          ],
          hint: '把两个局部的和加起来，哪一份被算了两次？',
        };
      }
      if (k === 1) {
        // 两人合买一本书：甲差 a 元，乙差 b 元，合买正好够 / 还多 c 元 / 还差 c 元
        const a = fix(r.int(3, 18) + r.pick([0.2, 0.5, 0.6, 0.8, 0.45, 0.75]));
        const b = fix(r.int(3, 18) + r.pick([0.3, 0.5, 0.4, 0.9, 0.25, 0.65]));
        const mode = r.int(0, 2);
        if (mode === 0) {
          const price = fix(a + b);
          return {
            q: `${n1}和${n2}都想买同一本百科全书。${n1}买这本书差 ${fmt(a)} 元，${n2}买这本书差 ${fmt(b)} 元，如果两人把钱合起来买一本，正好够。这本书多少元？`,
            answer: [num(price, '元')],
            steps: [
              `${n1}买书差 ${fmt(a)} 元，两人合买正好够，说明${n2}带的钱正好补上了${n1}差的 ${fmt(a)} 元，所以${n2}有 ${fmt(a)} 元`,
              `同理，${n1}带的钱正好是${n2}差的 ${fmt(b)} 元`,
              `书的价钱 = ${fmt(b)} + ${fmt(a)} = ${fmt(price)}（元）`,
            ],
            hint: '两人合买正好够，说明小红的钱正好补上了小明差的那部分',
          };
        }
        const c = fix(r.int(1, Math.min(5, Math.floor(Math.min(a, b)) - 1)) + r.pick([0.2, 0.5, 0.8]));
        if (mode === 1) {
          const price = fix(a + b + c);
          return {
            q: `买一个书包，${n1}单独买差 ${fmt(a)} 元，${n2}单独买差 ${fmt(b)} 元。两人把钱合起来买一个书包，还多了 ${fmt(c)} 元。这个书包多少元？`,
            answer: [num(price, '元')],
            steps: [
              `如果两人都买一个书包（买 2 个），一共差 ${fmt(a)} + ${fmt(b)} = ${fmt(fix(a + b))}（元）`,
              `现在两人合买 1 个还多 ${fmt(c)} 元，说明买第 2 个书包还需要「多出的 ${fmt(c)} 元 + 总共差的 ${fmt(fix(a + b))} 元」`,
              `书包价钱：${fmt(a)} + ${fmt(b)} + ${fmt(c)} = ${fmt(price)}（元）`,
              `检验：${n1}有 ${fmt(fix(price - a))} 元，${n2}有 ${fmt(fix(price - b))} 元，合起来 ${fmt(fix(2 * price - a - b))} 元，比 ${fmt(price)} 元多 ${fmt(c)} 元 ✓`,
            ],
            hint: '想一想：如果给他们俩一共买 2 个书包，一共还差多少元？',
          };
        }
        const price = fix(a + b - c);
        return {
          q: `买一套科学画册，${n1}单独买差 ${fmt(a)} 元，${n2}单独买差 ${fmt(b)} 元。两人合起来买一套，仍然差 ${fmt(c)} 元。这套画册多少元？`,
          answer: [num(price, '元')],
          steps: [
            `如果每人各买一套（买 2 套），一共差 ${fmt(a)} + ${fmt(b)} = ${fmt(fix(a + b))}（元）`,
            `只买 1 套还差 ${fmt(c)} 元，那么少买 1 套就少差了「1 套画册的价钱」`,
            `画册价钱：${fmt(a)} + ${fmt(b)} - ${fmt(c)} = ${fmt(price)}（元）`,
            `检验：${n1}有 ${fmt(fix(price - a))} 元，${n2}有 ${fmt(fix(price - b))} 元，合起来 ${fmt(fix(2 * price - a - b))} 元，比 ${fmt(price)} 元还差 ${fmt(c)} 元 ✓`,
          ],
          hint: '买 2 套一共差多少元？买 1 套差多少元？相差的就是 1 套的价钱',
        };
      }
      // 小数移多补少（用加法检查一半，不用小数除法！）
      const give = fix(r.int(12, 48) / 10), diff = fix(give + give);
      const b = fix(r.int(10, 35) + r.int(1, 9) / 10), a = fix(b + diff);
      if (r.bool()) {
        return {
          q: `${n1}有 ${fmt(a)} 元，${n2}有 ${fmt(b)} 元。${n1}给${n2}多少元后，两人的钱就同样多？`,
          answer: [num(give, '元')],
          steps: [
            `${n1}比${n2}多：${fmt(a)} - ${fmt(b)} = ${fmt(diff)}（元）`,
            `把多出来的 ${fmt(diff)} 元平均分成两份：${fmt(give)} + ${fmt(give)} = ${fmt(diff)}，拿出其中一份 ${fmt(give)} 元给${n2}`,
            `检验：${fmt(a)} - ${fmt(give)} = ${fmt(fix(a - give))}，${fmt(b)} + ${fmt(give)} = ${fmt(fix(b + give))}，一样多 ✓`,
          ],
          hint: '先算多多少元，再把多出的分成相等的两份',
        };
      }
      const eq = fix(b + give);
      return {
        q: `${n1}原来有 ${fmt(a)} 元，给${n2} ${fmt(give)} 元后，两人的钱就同样多。${n2}原来有多少元？`,
        answer: [num(b, '元')],
        steps: [
          `${n1}给完后剩下：${fmt(a)} - ${fmt(give)} = ${fmt(eq)}（元），这时${n2}也是 ${fmt(eq)} 元`,
          `倒推${n2}原来的钱：${fmt(eq)} - ${fmt(give)} = ${fmt(b)}（元）`,
          `也可以这样想：原来${n1}比${n2}多 ${fmt(give)} + ${fmt(give)} = ${fmt(diff)}（元），${fmt(a)} - ${fmt(diff)} = ${fmt(b)}（元）`,
        ],
        hint: `先算出${n1}给完后剩下多少元，再倒推${n2}原来有多少元`,
      };
    },
  },
];

// ===== 图形辅助（SVG） =====
const rad = (d) => (d * Math.PI) / 180;
/** 三角形底边向右延长求外角图：angs=[A, B, C] */
function svgTriExt(A, B, labels) {
  const C = 180 - A - B, col = fig.colors;
  const side = Math.sin(rad(B)) / Math.sin(rad(A + B));
  const P = [[0, 0], [1, 0], [side * Math.cos(rad(A)), side * Math.sin(rad(A))]];
  const W = 380, H = 220, pad = 38;
  const all = [...P, [1.45, 0]];
  const xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const k = Math.min((W - 2 * pad) / (maxX - minX), (H - 2 * pad) / (maxY - minY));
  const ox = (W - (maxX - minX) * k) / 2, oy = (H - (maxY - minY) * k) / 2;
  const f = ([x, y]) => [ox + (x - minX) * k, H - (oy + (y - minY) * k)];
  const S = P.map(f), E = f([1.45, 0]);
  let s = `<polygon points="${S.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="${col.fill}" stroke="${col.line}" stroke-width="3" stroke-linejoin="round"/>`;
  s += `<line x1="${S[1][0].toFixed(1)}" y1="${S[1][1].toFixed(1)}" x2="${E[0].toFixed(1)}" y2="${E[1].toFixed(1)}" stroke="${col.line}" stroke-width="3"/>`;
  const arcAt = (p, u1, u2, rr, color) => {
    const sw = u1[0] * u2[1] - u1[1] * u2[0] > 0 ? 1 : 0;
    return `<path d="M${(p[0] + u1[0] * rr).toFixed(1)},${(p[1] + u1[1] * rr).toFixed(1)} A${rr},${rr} 0 0,${sw} ${(p[0] + u2[0] * rr).toFixed(1)},${(p[1] + u2[1] * rr).toFixed(1)}" fill="none" stroke="${color}" stroke-width="2"/>`;
  };
  const unit = (p, q) => { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
  const place = (p, u1, u2, txt, dist, color) => {
    let bx = u1[0] + u2[0], by = u1[1] + u2[1]; const bl = Math.hypot(bx, by) || 1; bx /= bl; by /= bl;
    return arcAt(p, u1, u2, 20, color) + fig.text(p[0] + bx * dist, p[1] + by * dist, txt, { size: 15, weight: 'bold', color });
  };
  if (labels[0]) s += place(S[0], unit(S[0], S[1]), unit(S[0], S[2]), labels[0], A < 40 ? 52 : 38, labels[0] === '?' ? col.acc : col.text);
  if (labels[2]) s += place(S[2], unit(S[2], S[0]), unit(S[2], S[1]), labels[2], C < 40 ? 52 : 36, labels[2] === '?' ? col.acc : col.text);
  // 外角（在 S[1] 处，边 S[1]→S[2] 与 S[1]→E 之间）
  if (labels[3]) s += place(S[1], unit(S[1], E), unit(S[1], S[2]), labels[3], 42, labels[3] === '?' ? col.acc : col.text);
  if (labels[1]) s += place(S[1], unit(S[1], S[0]), unit(S[1], S[2]), labels[1], B < 40 ? 52 : 38, labels[1] === '?' ? col.acc : col.text);
  return fig.raw(W, H, s);
}
/** 三角形顶角向底边连线分成两个三角形（含高或斜分线） */
function svgTriSplit(A, B, isPerp, labels) {
  const col = fig.colors, W = 360, H = 220;
  const Ax = 40, Ay = 190, Bx = 320, By = 190;
  const side = Math.sin(rad(B)) / Math.sin(rad(A + B));
  const dx = side * Math.cos(rad(A)), dy = side * Math.sin(rad(A));
  const scale = Math.min(270, 155 / Math.max(dy, 0.35));
  const Tx = Ax + dx * scale, Ty = Ay - dy * scale, rBx = Ax + scale;
  const Dx = isPerp ? Tx : Ax + scale * 0.56;
  const S = [[Ax, Ay], [rBx, By], [Tx, Ty], [Dx, Ay]];
  let s = `<polygon points="${S[0]} ${S[1]} ${S[2]}" fill="${col.fill}" stroke="${col.line}" stroke-width="3" stroke-linejoin="round"/>`;
  s += `<line x1="${Tx.toFixed(1)}" y1="${Ty.toFixed(1)}" x2="${Dx.toFixed(1)}" y2="${Ay}" stroke="${col.line}" stroke-width="2.5"${isPerp ? ' stroke-dasharray="6 4"' : ''}/>`;
  if (isPerp) s += `<rect x="${Dx.toFixed(1)}" y="${Ay - 12}" width="12" height="12" fill="none" stroke="${col.acc}" stroke-width="2"/>`;
  s += fig.text(Ax - 14, Ay + 8, 'A', { size: 14, weight: 'bold' }) + fig.text(rBx + 14, Ay + 8, 'B', { size: 14, weight: 'bold' }) + fig.text(Tx, Ty - 14, 'C', { size: 14, weight: 'bold' }) + fig.text(Dx, Ay + 16, 'D', { size: 14, weight: 'bold' });
  const put = (x, y, txt) => txt ? fig.text(x, y, txt, { size: 14, weight: 'bold', color: txt === '?' ? col.acc : col.text }) : '';
  s += put(Ax + 38, Ay - 16, labels.A) + put(rBx - 38, Ay - 16, labels.B);
  s += put((Tx + Ax + Dx) / 3 + 4, (Ty + Ay * 2) / 3 - 14, labels.C1) + put((Tx + rBx + Dx) / 3 - 4, (Ty + Ay * 2) / 3 - 14, labels.C2);
  if (labels.D1) s += put(Dx - 24, Ay - 16, labels.D1);
  if (labels.D2) s += put(Dx + 26, Ay - 16, labels.D2);
  return fig.raw(W, H, s);
}
/** 三角形剪去顶角成四边形图 */
function svgTriCut(topTxt, lab1, lab2) {
  const col = fig.colors, W = 340, H = 220;
  const A = [45, 192], B = [295, 192], C = [170, 26];
  const P1 = [45 + (170 - 45) * 0.56, 192 + (26 - 192) * 0.56];
  const P2 = [295 + (170 - 295) * 0.64, 192 + (26 - 192) * 0.64];
  let s = `<polygon points="${A} ${B} ${P2} ${P1}" fill="${col.fill}" stroke="${col.line}" stroke-width="3" stroke-linejoin="round"/>`;
  s += `<polygon points="${P1} ${P2} ${C}" fill="#fff8ec" stroke="${col.dash}" stroke-width="2" stroke-dasharray="6 5"/>`;
  s += fig.text(C[0], C[1] + 30, topTxt, { size: 15, weight: 'bold', color: col.dash });
  s += fig.text(P1[0] + 24, P1[1] + 22, lab1, { size: 15, weight: 'bold', color: lab1 === '?' ? col.acc : col.text });
  s += fig.text(P2[0] - 26, P2[1] + 22, lab2, { size: 15, weight: 'bold', color: lab2 === '?' ? col.acc : col.text });
  return fig.raw(W, H, s);
}
/** 数三角形配图 */
function svgTriCount(mode, a, b) {
  const col = fig.colors, W = 340, H = 215;
  let s = '';
  if (mode === 'fan') {
    const T = [170, 20], A = [32, 195], B = [308, 195];
    s += `<polygon points="${T} ${A} ${B}" fill="${col.fill}" stroke="${col.line}" stroke-width="3" stroke-linejoin="round"/>`;
    for (let i = 1; i < a; i++) {
      const x = A[0] + ((B[0] - A[0]) * i) / a;
      s += `<line x1="${T[0]}" y1="${T[1]}" x2="${x.toFixed(1)}" y2="${A[1]}" stroke="${col.line}" stroke-width="2"/>`;
    }
    for (let j = 1; j < b; j++) {
      const f = j / b;
      const lx = T[0] + (A[0] - T[0]) * f, rx = T[0] + (B[0] - T[0]) * f, y = T[1] + (A[1] - T[1]) * f;
      s += `<line x1="${lx.toFixed(1)}" y1="${y.toFixed(1)}" x2="${rx.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${col.line}" stroke-width="2"/>`;
    }
  } else if (mode === 'cross') {
    const T = [170, 20], A = [35, 195], B = [305, 195];
    s += `<polygon points="${T} ${A} ${B}" fill="${col.fill}" stroke="${col.line}" stroke-width="3" stroke-linejoin="round"/>`;
    for (let i = 1; i <= a; i++) {
      const f = i / (a + 1), x = A[0] + (B[0] - A[0]) * f;
      s += `<line x1="${T[0]}" y1="${T[1]}" x2="${x.toFixed(1)}" y2="${A[1]}" stroke="${col.line}" stroke-width="2"/>`;
    }
    for (let j = 1; j <= b; j++) {
      const f = j / (b + 1), x = T[0] + (B[0] - T[0]) * f, y = T[1] + (B[1] - T[1]) * f;
      s += `<line x1="${A[0]}" y1="${A[1]}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${col.line}" stroke-width="2"/>`;
    }
  } else {
    // 长方形对角线 / 中线 / 米字格 / 并排格
    const x0 = 45, y0 = 32, rw = 250, rh = 150;
    s += `<rect x="${x0}" y="${y0}" width="${rw}" height="${rh}" fill="${col.fill}" stroke="${col.line}" stroke-width="3"/>`;
    if (a === 1) {
      // 单格：b=0 两条对角线，b=1 +竖中线，b=2 米字格
      s += `<line x1="${x0}" y1="${y0}" x2="${x0 + rw}" y2="${y0 + rh}" stroke="${col.line}" stroke-width="2"/>`;
      s += `<line x1="${x0 + rw}" y1="${y0}" x2="${x0}" y2="${y0 + rh}" stroke="${col.line}" stroke-width="2"/>`;
      if (b >= 1) s += `<line x1="${x0 + rw / 2}" y1="${y0}" x2="${x0 + rw / 2}" y2="${y0 + rh}" stroke="${col.line}" stroke-width="2"/>`;
      if (b >= 2) s += `<line x1="${x0}" y1="${y0 + rh / 2}" x2="${x0 + rw}" y2="${y0 + rh / 2}" stroke="${col.line}" stroke-width="2"/>`;
    } else {
      // 并排 a 个独立小方格，每格画两条对角线（相邻两格拼接处会新拼出 2 个跨格大三角形，共 8a + 2(a - 1) 个）
      const cw = rw / a;
      for (let i = 0; i < a; i++) {
        const lx = x0 + i * cw, rx = lx + cw;
        if (i > 0) s += `<line x1="${lx.toFixed(1)}" y1="${y0}" x2="${lx.toFixed(1)}" y2="${y0 + rh}" stroke="${col.line}" stroke-width="2.5"/>`;
        s += `<line x1="${lx.toFixed(1)}" y1="${y0}" x2="${rx.toFixed(1)}" y2="${y0 + rh}" stroke="${col.line}" stroke-width="2"/>`;
        s += `<line x1="${rx.toFixed(1)}" y1="${y0}" x2="${lx.toFixed(1)}" y2="${y0 + rh}" stroke="${col.line}" stroke-width="2"/>`;
      }
    }
  }
  return fig.raw(W, H, s);
}

// ================= 三角形 =================
const TRI = [
  {
    id: 'g4b-x-tri-iso-case', grade: 4, term: 2, unit: '三角形', name: '等腰三角形分类与推理', level: 3,
    tip: '等腰三角形给出一个角时，先判断它能不能作底角（≥ 90° 的角只能作顶角）；按角分类和倍数关系能锁定唯一角',
    gen(r) {
      const k = r.int(0, 2);
      if (k === 0) {
        // 分类讨论（选择题）：给出一个角 α，求底角可能是多少度
        const obtuse = r.chance(0.4);
        const a = obtuse ? 2 * r.int(46, 78) : r.until(() => 2 * r.int(12, 42), (v) => v !== 60);
        const half = (180 - a) / 2;
        if (obtuse) {
          const right = `只能是 ${half}°`;
          const wrongs = [`${half}° 或 ${a}°`, `只能是 ${a}°`, `${180 - a}° 或 ${half}°`, `只能是 ${180 - a}°`];
          return {
            q: `一个等腰三角形有一个内角是 ${a}°，它的底角是 {0}`,
            answer: [choice(r, right, wrongs)],
            steps: [
              `先想：${a}° 能不能作底角？如果两个底角都是 ${a}°，加起来就是 ${2 * a}°，超过 180° 了，不可能`,
              `所以 ${a}° 只能是顶角`,
              `底角 = (180° - ${a}°) ÷ 2 = ${180 - a}° ÷ 2 = ${half}°`,
              `⚠️ 易错：别一看到等腰三角形就选「两种可能」，钝角或直角只能作顶角`,
            ],
            hint: `${a}° 可以作底角吗？两个底角加起来会超过 180° 吗？`,
          };
        }
        const right = `${a}° 或 ${half}°`;
        const wrongs = [`只能是 ${half}°`, `只能是 ${a}°`, `${a}° 或 ${180 - 2 * a}°`, `${half}° 或 ${180 - 2 * a}°`];
        return {
          q: `一个等腰三角形有一个内角是 ${a}°，它的底角可能是 {0}`,
          answer: [choice(r, right, wrongs)],
          steps: [
            `因为 ${a}° < 90°，它既可以作底角，也可以作顶角，要分两种情况讨论：`,
            `① 如果 ${a}° 是底角，那么底角就是 ${a}°（此时顶角是 ${180 - 2 * a}°）`,
            `② 如果 ${a}° 是顶角，那么底角是 (180° - ${a}°) ÷ 2 = ${half}°`,
            `所以底角可能是 ${a}° 或 ${half}°`,
          ],
          hint: `${a}° 是锐角，既能作顶角，也能作底角`,
        };
      }
      if (k === 1) {
        // 等腰锐角 / 等腰钝角三角形（α ∈ 10..44 偶数锁定唯一解！）
        const a = 2 * r.int(8, 22);
        const isObtuse = r.bool();
        if (isObtuse) {
          const top = 180 - 2 * a;
          return {
            q: `一个等腰钝角三角形的一个内角是 ${a}°，它的顶角是 {0}`,
            answer: [num(top, '°')],
            steps: [
              `试一试两种情况：如果 ${a}° 是顶角，底角是 (180° - ${a}°) ÷ 2 = ${(180 - a) / 2}°，三个角都是锐角，不是钝角三角形`,
              `所以 ${a}° 只能是底角`,
              `顶角 = 180° - ${a}° × 2 = ${top}°（是钝角，符合条件 ✓）`,
            ],
            hint: `分别把 ${a}° 当作顶角和底角算一算，哪种情况会出现钝角？`,
          };
        }
        const base = (180 - a) / 2;
        return {
          q: `一个等腰锐角三角形的一个内角是 ${a}°，它的底角是 {0}`,
          answer: [num(base, '°')],
          steps: [
            `试一试两种情况：如果 ${a}° 是底角，顶角是 180° - ${a}° × 2 = ${180 - 2 * a}°，超过了 90°，变成钝角三角形了`,
            `所以 ${a}° 只能是顶角`,
            `底角 = (180° - ${a}°) ÷ 2 = ${base}°（三个角都是锐角，符合条件 ✓）`,
          ],
          hint: `分别把 ${a}° 当作底角和顶角算一算，哪种情况三个角都是锐角？`,
        };
      }
      // 等腰三角形内角和倍/差倍：顶角是底角 m 倍，或顶角比底角大/小 d°
      if (r.bool()) {
        const m = r.pick([2, 3, 4, 7, 8, 10]), base = 180 / (m + 2), top = m * base;
        return {
          q: `一个等腰三角形的顶角是底角的 ${m} 倍，它的顶角和底角各是多少度？`,
          answer: [num(top, '°', '顶角'), num(base, '°', '底角')],
          steps: [
            `把一个底角看作 1 份，两个底角是 2 份，顶角是 ${m} 份`,
            `三个内角一共 1 + 1 + ${m} = ${m + 2} 份，正好是 180°`,
            `底角：180° ÷ ${m + 2} = ${base}°，顶角：${base}° × ${m} = ${top}°`,
            `检验：${top}° + ${base}° + ${base}° = 180° ✓`,
          ],
          hint: '等腰三角形有 2 个底角和 1 个顶角，合起来一共是底角的几倍？',
        };
      }
      const bigger = r.bool(), base = r.int(22, 74), d = bigger ? 3 * (60 - base) : 3 * (base - 60);
      if (d <= 0) {
        const b2 = r.int(25, 55), d2 = 180 - 3 * b2, top2 = b2 + d2;
        return {
          q: `一个等腰三角形的顶角比一个底角大 ${d2}°，它的一个底角是 {0}`,
          answer: [num(b2, '°')],
          steps: [`如果把顶角减少 ${d2}°，三个角就都和底角一样大了`, `三个底角的和：180° - ${d2}° = ${180 - d2}°`, `一个底角：${180 - d2}° ÷ 3 = ${b2}°（顶角是 ${top2}°）`],
          hint: '把顶角多出来的度数减掉，三个角就一样大了',
        };
      }
      const top = bigger ? base + d : base - d;
      return {
        q: `一个等腰三角形的顶角比一个底角${bigger ? '大' : '小'} ${d}°，它的顶角是 {0}`,
        answer: [num(top, '°')],
        steps: [
          `如果把顶角${bigger ? '减少' : '加上'} ${d}°，三个角就都和底角一样大了`,
          `三个底角的和：180° ${bigger ? '-' : '+'} ${d}° = ${3 * base}°`,
          `底角 = ${3 * base}° ÷ 3 = ${base}°，顶角 = ${base}° ${bigger ? '+' : '-'} ${d}° = ${top}°`,
        ],
        hint: '把顶角调整到和底角一样大，再算三个底角的和',
      };
    },
  },
  {
    id: 'g4b-x-tri-combo-angle', grade: 4, term: 2, unit: '三角形', name: '复合图形与剪折求角', level: 2,
    tip: '平角 = 180°，三角形内角和 = 180°，四边形内角和 = 360°；外角等于与它不相邻的两个内角之和',
    gen(r) {
      const k = r.int(0, 2);
      if (k === 0) {
        // 底边延长求外角或由外角求内角
        const [A, B, C] = r.until(() => { const A = r.int(30, 82), B = r.int(35, 115); return [A, B, 180 - A - B]; }, ([, , C]) => C >= 28 && C <= 95);
        const E = 180 - B; // 外角 = A + C
        if (r.bool()) {
          return {
            q: `如图，三角形的两个内角分别是 ${A}° 和 ${C}°，底边延长后形成的外角「?」是多少度？`,
            fig: svgTriExt(A, B, [`${A}°`, '', `${C}°`, '?']),
            answer: [num(E, '°')],
            steps: [
              `方法一：先求第三个内角：180° - ${A}° - ${C}° = ${B}°`,
              `它和「?」拼成一个平角（180°）：180° - ${B}° = ${E}°`,
              `方法二（小技巧）：三角形的外角正好等于不相邻的两个内角之和：${A}° + ${C}° = ${E}°`,
            ],
            hint: '先求出和「?」挨着的那个内角，再用平角 180° 去减',
          };
        }
        return {
          q: `如图，三角形底边延长后的外角是 ${E}°，已知另一个内角是 ${A}°，「?」处的内角是多少度？`,
          fig: svgTriExt(A, B, [`${A}°`, '', '?', `${E}°`]),
          answer: [num(C, '°')],
          steps: [
            `与 ${E}° 挨着的内角（平角 180°）：180° - ${E}° = ${B}°`,
            `三角形内角和是 180°：「?」= 180° - ${A}° - ${B}° = ${C}°`,
            `也可以用外角直接算：${E}° - ${A}° = ${C}°`,
          ],
          hint: '先用平角 180° 求出外角旁边的内角',
        };
      }
      if (k === 1) {
        // 三角形内作高或分线分成两个小三角形求角
        if (r.bool()) {
          const A = r.int(32, 72), B = r.int(35, 76), c1 = 90 - A, c2 = 90 - B;
          const askAll = r.bool();
          return {
            q: askAll
              ? `如图，在三角形 ABC 中，CD 是底边 AB 上的高（∠CDB = 90°）。已知 ∠A = ${A}°，∠B = ${B}°，∠ACD 是多少度？`
              : `如图，CD 是三角形 ABC 底边上的高（∠CDB = 90°）。已知 ∠A = ${A}°，∠BCD = ${c2}°，∠ACB 是多少度？`,
            fig: svgTriSplit(A, B, true, askAll ? { A: `${A}°`, B: `${B}°`, C1: '?' } : { A: `${A}°`, C2: `${c2}°` }),
            answer: [num(askAll ? c1 : c1 + c2, '°')],
            steps: askAll
              ? ['CD 垂直于 AB，所以三角形 ACD 是直角三角形（∠ADC = 90°）', `直角三角形两个锐角和是 90°：∠ACD = 90° - ${A}° = ${c1}°`]
              : [`三角形 ACD 是直角三角形，∠ACD = 90° - ${A}° = ${c1}°`, `∠ACB = ∠ACD + ∠BCD = ${c1}° + ${c2}° = ${c1 + c2}°`],
            hint: '高把大三角形分成了两个直角三角形',
          };
        }
        const [A, B, d1] = r.until(() => [r.int(35, 72), r.int(35, 72), r.int(65, 115)], ([A, B, d1]) => A + d1 < 155 && B + (180 - d1) < 155);
        const d2 = 180 - d1, c1 = 180 - A - d1, c2 = 180 - B - d2;
        return {
          q: `如图，点 D 在 AB 上，已知 ∠A = ${A}°，∠B = ${B}°，∠ADC = ${d1}°，求 ∠BCD（「?」处）是多少度？`,
          fig: svgTriSplit(A, B, false, { A: `${A}°`, B: `${B}°`, D1: `${d1}°`, C2: '?' }),
          answer: [num(c2, '°')],
          steps: [
            `∠ADC 和 ∠BDC 拼成一个平角：∠BDC = 180° - ${d1}° = ${d2}°`,
            `在三角形 BCD 中，内角和是 180°`,
            `∠BCD = 180° - ${d2}° - ${B}° = ${c2}°`,
          ],
          hint: '先用平角 180° 求出 ∠BDC，再看右边的三角形 BCD',
        };
      }
      // 三角形剪去一个角成四边形：已知剪去的顶角 top 和一个新角 x，求另一个新角 y（或求两新角之和）
      const top = r.int(32, 96), sumXY = 180 + top;
      const askSum = r.chance(0.35);
      if (askSum) {
        return {
          q: `如图，把一个三角形剪去一个 ${top}° 的角后变成了一个四边形，剪口处形成的两个新角（∠1 和 ∠2）之和是多少度？`,
          fig: svgTriCut(`${top}°`, '∠1', '∠2'),
          answer: [num(sumXY, '°')],
          steps: [
            `原来三角形另外两个底角的和：180° - ${top}° = ${180 - top}°`,
            '剩下的图形是四边形，四边形内角和是 360°',
            `所以 ∠1 + ∠2 = 360° - ${180 - top}° = ${sumXY}°`,
            `规律：剪去顶角后，两新角之和 = 180° + 剪去的角 = 180° + ${top}° = ${sumXY}°`,
          ],
          hint: '先算剩下那两个底角的和，再用四边形内角和 360° 去减',
        };
      }
      const x = r.int(Math.max(85, sumXY - 155), Math.min(150, sumXY - 75)), y = sumXY - x;
      return {
        q: `如图，把一个三角形剪去一个 ${top}° 的角后变成四边形。已知剪口处一个新角是 ${x}°，另一个新角「?」是多少度？`,
        fig: svgTriCut(`${top}°`, `${x}°`, '?'),
        answer: [num(y, '°')],
        steps: [
          `原来另外两个底角的和：180° - ${top}° = ${180 - top}°`,
          `四边形内角和是 360°，所以两个新角的和 = 360° - ${180 - top}° = ${sumXY}°`,
          `另一个新角「?」= ${sumXY}° - ${x}° = ${y}°`,
        ],
        hint: '先利用四边形内角和 360° 算出剪口处两个新角的和',
      };
    },
  },
  {
    id: 'g4b-x-tri-sides-pro', grade: 4, term: 2, unit: '三角形', name: '三边关系与等腰周长', level: 2, process: true,
    tip: '算出等腰三角形的边长后，一定要用「两短边之和 > 最长边」检验能不能围成三角形',
    gen(r) {
      const k = r.int(0, 3);
      if (k === 0) {
        // 已知等腰三角形周长和一边长，其中给定边不能作腰（必须作底）！
        const base = r.int(3, 10), leg = r.int(base + 2, base + 12), P = 2 * leg + base;
        // 确认 base 不能作腰：2 * base <= P - 2 * base => 4 * base <= P => base <= leg/1? Wait: if base is leg, other side = P - 2*base = 2*leg - base. Need 2*base <= 2*leg - base => 3*base <= 2*leg!
        const leg2 = Math.max(leg, Math.ceil((3 * base) / 2));
        const P2 = 2 * leg2 + base, otherIfLeg = P2 - 2 * base;
        return {
          q: `一个等腰三角形的周长是 ${P2} 厘米，其中一条边长 ${base} 厘米。它的腰长是多少厘米？`,
          answer: [num(leg2, '厘米')],
          steps: [
            `分两种情况检验：`,
            `① 如果 ${base} 厘米是腰，那么底边是 ${P2} - ${base} × 2 = ${otherIfLeg}（厘米）；但是 ${base} + ${base} = ${2 * base} ${2 * base === otherIfLeg ? '=' : '<'} ${otherIfLeg}，不满足三边关系，围不成三角形！`,
            `② 所以 ${base} 厘米只能是底边，腰长 = (${P2} - ${base}) ÷ 2 = ${P2 - base} ÷ 2 = ${leg2}（厘米）`,
            `检验：${leg2} + ${base} = ${leg2 + base} > ${leg2}，能围成三角形 ✓`,
          ],
          hint: `试一试如果 ${base} 厘米是腰，剩下的底边是多长？能围成三角形吗？`,
        };
      }
      if (k === 1) {
        // 给 4 或 5 根不同长度的小棒，选 3 根能围成几种不同的三角形
        const o = r.until(() => {
          const n = r.pick([4, 5]), sticks = r.sample([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], n).sort((a, b) => a - b);
          const ok = [];
          for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let m = j + 1; m < n; m++) {
            if (sticks[i] + sticks[j] > sticks[m]) ok.push([sticks[i], sticks[j], sticks[m]]);
          }
          return { sticks, ok };
        }, (v) => v.ok.length >= 2 && v.ok.length <= 7);
        return {
          q: `有长度分别是 ${o.sticks.join('、')} 厘米的 ${o.sticks.length} 根小棒，从中任选 3 根，一共能围成 {0} 种不同的三角形`,
          answer: [num(o.ok.length)],
          steps: [
            '按从小到大有序枚举所有 3 根组合，用「两短边之和 > 最长边」检验：',
            `能围成的组合：${o.ok.map((t) => `(${t.join(', ')})`).join('、')}`,
            `一共能围成 ${o.ok.length} 种不同的三角形`,
          ],
          hint: '按顺序每次挑 3 根，检查两根较短的和是否大于最长的',
        };
      }
      if (k === 2) {
        // 已知两条边，求周长（整厘米）的最大值与最小值
        const a = r.int(4, 15), b = r.int(a + 2, a + 14);
        const mx3 = a + b - 1, mn3 = b - a + 1, pMax = a + b + mx3, pMin = a + b + mn3;
        return {
          q: `一个三角形的两条边分别是 ${a} 厘米和 ${b} 厘米，第三条边是整厘米数。这个三角形的周长最大是 {0} 厘米，最小是 {1} 厘米`,
          answer: [num(pMax, '', '最大周长'), num(pMin, '', '最小周长')],
          steps: [
            `第三边小于两边之和 ${a} + ${b} = ${a + b}，最长是 ${mx3} 厘米；周长最大是 ${a} + ${b} + ${mx3} = ${pMax}（厘米）`,
            `第三边大于两边之差 ${b} - ${a} = ${b - a}，最短是 ${mn3} 厘米；周长最小是 ${a} + ${b} + ${mn3} = ${pMin}（厘米）`,
          ],
          hint: '先求出第三条边最长和最短分别是几厘米，再算周长',
        };
      }
      // 用长 P 厘米的铁丝围成边长是整厘米的等腰三角形（含等边），能围成几种
      const P = r.int(12, 30), ok = [];
      for (let x = 1; x * 2 < P; x++) {
        const y = P - 2 * x;
        if (x + x > y) ok.push([x, x, y]);
      }
      return {
        q: `用一根长 ${P} 厘米的铁丝围成一个边长都是整厘米数的等腰三角形（等边三角形也算等腰三角形），一共可以围成 {0} 种不同的三角形`,
        answer: [num(ok.length)],
        steps: [
          `设腰长是 x 厘米，底边就是 ${P} - 2 × x 厘米`,
          `要满足两腰之和大于底边（2 × x > ${P} - 2 × x），且底边大于 0（2 × x < ${P}）`,
          `符合条件的 (腰, 腰, 底) 有：${ok.map((t) => `(${t.join(', ')})`).join('、')}`,
          `一共有 ${ok.length} 种`,
        ],
        hint: '从小到大试一试腰长是几厘米，检查两腰之和是否大于底边',
      };
    },
  },
  {
    id: 'g4b-x-tri-poly-pro', grade: 4, term: 2, unit: '三角形', name: '多边形内角和逆推综合', level: 3,
    tip: '多边形内角和 = (边数 - 2) × 180°；反推边数 = 内角和 ÷ 180° + 2；剪去一个角最多增 1 条边、最少减 1 条边',
    gen(r) {
      const k = r.int(0, 3), CNn = ['', '', '', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二', '十三', '十四', '十五'];
      if (k === 0) {
        // 已知内角和反推边数
        const n = r.int(5, 14), S = (n - 2) * 180;
        const askDiag = r.chance(0.4);
        if (askDiag) {
          return {
            q: `一个多边形的内角和是 ${S}°，它是 {0} 边形；从它的一个顶点出发，可以画出 {1} 条对角线`,
            answer: [num(n), num(n - 3)],
            steps: [
              `内角和 = (边数 - 2) × 180°，先算分成了几个三角形：${S} ÷ 180 = ${n - 2}（个）`,
              `边数 = ${n - 2} + 2 = ${n}，是 ${n} 边形`,
              `从 ${n} 边形的一个顶点出发，除了自己和相邻的 2 个顶点，能连 ${n} - 3 = ${n - 3} 条对角线`,
            ],
            hint: '先用内角和除以 180°，看它能分成几个三角形',
          };
        }
        return {
          q: `一个多边形的内角和是 ${S}°，这个多边形有 {0} 条边`,
          answer: [num(n)],
          steps: [`多边形内角和 = (边数 - 2) × 180°`, `能分成的三角形个数：${S} ÷ 180 = ${n - 2}（个）`, `边数 = ${n - 2} + 2 = ${n}（条）`],
          hint: '先用内角和除以 180°，再加 2',
        };
      }
      if (k === 1) {
        // 五边形/六边形求未知角（含直角）
        const is5 = r.bool();
        if (is5) {
          const [a, b, c] = r.until(() => [r.int(95, 145), r.int(95, 145), r.int(80, 130)], ([a, b, c]) => 540 - 180 - a - b > 60 && 540 - 90 - a - b - c > 60 && 540 - 90 - a - b - c < 170);
          const x = 540 - 90 - a - b - c;
          return {
            q: `一个五边形的五个内角中，有一个直角，另外三个角分别是 ${a}°、${b}° 和 ${c}°，第五个角是多少度？`,
            answer: [num(x, '°')],
            steps: ['五边形可以分成 5 - 2 = 3 个三角形，内角和是 3 × 180° = 540°', `已知四个角的和：90° + ${a}° + ${b}° + ${c}° = ${90 + a + b + c}°`, `第五个角：540° - ${90 + a + b + c}° = ${x}°`],
            hint: '先算五边形的内角和是多少度',
          };
        }
        const [a, b, c, d] = r.until(() => [r.int(100, 145), r.int(100, 145), r.int(95, 140), r.int(95, 140)], (v) => 720 - 90 - sum(v) >= 75 && 720 - 90 - sum(v) <= 165);
        const x = 720 - 90 - a - b - c - d;
        return {
          q: `一个六边形的六个内角中，有一个是直角，另外四个角分别是 ${a}°、${b}°、${c}° 和 ${d}°，第六个角是多少度？`,
          answer: [num(x, '°')],
          steps: ['六边形可以分成 6 - 2 = 4 个三角形，内角和是 4 × 180° = 720°', `已知五个角的和：90° + ${a}° + ${b}° + ${c}° + ${d}° = ${90 + a + b + c + d}°`, `第六个角：720° - ${90 + a + b + c + d}° = ${x}°`],
          hint: '先算六边形的内角和是多少度',
        };
      }
      if (k === 2) {
        // 多边形沿直线剪去一个角后，内角和最大 / 最小是多少度
        const n = r.int(4, 9), wantMax = r.bool();
        const newN = wantMax ? n + 1 : n - 1, ans = (newN - 2) * 180;
        return {
          q: `把一个${CNn[n]}边形沿一条直线剪去一个角，剩下的多边形内角和${wantMax ? '最大' : '最小'}是多少度？`,
          answer: [num(ans, '°')],
          steps: [
            `沿直线剪去一个角有三种剪法：不经过顶点变成 ${n + 1} 边形，经过 1 个顶点仍是 ${n} 边形，经过 2 个顶点变成 ${n - 1} 边形`,
            `要使内角和${wantMax ? '最大，边数要最多，变成 ' + (n + 1) + ' 边形' : '最小，边数要最少，变成 ' + (n - 1) + ' 边形'}`,
            `内角和 = (${newN} - 2) × 180° = ${newN - 2} × 180° = ${ans}°`,
          ],
          hint: '剪去一个角后，边数可能增加 1、不变，或者减少 1',
        };
      }
      // 两个正多边形共用一条边拼在一起，求公共顶点处的空隙角（360° - α1 - α2）或两个内角和
      const [n1, n2] = r.sample([3, 4, 5, 6, 8, 9, 10, 12], 2);
      const a1 = ((n1 - 2) * 180) / n1, a2 = ((n2 - 2) * 180) / n2;
      const gap = 360 - a1 - a2;
      return {
        q: `把一个正${CNn[n1]}边形和一个正${CNn[n2]}边形的一条边紧紧靠在一起（不重叠），在它们公共顶点外侧留下的夹角是多少度？`,
        answer: [num(gap, '°')],
        steps: [
          `正${CNn[n1]}边形每个内角：(${n1} - 2) × 180° ÷ ${n1} = ${a1}°`,
          `正${CNn[n2]}边形每个内角：(${n2} - 2) × 180° ÷ ${n2} = ${a2}°`,
          `绕公共顶点一圈是周角 360°，留下的夹角 = 360° - ${a1}° - ${a2}° = ${gap}°`,
        ],
        hint: '先分别求出两个正多边形每个内角的度数，再用周角 360° 去减',
      };
    },
  },
  {
    id: 'g4b-x-tri-count', grade: 4, term: 2, unit: '三角形', name: '数三角形的个数', level: 3,
    tip: '数图形要按顺序分类：扇形数底边线段数，多层乘层数，复杂图按「单个、2 块拼、3 块拼……」有序数，不重不漏',
    gen(r) {
      const k = r.int(0, 3);
      if (k === 0) {
        const m = r.int(3, 8), ans = (m * (m + 1)) / 2;
        const sumTxt = Array.from({ length: m }, (_, i) => m - i).join(' + ');
        return {
          q: `数一数，如图从三角形顶点向底边画线段（底边被分成 ${m} 段），图中一共有多少个三角形？`,
          fig: svgTriCount('fan', m, 1),
          answer: [num(ans, '个')],
          steps: [
            `每个三角形都共用最上面的顶点，底边上有几条线段，就有几个三角形`,
            `底边被分成 ${m} 小段，线段总数 = ${sumTxt} = ${ans}（条）`,
            `所以图中一共有 ${ans} 个三角形`,
          ],
          hint: '数一数底边上一共有多少条线段',
        };
      }
      if (k === 1) {
        const m = r.int(2, 5), h = r.int(2, 4), per = (m * (m + 1)) / 2, ans = per * h;
        const sumTxt = Array.from({ length: m }, (_, i) => m - i).join(' + ');
        return {
          q: `数一数，如图大三角形底边被分成 ${m} 段，又画了 ${h - 1} 条与底边平行的横线分成 ${h} 层，图中一共有多少个三角形？`,
          fig: svgTriCount('fan', m, h),
          answer: [num(ans, '个')],
          steps: [
            `按底边所在的横线分层数：每一条横线作底边，都能数出一样多的三角形`,
            `只看最上面 1 层：${sumTxt} = ${per}（个）`,
            `一共有 ${h} 条横线（${h} 层），总数 = ${per} × ${h} = ${ans}（个）`,
          ],
          hint: '先数最上面 1 层有多少个三角形，再看一共有几层',
        };
      }
      if (k === 2) {
        const [p, q] = r.pick([[1, 1], [1, 2], [2, 1], [2, 2], [1, 3], [3, 1], [2, 3], [3, 2]]);
        const ans = ((p + 1) * (q + 1) * (p + q + 2)) / 2;
        const fromT = (((p + 2) * (p + 1)) / 2) * (q + 1);
        const fromA = (((q + 2) * (q + 1)) / 2) * (p + 1);
        const both = (p + 1) * (q + 1);
        return {
          q: `数一数，如图从顶角向底边画了 ${p} 条线段，又从左下角向右侧腰画了 ${q} 条线段，图中一共有多少个三角形？`,
          fig: svgTriCount('cross', p, q),
          answer: [num(ans, '个')],
          steps: [
            `分类数（按三角形用哪两个顶点发出的线）：`,
            `① 以顶角为顶点的三角形：底边方向分成 ${p + 1} 段，有 ${((p + 2) * (p + 1)) / 2} 种选法，被左边引出的 ${q + 1} 条横斜线截出 ${q + 1} 层，共 ${fromT} 个`,
            `② 以左下角为顶点的三角形：右侧腰分成 ${q + 1} 段，有 ${((q + 2) * (q + 1)) / 2} 种选法，被顶角引出的 ${p + 1} 条线截出 ${p + 1} 层，共 ${fromA} 个`,
            `③ 同时以左侧这条腰为边的三角形被数了两次，共 (${p} + 1) × (${q} + 1) = ${both} 个`,
            `总数 = ${fromT} + ${fromA} - ${both} = ${ans}（个）`,
          ],
          hint: '分别数以顶角为顶点的和以左下角为顶点的三角形，再减去重复数了的',
        };
      }
      const cfg = r.pick([
        { a: 1, b: 0, ans: 8, desc: '长方形里画了两条对角线', st: ['单个小三角形：4 个', '由 2 个小三角形拼成的：4 个（上、下、左、右各 1 个）', '一共 4 + 4 = 8 个'] },
        { a: 1, b: 1, ans: 12, desc: '长方形里画了两条对角线和一条竖直中线', st: ['单个小三角形：6 个', '由 2 块拼成的：2 个（上、下各 1 个）', '由 3 块拼成的（半个长方形）：4 个', '一共 6 + 2 + 4 = 12 个'] },
        { a: 1, b: 2, ans: 16, desc: '长方形里画了两条对角线和两条中线（米字格）', st: ['单个小三角形：8 个', '由 2 块拼成的：4 个（上、下、左、右各 1 个）', '由 4 块拼成的（半个长方形）：4 个', '一共 8 + 4 + 4 = 16 个'] },
        { a: 2, b: 0, ans: 18, desc: '2 个并排小方格里各画了两条对角线', st: ['每个小方格里单独有 4 个小三角形 + 4 个 2 块拼成的 = 8 个，2 格共 8 × 2 = 16 个', '跨过两个小方格拼出的大三角形有 2 个（一个尖朝上、一个尖朝下，各自跨在左右两格之间）', '一共 16 + 2 = 18 个', '⚠️ 易错：并排拼接后，相邻两格的对角线和上下底边会新拼出 2 个跨格大三角形，别漏数'] },
        { a: 3, b: 0, ans: 28, desc: '3 个并排小方格里各画了两条对角线', st: ['每个小方格里单独有 8 个三角形，3 格共 8 × 3 = 24 个', '相邻两格之间各能拼出 2 个跨格大三角形（第 1、2 格之间 2 个，第 2、3 格之间 2 个），共 4 个', '一共 24 + 4 = 28 个', '⚠️ 易错：相邻两格拼接处都会新拼出 2 个跨格大三角形，千万别漏数'] },
      ]);
      return {
        q: `数一数，如图在${cfg.desc}，图中一共有多少个三角形？`,
        fig: svgTriCount('rect', cfg.a, cfg.b),
        answer: [num(cfg.ans, '个')],
        steps: cfg.st,
        hint: '按「1 块、2 块、3 块、4 块拼成」分类数，做到不重不漏',
      };
    },
  },
];

/** 方格图（平移/轴对称用） */
function svgGridBase(cols, rows, { cell = 24, ox = 34, oy = 20, showCols = false, showRows = false } = {}) {
  const W = ox + cols * cell + 20, H = oy + rows * cell + (showCols ? 30 : 18);
  let s = `<rect x="${ox}" y="${oy}" width="${cols * cell}" height="${rows * cell}" fill="#fafcff" stroke="#cbd5e1" stroke-width="1.2"/>`;
  for (let c = 0; c <= cols; c++) {
    const x = ox + c * cell;
    s += `<line x1="${x}" y1="${oy}" x2="${x}" y2="${oy + rows * cell}" stroke="#d8e0ec" stroke-width="1"/>`;
    if (showCols) s += fig.text(x, oy + rows * cell + 14, c, { size: 11, color: '#64748b' });
  }
  for (let rw = 0; rw <= rows; rw++) {
    const y = oy + (rows - rw) * cell;
    s += `<line x1="${ox}" y1="${y}" x2="${ox + cols * cell}" y2="${y}" stroke="#d8e0ec" stroke-width="1"/>`;
    if (showRows) s += fig.text(ox - 12, y, rw, { size: 11, color: '#64748b', anchor: 'end' });
  }
  const pt = ([c, rw]) => [ox + c * cell, oy + (rows - rw) * cell];
  return { W, H, s, pt, cell, ox, oy };
}
function svgGridShift(cols, rows, poly1, poly2, aIdx, { showCoords = false, label1 = '①', label2 = '②' } = {}) {
  const g = svgGridBase(cols, rows, { cell: 24, showCols: showCoords, showRows: showCoords }), col = fig.colors;
  const drawPoly = (pts, fill, stroke, dash = '') => {
    const P = pts.map(g.pt);
    return `<polygon points="${P.map((p) => p.join(',')).join(' ')}" fill="${fill}" fill-opacity="0.72" stroke="${stroke}" stroke-width="2.5" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
  };
  let s = g.s + drawPoly(poly1, col.fill, col.line);
  const c1 = poly1.map(g.pt).reduce((a, p) => [a[0] + p[0] / poly1.length, a[1] + p[1] / poly1.length], [0, 0]);
  if (label1) s += fig.text(c1[0], c1[1], label1, { size: 13, weight: 'bold', color: col.line });
  if (poly2) {
    s += drawPoly(poly2, col.fill2, col.acc, '6 4');
    const c2 = poly2.map(g.pt).reduce((a, p) => [a[0] + p[0] / poly2.length, a[1] + p[1] / poly2.length], [0, 0]);
    if (label2) s += fig.text(c2[0], c2[1], label2, { size: 13, weight: 'bold', color: col.acc });
  }
  if (aIdx >= 0) {
    const p1 = g.pt(poly1[aIdx]);
    s += `<circle cx="${p1[0]}" cy="${p1[1]}" r="4.5" fill="${col.acc}"/>` + fig.text(p1[0] - 10, p1[1] - 10, 'A', { size: 13, weight: 'bold', color: col.acc });
    if (poly2) {
      const p2 = g.pt(poly2[aIdx]);
      s += `<circle cx="${p2[0]}" cy="${p2[1]}" r="4.5" fill="${col.acc}"/>` + fig.text(p2[0] + 12, p2[1] - 10, "A'", { size: 13, weight: 'bold', color: col.acc });
    }
  }
  return fig.raw(g.W, g.H, s);
}
function svgGridSym(cols, rows, axisCol, leftPoly, markPt) {
  const g = svgGridBase(cols, rows, { cell: 24, showCols: true, showRows: false }), col = fig.colors;
  let s = g.s;
  const P = leftPoly.map(g.pt);
  s += `<polygon points="${P.map((p) => p.join(',')).join(' ')}" fill="${col.fill}" fill-opacity="0.8" stroke="${col.line}" stroke-width="2.5" stroke-linejoin="round"/>`;
  const [ax] = g.pt([axisCol, 0]);
  s += `<line x1="${ax}" y1="${g.oy - 8}" x2="${ax}" y2="${g.oy + rows * g.cell + 4}" stroke="${col.acc}" stroke-width="2.5" stroke-dasharray="6 4"/>`;
  s += fig.text(ax, g.oy - 12, '对称轴', { size: 12, weight: 'bold', color: col.acc });
  if (markPt) {
    const mp = g.pt(markPt);
    s += `<circle cx="${mp[0]}" cy="${mp[1]}" r="4.5" fill="${col.acc}"/>` + fig.text(mp[0] - 11, mp[1] - 10, 'A', { size: 13, weight: 'bold', color: col.acc });
  }
  return fig.raw(g.W, g.H, s);
}
function svgSymComp(kind) {
  const col = fig.colors, W = 240, H = 190, cx = 120, cy = 96;
  let s = '';
  if (kind === '2circ-eq') s = `<circle cx="${cx - 32}" cy="${cy}" r="50" fill="${col.fill}" fill-opacity="0.7" stroke="${col.line}" stroke-width="2.5"/><circle cx="${cx + 32}" cy="${cy}" r="50" fill="${col.fill2}" fill-opacity="0.7" stroke="${col.line}" stroke-width="2.5"/>`;
  else if (kind === '2circ-neq') s = `<circle cx="${cx - 26}" cy="${cy}" r="54" fill="${col.fill}" stroke="${col.line}" stroke-width="2.5"/><circle cx="${cx + 56}" cy="${cy}" r="28" fill="${col.fill2}" stroke="${col.line}" stroke-width="2.5"/>`;
  else if (kind === '3circ') { const r = 34; s = [[cx, cy - 32], [cx - 34, cy + 27], [cx + 34, cy + 27]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${col.fill}" fill-opacity="0.75" stroke="${col.line}" stroke-width="2.5"/>`).join(''); }
  else if (kind === 'sq-in-circ') s = `<circle cx="${cx}" cy="${cy}" r="68" fill="${col.fill}" stroke="${col.line}" stroke-width="2.5"/><rect x="${cx - 48}" y="${cy - 48}" width="96" height="96" fill="${col.fill2}" stroke="${col.line}" stroke-width="2.5"/>`;
  else if (kind === 'rect-diamond') s = `<rect x="${cx - 76}" y="${cy - 46}" width="152" height="92" fill="${col.fill}" stroke="${col.line}" stroke-width="2.5"/><polygon points="${cx},${cy - 46} ${cx + 76},${cy} ${cx},${cy + 46} ${cx - 76},${cy}" fill="${col.fill2}" stroke="${col.line}" stroke-width="2.5"/>`;
  else if (kind === 'house') s = `<rect x="${cx - 46}" y="${cy - 10}" width="92" height="72" fill="${col.fill}" stroke="${col.line}" stroke-width="2.5"/><polygon points="${cx - 46},${cy - 10} ${cx + 46},${cy - 10} ${cx},${cy - 72}" fill="${col.fill2}" stroke="${col.line}" stroke-width="2.5"/>`;
  else if (kind === 'tri-circ') { const R = 68, pts = [90, 210, 330].map((a) => `${(cx + R * Math.cos(rad(a))).toFixed(1)},${(cy - R * Math.sin(rad(a))).toFixed(1)}`).join(' '); s = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${col.fill}" stroke="${col.line}" stroke-width="2.5"/><polygon points="${pts}" fill="${col.fill2}" stroke="${col.line}" stroke-width="2.5"/>`; }
  else if (kind === 'cross-eq') s = `<path d="M${cx - 22},${cy - 66} H${cx + 22} V${cy - 22} H${cx + 66} V${cy + 22} H${cx + 22} V${cy + 66} H${cx - 22} V${cy + 22} H${cx - 66} V${cy - 22} H${cx - 22} Z" fill="${col.fill}" stroke="${col.line}" stroke-width="2.5"/>`;
  else if (kind === 'L-eq') s = `<path d="M${cx - 56},${cy - 56} H${cx - 12} V${cy + 12} H${cx + 56} V${cy + 56} H${cx - 56} Z" fill="${col.fill}" stroke="${col.line}" stroke-width="2.5"/>`;
  else if (kind === 'pinwheel') s = `<polygon points="${cx},${cy} ${cx + 58},${cy} ${cx + 58},${cy - 34}" fill="${col.fill}" stroke="${col.line}" stroke-width="2.2"/><polygon points="${cx},${cy} ${cx},${cy - 58} ${cx - 34},${cy - 58}" fill="${col.fill}" stroke="${col.line}" stroke-width="2.2"/><polygon points="${cx},${cy} ${cx - 58},${cy} ${cx - 58},${cy + 34}" fill="${col.fill}" stroke="${col.line}" stroke-width="2.2"/><polygon points="${cx},${cy} ${cx},${cy + 58} ${cx + 34},${cy + 58}" fill="${col.fill}" stroke="${col.line}" stroke-width="2.2"/>`;
  else s = `<path d="M${cx - 56},${cy - 56} H${cx + 22} V${cy - 22} H${cx + 56} V${cy + 56} H${cx - 22} V${cy + 22} H${cx - 56} Z" fill="${col.fill}" stroke="${col.line}" stroke-width="2.5"/>`; // sq-cut-2diag-corners (2 axes!)
  return fig.raw(W, H, s);
}

/** 平移求不规则图形面积配图 */
function svgAreaShift(mode, L, W, d1, d2, unit = '米') {
  const col = fig.colors, CW = 380, CH = 215, x0 = 58, y0 = 36, rw = 248, rh = 132;
  let s = '';
  if (mode === 'bump') {
    const r = rh / 2;
    const xL = 78, xR = xL + 220;
    s += `<path d="M${xL},${y0} H${xR} A${r},${r} 0 0,0 ${xR},${y0 + rh} H${xL} A${r},${r} 0 0,1 ${xL},${y0} Z" fill="${col.fill}" stroke="${col.line}" stroke-width="2.8"/>`;
    s += `<line x1="${xL}" y1="${y0}" x2="${xL}" y2="${y0 + rh}" stroke="${col.acc}" stroke-width="1.8" stroke-dasharray="5 4"/>`;
    s += `<line x1="${xR}" y1="${y0}" x2="${xR}" y2="${y0 + rh}" stroke="${col.dash}" stroke-width="1.5" stroke-dasharray="5 4"/>`;
    s += fig.text((xL + xR) / 2, y0 - 14, `${L}${unit}`, { size: 15, weight: 'bold' });
    s += fig.text(xR + 28, y0 + rh / 2, `${W}${unit}`, { size: 15, weight: 'bold' });
  } else if (mode === 'stripe' || mode === 'slant') {
    s += `<rect x="${x0}" y="${y0}" width="${rw}" height="${rh}" fill="#e2f5e9" stroke="${col.line}" stroke-width="2.5"/>`;
    const rd = 26, rx = x0 + 106;
    if (mode === 'stripe') {
      s += `<rect x="${rx}" y="${y0 + 1}" width="${rd}" height="${rh - 2}" fill="#fff" stroke="${col.dash}" stroke-width="1.5"/>`;
      s += fig.text(rx + rd / 2, y0 - 12, `${d1}${unit}`, { size: 13, weight: 'bold', color: col.acc });
    } else {
      const sh = 28;
      s += `<polygon points="${rx},${y0} ${rx + rd},${y0} ${rx + rd + sh},${y0 + rh} ${rx + sh},${y0 + rh}" fill="#fff" stroke="${col.dash}" stroke-width="1.5"/>`;
      s += fig.text(rx + rd / 2, y0 - 12, `${d1}${unit}`, { size: 13, weight: 'bold', color: col.acc });
    }
    s += fig.text(x0 + rw / 2, y0 + rh + 18, `${L}${unit}`, { size: 15, weight: 'bold' });
    s += fig.text(x0 - 24, y0 + rh / 2, `${W}${unit}`, { size: 15, weight: 'bold' });
  } else if (mode === 'cross') {
    s += `<rect x="${x0}" y="${y0}" width="${rw}" height="${rh}" fill="#e2f5e9" stroke="${col.line}" stroke-width="2.5"/>`;
    const vx = x0 + 112, vw = 24, hy = y0 + 54, hh = 22;
    s += `<rect x="${vx}" y="${y0 + 1}" width="${vw}" height="${rh - 2}" fill="#fff"/>`;
    s += `<rect x="${x0 + 1}" y="${hy}" width="${rw - 2}" height="${hh}" fill="#fff"/>`;
    s += `<line x1="${vx}" y1="${y0}" x2="${vx}" y2="${hy}" stroke="${col.dash}" stroke-width="1.2"/><line x1="${vx + vw}" y1="${y0}" x2="${vx + vw}" y2="${hy}" stroke="${col.dash}" stroke-width="1.2"/>`;
    s += `<line x1="${vx}" y1="${hy + hh}" x2="${vx}" y2="${y0 + rh}" stroke="${col.dash}" stroke-width="1.2"/><line x1="${vx + vw}" y1="${hy + hh}" x2="${vx + vw}" y2="${y0 + rh}" stroke="${col.dash}" stroke-width="1.2"/>`;
    s += `<line x1="${x0}" y1="${hy}" x2="${vx}" y2="${hy}" stroke="${col.dash}" stroke-width="1.2"/><line x1="${x0}" y1="${hy + hh}" x2="${vx}" y2="${hy + hh}" stroke="${col.dash}" stroke-width="1.2"/>`;
    s += `<line x1="${vx + vw}" y1="${hy}" x2="${x0 + rw}" y2="${hy}" stroke="${col.dash}" stroke-width="1.2"/><line x1="${vx + vw}" y1="${hy + hh}" x2="${x0 + rw}" y2="${hy + hh}" stroke="${col.dash}" stroke-width="1.2"/>`;
    s += fig.text(vx + vw / 2, y0 - 12, `${d2}${unit}`, { size: 13, weight: 'bold', color: col.acc });
    s += fig.text(x0 + rw + 24, hy + hh / 2, `${d1}${unit}`, { size: 13, weight: 'bold', color: col.acc });
    s += fig.text(x0 + rw / 2, y0 + rh + 18, `${L}${unit}`, { size: 15, weight: 'bold' });
    s += fig.text(x0 - 24, y0 + rh / 2, `${W}${unit}`, { size: 15, weight: 'bold' });
  } else {
    // two parallel vertical roads
    s += `<rect x="${x0}" y="${y0}" width="${rw}" height="${rh}" fill="#e2f5e9" stroke="${col.line}" stroke-width="2.5"/>`;
    const rd = 22, r1 = x0 + 68, r2 = x0 + 158;
    s += `<rect x="${r1}" y="${y0 + 1}" width="${rd}" height="${rh - 2}" fill="#fff" stroke="${col.dash}" stroke-width="1.5"/>`;
    s += `<rect x="${r2}" y="${y0 + 1}" width="${rd}" height="${rh - 2}" fill="#fff" stroke="${col.dash}" stroke-width="1.5"/>`;
    s += fig.text(r1 + rd / 2, y0 - 12, `${d1}${unit}`, { size: 13, weight: 'bold', color: col.acc });
    s += fig.text(r2 + rd / 2, y0 - 12, `${d1}${unit}`, { size: 13, weight: 'bold', color: col.acc });
    s += fig.text(x0 + rw / 2, y0 + rh + 18, `${L}${unit}`, { size: 15, weight: 'bold' });
    s += fig.text(x0 - 24, y0 + rh / 2, `${W}${unit}`, { size: 15, weight: 'bold' });
  }
  return fig.raw(CW, CH, s);
}
/** 平移求不规则图形周长配图 */
function svgPerimShift(mode, a, b, w, h, unit = '厘米') {
  const col = fig.colors, CW = 360, CH = 215, x0 = 64, y0 = 42, rw = 228, rh = 132;
  let s = '';
  if (mode === 'stair') {
    const n = 4, sw = rw / n, sh = rh / n;
    let pts = [[x0, y0 + rh], [x0 + rw, y0 + rh], [x0 + rw, y0]];
    for (let i = 0; i < n; i++) {
      pts.push([x0 + rw - (i + 1) * sw, y0 + i * sh]);
      if (i < n - 1) pts.push([x0 + rw - (i + 1) * sw, y0 + (i + 1) * sh]);
    }
    s += `<polygon points="${pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="${col.fill}" stroke="${col.line}" stroke-width="2.8" stroke-linejoin="round"/>`;
    s += fig.text(x0 + rw / 2, y0 + rh + 18, `${a}${unit}`, { size: 15, weight: 'bold' });
    s += fig.text(x0 + rw + 28, y0 + rh / 2, `${b}${unit}`, { size: 15, weight: 'bold' });
  } else if (mode === 'corner') {
    const cw = 64, ch = 46;
    const pts = [[x0, y0 + rh], [x0 + rw, y0 + rh], [x0 + rw, y0 + ch], [x0 + rw - cw, y0 + ch], [x0 + rw - cw, y0], [x0, y0]];
    s += `<polygon points="${pts.map((p) => p.join(',')).join(' ')}" fill="${col.fill}" stroke="${col.line}" stroke-width="2.8" stroke-linejoin="round"/>`;
    s += `<polyline points="${x0 + rw - cw},${y0} ${x0 + rw},${y0} ${x0 + rw},${y0 + ch}" fill="none" stroke="${col.dash}" stroke-width="1.8" stroke-dasharray="5 4"/>`;
    s += fig.text(x0 + rw / 2, y0 + rh + 18, `${a}${unit}`, { size: 15, weight: 'bold' });
    s += fig.text(x0 - 28, y0 + rh / 2, `${b}${unit}`, { size: 15, weight: 'bold' });
  } else if (mode === 'notch') {
    const nw = 74, nh = 48, nx = x0 + (rw - nw) / 2;
    const pts = [[x0, y0 + rh], [x0 + rw, y0 + rh], [x0 + rw, y0], [nx + nw, y0], [nx + nw, y0 + nh], [nx, y0 + nh], [nx, y0], [x0, y0]];
    s += `<polygon points="${pts.map((p) => p.join(',')).join(' ')}" fill="${col.fill}" stroke="${col.line}" stroke-width="2.8" stroke-linejoin="round"/>`;
    s += `<line x1="${nx}" y1="${y0}" x2="${nx + nw}" y2="${y0}" stroke="${col.dash}" stroke-width="1.6" stroke-dasharray="5 4"/>`;
    s += fig.text(x0 + rw / 2, y0 + rh + 18, `${a}${unit}`, { size: 15, weight: 'bold' });
    s += fig.text(x0 - 28, y0 + rh / 2, `${b}${unit}`, { size: 15, weight: 'bold' });
    s += fig.text(nx - 22, y0 + nh / 2, `${h}${unit}`, { size: 13, weight: 'bold', color: col.acc });
    s += fig.text(nx + nw / 2, y0 + nh + 14, `${w}${unit}`, { size: 12, color: col.dash });
  } else {
    // bump on top
    const bw = 72, bh = 38, bx = x0 + (rw - bw) / 2, by = y0 + 22, bh2 = rh - 22;
    const pts = [[x0, by + bh2], [x0 + rw, by + bh2], [x0 + rw, by], [bx + bw, by], [bx + bw, by - bh], [bx, by - bh], [bx, by], [x0, by]];
    s += `<polygon points="${pts.map((p) => p.join(',')).join(' ')}" fill="${col.fill}" stroke="${col.line}" stroke-width="2.8" stroke-linejoin="round"/>`;
    s += `<line x1="${bx}" y1="${by}" x2="${bx + bw}" y2="${by}" stroke="${col.dash}" stroke-width="1.6" stroke-dasharray="5 4"/>`;
    s += fig.text(x0 + rw / 2, by + bh2 + 18, `${a}${unit}`, { size: 15, weight: 'bold' });
    s += fig.text(x0 - 28, by + bh2 / 2, `${b}${unit}`, { size: 15, weight: 'bold' });
    s += fig.text(bx - 22, by - bh / 2, `${h}${unit}`, { size: 13, weight: 'bold', color: col.acc });
    s += fig.text(bx + bw / 2, by - bh - 12, `${w}${unit}`, { size: 12, color: col.dash });
  }
  return fig.raw(CW, CH, s);
}
const MOVE = [
  {
    id: 'g4b-x-move-grid-shift', grade: 4, term: 2, unit: '图形的运动（二）', name: '方格图平移方向与格数', level: 2,
    tip: '数平移了几格，不能数两个图形中间隔了几格！要盯住同一个顶点（如点 A → 点 A\'），从起点数到终点',
    gen(r) {
      const shapes = [
        { pts: [[0, 0], [3, 0], [3, 1], [1, 1], [1, 2], [0, 2]], w: 3, h: 2, ai: 0 }, // L 形
        { pts: [[0, 0], [3, 0], [2, 2], [0, 2]], w: 3, h: 2, ai: 2 }, // 直角梯形
        { pts: [[0, 0], [2, 0], [2, 2], [0, 2]], w: 2, h: 2, ai: 0 }, // 正方形
        { pts: [[0, 0], [3, 0], [1, 2]], w: 3, h: 2, ai: 2 }, // 三角形
        { pts: [[1, 0], [3, 0], [2, 2], [0, 2]], w: 3, h: 2, ai: 3 }, // 平行四边形
      ];
      const sh = r.pick(shapes), k = r.int(0, 2);
      if (k === 0) {
        // 单步水平或竖直平移，读图答格数（盯紧对应点 A → A'）
        const horiz = r.bool(), cols = horiz ? 12 : 8, rows = horiz ? 6 : 9;
        const x1 = horiz ? r.int(1, 3) : r.int(2, 4), y1 = horiz ? r.int(1, 3) : r.int(1, 2);
        const step = horiz ? r.int(sh.w + 1, cols - sh.w - x1 - 1) : r.int(sh.h + 1, rows - sh.h - y1 - 1);
        const reverse = r.bool();
        const x2 = horiz ? x1 + step : x1, y2 = horiz ? y1 : y1 + step;
        const pA = sh.pts.map(([x, y]) => [x + x1, y + y1]), pB = sh.pts.map(([x, y]) => [x + x2, y + y2]);
        const [poly1, poly2] = reverse ? [pB, pA] : [pA, pB];
        const dir = horiz ? (reverse ? '左' : '右') : (reverse ? '下' : '上');
        const gap = step - (horiz ? sh.w : sh.h);
        return {
          q: `如图，图形 ① 平移到图形 ②，它向${dir}平移了 {0} 格`,
          fig: svgGridShift(cols, rows, poly1, poly2, sh.ai),
          answer: [num(step)],
          steps: [
            `找一对对应顶点：盯住图形 ① 上的点 A 和图形 ② 上的点 A'`,
            `从点 A 向${dir}一格一格数到点 A'，正好移动了 ${step} 格`,
            `⚠️ 易错：两个图形中间虽然只空着 ${gap} 格，但平移格数要看对应点移动的距离，不是中间的空隙`,
          ],
          hint: `数一数红点 A 到红点 A' 向${dir}走了几格，别数中间空了几格`,
        };
      }
      if (k === 1) {
        // 两步平移：先左/右移 dx 格，再上/下移 dy 格
        const cols = 12, rows = 8;
        const x1 = r.int(1, 3), y1 = r.int(1, 2);
        const dx = r.int(3, cols - sh.w - x1 - 1), dy = r.int(2, rows - sh.h - y1 - 1);
        const revX = r.bool(), revY = r.bool();
        const sx = revX ? x1 + dx : x1, ex = revX ? x1 : x1 + dx;
        const sy = revY ? y1 + dy : y1, ey = revY ? y1 : y1 + dy;
        const poly1 = sh.pts.map(([x, y]) => [x + sx, y + sy]);
        const poly2 = sh.pts.map(([x, y]) => [x + ex, y + ey]);
        const dH = revX ? '左' : '右', dV = revY ? '下' : '上';
        return {
          q: `如图，图形 ① 先向${dH}平移 {0} 格，再向${dV}平移 {1} 格，就得到图形 ②`,
          fig: svgGridShift(cols, rows, poly1, poly2, sh.ai),
          answer: [num(dx, '', `向${dH}`), num(dy, '', `向${dV}`)],
          steps: [
            `盯住对应点 A 和 A'：`,
            `先看左右方向：点 A 向${dH}数 ${dx} 格，就和点 A' 在同一列了`,
            `再看上下方向：再向${dV}数 ${dy} 格，正好到达点 A'`,
            `所以先向${dH}平移 ${dx} 格，再向${dV}平移 ${dy} 格`,
          ],
          hint: `分别看点 A 到点 A' 在水平和竖直方向各走了几格`,
        };
      }
      // 带标号方格图：点 A 经两步平移后的新位置（列、行）
      const cols = 10, rows = 8;
      const x1 = r.int(1, 6), y1 = r.int(1, 5);
      const poly1 = sh.pts.map(([x, y]) => [x + x1, y + y1]);
      const [ax, ay] = poly1[sh.ai];
      const goR = ax <= 5, dx = goR ? r.int(2, cols - ax) : r.int(2, ax);
      const goU = ay <= 4, dy = goU ? r.int(2, rows - ay) : r.int(2, ay);
      const nx = goR ? ax + dx : ax - dx, ny = goU ? ay + dy : ay - dy;
      const dH = goR ? '右' : '左', dV = goU ? '上' : '下';
      return {
        q: `如图方格图中，底边标的是列号，左边标的是行号。如果把图形 ① 先向${dH}平移 ${dx} 格，再向${dV}平移 ${dy} 格，顶点 A 会移到第 {0} 列、第 {1} 行`,
        fig: svgGridShift(cols, rows, poly1, null, sh.ai, { showCoords: true }),
        answer: [num(nx, '', '列'), num(ny, '', '行')],
        steps: [
          `先从图上读出点 A 原来的位置：第 ${ax} 列、第 ${ay} 行`,
          `向${dH}平移 ${dx} 格，列号${goR ? '加' : '减'} ${dx}：${ax} ${goR ? '+' : '-'} ${dx} = ${nx}（列）`,
          `向${dV}平移 ${dy} 格，行号${goU ? '加' : '减'} ${dy}：${ay} ${goU ? '+' : '-'} ${dy} = ${ny}（行）`,
          `所以平移后点 A 在第 ${nx} 列、第 ${ny} 行`,
        ],
        hint: '先在方格图上读出点 A 原来在第几列、第几行',
      };
    },
  },
  {
    id: 'g4b-x-move-sym-grid', grade: 4, term: 2, unit: '图形的运动（二）', name: '方格图轴对称与对称轴', level: 2,
    tip: '轴对称图形中，对应点到对称轴的距离相等；两个对称点之间的距离是到对称轴距离的 2 倍',
    gen(r) {
      const k = r.int(0, 2);
      if (k === 0) {
        // 方格图对称点列号 + 对称点距离
        const cols = 12, rows = 6, axis = r.int(5, 7);
        const d = r.int(2, Math.min(axis - 1, cols - axis));
        const ax = axis - d, ay = r.int(2, 4);
        const poly = [[axis, 1], [axis - 1, 1], [ax, ay], [axis - 1, 5], [axis, 5]];
        const symX = axis + d;
        if (r.bool()) {
          return {
            q: `如图是轴对称图形的一半，虚线是对称轴。点 A 的对称点 A' 在第 {0} 列，点 A 和点 A' 相距 {1} 格`,
            fig: svgGridSym(cols, rows, axis, poly, [ax, ay]),
            answer: [num(symX, '', '列号'), num(2 * d, '', '距离')],
            steps: [
              `从图上看，对称轴在第 ${axis} 列，点 A 在第 ${ax} 列`,
              `点 A 到对称轴的距离是 ${axis} - ${ax} = ${d}（格）`,
              `对称点 A' 在对称轴右边同样远的地方：${axis} + ${d} = ${symX}（列）`,
              `点 A 和点 A' 之间相距 ${d} × 2 = ${2 * d}（格）`,
            ],
            hint: '先数一数点 A 离对称轴有几格',
          };
        }
        // 补全整个轴对称图形后的面积（半边由几个整格和半格组成！）
        const w1 = r.int(1, 3), w2 = r.int(w1 + 1, Math.min(4, axis - 1)), h1 = r.int(1, 2), h2 = r.int(1, 3);
        const halfPoly = [[axis, 1], [axis - w1, 1], [axis - w1, 1 + h1], [axis - w2, 1 + h1], [axis - w2, 1 + h1 + h2], [axis, 1 + h1 + h2]];
        const halfArea = w1 * h1 + w2 * h2, totalArea = halfArea * 2;
        return {
          q: `如图方格纸中每个小方格的面积是 1 平方厘米，阴影部分是某个轴对称图形的一半。补全整个轴对称图形后，它的面积是多少平方厘米？`,
          fig: svgGridSym(cols, Math.max(6, h1 + h2 + 2), axis, halfPoly, null),
          answer: [num(totalArea, '平方厘米')],
          steps: [
            `先数左半边阴影的面积：下面长方形 ${w1} × ${h1} = ${w1 * h1}（平方厘米），上面长方形 ${w2} × ${h2} = ${w2 * h2}（平方厘米）`,
            `左半边一共 ${w1 * h1} + ${w2 * h2} = ${halfArea}（平方厘米）`,
            `轴对称图形左右两部分完全一样，总面积 = ${halfArea} × 2 = ${totalArea}（平方厘米）`,
          ],
          hint: '先算出对称轴左半边的面积，再乘 2',
        };
      }
      // 复合图形看图判断对称轴条数（11 种真实 SVG 组合图）
      const items = [
        ['2circ-eq', '两个大小相同的相交圆', '2 条', '一条是过两个圆心的直线，另一条是两圆公共弦所在的直线，共 2 条'],
        ['2circ-neq', '两个大小不同的相切圆', '1 条', '只有经过两个圆心的那一条水平直线是对称轴，共 1 条'],
        ['3circ', '三个同样大的圆两两相切拼成的图案', '3 条', '像等边三角形一样，过每个圆心和另两圆切点的直线都是，共 3 条'],
        ['sq-in-circ', '圆里面画一个最大的正方形', '4 条', '圆有无数条对称轴，但正方形只有 4 条，组合后只能取共同的 4 条'],
        ['rect-diamond', '长方形里连接四边中点画出的菱形', '2 条', '和长方形一样，只有水平和竖直两条对边中点连线，共 2 条'],
        ['house', '长方形上面拼一个等腰三角形（小房子）', '1 条', '只有中间竖直的那一条对称轴，共 1 条'],
        ['tri-circ', '圆里面画一个最大的等边三角形', '3 条', '圆有无数条对称轴，等边三角形有 3 条，组合后取共同的 3 条'],
        ['cross-eq', '四条臂一样长的对称十字形', '4 条', '横、竖两条 + 两条斜 45° 的对角线，共 4 条'],
        ['L-eq', '两臂一样长的 L 形', '1 条', '只有斜着过拐角的一条对称轴，共 1 条'],
        ['pinwheel', '四个相同直角三角形拼成的风车图', '0 条', '风车是旋转图形，沿任何直线对折两边都不能完全重合，0 条对称轴'],
        ['sq-cut2', '正方形从一对对角各剪去一个相同的小正方形', '2 条', '横、竖折不行，但沿两条对角线对折都能完全重合，共 2 条'],
      ];
      const [kind, desc, ans, why] = r.pick(items);
      return {
        q: `观察下图（${desc}），它一共有几条对称轴？`,
        fig: svgSymComp(kind),
        answer: [choice(r, ans, ['0 条', '1 条', '2 条', '3 条', '4 条', '无数条'])],
        steps: [why, `所以一共有 ${ans} 对称轴`],
        hint: '想象沿水平、竖直和两条对角线分别对折，看哪几条折痕能让两边完全重合',
      };
    },
  },
  {
    id: 'g4b-x-move-area-shift', grade: 4, term: 2, unit: '图形的运动（二）', name: '平移求不规则图形面积', level: 2, process: true,
    tip: '把不规则部分或被小路隔开的草坪平移拼在一起，转化成规则的长方形，再用「长 × 宽」算面积',
    gen(r) {
      const k = r.int(0, 3);
      if (k === 0) {
        // 左右半圆凹凸割补成 L × W 长方形
        const W = 2 * r.int(3, 12), L = r.int(W + 2, W + 18), area = L * W;
        return {
          q: `如图，左边凸出的半圆和右边凹进去的半圆大小完全相同，长方形上下边长 ${L} 厘米，高 ${W} 厘米。涂色部分的面积是多少平方厘米？`,
          fig: svgAreaShift('bump', L, W, 0, 0, '厘米'),
          answer: [num(area, '平方厘米')],
          steps: [
            '把左边凸出来的半圆沿着虚线剪下来，向右平移补到右边凹进去的空缺处',
            `正好拼成一个长 ${L} 厘米、宽 ${W} 厘米的长方形`,
            `面积 = ${L} × ${W} = ${area}（平方厘米）`,
          ],
          hint: '把左边凸出的半圆向右平移，能拼成什么规则图形？',
        };
      }
      if (k === 1) {
        // 长方形草坪中间一条直路或斜平行四边形小路
        const slant = r.bool(), W = r.int(10, 26), L = r.int(Math.max(18, W + 4), Math.max(45, W + 16)), d = r.int(2, 6);
        const area = (L - d) * W;
        return {
          q: `如图，在一块长 ${L} 米、宽 ${W} 米的长方形草坪中间，修了一条宽 ${d} 米的${slant ? '斜向（平行四边形）' : '竖直'}小路。剩下草坪的面积是多少平方米？`,
          fig: svgAreaShift(slant ? 'slant' : 'stripe', L, W, d, 0, '米'),
          answer: [num(area, '平方米')],
          steps: [
            `把右边的草坪向左平移 ${d} 米，和左边的草坪拼成一个新长方形`,
            `新长方形的长：${L} - ${d} = ${L - d}（米），宽不变，仍是 ${W} 米`,
            `草坪面积 = ${L - d} × ${W} = ${area}（平方米）`,
          ],
          hint: `把右边那块草坪向左平移 ${d} 米拼到左边`,
        };
      }
      if (k === 2) {
        // 十字交叉两条小路（经典易错！）
        const W = r.int(14, 30), L = r.int(Math.max(20, W + 4), Math.max(48, W + 18)), d1 = r.int(2, 4), d2 = r.int(2, 5);
        const newL = L - d2, newW = W - d1, area = newL * newW;
        return {
          q: `如图，长 ${L} 米、宽 ${W} 米的长方形菜地里，修了两条十字交叉的小路：横路宽 ${d1} 米，竖路宽 ${d2} 米。剩下种菜的面积是多少平方米？`,
          fig: svgAreaShift('cross', L, W, d1, d2, '米'),
          answer: [num(area, '平方米')],
          steps: [
            '把被小路隔开的 4 块菜地都向左上角平移，正好拼成一个大长方形',
            `拼成后长方形的长：${L} - ${d2} = ${newL}（米）`,
            `拼成后长方形的宽：${W} - ${d1} = ${newW}（米）`,
            `种菜面积 = ${newL} × ${newW} = ${area}（平方米）`,
            `⚠️ 易错：不能直接用总面积减两条路面积，那样交叉的 ${d1} × ${d2} 重叠减了两次`,
          ],
          hint: '把 4 块菜地平移拼成一个大长方形，新长方形的长和宽各少了多少？',
        };
      }
      // 两条平行竖直小路
      const W = r.int(12, 28), L = r.int(Math.max(24, W + 4), Math.max(52, W + 20)), d = r.int(2, 4);
      const newL = L - 2 * d, area = newL * W;
      return {
        q: `如图，长 ${L} 米、宽 ${W} 米的长方形花圃中间有两条宽都是 ${d} 米的竖直小路。剩下花圃的面积是多少平方米？`,
        fig: svgAreaShift('two', L, W, d, 0, '米'),
        answer: [num(area, '平方米')],
        steps: [
          `把中间和右边的两块花圃向左平移，去掉两条宽 ${d} 米的小路，拼成一个新长方形`,
          `新长方形的长：${L} - ${d} × 2 = ${newL}（米），宽仍是 ${W} 米`,
          `面积 = ${newL} × ${W} = ${area}（平方米）`,
        ],
        hint: '把三块花圃平移拼在一起，总长度少了两条路的宽',
      };
    },
  },
  {
    id: 'g4b-x-move-perim-shift', grade: 4, term: 2, unit: '图形的运动（二）', name: '平移求不规则图形周长', level: 3, process: true,
    tip: '楼梯形、切角形通过平移边的周长等于大长方形周长；但「凹」字形或「凸」字形平移后还会多出两条竖边！',
    gen(r) {
      const k = r.int(0, 3);
      if (k === 0) {
        const a = r.int(12, 38), b = r.int(8, 28), P = 2 * (a + b);
        return {
          q: `如图是一个阶梯形，底边总长 ${a} 厘米，右边总高 ${b} 厘米（相邻边互相垂直）。这个图形的周长是多少厘米？`,
          fig: svgPerimShift('stair', a, b, 0, 0),
          answer: [num(P, '厘米')],
          steps: [
            `把所有水平的台阶小段向上平移，合起来正好等于底边 ${a} 厘米`,
            `把所有竖直的台阶小段向左平移，合起来正好等于右边 ${b} 厘米`,
            `整个图形的周长等于长 ${a} 厘米、宽 ${b} 厘米的长方形周长`,
            `周长 = (${a} + ${b}) × 2 = ${a + b} × 2 = ${P}（厘米）`,
          ],
          hint: '把台阶的横边向上平移、竖边向左平移，能围成什么图形？',
        };
      }
      if (k === 1) {
        const b = r.int(10, 28), a = r.int(b + 4, Math.min(44, b + 20)), P = 2 * (a + b);
        return {
          q: `如图，从一张长 ${a} 厘米、宽 ${b} 厘米的长方形纸的右上角剪去一个小长方形。剩下图形的周长是多少厘米？`,
          fig: svgPerimShift('corner', a, b, 0, 0),
          answer: [num(P, '厘米')],
          steps: [
            '把剪口处的水平小段向上平移，竖直小段向右平移，正好补回原来的长方形边',
            '所以从角上剪去一个小长方形后，图形的周长不变',
            `周长 = (${a} + ${b}) × 2 = ${P}（厘米）`,
          ],
          hint: '把剪出来的两条内边向外平移，和原来长方形的周长比一比',
        };
      }
      if (k === 2) {
        // 凹字形：顶边中间挖掉一个宽 w 深 h 的凹槽 → 周长 = 2(a+b) + 2h（w 是干扰条件！）
        const b = r.int(12, 26), a = r.int(b + 4, Math.min(44, b + 20)), w = r.int(4, Math.floor(a / 2)), h = r.int(3, b - 4);
        const P = 2 * (a + b) + 2 * h;
        return {
          q: `如图，在一个长 ${a} 厘米、宽 ${b} 厘米的长方形顶边中间，挖去一个宽 ${w} 厘米、深 ${h} 厘米的小长方形（成「凹」字形）。这个图形的周长是多少厘米？`,
          fig: svgPerimShift('notch', a, b, w, h),
          answer: [num(P, '厘米')],
          steps: [
            `把凹槽底部长 ${w} 厘米的横边向上平移，正好补齐原来长方形的顶边`,
            `但凹槽左右两边还有两条深 ${h} 厘米的竖边没有被补进去，多出了 2 条 ${h} 厘米的边`,
            `周长 = (${a} + ${b}) × 2 + ${h} × 2 = ${2 * (a + b)} + ${2 * h} = ${P}（厘米）`,
            `⚠️ 易错：从边中间挖槽和从角上切不一样，周长会增加 ${h} × 2 = ${2 * h} 厘米（凹槽宽度 ${w} 厘米不影响周长）`,
          ],
          hint: '把凹槽底部的横边平移上去后，还剩下哪两条边没算？',
        };
      }
      // 凸字形：顶边中间凸出一块宽 w 高 h → 周长 = 2(a+b) + 2h
      const b = r.int(10, 24), a = r.int(b + 4, Math.min(44, b + 20)), w = r.int(4, Math.floor(a / 2)), h = r.int(3, 12);
      const P = 2 * (a + b) + 2 * h;
      return {
        q: `如图，在一个长 ${a} 厘米、宽 ${b} 厘米的长方形顶边中间，接上一块宽 ${w} 厘米、高 ${h} 厘米的小长方形（成「凸」字形）。这个图形的周长是多少厘米？`,
        fig: svgPerimShift('bump', a, b, w, h),
        answer: [num(P, '厘米')],
        steps: [
          `把凸出部分最上面的横边（长 ${w} 厘米）向下平移，正好补齐下面大长方形的顶边`,
          `凸出部分左右还有两条高 ${h} 厘米的竖边`,
          `周长 = (${a} + ${b}) × 2 + ${h} × 2 = ${2 * (a + b)} + ${2 * h} = ${P}（厘米）`,
        ],
        hint: '把凸出部分的顶边向下平移，再看多出了哪两条竖边',
      };
    },
  },
];

/** 复式条形统计图（4 组，每组两根并排直条 + 图例 + 柱顶数值） */
function svgDoubleBar(cats, v1, v2, n1, n2, step, unit) {
  const col = fig.colors, mx = Math.max(...v1, ...v2);
  const G = Math.ceil(mx / step) + 1;
  const x0 = 52, y0 = 200, ch = 150, gh = ch / G, W = x0 + 24 + cats.length * 80;
  let s = '';
  // 图例
  s += `<rect x="${W - 150}" y="8" width="14" height="12" fill="#4f86f7" stroke="${col.line}" stroke-width="1"/>` + fig.text(W - 130, 14, n1, { size: 12, anchor: 'start' });
  s += `<rect x="${W - 76}" y="8" width="14" height="12" fill="#f7a04f" stroke="${col.line}" stroke-width="1"/>` + fig.text(W - 56, 14, n2, { size: 12, anchor: 'start' });
  for (let i = 0; i <= G; i++) {
    const y = y0 - i * gh;
    s += `<line x1="${x0}" y1="${y.toFixed(1)}" x2="${W - 10}" y2="${y.toFixed(1)}" stroke="#dce3ee" stroke-width="1"/>` + fig.text(x0 - 8, y, i * step, { size: 11, anchor: 'end' });
  }
  s += `<line x1="${x0}" y1="${y0}" x2="${W - 8}" y2="${y0}" stroke="${col.line}" stroke-width="2"/>`;
  s += `<line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y0 - ch - 16}" stroke="${col.line}" stroke-width="2"/>`;
  s += fig.text(x0 - 4, 24, `(${unit})`, { size: 11, anchor: 'end', color: col.dash });
  cats.forEach((c, i) => {
    const bx = x0 + 18 + i * 80, bw = 22;
    const h1 = (v1[i] / step) * gh, h2 = (v2[i] / step) * gh;
    s += `<rect x="${bx}" y="${(y0 - h1).toFixed(1)}" width="${bw}" height="${h1.toFixed(1)}" fill="#4f86f7" stroke="${col.line}" stroke-width="1.2"/>`;
    s += fig.text(bx + bw / 2, y0 - h1 - 9, v1[i], { size: 11, weight: 'bold', color: '#2b5bb8' });
    s += `<rect x="${bx + bw + 4}" y="${(y0 - h2).toFixed(1)}" width="${bw}" height="${h2.toFixed(1)}" fill="#f7a04f" stroke="${col.line}" stroke-width="1.2"/>`;
    s += fig.text(bx + bw + 4 + bw / 2, y0 - h2 - 9, v2[i], { size: 11, weight: 'bold', color: '#b85c14' });
    s += fig.text(bx + bw + 2, y0 + 16, c, { size: 12 });
  });
  return fig.raw(W, 232, s);
}

// ================= 平均数与条形统计图 =================
const AVG = [
  {
    id: 'g4b-x-avg-trim', grade: 4, term: 2, unit: '平均数与条形统计图', name: '去最高最低分求平均', level: 2, process: true,
    tip: '去掉最高分和最低分后，总分要减掉这两个分，份数也要减 2；逆推时用「总平均 × 总人数」和「去掉后的平均 × 剩余人数」求差',
    gen(r) {
      const k = r.int(0, 2);
      if (k === 0) {
        // 正向：6 或 7 位评委打分，去最高最低后求平均
        const n = r.pick([6, 7]), keep = n - 2, avg = r.int(84, 94);
        const mid = r.until(() => {
          const a = Array.from({ length: keep - 1 }, () => avg + r.int(-4, 4));
          return [...a, avg * keep - sum(a)];
        }, (v) => v[keep - 1] >= avg - 4 && v[keep - 1] <= avg + 4 && new Set(v).size >= 3);
        const hi = Math.max(...mid) + r.int(2, 5), lo = Math.min(...mid) - r.int(2, 6);
        const all = r.shuffle([...mid, hi, lo]);
        return {
          q: `朗诵比赛中，${n} 位评委给${r.name()}打的分数分别是：${all.join('、')}（分）。按规则去掉一个最高分和一个最低分，最后平均得分是多少分？`,
          answer: [num(avg, '分')],
          steps: [
            `找出最高分 ${hi} 分、最低分 ${lo} 分，把它们去掉`,
            `剩下的 ${keep} 个分数相加：${mid.join(' + ')} = ${avg * keep}（分）`,
            `最后得分 = ${avg * keep} ÷ ${keep} = ${avg}（分）`,
            `⚠️ 易错：去掉两个分后，要除以 ${keep}，不是除以 ${n}`,
          ],
          hint: `先划掉最大和最小的分数，再算剩下 ${keep} 个分数的平均数`,
        };
      }
      if (k === 1) {
        // 逆向求同时去掉最高和最低分后的平均分（全整数解，且 A !== remAvg）
        const o = r.until(() => {
          const n = r.pick([4, 5]), remAvg = r.int(72, 86);
          const sign = r.bool() ? 1 : -1;
          const d1 = sign > 0 ? r.int(1, 2) : n + r.int(1, 2);
          const d2 = sign > 0 ? d1 + n : d1 - n;
          const hi = remAvg + (n - 1) * d2, lo = remAvg - (n - 1) * d1;
          const R = (n - 2) * remAvg, S = R + hi + lo, A = S / n;
          const A1 = (S - hi) / (n - 1), A2 = (S - lo) / (n - 1);
          return { n, remAvg, hi, lo, S, A, A1, A2 };
        }, (v) => v.hi <= 100 && v.lo >= 55 && Number.isInteger(v.A) && Number.isInteger(v.A1) && Number.isInteger(v.A2));
        const { n, remAvg, hi, lo, S, A, A1, A2 } = o;
        return {
          q: `${n} 位评委给一名选手打分，全部的平均分是 ${A} 分；如果只去掉一个最高分，平均分是 ${A1} 分；如果只去掉一个最低分，平均分是 ${A2} 分。同时去掉最高分和最低分，这位选手的平均分是多少分？`,
          answer: [num(remAvg, '分')],
          steps: [
            `${n} 位评委的总分：${A} × ${n} = ${S}（分）`,
            `最高分 = ${S} - ${A1} × ${n - 1} = ${S} - ${A1 * (n - 1)} = ${hi}（分）`,
            `最低分 = ${S} - ${A2} × ${n - 1} = ${S} - ${A2 * (n - 1)} = ${lo}（分）`,
            `同时去掉最高分和最低分，剩下 ${n - 2} 位的总分：${S} - ${hi} - ${lo} = ${S - hi - lo}（分）`,
            `平均分 = ${S - hi - lo} ÷ ${n - 2} = ${remAvg}（分）`,
          ],
          hint: '先求出全部的总分，再分别算出最高分和最低分',
        };
      }
      // 逆向求最高分和最低分之差
      const [n, A, A1, A2, hi, lo] = r.until(() => {
        const n = r.int(5, 8), A = r.int(82, 92), A1 = A - r.int(1, 2), A2 = A + r.int(1, 2);
        const S = A * n, hi = S - A1 * (n - 1), lo = S - A2 * (n - 1);
        return [n, A, A1, A2, hi, lo];
      }, ([, , , , hi, lo]) => hi <= 100 && lo >= 60 && hi > lo);
      return {
        q: `${n} 位评委给一名选手打分，平均分是 ${A} 分；去掉一个最高分后平均分是 ${A1} 分，去掉一个最低分后平均分是 ${A2} 分。最高分比最低分高多少分？`,
        answer: [num(hi - lo, '分')],
        steps: [
          `${n} 位评委的总分：${A} × ${n} = ${A * n}（分）`,
          `最高分：${A * n} - ${A1} × ${n - 1} = ${hi}（分）`,
          `最低分：${A * n} - ${A2} × ${n - 1} = ${lo}（分）`,
          `相差：${hi} - ${lo} = ${hi - lo}（分）`,
        ],
        hint: '先根据总分分别求出最高分和最低分',
      };
    },
  },
  {
    id: 'g4b-x-avg-change', grade: 4, term: 2, unit: '平均数与条形统计图', name: '改数添数与移多补少', level: 2, process: true,
    tip: '总数变化了多少，平均数就变化「总数变化 ÷ 份数」；新加一个数抬高平均分，靠的是它多出的分数去补平前面每一次',
    gen(r) {
      const k = r.int(0, 2);
      if (k === 0) {
        // 把其中一个数改成 x2 后平均数变成 A2，反推原来的数 x1
        const n = r.int(4, 9), A = r.int(20, 65), deltaAvg = r.pick([-5, -4, -3, -2, 2, 3, 4, 5]);
        const A2 = A + deltaAvg, diff = deltaAvg * n;
        const x1 = r.int(Math.max(5, 10 - diff), 75), x2 = x1 + diff;
        if (x2 <= 0) return this.gen(r);
        return {
          q: `${n} 个数的平均数是 ${A}，把其中一个数改成 ${x2} 后，这 ${n} 个数的平均数变成了 ${A2}。原来这个数是多少？`,
          answer: [num(x1)],
          steps: [
            `原来 ${n} 个数的总和：${A} × ${n} = ${A * n}`,
            `改数后 ${n} 个数的总和：${A2} × ${n} = ${A2 * n}`,
            `总和${diff > 0 ? '增加了' : '减少了'} ${Math.abs(diff)}，说明这个数改完后比原来${diff > 0 ? '大了' : '小了'} ${Math.abs(diff)}`,
            `原来这个数 = ${x2} ${diff > 0 ? '-' : '+'} ${Math.abs(diff)} = ${x1}`,
          ],
          hint: '先算改数前后总和相差多少',
        };
      }
      if (k === 1) {
        // 抄错一个数重求正确平均数
        const n = r.int(4, 9), A = r.int(45, 85), deltaAvg = r.pick([-4, -3, -2, -1, 1, 2, 3, 4]);
        const Awrong = A + deltaAvg, diff = deltaAvg * n;
        const xRight = r.int(Math.max(12, 12 - diff), 95), xWrong = xRight + diff;
        if (xWrong <= 0 || xWrong === xRight) return this.gen(r);
        return {
          q: `${r.name()}求 ${n} 个数的平均数时，错把其中一个数 ${xRight} 抄成了 ${xWrong}，算出的平均数是 ${Awrong}。正确的平均数是多少？`,
          answer: [num(A)],
          steps: [
            `把 ${xRight} 抄成 ${xWrong}，总和${diff > 0 ? '多算了' : '少算了'} ${Math.abs(diff)}`,
            `平均分到 ${n} 个数上，平均数就${diff > 0 ? '多算了' : '少算了'}：${Math.abs(diff)} ÷ ${n} = ${Math.abs(deltaAvg)}`,
            `正确的平均数 = ${Awrong} ${diff > 0 ? '-' : '+'} ${Math.abs(deltaAvg)} = ${A}`,
          ],
          hint: '看错这个数让总和多算了还是少算了多少？',
        };
      }
      // 移多补少反推测验次数
      const name = r.name();
      const [prevN, a, b, x] = r.until(() => {
        const prevN = r.int(3, 8), inc = r.int(1, 3), a = r.int(78, 88), b = a + inc, x = b + prevN * inc;
        return [prevN, a, b, x];
      }, ([, , , x]) => x <= 100);
      const totalN = prevN + 1;
      return {
        q: `${name}前几次数学测验的平均成绩是 ${a} 分，这一次考了 ${x} 分，平均成绩一下子提高到了 ${b} 分。这一次是第几次测验？`,
        answer: [num(totalN, '次')],
        steps: [
          `用「移多补少」来想：这一次考了 ${x} 分，比新平均分 ${b} 分多出了 ${x} - ${b} = ${x - b}（分）`,
          `这多出的 ${x - b} 分拿去补给前面的每一次测验，每次补了 ${b} - ${a} = ${b - a}（分）`,
          `说明前面一共有 ${x - b} ÷ ${b - a} = ${prevN}（次）测验`,
          `加上这一次，一共是 ${prevN} + 1 = ${totalN}（次），所以这一次是第 ${totalN} 次测验`,
        ],
        hint: `这次多出来的 ${x - b} 分要拿去补给前面几次，每次补 ${b - a} 分？`,
      };
    },
  },
  {
    id: 'g4b-x-avg-overlap', grade: 4, term: 2, unit: '平均数与条形统计图', name: '重叠分组与两两平均', level: 3, process: true,
    tip: '前一半和 + 后一半和 - 总和 = 中间重复算了的那个数；两两平均数相加，正好等于三个数的总和',
    gen(r) {
      const k = r.int(0, 2);
      if (k === 0) {
        // 5 个或 7 个数重叠求中间数
        const half = r.pick([3, 4]), totalN = half * 2 - 1;
        const [A, A1, A2, mid] = r.until(() => {
          const A = r.int(20, 60), A1 = A + r.int(-10, 10), A2 = A + r.int(-10, 10);
          const mid = A1 * half + A2 * half - A * totalN;
          return [A, A1, A2, mid];
        }, ([A, A1, A2, mid]) => A1 !== A2 && mid >= 5 && mid <= 120 && mid !== A);
        return {
          q: `有 ${totalN} 个数排成一排，它们的平均数是 ${A}。前 ${half} 个数的平均数是 ${A1}，后 ${half} 个数的平均数是 ${A2}。正中间那个数是多少？`,
          answer: [num(mid)],
          steps: [
            `这 ${totalN} 个数的总和：${A} × ${totalN} = ${A * totalN}`,
            `前 ${half} 个数的和：${A1} × ${half} = ${A1 * half}；后 ${half} 个数的和：${A2} × ${half} = ${A2 * half}`,
            `把前 ${half} 个和后 ${half} 个加起来，正中间那个数被多算了一次`,
            `正中间的数 = ${A1 * half} + ${A2 * half} - ${A * totalN} = ${A1 * half + A2 * half} - ${A * totalN} = ${mid}`,
          ],
          hint: `前 ${half} 个数和后 ${half} 个数合起来一共有几个数？哪个数被算了两次？`,
        };
      }
      if (k === 1) {
        // 两两平均数求三个数（同奇偶确保全整数）
        const par = r.int(0, 1);
        const [x, y, z] = r.until(() => [2 * r.int(10, 45) + par, 2 * r.int(10, 45) + par, 2 * r.int(10, 45) + par], (v) => new Set(v).size === 3);
        const ab = (x + y) / 2, bc = (y + z) / 2, ac = (x + z) / 2, tot = x + y + z;
        const ask = r.int(0, 2);
        const [who, ans, otherPair, otherAvg] = [['甲', x, '乙、丙', bc], ['乙', y, '甲、丙', ac], ['丙', z, '甲、乙', ab]][ask];
        return {
          q: `甲、乙两数的平均数是 ${ab}，乙、丙两数的平均数是 ${bc}，甲、丙两数的平均数是 ${ac}。${who}数是多少？`,
          answer: [num(ans)],
          steps: [
            `甲 + 乙 = ${ab} × 2 = ${x + y}，乙 + 丙 = ${bc} × 2 = ${y + z}，甲 + 丙 = ${ac} × 2 = ${x + z}`,
            `把三个和加起来，甲、乙、丙各算了 2 次，所以三个数的总和 = (${x + y} + ${y + z} + ${x + z}) ÷ 2 = ${tot}（直接算 ${ab} + ${bc} + ${ac} = ${tot} 更简便！）`,
            `${who}数 = 三数总和 - (${otherPair}两数之和) = ${tot} - ${otherAvg * 2} = ${ans}`,
          ],
          hint: '先把三组两两之和全加起来，想想甲、乙、丙各出现了几次',
        };
      }
      // 四堆移多补少：最少一共移动多少个才能四堆同样多
      const avg = r.int(15, 45);
      const vals = r.until(() => {
        const a = [avg + r.int(-10, 12), avg + r.int(-10, 12), avg + r.int(-10, 12)];
        return [...a, avg * 4 - sum(a)];
      }, (v) => v[3] >= 5 && v[3] <= 70 && new Set(v).size === 4 && v.some((x) => x > avg) && v.some((x) => x < avg));
      const move = sum(vals.filter((x) => x > avg).map((x) => x - avg));
      const [c, u] = r.pick([['摞书', '本'], ['筐苹果', '个'], ['盒彩笔', '支'], ['袋糖果', '颗']]);
      return {
        q: `有四${c}，数量分别是 ${vals.join('、')}（${u}）。如果要使四${c[0]}的数量同样多，最少一共要移动多少${u}？`,
        answer: [num(move, u)],
        steps: [
          `先算同样多时每${c[0]}有多少${u}（平均数）：(${vals.join(' + ')}) ÷ 4 = ${avg * 4} ÷ 4 = ${avg}（${u}）`,
          `把比 ${avg} 多的那些拿出来，正好去补比 ${avg} 少的`,
          `一共要移动：${vals.filter((x) => x > avg).map((x) => `(${x} - ${avg})`).join(' + ')} = ${move}（${u}）`,
        ],
        hint: '先算出四份的平均数，再算比平均数多出来的总数是多少',
      };
    },
  },
  {
    id: 'g4b-x-avg-weighted', grade: 4, term: 2, unit: '平均数与条形统计图', name: '加权平均与人数反推', level: 3, process: true,
    tip: '合并求平均必须用「总数量 ÷ 总份数」；已知两组各自平均和总平均求人数，可以用假设法或移多补少',
    gen(r) {
      const k = r.int(0, 2);
      if (k === 0) {
        // 已知两班人数、一班平均分和两班总平均分，反推另一班平均分（O(1) 直接构造）
        const [n1, n2, a1, a2, A] = r.until(() => {
          const g = r.int(4, 9), p = r.int(2, 6), q = r.until(() => r.int(2, 6), (v) => v !== p && gcd(p, v) === 1);
          const n1 = p * g, n2 = q * g, t = r.int(1, 2), A = r.int(82, 92);
          return r.bool() ? [n1, n2, A + q * t, A - p * t, A] : [n1, n2, A - q * t, A + p * t, A];
        }, ([, , a1, a2]) => a1 >= 72 && a1 <= 98 && a2 >= 72 && a2 <= 98);
        const tot = (n1 + n2) * A, s1 = n1 * a1, s2 = tot - s1;
        return {
          q: `四（1）班有 ${n1} 人，数学平均分是 ${a1} 分；四（2）班有 ${n2} 人。两个班合起来的总平均分是 ${A} 分，四（2）班的数学平均分是多少分？`,
          answer: [num(a2, '分')],
          steps: [
            `两个班总人数：${n1} + ${n2} = ${n1 + n2}（人）`,
            `两个班总分：${A} × ${n1 + n2} = ${tot}（分）`,
            `四（1）班总分：${a1} × ${n1} = ${s1}（分）`,
            `四（2）班总分：${tot} - ${s1} = ${s2}（分），平均分 = ${s2} ÷ ${n2} = ${a2}（分）`,
          ],
          hint: '先算出两个班的总分，再减去四（1）班的总分',
        };
      }
      if (k === 1) {
        // 逆推两组人数（假设法 / 移多补少）
        const [n1, n2, a1, a2, A] = r.until(() => {
          const g = r.int(4, 10), p = r.int(2, 5), q = r.until(() => r.int(2, 5), (v) => v !== p && gcd(p, v) === 1);
          const n1 = p * g, n2 = q * g, t = r.int(1, 3), A = r.int(80, 90);
          return [n1, n2, A + q * t, A - p * t, A];
        }, ([, , a1, a2]) => a1 <= 98 && a2 >= 70 && a1 - a2 >= 3);
        const N = n1 + n2, tot = N * A, allHi = N * a1;
        return {
          q: `四年级甲、乙两个班一共有 ${N} 名学生参加测试，甲班平均分是 ${a1} 分，乙班平均分是 ${a2} 分，两个班合起来的平均分是 ${A} 分。甲班和乙班各有多少人？`,
          answer: [num(n1, '人', '甲班'), num(n2, '人', '乙班')],
          steps: [
            `两班总分：${A} × ${N} = ${tot}（分）`,
            `用假设法：假设 ${N} 人全按甲班平均分 ${a1} 分算，总分是 ${a1} × ${N} = ${allHi}（分）`,
            `比实际总分多算了：${allHi} - ${tot} = ${allHi - tot}（分）`,
            `每把 1 名甲班同学换成乙班，少 ${a1} - ${a2} = ${a1 - a2}（分）`,
            `乙班人数：${allHi - tot} ÷ ${a1 - a2} = ${n2}（人），甲班人数：${N} - ${n2} = ${n1}（人）`,
          ],
          hint: `可以像鸡兔同笼那样假设：假设 ${N} 人全是甲班的，总分比实际多了多少？`,
        };
      }
      // 三段行程 / 三个班合并求总平均
      const [t1, t2, t3, v1, v2, v3, A] = r.until(() => {
        const t1 = r.int(2, 5), t2 = r.int(2, 5), t3 = r.pick([2, 3, 4]), A = r.int(55, 78);
        const d3 = r.pick([-12, -9, -6, 6, 9, 12]), v3 = A + d3;
        const d1 = r.int(2, 14), v1 = A + d1;
        const need = -(t1 * d1 + t3 * d3);
        if (need % t2 !== 0) return [0, 0, 0, 0, 0, 0, 0];
        const v2 = A + need / t2;
        return [t1, t2, t3, v1, v2, v3, A];
      }, ([t1, , , v1, v2, v3]) => t1 > 0 && v2 >= 40 && v2 <= 95 && new Set([v1, v2, v3]).size === 3);
      const totD = t1 * v1 + t2 * v2 + t3 * v3, totT = t1 + t2 + t3;
      return {
        q: `一辆汽车分三段行驶：前 ${t1} 小时平均每小时行 ${v1} 千米，中间 ${t2} 小时平均每小时行 ${v2} 千米，最后 ${t3} 小时平均每小时行 ${v3} 千米。全程平均每小时行多少千米？`,
        answer: [num(A, '千米')],
        steps: [
          `先求总路程：${v1} × ${t1} + ${v2} × ${t2} + ${v3} × ${t3} = ${v1 * t1} + ${v2 * t2} + ${v3 * t3} = ${totD}（千米）`,
          `再求总时间：${t1} + ${t2} + ${t3} = ${totT}（小时）`,
          `全程平均速度 = ${totD} ÷ ${totT} = ${A}（千米/时）`,
        ],
        hint: '全程平均速度 = 总路程 ÷ 总时间',
      };
    },
  },
  {
    id: 'g4b-x-avg-bar', grade: 4, term: 2, unit: '平均数与条形统计图', name: '复式条形统计图分析', level: 2, process: true,
    tip: '看复式条形统计图要先看清图例（两种颜色分别代表什么），再读出每根柱子的数计算',
    gen(r) {
      const ctx = r.pick([
        { title: '四个季度读书本数', cats: ['一季度', '二季度', '三季度', '四季度'], n1: '男生组', n2: '女生组', u: '本', lo: 12, hi: 48, step: 10 },
        { title: '四个班回收纸箱数', cats: ['四(1)班', '四(2)班', '四(3)班', '四(4)班'], n1: '上半年', n2: '下半年', u: '个', lo: 16, hi: 56, step: 10 },
        { title: '四个月水果销量', cats: ['三月', '四月', '五月', '六月'], n1: '苹果', n2: '梨', u: '箱', lo: 14, hi: 52, step: 10 },
        { title: '四个兴趣小组人数', cats: ['美术', '书法', '编程', '围棋'], n1: '四年级', n2: '五年级', u: '人', lo: 10, hi: 44, step: 10 },
      ]);
      const mk4 = () => {
        const avg = r.int(ctx.lo + 6, ctx.hi - 6);
        return r.until(() => {
          const a = Array.from({ length: 3 }, () => avg + r.int(-10, 10));
          return [...a, avg * 4 - sum(a)];
        }, (v) => v[3] >= ctx.lo && v[3] <= ctx.hi && new Set(v).size >= 3);
      };
      const [v1, v2] = r.until(() => [mk4(), mk4()], ([a, b]) => {
        const s1 = sum(a), s2 = sum(b);
        const diffs = a.map((x, i) => Math.abs(x - b[i]));
        const mx = Math.max(...diffs);
        return s1 !== s2 && diffs.filter((d) => d === mx).length === 1;
      });
      const s1 = sum(v1), s2 = sum(v2), a1 = s1 / 4, a2 = s2 / 4;
      const chart = svgDoubleBar(ctx.cats, v1, v2, ctx.n1, ctx.n2, ctx.step, ctx.u);
      const k = r.int(0, 2);
      if (k === 0) {
        const diffAvg = Math.abs(a1 - a2), big = a1 > a2 ? ctx.n1 : ctx.n2, sml = a1 > a2 ? ctx.n2 : ctx.n1;
        return {
          q: `看下面的复式条形统计图（${ctx.title}）：${big}平均每项比${sml}多多少${ctx.u}？`,
          fig: chart, answer: [num(diffAvg, ctx.u)],
          steps: [
            `${ctx.n1}的总数：${v1.join(' + ')} = ${s1}（${ctx.u}），平均每项：${s1} ÷ 4 = ${a1}（${ctx.u}）`,
            `${ctx.n2}的总数：${v2.join(' + ')} = ${s2}（${ctx.u}），平均每项：${s2} ÷ 4 = ${a2}（${ctx.u}）`,
            `相差：${Math.max(a1, a2)} - ${Math.min(a1, a2)} = ${diffAvg}（${ctx.u}）`,
          ],
          hint: '先分别算出两组的平均数，再相减',
        };
      }
      if (k === 1) {
        const diffs = v1.map((x, i) => Math.abs(x - v2[i])), mx = Math.max(...diffs), idx = diffs.indexOf(mx);
        return {
          q: `看下面的复式条形统计图（${ctx.title}）：${ctx.n1}和${ctx.n2}相差最大的是哪一项？`,
          fig: chart, answer: [pickOne(r, ctx.cats[idx], ctx.cats)],
          steps: [
            '分别算出每一项两根直条相差多少：',
            ...ctx.cats.map((c, i) => `${c}：${Math.max(v1[i], v2[i])} - ${Math.min(v1[i], v2[i])} = ${diffs[i]}（${ctx.u}）`),
            `最大的是 ${ctx.cats[idx]}（相差 ${mx} ${ctx.u}）`,
          ],
          hint: '算出每一组两根柱子的高度差，比一比哪个差最大',
        };
      }
      const totAvg = (s1 + s2) / 4;
      if (!Number.isInteger(totAvg)) {
        const diffSum = Math.abs(s1 - s2);
        return {
          q: `看下面的复式条形统计图（${ctx.title}）：${ctx.n1}和${ctx.n2}的总数量相差多少${ctx.u}？`,
          fig: chart, answer: [num(diffSum, ctx.u)],
          steps: [`${ctx.n1}总数：${v1.join(' + ')} = ${s1}（${ctx.u}）`, `${ctx.n2}总数：${v2.join(' + ')} = ${s2}（${ctx.u}）`, `相差：${Math.max(s1, s2)} - ${Math.min(s1, s2)} = ${diffSum}（${ctx.u}）`],
          hint: '先分别把蓝柱子和橙柱子全部加起来，再相减',
        };
      }
      return {
        q: `看下面的复式条形统计图（${ctx.title}）：把${ctx.n1}和${ctx.n2}合在一起算，平均每项一共有多少${ctx.u}？`,
        fig: chart, answer: [num(totAvg, ctx.u)],
        steps: [
          `${ctx.n1}合起来：${v1.join(' + ')} = ${s1}（${ctx.u}）；${ctx.n2}合起来：${v2.join(' + ')} = ${s2}（${ctx.u}）`,
          `两组合计总数：${s1} + ${s2} = ${s1 + s2}（${ctx.u}）`,
          `平均每项：${s1 + s2} ÷ 4 = ${totAvg}（${ctx.u}）`,
        ],
        hint: '把图里 8 根柱子的数全加起来，再除以 4 项',
      };
    },
  },
];

// ================= 数学广角——鸡兔同笼 =================
const CHICK_RAB = [
  {
    id: 'g4b-x-cr-swap', grade: 4, term: 2, unit: '数学广角——鸡兔同笼', name: '鸡兔腿差与互换变式', level: 2, process: true,
    tip: '已知腿数差用假设法：每把 1 只兔换成鸡，兔腿少 4 条、鸡腿多 2 条，腿数差变化 4 + 2 = 6 条；互换只数先把两次腿数相加求总只数',
    gen(r) {
      const k = r.int(0, 2);
      if (k === 0) {
        // 已知总只数和腿数差
        const [H, c, t, D] = r.until(() => {
          const H = r.int(12, 36), t = r.int(4, H - 3), c = H - t;
          return [H, c, t, 4 * t - 2 * c];
        }, ([, , , D]) => D >= 8 && D <= 80);
        const [s, g] = r.pick([['鸡', '兔'], ['鹤', '龟'], ['鸭', '羊']]);
        return {
          q: `院子里有${s}和${g}共 ${H} 只，${g}的腿比${s}的腿多 ${D} 条。${s}和${g}各有多少只？`,
          answer: [num(c, '只', s), num(t, '只', g)],
          steps: [
            `假设 ${H} 只全是${g}：${g}腿有 ${H} × 4 = ${4 * H}（条），${s}腿有 0 条，${g}腿比${s}腿多 ${4 * H} 条`,
            `比实际腿数差多出了：${4 * H} - ${D} = ${4 * H - D}（条）`,
            `每把 1 只${g}换成 1 只${s}，${g}腿少 4 条、${s}腿多 2 条，腿数差就减少 4 + 2 = 6（条）`,
            `${s}：${4 * H - D} ÷ 6 = ${c}（只），${g}：${H} - ${c} = ${t}（只）`,
            `检验：${t} × 4 - ${c} × 2 = ${4 * t} - ${2 * c} = ${D}（条）✓`,
          ],
          hint: `假设全是${g}，${g}腿比${s}腿多多少条？把 1 只${g}换成${s}，腿数差会少几条？`,
        };
      }
      if (k === 1) {
        // 倍数打包法：鸡的只数是兔的 m 倍，总腿数 L
        const m = r.int(2, 5), t = r.int(4, 22), c = m * t, perGrp = 4 + 2 * m, L = t * perGrp;
        const [s, g] = r.pick([['鸡', '兔'], ['鹤', '龟'], ['自行车', '小汽车']]);
        const isCar = s === '自行车', u = isCar ? '辆' : '只', part = isCar ? '个轮子' : '条腿';
        return {
          q: `${isCar ? '停车场里' : '笼子里'}${s}的${isCar ? '辆' : '只'}数是${g}的 ${m} 倍，它们一共有 ${L} ${part}。${s}和${g}各有多少${u}？`,
          answer: [num(c, u, s), num(t, u, g)],
          steps: [
            `用「分组打包法」：把 1 ${u}${g}和 ${m} ${u}${s}分成一组`,
            `每一组一共有：4 + 2 × ${m} = ${perGrp}（${part}）`,
            `一共分成了：${L} ÷ ${perGrp} = ${t}（组），所以${g}有 ${t} ${u}`,
            `${s}有：${t} × ${m} = ${c}（${u}）`,
            `检验：${c} × 2 + ${t} × 4 = ${L} ✓`,
          ],
          hint: `把 1 ${u}${g}和 ${m} ${u}${s}看作一组，每组有多少${part}？`,
        };
      }
      // 鸡兔互换只数求原数
      const [c, t] = r.until(() => [r.int(5, 25), r.int(5, 25)], ([a, b]) => Math.abs(a - b) >= 3);
      const L1 = 2 * c + 4 * t, L2 = 2 * t + 4 * c, H = c + t;
      return {
        q: `笼子里关着一些鸡和兔，共有 ${L1} 条腿；如果把鸡和兔的只数互换，就共有 ${L2} 条腿。原来鸡和兔各有多少只？`,
        answer: [num(c, '只', '鸡'), num(t, '只', '兔')],
        steps: [
          `把互换前后的腿数合起来：${L1} + ${L2} = ${L1 + L2}（条）`,
          '每只动物在两次里当了一次鸡、一次兔，合起来贡献 2 + 4 = 6 条腿',
          `鸡和兔的总只数：${L1 + L2} ÷ 6 = ${H}（只）`,
          `再用假设法：假设 ${H} 只全是鸡，共 ${2 * H} 条腿，比 ${L1} 少 ${L1 - 2 * H} 条`,
          `原来兔：${L1 - 2 * H} ÷ 2 = ${t}（只），原来鸡：${H} - ${t} = ${c}（只）`,
        ],
        hint: '把互换前后的腿数加起来，每只动物一共被算了几条腿？',
      };
    },
  },
  {
    id: 'g4b-x-cr-boat-ticket', grade: 4, term: 2, unit: '数学广角——鸡兔同笼', name: '租船买票与空位变式', level: 2, process: true,
    tip: '先理清实际总数（含空位要加、找零要加回），再用假设法；大和尚小和尚可以把每人食量扩大相同倍数去掉分数',
    gen(r) {
      const k = r.int(0, 2);
      if (k === 0) {
        // 租船/租车含空位（先算总座位数 = 人数 + 空位）
        const [g, s] = r.pick([[6, 4], [8, 5], [7, 4], [6, 3]]);
        const n = r.int(8, 22), nb = r.int(2, n - 2), ns = n - nb;
        const seats = g * nb + s * ns, empty = r.int(1, s - 1), P = seats - empty;
        const isBus = r.bool(), bv = isBus ? '大车' : '大船', sv = isBus ? '小车' : '小船', u = isBus ? '辆' : '条';
        return {
          q: `${P} 名师生去春游，共租了${bv}和${sv} ${n} ${u}。${bv}每${u}坐 ${g} 人，${sv}每${u}坐 ${s} 人，大家都上${isBus ? '车' : '船'}后还空出 ${empty} 个座位。${bv}和${sv}各租了几${u}？`,
          answer: [num(nb, u, bv), num(ns, u, sv)],
          steps: [
            `先算这 ${n} ${u}一共能坐多少人（总座位数）：${P} + ${empty} = ${seats}（人）`,
            `假设 ${n} ${u}全是${sv}，能坐 ${n} × ${s} = ${n * s}（人），比总座位数少 ${seats} - ${n * s} = ${seats - n * s}（人）`,
            `每把 1 ${u}${sv}换成${bv}，多坐 ${g} - ${s} = ${g - s}（人）`,
            `${bv}：${seats - n * s} ÷ ${g - s} = ${nb}（${u}），${sv}：${n} - ${nb} = ${ns}（${u}）`,
          ],
          hint: `还空出 ${empty} 个座位，说明这些${isBus ? '车' : '船'}一共有多少个座位？`,
        };
      }
      if (k === 1) {
        // 两种纸币买东西找零，求两种纸币张数
        const name = r.name(), [s, g] = r.pick([[2, 5], [5, 10], [10, 20], [5, 20]]);
        const n = r.int(8, 24), bg = r.int(2, n - 2), sm = n - bg;
        const paid = bg * g + sm * s, chg = r.int(1, Math.min(18, paid - 20)), cost = paid - chg;
        return {
          q: `${name}用 ${s} 元和 ${g} 元的纸币共 ${n} 张，买了一件 ${cost} 元的物品，售货员找回 ${chg} 元。${g} 元和 ${s} 元的纸币各用了几张？`,
          answer: [num(bg, '张', `${g}元`), num(sm, '张', `${s}元`)],
          steps: [
            `先求${name}一共付给售货员多少元：${cost} + ${chg} = ${paid}（元）`,
            `假设 ${n} 张全是 ${s} 元，共 ${n} × ${s} = ${n * s}（元），比实付少 ${paid} - ${n * s} = ${paid - n * s}（元）`,
            `每把 1 张 ${s} 元换成 ${g} 元，多 ${g} - ${s} = ${g - s}（元）`,
            `${g} 元：${paid - n * s} ÷ ${g - s} = ${bg}（张），${s} 元：${n} - ${bg} = ${sm}（张）`,
          ],
          hint: '先算出付出去的总钱数（物品价钱 + 找回的钱）',
        };
      }
      // 大和尚小和尚分馒头（整数倍放大法，零分数！）
      const [a, b] = r.pick([[3, 3], [3, 2], [4, 2], [2, 3], [4, 3]]);
      const big = r.int(8, 35), grpSmall = r.int(8, 35), small = grpSmall * b;
      const N = big + small, M = big * a + grpSmall;
      const bigM = a * b, totM = M * b, diff = totM - N, step = bigM - 1;
      return {
        q: `寺庙里有大和尚和小和尚共 ${N} 人，一共吃了 ${M} 个馒头。大和尚每人吃 ${a} 个，小和尚 ${b} 人合吃 1 个。大和尚和小和尚各有多少人？`,
        answer: [num(big, '人', '大和尚'), num(small, '人', '小和尚')],
        steps: [
          `小和尚 ${b} 人吃 1 个不好算，把每个人的食量都扩大到原来的 ${b} 倍：`,
          `这样小和尚每人吃 1 个，大和尚每人吃 ${a} × ${b} = ${bigM} 个，一共吃 ${M} × ${b} = ${totM} 个`,
          `假设 ${N} 人全是小和尚，只吃 ${N} 个，比 ${totM} 个少了 ${totM} - ${N} = ${diff}（个）`,
          `每把 1 个小和尚换成大和尚，多吃 ${bigM} - 1 = ${step}（个）`,
          `大和尚：${diff} ÷ ${step} = ${big}（人），小和尚：${N} - ${big} = ${small}（人）`,
          `检验：${big} × ${a} + ${small} ÷ ${b} = ${big * a} + ${grpSmall} = ${M}（个）✓`,
        ],
        hint: `把每个人的食量都乘 ${b}，小和尚每人吃 1 个，大和尚每人吃几个？`,
      };
    },
  },
  {
    id: 'g4b-x-cr-penalty', grade: 4, term: 2, unit: '数学广角——鸡兔同笼', name: '得分倒扣与破损倒赔', level: 3, process: true,
    tip: '每错一题（或打碎一箱）不但拿不到奖励还要倒扣，一来一回相差「奖励 + 惩罚」；先去掉不答的题或算出实得总额',
    gen(r) {
      const name = r.name(), k = r.int(0, 2);
      if (k === 0) {
        // 三态竞赛：有 u 题未答得 0 分，其余答对得 a 分、答错扣 b 分
        const [n, u, a, b, w] = r.until(() => {
          const n = r.int(15, 30), u = r.int(2, 5), a = r.pick([4, 5, 6, 8, 10]), b = r.int(1, 4);
          const ansN = n - u, w = r.int(2, Math.floor(ansN / 2) - 1);
          return [n, u, a, b, w];
        }, ([n, u, a, b, w]) => a * (n - u - w) - b * w > 10);
        const ansN = n - u, rt = ansN - w, S = a * rt - b * w;
        return {
          q: `数学竞赛共 ${n} 道题，答对一题得 ${a} 分，答错一题倒扣 ${b} 分，不答得 0 分。${name}有 ${u} 道题没有答，最终得了 ${S} 分。${name}答对了几道题？`,
          answer: [num(rt, '道')],
          steps: [
            `不答的 ${u} 道题得 0 分，先去掉：${name}一共答了 ${n} - ${u} = ${ansN}（道）题`,
            `假设这 ${ansN} 道题全答对，应得 ${ansN} × ${a} = ${ansN * a}（分），比实际多了 ${ansN * a} - ${S} = ${ansN * a - S}（分）`,
            `每答错一题，不但少得 ${a} 分还要倒扣 ${b} 分，一共少 ${a} + ${b} = ${a + b}（分）`,
            `答错：${ansN * a - S} ÷ ${a + b} = ${w}（道），答对：${ansN} - ${w} = ${rt}（道）`,
            `检验：${rt} × ${a} - ${w} × ${b} = ${S}（分）✓`,
          ],
          hint: `先把不答的 ${u} 道题去掉，只看答了的那 ${ansN} 道题`,
        };
      }
      if (k === 1) {
        // 两人竞赛和差 + 倒扣综合
        const [n1, n2] = r.names(2);
        const [n, a, b, w1, w2] = r.until(() => {
          const n = r.pick([15, 20, 25]), a = r.pick([5, 8, 10]), b = r.pick([2, 3, 4]);
          const w1 = r.int(1, 5), w2 = r.int(w1 + 1, Math.min(9, Math.floor(n / 2)));
          return [n, a, b, w1, w2];
        }, ([n, a, b, w1, w2]) => a * (n - w2) - b * w2 > 10);
        const r1 = n - w1, r2 = n - w2, s1 = a * r1 - b * w1, s2 = a * r2 - b * w2;
        const totS = s1 + s2, diffS = s1 - s2;
        const askFirst = r.bool(), targetN = askFirst ? n1 : n2, tS = askFirst ? s1 : s2, tR = askFirst ? r1 : r2, tW = askFirst ? w1 : w2;
        return {
          q: `${n1}和${n2}各做 ${n} 道抢答题，答对一题得 ${a} 分，答错一题倒扣 ${b} 分。两人一共得了 ${totS} 分，${n1}比${n2}多得 ${diffS} 分。${targetN}答对了几道题？`,
          answer: [num(tR, '道')],
          steps: [
            `先用和差问题求${targetN}的得分：${askFirst ? `(${totS} + ${diffS}) ÷ 2 = ${s1}` : `(${totS} - ${diffS}) ÷ 2 = ${s2}`}（分）`,
            `假设${targetN}的 ${n} 道题全答对，得 ${n} × ${a} = ${n * a}（分），比实际多 ${n * a - tS} 分`,
            `每错一题少得 ${a} + ${b} = ${a + b}（分），所以答错 ${n * a - tS} ÷ ${a + b} = ${tW}（道）`,
            `${targetN}答对：${n} - ${tW} = ${tR}（道）`,
          ],
          hint: `先用和差公式求出${targetN}得了多少分，再用假设法求答对几题`,
        };
      }
      // 运输玻璃/花瓶破损倒赔 + 结账余款
      const [n, a, b, broken] = r.until(() => {
        const n = r.pick([50, 80, 100, 120, 150, 200]), a = r.pick([3, 4, 5, 6, 8]), b = r.pick([10, 12, 15, 20, 25]);
        const broken = r.int(2, Math.floor((n * a) / (a + b) * 0.45));
        return [n, a, b, broken];
      }, ([n, a, b, broken]) => broken >= 2 && a * (n - broken) - b * broken > 40);
      const ok = n - broken, pay = a * ok - b * broken;
      const carry = Math.ceil((pay + 30) / 100) * 100, left = carry - pay;
      const item = r.pick(['玻璃花瓶', '陶瓷盘子', '鸡蛋箱', '精密仪器']);
      return {
        q: `运输队帮忙运 ${n} 件${item}，安全运到一件得运费 ${a} 元，损坏一件不但不给运费还要倒赔 ${b} 元。货主带了 ${carry} 元去结账，付完运费后还剩 ${left} 元。运输途中损坏了几件？`,
        answer: [num(broken, '件')],
        steps: [
          `货主实际付出的运费：${carry} - ${left} = ${pay}（元）`,
          `假设 ${n} 件全部安全运到，应得运费：${n} × ${a} = ${n * a}（元）`,
          `实际少了：${n * a} - ${pay} = ${n * a - pay}（元）`,
          `每损坏一件，不但少赚 ${a} 元还要倒赔 ${b} 元，一共少 ${a} + ${b} = ${a + b}（元）`,
          `损坏件数：${n * a - pay} ÷ ${a + b} = ${broken}（件）`,
          `检验：(${n} - ${broken}) × ${a} - ${broken} × ${b} = ${pay}（元）✓`,
        ],
        hint: '先算出运输队实际拿到多少元运费，再想每损坏一件一共少拿多少元',
      };
    },
  },
  {
    id: 'g4b-x-cr-three', grade: 4, term: 2, unit: '数学广角——鸡兔同笼', name: '三者鸡兔同笼合并法', level: 3, process: true,
    tip: '三种事物不好直接假设时，找哪两种有相同的特征（腿数相同或数量相同），先把它们合并成一种，变成普通的鸡兔同笼',
    gen(r) {
      const k = r.int(0, 2);
      if (k === 0) {
        // 蜘蛛(8腿0翅)、蜻蜓(6腿2翅)、蝉(6腿1翅)
        const sp = r.int(2, 10), dr = r.int(2, 12), ci = r.int(2, 12);
        const N = sp + dr + ci, L = 8 * sp + 6 * (dr + ci), W = 2 * dr + ci;
        const dc = dr + ci;
        return {
          q: `蜘蛛有 8 条腿、没有翅膀；蜻蜓有 6 条腿、2 对翅膀；蝉有 6 条腿、1 对翅膀。这三种虫子一共有 ${N} 只，共有 ${L} 条腿和 ${W} 对翅膀。它们各有多少只？`,
          answer: [num(sp, '只', '蜘蛛'), num(dr, '只', '蜻蜓'), num(ci, '只', '蝉')],
          steps: [
            `第一步（合并 6 条腿的蜻蜓和蝉）：假设 ${N} 只全是 6 条腿的虫，共 ${6 * N} 条腿，比 ${L} 条少 ${L - 6 * N} 条`,
            `蜘蛛：${L - 6 * N} ÷ (8 - 6) = ${sp}（只）；蜻蜓和蝉一共：${N} - ${sp} = ${dc}（只）`,
            `第二步（蜘蛛没有翅膀，只看蜻蜓和蝉的 ${W} 对翅膀）：假设 ${dc} 只全是蝉，共 ${dc} 对翅膀，比 ${W} 少 ${W - dc} 对`,
            `蜻蜓：${W - dc} ÷ (2 - 1) = ${dr}（只），蝉：${dc} - ${dr} = ${ci}（只）`,
            `检验：腿 ${sp} × 8 + (${dr} + ${ci}) × 6 = ${L}，翅膀 ${dr} × 2 + ${ci} = ${W} ✓`,
          ],
          hint: '蜻蜓和蝉都是 6 条腿，先把它们合在一起求出蜘蛛有几只',
        };
      }
      if (k === 1) {
        // 三种纸币，其中两种张数相等 → 合并成平均面额！
        const [a, b, c, avgAB] = r.pick([[1, 5, 10, 3], [2, 10, 5, 6], [1, 5, 20, 3], [10, 50, 20, 30]]);
        const sameCnt = r.int(3, 12), cCnt = r.int(3, 14);
        const N = 2 * sameCnt + cCnt, T = (a + b) * sameCnt + c * cCnt;
        const lo = Math.min(avgAB, c), hi = Math.max(avgAB, c);
        const allLo = N * lo, diff = T - allLo, step = hi - lo;
        const hiCnt = diff / step;
        const abTot = avgAB > c ? hiCnt : N - hiCnt;
        const name = r.name();
        return {
          q: `${name}有 ${a} 元、${b} 元和 ${c} 元三种纸币共 ${N} 张，合计 ${T} 元，其中 ${a} 元和 ${b} 元的张数同样多。${c} 元纸币有多少张？${a} 元纸币有多少张？`,
          answer: [num(cCnt, '张', `${c}元`), num(sameCnt, '张', `${a}元`)],
          steps: [
            `因为 ${a} 元和 ${b} 元的张数同样多，把它们配对合并：每 2 张共 ${a + b} 元，平均每张 ${avgAB} 元`,
            `这样就变成了「平均 ${avgAB} 元的纸币」和「${c} 元纸币」两种，共 ${N} 张、${T} 元`,
            `假设 ${N} 张全是较小的 ${lo} 元，共 ${allLo} 元，比实际少 ${T} - ${allLo} = ${diff}（元）`,
            `较贵的（${hi} 元那种）有：${diff} ÷ (${hi} - ${lo}) = ${hiCnt}（张）`,
            `所以 ${c} 元有 ${cCnt} 张，${a} 元和 ${b} 元合起来有 ${abTot} 张，各占一半：${abTot} ÷ 2 = ${sameCnt}（张）`,
          ],
          hint: `${a} 元和 ${b} 元张数一样多，合在一起平均每张多少元？`,
        };
      }
      // 三种动物（两种只数相等合并平均）：鹤(2)+龟(4)→平均3 与 螃蟹(8)，或 兔(4)+蜘蛛(8)→平均6 与 鸡(2)
      if (r.bool()) {
        const pair = r.int(3, 12), crab = r.int(2, 10), N = 2 * pair + crab, L = 2 * pair + 4 * pair + 8 * crab;
        return {
          q: `鹤有 2 条腿，乌龟有 4 条腿，螃蟹有 8 条腿。这三种动物共 ${N} 只，共有 ${L} 条腿，其中鹤和乌龟的只数相等。螃蟹有多少只？鹤有多少只？`,
          answer: [num(crab, '只', '螃蟹'), num(pair, '只', '鹤')],
          steps: [
            '鹤和乌龟只数相等，把 1 只鹤和 1 只乌龟配对合并，每 2 只共 6 条腿，平均每只 3 条腿',
            `假设 ${N} 只全是平均 3 条腿的，共 ${3 * N} 条腿，比 ${L} 少 ${L - 3 * N} 条`,
            `每换 1 只成螃蟹多 8 - 3 = 5 条腿，螃蟹：${L - 3 * N} ÷ 5 = ${crab}（只）`,
            `鹤和乌龟共 ${N} - ${crab} = ${2 * pair}（只），鹤有 ${2 * pair} ÷ 2 = ${pair}（只）`,
          ],
          hint: '鹤（2 条腿）和乌龟（4 条腿）只数相同，合起来平均每只几条腿？',
        };
      }
      const pair = r.int(3, 10), ch = r.int(3, 14), N = 2 * pair + ch, L = 4 * pair + 8 * pair + 2 * ch;
      return {
        q: `鸡有 2 条腿，兔有 4 条腿，蜘蛛有 8 条腿。三种动物共 ${N} 只，共有 ${L} 条腿，其中兔和蜘蛛的只数相等。鸡有多少只？兔有多少只？`,
        answer: [num(ch, '只', '鸡'), num(pair, '只', '兔')],
        steps: [
          '兔和蜘蛛只数相等，把 1 只兔和 1 只蜘蛛合并，平均每只 (4 + 8) ÷ 2 = 6 条腿',
          `假设 ${N} 只全是鸡（2 条腿），共 ${2 * N} 条腿，比 ${L} 少 ${L - 2 * N} 条`,
          `兔和蜘蛛合起来：${L - 2 * N} ÷ (6 - 2) = ${2 * pair}（只），兔有 ${2 * pair} ÷ 2 = ${pair}（只）`,
          `鸡有：${N} - ${2 * pair} = ${ch}（只）`,
        ],
        hint: '兔（4 条腿）和蜘蛛（8 条腿）只数相同，合起来平均每只几条腿？',
      };
    },
  },
  {
    id: 'g4b-x-cr-ancient', grade: 4, term: 2, unit: '数学广角——鸡兔同笼', name: '行程与晴雨天鸡兔题', level: 2, process: true,
    tip: '行程、晴雨天和装货问题，只要知道「总份数」和「总数量」，就能用鸡兔同笼的假设法求解',
    gen(r) {
      const k = r.int(0, 2);
      if (k === 0) {
        // 两种速度分段行程
        const v2 = r.pick([40, 45, 50, 55, 60]), v1 = v2 + r.pick([20, 25, 30, 35, 40]);
        const t1 = r.int(2, 7), t2 = r.int(2, 7), H = t1 + t2, D = v1 * t1 + v2 * t2;
        return {
          q: `一辆汽车一共行驶了 ${H} 小时，全程 ${D} 千米。它在高速公路上每小时行 ${v1} 千米，在普通公路上每小时行 ${v2} 千米。这辆车在高速公路和普通公路上各行驶了多少小时？`,
          answer: [num(t1, '小时', '高速'), num(t2, '小时', '普通路')],
          steps: [
            `假设 ${H} 小时全在普通公路上行驶，共行 ${H} × ${v2} = ${H * v2}（千米）`,
            `比实际少了：${D} - ${H * v2} = ${D - H * v2}（千米）`,
            `每把 1 小时普通公路换成高速公路，多行 ${v1} - ${v2} = ${v1 - v2}（千米）`,
            `高速公路：${D - H * v2} ÷ ${v1 - v2} = ${t1}（小时），普通公路：${H} - ${t1} = ${t2}（小时）`,
          ],
          hint: `假设 ${H} 小时都按每小时 ${v2} 千米行驶，一共行多少千米？`,
        };
      }
      if (k === 1) {
        // 晴天雨天采松果/运货（结合平均数！）
        const [a, b, d, sun, avg] = r.until(() => {
          const b = r.int(8, 15), a = b + r.int(4, 12), d = r.int(6, 14), sun = r.int(2, d - 2);
          const T = a * sun + b * (d - sun);
          return [a, b, d, sun, T / d];
        }, ([, , , , avg]) => Number.isInteger(avg));
        const rain = d - sun, T = avg * d;
        const ctx = r.pick([
          { q: `松鼠妈妈采松果，晴天每天采 ${a} 个，雨天每天采 ${b} 个。它连续 ${d} 天平均每天采 ${avg} 个，这 ${d} 天中晴天和雨天各有几天？`, item: '个松果' },
          { q: `快递员送包裹，晴天每天送 ${a} 件，雨天每天送 ${b} 件。连续 ${d} 天平均每天送 ${avg} 件，这 ${d} 天里晴天和雨天各有几天？`, item: '件包裹' },
        ]);
        return {
          q: ctx.q, answer: [num(sun, '天', '晴天'), num(rain, '天', '雨天')],
          steps: [
            `先用平均数算出 ${d} 天一共的数量：${avg} × ${d} = ${T}`,
            `假设 ${d} 天全是雨天，共 ${d} × ${b} = ${d * b}，比实际少 ${T} - ${d * b} = ${T - d * b}`,
            `每个晴天比雨天多 ${a} - ${b} = ${a - b}`,
            `晴天：${T - d * b} ÷ ${a - b} = ${sun}（天），雨天：${d} - ${sun} = ${rain}（天）`,
          ],
          hint: '先根据「平均每天」和「天数」求出总数，再用假设法',
        };
      }
      // 大小箱装货 + 两步算包装费
      const [g, s] = r.pick([[12, 8], [15, 10], [10, 6], [14, 9]]);
      const nb = r.int(3, 12), ns = r.int(3, 12), n = nb + ns, T = g * nb + s * ns;
      const pb = r.int(4, 8), ps = r.int(2, pb - 1), fee = nb * pb + ns * ps;
      return {
        q: `果农把 ${T} 千克苹果正好装进 ${n} 个纸箱，大箱每箱装 ${g} 千克，小箱每箱装 ${s} 千克。大箱每个 ${pb} 元，小箱每个 ${ps} 元，买这些纸箱一共花了多少元？`,
        answer: [num(fee, '元')],
        steps: [
          `先用假设法求大小箱个数：假设 ${n} 个全是小箱，可装 ${n} × ${s} = ${n * s}（千克），少装 ${T} - ${n * s} = ${T - n * s}（千克）`,
          `大箱：${T - n * s} ÷ (${g} - ${s}) = ${nb}（个），小箱：${n} - ${nb} = ${ns}（个）`,
          `买纸箱总花费：${nb} × ${pb} + ${ns} × ${ps} = ${nb * pb} + ${ns * ps} = ${fee}（元）`,
        ],
        hint: '先用假设法算出大箱和小箱各有多少个，再算总花费',
      };
    },
  },
];

// ================= 拓展：常见应用题 =================
const EXT = [
  {
    id: 'g4b-x-ext-tree-rev', grade: 4, term: 2, unit: '拓展：常见应用题', name: '植树问题逆推与四周', level: 2, process: true,
    tip: '道路两侧种树先除以 2 算出一侧棵数；封闭图形（长方形/正方形四周）棵数 = 段数；从第 a 棵走到第 b 棵有 (b - a) 个间隔',
    gen(r) {
      const k = r.int(0, 3);
      if (k === 0) {
        // 道路两侧种树反推路长
        const d = r.pick([4, 5, 6, 8, 10, 12, 15, 20]), seg = r.int(8, 35), L = d * seg;
        const bothEnd = r.bool(), oneSide = bothEnd ? seg + 1 : seg - 1, total = oneSide * 2;
        const [item, verb, u] = r.pick([['树', '种', '棵'], ['路灯', '装', '盏'], ['彩旗', '插', '面']]);
        return {
          q: `在一条公路的两侧每隔 ${d} 米${verb}一${u}${item}（两端都${bothEnd ? '' : '不'}${verb}），一共${verb}了 ${total} ${u}。这条公路全长多少米？`,
          answer: [num(L, '米')],
          steps: [
            `公路两侧都${verb}，先算一侧${verb}了多少${u}：${total} ÷ 2 = ${oneSide}（${u}）`,
            bothEnd ? `两端都${verb}，段数 = 棵数 - 1 = ${oneSide} - 1 = ${seg}（段）` : `两端都不${verb}，段数 = 棵数 + 1 = ${oneSide} + 1 = ${seg}（段）`,
            `全长 = 间隔 × 段数 = ${d} × ${seg} = ${L}（米）`,
          ],
          hint: '先除以 2 求出一侧种了多少，再看两端种不种算出有几段',
        };
      }
      if (k === 1) {
        // 已知路长和总棵数（一侧或两侧）反推相邻间隔
        const d = r.pick([3, 4, 5, 6, 8, 10, 12, 15]), seg = r.int(10, 40), L = d * seg;
        const twoSide = r.bool(), endMode = r.int(0, 2); // 0两端都种 1一端种 2两端不种
        const oneSide = [seg + 1, seg, seg - 1][endMode], tot = twoSide ? oneSide * 2 : oneSide;
        const endTxt = ['两端都种', '只在一端种', '两端都不种'][endMode];
        return {
          q: `在一条长 ${L} 米的小路${twoSide ? '两旁' : '一旁'}等距离种树（${endTxt}），一共种了 ${tot} 棵。相邻两棵树之间相距多少米？`,
          answer: [num(d, '米')],
          steps: [
            ...(twoSide ? [`先算一旁种了多少棵：${tot} ÷ 2 = ${oneSide}（棵）`] : []),
            `因为${endTxt}，段数 = ${endMode === 0 ? `${oneSide} - 1` : endMode === 1 ? `${oneSide}` : `${oneSide} + 1`} = ${seg}（段）`,
            `相邻两棵树的间隔：${L} ÷ ${seg} = ${d}（米）`,
          ],
          hint: '先算出单侧一共分成了几段，再用总长除以段数',
        };
      }
      if (k === 2) {
        // 长方形 / 正方形四周植树（四个角都要种）
        const d = r.pick([2, 3, 4, 5, 6, 8, 10]);
        const isSq = r.bool();
        if (isSq) {
          const side = d * r.int(4, 15), P = side * 4, ans = P / d;
          return {
            q: `在一个边长是 ${side} 米的正方形花坛四周每隔 ${d} 米摆一盆花（四个角都要摆），一共要摆多少盆花？`,
            answer: [num(ans, '盆')],
            steps: [
              `正方形四周是封闭图形，盆数 = 周长 ÷ 间隔`,
              `周长 = ${side} × 4 = ${P}（米）`,
              `盆数 = ${P} ÷ ${d} = ${ans}（盆）`,
              `⚠️ 易错：不能每边算 ${side / d + 1} 盆再乘 4，那样四个角被重复算了 4 盆`,
            ],
            hint: '正方形四周是首尾相接的一圈，直接用周长除以间隔',
          };
        }
        const wN = r.int(3, 9), lN = r.int(wN + 2, 14), L = d * lN, W = d * wN, P = 2 * (L + W), ans = P / d;
        return {
          q: `一个长方形操场长 ${L} 米、宽 ${W} 米，要在操场四周每隔 ${d} 米插一面彩旗（四个角都要插），一共需要多少面彩旗？`,
          answer: [num(ans, '面')],
          steps: [
            `长方形四周是封闭图形，旗数 = 段数 = 周长 ÷ 间隔`,
            `操场周长 = (${L} + ${W}) × 2 = ${P}（米）`,
            `彩旗数 = ${P} ÷ ${d} = ${ans}（面）`,
          ],
          hint: '先算长方形的周长，封闭图形里棵数等于段数',
        };
      }
      // 从第 1 棵走到第 a 棵用了 T 分钟，问继续走到第 b 棵还要多少分钟（或一共）
      const name = r.name(), a = r.int(5, 12), per = r.int(2, 6), T = (a - 1) * per, b = r.int(a + 4, a + 15);
      const askMore = r.bool(), segMore = b - a, ans = askMore ? segMore * per : (b - 1) * per;
      return {
        q: `公路一边等距离栽着一排树。${name}从第 1 棵树走到第 ${a} 棵树用了 ${T} 分钟，照这样的速度，他${askMore ? `继续从第 ${a} 棵树走到第 ${b} 棵树还要` : `从第 1 棵树走到第 ${b} 棵树一共要`}多少分钟？`,
        answer: [num(ans, '分钟')],
        steps: [
          `从第 1 棵树到第 ${a} 棵树，中间有 ${a} - 1 = ${a - 1}（个）间隔`,
          `走 1 个间隔用时：${T} ÷ ${a - 1} = ${per}（分钟）`,
          askMore ? `从第 ${a} 棵树到第 ${b} 棵树还有 ${b} - ${a} = ${segMore}（个）间隔，还要 ${per} × ${segMore} = ${ans}（分钟）` : `从第 1 棵树到第 ${b} 棵树有 ${b} - 1 = ${b - 1}（个）间隔，一共要 ${per} × ${b - 1} = ${ans}（分钟）`,
        ],
        hint: `从第 1 棵树到第 ${a} 棵树，走过了几个间隔？`,
      };
    },
  },
  {
    id: 'g4b-x-ext-stairs-clock', grade: 4, term: 2, unit: '拓展：常见应用题', name: '爬楼梯锯木头敲钟进阶', level: 2, process: true,
    tip: '从 a 楼走到 b 楼只走了 (b - a) 层；锯成 n 段锯 (n - 1) 次，如果每锯一次休息一下，最后一次锯完不用休息，只休息 (n - 2) 次',
    gen(r) {
      const name = r.name(), k = r.int(0, 3);
      if (k === 0) {
        // 非 1 楼出发的爬楼梯
        const a = r.int(2, 5), b = r.int(a + 2, a + 5), c = r.int(b + 3, b + 8);
        const per = r.int(10, 24), T = (b - a) * per, ans = (c - b) * per;
        return {
          q: `${name}从 ${a} 楼走到 ${b} 楼用了 ${T} 秒。照这样的速度，他继续从 ${b} 楼走到 ${c} 楼还要多少秒？`,
          answer: [num(ans, '秒')],
          steps: [
            `从 ${a} 楼到 ${b} 楼，爬了 ${b} - ${a} = ${b - a}（层）楼梯`,
            `爬 1 层楼梯用时：${T} ÷ ${b - a} = ${per}（秒）`,
            `从 ${b} 楼继续走到 ${c} 楼，还要爬 ${c} - ${b} = ${c - b}（层）`,
            `还要用时：${per} × ${c - b} = ${ans}（秒）`,
          ],
          hint: `从 ${a} 楼到 ${b} 楼爬了几层楼梯？别直接除以 ${b}`,
        };
      }
      if (k === 1) {
        // 锯木头 + 休息时间（最后一次锯完不用休息！）
        const n = r.int(4, 10), t1 = r.int(3, 8), t2 = r.int(1, 4);
        const cuts = n - 1, rests = n - 2, ans = cuts * t1 + rests * t2;
        return {
          q: `木工师傅把一根长木头锯成 ${n} 段，每锯一次需要 ${t1} 分钟，每锯完一次要休息 ${t2} 分钟。把这根木头全部锯完一共需要多少分钟？`,
          answer: [num(ans, '分钟')],
          steps: [
            `把木头锯成 ${n} 段，需要锯 ${n} - 1 = ${cuts}（次）`,
            `⚠️ 关键：最后一次锯完木头已经全部锯好了，不需要再休息！所以只休息了 ${cuts} - 1 = ${rests}（次）`,
            `锯木头用时：${t1} × ${cuts} = ${t1 * cuts}（分钟），休息用时：${t2} × ${rests} = ${t2 * rests}（分钟）`,
            `一共需要：${t1 * cuts} + ${t2 * rests} = ${ans}（分钟）`,
          ],
          hint: `锯成 ${n} 段要锯几次？最后一次锯完后还要休息吗？`,
        };
      }
      if (k === 2) {
        // 敲钟反推点数
        const a = r.int(3, 6), gap = r.int(2, 5), T = (a - 1) * gap, b = r.int(a + 2, 12), T2 = (b - 1) * gap;
        return {
          q: `大厅的挂钟 ${a} 时敲 ${a} 下，用了 ${T} 秒敲完。如果挂钟整点报时用了 ${T2} 秒敲完，这时是几时？`,
          answer: [num(b, '时')],
          steps: [
            `敲 ${a} 下中间有 ${a} - 1 = ${a - 1}（个）时间间隔`,
            `每个间隔的时间：${T} ÷ ${a - 1} = ${gap}（秒）`,
            `用时 ${T2} 秒说明共有 ${T2} ÷ ${gap} = ${b - 1}（个）间隔`,
            `敲的下数 = 间隔数 + 1 = ${b - 1} + 1 = ${b}（下），所以这时是 ${b} 时`,
          ],
          hint: '先算出每个间隔几秒，再用总秒数求出有几个间隔，最后加 1 得下数',
        };
      }
      // 柳树之间插桃树
      const d = r.pick([5, 6, 8, 10, 12]), seg = r.int(8, 25), L = d * seg, perGap = r.int(2, 4);
      const peach = seg * perGap, willow = seg + 1;
      const askAll = r.bool();
      return {
        q: `在一条长 ${L} 米的河堤一侧每隔 ${d} 米种一棵柳树（两端都种），然后在相邻两棵柳树之间再种 ${perGap} 棵桃树。一共种了多少棵${askAll ? '树' : '桃树'}？`,
        answer: [num(askAll ? peach + willow : peach, '棵')],
        steps: [
          `柳树把河堤分成的段数（间隔数）：${L} ÷ ${d} = ${seg}（段）`,
          `每相邻两棵柳树之间种 ${perGap} 棵桃树，桃树一共：${seg} × ${perGap} = ${peach}（棵）`,
          ...(askAll ? [`两端都种柳树，柳树有 ${seg} + 1 = ${willow}（棵）`, `两种树一共：${willow} + ${peach} = ${willow + peach}（棵）`] : [`答：一共种了 ${peach} 棵桃树。`]),
        ],
        hint: '先求相邻两棵柳树之间一共有多少个间隔',
      };
    },
  },
  {
    id: 'g4b-x-ext-sumdiff-pro', grade: 4, term: 2, unit: '拓展：常见应用题', name: '暗差暗和与移多补少', level: 2, process: true,
    tip: '移多补少里，甲给乙 t 后一样多，说明原来甲比乙多 2 × t；长方形周长除以 2 才是「长 + 宽」的和',
    gen(r) {
      const [n1, n2] = r.names(2), k = r.int(0, 2);
      if (k === 0) {
        // 移多补少后仍差 r（暗差 = 2t + r 或 2t - r）
        const t = r.int(4, 15), still = r.bool(), rem = r.int(2, 2 * t - 2);
        const diff = still ? 2 * t + rem : 2 * t - rem;
        const b = r.int(18, 60), a = b + diff, S = a + b;
        return {
          q: `${n1}和${n2}一共有 ${S} 张卡片。如果${n1}给${n2} ${t} 张，${still ? `${n1}还比${n2}多 ${rem} 张` : `${n2}反而比${n1}多 ${rem} 张`}。原来${n1}和${n2}各有多少张卡片？`,
          answer: [num(a, '张', n1), num(b, '张', n2)],
          steps: [
            `${n1}给${n2} ${t} 张，${n1}少 ${t}、${n2}多 ${t}，两人的差减少了 ${t} × 2 = ${2 * t}（张）`,
            still ? `给完后${n1}还多 ${rem} 张，说明原来${n1}比${n2}多 ${2 * t} + ${rem} = ${diff}（张）` : `给完后${n2}反而多 ${rem} 张，说明给多了，原来${n1}比${n2}多 ${2 * t} - ${rem} = ${diff}（张）`,
            `用和差公式：${n1}原来有 (${S} + ${diff}) ÷ 2 = ${a}（张），${n2}原来有 ${S} - ${a} = ${b}（张）`,
            `检验：${a} - ${t} = ${a - t}，${b} + ${t} = ${b + t} ✓`,
          ],
          hint: `${n1}给${n2} ${t} 张后，两人相差的张数变化了多少？先求原来相差多少张`,
        };
      }
      if (k === 1) {
        // 长方形周长（暗和）+ 长宽差 → 求面积
        const w = r.int(8, 28), d = r.int(4, 18), l = w + d, half = l + w, P = 2 * half, area = l * w;
        return {
          q: `一个长方形的周长是 ${P} 厘米，长比宽多 ${d} 厘米。这个长方形的面积是多少平方厘米？`,
          answer: [num(area, '平方厘米')],
          steps: [
            `周长是 2 个「长 + 宽」，先求出长与宽的和：${P} ÷ 2 = ${half}（厘米）`,
            `用和差公式求长和宽：长 = (${half} + ${d}) ÷ 2 = ${l}（厘米），宽 = ${l} - ${d} = ${w}（厘米）`,
            `面积 = ${l} × ${w} = ${area}（平方厘米）`,
          ],
          hint: '先用周长除以 2 得到长与宽的和，再用和差公式求出长和宽',
        };
      }
      // 两根绳子共长 S，分别剪去 a 和 b 后同样长
      const rem = r.int(12, 45), [a, b] = r.until(() => [r.int(6, 30), r.int(6, 30)], ([x, y]) => Math.abs(x - y) >= 4);
      const L1 = rem + a, L2 = rem + b, S = L1 + L2;
      return {
        q: `两根绳子一共长 ${S} 米。第一根剪去 ${a} 米、第二根剪去 ${b} 米后，两根剩下的部分同样长。第一根和第二根绳子原来各长多少米？`,
        answer: [num(L1, '米', '第一根'), num(L2, '米', '第二根')],
        steps: [
          `方法一（先算剩下的总长）：两根一共剪去 ${a} + ${b} = ${a + b}（米），还剩 ${S} - ${a + b} = ${2 * rem}（米）`,
          `剩下的两段一样长，每段剩：${2 * rem} ÷ 2 = ${rem}（米）`,
          `原来第一根：${rem} + ${a} = ${L1}（米），原来第二根：${rem} + ${b} = ${L2}（米）`,
          `检验：${L1} + ${L2} = ${S}，${L1} - ${a} = ${L2} - ${b} = ${rem} ✓`,
        ],
        hint: '把两根一共剪去的长度减掉，剩下的两段一样长',
      };
    },
  },
  {
    id: 'g4b-x-ext-times-pro', grade: 4, term: 2, unit: '拓展：常见应用题', name: '和倍差倍多步变式', level: 3, process: true,
    tip: '几倍多几就先减掉多的，几倍少几就先补上少的；互相给东西「总和不变」，同时减去同样多「差不变」',
    gen(r) {
      const [n1, n2] = r.names(2), k = r.int(0, 2);
      if (k === 0) {
        // 非整倍数和倍 / 差倍（几倍多几、几倍少几）
        const isSum = r.bool(), more = r.bool();
        const m = r.int(2, 5), b = r.int(12, 45), rem = r.int(3, Math.min(18, b - 2));
        const a = more ? m * b + rem : m * b - rem;
        if (isSum) {
          const S = a + b, adj = more ? S - rem : S + rem;
          return {
            q: `书架上、下两层一共有 ${S} 本书，上层的本数比下层的 ${m} 倍${more ? '多' : '少'} ${rem} 本。上层和下层各有多少本书？`,
            answer: [num(a, '本', '上层'), num(b, '本', '下层')],
            steps: [
              `把下层看作 1 份，如果把上层${more ? `去掉多出的 ${rem} 本` : `补上少的 ${rem} 本`}，上层正好是下层的 ${m} 倍`,
              `这时两层总数变成：${S} ${more ? '-' : '+'} ${rem} = ${adj}（本），正好是 1 + ${m} = ${m + 1} 份`,
              `下层：${adj} ÷ ${m + 1} = ${b}（本），上层：${S} - ${b} = ${a}（本）`,
              `检验：${b} × ${m} ${more ? '+' : '-'} ${rem} = ${a}，${a} + ${b} = ${S} ✓`,
            ],
            hint: `把上层${more ? '多出的减掉' : '少的补上'}，就能变成整倍数了`,
          };
        }
        const D = a - b, adj = more ? D - rem : D + rem;
        return {
          q: `果园里苹果树比梨树多 ${D} 棵，苹果树的棵数比梨树的 ${m} 倍${more ? '多' : '少'} ${rem} 棵。苹果树和梨树各有多少棵？`,
          answer: [num(a, '棵', '苹果树'), num(b, '棵', '梨树')],
          steps: [
            `如果把苹果树${more ? `去掉多出的 ${rem} 棵` : `补上少的 ${rem} 棵`}，苹果树正好是梨树的 ${m} 倍`,
            `这时苹果树比梨树多：${D} ${more ? '-' : '+'} ${rem} = ${adj}（棵），正好是 ${m} - 1 = ${m - 1} 倍`,
            `梨树：${adj} ÷ ${m - 1} = ${b}（棵），苹果树：${b} + ${D} = ${a}（棵）`,
            `检验：${b} × ${m} ${more ? '+' : '-'} ${rem} = ${a}，${a} - ${b} = ${D} ✓`,
          ],
          hint: `把苹果树${more ? '多出的减掉' : '少的补上'}，差变成梨树的几倍？`,
        };
      }
      if (k === 1) {
        // 先给后比（和不变！）
        const m = r.int(2, 5), afterA = r.int(12, 36), afterB = m * afterA, S = afterA + afterB;
        const t = r.int(5, Math.min(25, afterB - 5)), origA = afterA + t, origB = afterB - t;
        return {
          q: `${n1}和${n2}一共有 ${S} 本故事书。如果${n1}给${n2} ${t} 本，那么${n2}的本数正好是${n1}的 ${m} 倍。原来${n1}和${n2}各有多少本？`,
          answer: [num(origA, '本', n1), num(origB, '本', n2)],
          steps: [
            `两人互相给书，总本数始终不变，还是 ${S} 本`,
            `给完后，${n2}是${n1}的 ${m} 倍，合起来是 1 + ${m} = ${m + 1} 份`,
            `给完后${n1}有：${S} ÷ ${m + 1} = ${afterA}（本），${n2}有：${afterA} × ${m} = ${afterB}（本）`,
            `倒推回去：${n1}原来有 ${afterA} + ${t} = ${origA}（本），${n2}原来有 ${afterB} - ${t} = ${origB}（本）`,
            `检验：${origA} - ${t} = ${afterA}，${origB} + ${t} = ${afterB}，${afterB} ÷ ${afterA} = ${m} ✓`,
          ],
          hint: '给来给去，两人的总本数变了吗？先求给完后各有几本，再倒推',
        };
      }
      // 同减同长（差不变！）
      const m = r.int(2, 5), remB = r.int(6, 22), remA = m * remB, cut = r.int(5, 25);
      const A = remA + cut, B = remB + cut, D = A - B;
      return {
        q: `两根电线，第一根长 ${A} 米，第二根长 ${B} 米。两根电线同时剪去同样长的一段后，第一根剩下的长度是第二根剩下的 ${m} 倍。每根电线剪去了多少米？`,
        answer: [num(cut, '米')],
        steps: [
          `两根剪去同样长的一段，剩下的长度差不变：${A} - ${B} = ${D}（米）`,
          `剩下的第一根是第二根的 ${m} 倍，多出 ${m} - 1 = ${m - 1} 倍，正好是 ${D} 米`,
          `第二根剩下：${D} ÷ ${m - 1} = ${remB}（米）`,
          `剪去的长度：${B} - ${remB} = ${cut}（米）`,
          `检验：(${A} - ${cut}) ÷ (${B} - ${cut}) = ${remA} ÷ ${remB} = ${m} ✓`,
        ],
        hint: '两根剪去同样长，什么量始终不变？',
      };
    },
  },
  {
    id: 'g4b-x-ext-three-rel', grade: 4, term: 2, unit: '拓展：常见应用题', name: '三人数量关系综合', level: 3, process: true,
    tip: '三个量的和倍或和差问题，先选中间量（或最小量）作「1 份标准」，把另外两个量都用它表示出来',
    gen(r) {
      const [n1, n2, n3] = r.names(3), k = r.int(0, 2);
      if (k === 0) {
        // 三人连环倍数：甲是乙的 k1 倍，丙是甲的 k2 倍（丙 = k1*k2 份）
        const k1 = r.int(2, 3), k2 = r.int(2, 3), b = r.int(8, 28), a = k1 * b, c = k2 * a;
        const totParts = 1 + k1 + k1 * k2, S = a + b + c;
        return {
          q: `${n1}、${n2}、${n3}三人一共折了 ${S} 颗星星。${n1}折的是${n2}的 ${k1} 倍，${n3}折的是${n1}的 ${k2} 倍。三人各折了多少颗？`,
          answer: [num(a, '颗', n1), num(b, '颗', n2), num(c, '颗', n3)],
          steps: [
            `把最少的${n2}看作 1 份：${n1}是 ${k1} 份，${n3}是${n1}的 ${k2} 倍，即 ${k1} × ${k2} = ${k1 * k2} 份`,
            `三人合起来一共：1 + ${k1} + ${k1 * k2} = ${totParts} 份`,
            `${n2}：${S} ÷ ${totParts} = ${b}（颗），${n1}：${b} × ${k1} = ${a}（颗），${n3}：${a} × ${k2} = ${c}（颗）`,
            `检验：${a} + ${b} + ${c} = ${S} ✓`,
          ],
          hint: `把${n2}看作 1 份，${n1}和${n3}分别是几份？`,
        };
      }
      if (k === 1) {
        // 三人多几少几：甲比乙多 a，丙比乙少 b，三人共 S
        const y = r.int(20, 60), d1 = r.int(5, 18), d2 = r.int(4, Math.min(16, y - 6));
        const x = y + d1, z = y - d2, S = x + y + z, adj = S - d1 + d2;
        return {
          q: `三个班一共捐书 ${S} 本。一班比二班多捐 ${d1} 本，三班比二班少捐 ${d2} 本。一班、二班、三班各捐了多少本？`,
          answer: [num(x, '本', '一班'), num(y, '本', '二班'), num(z, '本', '三班')],
          steps: [
            '以二班为标准：把一班多捐的去掉、三班少捐的补上，三个班就都和二班一样多',
            `调整后的总数：${S} - ${d1} + ${d2} = ${adj}（本）`,
            `二班：${adj} ÷ 3 = ${y}（本），一班：${y} + ${d1} = ${x}（本），三班：${y} - ${d2} = ${z}（本）`,
            `检验：${x} + ${y} + ${z} = ${S} ✓`,
          ],
          hint: '以二班为标准，把一班和三班都调成和二班同样多',
        };
      }
      // 三人混合：甲比乙的 m 倍多 r，丙是乙的 p 倍，共 S
      const m = r.int(2, 4), p = r.int(2, 3), y = r.int(10, 32), rem = r.int(4, 20);
      const x = m * y + rem, z = p * y, S = x + y + z, parts = 1 + m + p;
      return {
        q: `${n1}、${n2}、${n3}三人共有积分 ${S} 分。${n1}比${n2}的 ${m} 倍多 ${rem} 分，${n3}是${n2}的 ${p} 倍。${n2}和${n1}各有多少分？`,
        answer: [num(y, '分', n2), num(x, '分', n1)],
        steps: [
          `把${n2}看作 1 份，${n3}是 ${p} 份；把${n1}多出的 ${rem} 分先减掉，${n1}就是 ${m} 份`,
          `减掉 ${rem} 分后总分是 ${S} - ${rem} = ${S - rem}（分），共 1 + ${m} + ${p} = ${parts} 份`,
          `${n2}：${S - rem} ÷ ${parts} = ${y}（分）`,
          `${n1}：${y} × ${m} + ${rem} = ${x}（分）（${n3}是 ${z} 分）`,
        ],
        hint: `先减掉${n1}多出的 ${rem} 分，看看剩下的是${n2}的几倍`,
      };
    },
  },
  {
    id: 'g4b-x-ext-age-pro', grade: 4, term: 2, unit: '拓展：常见应用题', name: '年龄问题综合进阶', level: 3, process: true,
    tip: '每过 1 年每个人都长 1 岁，n 个人年龄和就增加 n 岁；先算清「成倍数那一年」的年龄和或年龄差，再推回今年',
    gen(r) {
      const name = r.name(), k = r.int(0, 3);
      if (k === 0) {
        // 今年父子年龄和是 S，y 年后（或 y 年前）爸爸是儿子的 m 倍，求今年各几岁
        const later = r.bool(), m = r.int(3, 5), y = r.int(2, 6);
        const childAt = r.int(later ? 8 : 5, later ? 15 : 11), dadAt = m * childAt;
        const cNow = later ? childAt - y : childAt + y, dNow = later ? dadAt - y : dadAt + y;
        if (cNow < 2 || dNow - cNow < 20 || dNow - cNow > 40) return this.gen(r);
        const sNow = cNow + dNow, sAt = childAt + dadAt;
        return {
          q: `今年爸爸和${name}的年龄和是 ${sNow} 岁，${y} 年${later ? '后' : '前'}爸爸的年龄正好是${name}的 ${m} 倍。今年爸爸和${name}各多少岁？`,
          answer: [num(dNow, '岁', '爸爸'), num(cNow, '岁', name)],
          steps: [
            `${y} 年${later ? '后' : '前'}两人的年龄和：${sNow} ${later ? '+' : '-'} ${y} × 2 = ${sAt}（岁）（每人都${later ? '长' : '小'}了 ${y} 岁）`,
            `那时爸爸是${name}的 ${m} 倍，合起来是 1 + ${m} = ${m + 1} 份`,
            `那时${name}：${sAt} ÷ ${m + 1} = ${childAt}（岁），爸爸：${childAt} × ${m} = ${dadAt}（岁）`,
            `推回今年：${name} ${childAt} ${later ? '-' : '+'} ${y} = ${cNow}（岁），爸爸 ${dadAt} ${later ? '-' : '+'} ${y} = ${dNow}（岁）`,
          ],
          hint: `先算出 ${y} 年${later ? '后' : '前'}两人的年龄和（注意两个人都变了 ${y} 岁）`,
        };
      }
      if (k === 1) {
        // y 年前妈妈是女儿的 m 倍，妈妈比女儿大 D 岁，求今年各几岁
        const m = r.int(4, 6), y = r.int(2, 6), cAt = r.int(4, 9), mAt = m * cAt, D = mAt - cAt;
        if (D < 22 || D > 38) return this.gen(r);
        const cNow = cAt + y, mNow = mAt + y;
        return {
          q: `妈妈比${name}大 ${D} 岁，${y} 年前妈妈的年龄正好是${name}的 ${m} 倍。今年妈妈和${name}各多少岁？`,
          answer: [num(mNow, '岁', '妈妈'), num(cNow, '岁', name)],
          steps: [
            `两个人的年龄差永远不变，${y} 年前妈妈也比${name}大 ${D} 岁`,
            `${y} 年前妈妈是${name}的 ${m} 倍，多出 ${m} - 1 = ${m - 1} 倍，正好是 ${D} 岁`,
            `${y} 年前${name}：${D} ÷ ${m - 1} = ${cAt}（岁），妈妈：${cAt} × ${m} = ${mAt}（岁）`,
            `推回今年：${name} ${cAt} + ${y} = ${cNow}（岁），妈妈 ${mAt} + ${y} = ${mNow}（岁）`,
          ],
          hint: `年龄差永远不变：${y} 年前妈妈也比${name}大 ${D} 岁`,
        };
      }
      if (k === 2) {
        // 1 人 vs 2 人年龄和（爸爸与兄弟俩相等，或爷爷是兄弟俩年龄和的 2 倍）
        if (r.bool()) {
          const [b2, b1, y, F] = r.until(() => {
            const b2 = r.int(5, 11), b1 = b2 + r.int(2, 5), y = r.int(12, 24), F = b1 + b2 + y;
            return [b2, b1, y, F];
          }, ([, , , F]) => F >= 33 && F <= 48);
          const s = b1 + b2;
          return {
            q: `今年爸爸 ${F} 岁，哥哥 ${b1} 岁，弟弟 ${b2} 岁。再过几年，爸爸的年龄正好等于哥哥和弟弟的年龄之和？`,
            answer: [num(y, '年')],
            steps: [
              `今年兄弟俩年龄之和：${b1} + ${b2} = ${s}（岁），爸爸比兄弟俩的年龄和大 ${F} - ${s} = ${y}（岁）`,
              '每过 1 年，爸爸长 1 岁，哥哥和弟弟合起来长 2 岁，所以兄弟俩的年龄和每年比爸爸多追上 2 - 1 = 1 岁',
              `追上相差的 ${y} 岁需要：${y} ÷ 1 = ${y}（年）`,
              `检验：${y} 年后爸爸 ${F + y} 岁，兄弟俩合起来 ${b1 + y} + ${b2 + y} = ${s + 2 * y} 岁 ✓`,
            ],
            hint: '每过 1 年，爸爸长 1 岁，哥哥和弟弟的年龄和一共长几岁？',
          };
        }
        const [b2, b1, y, G] = r.until(() => {
          const b2 = r.int(5, 10), b1 = b2 + r.int(2, 5), y = r.int(6, 14), G = 2 * (b1 + b2) + 3 * y;
          return [b2, b1, y, G];
        }, ([, , , G]) => G >= 58 && G <= 78);
        const s = b1 + b2, diff = G - 2 * s;
        return {
          q: `今年爷爷 ${G} 岁，哥哥 ${b1} 岁，弟弟 ${b2} 岁。再过几年，爷爷的年龄正好是哥哥和弟弟年龄之和的 2 倍？`,
          answer: [num(y, '年')],
          steps: [
            `今年兄弟俩年龄和是 ${b1} + ${b2} = ${s}（岁），它的 2 倍是 ${2 * s} 岁，爷爷比它大 ${G} - ${2 * s} = ${diff}（岁）`,
            '每过 1 年，爷爷长 1 岁；兄弟俩年龄和长 2 岁，它的 2 倍就长 2 × 2 = 4 岁',
            `所以每过 1 年，差距缩小 4 - 1 = 3 岁`,
            `需要：${diff} ÷ 3 = ${y}（年）`,
            `检验：${y} 年后爷爷 ${G + y} 岁，兄弟俩年龄和 ${s + 2 * y} 岁，${G + y} ÷ ${s + 2 * y} = 2 ✓`,
          ],
          hint: '每过 1 年，爷爷长 1 岁，兄弟俩年龄和的 2 倍长几岁？',
        };
      }
      // 一家三口年龄和（y 年前三人年龄和 S0 → 今年三人年龄和 S0 + 3y，已知今年孩子 c 岁、爸比妈大 d 岁，求爸爸今年几岁）
      const y = r.int(3, 6), cNow = r.int(y + 2, y + 8), d = r.int(2, 6);
      const mNow = r.int(32, 42), fNow = mNow + d, sNow = fNow + mNow + cNow, s0 = sNow - 3 * y;
      return {
        q: `${y} 年前，爸爸、妈妈和${name}三人的年龄和是 ${s0} 岁。今年${name} ${cNow} 岁，爸爸比妈妈大 ${d} 岁。今年爸爸和妈妈各多少岁？`,
        answer: [num(fNow, '岁', '爸爸'), num(mNow, '岁', '妈妈')],
        steps: [
          `从 ${y} 年前到今年，三个人每人都长了 ${y} 岁，年龄和增加了 ${y} × 3 = ${3 * y}（岁）`,
          `今年三人的年龄和：${s0} + ${3 * y} = ${sNow}（岁）`,
          `减去今年${name}的年龄，得到爸爸和妈妈的年龄和：${sNow} - ${cNow} = ${fNow + mNow}（岁）`,
          `用和差公式：爸爸 = (${fNow + mNow} + ${d}) ÷ 2 = ${fNow}（岁），妈妈 = ${fNow} - ${d} = ${mNow}（岁）`,
        ],
        hint: `过 ${y} 年，一家三口的年龄和一共增加了多少岁？（别只加 1 个或 2 个 ${y}）`,
      };
    },
  },
];

export default [...OPS4, ...LAWS, ...DEC_MEAN, ...DEC_OPS, ...TRI, ...MOVE, ...AVG, ...CHICK_RAB, ...EXT];
