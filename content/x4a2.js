// 四年级上册提高题（二）：三位数乘两位数、除数是两位数的除法、数学广角——优化
// 每个题型比课本基础题多走一步：逆向推理、变式、多步应用、最大最小、比较方案。
import { fig, fix, gcd, lcm, vMul, vDiv } from '../js/lib.js';

// ===== 小工具 =====
const uniq = (a) => [...new Set(a)];
/** 选择题：答案 + 干扰项（去重、去掉与答案相同的），取 n 个打乱 */
function choice(r, value, wrongs, n = 4) {
  value = String(value);
  const ws = uniq(wrongs.map(String)).filter((w) => w !== value);
  return { kind: 'choice', options: r.shuffle([value, ...r.sample(ws, n - 1)]), value };
}
/** 固定顺序的二选一（够 / 不够 这类） */
const two = (yes, no, ok) => ({ kind: 'choice', options: [yes, no], value: ok ? yes : no });
/** 数字答案（自动 fix） */
function num(value, unit, label) {
  const a = { kind: 'num', value: fix(value) };
  if (unit) a.unit = unit;
  if (label) a.label = label;
  return a;
}
const WEEK = ['日', '一', '二', '三', '四', '五', '六'];
/** 全排列（小数组用） */
function perms(a) {
  if (a.length <= 1) return [a];
  const out = [];
  a.forEach((x, i) => { for (const p of perms([...a.slice(0, i), ...a.slice(i + 1)])) out.push([x, ...p]); });
  return out;
}
const sum = (a) => a.reduce((x, y) => x + y, 0);
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const TOTAL_F1 = (() => {
  const out = [];
  for (let a = 12; a <= 30; a++) for (let x = 2; x <= 12; x++) {
    const st = (a + x) / gcd(a, a + x);
    if (Math.ceil(12 / st) * st <= 30) out.push([a, x, st]);
  }
  return out;
})();
const TRIP_F0 = [false, true].map((car) => {
  const loV = car ? 45 : 100, hiV = car ? 95 : 180, out = [];
  for (let t = 10; t <= 20; t++) for (let t2 = 4; t2 < t; t2++) {
    const g = gcd(t, t2), p = t2 / g, q = (t - t2) / g;
    const loM = Math.max(Math.ceil(loV / p), Math.ceil(5 / q)), hiM = Math.min(Math.floor(hiV / p), Math.floor(40 / q));
    if (loM <= hiM) out.push({ t, t2, p, q, loM, hiM });
  }
  return out;
});
const TRIP_F3 = (() => {
  const vs = [40, 45, 48, 50, 60, 64, 72, 75, 80, 90], out = [];
  for (const v1 of vs) for (const v2 of vs) {
    if (v1 === v2) continue;
    const L = lcm(v1, v2);
    for (let j = 1; j <= 6; j++) {
      const D = L * j;
      if (D >= 200 && D <= 1500 && D / v1 + D / v2 <= 30) out.push({ v1, v2, D });
    }
  }
  return out;
})();

