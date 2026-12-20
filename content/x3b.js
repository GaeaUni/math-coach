// 三年级下册提高 / 拓展题（x3b）：单元名和 g3.js 下册一致，归到同一单元里显示。
// 每个题型都比基础题多一步：逆向推、多步、找规律、最大最小、有序枚举、条件藏在题干里。
import { fig, fmt, fix, decimals, vAdd, vSub, vMul, vDiv } from '../js/lib.js';

// ===== 小工具 =====
const uniq = (a) => [...new Set(a)];
/** 数字答案（自动 fix） */
function num(value, unit, label) {
  const a = { kind: 'num', value: fix(value) };
  if (unit) a.unit = unit;
  if (label) a.label = label;
  return a;
}
/** 选择题：答案 + 干扰项（去重、去掉和答案相同的），取 n 个后打乱 */
function choice(r, value, wrongs, n = 4) {
  value = String(value);
  const ws = uniq(wrongs.map(String)).filter((w) => w !== value);
  return { kind: 'choice', options: r.shuffle([value, ...r.sample(ws, n - 1)]), value };
}
/** 选项顺序固定的选择题（方向、星期、> < =、够 / 不够） */
const fixed = (options, value) => ({ kind: 'choice', options, value });
const sum = (a) => a.reduce((x, y) => x + y, 0);
const C = fig.colors;
const SHADE = '#ffc861';
const CN = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];
const hm = (h, m) => `${h}:${String(m).padStart(2, '0')}`;

/** 多边形（真实单位坐标，y 向上）；边上的字按边的朝向贴在外侧 */
function shape(pts, { edgeLabels = [], dashed = [], W = 420, H = 260, padX = 76, padY = 34, fill = C.fill, extra = '' } = {}) {
  const all = [...pts, ...dashed.flat()];
  const xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const k = Math.min((W - 2 * padX) / (maxX - minX || 1), (H - 2 * padY) / (maxY - minY || 1));
  const ox = (W - (maxX - minX) * k) / 2, oy = (H - (maxY - minY) * k) / 2;
  const f = ([x, y]) => [ox + (x - minX) * k, H - (oy + (y - minY) * k)];
  let area = 0;
  pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
  let s = `<polygon points="${pts.map(f).map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="${fill}" stroke="${C.line}" stroke-width="3" stroke-linejoin="round"/>`;
  for (const [a, b] of dashed) { const [x1, y1] = f(a), [x2, y2] = f(b); s += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${C.dash}" stroke-width="2" stroke-dasharray="6 5"/>`; }
  pts.forEach((p, i) => {
    const lab = edgeLabels[i];
    if (!lab) return;
    const q = pts[(i + 1) % pts.length];
    let nx = q[1] - p[1], ny = p[0] - q[0];
    if (area < 0) { nx = -nx; ny = -ny; }
    const len = Math.hypot(nx, ny) || 1;
    nx /= len; ny /= len;
    const [mx, my] = f([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]);
    s += Math.abs(nx) > Math.abs(ny) ? fig.text(mx + nx * 8, my, lab, { anchor: nx > 0 ? 'start' : 'end' }) : fig.text(mx, my - ny * 16, lab);
  });
  return fig.raw(W, H, s + (typeof extra === 'function' ? extra(f) : extra));
}

/** 统计表：head 第一行（含左上角），rows 每行 [名称, 数...]；'?' 的格子标成橙色 */
function tableFig(title, head, rows) {
  const w0 = 120, w = 90, h = 40, cols = head.length, W = w0 + (cols - 1) * w + 20, top = 40;
  let s = fig.text(W / 2, 20, title, { size: 17, weight: 'bold' });
  [head, ...rows].forEach((row, i) => {
    row.forEach((cell, j) => {
      const x = 10 + (j ? w0 + (j - 1) * w : 0), y = top + i * h, cw = j ? w : w0, ask = i > 0 && j > 0 && ['?', 'A', 'B'].includes(cell);
      s += `<rect x="${x}" y="${y}" width="${cw}" height="${h}" fill="${ask ? SHADE : i === 0 || j === 0 ? C.fill : '#fff'}" stroke="${C.line}" stroke-width="1.5"/>`;
      s += fig.text(x + cw / 2, y + h / 2 + 1, String(cell), { size: 16, weight: i === 0 || ask ? 'bold' : 'normal' });
    });
  });
  return fig.raw(W, top + (rows.length + 1) * h + 10, s);
}

// ================= 位置与方向（一） =================
const D8 = ['东', '南', '西', '北', '东北', '西北', '东南', '西南'];
const D4 = ['北', '东', '南', '西']; // 顺时针
const VEC = { 东: [1, 0], 西: [-1, 0], 北: [0, 1], 南: [0, -1], 东北: [1, 1], 西北: [-1, 1], 东南: [1, -1], 西南: [-1, -1] };
const OPP = { 东: '西', 西: '东', 南: '北', 北: '南', 东北: '西南', 西南: '东北', 西北: '东南', 东南: '西北' };
const sgn = (x) => (x > 0 ? 1 : x < 0 ? -1 : 0);
const dirOf = (x, y) => (y === 0 ? (x > 0 ? '东' : '西') : x === 0 ? (y > 0 ? '北' : '南') : (x > 0 ? '东' : '西') + (y > 0 ? '北' : '南'));
const PLACES = ['图书馆', '医院', '超市', '体育馆', '邮局', '电影院', '书店', '银行', '动物园', '科技馆', '游乐场', '花店', '少年宫', '博物馆', '学校', '公园'];
const lean = (d) => { const [x, y] = VEC[d], X = x > 0 ? '偏东' : '偏西', Y = y > 0 ? '偏北' : '偏南'; return !x ? `只${Y}（东西不偏）` : !y ? `只${X}（南北不偏）` : `${X}、${Y}`; };

const DIR = [
  {
    id: 'g3b-x-dir-walk', grade: 3, term: 2, unit: '位置与方向（一）', name: '走几段路后在哪个方向', level: 2,
    tip: '东西、南北分开算：向东和向西互相抵消，向南和向北互相抵消，最后合起来看方向',
    gen(r) {
      const n = r.name(), start = r.pick(['学校', '家', '公园', '少年宫', '广场', '车站']);
      const k = r.pick([3, 3, 4]);
      const [legs, x, y] = r.until(() => {
        const L = [];
        while (L.length < k) { const d = r.pick(D4); if (!L.length || L[L.length - 1][0] !== d) L.push([d, r.int(1, 6) * 100]); }
        let px = 0, py = 0;
        for (const [d, m] of L) { px += VEC[d][0] * m; py += VEC[d][1] * m; }
        return [L, px, py];
      }, ([L, px, py]) => (px || py) && L.some(([d]) => L.some(([e]) => OPP[d] === e)));
      const ans = dirOf(x, y), axial = x === 0 || y === 0, dist = Math.abs(x || y);
      const words = k === 3 ? ['先', '再', '最后'] : ['先', '再', '然后', '最后'];
      const tot = (d) => sum(legs.filter(([e]) => e === d).map(([, m]) => m));
      const part = (pos, neg, lab) => {
        const a = tot(pos), b = tot(neg);
        if (!a && !b) return `${lab}方向：没有走，不偏${pos}也不偏${neg}`;
        if (!b) return `${lab}方向：只向${pos}走了 ${a} 米`;
        if (!a) return `${lab}方向：只向${neg}走了 ${b} 米`;
        return `${lab}方向：向${pos}一共 ${a} 米，向${neg}一共 ${b} 米，` + (a > b ? `相当于向${pos}走了 ${a} - ${b} = ${a - b}（米）` : a < b ? `相当于向${neg}走了 ${b} - ${a} = ${b - a}（米）` : '正好抵消，回到了出发点那条线上');
      };
      return {
        q: `${n}从${start}出发，${legs.map(([d, m], i) => `${words[i]}向${d}走 ${m} 米`).join('，')}。这时${n}在${start}的 {0} 方向${axial ? `，离${start} {1} 米` : ''}。`,
        answer: axial ? [fixed(D8, ans), num(dist, '米')] : [fixed(D8, ans)],
        steps: [
          '在草稿纸上画路线；或者把东西方向、南北方向分开算',
          part('东', '西', '东西'),
          part('北', '南', '南北'),
          axial ? `合起来：只剩向${ans}的 ${dist} 米，所以在${start}的正${ans}方向，离${start} ${dist} 米` : `合起来：既${x > 0 ? '偏东' : '偏西'}又${y > 0 ? '偏北' : '偏南'}，所以在${start}的${ans}方向`,
        ],
        hint: '向东走和向西走能不能互相抵消？',
      };
    },
  },
  {
    id: 'g3b-x-dir-turn', grade: 3, term: 2, unit: '位置与方向（一）', name: '转几次身后面向哪', level: 2,
    tip: '按“北→东→南→西”顺时针排好：向右转往后数一个，向左转往前数一个，向后转数两个',
    gen(r) {
      const n = r.name();
      const starts = [
        ...D4.map((d, i) => [`${n}面向${d}站立`, i, '']),
        [`早上，${n}面向太阳站立`, 1, '早上太阳在东方，面向太阳就是面向东'],
        [`早上，${n}背对着太阳站立`, 3, '早上太阳在东方，背对太阳就是面向西'],
        [`傍晚，${n}面向太阳站立`, 3, '傍晚太阳在西方，面向太阳就是面向西'],
        [`傍晚，${n}背对着太阳站立`, 1, '傍晚太阳在西方，背对太阳就是面向东'],
        ...D4.map((d, i) => [`${n}背对着${d}站立`, (i + 2) % 4, `背对着${d}，就是面向和${d}相对的${D4[(i + 2) % 4]}`]),
      ];
      const [head, f0, why] = r.pick(starts);
      const TURN = [['向左转', 3], ['向右转', 1], ['向后转', 2]];
      const k = r.int(2, 4), turns = Array.from({ length: k }, () => r.pick(TURN));
      let f = f0;
      const trace = turns.map(([t, o]) => { f = (f + o) % 4; return `${t}→面向${D4[f]}`; });
      const [askQ, off, askS] = r.pick([['面向 {0}。', 0, '面向'], ['面向 {0}。', 0, '面向'], ['的左手边是 {0} 面。', 3, '左手边'], ['的右手边是 {0} 面。', 1, '右手边'], ['的背后是 {0} 面。', 2, '背后']]);
      const ans = D4[(f + off) % 4];
      const steps = [];
      if (why) steps.push(why);
      steps.push(`开始面向${D4[f0]}。向右转是顺时针转四分之一圈，向左转是逆时针转四分之一圈，向后转是转半圈`);
      steps.push(trace.join('；'));
      steps.push(off ? `最后面向${D4[f]}，${askS}是${ans}` : `所以最后面向${ans}`);
      if (turns.some(([t]) => t === '向后转')) steps.push('易错：向后转是转半圈，面向的方向变成相反的方向');
      return { q: `${head}，${turns.map((t) => t[0]).join('，')}。这时${n}${askQ}`, answer: [fixed(['东', '南', '西', '北'], ans)], steps, hint: '一次一次地转，每转一次写下面向哪' };
    },
  },
  {
    id: 'g3b-x-dir-chain', grade: 3, term: 2, unit: '位置与方向（一）', name: '方向的传递', level: 3,
    tip: '把每个方向拆成“偏东 / 偏西”和“偏南 / 偏北”两部分，一段一段合起来；反过来说时方向正好相反',
    gen(r) {
      const k = r.chance(0.35) ? 3 : 2;
      const P = r.sample(PLACES, k + 1); // P[i] 在 P[i+1] 的 ds[i] 面
      const ds = r.until(() => Array.from({ length: k }, () => r.pick(D8)), (arr) => {
        for (const ax of [0, 1]) { const s = arr.map((d) => VEC[d][ax]); if (s.includes(1) && s.includes(-1)) return false; }
        return new Set(arr).size > 1;
      });
      const flips = ds.map(() => r.chance(0.45));
      const stm = ds.map((d, i) => (flips[i] ? `${P[i + 1]}在${P[i]}的${OPP[d]}面` : `${P[i]}在${P[i + 1]}的${d}面`));
      const x = sgn(sum(ds.map((d) => VEC[d][0]))), y = sgn(sum(ds.map((d) => VEC[d][1])));
      const res = dirOf(x, y), rev = r.bool();
      const [A, B, ans] = rev ? [P[k], P[0], OPP[res]] : [P[0], P[k], res];
      const steps = ['把每句话都说成“前一个地方在后一个地方的什么方向”，再拆成东西、南北两部分'];
      ds.forEach((d, i) => steps.push(`${flips[i] ? `“${stm[i]}”反过来说就是“${P[i]}在${P[i + 1]}的${d}面”，` : `${stm[i]}：`}${P[i]}比${P[i + 1]}${lean(d)}`));
      steps.push(`连起来：${P[0]}比${P[k]}${x > 0 ? '偏东' : '偏西'}、${y > 0 ? '偏北' : '偏南'}，${P[0]}在${P[k]}的${res}面`);
      if (rev) steps.push(`题目问的是反过来：${P[k]}在${P[0]}的${OPP[res]}面`);
      return { q: `${stm.join('，')}。${A}在${B}的 {0} 面。`, answer: [fixed(D8, ans)], steps, hint: '画个草图：先定一个地方，再按句子把别的地方画上去' };
    },
  },
];

// ================= 除数是一位数的除法 =================
const qr = (n, d) => [Math.floor(n / d), n % d];
const dig = (n) => String(n).split('').map(Number); // 高位在前
const hasZero = (n) => String(n).includes('0');
/** 所有“三位数 ÷ 一位数（2～9）正好除尽”的算式 [被除数, 除数, 商] */
const EXACT3 = [];
for (let d = 2; d <= 9; d++) for (let q = Math.ceil(100 / d); q * d <= 999; q++) EXACT3.push([q * d, d, q]);

const DIV = [
  {
    id: 'g3b-x-div-box', grade: 3, term: 2, unit: '除数是一位数的除法', name: '□里能填几（商的位数和 0）', level: 2,
    tip: '商的位数看被除数最高位够不够除；要商的某一位是 0，就要那一位不够商 1',
    gen(r) {
      const kind = r.int(0, 5), rest = () => `${r.int(0, 9)}${r.int(0, 9)}`;
      if (kind === 0) {
        const d = r.int(3, 9);
        return { q: `□${rest()} ÷ ${d}，要使商是两位数，□ 里可以填的数有 {0} 个。`, answer: [num(d - 1, '个')], steps: ['商是两位数，比被除数少一位，说明最高位不够除', `□ 要比除数 ${d} 小；□ 在最高位，不能填 0`, `可以填 1～${d - 1}，共 ${d - 1} 个`, '易错：最高位上不能填 0，别把 0 算进去'], hint: '最高位够不够除？最高位能填 0 吗？' };
      }
      if (kind === 1) {
        const d = r.int(2, 9);
        return { q: `□${rest()} ÷ ${d}，要使商是三位数，□ 里可以填的数有 {0} 个。`, answer: [num(10 - d, '个')], steps: ['商是三位数，和被除数位数一样多，说明最高位够除', `□ 要大于或等于除数 ${d}`, `可以填 ${d === 9 ? '9' : `${d}～9`}，共 ${10 - d} 个`, `易错：□ 等于 ${d} 时也够除（商 1），要算上`], hint: '最高位够不够除？' };
      }
      if (kind === 2 || kind === 3) {
        const big = kind === 2, a = big ? r.int(2, 9) : r.int(1, 8), n = Number(`${a}${rest()}`);
        if (big) return { q: `${n} ÷ □，要使商是三位数，□ 里最大填 {0}。`, answer: [num(a)], steps: ['这回 □ 是除数。商是三位数，说明被除数的最高位够除', `最高位是 ${a}，除数不能比 ${a} 大`, `□ 最大填 ${a}（${a} ÷ ${a} 商 1，够除）`], hint: '除数和被除数的最高位比，要大还是要小？' };
        return { q: `${n} ÷ □，要使商是两位数，□ 里最小填 {0}。`, answer: [num(a + 1)], steps: ['这回 □ 是除数。商是两位数，说明被除数的最高位不够除', `最高位是 ${a}，除数要比 ${a} 大`, `□ 最小填 ${a + 1}`, `易错：填 ${a} 时 ${a} ÷ ${a} 商 1，够除，商就是三位数了`], hint: '除数和被除数的最高位比，要大还是要小？' };
      }
      const d = r.int(2, 9), askMax = r.bool();
      if (kind === 4) {
        const a = d * r.int(1, Math.floor(9 / d)), c = r.int(0, 9);
        return {
          q: `${a}□${c} ÷ ${d}，要使商的中间是 0，□ 里${askMax ? '最大填 {0}' : '可以填的数有 {0} 个'}。`,
          answer: [askMax ? num(d - 1) : num(d, '个')],
          steps: [`百位：${a} ÷ ${d} = ${a / d}，正好除完，没有余数`, `十位：只剩 □ 除以 ${d}，要商 0，□ 必须比 ${d} 小`, `□ 可以填 0～${d - 1}，${askMax ? `最大填 ${d - 1}` : `共 ${d} 个`}`, ...(askMax ? [] : ['易错：□ 不在最高位，可以填 0，别漏掉'])],
          hint: '百位除完还有余数吗？十位上的数比除数小会怎样？',
        };
      }
      const [x, y] = r.until(() => [r.int(1, 9), r.int(0, 9)], ([p, s]) => (10 * p + s) % d === 0 && 10 * p + s >= d);
      const head = 10 * x + y;
      return {
        q: `${head}□ ÷ ${d}，要使商的末尾是 0，□ 里${askMax ? '最大填 {0}' : '可以填的数有 {0} 个'}。`,
        answer: [askMax ? num(d - 1) : num(d, '个')],
        steps: [`前两位：${head} ÷ ${d} = ${head / d}，正好除完，没有余数`, `个位：只剩 □ 除以 ${d}，要商 0，□ 必须比 ${d} 小`, `□ 可以填 0～${d - 1}，${askMax ? `最大填 ${d - 1}` : `共 ${d} 个`}`, ...(askMax ? [] : ['易错：□ 不在最高位，可以填 0，别漏掉'])],
        hint: '前两位除完还有余数吗？',
      };
    },
  },
  {
    id: 'g3b-x-div-zero-pick', grade: 3, term: 2, unit: '除数是一位数的除法', name: '哪个商的中间（末尾）有 0', level: 2,
    tip: '商里有没有 0，要看除的时候哪一位不够商 1，不能只看被除数里有没有 0',
    gen(r) {
      const mk = (ok) => r.pick(EXACT3.filter(([n, , q]) => ok(n, q)));
      const qd = (q) => dig(q);
      const MID = (n, q) => q >= 100 && qd(q)[1] === 0 && q % 10 !== 0;
      const END = (n, q) => q % 10 === 0 && Math.floor(q / 10) % 10 !== 0;
      const DIVMID = (n, q) => dig(n)[1] === 0 && !hasZero(q);
      const DIVEND = (n, q) => n % 10 === 0 && !hasZero(q);
      const PLAIN = (n, q) => !hasZero(n) && !hasZero(q);
      const mid = r.bool();
      const right = mid ? mk(r.bool() ? (n, q) => MID(n, q) && !hasZero(n) : MID) : mk(END);
      const trap = mk(mid ? DIVMID : DIVEND);
      const others = [mk(mid ? END : MID), mk(PLAIN)];
      const str = ([n, d]) => `${n} ÷ ${d}`;
      const where = mid ? '中间' : '末尾';
      const steps = ['每个都算一算（或者试着除到那一位）：', [right, trap, ...others].map(([n, d, q]) => `${n} ÷ ${d} = ${q}`).join('，'), `商的${where}有 0 的是 ${str(right)}`, `易错：${str(trap)} 的被除数${where}有 0，可商是 ${trap[2]}，${where}没有 0`];
      if (mid && !hasZero(right[0])) steps.push(`${str(right)} 的被除数里没有 0，商的中间却有 0：除到十位时不够商 1，要商 0`);
      return { q: `下面算式中，商的${where}有 0 的是 {0}。`, answer: [choice(r, str(right), [trap, ...others].map(str))], steps, hint: '试着除一除，看哪一位不够商 1' };
    },
  },
  {
    id: 'g3b-x-div-rem-range', grade: 3, term: 2, unit: '除数是一位数的除法', name: '有余数时被除数最大最小', level: 2,
    tip: '被除数 = 商 × 除数 + 余数；余数最小是 1，最大比除数小 1',
    gen(r) {
      const kind = r.pick([0, 0, 1, 2]);
      if (kind === 0) {
        const d = r.int(3, 9), rr = r.int(1, d - 1);
        let mx = 999; while (mx % d !== rr) mx--;
        let mn = 100; while (mn % d !== rr) mn++;
        const [q1, s1] = qr(999, d), [q2, s2] = qr(100, d);
        const maxS = s1 === rr ? '余数正好是 ' + rr + '，最大就是 999' : s1 > rr ? `余数 ${s1} 比要的 ${rr} 多 ${s1 - rr}，999 - ${s1 - rr} = ${mx}` : `${s1 ? `余数 ${s1}` : '没有余数'}，比要的 ${rr} 小，商只能是 ${q1 - 1}：${d} × ${q1 - 1} + ${rr} = ${mx}`;
        const minS = s2 === rr ? '余数正好是 ' + rr + '，最小就是 100' : s2 < rr ? `${s2 ? `余数 ${s2} 比要的 ${rr} 少 ${rr - s2}，` : `没有余数，直接加 ${rr}：`}100 + ${rr - s2} = ${mn}` : `余数 ${s2} 比要的 ${rr} 大，商要是 ${q2 + 1}：${d} × ${q2 + 1} + ${rr} = ${mn}`;
        return {
          q: `一个三位数除以 ${d}，余数是 ${rr}。这个三位数最大是 {0}，最小是 {1}。`,
          answer: [num(mx, '', '最大'), num(mn, '', '最小')],
          steps: ['从最大的三位数 999、最小的三位数 100 开始试', `最大：999 ÷ ${d} = ${q1}${s1 ? ` …… ${s1}` : '（正好整除）'}，${maxS}`, `最小：100 ÷ ${d} = ${q2}${s2 ? ` …… ${s2}` : '（正好整除）'}，${minS}`, `检查：${mx} ÷ ${d} = ${Math.floor(mx / d)} …… ${rr}，${mn} ÷ ${d} = ${Math.floor(mn / d)} …… ${rr} ✓`],
          hint: '先用 999 和 100 除以除数，看看余数是几',
        };
      }
      if (kind === 1) {
        const d = r.int(3, 9), q = r.int(12, 99);
        return {
          q: `□ ÷ ${d} = ${q} …… △（△ 不是 0），□ 最大是 {0}，最小是 {1}。`,
          answer: [num(q * d + d - 1, '', '最大'), num(q * d + 1, '', '最小')],
          steps: [`余数要比除数 ${d} 小，又不是 0，所以 △ 最大是 ${d - 1}，最小是 1`, '被除数 = 商 × 除数 + 余数', `最大：${q} × ${d} + ${d - 1} = ${q * d + d - 1}`, `最小：${q} × ${d} + 1 = ${q * d + 1}`],
          hint: '余数最大是几、最小是几？',
        };
      }
      const d = r.int(4, 9), k0 = Math.ceil(10 / (d + 1));
      return {
        q: `一个两位数除以 ${d}，商和余数相同。这样的两位数最大是 {0}，最小是 {1}。`,
        answer: [num((d + 1) * (d - 1), '', '最大'), num((d + 1) * k0, '', '最小')],
        steps: [`商和余数都是同一个数，设它是 □：被除数 = ${d} × □ + □ = ${d + 1} × □`, `余数比除数小，□ 最大是 ${d - 1}：${d + 1} × ${d - 1} = ${(d + 1) * (d - 1)}`, `被除数要是两位数，${d + 1} × □ 至少是 10，□ 最小是 ${k0}：${d + 1} × ${k0} = ${(d + 1) * k0}`, `检查：${(d + 1) * (d - 1)} ÷ ${d} = ${d - 1} …… ${d - 1} ✓`],
        hint: '被除数是除数的几倍再加几？',
      };
    },
  },
  {
    id: 'g3b-x-div-wrong', grade: 3, term: 2, unit: '除数是一位数的除法', name: '看错了数，求正确的商', level: 2, process: true,
    tip: '先用错的算式倒推出被除数（商 × 除数 + 余数），再按正确的除数重新算',
    gen(r) {
      const n = r.name(), kind = r.int(0, 2);
      if (kind === 0) {
        const [d, e] = r.chance(0.4) ? r.pick([[6, 9], [9, 6], [3, 8], [8, 3], [5, 6], [4, 9], [7, 2]]) : r.sample([2, 3, 4, 5, 6, 7, 8, 9], 2);
        const [q1, r1] = r.until(() => [r.int(12, 150), r.int(0, e - 1)], ([a, b]) => a * e + b >= 60 && a * e + b <= 999);
        const N = q1 * e + r1, [q, rr] = qr(N, d);
        return {
          q: `${n}计算一个数除以 ${d} 时，把除数 ${d} 看成了 ${e}，得到的商是 ${q1}，余数是 ${r1}。正确的商是 {0}，余数是 {1}。`,
          answer: [num(q, '', '商'), num(rr, '', '余数')],
          steps: ['被除数没有看错，先用错的算式求出被除数', `被除数 = 商 × 除数 + 余数：${q1} × ${e} + ${r1} = ${N}`, `再按正确的除数算：${N} ÷ ${d} = ${q}${rr ? ` …… ${rr}` : '（没有余数，余数是 0）'}`, vDiv(N, d)],
          hint: '哪个数没有看错？先把它求出来',
        };
      }
      if (kind === 1) {
        const d = r.int(2, 9), m = r.until(() => r.int(20, 199), (x) => x * d <= 999 && x * d >= 100 && x % d !== 0);
        const P = m * d, [q, rr] = qr(m, d);
        return {
          q: `${n}把一个数除以 ${d}，错算成了乘 ${d}，得到 ${P}。正确的商是 {0}，余数是 {1}。`,
          answer: [num(q, '', '商'), num(rr, '', '余数')],
          steps: [`错算成乘 ${d} 得 ${P}，倒过来用除法求原来的数：${P} ÷ ${d} = ${m}`, `再按题目要求除以 ${d}：${m} ÷ ${d} = ${q} …… ${rr}`, vDiv(m, d), `检查：${q} × ${d} + ${rr} = ${m} ✓`],
          hint: '先求出原来那个数',
        };
      }
      const d = r.int(3, 9);
      const [N, w] = r.until(() => [r.int(100, 899), r.int(0, 9)], ([a, b]) => a % 10 !== b && Math.abs(a % 10 - b) >= 2);
      const u = N % 10, N2 = N - u + w, [q1, r1] = qr(N2, d), [q, rr] = qr(N, d);
      return {
        q: `${n}做除法时，把被除数个位上的 ${u} 看成了 ${w}，除以 ${d} 得到商 ${q1}，余数 ${r1}。正确的商是 {0}，余数是 {1}。`,
        answer: [num(q, '', '商'), num(rr, '', '余数')],
        steps: [`先求看错后的被除数：${q1} × ${d} + ${r1} = ${N2}`, `它的个位 ${w} 原来是 ${u}，正确的被除数是 ${N}`, `${N} ÷ ${d} = ${q}${rr ? ` …… ${rr}` : '（余数是 0）'}`, vDiv(N, d)],
        hint: '先求出看错后的被除数，再把个位改回来',
      };
    },
  },
  {
    id: 'g3b-x-div-cycle', grade: 3, term: 2, unit: '除数是一位数的除法', name: '周期问题（用余数找规律）', level: 2,
    tip: '先找出几个一组重复，再用总数 ÷ 每组个数：余数是几就看一组里的第几个，没有余数就是一组的最后一个',
    gen(r) {
      const ctx = r.pick([
        { what: '彩旗', u: '面', items: ['红', '黄', '蓝', '绿'], suf: '旗', q1: (s) => `国庆节，街上按“${s}……”的顺序挂了一排彩旗。`, name: (x) => `${x}旗` },
        { what: '彩灯', u: '盏', items: ['红', '绿', '黄', '紫'], suf: '灯', q1: (s) => `一串彩灯按“${s}……”的顺序排列。`, name: (x) => `${x}灯` },
        { what: '珠子', u: '颗', items: ['白', '黑', '红', '蓝'], suf: '珠', q1: (s) => `${r.name()}按“${s}……”的顺序串珠子。`, name: (x) => `${x}珠` },
        { what: '图形', u: '个', items: ['○', '△', '□', '☆'], suf: '', q1: (s) => `按“${s}……”的规律画图形。`, name: (x) => x },
      ]);
      // 一组里每种连着排（如 红红黄蓝蓝），一组的开头一眼能看出来
      const pat = r.until(() => r.sample(ctx.items, r.pick([2, 3, 3])).flatMap((k) => Array(r.int(1, 3)).fill(k)), (a) => a.length >= 3 && a.length <= 7);
      const p = pat.length, order = uniq(pat), sep = ctx.suf ? '、' : '';
      const show = [...pat, ...pat].join(sep);
      const n = r.int(30, 300), [q, s] = qr(n, p);
      const which = s ? pat[s - 1] : pat[p - 1];
      const head = ctx.q1(show);
      const steps = [`每 ${p} 个一组重复出现：${pat.join(sep)}`, `${n} ÷ ${p} = ${q}${s ? ` …… ${s}` : '，没有余数'}`];
      if (r.bool()) {
        steps.push(s ? `${n} 个里有 ${q} 组还多 ${s} 个，第 ${n} 个是一组里的第 ${s} 个：${ctx.name(which)}` : `正好 ${q} 组，第 ${n} 个是一组里的最后一个：${ctx.name(which)}`);
        steps.push('易错：余数是几就数一组里的第几个；没有余数时不是第一个，而是最后一个');
        return { q: `${head}第 ${n} ${ctx.u}${ctx.what === '图形' ? '图形' : ''}是 {0}。`, answer: [fixed(order.map(ctx.name), ctx.name(which))], steps, hint: '几个一组？第 n 个在一组里排第几？' };
      }
      const X = r.pick(order), c = pat.filter((x) => x === X).length, c2 = pat.slice(0, s).filter((x) => x === X).length, total = q * c + c2;
      steps.push(`每组有 ${c} ${ctx.u}${ctx.name(X)}，${q} 组有 ${q} × ${c} = ${q * c}（${ctx.u}）`);
      if (s) steps.push(`多出来的 ${s} ${ctx.u}是 ${pat.slice(0, s).join(sep)}，里面有 ${c2} ${ctx.u}${ctx.name(X)}`);
      steps.push(`一共 ${s ? `${q * c} + ${c2} = ` : ''}${total}（${ctx.u}）`);
      return { q: `${head}前 ${n} ${ctx.u}${ctx.what === '图形' ? '图形' : ''}里，${ctx.name(X)}有 {0} ${ctx.u}。`, answer: [num(total, ctx.u)], steps, hint: '先算有几组，再看多出来的几个' };
    },
  },
  {
    id: 'g3b-x-div-price', grade: 3, term: 2, unit: '除数是一位数的除法', name: '哪种买法更省钱', level: 2, process: true,
    tip: '比较两种卖法，先用除法算出每一件多少钱（或者要买的那么多一共多少钱），再比较',
    gen(r) {
      const [good, u] = r.pick([['钢笔', '支'], ['笔记本', '本'], ['跳绳', '根'], ['羽毛球拍', '副'], ['水彩笔', '盒'], ['足球', '个']]);
      if (r.bool()) {
        const [a, b] = r.sample([2, 3, 4, 5, 6, 8], 2), [pa, pb] = r.until(() => [r.int(6, 60), r.int(6, 60)], ([x, y]) => x !== y && Math.abs(x - y) <= 6 && a * x <= 999 && b * y <= 999);
        const cheap = pa < pb ? '甲' : '乙', diff = Math.abs(pa - pb), m = r.int(10, 30);
        return {
          q: `同样的${good}，甲店 ${a} ${u}卖 ${a * pa} 元，乙店 ${b} ${u}卖 ${b * pb} 元。{0}店的便宜，每${u}便宜 {1} 元；买 ${m} ${u}能省 {2} 元。`,
          answer: [fixed(['甲', '乙'], cheap), num(diff, '元'), num(diff * m, '元')],
          steps: ['包数不一样，不能直接比总价，要比一' + u + '多少钱', `甲店每${u}：${a * pa} ÷ ${a} = ${pa}（元）`, `乙店每${u}：${b * pb} ÷ ${b} = ${pb}（元）`, `${cheap}店便宜，每${u}便宜 ${Math.max(pa, pb)} - ${Math.min(pa, pb)} = ${diff}（元）`, `买 ${m} ${u}能省：${diff} × ${m} = ${diff * m}（元）`],
          hint: '先求每一' + u + '多少钱',
        };
      }
      const a = r.int(2, 5), g = r.int(2, 6), N = g * (a + 1);
      const [p, p2] = r.until(() => [r.int(5, 20), r.int(4, 19)], ([x, y]) => y < x && g * a * x !== N * y && N * y <= 999);
      const costA = g * a * p, costB = N * p2, best = costA < costB ? '甲' : '乙';
      return {
        q: `同样的${good}，甲店每${u} ${p} 元，买 ${a} ${u}送 1 ${u}；乙店每${u} ${p2} 元，不送。要买 ${N} ${u}，到 {0}店买更省钱，最少要花 {1} 元。`,
        answer: [fixed(['甲', '乙'], best), num(Math.min(costA, costB), '元')],
        steps: [`甲店买 ${a} 送 1，${a + 1} ${u}算一组，${N} ÷ ${a + 1} = ${g}（组）`, `每组只付 ${a} ${u}的钱，一共付 ${g} × ${a} = ${g * a}（${u}）的钱：${g * a} × ${p} = ${costA}（元）`, `乙店：${N} × ${p2} = ${costB}（元）`, `${costA} ${costA < costB ? '<' : '>'} ${costB}，到${best}店买更省钱，花 ${Math.min(costA, costB)} 元`, '易错：甲店单价贵，不一定花得多，要算总钱数'],
        hint: '甲店送的那几' + u + '不用付钱，实际付了几' + u + '的钱？',
      };
    },
  },
  {
    id: 'g3b-x-div-rem-rule', grade: 3, term: 2, unit: '除数是一位数的除法', name: '只看余数（余数的变化）', level: 3,
    tip: '一个数 = 除数的几倍 + 余数；除数的几倍再怎么加、乘都还能除尽，所以只要看余数怎么变',
    gen(r) {
      const d = r.int(3, 9), kind = r.int(0, 3), rr = r.int(1, d - 1);
      const ex = d * r.int(2, 5) + rr, [eq] = qr(ex, d);
      const fold = (v) => (v >= d ? `，${v} 里再去掉 ${Math.floor(v / d)} 个 ${d}，余 ${v % d}` : '');
      if (kind === 0) {
        const k = r.until(() => r.int(2, 2 * d), (x) => x !== d);
        const v = rr + k, ans = v % d, [q2] = qr(ex + k, d);
        return { q: `一个数除以 ${d} 余 ${rr}。这个数加上 ${k}，再除以 ${d}，余数是 {0}。`, answer: [num(ans)], steps: [`举个例子：除以 ${d} 余 ${rr} 的数，比如 ${ex}（${ex} ÷ ${d} = ${eq} …… ${rr}）`, `${ex} + ${k} = ${ex + k}，${ex + k} ÷ ${d} = ${q2}${ans ? ` …… ${ans}` : '，正好除尽，余数是 0'}`, `道理：这个数是 ${d} 的几倍再多 ${rr}，${d} 的几倍能除尽，只看 ${rr} + ${k} = ${v}${fold(v)}`, `所以余数是 ${ans}`], hint: '随便找一个符合条件的数试一试' };
      }
      if (kind === 1) {
        const k = r.until(() => r.int(1, 9), (x) => x !== rr && x % d !== 0);
        const ans = (((rr - k) % d) + d) % d, ex2 = d * Math.ceil((10 - rr) / d) + rr + d * r.int(0, 2), [q2] = qr(ex2 - k, d);
        const need = rr >= k ? 0 : Math.ceil((k - rr) / d);
        const ruleStep = rr >= k
          ? `道理：余数 ${rr} 直接减去 ${k}，还剩 ${rr - k}`
          : need === 1
            ? `道理：余数 ${rr} 不够减 ${k}，要从“${d} 的几倍”里借 1 个 ${d}：${rr} + ${d} - ${k} = ${ans}`
            : `道理：余数 ${rr} 不够减 ${k}，要从“${d} 的几倍”里借 ${need} 个 ${d}（共 ${need * d}）：${rr} + ${need * d} - ${k} = ${ans}`;
        return { q: `一个两位数除以 ${d} 余 ${rr}。这个数减去 ${k}，再除以 ${d}，余数是 {0}。`, answer: [num(ans)], steps: [`举个例子：比如 ${ex2}（${ex2} ÷ ${d} = ${Math.floor(ex2 / d)} …… ${rr}）`, `${ex2} - ${k} = ${ex2 - k}，${ex2 - k} ÷ ${d} = ${q2}${ans ? ` …… ${ans}` : '，余数是 0'}`, ruleStep, `所以余数是 ${ans}`], hint: '随便找一个符合条件的两位数试一试' };
      }
      if (kind === 2) {
        const m = r.int(2, 4), v = rr * m, ans = v % d, [q2] = qr(ex * m, d);
        return { q: `一个数除以 ${d} 余 ${rr}。这个数的 ${m} 倍除以 ${d}，余数是 {0}。`, answer: [num(ans)], steps: [`举个例子：比如 ${ex}（${ex} ÷ ${d} = ${eq} …… ${rr}）`, `${ex} × ${m} = ${ex * m}，${ex * m} ÷ ${d} = ${q2}${ans ? ` …… ${ans}` : '，余数是 0'}`, `道理：这个数的 ${m} 倍 = ${d} 的几倍 + ${m} 个 ${rr}，只看 ${rr} × ${m} = ${v}${fold(v)}`, `所以余数是 ${ans}`, `易错：余数不是直接乘 ${m} 就完了，${v >= d ? `${v} 比除数大，还要再除` : '还要看它比除数小不小'}`], hint: '随便找一个符合条件的数试一试' };
      }
      const r1 = rr, r2 = r.int(1, d - 1), v = r1 + r2, ans = v % d, ey = d * r.int(1, 4) + r2;
      return { q: `甲数除以 ${d} 余 ${r1}，乙数除以 ${d} 余 ${r2}。甲、乙两数的和除以 ${d}，余数是 {0}。`, answer: [num(ans)], steps: [`举个例子：甲数取 ${ex}，乙数取 ${ey}`, `${ex} + ${ey} = ${ex + ey}，${ex + ey} ÷ ${d} = ${Math.floor((ex + ey) / d)}${ans ? ` …… ${ans}` : '，余数是 0'}`, `道理：两个数里“${d} 的几倍”都能除尽，只看两个余数的和：${r1} + ${r2} = ${v}${fold(v)}`, `所以余数是 ${ans}`], hint: '各找一个符合条件的数试一试' };
    },
  },
];

// ================= 复式统计表 =================
const TABLES = [
  { title: '三年级各班男、女生人数（人）', rows: ['三（1）班', '三（2）班', '三（3）班'], cols: ['男生', '女生'], u: '人', lo: 15, hi: 25 },
  { title: '两个小组收集的废电池（节）', rows: ['第一周', '第二周', '第三周'], cols: ['一组', '二组'], u: '节', lo: 12, hi: 40 },
  { title: '水果店周末卖出的水果（千克）', rows: ['苹果', '香蕉', '梨'], cols: ['星期六', '星期日'], u: '千克', lo: 25, hi: 90 },
  { title: '一、二年级借书情况（本）', rows: ['故事书', '科技书', '连环画'], cols: ['一年级', '二年级'], u: '本', lo: 20, hi: 75 },
  { title: '各班植树情况（棵）', rows: ['三（1）班', '三（2）班', '三（3）班', '三（4）班'], cols: ['杨树', '柳树'], u: '棵', lo: 10, hi: 30 },
];
const ck = (i, j) => `${i},${j}`;
/** 带合计的表：data[i] = [a, b]；返回 (R+1)×3 的值表（最后一行、最后一列是合计） */
function withTotals(data) {
  const R = data.length, M = data.map(([a, b]) => [a, b, a + b]);
  M.push([0, 1, 2].map((j) => sum(M.map((row) => row[j]))));
  return M;
}
/** 按行、列的合计关系一步一步推出隐藏的格子；返回推出的顺序（含第几轮、靠哪条线、依赖哪些原来就隐藏的格子） */
function solveTable(R, hidden) {
  const known = new Set();
  for (let i = 0; i <= R; i++) for (let j = 0; j < 3; j++) if (!hidden.has(ck(i, j))) known.add(ck(i, j));
  const lines = [];
  for (let i = 0; i <= R; i++) lines.push({ row: i, parts: [[i, 0], [i, 1]], total: [i, 2] });
  for (let j = 0; j < 3; j++) lines.push({ col: j, parts: Array.from({ length: R }, (_, i) => [i, j]), total: [R, j] });
  const log = [];
  for (let round = 1; ; round++) {
    const fresh = [];
    for (const L of lines) {
      const cells = [...L.parts, L.total], unk = cells.filter(([i, j]) => !known.has(ck(i, j)));
      if (unk.length === 1 && !fresh.some((f) => ck(...f.cell) === ck(...unk[0]))) fresh.push({ cell: unk[0], line: L, round, deps: cells.filter(([i, j]) => hidden.has(ck(i, j)) && ck(i, j) !== ck(...unk[0])) });
    }
    if (!fresh.length) return log;
    fresh.forEach((f) => { known.add(ck(...f.cell)); log.push(f); });
  }
}
/** 一步推理的讲解 */
function deduceText(t, M, L, cell, names) {
  const R = M.length - 1, lineName = L.row != null ? (L.row === R ? '“合计”这一行' : `${t.rows[L.row]}这一行`) : `${[...t.cols, '“合计”'][L.col]}这一列`;
  const v = M[cell[0]][cell[1]], isTotal = ck(...cell) === ck(...L.total), others = L.parts.filter((c) => ck(...c) !== ck(...cell)).map(([i, j]) => M[i][j]);
  const nm = names[ck(...cell)] || '?';
  if (isTotal) return `看${lineName}：${nm} 是合计，${nm} = ${L.parts.map(([i, j]) => M[i][j]).join(' + ')} = ${v}`;
  return `看${lineName}：合计是 ${M[L.total[0]][L.total[1]]}，${nm} = ${M[L.total[0]][L.total[1]]} - ${others.length > 1 ? `(${others.join(' + ')})` : others[0]} = ${v}`;
}
function tableRows(t, M, names) {
  const R = M.length - 1;
  return M.map((row, i) => [i === R ? '合计' : t.rows[i], ...row.map((v, j) => names[ck(i, j)] || v)]);
}

const STAT = [
  {
    id: 'g3b-x-stat-fill', grade: 3, term: 2, unit: '复式统计表', name: '补全带合计的统计表', level: 2, process: true,
    tip: '每一行：两项相加等于这一行的合计；每一列：各项相加等于这一列的合计。知道其中几个，就能推出缺的那个',
    gen(r) {
      const t = r.pick(TABLES), R = t.rows.length;
      const [M, hid] = r.until(() => {
        const D = t.rows.map(() => [r.int(t.lo, t.hi), r.int(t.lo, t.hi)]), Mx = withTotals(D);
        const all = []; for (let i = 0; i <= R; i++) for (let j = 0; j < 3; j++) all.push([i, j]);
        return [Mx, r.sample(all, 2)];
      }, ([Mx, h]) => {
        const log = solveTable(R, new Set(h.map((c) => ck(...c))));
        return Mx[R][0] !== Mx[R][1] && h.every((c) => log.some((f) => f.round === 1 && ck(...f.cell) === ck(...c)));
      });
      const names = { [ck(...hid[0])]: 'A', [ck(...hid[1])]: 'B' }, hs = new Set(hid.map((c) => ck(...c)));
      const log = solveTable(R, hs), more = M[R][0] > M[R][1], diff = Math.abs(M[R][0] - M[R][1]);
      return {
        q: `看统计表，表中 A 是 {0}，B 是 {1}。${t.cols[0]}一共比${t.cols[1]}${more ? '多' : '少'} {2} ${t.u}。`,
        fig: tableFig(t.title, ['', ...t.cols, '合计'], tableRows(t, M, names)),
        answer: [num(M[hid[0][0]][hid[0][1]], '', 'A'), num(M[hid[1][0]][hid[1][1]], '', 'B'), num(diff, t.u)],
        steps: ['合计和各部分的关系：部分 + 部分 = 合计，合计 - 一部分 = 另一部分', ...hid.map((c) => { const f = log.find((x) => ck(...x.cell) === ck(...c)); return deduceText(t, M, f.line, c, names); }), `看最后一行：${t.cols[0]}一共 ${M[R][0]} ${t.u}，${t.cols[1]}一共 ${M[R][1]} ${t.u}，相差 ${Math.max(M[R][0], M[R][1])} - ${Math.min(M[R][0], M[R][1])} = ${diff}（${t.u}）`],
        hint: 'A 在哪一行、哪一列？那一行（列）的合计知道吗？',
      };
    },
  },
  {
    id: 'g3b-x-stat-multi', grade: 3, term: 2, unit: '复式统计表', name: '复式统计表的两步问题', level: 2, process: true,
    tip: '问题里有“一共”“相差”“平均”时，先想清楚要用哪一行、哪一列的数，再分步算',
    gen(r) {
      const t = r.pick([
        { title: '三年级各班男、女生人数（人）', rows: ['三（1）班', '三（2）班', '三（3）班', '三（4）班'], cols: ['男生', '女生'], rowW: '个班', u: '人', lo: 15, hi: 25, avg: (c) => `平均每个班有${c} {x} 人` },
        { title: '两家水果店一天卖出的水果（千克）', rows: ['苹果', '香蕉', '梨', '橘子'], cols: ['东店', '西店'], rowW: '种水果', u: '千克', lo: 25, hi: 90, avg: (c) => `${c}平均每种水果卖出 {x} 千克` },
        { title: '两个小组收集的废电池（节）', rows: ['第一周', '第二周', '第三周', '第四周'], cols: ['一组', '二组'], rowW: '周', u: '节', lo: 12, hi: 40, avg: (c) => `${c}平均每周收集 {x} 节` },
        { title: '三（1）班同学最喜欢的运动（人）', rows: ['跳绳', '踢毽子', '篮球', '足球'], cols: ['男生', '女生'], rowW: '项运动', u: '人', lo: 2, hi: 14, avg: null },
      ]);
      const R = t.rows.length, ac = r.int(0, 1);
      const D = r.until(() => t.rows.map(() => [r.int(t.lo, t.hi), r.int(t.lo, t.hi)]), (X) => {
        const df = X.map(([a, b]) => Math.abs(a - b)), tot = X.map(([a, b]) => a + b);
        return df.filter((v) => v === Math.max(...df)).length === 1 && tot.filter((v) => v === Math.max(...tot)).length === 1 && sum(X.map((x) => x[0])) !== sum(X.map((x) => x[1])) && (!t.avg || sum(X.map((x) => x[ac])) % R === 0);
      });
      const col = (j) => D.map((x) => x[j]), cs = [sum(col(0)), sum(col(1))];
      const df = D.map(([a, b]) => Math.abs(a - b)), im = df.indexOf(Math.max(...df));
      const tot = D.map(([a, b]) => a + b), it = tot.indexOf(Math.max(...tot));
      const Q = [
        { q: `哪一${t.rowW}${t.cols[0]}和${t.cols[1]}相差最多？{x}，相差 {y} ${t.u}`, a: [fixed(t.rows, t.rows[im]), num(df[im], t.u)], s: [`每一行算一算相差多少：${df.join('、')}`, `最多的是${t.rows[im]}，相差 ${df[im]} ${t.u}`] },
        { q: `${t.cols[0]}一共比${t.cols[1]}${cs[0] > cs[1] ? '多' : '少'} {x} ${t.u}`, a: [num(Math.abs(cs[0] - cs[1]), t.u)], s: [`${t.cols[0]}一共：${col(0).join(' + ')} = ${cs[0]}，${t.cols[1]}一共：${col(1).join(' + ')} = ${cs[1]}`, `${Math.max(...cs)} - ${Math.min(...cs)} = ${Math.abs(cs[0] - cs[1])}（${t.u}）`] },
        { q: `${t.cols[0]}和${t.cols[1]}合起来，最多的是 {x}`, a: [fixed(t.rows, t.rows[it])], s: [`每一行两个数相加：${tot.join('、')}`, `最多的是${t.rows[it]}（${tot[it]} ${t.u}）`] },
      ];
      if (t.avg) Q.push({ q: t.avg(t.cols[ac]), a: [num(cs[ac] / R, t.u)], s: [`先求${t.cols[ac]}一共：${col(ac).join(' + ')} = ${cs[ac]}（${t.u}）`, `再平均分成 ${R} 份：${cs[ac]} ÷ ${R} = ${cs[ac] / R}（${t.u}）`] });
      const use = r.sample(Q.map((_, i) => i), 2).sort();
      let k = 0;
      const qs = use.map((i, n) => `${['①', '②'][n]} ${Q[i].q.replace('{x}', () => `{${k++}}`).replace('{y}', () => `{${k++}}`)}。`);
      return {
        q: `看统计表回答：\n${qs.join('\n')}`,
        fig: tableFig(t.title, ['', ...t.cols], t.rows.map((nm, i) => [nm, ...D[i]])),
        answer: use.flatMap((i) => Q[i].a),
        steps: [`先看清每一行是一${t.rowW}，每一列是${t.cols.join('或')}`, ...use.flatMap((i, n) => Q[i].s.map((s, j) => (j ? s : `${['①', '②'][n]} ${s}`)))],
      };
    },
  },
  {
    id: 'g3b-x-stat-chain', grade: 3, term: 2, unit: '复式统计表', name: '统计表里连着推几步', level: 3, process: true,
    tip: '找“只缺一个数”的行或列先推，推出来的数又能帮你推下一个，一步一步接着推',
    gen(r) {
      const t = r.pick(TABLES), R = t.rows.length;
      const [M, hid, target, log] = r.until(() => {
        const D = t.rows.map(() => [r.int(t.lo, t.hi), r.int(t.lo, t.hi)]), Mx = withTotals(D);
        const all = []; for (let i = 0; i <= R; i++) for (let j = 0; j < 3; j++) all.push([i, j]);
        const h = r.sample(all, r.int(3, 5)), lg = solveTable(R, new Set(h.map((c) => ck(...c))));
        const maxR = Math.max(0, ...lg.map((f) => f.round));
        const cand = lg.filter((f) => f.round === maxR);
        return [Mx, h, cand.length ? r.pick(cand).cell : null, lg];
      }, ([, h, tg, lg]) => tg && lg.length === h.length && lg.find((f) => ck(...f.cell) === ck(...tg)).round >= 2);
      const names = {}; hid.forEach((c) => { names[ck(...c)] = ck(...c) === ck(...target) ? 'A' : '?'; });
      // 只讲推出 A 需要的那几步（按依赖顺序）
      const need = [], seen = new Set();
      const visit = (c) => { if (seen.has(ck(...c))) return; seen.add(ck(...c)); const f = log.find((x) => ck(...x.cell) === ck(...c)); f.deps.forEach(visit); need.push(f); };
      visit(target);
      const shownNames = { ...names };
      const steps = ['A 所在的行和列都缺不止一个数，不能一下子求出来，要先推别的格子'];
      need.forEach((f) => {
        const c = f.cell;
        if (ck(...c) !== ck(...target)) shownNames[ck(...c)] = c[0] === R ? (c[1] === 2 ? '总合计' : `${t.cols[c[1]]}的合计`) : `${t.rows[c[0]]}的${c[1] === 2 ? '合计' : t.cols[c[1]]}`;
        steps.push(deduceText(t, M, f.line, c, shownNames));
      });
      steps.push(`所以 A 是 ${M[target[0]][target[1]]}`);
      return {
        q: '看统计表，表中 A 是 {0}。（“?”表示这个数被擦掉了）',
        fig: tableFig(t.title, ['', ...t.cols, '合计'], tableRows(t, M, names)),
        answer: [num(M[target[0]][target[1]], '', 'A')],
        steps,
        hint: '先找只缺一个数的行或列',
      };
    },
  },
];

// ================= 两位数乘两位数 =================
const tailZeros = (n) => { let c = 0; while (n > 0 && n % 10 === 0) { c++; n /= 10; } return c; };
const perms4 = (arr) => {
  const out = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (j !== i)
    for (let k = 0; k < 4; k++) if (k !== i && k !== j)
      out.push([arr[i], arr[j], arr[k], arr[6 - i - j - k]]);
  return out;
};

const MUL = [
  {
    id: 'g3b-x-mul-cards', grade: 3, term: 2, unit: '两位数乘两位数', name: '卡片组算式求最大最小积', level: 3, process: true,
    tip: '求最大积：把最大的两个数放十位，且让两个两位数尽量接近；求最小积：把最小的两个非 0 数放十位，且让两个两位数差得尽量远',
    gen(r) {
      const has0 = r.chance(0.3);
      const ds = has0 ? [0, ...r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 3)] : r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 4);
      const show = r.shuffle(ds);
      const askMax = r.bool();
      let bestP = askMax ? -1 : Infinity, bestPair = [0, 0];
      for (const [a, b, c, d] of perms4(ds)) {
        if (!a || !c) continue;
        const x = a * 10 + b, y = c * 10 + d, p = x * y;
        if (askMax ? p > bestP : p < bestP) { bestP = p; bestPair = x >= y ? [x, y] : [y, x]; }
      }
      const desc = ds.slice().sort((x, y) => y - x);
      const asc = ds.slice().sort((x, y) => x - y);
      const [x, y] = bestPair;
      const steps = askMax
        ? [
          `要使积最大，把最大的两个数 ${desc[0]}、${desc[1]} 放在十位上`,
          `两种排法：${desc[0] * 10 + desc[2]} × ${desc[1] * 10 + desc[3]} 和 ${desc[0] * 10 + desc[3]} × ${desc[1] * 10 + desc[2]}，两个因数的和相同`,
          `和相同时，两个数越接近积越大（大的十位配小的个位）：${x} × ${y} = ${bestP}`,
          vMul(x, y),
        ]
        : [
          has0 ? `要使积最小，十位不能放 0，把除 0 外最小的两个数 ${asc[1]}、${asc[2]} 放在十位上` : `要使积最小，把最小的两个数 ${asc[0]}、${asc[1]} 放在十位上`,
          `和相同时，两个数差得越远积越小（小的十位配小的个位，大的十位配大的个位）`,
          `所以排成 ${y} × ${x} = ${bestP}`,
          vMul(y, x),
        ];
      return {
        q: `用 ${show.join('、')} 四张数字卡片组成一个“两位数 × 两位数”的算式（每张卡片只用一次），乘积${askMax ? '最大' : '最小'}是 {0}。`,
        answer: [num(bestP)],
        steps,
        hint: askMax ? '最大的两个数应该放在十位还是个位？' : (has0 ? '0 不能放在十位，最小的两个非 0 数放在十位' : '最小的两个数应该放在十位还是个位？'),
      };
    },
  },
  {
    id: 'g3b-x-mul-tricks', grade: 3, term: 2, unit: '两位数乘两位数', name: '两位数乘法速算规律', level: 2,
    tip: '乘 11：两头一拉，中间相加（满十进一）；首同尾合十：头×(头+1)写前面，尾×尾写后两位；十几乘十几：(首数+尾)×10 + 尾×尾',
    gen(r) {
      const kind = r.int(0, 2);
      if (kind === 0) {
        const n = r.until(() => r.int(12, 98), (x) => x % 10 !== 0);
        const t = Math.floor(n / 10), u = n % 10, s = t + u, P = n * 11;
        if (r.chance(0.65)) {
          return {
            q: `用“乘 11”的速算规律算一算：${n} × 11 = {0}`,
            answer: [num(P)],
            steps: [
              '两位数乘 11 的规律：两头一拉，中间相加（满十向前一位进 1）',
              `把 ${t} 和 ${u} 拉开，中间算 ${t} + ${u} = ${s}`,
              s >= 10 ? `${s} 满 10 了，中间写 ${s - 10}，向百位进 1：百位变成 ${t} + 1 = ${t + 1}，得 ${P}` : `把 ${s} 填在中间，得 ${P}`,
            ],
            hint: '两头一拉，中间相加，注意有没有进位',
          };
        }
        return {
          q: `一个两位数乘 11，积是 ${P}。这个两位数是 {0}。`,
          answer: [num(n)],
          steps: [
            '两位数乘 11 是“两头一拉，中间相加（满十进一）”',
            `积 ${P} 的个位是 ${u}，所以原数的个位是 ${u}`,
            s >= 10 ? `看${P >= 1000 ? '前两位' : '百位'} ${Math.floor(P / 100)} 和十位 ${Math.floor(P / 10) % 10}：因为有进位，原数十位是 ${Math.floor(P / 100)} - 1 = ${t}` : `原数十位是 ${t}，检查中间 ${t} + ${u} = ${s} ✓`,
            `验算：${n} × 11 = ${P} ✓`,
          ],
          hint: '积的个位就是原数的个位，再看有没有进位',
        };
      }
      if (kind === 1) {
        const t = r.int(2, 9);
        const u = r.chance(0.3) ? r.pick([1, 9]) : r.int(2, 8);
        const a = t * 10 + u, b = t * 10 + (10 - u), P = a * b;
        const head = t * (t + 1), tail = u * (10 - u);
        if (r.chance(0.65)) {
          const ex = a === 24 || a === 26 ? '43 × 47 = 2021，52 × 58 = 3016' : '24 × 26 = 624，32 × 38 = 1216';
          return {
            q: `观察“首同尾合十”的规律：${ex}。\n按规律直接算：${a} × ${b} = {0}`,
            answer: [num(P)],
            steps: [
              `两个数十位都是 ${t}，个位 ${u} + ${10 - u} = 10，符合“首同尾合十”`,
              `前半部分：头 × (头 + 1) = ${t} × ${t + 1} = ${head}`,
              `后两位：尾 × 尾 = ${u} × ${10 - u} = ${tail}${tail < 10 ? `（不足两位，要写成 0${tail}）` : ''}`,
              `合起来是 ${P}`,
            ],
            hint: '头乘“头加 1”写前面，尾乘尾写后面两位',
          };
        }
        return {
          q: `算式 □${u} × □${10 - u} = ${P} 中，两个 □ 表示同一个数字，□ = {0}。`,
          answer: [num(t)],
          steps: [
            `两个数“首同尾合十”（个位 ${u} + ${10 - u} = 10），积的后两位是 ${u} × ${10 - u} = ${String(tail).padStart(2, '0')}`,
            `去掉后两位，前面的 ${head} = □ × (□ + 1)`,
            `想哪两个相邻的自然数相乘得 ${head}：${t} × ${t + 1} = ${head}`,
            `所以 □ = ${t}（验算：${a} × ${b} = ${P} ✓）`,
          ],
          hint: '去掉积的后两位，剩下的数是哪两个相邻数的乘积？',
        };
      }
      const [u1, u2] = r.until(() => [r.int(2, 9), r.int(2, 9)], ([x, y]) => !(x === 2 && y === 3) && !(x === 3 && y === 2) && !(x === 4 && y === 5) && !(x === 5 && y === 4));
      const a = 10 + u1, b = 10 + u2, P = a * b;
      return {
        q: `观察规律：12 × 13 = 156，14 × 15 = 210。\n用“十几乘十几”的速算方法算：${a} × ${b} = {0}`,
        answer: [num(P)],
        steps: [
          '十几乘十几的规律：（第一个数 + 第二个数的个位）× 10 + 两个个位的积',
          `先算 (${a} + ${u2}) × 10 = ${a + u2} × 10 = ${(a + u2) * 10}`,
          `再算两个个位相乘：${u1} × ${u2} = ${u1 * u2}`,
          `合起来：${(a + u2) * 10} + ${u1 * u2} = ${P}`,
        ],
        hint: '第一个数加第二个数的个位再添一个 0，最后加上两个个位的积',
      };
    },
  },
  {
    id: 'g3b-x-mul-change', grade: 3, term: 2, unit: '两位数乘两位数', name: '积的变化规律', level: 2, process: true,
    tip: '一个因数乘几（或除以几），另一个因数不变，积也乘几（或除以几）；一个因数增加 k，积就增加 k 个另一个因数',
    gen(r) {
      const kind = r.int(0, 2);
      if (kind === 0) {
        const a = r.int(12, 36), b = r.int(11, 25), P = a * b;
        const [m, d] = r.until(() => [r.pick([2, 3, 4, 5, 6, 8, 9, 10]), r.pick([2, 3, 4, 5, 6])], ([x, y]) => x !== y && (P * x) % y === 0);
        const ans = (P * m) / d;
        return {
          q: `两个数相乘的积是 ${P}。如果一个因数乘 ${m}，另一个因数除以 ${d}，现在的积是 {0}。`,
          answer: [num(ans)],
          steps: [
            `一个因数乘 ${m}，积也乘 ${m}：${P} × ${m} = ${P * m}`,
            `另一个因数除以 ${d}，积也除以 ${d}：${P * m} ÷ ${d} = ${ans}`,
            `所以现在的积是 ${ans}`,
          ],
          hint: '积跟着两个因数一起变化：先乘再除',
        };
      }
      if (kind === 1) {
        const a = r.int(12, 65), k = r.int(2, 9), inc = r.bool(), D = a * k;
        return {
          q: `两个数相乘，如果一个因数不变，另一个因数${inc ? '增加' : '减少'} ${k}，积就${inc ? '增加' : '减少'} ${D}。不变的那个因数是 {0}。`,
          answer: [num(a)],
          steps: [
            `另一个因数${inc ? '增加' : '减少'} ${k}，积就${inc ? '多' : '少'}了 ${k} 个不变的因数`,
            `所以不变的因数 = ${D} ÷ ${k} = ${a}`,
            `检查：${a} × ${k} = ${D} ✓`,
          ],
          hint: `积变化了 ${D}，相当于几个不变的因数？`,
        };
      }
      const [a, b, k1, k2] = r.until(() => [r.int(12, 48), r.int(12, 48), r.int(2, 8), r.int(2, 8)], ([x, y, p, q]) => x !== y && p !== q);
      const D1 = a * k2, D2 = b * k1;
      return {
        q: `两个数相乘，如果第一个因数不变、第二个因数增加 ${k2}，积就增加 ${D1}；如果第二个因数不变、第一个因数减少 ${k1}，积就减少 ${D2}。原来的积是 {0}。`,
        answer: [num(a * b)],
        steps: [
          `第二个因数增加 ${k2}，积增加 ${D1}，说明第一个因数是 ${D1} ÷ ${k2} = ${a}`,
          `第一个因数减少 ${k1}，积减少 ${D2}，说明第二个因数是 ${D2} ÷ ${k1} = ${b}`,
          `原来的积：${a} × ${b} = ${a * b}`,
          vMul(a, b),
        ],
        hint: '分别用积的变化除以因数的变化，先求出两个因数',
      };
    },
  },
  {
    id: 'g3b-x-mul-wrong', grade: 3, term: 2, unit: '两位数乘两位数', name: '看错因数反推正确积', level: 3, process: true,
    tip: '先看把因数看大（小）了多少，用“积的差 ÷ 因数的差”算出没看错的那个因数，再算正确的积',
    gen(r) {
      const n = r.name(), kind = r.int(0, 2);
      if (kind === 0) {
        const isTens = r.chance(0.4);
        const [a, a2, oldD, newD, b] = r.until(() => {
          const t = r.int(1, 8), u = r.int(1, 9), bb = r.int(12, 85);
          if (isTens) { const t2 = r.int(1, 9); return [t * 10 + u, t2 * 10 + u, t, t2, bb]; }
          const u2 = r.int(1, 9); return [t * 10 + u, t * 10 + u2, u, u2, bb];
        }, ([x, x2, o, nw, bb]) => o !== nw && Math.abs(o - nw) >= 2 && Math.abs(o - nw) <= 7 && bb % 10 !== 0 && x * bb <= 5000);
        const df = Math.abs(a2 - a), diff = df * b, more = a2 > a;
        return {
          q: `${n}算一道两位数乘两位数时，把其中一个因数 ${a} ${isTens ? '十' : '个'}位上的 ${oldD} 看成了 ${newD}，算出的积比正确的积${more ? '多' : '少'}了 ${diff}。正确的积是 {0}。`,
          answer: [num(a * b)],
          steps: [
            `把 ${a} 看成了 ${a2}，这个因数${more ? '多了' : '少了'} ${Math.max(a, a2)} - ${Math.min(a, a2)} = ${df}`,
            `积${more ? '多' : '少'}的 ${diff}，正好是 ${df} 个另一个因数`,
            `另一个因数：${diff} ÷ ${df} = ${b}`,
            `正确的积：${a} × ${b} = ${a * b}`,
            vMul(a, b),
          ],
          hint: '看错后，这个因数变大或变小了多少？',
        };
      }
      if (kind === 1) {
        const [a, t, u] = r.until(() => [r.int(12, 85), r.int(1, 5), r.int(1, 8)], ([x, y, z]) => y + z <= 9 && x * (y * 10 + z) <= 5000);
        const b = t * 10 + u, wrong = a * (t + u);
        return {
          q: `${n}用竖式算一个两位数乘 ${b} 时，忘了把用十位上的 ${t} 乘得的积和十位对齐，错和个位对齐相加了，结果得 ${wrong}。正确的积是 {0}。`,
          answer: [num(a * b)],
          steps: [
            `用个位 ${u} 乘得 ${u} 个这个数；用十位 ${t} 乘本应是 ${t * 10} 个，错和个位对齐就只算了 ${t} 个`,
            `两次加起来，一共只算了这个数的 ${u} + ${t} = ${t + u} 倍`,
            `原来的两位数：${wrong} ÷ ${t + u} = ${a}`,
            `正确的积：${a} × ${b} = ${a * b}`,
            vMul(a, b),
          ],
          hint: '错位后，十位上的数字实际上只当成几来乘了？',
        };
      }
      const [a, t, u] = r.until(() => [r.int(12, 75), r.int(2, 8), r.int(1, 9)], ([x, y, z]) => x * (y * 10 + z) <= 5000);
      const b = t * 10 + u, b2 = t * 10, wrong = a * b2;
      return {
        q: `${n}算一个两位数乘 ${b} 时，把 ${b} 错看成了 ${b2}，算出的积是 ${wrong}。正确的积是 {0}。`,
        answer: [num(a * b)],
        steps: [
          `另一个因数没有看错，先用错算式求出它：${wrong} ÷ ${b2} = ${a}`,
          `再算正确的积：${a} × ${b} = ${a * b}`,
          vMul(a, b),
        ],
        hint: '先用错误的积除以看错的因数，求出另一个因数',
      };
    },
  },
  {
    id: 'g3b-x-mul-digits', grade: 3, term: 2, unit: '两位数乘两位数', name: '积的位数和末尾的 0', level: 2,
    tip: '判断位数从边界试算；判断末尾 0 的个数，不仅看因数末尾有几个 0，还要看 5 × 双数会不会产生新的 0',
    gen(r) {
      const kind = r.int(0, 2);
      if (kind === 0) {
        const [u, b] = r.until(() => [r.int(0, 9), r.int(12, 78)], ([x, y]) => (10 + x) * y < 1000 && (90 + x) * y >= 1000);
        const ok3 = [], ok4 = [];
        for (let d = 1; d <= 9; d++) ((d * 10 + u) * b < 1000 ? ok3 : ok4).push(d);
        const ask3 = r.bool(), ans = ask3 ? Math.max(...ok3) : Math.min(...ok4);
        const near = ask3 ? ans + 1 : ans - 1;
        return {
          q: `算式 □${u} × ${b}，要使积是${ask3 ? '三' : '四'}位数，□ 里${ask3 ? '最大' : '最小'}填 {0}。`,
          answer: [num(ans)],
          steps: [
            `从边界试一试：1000 ÷ ${b} 大约是 ${Math.floor(1000 / b)}`,
            `填 ${ans} 时：${ans * 10 + u} × ${b} = ${(ans * 10 + u) * b}（是${ask3 ? '三' : '四'}位数 ✓）`,
            `填 ${near} 时：${near * 10 + u} × ${b} = ${(near * 10 + u) * b}（是${ask3 ? '四' : '三'}位数 ✗）`,
            `所以 □ 里${ask3 ? '最大' : '最小'}填 ${ans}`,
          ],
          hint: '先估一估几十乘另一个数接近 1000，再把相邻两个数算出来比一比',
        };
      }
      if (kind === 1) {
        const specs = [
          { f: (d) => `25 × ${d}0`, v: (d) => 25 * d * 10, z: 3, why: '25 × 4 = 100，后面自带 1 个 0，所以 □ 是 4 的倍数时末尾有 3 个 0' },
          { f: (d) => `75 × ${d}0`, v: (d) => 75 * d * 10, z: 3, why: '75 × 4 = 300，后面自带 1 个 0，所以 □ 是 4 的倍数时末尾有 3 个 0' },
          { f: (d) => `50 × ${d}0`, v: (d) => 50 * d * 10, z: 3, why: '两个因数末尾已有 2 个 0，5 × 双数又多 1 个 0，所以 □ 填双数' },
          { f: (d) => `50 × ${d}0`, v: (d) => 50 * d * 10, z: 2, why: '两个因数末尾已有 2 个 0，不能再多出 0，所以 5 × □ 末尾不能是 0，□ 填单数' },
          { f: (d) => `${d}5 × 40`, v: (d) => (d * 10 + 5) * 40, z: 3, why: '40 = 4 × 10，要末尾有 3 个 0，□5 必须是 25 的倍数（25 或 75）' },
          { f: (d) => `${d}5 × 20`, v: (d) => (d * 10 + 5) * 20, z: 2, why: '□5 × 2 末尾本来是 0（凑出 2 个 0），不能是 50 的倍数，所以 □5 不能是 25、75？不对：25×20=500 也是 2 个 0，只有 50 的倍数才 3 个 0，□5 都是奇数，所以 1～9 都是 2 个 0' },
          { f: (d) => `15 × ${d}0`, v: (d) => 15 * d * 10, z: 2, why: '因数末尾已有 1 个 0，15 × 双数末尾多 1 个 0，共 2 个 0' },
          { f: (d) => `35 × ${d}0`, v: (d) => 35 * d * 10, z: 2, why: '因数末尾已有 1 个 0，35 × 双数末尾多 1 个 0，共 2 个 0' },
          { f: (d) => `45 × ${d}0`, v: (d) => 45 * d * 10, z: 2, why: '因数末尾已有 1 个 0，45 × 双数末尾多 1 个 0，共 2 个 0' },
          { f: (d) => `65 × ${d}0`, v: (d) => 65 * d * 10, z: 2, why: '因数末尾已有 1 个 0，65 × 双数末尾多 1 个 0，共 2 个 0' },
          { f: (d) => `${d}0 × 25`, v: (d) => d * 10 * 25, z: 2, why: '25 × 双数（非 4 的倍数）得整五十，再添 1 个 0 正好 2 个 0；填 4、8 会得到 3 个 0' },
          { f: (d) => `${d}5 × 80`, v: (d) => (d * 10 + 5) * 80, z: 3, why: '80 = 8 × 10，□5 × 8 要是整百，□5 须是 25 的倍数（25、75）' },
          { f: (d) => `20 × ${d}5`, v: (d) => 20 * (d * 10 + 5), z: 2, why: '20 × □5 = 10 × (2 × □5)，2 × □5 是整十且不是整百，所以 1～9 都可以' },
          { f: (d) => `40 × ${d}5`, v: (d) => 40 * (d * 10 + 5), z: 2, why: '40 × 25 = 1000、40 × 75 = 3000 有 3 个 0，其余的 □5 乘 40 正好有 2 个 0' },
        ].filter((sp) => {
          const ok = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => tailZeros(sp.v(d)) === sp.z);
          return ok.length >= 2 && ok.length <= 7;
        });
        const sp = r.pick(specs);
        const ok = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => tailZeros(sp.v(d)) === sp.z);
        const mode = r.pick(['min', 'max', 'count']);
        const ans = mode === 'min' ? Math.min(...ok) : mode === 'max' ? Math.max(...ok) : ok.length;
        const ask = mode === 'min' ? '最小填 {0}' : mode === 'max' ? '最大填 {0}' : '可以填的数有 {0} 个';
        return {
          q: `算式 ${sp.f('□')}，要使积的末尾正好有 ${sp.z} 个 0，□ 里${ask}。`,
          answer: [mode === 'count' ? num(ans, '个') : num(ans)],
          steps: [
            sp.why,
            `逐个检验，满足积的末尾正好有 ${sp.z} 个 0 的 □ 有：${ok.join('、')}（如 ${sp.f(ok[0])} = ${sp.v(ok[0])}）`,
            `所以${mode === 'min' ? `最小填 ${ans}` : mode === 'max' ? `最大填 ${ans}` : `共有 ${ans} 个`}`,
            '易错：要看清“正好有几个 0”，比它多 0 的不算',
          ],
          hint: '先看因数末尾本身有几个 0，再看 5 乘双数会不会再凑出 0',
        };
      }
      const z = r.pick([2, 3]);
      const mkPair = (targetZ) => r.until(() => {
        const pool = targetZ === 3
          ? [[25, 40], [25, 80], [75, 40], [75, 80], [50, 20], [50, 40], [50, 60], [50, 80], [40, 25], [80, 25], [40, 75], [80, 75]]
          : [[r.int(1, 9) * 10, r.int(1, 9) * 10], [r.pick([15, 25, 35, 45, 55, 65, 75, 85]), r.pick([20, 40, 60, 80])], [r.int(12, 88), r.int(1, 9) * 10], [r.int(12, 48) * 2, r.pick([15, 25, 35, 45, 55, 65, 75])]];
        return r.pick(pool);
      }, ([a, b]) => a >= 10 && a <= 99 && b >= 10 && b <= 99 && tailZeros(a * b) === targetZ);
      const right = mkPair(z);
      const wrongs = [];
      const seen = new Set([`${right[0]} × ${right[1]}`]);
      while (wrongs.length < 3) {
        const w = mkPair(z === 3 ? r.pick([1, 2, 2]) : r.pick([1, 1, 3]));
        const key = `${w[0]} × ${w[1]}`;
        if (!seen.has(key)) { seen.add(key); wrongs.push(w); }
      }
      const str = ([a, b]) => `${a} × ${b}`;
      return {
        q: `下面算式中，积的末尾正好有 ${z} 个 0 的是 {0}。`,
        answer: [choice(r, str(right), wrongs.map(str))],
        steps: [
          '把每个算式算一算，数清楚末尾有几个 0：',
          [right, ...wrongs].map(([a, b]) => `${a} × ${b} = ${a * b}（${tailZeros(a * b)} 个 0）`).join('，'),
          `积的末尾正好有 ${z} 个 0 的是 ${str(right)}`,
          '易错：不能只数因数末尾有几个 0，还要注意 5 和双数相乘会多出 0',
        ],
        hint: '把 0 前面的数也乘一乘，看看会不会多出新的 0',
      };
    },
  },
  {
    id: 'g3b-x-mul-word', grade: 3, term: 2, unit: '两位数乘两位数', name: '连乘连除多步应用题', level: 2, process: true,
    tip: '读清隐含条件（如“1 个来回 = 2 个单程”“提前几天”），分步列式，每一步想清求的是什么',
    gen(r) {
      const n = r.name(), kind = r.int(0, 3);
      if (kind === 0) {
        if (r.bool()) {
          const L = r.pick([25, 30, 40, 50]), k = r.int(2, 6), d = r.int(6, 15);
          const day = L * 2 * k, tot = day * d;
          return {
            q: `游泳池泳道长 ${L} 米，${n}每天游 ${k} 个来回，连续游了 ${d} 天。一共游了多少米？`,
            answer: [num(tot, '米')],
            steps: [
              `注意：1 个来回要游 2 个泳道长，是 ${L} × 2 = ${L * 2}（米）`,
              `每天游 ${k} 个来回：${L * 2} × ${k} = ${day}（米）`,
              `连续游 ${d} 天：${day} × ${d} = ${tot}（米）`,
              '易错：别忘了“1 个来回”要乘 2',
            ],
            hint: '1 个来回是多少米？',
          };
        }
        const L = r.pick([200, 250, 300, 350, 400, 450, 500]), d = r.int(5, 14);
        const day = L * 4, tot = day * d;
        return {
          q: `${n}家离学校 ${L} 米，每天上午、下午各往返学校 1 次（每天走 2 个来回）。${d} 天一共要走多少米？`,
          answer: [num(tot, '米')],
          steps: [
            `1 个来回是 ${L} × 2 = ${L * 2}（米），每天 2 个来回是 ${L * 2} × 2 = ${day}（米）`,
            `${d} 天一共走：${day} × ${d} = ${tot}（米）`,
            `答：一共要走 ${tot} 米。`,
          ],
          hint: '每天走了几个单程？',
        };
      }
      if (kind === 1) {
        const [u, a1, b1, a2, b2] = r.until(() => [r.int(4, 15), r.int(2, 5), r.int(2, 5), r.int(3, 8), r.int(3, 8)], ([, x1, y1, x2, y2]) => (x1 !== x2 || y1 !== y2) && x1 * y1 !== x2 * y2);
        const T1 = u * a1 * b1, T2 = u * a2 * b2;
        const ctx = r.pick([
          { q: `${a1} 辆同样的卡车 ${b1} 次一共运货 ${T1} 吨。照这样计算，${a2} 辆这样的卡车 ${b2} 次一共能运货多少吨？`, s1: `1 辆卡车 1 次运：${T1} ÷ ${a1} ÷ ${b1} = ${u}（吨）`, s2: `${a2} 辆卡车 ${b2} 次运：${u} × ${a2} × ${b2} = ${T2}（吨）`, u: '吨' },
          { q: `${a1} 台抽水机 ${b1} 小时一共抽水 ${T1} 吨。照这样计算，${a2} 台这样的抽水机 ${b2} 小时能抽水多少吨？`, s1: `1 台抽水机 1 小时抽：${T1} ÷ ${a1} ÷ ${b1} = ${u}（吨）`, s2: `${a2} 台 ${b2} 小时抽：${u} × ${a2} × ${b2} = ${T2}（吨）`, u: '吨' },
          { q: `${a1} 名工人 ${b1} 小时一共加工零件 ${T1} 个。照这样计算，${a2} 名工人 ${b2} 小时能加工多少个零件？`, s1: `1 名工人 1 小时加工：${T1} ÷ ${a1} ÷ ${b1} = ${u}（个）`, s2: `${a2} 名工人 ${b2} 小时加工：${u} × ${a2} × ${b2} = ${T2}（个）`, u: '个' },
        ]);
        return {
          q: ctx.q,
          answer: [num(T2, ctx.u)],
          steps: ['先用连除算出“1 份 1 次”是多少，再用连乘算要求的总数', ctx.s1, ctx.s2, `答：一共 ${T2} ${ctx.u}。`],
          hint: '先求 1 辆（台、名）1 次（小时）是多少',
        };
      }
      if (kind === 2) {
        const [a, b, d] = r.until(() => [r.int(12, 36), r.int(10, 20), r.int(4, 9)], ([x, y, z]) => y > z + 1 && (x * y) % z === 0);
        const tot = a * b, early = b - d, ans = tot / d;
        const t = r.pick([
          { q: `工程队原计划每天修路 ${a} 米，${b} 天修完。实际提前 ${early} 天修完，实际每天修多少米？`, s1: `先求这条路总长：${a} × ${b} = ${tot}（米）`, s2: `实际用了：${b} - ${early} = ${d}（天）`, s3: `实际每天修：${tot} ÷ ${d} = ${ans}（米）`, u: '米' },
          { q: `${n}原计划每天看书 ${a} 页，${b} 天看完一本故事书。实际提前 ${early} 天看完，实际平均每天看多少页？`, s1: `先求这本书总页数：${a} × ${b} = ${tot}（页）`, s2: `实际看了：${b} - ${early} = ${d}（天）`, s3: `实际每天看：${tot} ÷ ${d} = ${ans}（页）`, u: '页' },
        ]);
        return {
          q: t.q,
          answer: [num(ans, t.u)],
          steps: ['路的总长（书的总页数）不变，先用乘法求出总量', t.s1, t.s2, t.s3, `答：实际每天 ${ans} ${t.u}。`],
          hint: '先算总量，再看实际用了几天',
        };
      }
      const [r1, c1, g, s] = r.until(() => [r.int(14, 28), r.int(18, 32), r.int(8, 16), r.int(36, 48)], ([a, b, c, d]) => a * b !== c * d && Math.abs(a * b - c * d) <= 120);
      const cap = r1 * c1, need = g * s, ok = cap >= need, diff = Math.abs(cap - need);
      return {
        q: `学校礼堂有 ${r1} 排座位，每排有 ${c1} 个座位。三年级有 ${g} 个班，平均每班 ${s} 人。全部去礼堂看演出，座位够吗？{0}；座位和人数相差 {1} 个。`,
        answer: [fixed(['够', '不够'], ok ? '够' : '不够'), num(diff, '个')],
        steps: [
          `先算礼堂一共的座位数：${r1} × ${c1} = ${cap}（个）`,
          `再算三年级一共的人数：${g} × ${s} = ${need}（人）`,
          `${cap} ${ok ? '>' : '<'} ${need}，座位${ok ? '够' : '不够'}`,
          `相差：${Math.max(cap, need)} - ${Math.min(cap, need)} = ${diff}（个）`,
        ],
        hint: '分别算出座位数和总人数，再比较',
      };
    },
  },
];