// ===== 三位数乘两位数 =====
const MUL = [
  {
    id: 'g4a-x-mul-misread', grade: 4, term: 1, unit: '三位数乘两位数', name: '看错因数求正确的积', process: true,
    tip: '先用看错的算式求出没看错的那个因数；一个因数多看了几，积就多了几个另一个因数', level: 2,
    gen(r) {
      const nm = r.name(), f = r.int(0, 3);
      if (f === 0) {
        const A = r.int(102, 899), B = r.int(12, 98), pos = r.int(0, 1); // pos：0 十位，1 个位
        const ds = String(B).split('').map(Number), d = ds[pos];
        const d2 = r.pick(range(pos === 0 ? 1 : 0, 9).filter((x) => x !== d && (pos === 0 ? x * 10 + ds[1] : ds[0] * 10 + x) >= 12));
        const B2 = pos === 0 ? d2 * 10 + ds[1] : ds[0] * 10 + d2, W = A * B2, P = A * B;
        return {
          q: `${nm}计算一个三位数乘 ${B} 时，把 ${B} ${pos ? '个' : '十'}位上的 ${d} 看成了 ${d2}，算出的积是 ${W}。正确的积是 {0}`,
          answer: [num(P)],
          steps: [`${nm}其实算的是：三位数 × ${B2} = ${W}`, `先倒推出这个三位数：${W} ÷ ${B2} = ${A}`, `再算正确的积：${A} × ${B} = ${P}`, vMul(A, B), `答：正确的积是 ${P}。`],
          hint: '先想办法求出那个三位数',
        };
      }
      if (f <= 2) {
        const A = r.int(102, 899);
        let B, B2, how;
        if (f === 2) {
          const T = r.int(2, 9); B = T * 10; B2 = T; how = `漏看了 ${B} 末尾的 0，当成 ${T} 来乘`;
        } else {
          const k = r.int(0, 2);
          if (k === 0) {
            const [t, u] = r.sample(range(1, 9), 2);
            B = t * 10 + u; B2 = u * 10 + t; how = `把 ${B} 看成了 ${B2}`;
          } else if (k === 1) {
            const t = r.int(1, 9), u = r.int(t === 1 ? 2 : 1, 9), u2 = r.pick(range(0, 9).filter((x) => x !== u));
            B = t * 10 + u; B2 = t * 10 + u2; how = `把 ${B} 个位上的 ${u} 看成了 ${u2}`;
          } else {
            const t = r.int(1, 9), u = r.int(t === 1 ? 2 : 1, 9), t2 = r.pick(range(1, 9).filter((x) => x !== t));
            B = t * 10 + u; B2 = t2 * 10 + u; how = `把 ${B} 十位上的 ${t} 看成了 ${t2}`;
          }
        }
        const k = Math.abs(B2 - B), dir = B2 > B ? '多' : '少', X = A * k, P = A * B;
        return {
          q: `${nm}计算一个三位数乘 ${B} 时，${how}，结果积比正确的积${dir}了 ${X}。正确的积是 {0}`,
          answer: [num(P)],
          steps: [`${B} 看成了 ${B2}，第二个因数${dir}了 ${k}`, `三位数没变，积就${dir}了 ${k} 个这个三位数`, `这个三位数：${X} ÷ ${k} = ${A}`, `正确的积：${A} × ${B} = ${P}`, `答：正确的积是 ${P}。`],
          hint: `第二个因数${dir}了几？积就${dir}了几个三位数`,
        };
      }
      const A = r.int(102, 989), B = r.int(12, 98), pos = r.int(0, 1); // pos：0 百位，1 十位
      const ds = String(A).split('').map(Number), d = ds[pos];
      const d2 = r.pick(range(pos === 0 ? 1 : 0, 9).filter((x) => x !== d));
      const A2 = A + (d2 - d) * (pos === 0 ? 100 : 10), k = Math.abs(A2 - A), dir = A2 > A ? '多' : '少', X = B * k, P = A * B;
      return {
        q: `${nm}计算 ${A} 乘一个两位数时，把 ${A} ${pos ? '十' : '百'}位上的 ${d} 看成了 ${d2}，结果积比正确的积${dir}了 ${X}。正确的积是 {0}`,
        answer: [num(P)],
        steps: [`${A} 看成了 ${A2}，第一个因数${dir}了 ${k}`, `两位数没变，积就${dir}了 ${k} 个这个两位数`, `这个两位数：${X} ÷ ${k} = ${B}`, `正确的积：${A} × ${B} = ${P}`, vMul(A, B), `答：正确的积是 ${P}。`],
        hint: `第一个因数${dir}了几？积就${dir}了几个两位数`,
      };
    },
  },
  {
    id: 'g4a-x-mul-rule-back', grade: 4, term: 1, unit: '三位数乘两位数', name: '积变了，倒推原来的积',
    tip: '一个因数乘几（除以几），积也乘几（除以几）；倒推时反过来：乘的除回去，除的乘回来', level: 2,
    gen(r) {
      const f = r.int(0, 4);
      if (f <= 2) {
        const k = r.int(2, 9), m = f === 1 ? r.pick(range(2, 9).filter((x) => x !== k)) : r.int(2, 9);
        const step = f === 1 ? m : f === 2 ? k * m : 1;
        const P = r.int(Math.max(f === 2 ? 12 : 6, Math.ceil(24 / step)), Math.min(150, Math.floor(4000 / step))) * step;
        const P2 = f === 0 ? P * k * m : f === 1 ? (P * k) / m : P / k / m;
        const how = [`乘 ${k}，另一个因数乘 ${m}`, `乘 ${k}，另一个因数除以 ${m}`, `除以 ${k}，另一个因数除以 ${m}`][f];
        const steps = [
          [`一个因数乘 ${k}，积乘 ${k}；另一个因数乘 ${m}，积又乘 ${m}`, `现在的积是原来的 ${k} × ${m} = ${k * m} 倍`, `倒推：${P2} ÷ ${k * m} = ${P}`],
          [`一个因数乘 ${k}，积先乘 ${k}；另一个因数除以 ${m}，积再除以 ${m}`, `倒推要反过来：先除以 ${k}，再乘 ${m}`, `${P2} ÷ ${k} × ${m} = ${P2 / k} × ${m} = ${P}`],
          [`一个因数除以 ${k}，积除以 ${k}；另一个因数除以 ${m}，积又除以 ${m}`, `倒推要乘回来：乘 ${k}，再乘 ${m}`, `${P2} × ${k} × ${m} = ${P}`],
        ][f];
        return {
          q: `两个数相乘，如果一个因数${how}，积是 ${P2}。原来的积是 {0}`, answer: [num(P)],
          steps: [...steps, `答：原来的积是 ${P}。`], hint: '积是怎样变成现在这样的？反过来算',
        };
      }
      if (f === 3) {
        const k = r.int(2, 6), j = r.int(2, 6), s = r.int(0, 3);
        const [goal, ans, wr, st] = [
          ['不变', `除以 ${k}`, [`乘 ${k}`, '不变', `除以 ${k * 2}`], [`一个因数乘 ${k}，积就乘 ${k}`, `要使积不变，另一个因数要除以 ${k}，把积再除回去`, '⚠️ 选「不变」错了：一个因数变了，积就跟着变']],
          [`乘 ${k * j}`, `乘 ${j}`, [`乘 ${k * j}`, `除以 ${j}`, `乘 ${k + j}`, `除以 ${k * j}`], [`一个因数乘 ${k}，积已经乘 ${k} 了`, `积要乘 ${k * j}，${k * j} ÷ ${k} = ${j}，另一个因数只要再乘 ${j}`, `⚠️ 选「乘 ${k * j}」错了：那样积一共乘了 ${k} × ${k * j} = ${k * k * j}`]],
          [`除以 ${j}`, `除以 ${k * j}`, [`除以 ${j}`, `乘 ${k * j}`, `除以 ${k + j}`, `乘 ${j}`], [`一个因数乘 ${k}，积先乘 ${k}`, `另一个因数要先把这个 ${k} 除回去，再除以 ${j}：一共除以 ${k} × ${j} = ${k * j}`, `⚠️ 只除以 ${j} 的话，积是先乘 ${k} 再除以 ${j}，不是除以 ${j}`]],
          [`乘 ${j}`, `乘 ${k * j}`, [`乘 ${j}`, `除以 ${k * j}`, `乘 ${k + j}`, `除以 ${j}`], [`一个因数除以 ${k}，积先除以 ${k}`, `另一个因数要先乘 ${k} 补回来，再乘 ${j}：一共乘 ${k} × ${j} = ${k * j}`, `⚠️ 只乘 ${j} 的话，积是先除以 ${k} 再乘 ${j}，不是乘 ${j}`]],
        ][s];
        return {
          q: `两个数相乘，一个因数${s === 3 ? '除以' : '乘'} ${k}，要使积${goal}，另一个因数应该 {0}`,
          answer: [choice(r, ans, wr)], steps: [...st, `所以另一个因数应该${ans}`], hint: '先看第一个因数让积怎么变了',
        };
      }
      const k = r.int(2, 6), m = r.chance(0.4) ? k : r.pick(range(2, 6).filter((x) => x !== k)), firstMul = r.bool();
      // firstMul：第一个因数乘 k、第二个除以 m；否则第一个除以 m、第二个乘 k
      const A1 = firstMul ? r.int(12, 99) : m * r.int(5, 40), B1 = firstMul ? m * r.int(5, 40) : r.int(12, 99);
      const C1 = firstMul ? A1 * k : A1 / m, D1 = firstMul ? B1 / m : B1 * k;
      const L = A1 * B1, R = C1 * D1, sign = L > R ? '>' : L < R ? '<' : '=';
      const s1 = firstMul ? `${A1} → ${C1}，乘了 ${k}，积也乘 ${k}` : `${A1} → ${C1}，除以了 ${m}，积也除以 ${m}`;
      const s2 = firstMul ? `${B1} → ${D1}，除以了 ${m}，积也除以 ${m}` : `${B1} → ${D1}，乘了 ${k}，积也乘 ${k}`;
      return {
        q: `不计算，比较大小：${A1} × ${B1} {0} ${C1} × ${D1}`, answer: [{ kind: 'choice', options: ['>', '<', '='], value: sign }],
        steps: [`从左边的算式看右边的算式：${s1}`, s2, k === m ? `乘 ${k} 又除以 ${k}，积不变，两边相等` : `积乘 ${k} 又除以 ${m}，${k} ${k > m ? '>' : '<'} ${m}，右边的积变${k > m ? '大' : '小'}了`, `所以 ${A1} × ${B1} ${sign} ${C1} × ${D1}`],
        hint: '两个因数各变了多少？',
      };
    },
  },
  {
    id: 'g4a-x-mul-rule-add', grade: 4, term: 1, unit: '三位数乘两位数', name: '因数加减几，积变多少', process: true,
    tip: 'A × B 可以看成 A 个 B：A 增加几，积就多了几个 B；积乘 k，就比原来多了 (k - 1) 个原来的积', level: 3,
    gen(r) {
      const f = r.int(0, 3);
      if (f === 0) {
        const k = r.int(3, 9), P = r.int(15, 400), X = P * (k - 1);
        return {
          q: `两个数相乘，一个因数不变，另一个因数乘 ${k}，积就增加了 ${X}。原来的积是 {0}`, answer: [num(P)],
          steps: [`另一个因数乘 ${k}，积也乘 ${k}：新的积是原来的 ${k} 倍`, `把原来的积看作 1 份，新的积是 ${k} 份，多了 ${k} - 1 = ${k - 1}（份）`, `${k - 1} 份是 ${X}，1 份：${X} ÷ ${k - 1} = ${P}`, `答：原来的积是 ${P}。`],
          fig: fig.bars([{ label: '原来', units: 1 }, { label: '现在', units: k, text: `增加 ${X}` }], { unitW: Math.min(50, Math.floor(400 / k)) }),
          hint: '新的积是原来的几倍？多了几份？',
        };
      }
      if (f === 1) {
        const k = r.int(3, 9), s = r.int(15, 300), P = s * k, X = s * (k - 1);
        return {
          q: `两个数相乘，一个因数不变，另一个因数除以 ${k}，积就减少了 ${X}。原来的积是 {0}`, answer: [num(P)],
          steps: [`另一个因数除以 ${k}，积也除以 ${k}`, `把新的积看作 1 份，原来的积就是 ${k} 份，少了 ${k} - 1 = ${k - 1}（份）`, `1 份：${X} ÷ ${k - 1} = ${s}`, `原来的积：${s} × ${k} = ${P}`, `答：原来的积是 ${P}。`],
          fig: fig.bars([{ label: '原来', units: k }, { label: '现在', units: 1, text: `减少 ${X}` }], { unitW: Math.min(50, Math.floor(400 / k)) }),
          hint: '新的积是 1 份，原来的积是几份？',
        };
      }
      const A = r.int(102, 899), B = r.int(12, 98), P = A * B;
      if (f === 2) {
        const m = r.int(2, 15), X = m * B;
        return {
          q: `在 ${A} × □ 中，□ 不变，如果 ${A} 增加 ${m}，积就增加 ${X}。原来的积是 {0}`, answer: [num(P)],
          steps: [`${A} × □ 可以看成 ${A} 个 □`, `${A} 增加 ${m}，就多了 ${m} 个 □，积增加的 ${X} 就是 ${m} 个 □`, `□ = ${X} ÷ ${m} = ${B}`, `原来的积：${A} × ${B} = ${P}`, vMul(A, B), `答：原来的积是 ${P}。`],
          hint: `${A} × □ 是几个 □？`,
        };
      }
      const m = r.int(2, 12), n = r.int(2, 9), X = m * B, Y = n * A;
      return {
        q: `两个数相乘。如果只把第一个因数增加 ${m}，积就增加 ${X}；如果只把第二个因数减少 ${n}，积就减少 ${Y}。原来的积是 {0}`, answer: [num(P)],
        steps: ['两个因数的积 = 第一个因数 × 第二个因数，可以看成「几个第二个因数」，也可以看成「几个第一个因数」', `第一个因数增加 ${m}，积就多了 ${m} 个第二个因数：第二个因数 = ${X} ÷ ${m} = ${B}`, `第二个因数减少 ${n}，积就少了 ${n} 个第一个因数：第一个因数 = ${Y} ÷ ${n} = ${A}`, `原来的积：${A} × ${B} = ${P}`, `答：原来的积是 ${P}。`],
        hint: '第一个因数多了几，积就多了几个谁？',
      };
    },
  },
  {
    id: 'g4a-x-mul-cards', grade: 4, term: 1, unit: '三位数乘两位数', name: '数字卡片组成积最大最小',
    tip: '积要大：最大的两个数字放两个数的最高位，其余也大的放高位，再比一比几种放法；积要小反过来，0 不能放最高位', level: 3,
    gen(r) {
      const max = r.bool();
      const ds = r.chance(0.35) ? [0, ...r.sample(range(1, 9), 4)] : r.sample(range(1, 9), 5);
      // 候选：两个最高位放最大（最小）的两个数字，其余数字按大小顺序；已用穷举核对过最优一定在候选里
      const nz = ds.filter((d) => d !== 0);
      const order = max ? [...ds].sort((a, b) => b - a) : [...nz].sort((a, b) => a - b);
      const [x, y] = order;
      const rest = ds.filter((d) => d !== x && d !== y).sort((a, b) => (max ? b - a : a - b));
      const cand = [];
      for (const [l3, l2] of [[x, y], [y, x]]) for (let j = 0; j < 3; j++) {
        const o = rest.filter((_, i) => i !== j), A = l3 * 100 + o[0] * 10 + o[1], B = l2 * 10 + rest[j];
        cand.push({ A, B, P: A * B });
      }
      cand.sort((a, b) => (max ? b.P - a.P : a.P - b.P));
      const best = cand[0], ties = cand.filter((c) => c.P === best.P);
      const word = max ? '最大' : '最小', cards = [...ds].sort((a, b) => a - b).join('、');
      return {
        q: `用 ${cards} 这 5 张数字卡片组成一个三位数和一个两位数（每张都要用，只能用一次），使它们的积${word}。${word}的积是 {0}`,
        answer: [num(best.P)],
        steps: [
          max ? `积要大，两个数的最高位要放最大的两个数字 ${x} 和 ${y}` : (ds.includes(0) ? `积要小，两个数的最高位要放 0 以外最小的两个数字 ${x} 和 ${y}（0 不能放在最高位）` : `积要小，两个数的最高位要放最小的两个数字 ${x} 和 ${y}`),
          `剩下的 ${rest.join('、')} 也是${max ? '大' : '小'}的放在高位。${x}、${y} 谁放在三位数、剩下哪个数字给两位数，有 6 种放法，一一算出来比一比：`,
          { pre: cand.map((c) => `${c.A} × ${c.B} = ${c.P}`).join('\n') },
          `${word}的积是 ${best.P}（${ties.map((c) => `${c.A} × ${c.B}`).join('、')}）`,
        ],
        hint: max ? '最大的两个数字放在哪里？' : '最小的两个数字放在哪里？0 能放最高位吗？',
      };
    },
  },
  {
    id: 'g4a-x-mul-zero-box', grade: 4, term: 1, unit: '三位数乘两位数', name: '要积末尾有几个 0',
    tip: '积末尾的 0 靠「2 × 5 = 10」凑出来：数一数一个因数里有几个 5（或 2），另一个因数就要补上几个 2（或 5）', level: 3,
    gen(r) {
      const t = r.int(0, 4);
      let A, k, m, why, three;
      if (t === 0) { const od = r.pick([7, 9, 11, 13, 17, 19, 21, 23, 27, 29, 31, 33, 37, 39]); A = 25 * od; k = 2; m = 4; three = false; why = `${A} = 5 × 5 × ${od}，有 2 个 5；${od} 是单数，里面没有 2`; }
      else if (t === 1) { const od = r.pick([1, 3, 7]); A = 125 * od; k = r.pick([2, 3]); m = k === 3 ? 8 : 4; three = false; why = `${A} = 5 × 5 × 5${od > 1 ? ` × ${od}` : ''}，有 3 个 5${od > 1 ? `；${od} 是单数，里面没有 2` : '，没有 2'}`; }
      else if (t === 2) { A = 625; k = 4; m = 16; three = false; why = '625 = 5 × 5 × 5 × 5，有 4 个 5，没有 2'; }
      else if (t === 3) { const od = r.pick([3, 7, 9, 11, 13, 17, 19, 21, 23]); A = 4 * od; k = 2; m = 25; three = true; why = `${A} = 2 × 2 × ${od}，有 2 个 2；${od} 是单数，也不是 5 的倍数，里面没有 5`; }
      else { const od = r.pick([3, 7, 9, 11]); A = 8 * od; k = r.pick([2, 3]); m = k === 3 ? 125 : 25; three = true; why = `${A} = 2 × 2 × 2 × ${od}，有 3 个 2；${od} 里面没有 5`; }
      const loN = three ? 100 : 10, hiN = three ? 999 : 99;
      const lo = Math.ceil(loN / m), hi = Math.floor(hiN / m);
      const minV = lo * m, maxV = hi * m, cnt = hi - lo + 1;
      const ask = three && m === 25 ? r.pick(['max', 'count']) : r.pick(['min', 'max', 'count']);
      const need = three ? `${k} 个 5：${Array(k).fill(5).join(' × ')} = ${m}` : `${k} 个 2：${Array(k).fill(2).join(' × ')} = ${m}`;
      const ans = ask === 'min' ? minV : ask === 'max' ? maxV : cnt;
      const W = three ? '三' : '两';
      const askQ = ask === 'min' ? '□ 最小是 {0}' : ask === 'max' ? '□ 最大是 {0}' : `这样的${W}位数 □ 一共有 {0} 个`;
      const last = ask === 'count'
        ? `${W}位数里 ${m} × 几：从 ${m} × ${lo} = ${minV} 到 ${m} × ${hi} = ${maxV}，一共 ${hi} - ${lo} + 1 = ${cnt}（个）`
        : `${W}位数里${ask === 'min' ? '最小' : '最大'}的是 ${m} × ${ask === 'min' ? lo : hi} = ${ans}，验证：${A} × ${ans} = ${A * ans}`;
      return {
        q: `${A} × □ 的积的末尾至少有 ${k} 个 0，□ 是一个${W}位数。${askQ}`, answer: [num(ans, ask === 'count' ? '个' : '')],
        steps: ['积末尾的每个 0，都要一个 2 和一个 5 相乘（2 × 5 = 10）凑出来', why, `要凑出 ${k} 个 0，□ 里要补上 ${need}，所以 □ 必须是 ${m} × 几`, last],
        hint: `${A} 能拆成几个几相乘？`,
      };
    },
  },
  {
    id: 'g4a-x-mul-enough', grade: 4, term: 1, unit: '三位数乘两位数', name: '估算判断够不够', process: true,
    tip: '看清估算是看大了还是看小了：看大了还不超过，一定不超；看小了都超过了，一定超；一大一小判断不了就笔算', level: 2,
    gen(r) {
      const nm = r.name();
      const T = r.pick([
        { cost: true, p: [112, 689], q: [12, 48], yes: '够', no: '不够', X: '要花的钱', s: (p, q, B) => `学校有 ${B} 元，要买 ${q} 台电风扇，每台 ${p} 元。钱够吗？{0}` },
        { cost: true, p: [112, 489], q: [12, 39], yes: '能运完', no: '运不完', X: '货物的总重量', s: (p, q, B) => `一辆大货车最多能装 ${B} 千克。有 ${q} 箱货物，每箱重 ${p} 千克，一次能运完吗？{0}` },
        { cost: true, p: [112, 389], q: [31, 48], yes: '够', no: '不够', X: '要交的钱', s: (p, q, B) => `四（1）班 ${q} 名同学去研学，每人的费用是 ${p} 元，${nm}老师准备了 ${B} 元。够吗？{0}` },
        { cost: false, p: [112, 489], q: [12, 36], yes: '坐得下', no: '坐不下', X: '座位的总数', s: (p, q, B) => `体育馆有 ${q} 个看台区，每区有 ${p} 个座位。来了 ${B} 名观众，坐得下吗？{0}` },
        { cost: false, p: [112, 389], q: [12, 29], yes: '能抽完', no: '抽不完', X: '抽出的水', s: (p, q, B) => `一台大型抽水机每小时抽水 ${p} 吨。一个池塘里有 ${B} 吨水，抽 ${q} 小时能把水抽完吗？{0}` },
        { cost: false, p: [212, 589], q: [12, 36], yes: '够用', no: '不够用', X: '纸的总张数', s: (p, q, B) => `一箱打印纸有 ${p} 张，学校买了 ${q} 箱。要印 ${B} 张试卷，够用吗？{0}` },
      ]);
      const mode = r.pick(['up', 'down', 'mix']);
      const pUp = mode === 'up' ? true : mode === 'down' ? false : r.bool();
      const qUp = mode === 'up' ? true : mode === 'down' ? false : !pUp;
      const p = r.pick(range(...T.p).filter((x) => { const m = x % 100; return pUp ? m > 50 : m >= 1 && m < 50; }));
      const ph = Math.round(p / 100) * 100;
      let qs = range(...T.q).filter((x) => { const m = x % 10; return qUp ? m > 5 : m >= 1 && m < 5; });
      if (mode === 'mix') { const neq = qs.filter((x) => p * x !== ph * Math.round(x / 10) * 10); if (neq.length) qs = neq; }
      const q = r.pick(qs), qt = Math.round(q / 10) * 10;
      const E = ph * qt, X = p * q;
      let B;
      if (mode === 'mix') B = E;
      else if (mode === 'up') B = E + (T.cost ? r.pick([0, 100, 200, 500]) : r.pick([100, 200, 500]));
      else B = E - (T.cost ? r.pick([100, 200, 500]) : r.pick([0, 100, 200, 500]));
      if (X === B) B += 100;
      const ok = T.cost ? X <= B : X >= B, ans = ok ? T.yes : T.no;
      const s1 = `把 ${p} 看成 ${ph}（看${ph > p ? '大' : '小'}了），${q} 看成 ${qt}（看${qt > q ? '大' : '小'}了）：${ph} × ${qt} = ${E}`;
      const cmp = (a, b) => (a > b ? '>' : a < b ? '<' : '=');
      const tail = mode === 'up'
        ? [`两个数都看大了，${T.X}实际比 ${E} 还少；${E} ${cmp(E, B)} ${B}，所以${ans}`, `（笔算核对：${p} × ${q} = ${X}）`]
        : mode === 'down'
          ? [`两个数都看小了，${T.X}实际比 ${E} 还多；${E} ${cmp(E, B)} ${B}，所以${ans}`, `（笔算核对：${p} × ${q} = ${X}）`]
          : ['一个看大、一个看小，估出来的数比实际大还是小说不准，用它判断不了', `只好笔算：${p} × ${q} = ${X}，${X} ${cmp(X, B)} ${B}，所以${ans}`];
      return {
        q: T.s(p, q, B), answer: [two(T.yes, T.no, ok)],
        steps: [`${T.X}是 ${p} × ${q}，要和 ${B} 比一比`, s1, ...tail],
        hint: '估算时，两个数是看大了还是看小了？',
      };
    },
  },
  {
    id: 'g4a-x-mul-unitary', grade: 4, term: 1, unit: '三位数乘两位数', name: '归一问题（两次求一份）', process: true,
    tip: '先用总数连除两次，求出「1 台 1 小时」做多少，再乘新的台数和时间；求时间就用除法', level: 2,
    gen(r) {
      const T = r.pick([
        { a: '台', who: '抽水机', b: '小时', w: '抽水', u: '吨', rate: [12, 60] },
        { a: '个', who: '工人', b: '天', w: '加工零件', u: '个', rate: [15, 48] },
        { a: '台', who: '织布机', b: '小时', w: '织布', u: '米', rate: [12, 35] },
        { a: '辆', who: '卡车', b: '次', w: '运沙子', u: '吨', rate: [6, 15] },
        { a: '台', who: '打印机', b: '分钟', w: '打印', u: '张', rate: [15, 40] },
        { a: '头', who: '奶牛', b: '天', w: '产奶', u: '千克', rate: [18, 32] },
      ]);
      const u = r.int(...T.rate), a1 = r.int(2, 6), b1 = r.int(2, 8), c = r.int(10, 25), d = r.int(10, 30), G = u * a1 * b1, uc = u * c, N = uc * d;
      const one = [`先求 1 ${T.a}${T.who} 1 ${T.b}${T.w}多少：${G} ÷ ${a1} = ${G / a1}（${T.u}），这是 1 ${T.a} ${b1} ${T.b}的；${G / a1} ÷ ${b1} = ${u}（${T.u}）`, `${c} ${T.a}${T.who} 1 ${T.b}：${u} × ${c} = ${uc}（${T.u}）`];
      const head = `${a1} ${T.a}${T.who} ${b1} ${T.b}${T.w} ${G} ${T.u}。照这样计算，`;
      if (r.bool()) return {
        q: `${head}${c} ${T.a}${T.who} ${d} ${T.b}能${T.w}多少${T.u}？`, answer: [num(N, T.u)],
        steps: [...one, `${c} ${T.a} ${d} ${T.b}：${uc} × ${d} = ${N}（${T.u}）`, ...(uc >= 100 ? [vMul(uc, d)] : []), `答：能${T.w} ${N} ${T.u}。`],
        hint: `1 ${T.a}${T.who} 1 ${T.b}${T.w}多少？`,
      };
      return {
        q: `${head}${c} ${T.a}${T.who}要${T.w} ${N} ${T.u}，需要多少${T.b}？`, answer: [num(d, T.b)],
        steps: [...one, `需要：${N} ÷ ${uc} = ${d}（${T.b}）`, `答：需要 ${d} ${T.b}。`],
        hint: `1 ${T.a}${T.who} 1 ${T.b}${T.w}多少？`,
      };
    },
  },
  {
    id: 'g4a-x-mul-total', grade: 4, term: 1, unit: '三位数乘两位数', name: '归总问题（先求总量）', process: true,
    tip: '总量不变：先用「每份的量 × 份数」求出总量，再按新的条件去除', level: 2,
    gen(r) {
      const nm = r.name(), f = r.int(0, 3);
      if (f === 0 || f === 3) {
        const loA = f === 0 ? 36 : 24, hiA = f === 0 ? 150 : 120, b = r.int(12, 30);
        const ans = r.pick(range(Math.max(8, Math.ceil(b / 1.8)), Math.floor(b / 0.6)).filter((x) => x !== b));
        const g = gcd(b, ans), p = ans / g, q = b / g, m = r.int(Math.ceil(loA / p), Math.floor(hiA / p));
        const a = p * m, c = q * m, tot = a * b;
        if (f === 0) return {
          q: `一批货物，每天运 ${a} 吨，${b} 天运完。如果每天运 ${c} 吨，多少天能运完？`, answer: [num(ans, '天')],
          steps: [`先求这批货物一共多少吨：${a} × ${b} = ${tot}（吨）`, `货物总量不变，每天运 ${c} 吨：${tot} ÷ ${c} = ${ans}（天）`, `答：${ans} 天能运完。`],
          hint: '这批货物一共有多少吨？',
        };
        return {
          q: `一批练习本，每班分 ${a} 本，正好分给 ${b} 个班。如果每班分 ${c} 本，可以正好分给多少个班？`, answer: [num(ans, '个')],
          steps: [`先求这批练习本一共多少本：${a} × ${b} = ${tot}（本）`, `总数不变，每班分 ${c} 本：${tot} ÷ ${c} = ${ans}（个）`, `答：可以分给 ${ans} 个班。`],
          hint: '一共有多少本练习本？',
        };
      }
      if (f === 1) {
        const [a, x, st] = r.pick(TOTAL_F1), b = r.step(12, 30, st), tot = a * b, c = a + x, ans = tot / c;
        return {
          q: `${nm}读一本书，原计划每天读 ${a} 页，${b} 天读完。实际每天比原计划多读 ${x} 页，实际多少天读完？`, answer: [num(ans, '天')],
          steps: [`这本书一共：${a} × ${b} = ${tot}（页）`, `实际每天读：${a} + ${x} = ${c}（页）`, `实际天数：${tot} ÷ ${c} = ${ans}（天）`, `答：实际 ${ans} 天读完。`],
          hint: '先求这本书一共多少页',
        };
      }
      const b = r.int(12, 30), y = r.int(2, 8), st = (b - y) / gcd(b, b - y), a = r.step(45, 160, st), tot = a * b, ans = tot / (b - y);
      return {
        q: `修一条水渠，原计划每天修 ${a} 米，${b} 天修完。实际提前 ${y} 天修完，实际平均每天修多少米？`, answer: [num(ans, '米')],
        steps: [`水渠一共长：${a} × ${b} = ${tot}（米）`, `实际用了：${b} - ${y} = ${b - y}（天）`, `实际每天修：${tot} ÷ ${b - y} = ${ans}（米）`, `答：实际平均每天修 ${ans} 米。`],
        hint: '先求水渠一共多长；实际用了几天？',
      };
    },
  },
  {
    id: 'g4a-x-mul-trip', grade: 4, term: 1, unit: '三位数乘两位数', name: '行程问题（多步）', process: true,
    tip: '路程不变是关键：先用「速度 × 时间」求出路程，再用新的速度或时间去算', level: 2,
    gen(r) {
      const nm = r.name(), f = r.int(0, 3);
      if (f === 0) {
        const car = r.bool(), { t, t2, p, q, loM, hiM } = r.pick(TRIP_F0[car ? 1 : 0]);
        const m = r.int(loM, hiM), v = p * m, x = q * m, D = v * t, who = car ? '一辆长途汽车' : '一列火车';
        return {
          q: `${who}原来每小时行 ${v} 千米，从甲城到乙城要 ${t} 小时。提速后每小时多行 ${x} 千米，现在从甲城到乙城要多少小时？`, answer: [num(t2, '小时')],
          steps: [`路程没变，先求路程：${v} × ${t} = ${D}（千米）`, `提速后的速度：${v} + ${x} = ${v + x}（千米/时）`, `现在要：${D} ÷ ${v + x} = ${t2}（小时）`, `答：现在要 ${t2} 小时。`],
          hint: '两城之间的路程是多少？',
        };
      }
      if (f === 1) {
        const walk = r.bool(), t1 = walk ? r.int(12, 30) : r.int(10, 16), t2 = t1 + r.pick([-3, -2, -1, 1, 2, 3, 4]);
        const v1 = r.step(55, walk ? 85 : 95, t2 / gcd(t1, t2)), D = v1 * t1, v2 = D / t2;
        const [q, du, tu, vu] = walk
          ? [`${nm}从家去图书馆，每分钟走 ${v1} 米，${t1} 分钟走到。回家时走同一条路，用了 ${t2} 分钟。回家时平均每分钟走多少米？`, '米', '分钟', '米/分']
          : [`一辆货车从甲地开往乙地，每小时行 ${v1} 千米，${t1} 小时到达。返回时沿原路用了 ${t2} 小时。返回时平均每小时行多少千米？`, '千米', '小时', '千米/时'];
        return {
          q, answer: [num(v2, vu)],
          steps: [`来回走的是同一段路，先求路程：${v1} × ${t1} = ${D}（${du}）`, `返回的速度 = 路程 ÷ 返回的时间`, `${D} ÷ ${t2} = ${v2}（${vu}）`, `答：平均每${tu === '分钟' ? '分钟' : '小时'}行 ${v2} ${du}。`],
          hint: '先求两地之间的路程',
        };
      }
      if (f === 2) {
        const v = r.int(105, 190), t0 = r.int(2, 5), t1 = r.int(12, 20), d0 = v * t0, ans = v * (t0 + t1);
        return {
          q: `一列火车 ${t0} 小时行了 ${d0} 千米。照这样的速度，再行 ${t1} 小时，一共行了多少千米？`, answer: [num(ans, '千米')],
          steps: [`先求速度：${d0} ÷ ${t0} = ${v}（千米/时）`, `一共行了：${t0} + ${t1} = ${t0 + t1}（小时）`, `${v} × ${t0 + t1} = ${ans}（千米）`, vMul(v, t0 + t1), `答：一共行了 ${ans} 千米。（也可以先算 ${v} × ${t1} = ${v * t1}，再加上 ${d0}）`],
          hint: '「一共」包括前面已经行的那几小时',
        };
      }
      const { v1, v2, D } = r.pick(TRIP_F3), a = D / v1, b = D / v2;
      return {
        q: `甲、乙两地相距 ${D} 千米。一辆汽车从甲地开到乙地，每小时行 ${v1} 千米；从乙地沿原路返回，每小时行 ${v2} 千米。这辆汽车往返一共用了多少小时？`, answer: [num(a + b, '小时')],
        steps: ['去和回的速度不一样，要分开算时间：时间 = 路程 ÷ 速度', `去：${D} ÷ ${v1} = ${a}（小时）`, `回：${D} ÷ ${v2} = ${b}（小时）`, `往返：${a} + ${b} = ${a + b}（小时）`, `答：往返一共用了 ${a + b} 小时。`],
        hint: '去和回各用了几小时？',
      };
    },
  },
  {
    id: 'g4a-x-mul-replace', grade: 4, term: 1, unit: '三位数乘两位数', name: '替换法求单价再算总价', process: true,
    tip: '把一种东西换成另一种：倍数关系就「1 个换成几个」，相差关系就「每个换完多（少）几元」，变成只有一种东西再除', level: 3,
    gen(r) {
      if (r.bool()) {
        const T = r.pick([['张', '桌子', '把', '椅子'], ['个', '书包', '个', '文具盒'], ['件', '上衣', '条', '裤子'], ['个', '篮球', '根', '跳绳']]);
        const c = r.int(12, 60), k = r.int(2, 5), a = r.int(1, 4), b = r.int(1, 6), X = c * (a * k + b), big = c * k, N = r.int(12, 48);
        const setAsk = r.bool(), ans = setAsk ? N * (big + c) : N * big;
        const ask = setAsk ? `学校要买 ${N} ${T[0]}${T[1]}和 ${N} ${T[2]}${T[3]}，一共要多少元？` : `学校要买 ${N} ${T[0]}${T[1]}，要多少元？`;
        return {
          q: `买 ${a} ${T[0]}${T[1]}和 ${b} ${T[2]}${T[3]}一共用了 ${X} 元，1 ${T[0]}${T[1]}的价钱是 1 ${T[2]}${T[3]}的 ${k} 倍。${ask}`, answer: [num(ans, '元')],
          steps: [`1 ${T[0]}${T[1]}的价钱 = ${k} ${T[2]}${T[3]}的价钱，${a} ${T[0]}${T[1]}就相当于 ${a} × ${k} = ${a * k}（${T[2]}）${T[3]}`, `一共相当于 ${a * k} + ${b} = ${a * k + b}（${T[2]}）${T[3]}，用了 ${X} 元`, `1 ${T[2]}${T[3]}：${X} ÷ ${a * k + b} = ${c}（元）；1 ${T[0]}${T[1]}：${c} × ${k} = ${big}（元）`,
            setAsk ? `${N} ${T[0]}${T[1]}和 ${N} ${T[2]}${T[3]}：(${big} + ${c}) × ${N} = ${big + c} × ${N} = ${ans}（元）` : `${N} ${T[0]}：${big} × ${N} = ${ans}（元）`, `答：要 ${ans} 元。`],
          hint: `把${T[1]}都换成${T[3]}，一共相当于几${T[2]}${T[3]}？`,
        };
      }
      const [B1, S1, ub, us] = r.pick([['篮球', '足球', '个', '个'], ['钢笔', '笔记本', '支', '本'], ['羽毛球拍', '乒乓球拍', '副', '副'], ['台灯', '闹钟', '盏', '个']]);
      const f = r.int(10, 60), x = r.int(5, 40), a = r.int(2, 5), b = r.int(2, 6), X = a * (f + x) + b * f, N = r.int(12, 48);
      const askBig = r.bool(), ans = N * (askBig ? f + x : f);
      return {
        q: `1 ${ub}${B1}比 1 ${us}${S1}贵 ${x} 元。买 ${a} ${ub}${B1}和 ${b} ${us}${S1}一共用了 ${X} 元。买 ${N} ${askBig ? ub + B1 : us + S1}要多少元？`, answer: [num(ans, '元')],
        steps: [`把 ${a} ${ub}${B1}都换成${S1}，每${ub}便宜 ${x} 元，一共少花 ${a} × ${x} = ${a * x}（元）`, `这时相当于买了 ${a} + ${b} = ${a + b}（${us}）${S1}，花 ${X} - ${a * x} = ${X - a * x}（元）`, `1 ${us}${S1}：${X - a * x} ÷ ${a + b} = ${f}（元）${askBig ? `；1 ${ub}${B1}：${f} + ${x} = ${f + x}（元）` : ''}`, `${N} ${askBig ? ub : us}：${askBig ? f + x : f} × ${N} = ${ans}（元）`, `答：要 ${ans} 元。`],
        hint: `把${B1}都换成${S1}，总钱数会怎么变？`,
      };
    },
  },
  {
    id: 'g4a-x-mul-digits', grade: 4, term: 1, unit: '三位数乘两位数', name: '积是几位数，□ 里填几',
    tip: '□ 填最小的数和最大的数各算一算，看积的范围；要找分界，就从积接近 10000 的地方试', level: 2,
    gen(r) {
      const fill = (d, i, x) => Number(d.map((v, j) => (j === i ? x : v)).join(''));
      if (r.bool()) {
        const want = r.pick([4, 5, 0]);
        let a, b, ia, ib;
        if (want === 4) {
          ia = r.pick([1, 2]); ib = 1;
          const b0 = r.int(1, ia === 1 ? 4 : 8), maxHiA = Math.floor(9999 / (b0 * 10 + 9));
          b = [b0, 0];
          if (ia === 1) { const a0 = r.int(1, Math.floor((maxHiA - 90) / 100)); a = [a0, 0, r.int(0, Math.min(9, maxHiA - a0 * 100 - 90))]; }
          else { const ab = r.int(10, Math.floor((maxHiA - 9) / 10)); a = [Math.floor(ab / 10), ab % 10, 0]; }
        } else if (want === 5) {
          [ia, ib] = r.pick([[0, 1], [1, 0], [1, 1], [2, 0], [2, 1]]);
          if (ia === 0) {
            const b0 = r.int(6, 9), rest = r.int(Math.ceil(10000 / (b0 * 10)) - 100, 99);
            b = [b0, 0]; a = [1, Math.floor(rest / 10), rest % 10];
          } else if (ia === 1) {
            b = ib === 0 ? [1, r.int(2, 9)] : [r.int(2, 9), 0];
            const minLoA = Math.ceil(10000 / (b[0] * 10 + b[1]));
            const cands = [];
            for (let a0 = 1; a0 <= 9; a0++) for (let a2 = 0; a2 <= 9; a2++) if (a0 * 100 + a2 >= minLoA) cands.push([a0, 0, a2]);
            a = r.pick(cands);
          } else {
            b = ib === 0 ? [1, r.int(1, 9)] : [r.int(2, 9), 0];
            const ab = r.int(Math.ceil(Math.ceil(10000 / (b[0] * 10 + b[1])) / 10), 99);
            a = [Math.floor(ab / 10), ab % 10, 0];
          }
        } else {
          ia = r.int(0, 2); ib = r.int(0, 1);
          const bf = ib === 0 ? r.int(0, 9) : r.int(1, 9);
          b = ib === 0 ? [1, bf] : [bf, 0];
          const loB = ib === 0 ? 10 + bf : bf * 10, hiB = ib === 0 ? 90 + bf : bf * 10 + 9;
          const cands = [];
          for (let ap = ia === 0 ? 0 : 10; ap <= 99; ap++) {
            const d1 = Math.floor(ap / 10), d2 = ap % 10;
            const loA = ia === 0 ? 100 + ap : ia === 1 ? d1 * 100 + d2 : d1 * 100 + d2 * 10;
            const hiA = ia === 0 ? 900 + ap : ia === 1 ? d1 * 100 + 90 + d2 : d1 * 100 + d2 * 10 + 9;
            if (loA * loB <= 9999 && hiA * hiB >= 10000) cands.push(ia === 0 ? [1, d1, d2] : ia === 1 ? [d1, 0, d2] : [d1, d2, 0]);
          }
          a = r.pick(cands);
        }
        const loA = fill(a, ia, ia === 0 ? 1 : 0), hiA = fill(a, ia, 9), loB = fill(b, ib, ib === 0 ? 1 : 0), hiB = fill(b, ib, 9);
        const mn = loA * loB, mx = hiA * hiB, sa = a.map((v, j) => (j === ia ? '□' : v)).join(''), sb = b.map((v, j) => (j === ib ? '□' : v)).join('');
        const W = { 4: '四位数', 5: '五位数', 0: '可能是四位数，也可能是五位数' };
        return {
          q: `${sa} × ${sb} 的积是几位数？{0}`, answer: [{ kind: 'choice', options: [W[4], W[5], W[0]], value: W[want] }],
          steps: ['两个 □ 里填的数不知道，就看积最小、最大各是多少', `积最小：□ 都填最小的数，${loA} × ${loB} = ${mn}，是${String(mn).length === 4 ? '四' : '五'}位数`, `积最大：□ 都填 9，${hiA} × ${hiB} = ${mx}，是${String(mx).length === 4 ? '四' : '五'}位数`, want ? `最小、最大都是${W[want]}，所以一定是${W[want]}` : '最小是四位数，最大是五位数，所以可能是四位数，也可能是五位数', '⚠️ 只试一种填法就下结论，容易选错'],
          hint: '□ 填最小和最大的数，积各是几位数？',
        };
      }
      const want = r.pick([4, 5]), ia = r.int(0, 1);
      let a, B;
      if (ia === 0) {
        B = r.int(12, 98);
        const rest = r.pick(range(0, 99).filter((x) => (100 + x) * B < 10000 && (900 + x) * B >= 10000));
        a = [1, Math.floor(rest / 10), rest % 10];
      } else {
        B = r.pick(range(12, 98).filter((x) => x !== 20 && x !== 25 && x !== 50));
        const a0 = Math.floor(10000 / B / 100);
        const a2 = r.pick(range(0, 9).filter((x) => (a0 * 100 + x) * B < 10000 && (a0 * 100 + 90 + x) * B >= 10000));
        a = [a0, 0, a2];
      }
      const fillA = (x) => fill(a, ia, x), sa = a.map((v, j) => (j === ia ? '□' : v)).join('');
      const ok = range(ia === 0 ? 1 : 0, 9).filter((x) => String(fillA(x) * B).length === want);
      // 积随 □ 增大而增大：四位数的取最大，五位数的取最小
      const ans = want === 4 ? ok[ok.length - 1] : ok[0], nb = want === 4 ? ans + 1 : ans - 1;
      return {
        q: `${sa} × ${B} 的积是${want === 4 ? '四' : '五'}位数，□ 里${want === 4 ? '最大' : '最小'}填 {0}`, answer: [num(ans)],
        steps: ['□ 里的数越大，三位数越大，积也越大', `${want === 4 ? '积是四位数，就要比 10000 小' : '积是五位数，就要大于或等于 10000'}。从积接近 10000 的地方试：`, `□ 填 ${ans}：${fillA(ans)} × ${B} = ${fillA(ans) * B}，是${want === 4 ? '四' : '五'}位数`, `□ 填 ${nb}：${fillA(nb)} × ${B} = ${fillA(nb) * B}，是${want === 4 ? '五' : '四'}位数`, `所以 □ 里${want === 4 ? '最大' : '最小'}填 ${ans}`],
        hint: '先估一估：三位数大约是多少时，积接近 10000？',
      };
    },
  },
];