// ================= 面积 =================
/** 凹字形配图：总宽 W、总高 H、顶部居中缺口宽 nw、深 nh */
function uShapeFig(W, H, nw, nh, u) {
  const s1 = (W - nw) / 2;
  const pts = [[0, 0], [W, 0], [W, H], [s1 + nw, H], [s1 + nw, H - nh], [s1, H - nh], [s1, H], [0, H]];
  return shape(pts, {
    edgeLabels: [`${W}${u}`, `${H}${u}`],
    dashed: [[[s1, H], [s1 + nw, H]]],
    extra: (f) => {
      const [x1, yTop] = f([s1, H]), [x2] = f([s1 + nw, H]), [, yBot] = f([s1, H - nh]);
      return fig.text((x1 + x2) / 2, yTop - 14, `${nw}${u}`, { color: C.acc, weight: 'bold' })
        + fig.text(x1 + 8, (yTop + yBot) / 2, `${nh}${u}`, { anchor: 'start', color: C.acc, weight: 'bold' });
    },
  });
}
/** 回字形 / 花坛修小路配图 */
function ringFig(W, H, w, h, u, pathD = null) {
  const Wpx = 420, Hpx = 260, padX = 76, padY = 38;
  const k = Math.min((Wpx - 2 * padX) / W, (Hpx - 2 * padY) / H);
  const rw = W * k, rh = H * k, ox = (Wpx - rw) / 2, oy = (Hpx - rh) / 2;
  const iw = w * k, ih = h * k, ix = (Wpx - iw) / 2, iy = (Hpx - ih) / 2;
  let s = `<rect x="${ox.toFixed(1)}" y="${oy.toFixed(1)}" width="${rw.toFixed(1)}" height="${rh.toFixed(1)}" fill="${pathD ? SHADE : C.fill}" stroke="${C.line}" stroke-width="3"/>`;
  s += `<rect x="${ix.toFixed(1)}" y="${iy.toFixed(1)}" width="${iw.toFixed(1)}" height="${ih.toFixed(1)}" fill="${pathD ? '#d7f3d0' : '#fff'}" stroke="${C.line}" stroke-width="2.5"/>`;
  if (pathD) {
    s += fig.text(ix + iw / 2, iy + ih / 2 - 10, `花坛 ${w}${u}×${h}${u}`, { size: 15, weight: 'bold' });
    const rx = ix + iw, rx2 = ox + rw, midY = oy + rh / 2;
    s += `<line x1="${rx.toFixed(1)}" y1="${midY.toFixed(1)}" x2="${rx2.toFixed(1)}" y2="${midY.toFixed(1)}" stroke="${C.acc}" stroke-width="2.5"/>`;
    s += fig.text(rx2 + 8, midY, `路宽${pathD}${u}`, { anchor: 'start', color: C.acc, weight: 'bold', size: 15 });
  } else {
    s += fig.text(ox + rw / 2, oy + rh + 18, `${W}${u}`);
    s += fig.text(ox - 10, oy + rh / 2, `${H}${u}`, { anchor: 'end' });
    s += fig.text(ix + iw / 2, iy + ih - 14, `${w}${u}`, { size: 15, color: C.acc, weight: 'bold' });
    s += fig.text(ix + iw - 8, iy + ih / 2, `${h}${u}`, { anchor: 'end', size: 15, color: C.acc, weight: 'bold' });
  }
  return fig.raw(Wpx, Hpx, s);
}
/** 十字小路配图 */
function crossPathFig(W, H, d, u) {
  const Wpx = 420, Hpx = 260, padX = 82, padY = 42;
  const k = Math.min((Wpx - 2 * padX) / W, (Hpx - 2 * padY) / H);
  const rw = W * k, rh = H * k, ox = (Wpx - rw) / 2, oy = (Hpx - rh) / 2;
  const dp = Math.max(18, d * k), hx = ox + rw * 0.44, hy = oy + rh * 0.42;
  let s = `<rect x="${ox.toFixed(1)}" y="${oy.toFixed(1)}" width="${rw.toFixed(1)}" height="${rh.toFixed(1)}" fill="#d7f3d0" stroke="${C.line}" stroke-width="3"/>`;
  s += `<rect x="${ox.toFixed(1)}" y="${hy.toFixed(1)}" width="${rw.toFixed(1)}" height="${dp.toFixed(1)}" fill="#fff" stroke="${C.dash}" stroke-width="1.5"/>`;
  s += `<rect x="${hx.toFixed(1)}" y="${oy.toFixed(1)}" width="${dp.toFixed(1)}" height="${rh.toFixed(1)}" fill="#fff" stroke="${C.dash}" stroke-width="1.5"/>`;
  s += `<rect x="${ox.toFixed(1)}" y="${oy.toFixed(1)}" width="${rw.toFixed(1)}" height="${rh.toFixed(1)}" fill="none" stroke="${C.line}" stroke-width="3"/>`;
  s += fig.text(ox + rw / 2, oy + rh + 18, `${W}${u}`);
  s += fig.text(ox - 10, oy + rh / 2, `${H}${u}`, { anchor: 'end' });
  s += fig.text(hx + dp / 2, oy - 14, `路宽${d}${u}`, { color: C.acc, weight: 'bold', size: 15 });
  s += fig.text(ox + rw + 8, hy + dp / 2, `路宽${d}${u}`, { anchor: 'start', color: C.acc, weight: 'bold', size: 15 });
  return fig.raw(Wpx, Hpx, s);
}
/** 凸字形配图 */
function tShapeFig(W, h1, w2, h2, u) {
  const s1 = (W - w2) / 2;
  const pts = [[0, 0], [W, 0], [W, h1], [s1 + w2, h1], [s1 + w2, h1 + h2], [s1, h1 + h2], [s1, h1], [0, h1]];
  return shape(pts, {
    edgeLabels: [`${W}${u}`, `${h1}${u}`, '', `${h2}${u}`, `${w2}${u}`],
    dashed: [[[s1, h1], [s1 + w2, h1]]],
  });
}

const TILE_PAIR_POOL = (() => {
  const out = [];
  for (let L = 4; L <= 12; L++) for (let W = 3; W <= 8; W++) if (L > W) {
    for (const a of [2, 3, 4, 5, 6]) for (const b of [2, 3, 4, 5, 6]) {
      if (a === b || (L * 10) % a || (W * 10) % a || (L * 10) % b || (W * 10) % b) continue;
      const n1 = ((L * 10) / a) * ((W * 10) / a), n2 = ((L * 10) / b) * ((W * 10) / b);
      const prices = [];
      for (let x = 4; x <= 20; x++) {
        const c1 = n1 * x;
        if (c1 > 8000) break;
        for (let y = 6; y <= 30; y++) {
          const c2 = n2 * y;
          if (c2 > 8000) break;
          if (c1 !== c2 && Math.abs(c1 - c2) <= 2000) prices.push([x, y]);
        }
      }
      if (prices.length) out.push([L, W, a, b, n1, n2, prices]);
    }
  }
  return out;
})();
const TILE_EXACT_POOL = (() => {
  const out = [];
  for (let L = 24; L <= 72; L++) for (let W = 18; W <= Math.min(54, L - 1); W++) {
    const ok = [3, 4, 5, 6, 7, 8, 9].filter((s) => L % s === 0 && W % s === 0);
    if (!ok.length) continue;
    const no = [3, 4, 5, 6, 7, 8, 9].filter((s) => L % s !== 0 || W % s !== 0);
    const traps = no.filter((s) => (L * W) % (s * s) === 0);
    if (no.length >= 3 && traps.length) out.push([L, W, ok, traps, no]);
  }
  return out;
})();

const AREA_A = [
  {
    id: 'g3b-x-area-composite', grade: 3, term: 2, unit: '面积', name: '割补法求组合图形面积', level: 2, process: true,
    tip: '不规则图形先“切”成几个长方形相加，或“补”成大长方形再减去空白部分；十字小路可以把草坪平移拼成一个小长方形',
    gen(r) {
      const kind = r.int(0, 3), u = r.pick(['米', '厘米']);
      if (kind === 0) {
        const [W, H, nw, nh] = r.until(() => [r.int(10, 24), r.int(8, 16), r.int(4, 10), r.int(3, 8)], ([a, b, c, d]) => a > c + 3 && b > d + 2 && (a - c) % 2 === 0 && c / a >= 0.35 && d / b >= 0.3);
        const big = W * H, cut = nw * nh, ans = big - cut;
        return {
          q: '求下面图形的面积（图中的角都是直角）。',
          fig: uShapeFig(W, H, nw, nh, u),
          answer: [num(ans, `平方${u}`)],
          steps: [
            '用补全法：把上面缺口补上，变成一个完整的大长方形',
            `大长方形面积：${W} × ${H} = ${big}（平方${u}）`,
            `补上的缺口面积：${nw} × ${nh} = ${cut}（平方${u}）`,
            `图形面积：${big} - ${cut} = ${ans}（平方${u}）`,
          ],
          hint: '沿着虚线把缺口补上，变成什么图形？',
        };
      }
      if (kind === 1) {
        if (r.bool()) {
          const [w, h, d] = r.until(() => [r.int(6, 16), r.int(4, 12), r.int(1, 3)], ([a, b, dd]) => a > b && (a + 2 * dd) * (b + 2 * dd) <= 500);
          const W = w + 2 * d, H = h + 2 * d, ans = W * H - w * h;
          return {
            q: `一个长方形花坛长 ${w} 米、宽 ${h} 米，在花坛四周铺一圈宽 ${d} 米的小路（如图）。小路的面积是多少平方米？`,
            fig: ringFig(W, H, w, h, '米', d),
            answer: [num(ans, '平方米')],
            steps: [
              `大长方形的长和宽，两边各增加 ${d} 米（一共增加 2 个 ${d} 米）`,
              `大长方形的长：${w} + ${d} × 2 = ${W}（米），宽：${h} + ${d} × 2 = ${H}（米）`,
              `大长方形面积：${W} × ${H} = ${W * H}（平方米），花坛面积：${w} × ${h} = ${w * h}（平方米）`,
              `小路面积：${W * H} - ${w * h} = ${ans}（平方米）`,
              `易错：花坛四周都有小路，长和宽要各加 ${2 * d} 米，不是只加 ${d} 米`,
            ],
            hint: '连花坛带小路合起来的大长方形，长和宽各是多少？',
          };
        }
        const [W, H, w, h] = r.until(() => [r.int(10, 22), r.int(8, 16), r.int(4, 12), r.int(3, 9)], ([a, b, c, d]) => a - c >= 4 && b - d >= 4 && c / a >= 0.4 && d / b >= 0.35);
        const ans = W * H - w * h;
        return {
          q: '求下面涂色部分（回字形）的面积。',
          fig: ringFig(W, H, w, h, u),
          answer: [num(ans, `平方${u}`)],
          steps: [
            '涂色面积 = 外面大长方形面积 - 里面空白长方形面积',
            `大长方形：${W} × ${H} = ${W * H}（平方${u}）`,
            `空白长方形：${w} × ${h} = ${w * h}（平方${u}）`,
            `涂色面积：${W * H} - ${w * h} = ${ans}（平方${u}）`,
          ],
          hint: '用大长方形面积减去中间空白部分面积',
        };
      }
      if (kind === 2) {
        const [W, H, d] = r.until(() => [r.int(12, 30), r.int(8, 20), r.int(1, 4)], ([a, b, dd]) => a > b && b - dd >= 5);
        const ans = (W - d) * (H - d);
        return {
          q: `一块长 ${W} 米、宽 ${H} 米的长方形草坪，中间修了两条宽 ${d} 米的十字小路（如图）。草坪的面积是多少平方米？`,
          fig: crossPathFig(W, H, d, '米'),
          answer: [num(ans, '平方米')],
          steps: [
            '用平移法：把四块草坪往一起拼，去掉横、竖两条小路，正好拼成一个新长方形',
            `新长方形的长：${W} - ${d} = ${W - d}（米），宽：${H} - ${d} = ${H - d}（米）`,
            `草坪面积：${W - d} × ${H - d} = ${ans}（平方米）`,
            `易错：如果用总面积直接减两条路（${W}×${d} + ${H}×${d}），中间交叉的 ${d}×${d} 会多减一次`,
          ],
          hint: '把四块草坪平移拼到一起，长和宽各少了多少？',
        };
      }
      const [W, h1, w2, h2] = r.until(() => [r.int(10, 22), r.int(3, 8), r.int(4, 12), r.int(3, 8)], ([a, b, c, d]) => a > c + 3 && (a - c) % 2 === 0 && c / a >= 0.35);
      const A1 = W * h1, A2 = w2 * h2, ans = A1 + A2;
      return {
        q: '求下面“凸”字形图形的面积（图中的角都是直角）。',
        fig: tShapeFig(W, h1, w2, h2, u),
        answer: [num(ans, `平方${u}`)],
        steps: [
          '沿虚线把图形分成上下两个长方形',
          `下面长方形：${W} × ${h1} = ${A1}（平方${u}）`,
          `上面长方形：${w2} × ${h2} = ${A2}（平方${u}）`,
          `合起来：${A1} + ${A2} = ${ans}（平方${u}）`,
        ],
        hint: '沿着虚线分成上下两个长方形分别求面积',
      };
    },
  },
  {
    id: 'g3b-x-area-same-perim', grade: 3, term: 2, unit: '面积', name: '周长相等时面积谁最大', level: 2, process: true,
    tip: '周长相等的长方形和正方形，长和宽越接近，面积越大；能围成正方形时正方形面积最大，宽是 1 时面积最小',
    gen(r) {
      const kind = r.int(0, 2), u = r.pick(['厘米', '米']);
      if (kind === 0) {
        const [l, w] = r.until(() => [r.int(8, 24), r.int(2, 14)], ([a, b]) => a > b + 1 && (a + b) % 2 === 0);
        const s = (l + w) / 2, Ar = l * w, As = s * s, diff = As - Ar;
        return {
          q: `一个长方形长 ${l} ${u}、宽 ${w} ${u}，一个正方形和它的周长相等。正方形的面积是 {0} 平方${u}，比长方形的面积大 {1} 平方${u}。`,
          answer: [num(As, `平方${u}`), num(diff, `平方${u}`)],
          steps: [
            `长方形的周长：(${l} + ${w}) × 2 = ${2 * (l + w)}（${u}）`,
            `正方形的边长：${2 * (l + w)} ÷ 4 = ${s}（${u}）`,
            `正方形的面积：${s} × ${s} = ${As}（平方${u}），长方形的面积：${l} × ${w} = ${Ar}（平方${u}）`,
            `面积相差：${As} - ${Ar} = ${diff}（平方${u}）`,
          ],
          hint: '先算周长，再求正方形的边长',
        };
      }
      if (kind === 1) {
        const S = r.int(7, 22), P = 2 * S;
        const a = Math.floor(S / 2), b = Math.ceil(S / 2), maxA = a * b, minA = 1 * (S - 1);
        const isSq = a === b;
        return {
          q: `用一根长 ${P} ${u}的铁丝围成边长是整${u}数的${isSq ? '长方形或正方形' : '长方形'}，围成的图形面积最大是 {0} 平方${u}，最小是 {1} 平方${u}。`,
          answer: [num(maxA, `平方${u}`, '最大'), num(minA, `平方${u}`, '最小')],
          steps: [
            `长 + 宽 = 周长 ÷ 2 = ${P} ÷ 2 = ${S}（${u}）`,
            '和一定时，长和宽越接近，面积越大；差得越远，面积越小',
            isSq ? `长和宽相等（围成正方形）时最大：边长 ${a} ${u}，面积 ${a} × ${a} = ${maxA}（平方${u}）` : `${S} 是单数，不能围成正方形，长和宽相差 1 时最大：${b} × ${a} = ${maxA}（平方${u}）`,
            `宽取 1 ${u}、长取 ${S - 1} ${u}时最小：1 × ${S - 1} = ${minA}（平方${u}）`,
          ],
          hint: '先算“长 + 宽”是多少，再看哪一对乘起来最大、哪一对最小',
        };
      }
      const S = r.int(10, 20), P = 2 * S;
      const askMax = r.bool();
      const ws = r.sample(Array.from({ length: Math.floor(S / 2) }, (_, i) => i + 1), 4).sort((x, y) => x - y);
      const fmtRect = (w) => (w === S - w ? `边长 ${w} ${u}的正方形` : `长 ${S - w} ${u}、宽 ${w} ${u}的长方形`);
      const bestW = askMax ? ws[3] : ws[0];
      const right = fmtRect(bestW), wrongs = ws.filter((w) => w !== bestW).map(fmtRect);
      return {
        q: `下面四个图形的周长都是 ${P} ${u}，其中面积${askMax ? '最大' : '最小'}的是 {0}。`,
        answer: [choice(r, right, wrongs)],
        steps: [
          '周长相等的长方形（含正方形），长和宽越接近，面积越大；差得越远，面积越小',
          '算一算各自的面积：' + ws.map((w) => `${S - w} × ${w} = ${(S - w) * w}`).join('，'),
          `所以面积${askMax ? '最大' : '最小'}的是${right}`,
        ],
        hint: '周长一样时，不用全算也能比：看长和宽相差多少',
      };
    },
  },
  {
    id: 'g3b-x-area-tiles', grade: 3, term: 2, unit: '面积', name: '铺地砖的块数和费用', level: 2, process: true,
    tip: '铺地砖先统一单位，再分别用“长 ÷ 砖长”“宽 ÷ 砖宽”算每行铺几块、铺几行；不能整除时不能直接用总面积除以一块砖面积',
    gen(r) {
      const kind = r.int(0, 2);
      if (kind === 0) {
        const [Lm, Wm, s1, s2, n1, n2, prices] = r.pick(TILE_PAIR_POOL);
        const [p1, p2] = r.pick(prices);
        const c1 = n1 * p1, c2 = n2 * p2, cheap = c1 < c2 ? '甲' : '乙';
        return {
          q: `一间客厅长 ${Lm} 米、宽 ${Wm} 米。甲种正方形地砖边长 ${s1} 分米，每块 ${p1} 元；乙种正方形地砖边长 ${s2} 分米，每块 ${p2} 元。选 {0}种地砖更省钱，最少要花 {1} 元。`,
          answer: [fixed(['甲', '乙'], cheap), num(Math.min(c1, c2), '元')],
          steps: [
            `先把客厅长和宽化成分米：长 ${Lm * 10} 分米，宽 ${Wm * 10} 分米`,
            `甲种地砖：(${Lm * 10} ÷ ${s1}) × (${Wm * 10} ÷ ${s1}) = ${n1}（块），总价 ${n1} × ${p1} = ${c1}（元）`,
            `乙种地砖：(${Lm * 10} ÷ ${s2}) × (${Wm * 10} ÷ ${s2}) = ${n2}（块），总价 ${n2} × ${p2} = ${c2}（元）`,
            `${c1} ${c1 < c2 ? '<' : '>'} ${c2}，选${cheap}种更省钱，最少花 ${Math.min(c1, c2)} 元`,
          ],
          hint: '先化成分米，分别算出两种地砖各需要多少块、花多少钱',
        };
      }
      if (kind === 1) {
        const [L, W, s] = r.until(() => [r.int(10, 35), r.int(7, 25), r.int(3, 7)], ([a, b, c]) => {
          const real = Math.floor(a / c) * Math.floor(b / c);
          const naive = Math.floor((a * b) / (c * c));
          return a > b && real >= 4 && naive > real;
        });
        const cols = Math.floor(L / s), rows = Math.floor(W / s), ans = cols * rows;
        const naive = Math.floor((L * W) / (s * s));
        const isPaper = r.bool();
        const q = isPaper
          ? `一张长 ${L} 厘米、宽 ${W} 厘米的长方形彩纸，从中剪出边长 ${s} 厘米的小正方形（不能拼接），最多能剪出 {0} 个。`
          : `一块长 ${L} 分米、宽 ${W} 分米的长方形地面，铺边长 ${s} 分米的正方形地砖（不能切割拼接），最多能完整铺 {0} 块。`;
        const u = isPaper ? '厘米' : '分米', cntU = isPaper ? '个' : '块';
        return {
          q,
          answer: [num(ans, cntU)],
          steps: [
            '不能直接用“总面积 ÷ 一块的面积”，因为剩下的窄条不能拼成整块',
            `沿着长：${L} ÷ ${s} = ${cols}（${cntU}）${L % s ? `…… ${L % s}（${u}）` : '，正好排完'}，最多排 ${cols} ${cntU}`,
            `沿着宽：${W} ÷ ${s} = ${rows}（行）${W % s ? `…… ${W % s}（${u}）` : '，正好排完'}，最多排 ${rows} 行`,
            `一共最多：${cols} × ${rows} = ${ans}（${cntU}）`,
            `易错：如果直接算 (${L}×${W}) ÷ (${s}×${s}) 会误算成 ${naive} ${cntU}`,
          ],
          hint: '沿着长最多能排几个？沿着宽最多能排几行？',
        };
      }
      const [Ldm, Wdm, oks, traps, bads] = r.pick(TILE_EXACT_POOL);
      const good = r.pick(oks), trap = r.pick(traps);
      const rest = r.sample(bads.filter((s) => s !== trap), 2);
      const lbl = (s) => `边长 ${s} 分米`;
      return {
        q: `一间房间地面长 ${Ldm} 分米、宽 ${Wdm} 分米。下面四种正方形地砖中，能正好整块铺满（不需要切割）的是 {0}。`,
        answer: [choice(r, lbl(good), [trap, ...rest].map(lbl))],
        steps: [
          '要正好整块铺满，地砖的边长必须同时能把房间的长和宽都除尽',
          `检验边长 ${good} 分米：${Ldm} ÷ ${good} = ${Ldm / good}，${Wdm} ÷ ${good} = ${Wdm / good}，都能除尽 ✓`,
          `易错：边长 ${trap} 分米的砖面积 ${trap * trap} 虽然能除尽总面积 ${Ldm * Wdm}，但 ${Ldm % trap ? `${Ldm} ÷ ${trap}` : `${Wdm} ÷ ${trap}`} 有余数，不能整铺`,
        ],
        hint: '地砖的边长要同时能除尽房间的长和宽',
      };
    },
  },
];