// ===== 除数是两位数的除法 =====
const CNL = ['', '一', '两', '三', '四'];
const PERIOD_CNTS = (() => {
  const c3 = [], c4 = [];
  for (let a = 2; a <= 6; a++) for (let b = 2; b <= 6; b++) for (let c = 2; c <= 6; c++) {
    if (a + b + c >= 11 && a + b + c <= 20) c3.push([a, b, c]);
    for (let d = 2; d <= 6; d++) if (a + b + c + d >= 11 && a + b + c + d <= 20) c4.push([a, b, c, d]);
  }
  return { 3: c3, 4: c4 };
})();
const DIV = [
  {
    id: 'g4a-x-div-box', grade: 4, term: 1, unit: '除数是两位数的除法', name: '商是几位数，□ 里填几',
    tip: '看被除数的前两位：比除数小，商的位数比被除数少 2；大于或等于除数，商的位数比被除数少 1', level: 2,
    gen(r) {
      const len = r.chance(0.7) ? 3 : 4, inDiv = r.chance(0.4), pos = r.int(0, 1), qlen = r.bool() ? len - 1 : len - 2;
      const tail = Array.from({ length: len - 2 }, () => r.int(0, 9));
      let nd, dd;
      if (pos === 0) {
        if (!inDiv) { dd = [r.int(2, 8), r.int(0, 9)]; nd = [1, r.int(0, 9), ...tail]; }
        else { nd = [r.int(2, 8), r.int(0, 9), ...tail]; dd = [1, r.int(0, 9)]; }
      } else {
        const t = r.int(1, 9);
        if (!inDiv) { dd = [t, r.int(1, 9)]; nd = [t, 0, ...tail]; }
        else { nd = [t, r.int(0, 8), ...tail]; dd = [t, 0]; }
      }
      const S = [];
      for (let x = pos === 0 ? 1 : 0; x <= 9; x++) {
        const n = Number((inDiv ? nd : nd.map((v, j) => (j === pos ? x : v))).join(''));
        const d = Number((inDiv ? dd.map((v, j) => (j === pos ? x : v)) : dd).join(''));
        if (String(Math.floor(n / d)).length === qlen) S.push(x);
      }
      const ns = inDiv ? nd.join('') : nd.map((v, j) => (j === pos ? '□' : v)).join('');
      const ds = inDiv ? dd.map((v, j) => (j === pos ? '□' : v)).join('') : dd.join('');
      const boundAsk = S[0] !== (pos === 0 ? 1 : 0) ? 'min' : 'max';
      const ask = r.chance(0.3) ? 'count' : boundAsk;
      const front = ns.slice(0, 2), big = qlen === len - 1;
      const ans = ask === 'max' ? S[S.length - 1] : ask === 'min' ? S[0] : S.length;
      const askQ = ask === 'max' ? '□ 里最大能填 {0}' : ask === 'min' ? '□ 里最小能填 {0}' : '□ 里有 {0} 种填法';
      return {
        q: `${ns} ÷ ${ds} 的商是${CNL[qlen]}位数，${askQ}`, answer: [num(ans, ask === 'count' ? '种' : '')],
        steps: [`${CNL[len]}位数除以两位数，先看被除数的前两位：比除数小，商是${CNL[len - 2]}位数；大于或等于除数，商是${CNL[len - 1]}位数`, `要商是${CNL[qlen]}位数，就要 ${front} ${big ? '≥' : '<'} ${ds}`, `一个一个试，□ 里可以填 ${S.join('、')}`, ask === 'count' ? `一共 ${S.length} 种填法` : `${ask === 'max' ? '最大' : '最小'}填 ${ans}`],
        hint: '商是几位数，要看被除数的前几位？',
      };
    },
  },
  {
    id: 'g4a-x-div-rem-logic', grade: 4, term: 1, unit: '除数是两位数的除法', name: '余数推理',
    tip: '被除数 = 除数 × 商 + 余数，余数一定比除数小；除数是 k 的几倍时，「除数 × 商」也是 k 的几倍', level: 2,
    gen(r) {
      const f = r.int(0, 3);
      if (f === 0) {
        const k = r.int(3, 12), j = r.int(Math.max(2, Math.ceil(12 / k)), Math.min(6, Math.floor(60 / k))), D = k * j;
        const m = r.pick(range(k + 1, D - 1).filter((x) => x % k !== 0)), ans = m % k, eg = D * 3 + m;
        return {
          q: `一个数除以 ${D}，余数是 ${m}。这个数除以 ${k}，余数是 {0}`, answer: [num(ans)],
          steps: [`这个数 = ${D} × 商 + ${m}`, `${D} = ${k} × ${j}，所以「${D} × 商」是 ${k} 的几倍，除以 ${k} 没有余数`, `只要看余下的 ${m}：${m} ÷ ${k} = ${Math.floor(m / k)} …… ${ans}`, `比如这个数是 ${D} × 3 + ${m} = ${eg}，${eg} ÷ ${k} = ${Math.floor(eg / k)} …… ${eg % k} ✓`],
          hint: `${D} 和 ${k} 有什么关系？`,
        };
      }
      if (f === 1) {
        const d = r.int(12, 45), m = d - 1, n = d * m + m;
        return {
          q: `□ ÷ ${d} = △ …… △（商和余数相同），□ 最大是 {0}`, answer: [num(n)],
          steps: ['余数一定比除数小', `所以余数 △ 最大是 ${d} - 1 = ${m}，商 △ 也是 ${m}`, `□ = ${d} × ${m} + ${m} = ${n}`, `验算：${n} ÷ ${d} = ${m} …… ${m} ✓`],
          hint: '余数最大能是几？',
        };
      }
      const d = r.int(12, 45), D1 = d + 1, isMax = f === 2, qa = d - 1, qb = Math.floor(999 / D1);
      const q = isMax ? Math.min(qa, qb) : Math.ceil(100 / D1), n = D1 * q;
      const head = `商和余数都是 △：这个数 = ${d} × △ + △，就是 ${d} 个 △ 再加 1 个 △，一共 ${D1} 个 △`;
      return {
        q: `一个三位数除以 ${d}，商和余数相同。这个三位数最${isMax ? '大' : '小'}是 {0}`, answer: [num(n)],
        steps: isMax
          ? [head, `余数要比除数小：△ 最大是 ${qa}`, `三位数最大是 999：${D1} × ${qb} = ${D1 * qb}，${D1} × ${qb + 1} = ${D1 * (qb + 1)} 就超过 999 了，△ 最大是 ${qb}`, `两个条件都要满足，△ 取 ${q}：${D1} × ${q} = ${n}`, `验算：${n} ÷ ${d} = ${q} …… ${q} ✓`]
          : [head, `三位数最小是 100：${D1} × ${q - 1} = ${D1 * (q - 1)} 还不到 100，${D1} × ${q} = ${n}，△ 最小是 ${q}`, `△ = ${q} 比除数 ${d} 小，可以当余数`, `验算：${n} ÷ ${d} = ${q} …… ${q} ✓`],
        hint: `这个数是几个 △？`,
      };
    },
  },
  {
    id: 'g4a-x-div-sum-reverse', grade: 4, term: 1, unit: '除数是两位数的除法', name: '由和差求被除数和除数', process: true,
    tip: '被除数 = 除数 × 商 + 余数，就是「商个除数再多余数」：先把和（差）里的余数去掉，再看是几个除数', level: 3,
    gen(r) {
      const f = r.int(0, 2);
      const d = r.int(12, 60), q = r.int(f === 2 ? 3 : 2, 15), m = r.int(1, d - 1), n = d * q + m;
      const check = `验算：${n} ÷ ${d} = ${q} …… ${m} ✓`;
      const w = Math.min(50, Math.floor(420 / (q + 1)));
      const fg = fig.bars([{ label: '被除数', units: q, extra: Math.max(0.3, m / d), extraText: `${m}` }, { label: '除数', units: 1 }], { unitW: w });
      let q1, st;
      if (f <= 1) {
        const S = f === 0 ? n + d : n + d + q + m, S2 = n + d;
        q1 = f === 0 ? `两数相除，商是 ${q}，余数是 ${m}，被除数与除数的和是 ${S}。被除数是 {0}，除数是 {1}` : `两数相除，商是 ${q}，余数是 ${m}。被除数、除数、商、余数这四个数的和是 ${S}。被除数是 {0}，除数是 {1}`;
        st = [
          ...(f === 1 ? [`商和余数已经知道，先去掉：被除数 + 除数 = ${S} - ${q} - ${m} = ${S2}`] : []),
          `被除数是 ${q} 个除数再多 ${m}，被除数 + 除数就是 ${q} + 1 = ${q + 1}（个）除数再多 ${m}`,
          `${q + 1} 个除数：${S2} - ${m} = ${S2 - m}；除数：${S2 - m} ÷ ${q + 1} = ${d}`,
          `被除数：${d} × ${q} + ${m} = ${n}`, check,
        ];
      } else {
        const X = n - d;
        q1 = `两数相除，商是 ${q}，余数是 ${m}，被除数比除数大 ${X}。被除数是 {0}，除数是 {1}`;
        st = [`被除数是 ${q} 个除数再多 ${m}，比除数多 ${q} - 1 = ${q - 1}（个）除数再多 ${m}`, `${q - 1} 个除数：${X} - ${m} = ${X - m}；除数：${X - m} ÷ ${q - 1} = ${d}`, `被除数：${d} × ${q} + ${m} = ${n}`, check];
      }
      return { q: q1, fig: fg, answer: [num(n, '', '被除数'), num(d, '', '除数')], steps: st, hint: '画线段图：被除数是几个除数再多几？' };
    },
  },
  {
    id: 'g4a-x-div-misread', grade: 4, term: 1, unit: '除数是两位数的除法', name: '看错除数或被除数', process: true,
    tip: '先用看错的算式求出被除数：被除数 = 除数 × 商 + 余数（用看错时的那个除数），再用正确的数重新算', level: 2,
    gen(r) {
      const nm = r.name(), f = r.int(0, 3);
      if (f === 3) {
        const d = r.int(12, 89), q = r.int(Math.max(2, Math.ceil(200 / d)), Math.floor((2999 - d + 1) / d)), m = r.int(1, d - 1), n = d * q + m;
        const pos = r.int(0, 1), s = String(n).split('').map(Number), i = s.length - 1 - pos, a = s[i];
        const b = r.pick(range(0, 9).filter((x) => x !== a)), n2 = n + (b - a) * (pos ? 10 : 1);
        const q2 = Math.floor(n2 / d), m2 = n2 % d, P = pos ? '十' : '个';
        return {
          q: `${nm}算一道除数是 ${d} 的除法时，把被除数${P}位上的 ${a} 看成了 ${b}，算得商是 ${q2}，${m2 ? `余数是 ${m2}` : '没有余数'}。正确的商是 {0}，余数是 {1}`,
          answer: [num(q, '', '商'), num(m, '', '余数')],
          steps: [`先求${nm}算的那个被除数：${d} × ${q2}${m2 ? ` + ${m2}` : ''} = ${n2}`, `把${P}位上的 ${b} 改回 ${a}，正确的被除数是 ${n}`, `${n} ÷ ${d} = ${q} …… ${m}`, vDiv(n, d), `答：正确的商是 ${q}，余数是 ${m}。`],
          hint: '看错的被除数是多少？',
        };
      }
      let d, wd, how;
      if (f === 0) { const [t, u] = r.sample(range(1, 9), 2); d = t * 10 + u; wd = u * 10 + t; how = `把除数 ${d} 看成了 ${wd}`; }
      else if (f === 1) { const t = r.int(1, 9), u = r.int(t === 1 ? 2 : 0, 9), u2 = r.pick(range(0, 9).filter((x) => x !== u)); d = t * 10 + u; wd = t * 10 + u2; how = `把除数 ${d} 个位上的 ${u} 看成了 ${u2}`; }
      else { const t = r.int(2, 9); d = t * 10; wd = t; how = `漏看了除数 ${d} 末尾的 0，当成 ${t} 来除`; }
      const q = r.int(Math.max(2, Math.ceil(150 / d)), Math.floor((2999 - d + 1) / d)), m = r.int(1, d - 1), n = d * q + m;
      const q2 = Math.floor(n / wd), m2 = n % wd;
      return {
        q: `${nm}算一道除法时，${how}，算得商是 ${q2}，${m2 ? `余数是 ${m2}` : '没有余数'}。正确的商是 {0}，余数是 {1}`,
        answer: [num(q, '', '商'), num(m, '', '余数')],
        steps: [`被除数没有看错，先求被除数：用看错的除数 ${wd}，${wd} × ${q2}${m2 ? ` + ${m2}` : ''} = ${n}`, `再用正确的除数 ${d} 去除：`, `${n} ÷ ${d} = ${q} …… ${m}`, vDiv(n, d), `答：正确的商是 ${q}，余数是 ${m}。`],
        hint: '被除数是多少？',
      };
    },
  },
  {
    id: 'g4a-x-div-rem-change', grade: 4, term: 1, unit: '除数是两位数的除法', name: '商和余数的变化',
    tip: '被除数和除数同时乘（除以）几，商不变，余数也跟着乘（除以）几；余数再凑满一个除数，商才多 1', level: 2,
    gen(r) {
      const f = r.int(0, 3);
      const k = r.int(2, 6), d = f === 1 ? k * r.int(Math.ceil(12 / k), Math.floor(90 / k)) : r.int(12, 48), q = r.int(5, 40);
      const m = f === 1 ? k * r.int(1, Math.floor((d - 1) / k)) : r.int(1, d - 1), n = d * q + m;
      const head = `已知 □ ÷ ${d} = ${q} …… ${m}。`;
      if (f === 0) {
        const K = r.pick([2, 3, 4, 5, 6, 7, 8, 9, 10, 100]);
        return {
          q: `${head}如果被除数和除数同时乘 ${K}，商是 {0}，余数是 {1}`, answer: [num(q, '', '商'), num(m * K, '', '余数')],
          steps: [`被除数和除数同时乘 ${K}，商不变，还是 ${q}`, `余数却跟着乘 ${K}：${m} × ${K} = ${m * K}`, `验算：${d * K} × ${q} + ${m * K} = ${n * K}，正好是 □ × ${K}（□ = ${n}）✓`, '⚠️ 常见错误：以为余数也不变'],
          hint: '余数会不会跟着变？',
        };
      }
      if (f === 1) return {
        q: `${head}如果被除数和除数同时除以 ${k}，商是 {0}，余数是 {1}`, answer: [num(q, '', '商'), num(m / k, '', '余数')],
        steps: [`被除数和除数同时除以 ${k}，商不变，还是 ${q}`, `余数也跟着除以 ${k}：${m} ÷ ${k} = ${m / k}`, `验算：${d / k} × ${q} + ${m / k} = ${n / k}，正好是 □ ÷ ${k}（□ = ${n}）✓`, '⚠️ 常见错误：以为余数也不变'],
        hint: '余数会不会跟着变？',
      };
      if (f === 2) {
        const carry = m === d - 1 || r.chance(0.6);
        const x = carry ? r.int(d - m + 1, Math.min(2 * d - m - 1, d - m + 40)) : r.int(1, d - m - 1);
        const t = m + x, c = Math.floor(t / d), r2 = t % d;
        return {
          q: `${head}如果除数不变，被除数增加 ${x}，商是 {0}，余数是 {1}`, answer: [num(q + c, '', '商'), num(r2, '', '余数')],
          steps: [`被除数多了 ${x}，余下的就从 ${m} 变成 ${m} + ${x} = ${t}`, c ? `${t} 不比 ${d} 小，还能再分：${t} ÷ ${d} = ${c} …… ${r2}，商多 ${c}，变成 ${q + c}，余数是 ${r2}` : `${t} 比除数 ${d} 小，不够再分，商还是 ${q}，余数是 ${t}`, `验算：${d} × ${q + c} + ${r2} = ${n + x}，正好是 □ + ${x}（□ = ${n}）✓`],
          hint: '多出来的数先加到余数上，够不够再分一份？',
        };
      }
      const add = r.bool();
      return {
        q: `${head}□ 至少${add ? '加上' : '减去'} {0}，就能被 ${d} 整除`, answer: [num(add ? d - m : m)],
        steps: add
          ? [`□ = ${d} × ${q} + ${m}，余下 ${m}，离再凑满一个 ${d} 还差 ${d} - ${m} = ${d - m}`, `加上 ${d - m} 后，□ 变成 ${d} × ${q + 1} = ${d * (q + 1)}，能被 ${d} 整除`, `所以至少加上 ${d - m}`]
          : [`□ = ${d} × ${q} + ${m}，余下 ${m}`, `把余下的 ${m} 减去，□ 变成 ${d} × ${q} = ${d * q}，能被 ${d} 整除`, `所以至少减去 ${m}`],
        hint: add ? '余数离除数还差几？' : '余数是几？',
      };
    },
  },
  {
    id: 'g4a-x-div-smart', grade: 4, term: 1, unit: '除数是两位数的除法', name: '用商不变的规律巧算',
    tip: '被除数和除数同时乘（或除以）同一个数（0 除外），商不变；把除数凑成整十、整百、整千数就好算了', level: 2,
    gen(r) {
      if (r.chance(0.6)) {
        const [d, k, D, lo, hi] = r.pick([[25, 4, 100, 12, 99], [125, 8, 1000, 8, 80], [50, 2, 100, 12, 99], [250, 4, 1000, 4, 40], [15, 2, 30, 12, 60], [35, 2, 70, 12, 60], [45, 2, 90, 12, 60]]);
        const Q = r.int(lo, hi), n = d * Q;
        return {
          q: `用简便方法计算：${n} ÷ ${d} = {0}`, answer: [num(Q)],
          steps: [`${d} × ${k} = ${D}，除以 ${D} 好算`, `根据商不变的规律，被除数和除数同时乘 ${k}，商不变`, `${n} ÷ ${d} = (${n} × ${k}) ÷ (${d} × ${k}) = ${n * k} ÷ ${D} = ${Q}`],
          hint: `${d} 乘几能得到整十、整百或整千数？`,
        };
      }
      const B = r.int(12, 60), Q = r.int(6, 40), A = B * Q;
      const ks = [2, 3, 4, 5, 6].filter((k) => B % k === 0), div = ks.length > 0 && r.bool(), k = div ? r.pick(ks) : r.int(2, 5);
      const right = div ? `${A / k} ÷ ${B / k}` : `${A * k} ÷ ${B * k}`;
      const wrongs = div ? [`${A / k} ÷ ${B}`, `${A} ÷ ${B / k}`, `${A * k} ÷ ${B / k}`, `${A + k} ÷ ${B + k}`] : [`${A * k} ÷ ${B}`, `${A} ÷ ${B * k}`, `${A + k} ÷ ${B + k}`, `${A * k} ÷ ${B * (k + 1)}`];
      return {
        q: `下面哪个算式的商和 ${A} ÷ ${B} 的商相等？{0}`, answer: [choice(r, right, wrongs)],
        steps: ['商不变的规律：被除数和除数要同时乘或同时除以同一个数（0 除外），商才不变', `${right}：被除数和除数都${div ? '除以' : '乘'} ${k}，商不变，还是 ${Q}`, '只改被除数或只改除数，商会变；被除数和除数同时加上同一个数，商也会变'],
        hint: '被除数和除数是不是同时乘（或除以）同一个数？',
      };
    },
  },
  {
    id: 'g4a-x-div-period', grade: 4, term: 1, unit: '除数是两位数的除法', name: '周期问题', process: true,
    tip: '先找几个一组（一个周期），用总数除以每组个数：余数是几，就是一组里的第几个；没有余数，就是一组的最后一个', level: 2,
    gen(r) {
      const f = r.int(0, 2);
      if (f <= 1) {
        const k = r.int(3, 4), C = r.sample(['红', '黄', '绿', '蓝', '紫'], k), cnt = r.pick(PERIOD_CNTS[k]);
        const P = sum(cnt), seq = C.flatMap((c, i) => Array(cnt[i]).fill(c)), N = r.int(120, 999), Q = Math.floor(N / P), R = N % P;
        let acc = 0;
        const parts = C.map((c, i) => { const a = acc + 1; acc += cnt[i]; return `第 ${a}～${acc} 个是${c}灯`; });
        const head = `一串彩灯按「${C.map((c, i) => `${cnt[i]} 个${c}灯`).join('、')}」的顺序不断重复排列。`;
        const grp = `每 ${cnt.join(' + ')} = ${P}（个）灯为一组。一组里：${parts.join('，')}`;
        if (f === 0) {
          const col = R === 0 ? seq[P - 1] : seq[R - 1];
          return {
            q: `${head}第 ${N} 个是什么颜色的灯？{0}`, answer: [choice(r, col + '灯', C.map((c) => c + '灯'), C.length)],
            steps: [grp, `${N} ÷ ${P} = ${Q}${R ? ` …… ${R}` : ''}`, R ? `${Q} 组以后又数了 ${R} 个，是一组里的第 ${R} 个：${col}灯` : `正好 ${Q} 组，第 ${N} 个是一组的最后一个：${col}灯`, '⚠️ 余数是几，就看一组里的第几个；没有余数，看一组的最后一个，不是第一个'],
            hint: '几个灯为一组？',
          };
        }
        const i = r.int(0, C.length - 1), c = C[i], inR = seq.slice(0, R).filter((x) => x === c).length, tot = Q * cnt[i] + inR;
        return {
          q: `${head}前 ${N} 个灯里，一共有多少个${c}灯？`, answer: [num(tot, '个')],
          steps: [grp, `${N} ÷ ${P} = ${Q}${R ? ` …… ${R}` : ''}`, `${Q} 组里的${c}灯：${Q} × ${cnt[i]} = ${Q * cnt[i]}（个）`, R ? `余下的 ${R} 个是一组的前 ${R} 个，${inR ? `里面有${c}灯 ${inR} 个` : `里面没有${c}灯`}` : '没有余下的灯', inR ? `一共：${Q * cnt[i]} + ${inR} = ${tot}（个）` : `一共 ${tot} 个`],
          hint: '先算有几个完整的组，再看余下的灯',
        };
      }
      const w = r.int(0, 6), N = r.int(30, 400), R = N % 7, Q = Math.floor(N / 7), a = (w + R) % 7;
      const opts = [a, (a + 6) % 7, (a + 1) % 7, (a + 2) % 7].map((x) => `星期${WEEK[x]}`);
      return {
        q: `今天是星期${WEEK[w]}，再过 ${N} 天是星期几？{0}`, answer: [choice(r, opts[0], opts.slice(1))],
        steps: [`一个星期 7 天，每过 7 天又是星期${WEEK[w]}`, `${N} ÷ 7 = ${Q}${R ? ` …… ${R}` : ''}`, R ? `过了 ${Q} 个星期还是星期${WEEK[w]}，再往后数 ${R} 天，是星期${WEEK[a]}` : `正好 ${Q} 个星期，还是星期${WEEK[w]}`, '⚠️ 「再过几天」从明天算起是第 1 天，今天不算在里面'],
        hint: '7 天一个周期，余数是几就往后数几天',
      };
    },
  },
  {
    id: 'g4a-x-div-calendar', grade: 4, term: 1, unit: '除数是两位数的除法', name: '隔几个月是星期几', process: true,
    tip: '先一个月一个月算出隔了多少天（注意大月、小月和 2 月），再除以 7 看余数，从已知的星期往后数', level: 3,
    gen(r) {
      const HOL = { '5-1': '劳动节', '6-1': '儿童节', '7-1': '建党节', '8-1': '建军节', '9-10': '教师节', '10-1': '国庆节' };
      const Y = r.pick([2025, 2026, 2027, 2028, 2029, 2030]), leap = Y % 4 === 0;
      const ML = [0, 31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
      const m1 = r.int(1, 8), m2 = r.int(m1 + 2, Math.min(12, m1 + 6));
      const d1 = r.int(1, ML[m1]);
      let d2 = r.int(1, ML[m2]);
      const hk = Object.keys(HOL).filter((k) => +k.split('-')[0] >= m1 + 2 && +k.split('-')[0] <= Math.min(12, m1 + 6));
      let m2x = m2, hol = '';
      if (hk.length && r.chance(0.4)) { const k = r.pick(hk); [m2x, d2] = k.split('-').map(Number); hol = `（${HOL[k]}）`; }
      const t1 = Date.UTC(Y, m1 - 1, d1), t2 = Date.UTC(Y, m2x - 1, d2), diff = Math.round((t2 - t1) / 86400000);
      const w1 = new Date(t1).getUTCDay(), w2 = new Date(t2).getUTCDay(), R = diff % 7, Q = Math.floor(diff / 7);
      const rows = [`${m1} 月还剩：${ML[m1]} - ${d1} = ${ML[m1] - d1}（天）${m1 === 2 ? `（${Y} 年是${leap ? '闰' : '平'}年，2 月有 ${ML[2]} 天）` : ''}`];
      const nums = [ML[m1] - d1];
      for (let m = m1 + 1; m < m2x; m++) { rows.push(`${m} 月：${ML[m]} 天${m === 2 ? `（${Y} 年是${leap ? '闰' : '平'}年）` : ''}`); nums.push(ML[m]); }
      rows.push(`${m2x} 月：数到 ${d2} 日，${d2} 天`); nums.push(d2);
      const opts = [w2, (w2 + 6) % 7, (w2 + 1) % 7, (w2 + 3) % 7].map((x) => `星期${WEEK[x]}`);
      return {
        q: `${Y} 年 ${m1} 月 ${d1} 日是星期${WEEK[w1]}。这一年的 ${m2x} 月 ${d2} 日${hol}是星期几？{0}`, answer: [choice(r, opts[0], opts.slice(1))],
        steps: [`先算从 ${m1} 月 ${d1} 日往后过了多少天：`, { pre: rows.join('\n') }, `一共：${nums.join(' + ')} = ${diff}（天）`, `${diff} ÷ 7 = ${Q}${R ? ` …… ${R}` : ''}`, R ? `${Q} 个星期后还是星期${WEEK[w1]}，再往后数 ${R} 天，是星期${WEEK[w2]}` : `正好 ${Q} 个星期，还是星期${WEEK[w2]}`],
        hint: '大月 31 天，小月 30 天，2 月要看平年还是闰年',
      };
    },
  },
  {
    id: 'g4a-x-div-round-two', grade: 4, term: 1, unit: '除数是两位数的除法', name: '进一法、去尾法的两步题', process: true,
    tip: '先用除法算出份数，想清楚余下的要不要再算一份（进一还是去尾），再算钱数或余下多少', level: 2,
    gen(r) {
      const nm = r.name(), f = r.int(0, 3);
      if (f === 0) {
        const c = r.int(35, 55), Q = r.int(Math.ceil(120 / c), Math.floor((480 - c) / c)), R = r.int(1, c - 1), N = Q * c + R, p = r.int(30, 90) * 10, k = Q + 1;
        return {
          q: `学校组织 ${N} 名师生去秋游，每辆大巴车最多坐 ${c} 人，每辆车的租金是 ${p} 元。至少要付多少元租金？`, answer: [num(k * p, '元')],
          steps: [`先算要租几辆车：${N} ÷ ${c} = ${Q} …… ${R}`, `剩下的 ${R} 人也要坐车，要用进一法：${Q} + 1 = ${k}（辆）`, `租金：${p} × ${k} = ${k * p}（元）`, `答：至少要付 ${k * p} 元。`],
          hint: '先算要租几辆车，剩下的人怎么办？',
        };
      }
      if (f === 1) {
        const c = r.int(12, 30), Q = r.int(Math.ceil(130 / c), Math.floor((600 - c) / c)), R = r.int(1, c - 1), N = Q * c + R, p = r.int(15, 60), k = Q + 1;
        return {
          q: `学校要买 ${N} 本练习本。商店里的练习本 ${c} 本一捆，每捆 ${p} 元，不拆开卖。至少要花多少元？`, answer: [num(k * p, '元')],
          steps: [`先算要买几捆：${N} ÷ ${c} = ${Q} …… ${R}`, `买 ${Q} 捆还差 ${R} 本，不拆开卖，只能再买 1 捆：${Q} + 1 = ${k}（捆）`, `${p} × ${k} = ${k * p}（元）`, `答：至少要花 ${k * p} 元。`],
          hint: `${Q} 捆够不够？`,
        };
      }
      if (f === 2) {
        const T = r.pick([
          { what: '买篮球', u: '个', p: [45, 98], M: [300, 2000], mu: '元', ask: (M, p) => `${nm}的班级用 ${M} 元买篮球，每个 ${p} 元。最多能买 {0}，还剩 {1}` },
          { what: '剪彩带', u: '段', p: [15, 48], M: [300, 1000], mu: '厘米', ask: (M, p) => `一卷彩带长 ${M} 厘米，每 ${p} 厘米剪成一段做花。最多能剪 {0}，还剩 {1}` },
          { what: '做衣服', u: '套', p: [22, 35], M: [300, 900], mu: '分米', ask: (M, p) => `一块布长 ${M} 分米，做一套校服要用 ${p} 分米。最多能做 {0}，还剩 {1}` },
        ]);
        const p = r.int(...T.p), Q = r.int(Math.ceil(T.M[0] / p), Math.floor((T.M[1] - p) / p)), R = r.int(1, p - 1), M = Q * p + R;
        return {
          q: T.ask(M, p), answer: [num(Q, T.u, '最多'), num(R, T.mu, '还剩')],
          steps: [`${M} ÷ ${p} = ${Q} …… ${R}`, `剩下的 ${R} ${T.mu}不够再${T.what.slice(0, 1)}一${T.u}，用去尾法：最多 ${Q} ${T.u}`, `还剩 ${R} ${T.mu}（余数就是剩下的）`, `验算：${p} × ${Q} + ${R} = ${M} ✓`],
          hint: '余数表示什么？',
        };
      }
      const c = r.int(12, 48), Q = r.int(Math.ceil(200 / c), Math.floor((900 - c) / c)), R = r.int(1, c - 1), N = Q * c + R;
      const T = r.pick([['苹果', '个', '箱'], ['鸡蛋', '个', '盒'], ['乒乓球', '个', '盒'], ['月饼', '块', '盒']]);
      return {
        q: `把 ${N} ${T[1]}${T[0]}装${T[2]}，每${T[2]}装 ${c} ${T[1]}，前面的${T[2]}都装满。至少要 {0}，最后一${T[2]}装了 {1}`, answer: [num(Q + 1, T[2], `${T[2]}数`), num(R, T[1], '最后一' + T[2])],
        steps: [`${N} ÷ ${c} = ${Q} …… ${R}`, `装满 ${Q} ${T[2]}，还剩 ${R} ${T[1]}也要装，用进一法：${Q} + 1 = ${Q + 1}（${T[2]}）`, `最后一${T[2]}装的就是剩下的 ${R} ${T[1]}`],
        hint: '剩下的要不要再用一' + T[2] + '？',
      };
    },
  },
  {
    id: 'g4a-x-div-multi', grade: 4, term: 1, unit: '除数是两位数的除法', name: '除法的多步应用题', process: true,
    tip: '先想「要求的问题需要知道什么」，一步一步倒着找；每一步写清楚算的是什么', level: 2,
    gen(r) {
      const nm = r.name(), f = r.int(0, 4);
      if (f === 0) {
        const a = r.int(12, 25), b = r.int(3, 9), c = r.int(15, 40), t = r.int(4, 15), P = a * b + c * t;
        return {
          q: `一本书有 ${P} 页，${nm}每天看 ${a} 页，看了 ${b} 天后，剩下的每天看 ${c} 页。还要多少天才能看完？`, answer: [num(t, '天')],
          steps: [`已经看了：${a} × ${b} = ${a * b}（页）`, `还剩：${P} - ${a * b} = ${P - a * b}（页）`, `还要：${P - a * b} ÷ ${c} = ${t}（天）`, `答：还要 ${t} 天。`],
          hint: '先算已经看了多少页，还剩多少页',
        };
      }
      if (f === 1) {
        const x = r.int(3, 6), u = r.int(24, 96), t = r.int(12, 30), Y = x * u, Z = u * t;
        return {
          q: `一个工厂 ${x} 天生产零件 ${Y} 个。照这样计算，生产 ${Z} 个零件需要多少天？`, answer: [num(t, '天')],
          steps: [`先求每天生产多少个：${Y} ÷ ${x} = ${u}（个）`, `${Z} 个里有几个 ${u}，就要几天：${Z} ÷ ${u} = ${t}（天）`, `答：需要 ${t} 天。`],
          hint: '每天生产多少个？',
        };
      }
      if (f === 2) {
        const a = r.int(16, 30), b = r.int(22, 30), tot = a * b;
        const c = r.pick(range(12, 25).filter((x) => tot % gcd(x, 10) === 0));
        const t = r.pick(range(3, Math.floor((tot - 50) / c)).filter((x) => (tot - c * x) % 10 === 0));
        const S = tot - c * t;
        return {
          q: `水果店运来 ${a} 箱苹果，每箱 ${b} 千克。卖出 ${S} 千克后，剩下的每 ${c} 千克装一袋，能装多少袋？`, answer: [num(t, '袋')],
          steps: [`运来：${b} × ${a} = ${tot}（千克）`, `剩下：${tot} - ${S} = ${tot - S}（千克）`, `装袋：${tot - S} ÷ ${c} = ${t}（袋）`, `答：能装 ${t} 袋。`],
          hint: '先求一共运来多少千克',
        };
      }
      if (f === 3) {
        const n = r.int(12, 25), p = r.int(35, 80), x = r.int(12, 28), M = r.int(Math.ceil((n * p + x * 5) / 100), Math.floor((n * p + x * 40) / 100)) * 100;
        const left = M - n * p, k = Math.floor(left / x), R = left % x;
        return {
          q: `学校带了 ${M} 元，先买了 ${n} 个排球，每个 ${p} 元。剩下的钱买跳绳，每根 ${x} 元，最多能买多少根跳绳？`, answer: [num(k, '根')],
          steps: [`买排球花了：${p} × ${n} = ${n * p}（元）`, `还剩：${M} - ${n * p} = ${left}（元）`, `${left} ÷ ${x} = ${k}${R ? ` …… ${R}` : ''}${R ? `，剩下的 ${R} 元不够再买一根，最多买 ${k} 根` : ''}`, `答：最多能买 ${k} 根跳绳。`],
          hint: '买完排球还剩多少钱？',
        };
      }
      const a = r.int(12, 30), c = r.int(30, 90), x = r.int(10, 80), T = a * (2 * c + x);
      return {
        q: `学校买了 ${a} 套桌椅（一张桌子配一把椅子），一共用了 ${T} 元。每张桌子比每把椅子贵 ${x} 元。每把椅子多少元？`, answer: [num(c, '元')],
        steps: [`先求一套多少元：${T} ÷ ${a} = ${2 * c + x}（元）`, `一套里桌子比椅子贵 ${x} 元，去掉多的 ${x} 元，就是两把椅子的钱：${2 * c + x} - ${x} = ${2 * c}（元）`, `一把椅子：${2 * c} ÷ 2 = ${c}（元）`, `检验：桌子 ${c + x} 元，${c + x} + ${c} = ${2 * c + x}，${2 * c + x} × ${a} = ${T} ✓`],
        hint: '先算一套桌椅多少元',
      };
    },
  },
];

// ===== 数学广角——优化 =====
/** 烙饼最少次数：每次最多 k 张，n 张饼（每张两面） */
const pancakeRounds = (n, k) => (n <= k ? 2 : Math.ceil((2 * n) / k));
/** 对阵：我方最多赢几局（贪心：从对方最弱的开始，用刚好能赢它的去对），win(a, b) 表示 a 赢 b */
function matchGreedy(mine, opp, win) {
  const better = (x, y) => win(x, y); // x 比 y 强
  const myS = [...mine].sort((x, y) => (better(x, y) ? 1 : -1)), opS = [...opp].sort((x, y) => (better(x, y) ? 1 : -1));
  const used = new Set(), pairs = [], lost = [];
  for (const o of opS) {
    const m = myS.find((x) => !used.has(x) && win(x, o));
    if (m === undefined) lost.push(o); else { used.add(m); pairs.push([m, o]); }
  }
  return { pairs, lost, rest: myS.filter((x) => !used.has(x)) };
}

const TIANJI_WAYS = (() => {
  const out = [];
  for (let mask = 0; mask < 64; mask++) {
    const mine = [], opp = [];
    for (let i = 0; i < 6; i++) (mask >> i & 1 ? mine : opp).push(i);
    if (mine.length !== 3) continue;
    const cnt = perms(mine).filter((p) => p.filter((x, i) => x > opp[i]).length >= 2).length;
    if (cnt >= 1 && cnt <= 5) out.push(mask);
  }
  return out;
})();
const TIANJI_MAX = Object.fromEntries([4, 5].map((n) => {
  const out = [];
  for (let mask = 0; mask < 1 << (2 * n); mask++) {
    const mine = [], opp = [];
    for (let i = 0; i < 2 * n; i++) (mask >> i & 1 ? mine : opp).push(i);
    if (mine.length !== n) continue;
    const w = matchGreedy(mine, opp, (x, y) => x > y).pairs.length;
    if (w >= 2 && w < n) out.push(mask);
  }
  return [n, out];
}));
const RENT_PURE = [];
const RENT_MIX = [];
for (const a of [40, 45, 50, 55]) for (const b of [20, 25, 30]) for (let u1 = 8; u1 <= 15; u1++) for (let u2 = 8; u2 <= 15; u2++) {
  if (u1 !== u2 && a * u1 > b * u2) { RENT_PURE.push([a, b, u1, u2]); if (u1 < u2) RENT_MIX.push([a, b, u1, u2]); }
}

const OPT = [
  {
    id: 'g4a-x-opt-pancake', grade: 4, term: 1, unit: '数学广角——优化', name: '烙饼问题（变式和倒推）', process: true,
    tip: '一共 2 × 饼数 个面，每次最多烙 k 个面，锅每次都放满；饼不比 k 张多时也要烙 2 次', level: 2,
    gen(r) {
      const f = r.int(0, 3), t = r.int(2, 6);
      const lines = (n, k, v = '烙', pan = '锅') => {
        const R = pancakeRounds(n, k);
        if (n <= k) return [`只有 ${n} 张，一次就能都放下，但正反两面要分 2 次${v}`];
        const F = 2 * n, q = Math.floor(F / k), m = F % k;
        return [`${n} 张饼一共有 ${n} × 2 = ${F} 个面`, `每次最多${v} ${k} 个面：${F} ÷ ${k} = ${q}${m ? ` …… ${m}，余下的面还要再${v} 1 次` : ''}，最少 ${R} 次（每次都把${pan}放满，不让${pan}空着）`];
      };
      if (f === 0) {
        const k = r.int(4, 5), n = r.int(3, 20), R = pancakeRounds(n, k);
        return {
          q: `一个大烤盘每次最多能烤 ${k} 张饼，每张饼要烤正反两面，每面 ${t} 分钟。烤 ${n} 张饼最少要多少分钟？`, answer: [num(R * t, '分钟')],
          steps: [...lines(n, k, '烤', '烤盘'), `${R} × ${t} = ${R * t}（分钟）`, `答：最少要 ${R * t} 分钟。`], hint: '一共有几个面？每次能烤几个面？',
        };
      }
      if (f === 1) {
        const k = r.int(2, 5), n = r.int(k + 1, 16), R = pancakeRounds(n, k), X = R * t;
        return {
          q: `一口锅每次最多能烙 ${k} 张饼，每张饼要烙正反两面，两面用的时间一样。${r.name()}的妈妈用最省时的方法烙了 ${n} 张饼，一共用了 ${X} 分钟。烙一面要多少分钟？`, answer: [num(t, '分钟')],
          steps: ['先算最省时的方法要烙几次：', ...lines(n, k), `${R} 次一共 ${X} 分钟，每次（一面）：${X} ÷ ${R} = ${t}（分钟）`, `答：烙一面要 ${t} 分钟。`], hint: '最省时的方法要烙几次？',
        };
      }
      if (f === 2) {
        const k = r.int(2, 5), X = r.int(3 * t, 16 * t), R = Math.floor(X / t), n = Math.floor((R * k) / 2);
        return {
          q: `一口锅每次最多能烙 ${k} 张饼，每张饼要烙正反两面，每面 ${t} 分钟。${X} 分钟内最多能烙好多少张饼？`, answer: [num(n, '张')],
          steps: [`${X} 分钟里最多能烙 ${X} ÷ ${t} = ${R}${X % t ? ` …… ${X % t}` : ''}，${R} 次${X % t ? `（剩下 ${X % t} 分钟不够烙一次）` : ''}`, `${R} 次每次都放满，一共能烙 ${R} × ${k} = ${R * k} 个面`, `每张饼 2 个面：${R * k} ÷ 2 = ${n}${(R * k) % 2 ? ' …… 1' : ''}，最多烙好 ${n} 张`, `答：最多能烙好 ${n} 张饼。`], hint: '这些时间能烙几次？一共能烙几个面？',
        };
      }
      const [k1, k2] = r.pick([[2, 3], [2, 4], [3, 4], [3, 5], [2, 5]]), n = r.int(k2 + 1, 15), R1 = pancakeRounds(n, k1), R2 = pancakeRounds(n, k2);
      return {
        q: `烙饼时每张饼要烙正反两面，每面 ${t} 分钟。小锅每次最多烙 ${k1} 张，大锅每次最多烙 ${k2} 张。都用最省时的方法烙 ${n} 张饼，用大锅比用小锅能节省多少分钟？`, answer: [num((R1 - R2) * t, '分钟')],
        steps: [`${n} 张饼一共有 ${2 * n} 个面`, `小锅：每次 ${k1} 个面，${2 * n} ÷ ${k1}，最少 ${R1} 次，${R1} × ${t} = ${R1 * t}（分钟）`, `大锅：每次 ${k2} 个面，${2 * n} ÷ ${k2}，最少 ${R2} 次，${R2} × ${t} = ${R2 * t}（分钟）`, `节省：${R1 * t} - ${R2 * t} = ${(R1 - R2) * t}（分钟）`], hint: '两口锅各要烙几次？',
      };
    },
  },
  {
    id: 'g4a-x-opt-phone', grade: 4, term: 1, unit: '数学广角——优化', name: '打电话通知最省时', process: true,
    tip: '知道消息的人都马上去通知别人：每人每次通知 1 人，知道的人数每次翻一倍（× 2）；每次通知 2 人，就每次 × 3', level: 2,
    gen(r) {
      const p = r.chance(0.6) ? 1 : 2, B = p + 1, s = p === 1 ? r.pick([1, 1, 2, 3]) : 1, ask = r.bool();
      const unitT = s === 1 ? '1 分钟' : `${s} 分钟`;
      const rule = p === 1 ? `打一个电话要 ${unitT}，每人一次只能打给 1 个人，接到电话的同学也马上去打` : '每过 1 分钟，已经知道通知的每人都能同时告诉 2 个还不知道的同学，接到通知的同学下一分钟也马上接着去告诉别人';
      const tbl = (n) => Array.from({ length: n }, (_, i) => `第 ${i + 1} 次后：知道的有 ${B ** (i + 1)} 人（老师 1 人 + 同学 ${B ** (i + 1) - 1} 人）`).join('\n');
      const how = p === 1 ? '每打一轮电话，知道消息的人都去打给一个还不知道的人，知道的人数翻一倍' : '每过 1 分钟，知道消息的每个人又告诉 2 个人，知道的人数变成原来的 3 倍';
      if (ask) {
        const N = p === 1 ? r.int(10, 120) : r.int(10, 240);
        let n = 1; while (B ** n - 1 < N) n++;
        return {
          q: `老师要把一个通知告诉 ${N} 名同学。${rule}。最少要多少分钟才能通知到所有同学？`, answer: [num(n * s, '分钟')],
          steps: [how, { pre: tbl(n) }, `第 ${n} 次后知道的同学有 ${B ** n - 1} 名，第一次够 ${N} 名（第 ${n - 1} 次后只有 ${B ** (n - 1) - 1} 名）`, s === 1 ? `一共 ${n} 次，每次 1 分钟，最少 ${n} 分钟` : `一共 ${n} 次，每次 ${s} 分钟：${n} × ${s} = ${n * s}（分钟）`], hint: '每过一次，知道消息的人数怎么变？',
        };
      }
      const n = p === 1 ? r.int(3, 7) : r.int(2, 5), T = n * s;
      return {
        q: `老师有一个通知。${rule}。${T} 分钟内最多能通知多少名同学？`, answer: [num(B ** n - 1, '名')],
        steps: [s === 1 ? `${T} 分钟能通知 ${n} 次` : `${T} 分钟能打 ${T} ÷ ${s} = ${n}（次）`, how, { pre: tbl(n) }, `最多能通知 ${B ** n} - 1 = ${B ** n - 1}（名）同学（老师自己不算）`], hint: '每过一次，知道消息的人数怎么变？',
      };
    },
  },
  {
    id: 'g4a-x-opt-tianji-ways', grade: 4, term: 1, unit: '数学广角——优化', name: '田忌赛马：几种出法能赢', process: true,
    tip: '3 个人（3 张牌）的出场顺序一共 6 种，按顺序一一列出来，每种比一比能赢几局，不重复不遗漏', level: 2,
    gen(r) {
      const T = r.pick([
        { lo: 1, hi: 13, ctx: (a, b) => `${a}和${b}玩扑克牌比大小（A 算 1，J、Q、K 算 11、12、13），每人 3 张，每局各出一张，点数大的赢，三局两胜。`, act: '出牌', u: '', lab: '的牌' },
        { lo: 95, hi: 185, ctx: (a, b) => `${a}的小组和${b}的小组比一分钟跳绳，每组 3 人，一对一比，跳得多的赢，三局两胜。`, act: '出场', u: ' 下', lab: '小组三人的成绩' },
        { lo: 1, hi: 9, ctx: (a, b) => `${a}和${b}玩数字卡片比大小，每人 3 张，每局各出一张，数大的赢，三局两胜。`, act: '出卡片', u: '', lab: '的卡片' },
      ]);
      const mask = r.pick(TIANJI_WAYS), v = r.sample(range(T.lo, T.hi), 6).sort((x, y) => x - y);
      const mine = v.filter((_, i) => mask >> i & 1), opp = r.shuffle(v.filter((_, i) => !(mask >> i & 1)));
      const rows = perms(mine).map((p) => { const w = p.map((x, i) => x > opp[i]); return { p, w, n: w.filter(Boolean).length }; });
      const cnt = rows.filter((x) => x.n >= 2).length, [a, b] = r.names(2), u = T.u;
      return {
        q: `${T.ctx(a, b)}${a}${T.lab}是 ${mine.map((x) => x + u).join('、')}，${b}${T.lab}是 ${[...opp].sort((x, y) => x - y).map((x) => x + u).join('、')}。${b}按 ${opp.map((x) => x + u).join('、')} 的顺序${T.act}，${a}一共有几种${T.act}顺序能赢？`,
        answer: [num(cnt, '种')],
        steps: [`${a}的 3 个数排顺序一共有 6 种，对着${b}的 ${opp.join('、')} 一种一种比：`, { pre: rows.map(({ p, w, n }) => `${p.join('、')}：${w.map((x) => (x ? '赢' : '输')).join(' ')} → 赢 ${n} 局${n >= 2 ? ' ✓' : ''}`).join('\n') }, `赢 2 局或 3 局的有 ${cnt} 种`, `答：一共有 ${cnt} 种${T.act}顺序能赢。`],
        hint: '先写出所有的出场顺序，一种一种比',
      };
    },
  },
  {
    id: 'g4a-x-opt-tianji-max', grade: 4, term: 1, unit: '数学广角——优化', name: '多局对阵最多赢几局', process: true,
    tip: '从对方最弱的开始，用我方刚好能赢它的那个去对；谁都赢不了的对手，就用剩下最弱的去「送」', level: 3,
    gen(r) {
      const T = r.pick([
        { lo: 95, hi: 185, big: true, ctx: '两个班各派 N 人比一分钟跳绳，一对一比，跳得多的赢', u: ' 下', use: '跳得比它多的人里最少的' },
        { lo: 62, hi: 98, big: false, ctx: '两个班各派 N 人比 400 米跑，一对一比，用时少的赢', u: ' 秒', use: '用时比它少的人里最慢的' },
        { lo: 1, hi: 13, big: true, ctx: '两人各拿 N 张扑克牌（A 算 1，J、Q、K 算 11、12、13）比大小，每局各出一张，点数大的赢', u: '', use: '比它大的牌里最小的' },
      ]);
      const n = r.int(4, 5), win = T.big ? (x, y) => x > y : (x, y) => x < y;
      const mask = r.pick(TIANJI_MAX[n]), v = r.sample(range(T.lo, T.hi), 2 * n).sort(T.big ? (x, y) => x - y : (x, y) => y - x);
      const mine = v.filter((_, i) => mask >> i & 1), opp = v.filter((_, i) => !(mask >> i & 1));
      const g = matchGreedy(mine, opp, win), best = g.pairs.length, u = T.u;
      const strong = (a) => [...a].sort((x, y) => (win(x, y) ? -1 : 1));
      const s = (x) => x + u;
      return {
        q: `${T.ctx.replace('N', n)}，每人只比一次。我方：${strong(mine).map(s).join('、')}；对方：${strong(opp).map(s).join('、')}。对阵可以由我方安排，我方最多能赢几局？`,
        answer: [num(best, '局')],
        steps: ['从对方最弱的开始，用我方刚好能赢它的去对（不浪费强的）：', ...g.pairs.map(([m, x]) => `对方 ${s(x)}：我方派${T.use} ${s(m)} 去对，赢`), g.lost.length ? `对方剩下的 ${g.lost.map(s).join('、')}，我方剩下的 ${g.rest.map(s).join('、')} 都赢不了，就让它们去对，输 ${g.lost.length} 局` : '', `最多赢 ${best} 局`].filter(Boolean),
        hint: '对方最弱的那个，我方派谁去对最划算？',
      };
    },
  },
  {
    id: 'g4a-x-opt-queue2', grade: 4, term: 1, unit: '数学广角——优化', name: '两个水龙头排队接水', process: true,
    tip: '用时少的先接；两个水龙头同时开，按用时从少到多，轮流排到两个水龙头上', level: 3,
    gen(r) {
      const n = r.int(4, 6), ts = r.sample(range(1, 9), n);
      const names = r.names(n), S = ts.map((t, i) => [t, names[i]]).sort((a, b) => a[0] - b[0]);
      const taps = [[], []];
      S.forEach((x, i) => taps[i % 2].push(x));
      const rows = [], waits = [];
      taps.forEach((tp, j) => {
        let acc = 0; const ws = tp.map(([t]) => (acc += t));
        rows.push(`${j + 1} 号水龙头：${tp.map(([t, x]) => `${x}（${t} 分）`).join(' → ')}`);
        rows.push(`  等候：${tp.map(([, x], i) => `${x} ${ws[i]}`).join('，')}`);
        waits.push(...ws);
      });
      const tot = sum(waits);
      return {
        q: `${n} 位同学到 2 个水龙头接水，${names.map((x, i) => `${x}要 ${ts[i]} 分钟`).join('，')}。怎样安排，他们等候时间的总和最少？最少是多少分钟？（每人的等候时间包括自己接水的时间）`,
        answer: [num(tot, '分钟')],
        steps: ['谁先接，他用的时间后面的人都要等，所以用时少的先接', `两个水龙头同时开始，按用时从少到多：${S.map(([t, x]) => `${x} ${t}`).join('、')}，轮流排到两个水龙头上`, { pre: rows.join('\n') }, `总和：${waits.join(' + ')} = ${tot}（分钟）`, `答：最少是 ${tot} 分钟。`],
        hint: '先让用时最少的两位同学同时接',
      };
    },
  },
  {
    id: 'g4a-x-opt-schedule', grade: 4, term: 1, unit: '数学广角——优化', name: '合理安排（两台机器）', process: true,
    tip: '机器工作时不用人看着：先做让机器开始工作的事，机器工作的时候人去做别的事；最后看哪件事最晚做完', level: 3,
    gen(r) {
      const nm = r.name(), f = r.int(0, 2);
      const T = [
        () => ({ who: `${nm}早上起床后要做这些事`, rule: '要先洗水壶、接好水才能烧水；倒好牛奶才能热；牛奶热好才能吃早饭', tasks: [
          { name: '洗水壶', dur: r.int(1, 2), pre: [] }, { name: '接水', dur: 1, pre: ['洗水壶'] }, { name: '烧水', how: '用电水壶烧水', dur: r.int(8, 12), auto: true, pre: ['接水'] },
          { name: '倒牛奶', dur: 1, pre: [] }, { name: '热牛奶', how: '用微波炉热牛奶', dur: r.int(2, 4), auto: true, pre: ['倒牛奶'] },
          { name: '整理书包', dur: r.int(3, 6), pre: [] }, { name: '叠被子', dur: r.int(2, 4), pre: [] }, { name: '吃早饭', dur: r.int(5, 8), pre: ['热牛奶'] }] }),
        () => ({ who: `${nm}的妈妈做晚饭要做这些事`, rule: '淘好米才能煮饭；放好汤料才能炖汤；菜要先洗、再切、再炒', tasks: [
          { name: '淘米', dur: r.int(2, 4), pre: [] }, { name: '煮饭', how: '用电饭煲煮饭', dur: r.int(25, 35), auto: true, pre: ['淘米'] },
          { name: '放汤料', dur: r.int(2, 3), pre: [] }, { name: '炖汤', how: '用电炖锅炖汤', dur: r.int(15, 30), auto: true, pre: ['放汤料'] },
          { name: '洗菜', dur: r.int(4, 8), pre: [] }, { name: '切菜', dur: r.int(3, 8), pre: ['洗菜'] }, { name: '炒菜', dur: r.int(6, 12), pre: ['切菜'] }, { name: '摆碗筷', dur: r.int(2, 3), pre: [] }] }),
        () => ({ who: `周末${nm}帮家里做这些事`, rule: '衣服放进洗衣机才能洗，洗好才能晾；红薯放进烤箱才能烤；地要先扫再拖', tasks: [
          { name: '放衣服', how0: '把衣服放进洗衣机', dur: r.int(2, 3), pre: [] }, { name: '洗衣服', how: '洗衣机洗衣服', dur: r.int(30, 45), auto: true, pre: ['放衣服'] }, { name: '晾衣服', dur: r.int(5, 8), pre: ['洗衣服'] },
          { name: '放红薯', how0: '把红薯放进烤箱', dur: r.int(1, 2), pre: [] }, { name: '烤红薯', how: '烤箱烤红薯', dur: r.int(20, 35), auto: true, pre: ['放红薯'] },
          { name: '扫地', dur: r.int(6, 12), pre: [] }, { name: '拖地', dur: r.int(6, 12), pre: ['扫地'] }, { name: '擦桌子', dur: r.int(4, 8), pre: [] }] }),
      ][f]();
      const { tasks } = T, by = Object.fromEntries(tasks.map((t) => [t.name, t]));
      const label = (t) => t.how || t.how0 || t.name;
      const man = tasks.filter((t) => !t.auto), autos = tasks.filter((t) => t.auto);
      // 拓扑深搜 + 剪枝：只搜满足先后关系的人手任务顺序，机器任务在前置做完时自动开始
      let best = null;
      const fin = {}, st = {};
      const finOf = (nmx) => {
        if (fin[nmx] !== undefined) return fin[nmx];
        const t = by[nmx];
        if (!t.auto) return undefined;
        let s0 = 0;
        for (const p of t.pre) { const x = finOf(p); if (x === undefined) return undefined; if (x > s0) s0 = x; }
        return s0 + t.dur;
      };
      const dfs = (done, cur) => {
        if (best && cur >= best.span) return;
        if (done === man.length) {
          const stAll = { ...st }, finAll = { ...fin };
          let span = cur;
          for (const a of autos) {
            let s0 = 0;
            for (const p of a.pre) s0 = Math.max(s0, finAll[p] ?? finOf(p));
            stAll[a.name] = s0; finAll[a.name] = s0 + a.dur;
            if (finAll[a.name] > span) span = finAll[a.name];
          }
          if (!best || span < best.span) best = { span, st: stAll, fin: finAll };
          return;
        }
        for (const t of man) {
          if (fin[t.name] !== undefined) continue;
          let s0 = cur, ok = true;
          for (const p of t.pre) { const x = finOf(p); if (x === undefined) { ok = false; break; } if (x > s0) s0 = x; }
          if (!ok || (best && s0 + t.dur >= best.span)) continue;
          st[t.name] = s0; fin[t.name] = s0 + t.dur;
          dfs(done + 1, s0 + t.dur);
          delete st[t.name]; delete fin[t.name];
        }
      };
      dfs(0, 0);
      const all = sum(tasks.map((t) => t.dur));
      const tl = [...tasks].sort((a, b) => best.st[a.name] - best.st[b.name] || (a.auto ? 1 : -1)).map((t) => `${best.st[t.name]}～${best.fin[t.name]} 分：${label(t)}${t.auto ? '（不用人看着）' : ''}`);
      const chain = (name) => {
        const out = [];
        const visit = (nm0) => { for (const p of by[nm0].pre) { visit(p); if (!out.includes(p)) out.push(p); } };
        visit(name);
        return out;
      };
      const starters = autos.map((a) => chain(a.name).map((p) => label(by[p])).join('、'));
      return {
        q: `${T.who}：${r.shuffle(tasks).map((t) => `${label(t)} ${t.dur} 分钟`).join('，')}。${T.rule}。${autos.map((a) => label(a)).join('、')}时不用人看着，可以同时做别的事；其他事一次只能做一件。做完这些事最少要多少分钟？`,
        answer: [num(best.span, '分钟')],
        steps: [`如果一件一件做，要 ${all} 分钟。机器工作的时候人是空着的，可以去做别的事`, `所以先做让机器开始工作的事（${starters.join('；')}），让机器早点开始`, '按这个想法安排（时间从 0 分开始算）：', { pre: tl.join('\n') }, `最后一件事在第 ${best.span} 分钟做完，最少要 ${best.span} 分钟`],
        hint: '哪些事是机器在做、不用人看着的？先让机器动起来',
      };
    },
  },
  {
    id: 'g4a-x-opt-rent', grade: 4, term: 1, unit: '数学广角——优化', name: '租车怎样最省钱', process: true,
    tip: '先比每人的租金，尽量多租便宜的车，而且尽量不空座；把几种方案列表比一比', level: 2,
    gen(r) {
      const mix = r.chance(0.7); // 多数题最省的方案是两种车搭配
      const [a, b, u1, u2] = r.pick(mix ? RENT_MIX : RENT_PURE);
      const p = a * u1, q = b * u2, cands = [];
      for (let N = 100; N <= 300; N++) {
        if (N % a === 0) continue;
        let mn = Infinity, nBest = 0, bx = 0, by = 0;
        for (let x = 0, xm = Math.ceil(N / a); x <= xm; x++) {
          const y = Math.ceil(Math.max(0, N - a * x) / b), cost = x * p + y * q;
          if (cost < mn) { mn = cost; nBest = 1; bx = x; by = y; } else if (cost === mn) nBest++;
        }
        if (nBest === 1 && (bx > 0 && by > 0) === mix) cands.push(N);
      }
      const N = r.pick(cands);
      const plans = range(0, Math.ceil(N / a)).map((x) => { const y = Math.ceil(Math.max(0, N - a * x) / b); return { x, y, cost: x * p + y * q }; });
      const bp = plans.reduce((u, v) => (v.cost < u.cost ? v : u)), mn = bp.cost;
      const cheap = u1 < u2 ? '大客车' : '小客车';
      return {
        q: `${N} 名同学去参观科技馆。大客车每辆坐 ${a} 人，租金 ${p} 元；小客车每辆坐 ${b} 人，租金 ${q} 元。怎样租车最省钱？最少要花多少元租金？`,
        answer: [num(mn, '元')],
        steps: [`先比一比每人合多少钱：大客车 ${p} ÷ ${a} = ${u1}（元），小客车 ${q} ÷ ${b} = ${u2}（元），${cheap}便宜`, `尽量多租${cheap}，但空座位也要花钱。把大客车租 0 辆、1 辆……都列出来（小客车租够剩下的人）：`, { pre: plans.map((x) => `大客车 ${x.x} 辆、小客车 ${x.y} 辆：${x.x} × ${p} + ${x.y} × ${q} = ${x.cost}（元）`).join('\n') }, `最省钱的是大客车 ${bp.x} 辆、小客车 ${bp.y} 辆，要 ${mn} 元`, `答：最少要花 ${mn} 元。`],
        hint: '每种车每人合多少钱？',
      };
    },
  },
];

export default [...MUL, ...DIV, ...OPT];