/** 正方形边长增加 d，面积增加 dA 的示意图 */
function sqGrowFig(d, dA, u) {
  const ox = 84, oy = 38, s = 126, k = 44;
  let g = `<rect x="${ox}" y="${oy}" width="${s}" height="${s}" fill="${C.fill}" stroke="${C.line}" stroke-width="2.5"/>`;
  g += `<rect x="${ox + s}" y="${oy}" width="${k}" height="${s}" fill="${SHADE}" stroke="${C.line}" stroke-width="2"/>`;
  g += `<rect x="${ox}" y="${oy + s}" width="${s}" height="${k}" fill="${SHADE}" stroke="${C.line}" stroke-width="2"/>`;
  g += `<rect x="${ox + s}" y="${oy + s}" width="${k}" height="${k}" fill="#ffad5c" stroke="${C.line}" stroke-width="2"/>`;
  g += fig.text(ox + s / 2, oy + s / 2, '原正方形', { size: 16, weight: 'bold' });
  g += fig.text(ox + s + k / 2, oy - 14, `${d}${u}`, { color: C.acc, weight: 'bold' });
  g += fig.text(ox - 10, oy + s + k / 2, `${d}${u}`, { anchor: 'end', color: C.acc, weight: 'bold' });
  g += fig.text(ox + s + k / 2, oy + s + k / 2, `${d}×${d}`, { size: 13, weight: 'bold' });
  g += fig.text(ox + s + k + 14, oy + (s + k) / 2, `涂色共增 ${dA} 平方${u}`, { anchor: 'start', size: 15, color: C.acc, weight: 'bold' });
  return fig.raw(430, 232, g);
}
/** 长方形长减少 d 变成正方形的示意图 */
function rectShrinkFig(d, dA, u) {
  const ox = 66, oy = 42, s = 136, k = 68;
  let g = `<rect x="${ox}" y="${oy}" width="${s}" height="${s}" fill="${C.fill}" stroke="${C.line}" stroke-width="2.5"/>`;
  g += `<rect x="${ox + s}" y="${oy}" width="${k}" height="${s}" fill="${SHADE}" stroke="${C.line}" stroke-width="2" stroke-dasharray="6 4"/>`;
  g += fig.text(ox + s / 2, oy + s / 2, '正方形', { size: 16, weight: 'bold' });
  g += fig.text(ox + s + k / 2, oy - 14, `减少 ${d}${u}`, { color: C.acc, weight: 'bold', size: 15 });
  g += fig.text(ox + s + k / 2, oy + s / 2 - 10, '面积减少', { size: 13 });
  g += fig.text(ox + s + k / 2, oy + s / 2 + 12, `${dA}平方${u}`, { size: 13, color: C.acc, weight: 'bold' });
  g += fig.text(ox - 10, oy + s / 2, '?', { anchor: 'end', weight: 'bold', size: 18 });
  return fig.raw(360, 206, g);
}
/** 正方形角上剪去长方形的示意图 */
function cornerCutFig(a, p, q, u) {
  const pts = [[0, 0], [a, 0], [a, a - q], [a - p, a - q], [a - p, a], [0, a]];
  return shape(pts, {
    edgeLabels: [`${a}${u}`, '', '', '', '', `${a}${u}`],
    dashed: [[[a - p, a], [a, a]], [[a, a], [a, a - q]]],
    extra: (f) => {
      const [x1, yTop] = f([a - p, a]), [x2] = f([a, a]), [, yMid] = f([a, a - q]);
      return fig.text((x1 + x2) / 2, yTop - 14, `${p}${u}`, { color: C.acc, weight: 'bold' })
        + fig.text(x2 + 10, (yTop + yMid) / 2, `${q}${u}`, { anchor: 'start', color: C.acc, weight: 'bold' });
    },
  });
}
/** 一面靠墙围菜地示意图 */
function wallRectFig(botLab, rightLab, wallOnLong) {
  const Wpx = 380, Hpx = 230, rw = wallOnLong ? 210 : 126, rh = wallOnLong ? 105 : 138;
  const ox = (Wpx - rw) / 2, oy = 46;
  let g = `<rect x="${ox - 34}" y="${oy - 14}" width="${rw + 68}" height="14" fill="#d9dfe8" stroke="${C.line}" stroke-width="2"/>`;
  for (let x = ox - 28; x < ox + rw + 30; x += 14) g += `<line x1="${x}" y1="${oy}" x2="${x + 8}" y2="${oy - 14}" stroke="${C.dash}" stroke-width="1.5"/>`;
  g += fig.text(Wpx / 2, oy - 24, '墙', { size: 16, weight: 'bold', color: C.dash });
  g += `<rect x="${ox}" y="${oy}" width="${rw}" height="${rh}" fill="#d7f3d0" stroke="none"/>`;
  g += `<polyline points="${ox},${oy} ${ox},${oy + rh} ${ox + rw},${oy + rh} ${ox + rw},${oy}" fill="none" stroke="${C.line}" stroke-width="3"/>`;
  if (botLab) g += fig.text(ox + rw / 2, oy + rh + 18, botLab, { weight: 'bold' });
  if (rightLab) g += fig.text(ox + rw + 10, oy + rh / 2, rightLab, { anchor: 'start', weight: 'bold' });
  return fig.raw(Wpx, Hpx, g);
}

const AREA_B = [
  {
    id: 'g3b-x-area-change', grade: 3, term: 2, unit: '面积', name: '增减长宽反求原面积', level: 3, process: true,
    tip: '长变化时，变化的面积 ÷ 长的变化 = 原来的宽；正方形边长增加 d 时，增加的 L 形 = 两个“原边长×d” + 一个“d×d”角块',
    gen(r) {
      const kind = r.int(0, 2), u = r.pick(['厘米', '米']);
      if (kind === 0) {
        const [l, w, da, db] = r.until(() => [r.int(10, 28), r.int(6, 18), r.int(2, 7), r.int(2, 6)], ([a, b, x, y]) => a > b && b > y + 2);
        const incW = r.bool(), dA1 = w * da, dA2 = l * db;
        return {
          q: `一个长方形，如果长增加 ${da} ${u}（宽不变），面积就增加 ${dA1} 平方${u}；如果宽${incW ? '增加' : '减少'} ${db} ${u}（长不变），面积就${incW ? '增加' : '减少'} ${dA2} 平方${u}。原来长方形的面积是 {0} 平方${u}。`,
          answer: [num(l * w, `平方${u}`)],
          steps: [
            `长增加 ${da} ${u}、宽不变，增加的部分是一个长方形，面积 ${dA1} 平方${u}，它的另一条边就是原来的宽`,
            `原来的宽：${dA1} ÷ ${da} = ${w}（${u}）`,
            `同理，原来的长：${dA2} ÷ ${db} = ${l}（${u}）`,
            `原来的面积：${l} × ${w} = ${l * w}（平方${u}）`,
          ],
          hint: '长增加时增加的小长方形，另一条边是原来的长还是原来的宽？',
        };
      }
      if (kind === 1) {
        const a = r.int(4, 18), d = r.int(2, 6), dA = 2 * a * d + d * d;
        return {
          q: `一个正方形，如果边长增加 ${d} ${u}（如图），面积就增加 ${dA} 平方${u}。原来正方形的边长是 {0} ${u}，面积是 {1} 平方${u}。`,
          fig: sqGrowFig(d, dA, u),
          answer: [num(a, u, '原边长'), num(a * a, `平方${u}`, '原面积')],
          steps: [
            `看图：增加的部分由 2 个一样的宽 ${d} ${u}的长方形和 1 个边长 ${d} ${u}的小正方形组成`,
            `先减去角上的小正方形：${dA} - ${d} × ${d} = ${dA - d * d}（平方${u}）`,
            `剩下 2 个一样的长方形，每个面积：${dA - d * d} ÷ 2 = ${a * d}（平方${u}）`,
            `原正方形边长：${a * d} ÷ ${d} = ${a}（${u}），原面积：${a} × ${a} = ${a * a}（平方${u}）`,
            `易错：不能直接用 ${dA} ÷ ${d}，因为增加了两条边和一个角块`,
          ],
          hint: '先把角上那个小正方形的面积减掉，剩下两个长方形一样大',
        };
      }
      const w = r.int(5, 18), d = r.int(2, 8), l = w + d, dA = d * w;
      return {
        q: `一个长方形的长减少 ${d} ${u}，就变成了一个正方形，面积减少了 ${dA} 平方${u}（如图）。原来长方形的面积是 {0} 平方${u}。`,
        fig: rectShrinkFig(d, dA, u),
        answer: [num(l * w, `平方${u}`)],
        steps: [
          `减少的长方形长是原长方形的宽、宽是 ${d} ${u}，面积是 ${dA} 平方${u}`,
          `原来长方形的宽（也是正方形边长）：${dA} ÷ ${d} = ${w}（${u}）`,
          `原来长方形的长：${w} + ${d} = ${l}（${u}）`,
          `原来长方形的面积：${l} × ${w} = ${l * w}（平方${u}）`,
        ],
        hint: '减少的那个小长方形，它的另一条边就是原来长方形的宽',
      };
    },
  },
  {
    id: 'g3b-x-area-cut-join', grade: 3, term: 2, unit: '面积', name: '剪拼图形的周长和面积', level: 2, process: true,
    tip: '拼图时面积不变，重合的边越长周长越短；正方形角上剪一块周长不变，边中间往里剪周长会多出两条竖边',
    gen(r) {
      const kind = r.int(0, 2), u = r.pick(['厘米', '分米']);
      if (kind === 0) {
        const [l, w] = r.until(() => [r.int(6, 20), r.int(3, 12)], ([a, b]) => a > b);
        const area = 2 * l * w, maxP = 4 * l + 2 * w, minP = 2 * l + 4 * w;
        return {
          q: `用 2 个长 ${l} ${u}、宽 ${w} ${u}的长方形拼成一个大长方形（或正方形）。拼成后的面积是 {0} 平方${u}，周长最长是 {1} ${u}，最短是 {2} ${u}。`,
          answer: [num(area, `平方${u}`, '面积'), num(maxP, u, '最长周长'), num(minP, u, '最短周长')],
          steps: [
            `不管怎么拼，面积不变：${l} × ${w} × 2 = ${area}（平方${u}）`,
            `把短边（宽 ${w} ${u}）拼在一起，新长 ${2 * l} ${u}、宽 ${w} ${u}，周长最长：(${2 * l} + ${w}) × 2 = ${maxP}（${u}）`,
            `把长边（长 ${l} ${u}）拼在一起，新长 ${Math.max(l, 2 * w)} ${u}、宽 ${Math.min(l, 2 * w)} ${u}，周长最短：(${l} + ${2 * w}) × 2 = ${minP}（${u}）`,
          ],
          hint: '想一想：把长边靠在一起拼，还是把短边靠在一起拼，周长更短？',
        };
      }
      if (kind === 1) {
        const isCorner = r.bool();
        const [a, p, q] = r.until(() => [r.int(10, 22), r.int(3, 8), r.int(2, 7)], ([x, y, z]) => x > y + 3 && x > z + 3 && (isCorner ? y > z : y !== z && (x - y) % 2 === 0) && y / x >= 0.3 && z / x >= 0.25);
        const area = a * a - p * q, perim = isCorner ? 4 * a : 4 * a + 2 * q;
        return {
          q: isCorner
            ? `从一张边长 ${a} ${u}的正方形纸的一个角上，剪去一个长 ${p} ${u}、宽 ${q} ${u}的长方形（如图）。剩下部分的面积是 {0} 平方${u}，周长是 {1} ${u}。`
            : `从一张边长 ${a} ${u}的正方形纸的上边中间，向里剪去一个宽 ${p} ${u}、深 ${q} ${u}的长方形（如图）。剩下部分的面积是 {0} 平方${u}，周长是 {1} ${u}。`,
          fig: isCorner ? cornerCutFig(a, p, q, u) : uShapeFig(a, a, p, q, u),
          answer: [num(area, `平方${u}`, '面积'), num(perim, u, '周长')],
          steps: [
            `面积：正方形面积减去剪去的面积，${a} × ${a} - ${p} × ${q} = ${a * a} - ${p * q} = ${area}（平方${u}）`,
            isCorner ? `周长：把剪口的两条边平移到外侧，正好补回原来的正方形，周长不变：${a} × 4 = ${perim}（${u}）` : `周长：把凹槽底边平移上去补回原边，还多出了凹槽左右两条深 ${q} ${u}的边`,
            ...(isCorner ? ['易错：角上剪去一块后，面积变小，但周长不变'] : [`所以周长 = ${a} × 4 + ${q} × 2 = ${4 * a} + ${2 * q} = ${perim}（${u}）`, `易错：在边中间剪，周长比原来多了 2 条“深 ${q} ${u}”的边`]),
          ],
          hint: '用平移线段的方法看看剪口处的边能不能补回原来的正方形',
        };
      }
      const k = r.int(2, 5), w = r.int(4, 15), l = k * w, addP = 2 * (k - 1) * w;
      return {
        q: `把一张长 ${l} ${u}、宽 ${w} ${u}的长方形纸，正好剪成 ${k} 个同样大的小正方形。这 ${k} 个小正方形的周长总和比原来长方形的周长增加了 {0} ${u}，面积总和与原来相比 {1}。`,
        answer: [num(addP, u), fixed(['变大', '变小', '不变'], '不变')],
        steps: [
          `剪成 ${k} 个小正方形，一共要剪 ${k} - 1 = ${k - 1}（刀），每剪一刀多出 2 条宽（2 × ${w} = ${2 * w} ${u}）`,
          `周长一共增加：${k - 1} × ${2 * w} = ${addP}（${u}）`,
          `也可以直接算：${k} 个正方形总周长 ${k} × (${w} × 4) = ${4 * k * w}，原长方形周长 (${l} + ${w}) × 2 = ${2 * (l + w)}，相差 ${addP} ${u}`,
          '纸没有变多也没有丢掉，所以面积总和不变',
        ],
        hint: '每剪一刀，会多出几条新边？',
      };
    },
  },
  {
    id: 'g3b-x-area-wall', grade: 3, term: 2, unit: '面积', name: '靠墙围菜地求面积', level: 3, process: true,
    tip: '一面靠墙只围三条边：篱笆长 = 靠墙的对边 + 2 × 垂直于墙的边；求最大面积时，长是宽的 2 倍时面积最大',
    gen(r) {
      const kind = r.int(0, 2);
      if (kind === 0) {
        const wallOnLong = r.bool();
        const [l, w] = r.until(() => [r.int(8, 24), r.int(4, 14)], ([a, b]) => a > b);
        const fence = wallOnLong ? l + 2 * w : w + 2 * l;
        const knowOpp = r.bool();
        const opp = wallOnLong ? l : w, side = wallOnLong ? w : l;
        const oppName = wallOnLong ? '长' : '宽', sideName = wallOnLong ? '宽' : '长';
        return {
          q: `王大爷一面靠墙（${oppName}靠墙），用长 ${fence} 米的篱笆围了一块长方形菜地（如图）。已知菜地的${knowOpp ? oppName : sideName}是 ${knowOpp ? opp : side} 米，这块菜地的面积是 {0} 平方米。`,
          fig: wallRectFig(knowOpp ? `${opp}米` : '?', knowOpp ? '?' : `${side}米`, wallOnLong),
          answer: [num(l * w, '平方米')],
          steps: [
            `一面靠墙，篱笆只围了三条边：1 条${oppName} + 2 条${sideName} = ${fence} 米`,
            knowOpp ? `先算两条${sideName}的和：${fence} - ${opp} = ${2 * side}（米），一条${sideName}：${2 * side} ÷ 2 = ${side}（米）` : `先算两条${sideName}的和：${side} × 2 = ${2 * side}（米），${oppName}：${fence} - ${2 * side} = ${opp}（米）`,
            `菜地面积：${l} × ${w} = ${l * w}（平方米）`,
            '易错：靠墙的那条边不用围篱笆，不要按四条边算',
          ],
          hint: '看图：篱笆围了几条长、几条宽？',
        };
      }
      if (kind === 1) {
        const k = r.pick([2, 3]), w = r.int(4, 14), l = k * w, fence = l + 2 * w;
        return {
          q: `一面靠墙用 ${fence} 米长的篱笆围一块长方形菜地（长靠墙，如图），已知长是宽的 ${k} 倍。这块菜地的面积是 {0} 平方米。`,
          fig: wallRectFig(`长 = 宽×${k}`, '宽 ?', true),
          answer: [num(l * w, '平方米')],
          steps: [
            `长靠墙，篱笆长度 = 1 条长 + 2 条宽`,
            `长是宽的 ${k} 倍，所以篱笆长相当于宽的 ${k} + 2 = ${k + 2} 倍`,
            `宽：${fence} ÷ ${k + 2} = ${w}（米），长：${w} × ${k} = ${l}（米）`,
            `菜地面积：${l} × ${w} = ${l * w}（平方米）`,
          ],
          hint: '把宽看作 1 份，篱笆总长一共有几份？',
        };
      }
      const m = r.int(3, 10), fence = 4 * m;
      const bestW = m, bestL = 2 * m, maxA = bestW * bestL;
      const sampleWs = [bestW - 1, bestW, bestW + 1];
      return {
        q: `一面靠墙（墙足够长），用 ${fence} 米长的篱笆围一块长和宽都是整米数的长方形菜地（如图，长靠墙）。围成的菜地面积最大是 {0} 平方米。`,
        fig: wallRectFig('长 ?', '宽 ?', true),
        answer: [num(maxA, '平方米')],
        steps: [
          `长靠墙，所以 长 + 2 × 宽 = ${fence}（米），即 长 = ${fence} - 2 × 宽`,
          '列表试一试宽取不同值时的面积：',
          sampleWs.map((w) => `宽 ${w} 米 → 长 ${fence - 2 * w} 米 → 面积 ${w * (fence - 2 * w)} 平方米`).join('；'),
          `当宽 ${bestW} 米、长 ${bestL} 米（长正好是宽的 2 倍）时面积最大，是 ${bestL} × ${bestW} = ${maxA}（平方米）`,
        ],
        hint: '试着列几个“宽和长”的数，算算面积，看看什么时候最大',
      };
    },
  },
];

// ================= 年、月、日 =================
const MONTH_DAYS = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const mdays = (y, m) => (m === 2 && isLeap(y) ? 29 : MONTH_DAYS[m]);
const WEEK = ['星期一', '星期二', '星期三', '星期四', '星期五', '星期六', '星期日'];
const DAY_MS = 86400000;
const utcMs = (y, m, d) => Date.UTC(y, m - 1, d);
const weekdayOf = (y, m, d) => (new Date(utcMs(y, m, d)).getUTCDay() + 6) % 7;
const addDays = (y, m, d, delta) => { const dt = new Date(utcMs(y, m, d) + delta * DAY_MS); return [dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate()]; };
const diffDays = (y1, m1, d1, y2, m2, d2) => Math.round((utcMs(y2, m2, d2) - utcMs(y1, m1, d1)) / DAY_MS);
const hm12 = (h, m) => `${h <= 4 ? '凌晨' : h <= 11 ? '上午' : h === 12 ? '中午' : h <= 17 ? '下午' : '晚上'} ${hm(h > 12 ? h - 12 : h, m)}`;
const durStr = (mins) => { const h = Math.floor(mins / 60), m = mins % 60; return h && m ? `${h} 小时 ${m} 分` : h ? `${h} 小时` : `${m} 分`; };

const YMD = [
  {
    id: 'g3b-x-ymd-leap-count', grade: 3, term: 2, unit: '年、月、日', name: '闰年陷阱与闰年个数', level: 2, process: true,
    tip: '普通年份看是不是 4 的倍数；整百年份（1800、1900、2000、2100）必须看是不是 400 的倍数，所以 1900 年、2100 年是平年',
    gen(r) {
      const kind = r.int(0, 2);
      if (kind === 0) {
        const centNon = [1700, 1800, 1900, 2100, 2200, 2300];
        const centLeap = [1600, 2000, 2400];
        const normLeap = [1988, 1992, 1996, 2004, 2008, 2012, 2016, 2020, 2024, 2028, 2032];
        const normNon = [1994, 1998, 2002, 2006, 2010, 2014, 2018, 2022, 2026, 2030, 2025, 2027];
        if (r.bool()) {
          const right = r.chance(0.45) ? r.pick(centLeap) : r.pick(normLeap);
          const trap = r.pick(centNon);
          const rest = r.sample(normNon, 2);
          return {
            q: '下面四个年份中，是闰年的是 {0}。',
            answer: [choice(r, `${right} 年`, [trap, ...rest].map((y) => `${y} 年`))],
            steps: [
              '判断规则：不是整百年看能不能被 4 整除；整百年必须看能不能被 400 整除',
              right % 100 === 0 ? `${right} ÷ 400 = ${right / 400}，正好除尽，所以 ${right} 年是闰年` : `${right} ÷ 4 = ${right / 4}，正好除尽，所以 ${right} 年是闰年`,
              `易错：${trap} 年虽然是 4 的倍数，但它是整百年，${trap} ÷ 400 有余数，所以是平年`,
            ],
            hint: '整百的年份要除以 400，不是除以 4',
          };
        }
        const right = r.pick(centNon);
        const l1 = r.pick(centLeap), rest = r.sample(normLeap, 2);
        return {
          q: '下面四个年份中，是平年（全年 365 天）的是 {0}。',
          answer: [choice(r, `${right} 年`, [l1, ...rest].map((y) => `${y} 年`))],
          steps: [
            '这四个年份都是 4 的倍数，要重点检查整百年份是不是 400 的倍数',
            `${right} ÷ 400 有余数，所以 ${right} 年是平年`,
            `${l1} ÷ 400 = ${l1 / 400}（整除），另外两年也不是整百年且能被 4 整除，都是闰年`,
          ],
          hint: '四个年份都是 4 的倍数，哪个整百年份不能被 400 整除？',
        };
      }
      if (kind === 1) {
        let y1, y2, trapCent = 0;
        const mode = r.int(0, 2);
        if (mode === 0) { const c = r.pick([1800, 1900, 2100]); y1 = c - r.int(5, 13); y2 = c + r.int(5, 16); trapCent = c; }
        else if (mode === 1) { y1 = 2000 - r.int(5, 12); y2 = 2000 + r.int(5, 16); trapCent = 2000; }
        else { y1 = r.int(2001, 2025); y2 = y1 + r.int(11, 26); }
        const leaps = [];
        for (let y = y1; y <= y2; y++) if (isLeap(y)) leaps.push(y);
        return {
          q: `从 ${y1} 年到 ${y2} 年（包括 ${y1} 年和 ${y2} 年），一共有 {0} 个闰年。`,
          answer: [num(leaps.length, '个')],
          steps: [
            '把这段时间里 4 的倍数都列出来，再检查其中的整百年份是不是 400 的倍数',
            `闰年有：${leaps.join('、')}`,
            ...(trapCent && trapCent % 400 !== 0 ? [`易错：${trapCent} 年是整百年，${trapCent} ÷ 400 有余数，是平年，不能算进去`] : trapCent === 2000 ? ['2000 ÷ 400 = 5，2000 年是闰年，要算进去'] : []),
            `数一数，一共有 ${leaps.length} 个闰年`,
          ],
          hint: '逐个列出 4 的倍数，注意检查整百年份',
        };
      }
      const n = r.name();
      if (r.chance(0.55)) {
        const y0 = r.pick([1988, 1992, 1996, 2000, 2004, 2008, 2012]);
        const y1 = y0 + r.int(12, 30);
        const bdays = [];
        for (let y = y0 + 1; y <= y1; y++) if (isLeap(y)) bdays.push(y);
        return {
          q: `${n}是 ${y0} 年 2 月 29 日出生的，只在 2 月 29 日过生日。到 ${y1} 年底，${n}一共过了 {0} 个生日（出生那天不算）。`,
          answer: [num(bdays.length, '个')],
          steps: [
            '只有闰年才有 2 月 29 日，数一数出生之后到年底有几个闰年',
            `过生日的年份：${bdays.join('、')}`,
            `一共过了 ${bdays.length} 个生日`,
          ],
          hint: '哪些年份有 2 月 29 日？出生那年不算',
        };
      }
      const c = r.pick([1800, 1900, 2100]), back = r.pick([4, 8]), y0 = c - back, k = r.pick([1, 2]);
      const bdays = [];
      for (let y = y0 + 1; bdays.length < k; y++) if (isLeap(y)) bdays.push(y);
      const ansY = bdays[k - 1], age = ansY - y0;
      return {
        q: `如果有人在 ${y0} 年 2 月 29 日出生，只在 2 月 29 日过生日，那么他第 ${k} 次过生日（出生那天不算）是在 {0} 年，那时他 {1} 周岁。`,
        answer: [num(ansY, '年'), num(age, '岁')],
        steps: [
          '只有闰年才有 2 月 29 日；注意整百年份要是 400 的倍数才是闰年',
          `${c} ÷ 400 有余数，所以 ${c} 年是平年，没有 2 月 29 日`,
          `出生后有 2 月 29 日的年份依次是：${bdays.join('、')}`,
          `第 ${k} 次过生日在 ${ansY} 年，那时 ${ansY} - ${y0} = ${age}（周岁）`,
        ],
        hint: `${c} 年是闰年吗？`,
      };
    },
  },
  {
    id: 'g3b-x-ymd-span-days', grade: 3, term: 2, unit: '年、月、日', name: '跨月跨年经过天数推算', level: 2, process: true,
    tip: '跨月、跨年算天数要按月分段加；头尾两天都算时，开始那个月剩“当月天数 - 开始日 + 1”天；经过 2 月一定先看平年还是闰年',
    gen(r) {
      const kind = r.int(0, 2), n = r.name();
      if (kind === 0) {
        const y = r.int(2018, 2032), hitFeb = r.chance(0.6);
        const m1 = hitFeb ? 1 : r.int(3, 8), m2 = hitFeb ? r.pick([3, 4]) : m1 + r.int(2, 3);
        const d1 = r.int(5, 25), d2 = r.int(4, 24);
        const total = diffDays(y, m1, d1, y, m2, d2) + 1;
        const segs = [`${m1} 月：${mdays(y, m1)} - ${d1} + 1 = ${mdays(y, m1) - d1 + 1}（天）`];
        const nums = [mdays(y, m1) - d1 + 1];
        for (let m = m1 + 1; m < m2; m++) { segs.push(`${m} 月：${mdays(y, m)} 天${m === 2 ? `（${y} 年是${isLeap(y) ? '闰年' : '平年'}）` : ''}`); nums.push(mdays(y, m)); }
        segs.push(`${m2} 月：${d2} 天`); nums.push(d2);
        return {
          q: `${y} 年的一个科技展从 ${m1} 月 ${d1} 日开始，到 ${m2} 月 ${d2} 日结束（头尾两天都算）。一共展出 {0} 天。`,
          answer: [num(total, '天')],
          steps: ['按月份分段算，头尾两天都要算上', ...segs, `合起来：${nums.join(' + ')} = ${total}（天）`],
          hint: '先分别算出每个月各有多少天，有 2 月先看平年还是闰年',
        };
      }
      if (kind === 1) {
        const y = r.int(2018, 2031), m1 = r.pick([11, 12]), d1 = r.int(10, 28);
        const m2 = r.pick([1, 2, 3]), d2 = r.int(5, 24);
        const total = diffDays(y, m1, d1, y + 1, m2, d2) + 1;
        const segs = [], nums = [];
        segs.push(`${y} 年 ${m1} 月：${mdays(y, m1)} - ${d1} + 1 = ${mdays(y, m1) - d1 + 1}（天）`);
        nums.push(mdays(y, m1) - d1 + 1);
        if (m1 === 11) { segs.push(`${y} 年 12 月：31 天`); nums.push(31); }
        for (let m = 1; m < m2; m++) { segs.push(`${y + 1} 年 ${m} 月：${mdays(y + 1, m)} 天${m === 2 ? `（${y + 1} 年是${isLeap(y + 1) ? '闰年' : '平年'}）` : ''}`); nums.push(mdays(y + 1, m)); }
        segs.push(`${y + 1} 年 ${m2} 月：${d2} 天`); nums.push(d2);
        return {
          q: `一项工程从 ${y} 年 ${m1} 月 ${d1} 日开工，到 ${y + 1} 年 ${m2} 月 ${d2} 日完工（头尾两天都算）。一共干了 {0} 天。`,
          answer: [num(total, '天')],
          steps: ['跨年也按月份一段一段算', ...segs, `合起来：${nums.join(' + ')} = ${total}（天）`],
          hint: `把 ${y} 年剩下的天数和 ${y + 1} 年的天数分开算再相加`,
        };
      }
      const y = r.int(2019, 2032), m1 = r.chance(0.45) ? 2 : r.int(1, 10);
      const d1 = r.int(15, mdays(y, m1) - 1), rem1 = mdays(y, m1) - d1 + 1;
      const N = r.int(rem1 + 4, 48);
      const [ey, em, ed] = addDays(y, m1, d1, N - 1);
      const steps = [
        `${y} 年 ${m1} 月有 ${mdays(y, m1)} 天${m1 === 2 ? `（${y} 年是${isLeap(y) ? '闰年' : '平年'}）` : ''}`,
        `${m1} 月 ${d1} 日到月底共 ${mdays(y, m1)} - ${d1} + 1 = ${rem1}（天），还剩 ${N} - ${rem1} = ${N - rem1}（天）`,
      ];
      if (em > m1 + 1) steps.push(`减去整月 ${m1 + 1} 月的 ${mdays(y, m1 + 1)} 天：${N - rem1} - ${mdays(y, m1 + 1)} = ${ed}（天）`);
      steps.push(`所以最后一天是 ${em} 月 ${ed} 日（${ey} 年）`);
      return {
        q: `${n}参加的冬令营从 ${y} 年 ${m1} 月 ${d1} 日开始，一共 ${N} 天（开始那天算第 1 天）。结束那天是 ${ey} 年 {0} 月 {1} 日。`,
        answer: [num(em, '月'), num(ed, '日')],
        steps,
        hint: '先算第一个月用掉几天，再看剩下的天数够不够下个月',
      };
    },
  },
  {
    id: 'g3b-x-ymd-weekday-cross', grade: 3, term: 2, unit: '年、月、日', name: '跨月跨年推算星期几', level: 2, process: true,
    tip: '先算两个日期相差几天，再除以 7 看余数：往后推就从原星期往后数余数天，往前推就倒着数余数天；过 1 个平年星期推 1 天，跨过闰年 2 月 29 日推 2 天',
    gen(r) {
      const kind = r.int(0, 2);
      if (kind === 0) {
        const y = r.int(2020, 2032), m1 = r.chance(0.45) ? r.pick([1, 2]) : r.int(3, 9);
        const m2 = m1 + r.int(1, Math.min(3, 12 - m1));
        const d1 = r.int(1, 25), d2 = r.int(1, 25);
        const w1 = weekdayOf(y, m1, d1), w2 = weekdayOf(y, m2, d2), diff = diffDays(y, m1, d1, y, m2, d2);
        const [q, rem] = qr(diff, 7);
        const parts = [`${mdays(y, m1) - d1}`];
        for (let m = m1 + 1; m < m2; m++) parts.push(`${mdays(y, m)}`);
        parts.push(`${d2}`);
        return {
          q: `${y} 年 ${m1} 月 ${d1} 日是${WEEK[w1]}，这一年的 ${m2} 月 ${d2} 日是 {0}。`,
          answer: [fixed(WEEK, WEEK[w2])],
          steps: [
            `先算从 ${m1} 月 ${d1} 日到 ${m2} 月 ${d2} 日过了多少天（不算开始当天）`,
            `${m1} 月还剩 ${mdays(y, m1)} - ${d1} = ${mdays(y, m1) - d1} 天${m1 <= 2 && m2 > 2 ? `（${y} 年 2 月有 ${mdays(y, 2)} 天）` : ''}，一共过了 ${parts.join(' + ')} = ${diff}（天）`,
            `${diff} ÷ 7 = ${q}${rem ? ` …… ${rem}` : '（正好整星期）'}`,
            rem ? `从${WEEK[w1]}往后数 ${rem} 天，是${WEEK[w2]}` : `正好 ${q} 个整星期，还是${WEEK[w2]}`,
          ],
          hint: '先算一共过了多少天，再除以 7 看余数',
        };
      }
      if (kind === 1) {
        const fest = r.pick([[1, 1, '元旦'], [3, 12, '植树节'], [5, 1, '劳动节'], [6, 1, '儿童节'], [8, 1, '建军节'], [9, 10, '教师节'], [10, 1, '国庆节'], [12, 1, '12 月 1 日']]);
        const [m, d] = fest, y1 = r.int(2019, 2030), span = r.pick([1, 1, 2]), y2 = y1 + span;
        const w1 = weekdayOf(y1, m, d), w2 = weekdayOf(y2, m, d), diff = diffDays(y1, m, d, y2, m, d);
        const [q, rem] = qr(diff, 7);
        const crossFeb29 = diff > 365 * span;
        return {
          q: `${y1} 年 ${m} 月 ${d} 日是${WEEK[w1]}，那么 ${y2} 年 ${m} 月 ${d} 日是 {0}。`,
          answer: [fixed(WEEK, WEEK[w2])],
          steps: [
            `看这段时间有没有经过闰年的 2 月 29 日：${crossFeb29 ? '经过了 2 月 29 日' : '没有经过 2 月 29 日'}`,
            `一共过了 ${diff} 天（365 天 = 52 星期余 1 天，366 天 = 52 星期余 2 天）`,
            `${diff} ÷ 7 = ${q} …… ${rem}`,
            `从${WEEK[w1]}往后数 ${rem} 天，是${WEEK[w2]}`,
          ],
          hint: '过 1 年是 365 天还是 366 天？要看中间有没有经过 2 月 29 日',
        };
      }
      const y = r.int(2020, 2032), m2 = r.int(2, 12), d2 = r.int(5, mdays(y, m2));
      const diff = r.int(16, 52);
      const [y1, m1, d1] = addDays(y, m2, d2, -diff);
      const w1 = weekdayOf(y1, m1, d1), w2 = weekdayOf(y, m2, d2);
      const [q, rem] = qr(diff, 7);
      return {
        q: `${y} 年 ${m2} 月 ${d2} 日是${WEEK[w2]}，倒推回去，${y1 === y ? '这一年' : `${y1} 年`}的 ${m1} 月 ${d1} 日是 {0}。`,
        answer: [fixed(WEEK, WEEK[w1])],
        steps: [
          `先算两个日期相隔多少天：一共隔了 ${diff} 天`,
          `${diff} ÷ 7 = ${q}${rem ? ` …… ${rem}` : ''}`,
          rem ? `往前倒推，从${WEEK[w2]}往前倒着数 ${rem} 天，是${WEEK[w1]}` : `正好 ${q} 个整星期，还是${WEEK[w1]}`,
          '易错：往前推日期，星期也要倒着数',
        ],
        hint: '先算相隔几天，再除以 7，往前推要倒着数余数',
      };
    },
  },
  {
    id: 'g3b-x-ymd-five-weekdays', grade: 3, term: 2, unit: '年、月、日', name: '某月有 5 个星期几反推', level: 3, process: true,
    tip: '每月前 28 天正好 4 星期（每周几各有 4 个）；多出来的 29、30、31 日分别和 1、2、3 日同星期，它们就是出现 5 次的那几个星期',
    gen(r) {
      const kind = r.int(0, 3), X = r.int(0, 6);
      if (kind === 0) {
        const m = r.pick([1, 3, 5, 7, 8, 10, 12]), prevLess = r.bool();
        const Y = prevLess ? (X + 6) % 7 : (X + 1) % 7;
        const w1 = prevLess ? X : (X + 5) % 7;
        const askD = r.pick([1, 1, 10, 15, 20, 31]), ansW = (w1 + askD - 1) % 7;
        return {
          q: `某年的 ${m} 月有 5 个${WEEK[X]}，但只有 4 个${WEEK[Y]}。这个月的 ${askD} 日是 {0}。`,
          answer: [fixed(WEEK, WEEK[ansW])],
          steps: [
            `${m} 月是大月，有 31 天：前 28 天各有 4 个星期几，多出的 29、30、31 日（也就是 1、2、3 日的星期）各有 5 个`,
            prevLess ? `有 5 个${WEEK[X]}，但它前一天（${WEEK[Y]}）只有 4 个，说明${WEEK[X]}是这连续 3 天的第 1 个，所以 1 日是${WEEK[w1]}` : `有 5 个${WEEK[X]}，但它后一天（${WEEK[Y]}）只有 4 个，说明${WEEK[X]}是这连续 3 天的最后 1 个（3 日），倒推 1 日是${WEEK[w1]}`,
            ...(askD === 1 ? [`所以这个月 1 日是${WEEK[ansW]}`] : [`从 1 日（${WEEK[w1]}）到 ${askD} 日过了 ${askD - 1} 天，${askD - 1} ÷ 7 = ${Math.floor((askD - 1) / 7)}${(askD - 1) % 7 ? ` …… ${(askD - 1) % 7}` : '（正好整星期）'}，所以 ${askD} 日是${WEEK[ansW]}`]),
          ],
          hint: '31 天里哪连续 3 天会出现 5 次？',
        };
      }
      if (kind === 1) {
        const m = r.pick([4, 6, 9, 11]), prevLess = r.bool();
        const Y = prevLess ? (X + 6) % 7 : (X + 1) % 7;
        const w1 = prevLess ? X : (X + 6) % 7;
        const askD = r.pick([1, 1, 12, 15, 30]), ansW = (w1 + askD - 1) % 7;
        return {
          q: `某年的 ${m} 月有 5 个${WEEK[X]}，但只有 4 个${WEEK[Y]}。这个月的 ${askD} 日是 {0}。`,
          answer: [fixed(WEEK, WEEK[ansW])],
          steps: [
            `${m} 月是小月，有 30 天：多出的 29、30 日（即 1 日、2 日的星期）各出现 5 次`,
            prevLess ? `${WEEK[Y]}只有 4 个，说明${WEEK[X]}是这连续 2 天的第 1 个，即 1 日是${WEEK[w1]}` : `${WEEK[Y]}只有 4 个，说明${WEEK[X]}是这连续 2 天的第 2 个（2 日），所以 1 日是${WEEK[w1]}`,
            ...(askD === 1 ? [`所以 1 日是${WEEK[ansW]}`] : [`从 1 日（${WEEK[w1]}）推到 ${askD} 日：过了 ${askD - 1} 天，${askD} 日是${WEEK[ansW]}`]),
          ],
          hint: '30 天里只有 1 日和 2 日对应的星期会出现 5 次',
        };
      }
      if (kind === 2) {
        const w1 = (X + 6) % 7, askD = r.pick([1, 1, 15, 31]), ansW = (w1 + askD - 1) % 7;
        return {
          q: `某个月有 5 个${WEEK[X]}，而且这个月的 1 日不是${WEEK[X]}，最后一天也不是${WEEK[X]}。这个月有 {0} 天，这个月的 ${askD} 日是 {1}。`,
          answer: [num(31, '天'), fixed(WEEK, WEEK[ansW])],
          steps: [
            '28 天的月没有出现 5 次的星期；29 天的月只有 1 日（也是最后一天）出现 5 次；30 天的月只有 1 日和最后一天（30 日）出现 5 次',
            `因为 1 日和最后一天都不是${WEEK[X]}，所以这个月只能有 31 天，出现 5 次的是 1 日、2 日、3 日（即 29、30、31 日）`,
            `中间的 2 日（和 30 日）一定是${WEEK[X]}，所以 1 日是${WEEK[w1]}`,
            ...(askD === 1 ? [`答：31 天，1 日是${WEEK[w1]}`] : [`从 1 日（${WEEK[w1]}）推到 ${askD} 日，是${WEEK[ansW]}`]),
          ],
          hint: '想一想 29 天、30 天、31 天的月份，各有哪几天对应出现 5 次的星期？',
        };
      }
      const askMar1 = r.bool(), askD = askMar1 ? 1 : r.pick([1, 10, 14, 20]);
      const ansW = askMar1 ? (X + 1) % 7 : (X + askD - 1) % 7;
      return {
        q: `某年的 2 月有 5 个${WEEK[X]}。这一年是 {0}，这一年的 ${askMar1 ? '3 月 1 日' : `2 月 ${askD} 日`}是 {1}。`,
        answer: [fixed(['平年', '闰年'], '闰年'), fixed(WEEK, WEEK[ansW])],
        steps: [
          '平年 2 月只有 28 天，每个星期几都只有 4 个；2 月有 5 个星期几，说明这一年一定是闰年（2 月有 29 天）',
          `多出的 1 天是 29 日，它和 1 日星期相同，所以 2 月 1 日和 2 月 29 日都是${WEEK[X]}`,
          askMar1 ? `2 月 29 日的下一天是 3 月 1 日，所以 3 月 1 日是${WEEK[ansW]}` : askD === 1 ? `所以 2 月 1 日就是${WEEK[ansW]}` : `从 2 月 1 日（${WEEK[X]}）往后推 ${askD - 1} 天，2 月 ${askD} 日是${WEEK[ansW]}`,
        ],
        hint: '平年 2 月 28 天能有 5 个相同的星期几吗？',
      };
    },
  },
  {
    id: 'g3b-x-ymd-overnight', grade: 3, term: 2, unit: '年、月、日', name: '跨午夜时间与到达推算', level: 2, process: true,
    tip: '跨越半夜 24:00 时，分成两段算：先算当天到 24:00 经过了多久，再加上第二天从 0:00 开始的时间',
    gen(r) {
      const kind = r.int(0, 2);
      if (kind === 0) {
        const [h1, m1, h2, m2] = r.until(() => [r.int(18, 23), r.step(5, 55, 5), r.int(1, 11), r.step(5, 55, 5)], ([a, b, c, d]) => (24 * 60 - (a * 60 + b) + c * 60 + d) % 60 !== 0);
        const seg1 = 24 * 60 - (h1 * 60 + m1), seg2 = h2 * 60 + m2, tot = seg1 + seg2;
        const dh = Math.floor(tot / 60), dm = tot % 60;
        const plain = r.bool(), S = plain ? hm12(h1, m1) : hm(h1, m1), E = plain ? hm12(h2, m2) : hm(h2, m2);
        const vehicle = r.pick(['火车', '航班', '轮船', '长途大巴']);
        return {
          q: `一趟${vehicle}当天 ${S} 出发，第二天 ${E} 到达。路上经过了 {0} 小时 {1} 分。`,
          answer: [num(dh, '小时'), num(dm, '分')],
          steps: [
            ...(plain ? [`先改成 24 时计时法：${S} 是 ${hm(h1, m1)}，第二天 ${E} 是第二天 ${hm(h2, m2)}`] : []),
            `分成两段算：先算当天 ${hm(h1, m1)} 到 24:00 用了 ${durStr(seg1)}`,
            `第二天从 0:00 到 ${hm(h2, m2)} 用了 ${durStr(seg2)}`,
            `合起来：${durStr(seg1)} + ${durStr(seg2)} = ${dh} 小时 ${dm} 分`,
          ],
          hint: '以半夜 24:00 为分界线，把两天的经过时间分开算再相加',
        };
      }
      if (kind === 1) {
        const [h1, m1, dh, dm] = r.until(() => [r.int(16, 23), r.step(5, 55, 5), r.int(5, 13), r.step(5, 55, 5)], ([a, b, c, d]) => {
          const end = a * 60 + b + c * 60 + d;
          return end >= 25 * 60 && end < 38 * 60 && end % 60 !== 0;
        });
        const seg1 = 24 * 60 - (h1 * 60 + m1), left = dh * 60 + dm - seg1;
        const eh = Math.floor(left / 60), em = left % 60;
        return {
          q: `一列火车 ${hm(h1, m1)} 从甲城出发，路上行驶了 ${dh} 小时 ${dm} 分。它到达乙城的时刻是第二天 {0} 时 {1} 分（用 24 时计时法表示）。`,
          answer: [num(eh, '时'), num(em, '分')],
          steps: [
            `先算当天从 ${hm(h1, m1)} 到半夜 24:00 用去：${durStr(seg1)}`,
            `剩下的时间要走到第二天：${dh} 小时 ${dm} 分 - ${durStr(seg1)} = ${eh} 小时 ${em} 分`,
            `从第二天 0:00 算起，到达时刻是第二天 ${hm(eh, em)}，即 ${eh} 时 ${em} 分`,
          ],
          hint: '先算到当天 24:00 用了多长时间，剩下的就是第二天几时几分',
        };
      }
      const [h2, m2, dh, dm] = r.until(() => [r.int(1, 9), r.step(5, 55, 5), r.int(5, 13), r.step(5, 55, 5)], ([a, b, c, d]) => {
        const st = 24 * 60 + a * 60 + b - (c * 60 + d);
        return st >= 14 * 60 && st <= 23 * 60 + 50 && st % 60 !== 0;
      });
      const st = 24 * 60 + h2 * 60 + m2 - (dh * 60 + dm), sh = Math.floor(st / 60), sm = st % 60;
      const beforeMid = dh * 60 + dm - (h2 * 60 + m2);
      return {
        q: `一列夜班火车第二天 ${hm(h2, m2)} 到达终点站，一共行驶了 ${dh} 小时 ${dm} 分。这列火车是前一天 {0} 时 {1} 分出发的（用 24 时计时法表示）。`,
        answer: [num(sh, '时'), num(sm, '分')],
        steps: [
          `第二天已经走了 ${h2} 小时 ${m2} 分，那么前一天走了：${dh} 小时 ${dm} 分 - ${h2} 小时 ${m2} 分 = ${durStr(beforeMid)}`,
          `从前一天 24:00 往前倒推 ${durStr(beforeMid)}：`,
          `24 时 - ${durStr(beforeMid)} = ${sh} 时 ${sm} 分（即 ${hm(sh, sm)}）`,
        ],
        hint: '先去掉第二天行驶的几小时几分，剩下的从前一天 24:00 往前倒推',
      };
    },
  },
];

// ================= 小数的初步认识 =================
const DEC = [
  {
    id: 'g3b-x-dec-cards', grade: 3, term: 2, unit: '小数的初步认识', name: '用卡片组最大最小小数', level: 2, process: true,
    tip: '高位放最大的数字数就最大，高位放最小的数字数就最小；不限制小数位数时，整数部分位数越多越大、越少越小',
    gen(r) {
      const kind = r.int(0, 2);
      if (kind === 0) {
        const ds = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 3);
        const [a, b, c] = ds.slice().sort((x, y) => x - y);
        const show = r.shuffle(ds), one = r.bool();
        const mx = one ? fix(c * 10 + b + a / 10) : fix(c + b / 10 + a / 100);
        const mn = one ? fix(a * 10 + b + c / 10) : fix(a + b / 10 + c / 100);
        const diff = fix(mx - mn);
        return {
          q: `用 ${show.join('、')} 三张数字卡片和一张小数点卡片组成${one ? '一位' : '两位'}小数（每张卡片都用且只用一次），最大的是 {0}，最小的是 {1}，它们相差 {2}。`,
          answer: [num(mx, '', '最大'), num(mn, '', '最小'), num(diff, '', '相差')],
          steps: [
            `把 ${a}、${b}、${c} 从大到小排组成最大${one ? '一位' : '两位'}小数：${fmt(mx)}`,
            `从小到大排组成最小${one ? '一位' : '两位'}小数：${fmt(mn)}`,
            `相减求差（小数点对齐）：${fmt(mx)} - ${fmt(mn)} = ${fmt(diff)}`,
            vSub(mx, mn),
          ],
          hint: '从左往右，最大的放高位、最小的放高位',
        };
      }
      if (kind === 1) {
        const ds = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 3);
        const [a, b, c] = ds.slice().sort((x, y) => x - y);
        const show = r.shuffle(ds);
        const mx = fix(c * 10 + b + a / 10), mn = fix(a + b / 10 + c / 100), diff = fix(mx - mn);
        return {
          q: `用 ${show.join('、')} 三张数字卡片和一张小数点卡片组成小数（卡片全部用上），组成的小数最大是 {0}，最小是 {1}，它们相差 {2}。`,
          answer: [num(mx, '', '最大'), num(mn, '', '最小'), num(diff, '', '相差')],
          steps: [
            `要使小数最大，整数部分放两个最大的数（两位整数）：${fmt(mx)}`,
            `要使小数最小，整数部分只放最小的 1 个数（两位小数）：${fmt(mn)}`,
            `求差（把 ${fmt(mx)} 写成 ${mx.toFixed(2)} 再减）：${fmt(mx)} - ${fmt(mn)} = ${fmt(diff)}`,
            vSub(mx, mn),
            '易错：不限定几位小数时，最大的是两位整数+一位小数，最小的是一位整数+两位小数',
          ],
          hint: '小数点放在哪儿能让整数部分最大？放在哪儿能让整数部分最小？',
        };
      }
      const [a, b] = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 2).sort((x, y) => x - y);
      const show = r.shuffle([0, a, b]);
      const mx = fix(b + a / 100), mn = fix(a / 10 + b / 100), diff = fix(mx - mn);
      return {
        q: `用 ${show.join('、')} 三张数字卡片和一张小数点卡片组成两位小数（每张卡片都用一次，且小数末尾不能是 0），最大的是 {0}，最小的是 {1}，它们相差 {2}。`,
        answer: [num(mx, '', '最大'), num(mn, '', '最小'), num(diff, '', '相差')],
        steps: [
          `小数末尾不能是 0，所有符合条件的两位小数有：0.${a}${b}、0.${b}${a}、${a}.0${b}、${b}.0${a}`,
          `最大的是 ${fmt(mx)}，最小的是 ${fmt(mn)}`,
          `相差：${fmt(mx)} - ${fmt(mn)} = ${fmt(diff)}`,
          vSub(mx, mn),
        ],
        hint: '0 不能放在最后一位，先列出所有可能的两位小数',
      };
    },
  },
  {
    id: 'g3b-x-dec-wrong', grade: 3, term: 2, unit: '小数的初步认识', name: '小数加减看错数反推', level: 3, process: true,
    tip: '看错加数或被减数：看大了就减回去、看小了就加回来；看错减数正好相反：多减了要加回来、少减了要减掉；漏写小数点先倒推出那个整数',
    gen(r) {
      const n = r.name(), kind = r.int(0, 2);
      if (kind === 0) {
        if (r.chance(0.55)) {
          const isOnes = r.bool();
          const [a, b, oldD, newD, b2] = r.until(() => {
            const aa = fix(r.int(1, 9) + r.int(1, 9) / 10);
            const bo = r.int(1, 8), bt = r.int(1, 9), bb = fix(bo + bt / 10);
            if (isOnes) { const nw = r.int(1, 9); return [aa, bb, bo, nw, fix(nw + bt / 10)]; }
            const nw = r.int(0, 9); return [aa, bb, bt, nw, fix(bo + nw / 10)];
          }, ([, , o, nw]) => o !== nw && Math.abs(o - nw) >= 2);
          const ws = fix(a + b2), ts = fix(a + b), delta = fix(Math.abs(b2 - b)), big = b2 > b;
          return {
            q: `${n}算一道小数加法时，把其中一个加数${isOnes ? '个' : '十分'}位上的 ${oldD} 看成了 ${newD}，算出的和是 ${fmt(ws)}。正确的和是 {0}。`,
            answer: [num(ts)],
            steps: [
              `把${isOnes ? '个' : '十分'}位上的 ${oldD} 看成 ${newD}，这个加数${big ? '多了' : '少了'} ${fmt(delta)}`,
              `所以算出来的和也跟着${big ? '多' : '少'}了 ${fmt(delta)}`,
              `正确的和：${fmt(ws)} ${big ? '-' : '+'} ${fmt(delta)} = ${fmt(ts)}`,
            ],
            hint: '这个加数变大了多少还是变小了多少？',
          };
        }
        const [a, b, o1, n1, o2, n2, a2, b2] = r.until(() => {
          const ao = r.int(1, 8), at = r.int(1, 9), bo = r.int(1, 8), bt = r.int(1, 9);
          const x1 = r.int(1, 9), x2 = r.int(1, 9);
          return [fix(ao + at / 10), fix(bo + bt / 10), ao, x1, bt, x2, fix(x1 + at / 10), fix(bo + x2 / 10)];
        }, ([, , p1, q1, p2, q2]) => p1 !== q1 && p2 !== q2);
        const ws = fix(a2 + b2), ts = fix(a + b);
        const d1 = fix(Math.abs(n1 - o1)), d2 = fix(Math.abs(n2 - o2) / 10);
        const mid = fix(ws + (o1 - n1));
        return {
          q: `${n}算小数加法时，把一个加数个位上的 ${o1} 看成了 ${n1}，又把另一个加数十分位上的 ${o2} 看成了 ${n2}，算得的和是 ${fmt(ws)}。正确的和是 {0}。`,
          answer: [num(ts)],
          steps: [
            `先调第一个错：个位 ${o1} 看成 ${n1}，和${n1 > o1 ? '多了' : '少了'} ${fmt(d1)}，调回来：${fmt(ws)} ${n1 > o1 ? '-' : '+'} ${fmt(d1)} = ${fmt(mid)}`,
            `再调第二个错：十分位 ${o2} 看成 ${n2}，和${n2 > o2 ? '多了' : '少了'} ${fmt(d2)}，调回来：${fmt(mid)} ${n2 > o2 ? '-' : '+'} ${fmt(d2)} = ${fmt(ts)}`,
            `所以正确的和是 ${fmt(ts)}`,
          ],
          hint: '两个错误分开算：每个错误让和变大了还是变小了多少？',
        };
      }
      if (kind === 1) {
        const wrongSub = r.chance(0.65), isOnes = r.bool();
        const [a, b, oldD, newD, a2, b2] = r.until(() => {
          const ao = r.int(6, 15), at = r.int(1, 9), bo = r.int(1, 5), bt = r.int(1, 9);
          const aa = fix(ao + at / 10), bb = fix(bo + bt / 10);
          if (wrongSub) {
            if (isOnes) { const nw = r.int(1, 7); return [aa, bb, bo, nw, aa, fix(nw + bt / 10)]; }
            const nw = r.int(0, 9); return [aa, bb, bt, nw, aa, fix(bo + nw / 10)];
          }
          if (isOnes) { const nw = r.int(6, 15); return [aa, bb, ao % 10, nw % 10, fix(ao - (ao % 10) + (nw % 10) + at / 10), bb]; }
          const nw = r.int(0, 9); return [aa, bb, at, nw, fix(ao + nw / 10), bb];
        }, ([aa, bb, o, nw, aa2, bb2]) => o !== nw && Math.abs(o - nw) >= 2 && aa > bb + 1 && aa2 > bb2 + 0.5);
        const wd = fix(a2 - b2), td = fix(a - b), delta = fix(Math.abs(wrongSub ? b2 - b : a2 - a));
        const big = wrongSub ? b2 > b : a2 > a;
        return {
          q: `${n}算一道小数减法时，把${wrongSub ? '减数' : '被减数'}${isOnes ? '个' : '十分'}位上的 ${oldD} 看成了 ${newD}，算出的差是 ${fmt(wd)}。正确的差是 {0}。`,
          answer: [num(td)],
          steps: wrongSub
            ? [
              `减数看错了：${isOnes ? '个' : '十分'}位上的 ${oldD} 看成 ${newD}，相当于${big ? '多减了' : '少减了'} ${fmt(delta)}`,
              big ? `多减了 ${fmt(delta)}，差变小了，要把 ${fmt(delta)} 加回来` : `少减了 ${fmt(delta)}，差变大了，要再减去 ${fmt(delta)}`,
              `正确的差：${fmt(wd)} ${big ? '+' : '-'} ${fmt(delta)} = ${fmt(td)}`,
              '易错：看错减数时，调整方向和看错加数相反',
            ]
            : [
              `被减数看错了：${isOnes ? '个' : '十分'}位上的 ${oldD} 看成 ${newD}，被减数${big ? '大了' : '小了'} ${fmt(delta)}`,
              `差跟着${big ? '大了' : '小了'} ${fmt(delta)}，调整：${fmt(wd)} ${big ? '-' : '+'} ${fmt(delta)} = ${fmt(td)}`,
            ],
          hint: wrongSub ? '看错减数，想一想是多减了还是少减了' : '被减数变化，差跟着同方向变还是反方向变？',
        };
      }
      if (r.bool()) {
        const a = fix(r.int(2, 15) + r.int(1, 9) / 10), x = fix(r.int(1, 8) + r.int(1, 9) / 10);
        const xInt = Math.round(x * 10), ws = fix(a + xInt), ts = fix(a + x);
        return {
          q: `${n}计算 ${fmt(a)} 加一个一位小数时，漏写了这个一位小数的小数点（把它当成了整数），算出的结果是 ${fmt(ws)}。正确的结果是 {0}。`,
          answer: [num(ts)],
          steps: [
            `先求出被当成整数的那个加数：${fmt(ws)} - ${fmt(a)} = ${xInt}`,
            `它原来是一位小数，点回小数点是 ${fmt(x)}`,
            `正确的结果：${fmt(a)} + ${fmt(x)} = ${fmt(ts)}`,
            vAdd(a, x),
          ],
          hint: '先用错的和减去没看错的那个数，求出漏写小数点后的整数',
        };
      }
      const x = fix(r.int(1, 6) + r.int(1, 9) / 10), xInt = Math.round(x * 10);
      const N = r.int(xInt + 6, 95), wd = N - xInt, td = fix(N - x);
      return {
        q: `${n}计算 ${N} 减去一个一位小数时，漏写了这个一位小数的小数点（把它当成了整数），算出的结果是 ${wd}。正确的结果是 {0}。`,
        answer: [num(td)],
        steps: [
          `先求出被当成整数的那个减数：${N} - ${wd} = ${xInt}`,
          `它原来是一位小数，点回小数点是 ${fmt(x)}`,
          `正确的结果：${N} - ${fmt(x)} = ${fmt(td)}`,
          vSub(N, x),
        ],
        hint: '先用被减数减去错的差，求出漏写小数点后的整数',
      };
    },
  },
  {
    id: 'g3b-x-dec-ineq', grade: 3, term: 2, unit: '小数的初步认识', name: '小数比较与□里填几', level: 2,
    tip: '比小数从高位往低位一位一位比；填 □ 时，边界那个数字要代进去看百分位；跑步时间越短越快，跳远米数越长越好',
    gen(r) {
      const kind = r.int(0, 2);
      if (kind === 0) {
        const [I, lo, hi, u, ok] = r.until(() => {
          const ii = r.int(1, 9), t1 = r.int(1, 5), u1 = r.int(1, 9), t2 = r.int(t1 + 2, 9), u2 = r.int(1, 9), um = r.int(1, 9);
          const L = fix(ii + t1 / 10 + u1 / 100), H = fix(ii + t2 / 10 + u2 / 100);
          const list = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => { const v = fix(ii + d / 10 + um / 100); return v > L && v < H; });
          return [ii, L, H, um, list];
        }, ([, L, H, um, list]) => list.length >= 2 && list.length <= 6 && (um !== Math.round(L * 100) % 10) && (um !== Math.round(H * 100) % 10));
        const mode = r.pick(['min', 'max', 'count']);
        const ans = mode === 'min' ? Math.min(...ok) : mode === 'max' ? Math.max(...ok) : ok.length;
        const ask = mode === 'min' ? '最小填 {0}' : mode === 'max' ? '最大填 {0}' : '可以填的数有 {0} 个';
        return {
          q: `要使 ${lo.toFixed(2)} < ${I}.□${u} < ${hi.toFixed(2)} 成立，□ 里${ask}。`,
          answer: [mode === 'count' ? num(ans, '个') : num(ans)],
          steps: [
            `整数部分都是 ${I}，直接比十分位和百分位`,
            `把两端的十分位代进去试一试：注意看百分位上的 ${u} 和两端百分位比大小`,
            `逐个检查，满足条件的 □ 有：${ok.join('、')}（最小 ${ok[0]}，最大 ${ok[ok.length - 1]}）`,
            `所以${mode === 'min' ? `最小填 ${ans}` : mode === 'max' ? `最大填 ${ans}` : `一共有 ${ans} 个`}`,
          ],
          hint: '把两边十分位上的数字代进 □ 里，再比百分位行不行',
        };
      }
      if (kind === 1) {
        const ns = r.names(4);
        if (r.bool()) {
          const ts = r.sample([81, 83, 85, 86, 88, 89, 91, 92, 94, 96, 98, 102, 104], 4).map((x) => fix(x / 10));
          const minT = Math.min(...ts), maxT = Math.max(...ts), fastIdx = ts.indexOf(minT), diff = fix(maxT - minT);
          return {
            q: `50 米赛跑，四名同学的成绩分别是：${ns.map((x, i) => `${x} ${fmt(ts[i])} 秒`).join('，')}。获得第一名的是 {0}，第一名比最后一名快 {1} 秒。`,
            answer: [fixed(ns, ns[fastIdx]), num(diff, '秒')],
            steps: [
              '跑相同的路程，用时越短跑得越快，所以时间最小的得第一名',
              `按从小到大排：${ts.slice().sort((a, b) => a - b).map((x) => `${fmt(x)} 秒`).join(' < ')}`,
              `用时最短的是${ns[fastIdx]}（${fmt(minT)} 秒），最长的是 ${fmt(maxT)} 秒`,
              `快了：${fmt(maxT)} - ${fmt(minT)} = ${fmt(diff)}（秒）`,
              '易错：赛跑不是数越大越好，而是用时越短越快',
            ],
            hint: '赛跑成绩是用时越长越快，还是用时越短越快？',
          };
        }
        const vals = r.sample([16, 17, 18, 19, 21, 22, 23, 24, 25, 26], 4).map((x) => fix(x / 10));
        const disp = vals.map((v, i) => {
          const dm = Math.round(v * 10);
          if (i === 1) return `${dm} 分米`;
          if (i === 2) return `${Math.floor(dm / 10)} 米 ${dm % 10} 分米`;
          return `${fmt(v)} 米`;
        });
        const maxV = Math.max(...vals), minV = Math.min(...vals), winIdx = vals.indexOf(maxV), diff = fix(maxV - minV);
        return {
          q: `立定跳远比赛，四名同学的成绩分别是：${ns.map((x, i) => `${x} ${disp[i]}`).join('，')}。获得第一名的是 {0}，第一名比最后一名多跳 {1} 米。`,
          answer: [fixed(ns, ns[winIdx]), num(diff, '米')],
          steps: [
            `先把单位都统一成米：${ns.map((x, i) => `${x} ${fmt(vals[i])} 米`).join('，')}`,
            '跳远是跳得越远越好，米数最大的得第一名',
            `最远是${ns[winIdx]}（${fmt(maxV)} 米），最近是 ${fmt(minV)} 米`,
            `相差：${fmt(maxV)} - ${fmt(minV)} = ${fmt(diff)}（米）`,
          ],
          hint: '先把分米都化成用米作单位的小数，再比较',
        };
      }
      const K = r.int(2, 15);
      const offsets = r.until(() => r.sample([-15, -12, -10, -8, -5, -3, -2, 2, 3, 4, 6, 8, 10, 12, 15], 4), (arr) => {
        const abs = arr.map(Math.abs), mn = Math.min(...abs);
        return abs.filter((x) => x === mn).length === 1 && abs.some((x) => x === 10) && mn < 10;
      });
      const nums = offsets.map((o) => fix(K + o / 100));
      const dists = offsets.map((o) => fix(Math.abs(o) / 100));
      const bestIdx = dists.indexOf(Math.min(...dists));
      const right = fmt(nums[bestIdx]), wrongs = nums.filter((_, i) => i !== bestIdx).map(fmt);
      return {
        q: `下面四个小数中，最接近整数 ${K} 的是 {0}。`,
        answer: [choice(r, right, wrongs)],
        steps: [
          `算一算每个数和 ${K} 相差多少，差最小的就最接近 ${K}：`,
          nums.map((v, i) => `${fmt(v)} 和 ${K} 相差 ${fmt(dists[i])}`).join('，'),
          `差最小的是 ${fmt(dists[bestIdx])}，所以最接近 ${K} 的是 ${right}`,
        ],
        hint: `算一算每个数和 ${K} 相差多少`,
      };
    },
  },
  {
    id: 'g3b-x-dec-word', grade: 3, term: 2, unit: '小数的初步认识', name: '带单位的多步小数应用题', level: 2, process: true,
    tip: '单位不同先统一成用“元”或“米”作单位的小数；“买同一本书各差多少钱”“倒出一半油”要画图找清对应关系',
    gen(r) {
      const kind = r.int(0, 3);
      if (kind === 0) {
        const [A, B] = r.names(2), mode = r.int(0, 2);
        const [hasA, hasB, extra, price, sA, sB] = r.until(() => {
          const a = fix(r.int(3, 9) + r.int(1, 9) / 10), b = fix(r.int(3, 9) + r.int(1, 9) / 10);
          const e = mode === 0 ? 0 : fix(r.int(1, 2) + r.int(1, 9) / 10);
          const p = mode === 0 ? fix(a + b) : mode === 1 ? fix(a + b - e) : fix(a + b + e);
          return [a, b, e, p, fix(p - a), fix(p - b)];
        }, ([a, b, e, p, sa, sb]) => sa > 0.5 && sb > 0.5 && sa !== sb && p > a && p > b && (mode !== 1 || (a > e && b > e)));
        const book = r.pick(['绘本', '科普书', '字典', '故事书']);
        const cond = mode === 0 ? '两人的钱合起来正好够买 1 本' : mode === 1 ? `两人的钱合起来买 1 本还多 ${fmt(extra)} 元` : `两人的钱合起来买 1 本还差 ${fmt(extra)} 元`;
        const steps = mode === 0
          ? [`合起来正好买 1 本，说明${A}差的 ${fmt(sA)} 元正好就是${B}带的钱，${B}差的 ${fmt(sB)} 元就是${A}带的钱`, `这本书的价钱：${fmt(sA)} + ${fmt(sB)} = ${fmt(price)}（元）`]
          : mode === 1
            ? [`如果把两人各自差的钱补上，一共可以买 2 本书`, `两人合起来的钱比 1 本书多 ${fmt(extra)} 元，再加上共差的 ${fmt(sA)} + ${fmt(sB)} = ${fmt(fix(sA + sB))} 元就是 2 本书`, `所以 1 本书的价钱：${fmt(sA)} + ${fmt(sB)} + ${fmt(extra)} = ${fmt(price)}（元）`]
            : [`${A}买 1 本差 ${fmt(sA)} 元，${B}买 1 本差 ${fmt(sB)} 元，合起来买 2 本共差 ${fmt(sA)} + ${fmt(sB)} = ${fmt(fix(sA + sB))}（元）`, `而两人合起来买 1 本还差 ${fmt(extra)} 元，多出来的那 1 本书就值：${fmt(fix(sA + sB))} - ${fmt(extra)} = ${fmt(price)}（元）`];
        return {
          q: `买一本${book}，如果${A}自己买还差 ${fmt(sA)} 元，如果${B}自己买还差 ${fmt(sB)} 元。${cond}。这本${book} {0} 元。`,
          answer: [num(price, '元')],
          steps: [...steps, `验算：${A}有 ${fmt(hasA)} 元，${B}有 ${fmt(hasB)} 元，合起来 ${fmt(fix(hasA + hasB))} 元 ✓`],
          hint: '想一想：把两人差的钱补上，一共能买几本书？',
        };
      }
      if (kind === 1) {
        const n = r.name(), pay = r.pick([10, 15, 20]);
        const [a1, b1, p2, p3] = r.until(() => [r.int(2, 6), r.int(1, 9), fix(r.int(1, 5) + r.int(1, 9) / 10), fix(r.int(2, 8) + r.int(1, 9) / 10)], ([x, y, q2, q3]) => {
          const p1 = fix(x + y / 10), left = fix(pay - p1 - q2);
          return left >= 1.5 && left !== q3 && Math.abs(left - q3) <= 4;
        });
        const p1 = fix(a1 + b1 / 10), spent = fix(p1 + p2), left = fix(pay - spent), ok = left >= p3;
        return {
          q: `${n}带了 ${pay} 元去买文具，买一支钢笔花了 ${a1} 元 ${b1} 角，买一个笔记本花了 ${fmt(p2)} 元。还剩 {0} 元；用剩下的钱再买一本 ${fmt(p3)} 元的故事书，钱够吗？{1}。`,
          answer: [num(left, '元'), fixed(['够', '不够'], ok ? '够' : '不够')],
          steps: [
            `先统一单位：${a1} 元 ${b1} 角 = ${fmt(p1)} 元`,
            `一共花了：${fmt(p1)} + ${fmt(p2)} = ${fmt(spent)}（元）`,
            `还剩：${pay} - ${fmt(spent)} = ${fmt(left)}（元）`,
            `${fmt(left)} ${ok ? '>' : '<'} ${fmt(p3)}，所以钱${ok ? '够' : '不够'}`,
          ],
          hint: '先把几元几角化成用元作单位的小数',
        };
      }
      if (kind === 2) {
        const L1 = fix(r.int(1, 3) + r.int(1, 9) / 10);
        const L2dm = r.until(() => r.int(11, 35), (x) => x % 10 !== 0);
        const L2 = fix(L2dm / 10), ov = fix(r.int(1, 5) / 10), tot = fix(L1 + L2 - ov);
        if (r.bool()) {
          return {
            q: `两根木条，第一根长 ${fmt(L1)} 米，第二根长 ${L2dm} 分米。把它们钉在一起，中间接头重叠部分长 ${fmt(ov)} 米，钉好后的木条一共长 {0} 米。`,
            answer: [num(tot, '米')],
            steps: [
              `先统一单位：${L2dm} 分米 = ${fmt(L2)} 米`,
              `重叠部分算了两次，总长 = 两根长度的和 - 重叠部分`,
              `${fmt(L1)} + ${fmt(L2)} - ${fmt(ov)} = ${fmt(fix(L1 + L2))} - ${fmt(ov)} = ${fmt(tot)}（米）`,
            ],
            hint: '先把分米化成米，注意接头重叠的部分不能重复算',
          };
        }
        return {
          q: `两根彩带，第一根长 ${fmt(L1)} 米，第二根长 ${L2dm} 分米。把它们粘在一起后总长是 ${fmt(tot)} 米，接头重叠的部分长 {0} 米。`,
          answer: [num(ov, '米')],
          steps: [
            `先统一单位：${L2dm} 分米 = ${fmt(L2)} 米`,
            `如果不重叠，两根合起来长：${fmt(L1)} + ${fmt(L2)} = ${fmt(fix(L1 + L2))}（米）`,
            `比实际总长多出来的就是重叠部分：${fmt(fix(L1 + L2))} - ${fmt(tot)} = ${fmt(ov)}（米）`,
          ],
          hint: '两根原来的长度和，比粘好后的总长多出多少？',
        };
      }
      const half = fix(r.int(2, 6) + r.int(1, 9) / 10), bucket = fix(r.int(0, 2) + r.int(2, 9) / 10);
      const oil = fix(half + half), full = fix(oil + bucket), after = fix(half + bucket);
      const item = r.pick([['油', '桶'], ['牛奶', '瓶'], ['蜂蜜', '罐'], ['苹果', '筐']]);
      return {
        q: `一${item[1]}${item[0]}连${item[1]}共重 ${fmt(full)} 千克，用去一半${item[0]}后，连${item[1]}还重 ${fmt(after)} 千克。原来${item[1]}里有${item[0]} {0} 千克，空${item[1]}重 {1} 千克。`,
        answer: [num(oil, '千克', item[0]), num(bucket, '千克', `空${item[1]}`)],
        steps: [
          `减少的重量正好是用去的一半${item[0]}（${item[1]}的重量没变）`,
          `一半${item[0]}重：${fmt(full)} - ${fmt(after)} = ${fmt(half)}（千克）`,
          `整${item[1]}${item[0]}重：${fmt(half)} + ${fmt(half)} = ${fmt(oil)}（千克）`,
          `空${item[1]}重：${fmt(full)} - ${fmt(oil)} = ${fmt(bucket)}（千克）`,
        ],
        hint: '减少的重量是哪一部分？空桶的重量变了吗？',
      };
    },
  },
];

// ================= 数学广角——搭配（二） =================
/** 分叉路线 SVG 图：type 0 为 A→B→C (a,b 条) + A→C 直达 (d 条)；type 1 为上路 A→B→C (a,b) + 下路 A→D→C (c,d) */
function routeFig(a, b, c, d, type) {
  const W = 420, H = 220;
  const drawBundle = (x1, y1, x2, y2, k, spread, col = C.line) => {
    let out = '';
    for (let i = 0; i < k; i++) {
      const off = k === 1 ? 0 : ((i / (k - 1)) - 0.5) * 2 * spread;
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + off;
      out += `<path d="M${x1},${y1} Q${mx.toFixed(1)},${my.toFixed(1)} ${x2},${y2}" fill="none" stroke="${col}" stroke-width="2.4"/>`;
    }
    return out;
  };
  const node = (x, y, lab) => `<circle cx="${x}" cy="${y}" r="22" fill="${SHADE}" stroke="${C.line}" stroke-width="2.5"/>` + fig.text(x, y + 1, lab, { size: 15, weight: 'bold' });
  let s = '';
  if (type === 0) {
    s += drawBundle(66, 86, 210, 86, a, 30);
    s += drawBundle(210, 86, 354, 86, b, 30);
    for (let i = 0; i < d; i++) {
      const cy = 175 + i * 26;
      s += `<path d="M66,86 Q210,${cy} 354,86" fill="none" stroke="${C.acc}" stroke-width="2.4"/>`;
    }
    s += fig.text(138, 34, `${a} 条路`, { size: 14, color: C.dash });
    s += fig.text(282, 34, `${b} 条路`, { size: 14, color: C.dash });
    s += fig.text(210, 202, `直达 ${d} 条路`, { size: 14, color: C.acc, weight: 'bold' });
    s += node(66, 86, '家') + node(210, 86, '公园') + node(354, 86, '学校');
    return fig.raw(W, H, s);
  }
  s += drawBundle(66, 110, 210, 52, a, 22);
  s += drawBundle(210, 52, 354, 110, b, 22);
  s += drawBundle(66, 110, 210, 168, c, 22, C.acc);
  s += drawBundle(210, 168, 354, 110, d, 22, C.acc);
  s += fig.text(124, 46, `${a} 条`, { size: 14 }) + fig.text(296, 46, `${b} 条`, { size: 14 });
  s += fig.text(124, 174, `${c} 条`, { size: 14, color: C.acc }) + fig.text(296, 174, `${d} 条`, { size: 14, color: C.acc });
  s += node(66, 110, '家') + node(210, 52, '书店') + node(210, 168, '公园') + node(354, 110, '学校');
  return fig.raw(W, H, s);
}

const COMB_A = [
  {
    id: 'g3b-x-comb-digits', grade: 3, term: 2, unit: '数学广角——搭配（二）', name: '按条件用卡片组数计数', level: 2, process: true,
    tip: '组数时先顾特殊条件（0 不能在最高位；偶数/奇数/5 的倍数先定个位），遇到 0 既受限制又满足个位条件时，按个位是不是 0 分类算',
    gen(r) {
      const kind = r.int(0, 2);
      if (kind === 0) {
        const ds = r.until(() => [0, ...r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 3)], (a) => a.filter((x) => x > 0 && x % 2 === 0).length >= 1 && a.filter((x) => x % 2 === 1).length >= 1);
        const show = r.shuffle(ds), askEven = r.bool(), sorted = ds.slice().sort((x, y) => x - y);
        const list = [];
        for (const t of sorted) if (t) for (const o of sorted) if (o !== t) { const v = t * 10 + o; if ((v % 2 === 0) === askEven) list.push(v); }
        const evens = sorted.filter((x) => x > 0 && x % 2 === 0), odds = sorted.filter((x) => x % 2 === 1);
        const steps = askEven
          ? [
            '偶数看个位，按“个位是 0”和“个位是其他偶数”两类算（0 不能放十位）',
            `个位是 0 时，十位可以从 ${sorted.filter((x) => x).join('、')} 里选，有 3 个`,
            `个位是 ${evens.join(' 或 ')} 时，十位不能是 0 也不能重复，各有 2 种：${evens.length} × 2 = ${evens.length * 2}（个）`,
            `合起来：3 + ${evens.length * 2} = ${list.length}（个），分别是 ${list.join('、')}`,
          ]
          : [
            `奇数个位只能是奇数：${odds.join('、')}（共 ${odds.length} 种）`,
            `定好个位后，十位不能是 0 也不能和个位相同，每种有 2 个选择`,
            `一共：${odds.length} × 2 = ${list.length}（个），分别是 ${list.join('、')}`,
          ];
        return {
          q: `用 ${show.join('、')} 四张数字卡片，能组成 {0} 个没有重复数字的两位${askEven ? '偶' : '奇'}数。`,
          answer: [num(list.length, '个')],
          steps,
          hint: `先确定个位能填哪些数，再看十位（注意 0 不能放十位）`,
        };
      }
      if (kind === 1) {
        const has0 = r.chance(0.7);
        const [ds, cut] = r.until(() => {
          const arr = has0 ? [0, ...r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 3)] : r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 4);
          return [arr, r.pick([2, 3, 4, 5, 6, 7]) * 100];
        }, ([arr, c]) => {
          const big = arr.filter((x) => x >= c / 100);
          return big.length >= 1 && big.length <= 3;
        });
        const show = r.shuffle(ds), sorted = ds.slice().sort((x, y) => x - y);
        const list = [];
        for (const h of sorted) if (h) for (const t of sorted) if (t !== h) for (const o of sorted) if (o !== h && o !== t) {
          const v = h * 100 + t * 10 + o;
          if (v > cut) list.push(v);
        }
        const hs = sorted.filter((x) => x >= cut / 100);
        return {
          q: `用 ${show.join('、')} 四张数字卡片，能组成 {0} 个没有重复数字且大于 ${cut} 的三位数。`,
          answer: [num(list.length, '个')],
          steps: [
            `三位数要大于 ${cut}（各位数字不重复，十位和个位不会全是 0），所以百位至少是 ${cut / 100}`,
            `百位可以填 ${hs.join('、')}，有 ${hs.length} 种选法`,
            `定好百位后，十位从剩下的 3 张里选（3 种），个位从剩下的 2 张里选（2 种）`,
            `一共：${hs.length} × 3 × 2 = ${list.length}（个）`,
          ],
          hint: `百位上可以放哪几个数字？剩下的两位各有几种选法？`,
        };
      }
      const nCards = r.pick([4, 5]), is3 = r.bool();
      const ds = [0, 5, ...r.sample([1, 2, 3, 4, 6, 7, 8, 9], nCards - 2)];
      const show = r.shuffle(ds), sorted = ds.slice().sort((x, y) => x - y);
      let cnt = 0;
      if (!is3) {
        for (const t of sorted) if (t) for (const o of sorted) if (o !== t && (o === 0 || o === 5)) cnt++;
      } else {
        for (const h of sorted) if (h) for (const t of sorted) if (t !== h) for (const o of sorted) if (o !== h && o !== t && (o === 0 || o === 5)) cnt++;
      }
      const c0 = is3 ? (nCards - 1) * (nCards - 2) : (nCards - 1);
      const c5 = is3 ? (nCards - 2) * (nCards - 2) : (nCards - 2);
      return {
        q: `用 ${show.join('、')} 这 ${nCards} 张数字卡片，能组成 {0} 个没有重复数字、且是 5 的倍数的${is3 ? '三' : '两'}位数。`,
        answer: [num(cnt, '个')],
        steps: [
          '5 的倍数个位只能是 0 或 5，分两类算',
          is3
            ? `① 个位是 0：百位有 ${nCards - 1} 种，十位有 ${nCards - 2} 种，共 ${nCards - 1} × ${nCards - 2} = ${c0}（个）`
            : `① 个位是 0：十位可以从其余 ${nCards - 1} 个非 0 数里选，有 ${c0} 个`,
          is3
            ? `② 个位是 5：百位不能是 0 也不能是 5，有 ${nCards - 2} 种；十位从剩下 ${nCards - 2} 张里选（含 0），共 ${nCards - 2} × ${nCards - 2} = ${c5}（个）`
            : `② 个位是 5：十位不能是 0 也不能是 5，有 ${c5} 个`,
          `合起来：${c0} + ${c5} = ${cnt}（个）`,
        ],
        hint: '5 的倍数个位只能是 0 或 5，分成“个位是 0”和“个位是 5”两种情况分别算',
      };
    },
  },
  {
    id: 'g3b-x-comb-match-game', grade: 3, term: 2, unit: '数学广角——搭配（二）', name: '比赛场次与握手进阶', level: 2, process: true,
    tip: '单循环赛/单程票（不分顺序）：k × (k - 1) ÷ 2；双循环/往返票（分顺序）：k × (k - 1)；单败淘汰赛决出冠军：队数 - 1',
    gen(r) {
      const kind = r.int(0, 2);
      if (kind === 0) {
        const mid = r.int(2, 6), k = mid + 2, oneWay = (k * (k - 1)) / 2, both = k * (k - 1);
        return {
          q: `一列火车从甲站开往乙站，中途要停靠 ${mid} 个站（不含甲、乙两站）。如果只卖从甲站往乙站方向的单程车票，需要准备 {0} 种；如果往返车票不同，一共要准备 {1} 种。`,
          answer: [num(oneWay, '种', '单程'), num(both, '种', '往返')],
          steps: [
            `先把总站数算对：甲站、乙站加上中途 ${mid} 个站，一共 ${mid} + 2 = ${k}（个）站`,
            `单程车票（相当于数线段）：${Array.from({ length: k - 1 }, (_, i) => k - 1 - i).join(' + ')} = ${oneWay}（种）`,
            `往返车票不同，每两站之间来回各 1 种：${oneWay} × 2 = ${both}（种）`,
            `易错：不能把中途停靠的 ${mid} 个站当成总站数，要加上起点和终点`,
          ],
          hint: '加上甲站和乙站，这条线上一共有多少个站？',
        };
      }
      if (kind === 1) {
        const isSingle = r.chance(0.65);
        const k = isSingle ? r.int(5, 11) : r.int(5, 10);
        const tot = isSingle ? (k * (k - 1)) / 2 : k * (k - 1);
        if (isSingle) {
          const ctx = r.pick([
            { q: `若干支篮球队进行单循环赛（每两支队之间只比赛 1 场），一共比赛了 ${tot} 场。一共有 {0} 支篮球队参赛。`, u: '支' },
            { q: `聚会上，朋友们见面每两人握一次手，一共握了 ${tot} 次手。这次聚会一共有 {0} 人。`, u: '人' },
          ]);
          const parts = Array.from({ length: k - 1 }, (_, i) => i + 1);
          return {
            q: ctx.q,
            answer: [num(k, ctx.u)],
            steps: [
              'k 个人（队）两两配对，总次数 = 1 + 2 + 3 + …… + (k - 1)',
              `从小到大试加：${parts.join(' + ')} = ${tot}，加到了 ${k - 1}`,
              `所以一共有 ${k - 1} + 1 = ${k}（${ctx.u}）`,
              `也可以算：${tot} × 2 = ${tot * 2} = ${k} × ${k - 1}，所以是 ${k} ${ctx.u}`,
            ],
            hint: '从 1 + 2 + 3 + … 一直加，加到几正好等于总数？',
          };
        }
        return {
          q: `好朋友们节日互相寄贺卡（每人都给其他每人寄 1 张），一共寄了 ${tot} 张贺卡。一共有 {0} 个好朋友。`,
          answer: [num(k, '个')],
          steps: [
            '如果有 k 个人，每人要寄出 (k - 1) 张，一共寄 k × (k - 1) 张',
            `想哪两个相邻的数相乘等于 ${tot}：${k} × ${k - 1} = ${tot}`,
            `所以一共有 ${k} 个好朋友`,
          ],
          hint: '总张数是两个相邻自然数的乘积',
        };
      }
      const g = r.pick([2, 3, 4]), m = r.int(4, 6), grpGames = g * ((m * (m - 1)) / 2);
      const top = g === 2 ? 2 : r.pick([1, 2]), adv = g * top;
      const isElim = adv > 4 || r.bool();
      const stage2 = isElim ? adv - 1 : (adv * (adv - 1)) / 2;
      const tot = grpGames + stage2;
      return {
        q: `${g * m} 支足球队分成 ${g} 个小组，每组 ${m} 支队。先在小组内进行单循环赛（每两队赛 1 场），每组前 ${top} 名出线（共 ${adv} 队），出线后再进行${isElim ? '单败淘汰赛（输一场即淘汰）' : '单循环赛'}决出冠军。整个比赛一共要赛 {0} 场。`,
        answer: [num(tot, '场')],
        steps: [
          `小组赛每组场次：${m} × (${m} - 1) ÷ 2 = ${(m * (m - 1)) / 2}（场），${g} 个小组共 ${g} × ${(m * (m - 1)) / 2} = ${grpGames}（场）`,
          isElim ? `淘汰赛 ${adv} 支队决出 1 个冠军，要淘汰 ${adv} - 1 = ${stage2}（支）队，每场淘汰 1 支队，要赛 ${stage2} 场` : `决赛 ${adv} 支队单循环赛：${adv} × (${adv} - 1) ÷ 2 = ${stage2}（场）`,
          `一共要赛：${grpGames} + ${stage2} = ${tot}（场）`,
        ],
        hint: '把小组赛和出线后的比赛分开算，再相加',
      };
    },
  },
  {
    id: 'g3b-x-comb-mult-limit', grade: 3, term: 2, unit: '数学广角——搭配（二）', name: '多步搭配与限制条件', level: 2, process: true,
    tip: '分步完成用乘法（每步选法相乘），分类完成用加法（各类相加）；有“某两样不能同时选”时，用全部搭配减去不能选的那几种',
    gen(r) {
      const kind = r.int(0, 2), n = r.name();
      if (kind === 0) {
        const [a, b, c] = r.until(() => [r.int(2, 5), r.int(2, 5), r.int(2, 5)], ([x, y, z]) => x * y * z >= 12 && x * y * z <= 60);
        const tpl = r.pick([
          { q: `食堂午餐有 ${a} 种主食、${b} 种荤菜、${c} 种素菜。选 1 种主食、1 种荤菜和 1 种素菜配成一份套餐，但其中红烧肉和辣白菜不能同时选。一共有 {0} 种不同的选法。`, bad: a, whyBad: `红烧肉和辣白菜同时选时，主食有 ${a} 种选法，共 ${a} 种不能选` },
          { q: `${n}有 ${a} 顶帽子、${b} 件上衣、${c} 条裤子。戴 1 顶帽子、穿 1 件上衣和 1 条裤子，但红上衣不能配绿裤子。一共有 {0} 种不同的穿法。`, bad: a, whyBad: `红上衣配绿裤子时，帽子有 ${a} 种选法，共 ${a} 种不能选` },
          { q: `文具店有 ${a} 种书包、${b} 种笔袋、${c} 种水杯。各买 1 样，但卡通书包和纯色笔袋不能同时买。一共有 {0} 种不同的买法。`, bad: c, whyBad: `卡通书包和纯色笔袋同时买时，水杯有 ${c} 种选法，共 ${c} 种不能选` },
        ]);
        const all = a * b * c, ans = all - tpl.bad;
        return {
          q: tpl.q,
          answer: [num(ans, '种')],
          steps: [
            `先不管限制，三步搭配一共有：${a} × ${b} × ${c} = ${all}（种）`,
            `再算不符合条件的搭配：${tpl.whyBad}`,
            `去掉不能选的：${all} - ${tpl.bad} = ${ans}（种）`,
          ],
          hint: '先算没有限制时一共有多少种，再减去不能同时选的那几种',
        };
      }
      if (kind === 1) {
        const a = r.int(2, 5), b = r.int(2, 5), c = r.int(2, 4), withShoe = r.bool(), d = r.int(2, 4);
        const base = a * b + c, ans = withShoe ? base * d : base;
        return {
          q: withShoe
            ? `${n}有 ${a} 件上衣、${b} 条裤子、${c} 条连衣裙和 ${d} 双鞋。穿 1 套衣服（1 件上衣配 1 条裤子，或者单穿 1 条连衣裙）再配 1 双鞋，一共有 {0} 种不同的穿法。`
            : `${n}有 ${a} 件上衣、${b} 条裤子、${c} 条连衣裙。穿 1 套衣服（1 件上衣配 1 条裤子，或者单穿 1 条连衣裙），一共有 {0} 种不同的穿法。`,
          answer: [num(ans, '种')],
          steps: [
            `先算衣服的穿法（分两类，用加法）：`,
            `① 上衣配裤子：${a} × ${b} = ${a * b}（种）；② 单穿连衣裙：${c} 种`,
            `衣服一共：${a * b} + ${c} = ${base}（种）`,
            ...(withShoe ? [`再配 ${d} 双鞋（用乘法）：${base} × ${d} = ${ans}（种）`] : [`易错：连衣裙不能再配裤子，所以是加 ${c}，不是乘 ${c}`]),
          ],
          hint: '上衣配裤子和单穿连衣裙是两类不同的穿法，用加法合起来',
        };
      }
      const type = r.int(0, 1);
      if (type === 0) {
        const a = r.int(2, 4), b = r.int(2, 4), d = r.int(1, 3), ans = a * b + d;
        return {
          q: `看路线图，从家到学校（可以经过公园，也可以走直达路），一共有 {0} 种不同的走法。`,
          fig: routeFig(a, b, 0, d, 0),
          answer: [num(ans, '种')],
          steps: [
            '分两类路线算，最后相加：',
            `① 经过公园：家到公园 ${a} 条 × 公园到学校 ${b} 条 = ${a * b}（种）`,
            `② 不经过公园，直接走直达路：${d} 种`,
            `一共：${a * b} + ${d} = ${ans}（种）`,
          ],
          hint: '分成“经过公园”和“直达学校”两类分别算',
        };
      }
      const a = r.int(2, 4), b = r.int(2, 4), c = r.int(2, 4), d = r.int(2, 4), ans = a * b + c * d;
      return {
        q: `看路线图，从家到学校（可以走上面的书店，也可以走下面的公园），一共有 {0} 种不同的走法。`,
        fig: routeFig(a, b, c, d, 1),
        answer: [num(ans, '种')],
        steps: [
          '分上、下两类路线算，再相加：',
          `① 经过书店：${a} × ${b} = ${a * b}（种）`,
          `② 经过公园：${c} × ${d} = ${c * d}（种）`,
          `一共：${a * b} + ${c * d} = ${ans}（种）`,
        ],
        hint: '把经过书店的走法和经过公园的走法分别算出来，再相加',
      };
    },
  },
];

/** 涂色区域配图：'row' 一排 n 格，'grid2x2' 田字格，'t4' 倒 T 形（中心 ① 与 ②③④ 相邻） */
function colorGridFig(type, n = 3) {
  const tags = ['①', '②', '③', '④'];
  let boxes = [], W = 360, H = 130;
  if (type === 'row') {
    const u = 68, ox = (W - n * u) / 2, oy = 30;
    for (let i = 0; i < n; i++) boxes.push([ox + i * u, oy, u, tags[i], '#fff']);
  } else if (type === 'grid2x2') {
    W = 280; H = 200; const u = 72, ox = (W - 2 * u) / 2, oy = 28;
    boxes = [[ox, oy, u, '①', '#fff'], [ox + u, oy, u, '②', '#fff'], [ox, oy + u, u, '③', '#fff'], [ox + u, oy + u, u, '④', '#fff']];
  } else {
    W = 320; H = 200; const u = 68, ox = (W - 3 * u) / 2, oy = 32;
    boxes = [[ox + u, oy + u, u, '①', C.fill], [ox + u, oy, u, '②', '#fff'], [ox, oy + u, u, '③', '#fff'], [ox + 2 * u, oy + u, u, '④', '#fff']];
  }
  let s = '';
  for (const [x, y, u, t, fill] of boxes) {
    s += `<rect x="${x}" y="${y}" width="${u}" height="${u}" fill="${fill}" stroke="${C.line}" stroke-width="2.5"/>`;
    s += fig.text(x + u / 2, y + u / 2 + 1, t, { size: 20, weight: 'bold' });
  }
  return fig.raw(W, H, s);
}
/** 枚举 0..n-1 的全排列 */
function allPerms(n) {
  const out = [];
  const go = (cur, used) => {
    if (cur.length === n) { out.push(cur.slice()); return; }
    for (let i = 0; i < n; i++) if (!used[i]) { used[i] = true; cur.push(i); go(cur, used); cur.pop(); used[i] = false; }
  };
  go([], Array(n).fill(false));
  return out;
}

const COMB_B = [
  {
    id: 'g3b-x-comb-coins', grade: 3, term: 2, unit: '数学广角——搭配（二）', name: '硬币凑钱有多少种方法', level: 3, process: true,
    tip: '凑钱计数按面值从大到小有序枚举：先定 5 元（角）的张数，再定 2 元（角）的张数，剩下全用 1 元（角）；凑不同钱数要去重',
    gen(r) {
      const kind = r.int(0, 2);
      const [u, cntW] = r.bool() ? ['元', '张'] : ['角', '枚'];
      if (kind === 0) {
        const needAll = r.bool();
        const T = needAll ? r.int(10, 20) : r.int(6, 15);
        const minEach = needAll ? 1 : 0;
        const ways = [];
        for (let a = Math.floor(T / 5); a >= minEach; a--)
          for (let b = Math.floor((T - 5 * a) / 2); b >= minEach; b--) {
            const c = T - 5 * a - 2 * b;
            if (c >= minEach) ways.push([a, b, c]);
          }
        const by5 = [];
        for (let a = Math.floor(T / 5); a >= minEach; a--) {
          const sub = ways.filter((w) => w[0] === a);
          if (sub.length) by5.push(`5 ${u}用 ${a} ${cntW}：2 ${u}可用 ${sub.map((w) => w[1]).join('、')} ${cntW}（共 ${sub.length} 种）`);
        }
        return {
          q: needAll
            ? `有足够多的 5 ${u}、2 ${u}、1 ${u}人民币，要凑出 ${T} ${u}，并且三种面值每种至少用 1 ${cntW}。一共有 {0} 种不同的凑法。`
            : `有足够多的 5 ${u}、2 ${u}、1 ${u}人民币，要凑出 ${T} ${u}（可以只用其中一种或几种）。一共有 {0} 种不同的凑法。`,
          answer: [num(ways.length, '种')],
          steps: ['按最大面值（5 ' + u + '）从多到少依次枚举，不重复不遗漏：', ...by5, `合起来一共有 ${ways.length} 种凑法`],
          hint: `先确定用几${cntW} 5 ${u}，剩下的再确定用几${cntW} 2 ${u}`,
        };
      }
      if (kind === 1) {
        const [m5, m2, m1, T, ways] = r.until(() => {
          const a = r.int(1, 3), b = r.int(2, 4), c = r.int(2, 6);
          const tot = r.int(6, Math.min(18, 5 * a + 2 * b + c - 1));
          const list = [], unlim = [];
          for (let x = Math.floor(tot / 5); x >= 0; x--)
            for (let y = Math.floor((tot - 5 * x) / 2); y >= 0; y--) {
              const z = tot - 5 * x - 2 * y;
              if (z >= 0) { unlim.push([x, y, z]); if (x <= a && y <= b && z <= c) list.push([x, y, z]); }
            }
          return [a, b, c, tot, list, unlim];
        }, ([, , , , list, unlim]) => list.length >= 2 && list.length <= 9 && list.length < unlim.length);
        return {
          q: `${r.name()}有 ${m5} ${cntW} 5 ${u}、${m2} ${cntW} 2 ${u}和 ${m1} ${cntW} 1 ${u}。从中凑出 ${T} ${u}，一共有 {0} 种不同的凑法。`,
          answer: [num(ways.length, '种')],
          steps: [
            `按 5 ${u}、2 ${u}、1 ${u} 的顺序从大到小列举，注意每种不能超过手里的${cntW}数（最多 ${m5}、${m2}、${m1} ${cntW}）`,
            `所有符合条件的凑法（5${u}、2${u}、1${u}）：${ways.map(([a, b, c]) => `(${a},${b},${c})`).join('、')}`,
            `数一数，一共有 ${ways.length} 种凑法`,
          ],
          hint: '先定 5 的张数，再定 2 的张数，注意剩下的 1 够不够',
        };
      }
      const [m5, m2, m1, amounts, dupEx] = r.until(() => {
        const a = r.int(1, 2), b = r.int(1, 3), c = r.int(1, 3);
        const byVal = new Map();
        const fmtC = (x, y, z) => [...Array(x).fill(5), ...Array(y).fill(2), ...Array(z).fill(1)].join('+');
        for (let x = 0; x <= a; x++) for (let y = 0; y <= b; y++) for (let z = 0; z <= c; z++) if (x + y + z > 0) {
          const v = 5 * x + 2 * y + z;
          if (!byVal.has(v)) byVal.set(v, []);
          byVal.get(v).push(fmtC(x, y, z));
        }
        const dups = [...byVal.entries()].filter(([, arr]) => arr.length >= 2);
        return [a, b, c, [...byVal.keys()].sort((p, q) => p - q), dups.length ? dups[0] : null];
      }, ([a, b, c, arr]) => a + b + c >= 3 && a + b + c <= 6 && arr.length >= 6 && arr.length <= 16);
      const combos = (m5 + 1) * (m2 + 1) * (m1 + 1) - 1;
      return {
        q: `桌上有 ${m5} ${cntW} 5 ${u}、${m2} ${cntW} 2 ${u}和 ${m1} ${cntW} 1 ${u}。从中任取 1 ${cntW}或几${cntW}，一共可以凑出 {0} 种不同的钱数。`,
        answer: [num(amounts.length, '种')],
        steps: [
          `最小的钱数是 1 ${u}，全部拿起来最大是 ${5 * m5 + 2 * m2 + m1} ${u}`,
          `逐个检查能凑出的不同钱数（单位：${u}）：${amounts.join('、')}`,
          `一共可以凑出 ${amounts.length} 种不同的钱数`,
          ...(dupEx ? [`易错：一共有 ${combos} 种拿法，但有的拿法凑出的钱数相同（例如 ${dupEx[1][0]} 和 ${dupEx[1][1]} 都是 ${dupEx[0]} ${u}），相同钱数只算 1 种`] : []),
        ],
        hint: '从最小到最大，看看哪些钱数能凑出来，哪些凑不出来',
      };
    },
  },
  {
    id: 'g3b-x-comb-seat-color', grade: 3, term: 2, unit: '数学广角——搭配（二）', name: '排座与涂色计数', level: 3, process: true,
    tip: '排队先排有限制的人（相邻把两人捆成 1 个整体，再乘内部 2 种顺序；不相邻用总数减相邻）；涂色一格一格乘，田字格要按对角是否同色分类',
    gen(r) {
      const kind = r.int(0, 1);
      if (kind === 0) {
        const sub = r.int(0, 3);
        const k = sub === 0 ? r.pick([4, 5]) : r.pick([4, 4, 5]);
        const ns = r.names(k), perms = allPerms(k);
        if (sub === 0) {
          const spots = k === 5 ? [['最左边', 0], ['最右边', 4], ['正中间', 2]] : [['最左边', 0], ['最右边', 3]];
          const [spotName, pos] = r.pick(spots);
          const cnt = perms.filter((p) => p[pos] === 0).length;
          return {
            q: `${ns.join('、')} ${k} 名同学站成一排照相，如果${ns[0]}必须站在${spotName}，一共有 {0} 种不同的站法。`,
            answer: [num(cnt, '种')],
            steps: [
              `${ns[0]}的位置已经固定在${spotName}，只有 1 种站法`,
              `剩下的 ${k - 1} 人站在剩下的 ${k - 1} 个位置，按顺序排：${Array.from({ length: k - 1 }, (_, i) => k - 1 - i).join(' × ')} = ${cnt}（种）`,
              `所以一共有 ${cnt} 种不同的站法`,
            ],
            hint: '先固定好特殊那个人，剩下几人随便排？',
          };
        }
        if (sub === 1) {
          const cnt = perms.filter((p) => p[0] !== 0 && p[k - 1] !== 0).length;
          const rest = cnt / (k - 2);
          return {
            q: `${ns.join('、')} ${k} 名同学站成一排照相，如果${ns[0]}不能站在最左边，也不能站在最右边，一共有 {0} 种不同的站法。`,
            answer: [num(cnt, '种')],
            steps: [
              `先排有限制的${ns[0]}：去掉两端 2 个位置，中间还有 ${k} - 2 = ${k - 2} 个位置可选`,
              `再排剩下的 ${k - 1} 人：${Array.from({ length: k - 1 }, (_, i) => k - 1 - i).join(' × ')} = ${rest}（种）`,
              `一共：${k - 2} × ${rest} = ${cnt}（种）`,
            ],
            hint: `先给${ns[0]}选位置，再排其余的同学`,
          };
        }
        const adj = perms.filter((p) => Math.abs(p.indexOf(0) - p.indexOf(1)) === 1).length;
        const factK = perms.length, factB = adj / 2;
        if (sub === 2) {
          return {
            q: `${ns.join('、')} ${k} 名同学站成一排照相，${ns[0]}和${ns[1]}是好朋友，必须紧挨着站在一起。一共有 {0} 种不同的站法。`,
            answer: [num(adj, '种')],
            steps: [
              `用捆绑法：把${ns[0]}和${ns[1]}看成一个大整体，和另外 ${k - 2} 人合起来一共 ${k - 1} 个整体`,
              `${k - 1} 个整体排一排：${Array.from({ length: k - 1 }, (_, i) => k - 1 - i).join(' × ')} = ${factB}（种）`,
              `捆在一起的${ns[0]}和${ns[1]}左右可以互换（2 种）：${factB} × 2 = ${adj}（种）`,
              '易错：别忘了捆在一起的两个人还可以左右交换位置',
            ],
            hint: '把必须挨着的两个同学捆成一个“大整体”先排',
          };
        }
        const notAdj = factK - adj;
        return {
          q: `${ns.join('、')} ${k} 名同学站成一排照相，要求${ns[0]}和${ns[1]}不能挨着站。一共有 {0} 种不同的站法。`,
          answer: [num(notAdj, '种')],
          steps: [
            `用排除法：先算 ${k} 个人随便站的总数：${Array.from({ length: k }, (_, i) => k - i).join(' × ')} = ${factK}（种）`,
            `再算${ns[0]}和${ns[1]}挨着站的种数（捆绑法）：${factB} × 2 = ${adj}（种）`,
            `不挨着站的种数：${factK} - ${adj} = ${notAdj}（种）`,
          ],
          hint: '先算总站法，再减去两人紧挨着的站法',
        };
      }
      const palette = ['红', '黄', '蓝', '绿', '紫', '橙'];
      const sub = r.int(0, 2);
      if (sub === 0) {
        const n = r.pick([3, 4]), c = r.pick([3, 4, 5]);
        const cols = r.sample(palette, c), ans = c * (c - 1) ** (n - 1);
        return {
          q: `用${cols.join('、')} ${c} 种颜色给如图一排 ${n} 个方格涂色，每格涂 1 种颜色，相邻两格颜色不同（颜色可以重复使用）。一共有 {0} 种不同的涂法。`,
          fig: colorGridFig('row', n),
          answer: [num(ans, '种')],
          steps: [
            `从左往右一格一格涂：`,
            `① 有 ${c} 种选法；② 不能和 ① 同色，有 ${c - 1} 种；③ 不能和 ② 同色（可以和 ① 同色），也有 ${c - 1} 种${n === 4 ? `；④ 也有 ${c - 1} 种` : ''}`,
            `一共：${c}${` × ${c - 1}`.repeat(n - 1)} = ${ans}（种）`,
            `易错：第 ③ 格可以和第 ① 格颜色相同，不是乘 ${c - 2}`,
          ],
          hint: '每一格只要不和它左边的那一格同色就行，可以和更前面的同色',
        };
      }
      if (sub === 1) {
        const c = r.pick([3, 4, 5]), cols = r.sample(palette, c);
        let cnt = 0;
        for (let a = 0; a < c; a++) for (let b = 0; b < c; b++) if (b !== a)
          for (let d = 0; d < c; d++) if (d !== a)
            for (let e = 0; e < c; e++) if (e !== b && e !== d) cnt++;
        const same = c * (c - 1) * (c - 1), diff = c * (c - 1) * (c - 2) * (c - 2);
        return {
          q: `用${cols.join('、')} ${c} 种颜色给如图的田字格涂色，每格涂 1 种颜色，有公共边的相邻两格颜色不同（颜色可以重复使用）。一共有 {0} 种不同的涂法。`,
          fig: colorGridFig('grid2x2'),
          answer: [num(cnt, '种')],
          steps: [
            '按对角的 ① 和 ④ 是否同色分两类讨论：',
            `类一（① 和 ④ 同色）：① 有 ${c} 种，④ 跟 ① 一样只有 1 种；② 和 ③ 都只要不和 ① 同色，各有 ${c - 1} 种 → ${c} × ${c - 1} × ${c - 1} = ${same}（种）`,
            `类二（① 和 ④ 不同色）：① 有 ${c} 种，④ 有 ${c - 1} 种；② 和 ③ 都不能和 ①、④ 同色，各有 ${c - 2} 种 → ${c} × ${c - 1} × ${c - 2} × ${c - 2} = ${diff}（种）`,
            `合起来：${same} + ${diff} = ${cnt}（种）`,
          ],
          hint: '分成“① 和 ④ 颜色相同”与“① 和 ④ 颜色不同”两种情况分别算',
        };
      }
      const c = r.pick([3, 4, 5]), cols = r.sample(palette, c), ans = c * (c - 1) ** 3;
      return {
        q: `用${cols.join('、')} ${c} 种颜色给如图 4 个方格涂色，每格涂 1 种颜色，有公共边的相邻两格颜色不同（颜色可以重复使用）。一共有 {0} 种不同的涂法。`,
        fig: colorGridFig('t4'),
        answer: [num(ans, '种')],
        steps: [
          '看清哪些格子相邻：只有中间的 ① 和 ②、③、④ 都有公共边，②、③、④ 互相不相邻',
          `先涂中间的 ①：有 ${c} 种颜色可选`,
          `②、③、④ 各自只要不和 ① 同色就行，各有 ${c - 1} 种选法`,
          `一共：${c} × ${c - 1} × ${c - 1} × ${c - 1} = ${ans}（种）`,
        ],
        hint: '先涂和最多格子相邻的那一格（中间的 ①）',
      };
    },
  },
];

export default [...DIR, ...DIV, ...STAT, ...MUL, ...AREA_A, ...AREA_B, ...YMD, ...DEC, ...COMB_A, ...COMB_B];
