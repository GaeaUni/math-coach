// 四年级上册提高题（一）：大数的认识、公顷和平方千米、角的度量、平行四边形和梯形、条形统计图
// 单元名和 g4.js 一字不差；id 用 g4a-x-…；level 2 提高、3 拓展。
import { fig, fix, readInt, vAdd, vSub } from '../js/lib.js';

// ===== 小工具 =====
const uniq = (a) => [...new Set(a)];
/** 选择题：答案 + 干扰项（去重、去掉和答案相同的），取 n 个打乱 */
function choice(r, value, wrongs, n = 4) {
  value = String(value);
  const ws = uniq(wrongs.map(String)).filter((w) => w !== value);
  return { kind: 'choice', options: r.shuffle([value, ...r.sample(ws, n - 1)]), value };
}
/** 选项固定（不抽样，只打乱） */
const pickOne = (r, value, options) => ({ kind: 'choice', options: r.shuffle(options.slice()), value });
function num(value, unit, label) {
  const a = { kind: 'num', value: Number.isInteger(value) ? value : fix(value) };
  if (unit) a.unit = unit;
  if (label) a.label = label;
  return a;
}
const sum = (a) => a.reduce((x, y) => x + y, 0);
const C2 = (n) => (n * (n - 1)) / 2;
const cmp = (a, b) => (a > b ? '>' : a < b ? '<' : '=');
/** 大数分级显示：305000000 → 3|0500|0000 */
function seg4(n) {
  const s = String(n), parts = [];
  for (let i = s.length; i > 0; i -= 4) parts.unshift(s.slice(Math.max(0, i - 4), i));
  return parts.join('|');
}
const PLACE = ['个', '十', '百', '千', '万', '十万', '百万', '千万', '亿', '十亿', '百亿', '千亿'];
const UNIT = ['一', '十', '百', '千', '万', '十万', '百万', '千万', '亿', '十亿', '百亿', '千亿'];
const CN = '零一二三四五六七八九十';
const cnD = (n) => (n <= 10 ? CN[n] : '十' + CN[n - 10]);
const zeroCount = (n) => (readInt(n).match(/零/g) || []).length;
const readZ = (c) => (c === 0 ? '一个零也不读' : `读了 ${c} 个零`);
/** 从 0..n-1 里取 k 个的所有组合 */
function combos(n, k, start = 0, acc = [], out = []) {
  if (acc.length === k) { out.push(acc.slice()); return out; }
  for (let i = start; i < n; i++) { acc.push(i); combos(n, k, i + 1, acc, out); acc.pop(); }
  return out;
}
const levelsText = (N) => (N <= 8 ? `${cnD(N)}位数分两级：万级 ${N - 4} 位，个级 4 位` : `${cnD(N)}位数分三级：亿级 ${N - 8} 位，万级 4 位，个级 4 位`);

// ===== 配图小工具（角度按数学习惯：0° 朝右、逆时针为正，y 轴向下画） =====
const C = fig.colors;
const pt = (cx, cy, deg, rad) => [cx + rad * Math.cos((deg * Math.PI) / 180), cy - rad * Math.sin((deg * Math.PI) / 180)];
const ln = (a, b, { color = C.line, w = 3, dash = '' } = {}) => `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
function arc(cx, cy, a1, a2, rad, color = C.acc) {
  const [x1, y1] = pt(cx, cy, a1, rad), [x2, y2] = pt(cx, cy, a2, rad);
  return `<path d="M${x1.toFixed(1)},${y1.toFixed(1)} A${rad},${rad} 0 ${a2 - a1 > 180 ? 1 : 0},0 ${x2.toFixed(1)},${y2.toFixed(1)}" fill="none" stroke="${color}" stroke-width="2"/>`;
}
const dot = (p, rad = 3.5) => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${rad}" fill="${C.line}"/>`;
const poly = (ps, fill, { stroke = C.line, w = 2.5, dash = '' } = {}) => `<polygon points="${ps.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;

// ---------- 大数的认识：用到的计算 ----------
/** k 个 0 和非 0 数字 nz 组成 N 位数，正好读出 c 个零的最大 / 最小数（枚举 0 的位置） */
function cardZeroBest(N, nz, k, wantMax, c) {
  const sorted = nz.slice().sort((a, b) => (wantMax ? b - a : a - b));
  let best = null;
  for (const zp of combos(N - 1, k)) {
    const zs = new Set(zp.map((i) => i + 1));
    let j = 0; const ds = [];
    for (let i = 0; i < N; i++) ds.push(zs.has(i) ? 0 : sorted[j++]);
    const v = Number(ds.join(''));
    if (zeroCount(v) !== c) continue;
    if (best === null || (wantMax ? v > best : v < best)) best = v;
  }
  return best;
}
/** 近似数是 K 万：前缀 P（万位及以上）+ 千位 + 后三位。cards 为 null 时表示各位数字都不同 */
function approxTry(P, K, cards, wantMax) {
  const s = String(P);
  let rem;
  if (cards) {
    rem = cards.slice();
    for (const ch of s) { const i = rem.indexOf(+ch); if (i < 0) return { fail: `卡片凑不出 ${P}` }; rem.splice(i, 1); }
  } else {
    if (new Set(s).size !== s.length) return { fail: `${P} 里有重复的数字` };
    rem = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => !s.includes(String(d)));
  }
  const av = rem.filter((d) => (P === K ? d <= 4 : d >= 5));
  if (!av.length) return { fail: `剩下的卡片里没有 ${P === K ? '0~4' : '5~9'}，千位放不了` };
  const d = wantMax ? Math.max(...av) : Math.min(...av);
  rem.splice(rem.indexOf(d), 1);
  rem.sort((a, b) => (wantMax ? b - a : a - b));
  const tail = rem.slice(0, 3);
  return { P, d, tail, v: Number(s + d + tail.join('')) };
}
/** 含一个 □ 的数：最小值（□ 填 0，最高位填 1）和最大值（□ 填 9） */
function boxRange(s) {
  const lead = s[0] === '□';
  return { mn: Number(s.replace('□', lead ? '1' : '0')), mx: Number(s.replace('□', '9')), lo: lead ? 1 : 0 };
}

const BIG = [
  {
    id: 'g4a-x-card-zero', grade: 4, term: 1, unit: '大数的认识', name: '卡片组数：读几个零',
    tip: '每级末尾的 0 不读；0 在一级的中间或开头才读，连着的几个 0 只读一个零', level: 2,
    gen(r) {
      const conds = [[false, 0], [true, 1], [false, 1], [true, 2], [false, 2]];
      const o = r.until(() => {
        const N = r.int(6, 9), k = r.int(2, Math.min(4, N - 3));
        const nz = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], N - k);
        const [big, c] = r.pick(conds);
        const best = cardZeroBest(N, nz, k, big, c);
        const desc = nz.slice().sort((a, b) => b - a), asc = nz.slice().sort((a, b) => a - b);
        const naive = Number(big ? desc.join('') + '0'.repeat(k) : asc[0] + '0'.repeat(k) + asc.slice(1).join(''));
        return { N, k, nz, big, c, best, naive };
      }, (o) => o.best !== null && o.best !== o.naive);
      const { N, k, nz, big, c, best, naive } = o;
      const cards = r.shuffle([...Array(k).fill(0), ...nz]);
      const dx = big ? '大' : '小';
      const cond = ['一个零也不读', '只读一个零', '正好读出两个零'][c];
      const how = [
        '要一个零也不读：每个 0 都得放在某一级的末尾（万级末尾或个级末尾）',
        '要只读一个零：只能有一处 0 在级的中间或开头（几个 0 连在一起也只读一个），别的 0 放到级的末尾',
        '要读两个零：要有两处 0 在级的中间或开头，而且这两处要分开（中间隔着别的数字或分在两级里）',
      ][c];
      return {
        q: `用 ${cards.join('、')} 这 ${N} 张数字卡片组成${cnD(N)}位数（每张都要用上）。读的时候${cond}的数里，最${dx}的是 {0}`,
        answer: [num(best)],
        steps: [
          '读大数：每级末尾的 0 都不读；其他地方的一个 0 或连续几个 0，只读一个「零」',
          `只看大小，最${dx}的是 ${naive}（${seg4(naive)}），读作「${readInt(naive)}」，${readZ(zeroCount(naive))}，不合要求`,
          `${levelsText(N)}。${how}`,
          `在符合要求的排法里，从最高位起每一位都放尽量${dx}的数字，得到 ${best}（${seg4(best)}）`,
          `读作「${readInt(best)}」，${c === 0 ? '一个零也不读' : `正好读 ${c} 个零`}。所以最${dx}的是 ${best}`,
        ],
        hint: '先分级，想一想 0 放在哪里不读',
      };
    },
  },
  {
    id: 'g4a-x-approx-make', grade: 4, term: 1, unit: '大数的认识', name: '组数凑近似数',
    tip: '约是 50 万的数可能是 50□□□□（千位 0~4），也可能是 49□□□□（千位 5~9）', level: 3,
    gen(r) {
      const useCards = r.chance(0.55);
      const o = r.until(() => {
        const N = r.pick([6, 6, 7]);
        const K = N === 6 ? (r.chance(0.5) ? r.int(2, 9) * 10 : r.int(21, 99)) : (r.chance(0.5) ? r.int(2, 9) * 100 : r.int(201, 999));
        let cards = null;
        if (useCards) cards = String(r.int(K * 1e4 - 5000, K * 1e4 + 4999)).split('').map(Number);
        let mx = approxTry(K, K, cards, true), mxFail = '';
        if (mx.fail) { mxFail = mx.fail; mx = approxTry(K - 1, K, cards, true); }
        let mn = approxTry(K - 1, K, cards, false), mnFail = '';
        if (mn.fail) { mnFail = mn.fail; mn = approxTry(K, K, cards, false); }
        return { N, K, cards, mx, mn, mxFail, mnFail };
      }, (o) => !o.mx.fail && !o.mn.fail && o.mx.v !== o.mn.v);
      const { N, K, cards, mx, mn, mxFail, mnFail } = o;
      const L = N - 4, src = cards ? '剩下的卡片里' : '没用过的数字里';
      const line = (x, wantMax, fail) => {
        const first = wantMax ? K : K - 1, other = wantMax ? K - 1 : K, dx = wantMax ? '大' : '小';
        const range = x.P === K ? '0~4' : '5~9';
        const head = fail ? `前 ${L} 位先试${dx}一些的 ${first}，不行（${fail}），只能用 ${other}` : `前 ${L} 位先试${dx}一些的 ${first}，可以`;
        return `最${dx}：${head}；千位要 ${range}，挑${src}最${dx}的 ${x.d}；后三位${cards ? '用剩下的卡片' : `挑最${dx}的三个没用过的数字`}从${dx}到${wantMax ? '小' : '大'}排：${x.v}`;
      };
      const q = cards
        ? `用 ${r.shuffle(cards).join('、')} 这 ${N} 张数字卡片组成一个${cnD(N)}位数（每张都要用上），使它省略万位后面的尾数约是 ${K} 万。这样的数最大是 {0}，最小是 {1}`
        : `一个${cnD(N)}位数，各个数位上的数字都不相同，省略万位后面的尾数约是 ${K} 万。这个数最大是 {0}，最小是 {1}`;
      return {
        q, answer: [num(mx.v, '', '最大'), num(mn.v, '', '最小')],
        steps: [
          `约是 ${K} 万的数在 ${K * 1e4 - 5000} 到 ${K * 1e4 + 4999} 之间：「四舍」来的是 ${K}□□□□（千位 0~4），「五入」来的是 ${K - 1}□□□□（千位 5~9）`,
          line(mx, true, mxFail),
          line(mn, false, mnFail),
          `所以最大是 ${mx.v}，最小是 ${mn.v}`,
        ],
        hint: '分「四舍」和「五入」两种情况想',
      };
    },
  },
  {
    id: 'g4a-x-unit-count', grade: 4, term: 1, unit: '大数的认识', name: '几个计数单位',
    tip: '相邻计数单位的进率是十；隔几个数位就乘几个 10；加减一个计数单位时注意连续进位、退位', level: 2,
    gen(r) {
      const f = r.int(0, 4);
      if (f === 0) {
        const i = r.pick([8, 8, 7, 6]), j = r.int(Math.max(3, i - 5), i - 1), k = r.chance(0.3) ? 1 : r.int(2, 30), m = 10 ** (i - j);
        return {
          q: `${k} 个${UNIT[i]}是 {0} 个${UNIT[j]}`, answer: [num(k * m)],
          steps: [`从${UNIT[j]}到${UNIT[i]}隔了 ${i - j} 个数位，每隔一位进率是 10`, `1 个${UNIT[i]} = ${m} 个${UNIT[j]}`, `${k} 个${UNIT[i]}是 ${k} × ${m} = ${k * m} 个${UNIT[j]}`],
          hint: `${UNIT[i]}和${UNIT[j]}之间隔了几个数位？`,
        };
      }
      if (f === 1) {
        const t = r.pick([4, 8]), j = t === 8 ? r.int(4, 7) : r.pick([3, 5, 6, 7]);
        const y = t === 8 ? r.int(2, 40) : r.int(12, 900), T = UNIT[t];
        if (j < t) {
          const m = 10 ** (t - j), x = y * m;
          return {
            q: `${x} 个${UNIT[j]}是 {0} ${T}`, answer: [num(y, T)],
            steps: [`1 ${T} = ${m} 个${UNIT[j]}`, `${x} 个${UNIT[j]}里有几个 ${m}，就是几${T}`, `${x} ÷ ${m} = ${y}，所以是 ${y}${T}`],
            hint: `1 ${T}里有几个${UNIT[j]}？`,
          };
        }
        const m = 10 ** (j - t), x = r.int(12, 99), v = x * m;
        return {
          q: `${x} 个${UNIT[j]}是 {0} ${T}`, answer: [num(v, T)],
          steps: [`1 个${UNIT[j]} = ${m} ${T}`, `${x} 个${UNIT[j]} = ${x} × ${m} = ${v} ${T}`, `也可以想：${x} 个${UNIT[j]}是 ${x * 10 ** j}，改写成用「${T}」作单位是 ${v}${T}`],
          hint: `1 个${UNIT[j]}是几${T}？`,
        };
      }
      if (f === 2) {
        const p = r.int(1, 6), t = r.int(Math.max(2, 5 - p), Math.min(4, 9 - p)), more = r.bool();
        const unitVal = 10 ** p, tail = r.bool() ? 0 : r.int(1, unitVal - 1);
        let n, res;
        if (more) {
          const M = r.int(1, t + p === 9 ? 4 : 9);
          n = (M * 10 ** t - 1) * unitVal + tail;
          res = n + unitVal;
        } else {
          const hiM = Math.min(99, Math.floor(4e9 / 10 ** (t + p)));
          const M = r.int(hiM >= 10 ? 10 : 1, hiM);
          n = M * 10 ** (t + p) + tail;
          res = n - unitVal;
        }
        return {
          q: `比 ${n} ${more ? '多' : '少'} 1 个${UNIT[p]}的数是 {0}`, answer: [num(res)],
          steps: [`1 个${UNIT[p]}是 ${unitVal}，${more ? '多' : '少'} 1 个${UNIT[p]}就是${more ? '加上' : '减去'} ${unitVal}`, more ? vAdd(n, unitVal) : vSub(n, unitVal), more ? `${PLACE[p]}位加 1 满十，要连着向前进位` : `${PLACE[p]}位上是 0，不够减，要从前面一位一位地退位`, `结果是 ${res}（分级看：${seg4(res)}）`],
          hint: `在${PLACE[p]}位上${more ? '加' : '减'} 1，看看会不会连着进位（退位）`,
        };
      }
      if (f === 3) {
        const a = r.int(6, 10), g = r.pick(['big-small', 'small-big', 'span']);
        if (g === 'span') {
          const mx = 10 ** a - 1, mn = 10 ** (a - 1);
          return {
            q: `最大的${cnD(a)}位数比最小的${cnD(a)}位数多 {0}`, answer: [num(mx - mn)],
            steps: [`最大的${cnD(a)}位数是 ${mx}（每位都是 9）`, `最小的${cnD(a)}位数是 ${mn}（最高位是 1，后面都是 0）`, `${mx} - ${mn} = ${mx - mn}`],
            hint: '先把这两个数写出来',
          };
        }
        const b = r.int(Math.max(5, a - 2), a - 1);
        const mn = 10 ** (a - 1), mx = 10 ** b - 1;
        return {
          q: `最小的${cnD(a)}位数比最大的${cnD(b)}位数多 {0}`, answer: [num(mn - mx)],
          steps: [`最小的${cnD(a)}位数是 ${mn}`, `最大的${cnD(b)}位数是 ${mx}`, `${mn} - ${mx} = ${mn - mx}`, a - b === 1 ? '相邻位数的最大数加 1 就是下一个位数的最小数' : `可以先想：${mx} 再加 1 是 ${mx + 1}，${mn} 比 ${mx + 1} 多 ${mn - mx - 1}，再加 1`],
          hint: '先把这两个数写出来',
        };
      }
      const p = r.int(3, 7), q2 = r.until(() => r.int(11, 9999), (x) => x % 10 !== 0 && x * 10 ** p < 1e11), n = q2 * 10 ** p;
      return {
        q: `${n} 里面有 {0} 个${UNIT[p]}`, answer: [num(q2)],
        steps: [`${UNIT[p]}是${PLACE[p]}位的计数单位，${PLACE[p]}位后面还有 ${p} 位，都是 0`, `把 ${n} 末尾的 ${p} 个 0 去掉，剩下 ${q2}`, `所以 ${n} = ${q2} 个${UNIT[p]}`],
        hint: `${UNIT[p]}后面有几个 0？`,
      };
    },
  },
  {
    id: 'g4a-x-compose-carry', grade: 4, term: 1, unit: '大数的认识', name: '满十进一的组成',
    tip: '几十个某单位不能直接写在那一位上：先把每部分算成数，再相加', level: 2,
    gen(r) {
      const o = r.until(() => {
        const k = r.int(2, 3), ps = r.sample([3, 4, 5, 6, 7, 8], k).sort((a, b) => b - a);
        const cs = ps.map(() => (r.chance(0.65) ? r.int(10, 99) : r.int(1, 9)));
        return { ps, cs, n: sum(ps.map((p, i) => cs[i] * 10 ** p)) };
      }, (o) => o.ps.some((p, i) => i > 0 && o.cs[i] * 10 ** p >= 10 ** o.ps[i - 1]));
      const { ps, cs, n } = o;
      const parts = ps.map((p, i) => cs[i] * 10 ** p);
      const desc = ps.map((p, i) => `${cs[i]} 个${UNIT[p]}`).join('、');
      const wan = n % 1e4 === 0 && r.chance(0.35);
      const spill = ps.findIndex((p, i) => i > 0 && cs[i] * 10 ** p >= 10 ** ps[i - 1]);
      return {
        q: wan ? `由 ${desc}组成的数，改写成用「万」作单位是 {0}` : `由 ${desc}组成的数是 {0}`,
        answer: [wan ? num(n / 1e4, '万') : num(n)],
        steps: [
          ...ps.map((p, i) => `${cs[i]} 个${UNIT[p]}是 ${parts[i]}`),
          parts.length === 2 ? vAdd(parts[0], parts[1]) : `${parts.join(' + ')} = ${n}`,
          `注意：${cs[spill]} 个${UNIT[ps[spill]]}已经满十，要往前一位进，不能直接写在${PLACE[ps[spill]]}位上`,
          wan ? `${n} 去掉末尾四个 0，写上「万」：${n / 1e4}万` : `这个数是 ${n}（分级看：${seg4(n)}）`,
        ],
        hint: '先把每一部分写成数，再加起来',
      };
    },
  },
  {
    id: 'g4a-x-box-both', grade: 4, term: 1, unit: '大数的认识', name: '两边都有 □ 比大小',
    tip: '左边最小的都比右边最大的大，才能确定左边大；大小会随 □ 变，就不能确定', level: 2,
    gen(r) {
      const want = r.pick(['L', 'R', 'U']), diffLen = want !== 'U' && r.chance(0.2);
      const o = r.until(() => {
        const N = r.int(6, 9);
        const digs = (len) => Array.from({ length: len }, () => r.int(0, 9));
        let sa, sb;
        if (diffLen) {
          const A = [r.int(1, 9), ...digs(N - 1)], B = [r.int(1, 9), ...digs(N - 2)];
          const ia = r.int(0, 5), ib = r.int(0, Math.min(B.length - 1, 5));
          sa = A.map((d, i) => (i === ia ? '□' : d)).join(''); sb = B.map((d, i) => (i === ib ? '□' : d)).join('');
          if (r.bool()) [sa, sb] = [sb, sa];
        } else {
          // X 在第 k 位是 □，Y 在第 k 位是数字、□ 在后面；前 k 位相同
          const k = r.int(want === 'U' ? 0 : 1, N - 3), xBig = r.bool();
          const pre = [r.int(1, 9), ...digs(k)].slice(0, k);
          const yd = want === 'U' ? r.int(k === 0 ? 1 : 0, 9) : xBig ? 0 : 9;
          const X = [...pre, '□', ...digs(N - k - 1)], Y = [...pre, yd, ...digs(N - k - 1)];
          Y[r.int(k + 1, Math.min(N - 1, k + 3))] = '□';
          [sa, sb] = (want === 'L' ? xBig : want === 'R' ? !xBig : r.bool()) ? [X.join(''), Y.join('')] : [Y.join(''), X.join('')];
        }
        const a = boxRange(sa), b = boxRange(sb);
        const rel = a.mn > b.mx ? 'L' : a.mx < b.mn ? 'R' : 'U';
        return { sa, sb, a, b, rel };
      }, (o) => {
        if (o.rel !== want || o.sa === o.sb) return false;
        if (o.sa.length !== o.sb.length) return true;
        const i0 = [...o.sa].findIndex((ch, i) => ch !== o.sb[i]);
        return o.sa[i0] === '□' || o.sb[i0] === '□'; // 第一个不同的数位上有 □，才要动脑筋
      });
      const { sa, sb, a, b, rel } = o;
      const ans = { L: '左边的数大', R: '右边的数大', U: '不能确定' }[rel];
      const st = ['□ 里可以填 0~9 中的任意一个数字（最高位上不能填 0）'];
      if (sa.length !== sb.length) {
        st.push(`左边是${cnD(sa.length)}位数，右边是${cnD(sb.length)}位数`, `位数多的数大，不管 □ 填几都一样，所以${ans}`);
      } else {
        st.push(`左边：□ 填 ${a.lo} 时最小，是 ${a.mn}；填 9 时最大，是 ${a.mx}`, `右边：□ 填 ${b.lo} 时最小，是 ${b.mn}；填 9 时最大，是 ${b.mx}`);
        if (rel === 'L') st.push(`左边最小的 ${a.mn} 也比右边最大的 ${b.mx} 大，所以不管 □ 填几，都是左边的数大`);
        else if (rel === 'R') st.push(`左边最大的 ${a.mx} 也比右边最小的 ${b.mn} 小，所以不管 □ 填几，都是右边的数大`);
        else st.push(`左边取最大、右边取最小：${a.mx} ${cmp(a.mx, b.mn)} ${b.mn}；左边取最小、右边取最大：${a.mn} ${cmp(a.mn, b.mx)} ${b.mx}`, '□ 填的数不同，大小关系就会变，所以不能确定');
      }
      return {
        q: `${sa} 和 ${sb}（□ 里可以填任意数字），哪个数大？{0}`,
        answer: [pickOne(r, ans, ['左边的数大', '右边的数大', '不能确定'])],
        steps: st,
        hint: '分别想一想左边、右边最大和最小是多少',
      };
    },
  },
];

// ---------- 大数的认识（续） ----------
/** 没用过的数字（掩码 used）里取 p 个不同数字，和能不能正好是 s */
function canMake(used, p, s) {
  const dp = Array.from({ length: p + 1 }, () => new Uint8Array(Math.max(s + 1, 1)));
  if (s < 0) return false;
  dp[0][0] = 1;
  for (let d = 0; d <= 9; d++) {
    if (used & (1 << d)) continue;
    for (let k = p; k >= 1; k--) for (let t = s; t >= d; t--) if (dp[k - 1][t - d]) dp[k][t] = 1;
  }
  return !!dp[p][s];
}
/** 数字和是 S 的最大 / 最小 N 位数；distinct 时各位数字不同。返回每一位的选择和被跳过的候选 */
function digitSumBest(N, S, wantMax, distinct) {
  const ds = [], skips = [];
  let rem = S, used = 0;
  for (let i = 0; i < N; i++) {
    const left = N - 1 - i, lo = i === 0 ? 1 : 0;
    const cand = wantMax ? [9, 8, 7, 6, 5, 4, 3, 2, 1, 0].filter((d) => d >= lo) : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => d >= lo);
    let pick = null;
    const fails = [];
    for (const d of cand) {
      if (distinct && used & (1 << d)) continue;
      if (d > rem) continue;
      const ok = distinct ? canMake(used | (1 << d), left, rem - d) : rem - d <= 9 * left;
      if (ok) { pick = d; break; }
      fails.push(d);
    }
    if (pick === null) return null;
    skips.push(fails.length ? fails[fails.length - 1] : null); // 最接近所选数字的那个不行的候选
    ds.push(pick); rem -= pick; used |= 1 << pick;
  }
  return { v: Number(ds.join('')), ds, skips };
}
/** 用不同的写法写大数：数字、x亿y万、z万、读法 */
function bigForms(v) {
  const f = [String(v), readInt(v)];
  if (v % 1e4 === 0) {
    f.push(`${v / 1e4}万`);
    if (v >= 1e8) { const a = Math.floor(v / 1e8), b = (v / 1e4) % 1e4; f.push(b ? `${a}亿${b}万` : `${a}亿`); }
  }
  return f;
}

BIG.push(
  {
    id: 'g4a-x-digit-sum', grade: 4, term: 1, unit: '大数的认识', name: '按数字和写最大最小数',
    tip: '要最大，从最高位起放尽量大的数字；要最小，最高位尽量小、大数字放到低位；还要给后面的数位留够', level: 2,
    gen(r) {
      const distinct = r.chance(0.55), wantMax = r.bool();
      const o = r.until(() => {
        const N = distinct ? r.int(6, 8) : r.int(6, 9);
        const lo = distinct ? (N * (N - 1)) / 2 + 1 : 8, hi = distinct ? sum([9, 8, 7, 6, 5, 4, 3, 2, 1, 0].slice(0, N)) - 2 : 9 * N - 8;
        const S = r.int(lo, hi);
        return { N, S, res: digitSumBest(N, S, wantMax, distinct) };
      }, (o) => o.res);
      const { N, S, res } = o;
      const dx = wantMax ? '大' : '小';
      const st = [];
      if (!distinct && wantMax) {
        const nz = res.ds.filter((d) => d > 0);
        st.push('要最大：从最高位起，每一位都放尽量大的数字（最大放 9）', `${nz.join(' + ')} = ${S}，前 ${nz.length} 位依次放 ${nz.join('、')}`);
        if (nz.length < N) st.push('数字和已经用完，后面的数位都放 0');
        st.push(`最大的是 ${res.v}`);
      } else if (!distinct) {
        const lead = res.ds[0], rest = S - lead, nines = Math.floor(rest / 9), rr = rest % 9;
        st.push('要最小：最高位要尽量小，大的数字尽量往低位放');
        st.push(lead === 1 ? `最高位放 1，剩下的 ${rest} 分给后面 ${N - 1} 位` : `后面 ${N - 1} 位最多凑 ${N - 1} × 9 = ${9 * (N - 1)}，所以最高位至少是 ${S} - ${9 * (N - 1)} = ${lead}`);
        st.push(nines === 0 ? `剩下的 ${rest} 不超过 9，整个放在个位上，中间的数位都放 0` : `从个位起往前放 9：${rest} = ${[...Array(nines).fill(9), ...(rr ? [rr] : [])].join(' + ')}，放 ${nines} 个 9${rr ? `，再往前一位放 ${rr}` : ''}${res.ds.includes(0) ? '，中间的数位放 0' : ''}`);
        st.push(`检查：${res.ds.join(' + ')} = ${S}。最小的是 ${res.v}`);
      } else {
        st.push(`要最${dx}：从最高位起，每一位放尽量${dx}的数字，但数字不能重复，还要让后面的数位正好凑出剩下的和`);
        let rem = S, used = 0, shown = 0;
        for (let i = 0; i < N && shown < 3; i++) {
          const d = res.ds[i], bad = res.skips[i], left = N - 1 - i;
          if (bad !== null && left === 1) {
            const need = rem - bad;
            st.push(`${PLACE[1]}位：放 ${bad} 的话，个位要放 ${need}，${need > 9 ? '一位上放不下' : `可 ${need} 已经用过了`}。所以放 ${d}`);
            shown++;
          } else if (bad !== null && left > 1) {
            const pool = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => !(used & (1 << x)) && x !== bad);
            const need = rem - bad, pp = wantMax ? pool.slice(0, left) : pool.slice(-left), best = sum(pp);
            const why = wantMax && need < best ? `可后面 ${left} 位数字各不相同，最少也要 ${pp.join('+')} = ${best}` : !wantMax && need > best ? `可后面 ${left} 位数字各不相同，最多只能凑 ${pp.join('+')} = ${best}` : `后面 ${left} 位用没用过的数字凑不出来`;
            st.push(`${PLACE[N - 1 - i]}位：放 ${bad} 的话，后面还要凑 ${need}，${why}，${wantMax ? '更大的也不行' : '更小的也不行'}。所以放 ${d}`);
            shown++;
          }
          rem -= d; used |= 1 << d;
        }
        st.push(`依次放好：${res.ds.join('、')}，检查 ${res.ds.join(' + ')} = ${S}，数字都不同`, `最${dx}的是 ${res.v}`);
      }
      return {
        q: `各个数位上的数字之和是 ${S}${distinct ? '，而且各个数位上的数字都不相同' : ' '}的${cnD(N)}位数中，最${dx}的是 {0}`,
        answer: [num(res.v)],
        steps: st,
        hint: wantMax ? '大数字放在高位' : '最高位最小能放几？',
      };
    },
  },
  {
    id: 'g4a-x-place-change', grade: 4, term: 1, unit: '大数的认识', name: '改数位上的数，差多少',
    tip: '同一个数字在不同数位上表示的数不同：相隔几位，就差几个 10 倍', level: 2,
    gen(r) {
      const f = r.int(0, 3);
      const N = r.int(6, 9);
      if (f <= 1) {
        const d = r.int(1, 9);
        const [p1, p2] = r.until(() => [r.int(2, N - 1), r.int(0, N - 3)], ([a, b]) => a - b >= 2);
        const ds = Array.from({ length: N }, (_, i) => { const p = N - 1 - i; if (p === p1 || p === p2) return d; return r.until(() => r.int(i === 0 ? 1 : 0, 9), (x) => x !== d); });
        const n = Number(ds.join('')), v1 = d * 10 ** p1, v2 = d * 10 ** p2, k = 10 ** (p1 - p2);
        const head = [`左边的 ${d} 在${PLACE[p1]}位上，表示 ${d} 个${UNIT[p1]}，是 ${v1}`, `右边的 ${d} 在${PLACE[p2]}位上，表示 ${d} 个${UNIT[p2]}，是 ${v2}`];
        if (f === 0) return {
          q: `${n} 中，左边的 ${d} 表示的数是右边的 ${d} 表示的数的 {0} 倍`, answer: [num(k)],
          steps: [...head, `两个数位相隔 ${p1 - p2} 位，每隔一位是 10 倍`, `${v1} ÷ ${v2} = ${k}，是 ${k} 倍`], hint: '两个 ' + d + ' 各在什么数位上？',
        };
        return {
          q: `${n} 中，左边的 ${d} 表示的数比右边的 ${d} 表示的数多 {0}`, answer: [num(v1 - v2)],
          steps: [...head, `${v1} - ${v2} = ${v1 - v2}`], hint: '先写出两个 ' + d + ' 各表示多少',
        };
      }
      if (f === 2) {
        const [pa, pb] = r.sample([0, 1, 2, 3, 4, 5, 6, 7, 8].filter((p) => p < N - 1), 2).sort((a, b) => b - a);
        const ds = [r.int(1, 9), ...Array.from({ length: N - 1 }, () => r.int(0, 9))];
        const n = Number(ds.join('')), a = ds[N - 1 - pa], b = ds[N - 1 - pb];
        const a2 = r.until(() => r.int(0, 9), (x) => x !== a), b2 = r.until(() => r.int(0, 9), (x) => x !== b);
        const da = (a2 - a) * 10 ** pa, db = (b2 - b) * 10 ** pb, tot = da + db, n2 = n + tot;
        const part = (p, x, y, dv) => `${PLACE[p]}位上 ${x} 改成 ${y}：${y > x ? '多' : '少'}了 ${Math.abs(y - x)} 个${UNIT[p]}，是 ${Math.abs(dv)}`;
        return {
          q: `把 ${n} ${PLACE[pa]}位上的 ${a} 改成 ${a2}，${PLACE[pb]}位上的 ${b} 改成 ${b2}，得到的数比原来{0}了 {1}`,
          answer: [pickOne(r, tot > 0 ? '增加' : '减少', ['增加', '减少']), num(Math.abs(tot))],
          steps: [part(pa, a, a2, da), part(pb, b, b2, db), da * db > 0 ? `两处都${da > 0 ? '变多' : '变少'}，合起来${da > 0 ? '增加' : '减少'}了 ${Math.abs(da)} + ${Math.abs(db)} = ${Math.abs(tot)}` : `一多一少：${Math.max(Math.abs(da), Math.abs(db))} - ${Math.min(Math.abs(da), Math.abs(db))} = ${Math.abs(tot)}，${tot > 0 ? '增加' : '减少'}的多`, `检查：新数是 ${n2}，和 ${n} 相差 ${Math.abs(tot)}`],
          hint: '高位上的变化影响大',
        };
      }
      const [pa, pb] = r.until(() => r.sample([0, 1, 2, 3, 4, 5, 6, 7, 8].filter((p) => p < N - 1), 2).sort((a, b) => b - a), ([x, y]) => x - y >= 1);
      const ds = r.until(() => [r.int(1, 9), ...Array.from({ length: N - 1 }, () => r.int(0, 9))], (t) => t[N - 1 - pa] !== t[N - 1 - pb]);
      const n = Number(ds.join('')), a = ds[N - 1 - pa], b = ds[N - 1 - pb];
      const t = ds.slice(); t[N - 1 - pa] = b; t[N - 1 - pb] = a;
      const n2 = Number(t.join('')), diff = n2 - n, gap = 10 ** pa - 10 ** pb;
      return {
        q: `把 ${n} ${PLACE[pa]}位上的数和${PLACE[pb]}位上的数交换位置，得到的数比原来{0}了 {1}`,
        answer: [pickOne(r, diff > 0 ? '增加' : '减少', ['增加', '减少']), num(Math.abs(diff))],
        steps: [`${PLACE[pa]}位上是 ${a}，${PLACE[pb]}位上是 ${b}；高位上换成了${b > a ? '更大' : '更小'}的数，所以${diff > 0 ? '增加' : '减少'}了`, `交换后是 ${n2}`, diff > 0 ? vSub(n2, n) : vSub(n, n2), `也可以这样想：两个数字相差 ${Math.abs(a - b)}，变化量 = ${Math.abs(a - b)} × (${10 ** pa} - ${10 ** pb}) = ${Math.abs(a - b)} × ${gap} = ${Math.abs(diff)}`],
        hint: '高位上的数变大了还是变小了？',
      };
    },
  },
  {
    id: 'g4a-x-nearest', grade: 4, term: 1, unit: '大数的认识', name: '不同写法的大数比较',
    tip: '先统一写法（都化成用「万」作单位），再比大小或算相差多少', level: 2,
    gen(r) {
      const f = r.pick(['near', 'near', 'max', 'min']);
      const K = r.int(1, 9) + (r.chance(0.2) ? r.int(1, 9) * 10 : 0);
      const o = r.until(() => {
        const ds = r.sample([1, 2, 5, 8, 10, 20, 30, 50, 80, 100, 200, 500, 1000], 4).map((d) => d * (r.bool() ? 1 : -1));
        const vs = ds.map((d) => (K * 1e4 + d) * 1e4);
        const opts = vs.map((v) => r.pick(bigForms(v)));
        return { ds, vs, opts };
      }, (o) => new Set(o.opts).size === 4 && new Set(o.ds.map(Math.abs)).size === 4 && o.opts.filter((s) => /万/.test(s)).length >= 2);
      const { ds, vs, opts } = o;
      let idx;
      if (f === 'near') idx = ds.map(Math.abs).indexOf(Math.min(...ds.map(Math.abs)));
      else idx = vs.indexOf(f === 'max' ? Math.max(...vs) : Math.min(...vs));
      const conv = opts.map((s, i) => `${s === `${vs[i] / 1e4}万` ? `${s}（本来就是用「万」作单位）` : `${s} = ${vs[i] / 1e4}万`}${f === 'near' ? `，和 ${K}亿（${K * 1e4}万）相差 ${Math.abs(ds[i])}万` : ''}`);
      return {
        q: f === 'near' ? `下面的数中，最接近 ${K} 亿的是 {0}` : `下面的数中，最${f === 'max' ? '大' : '小'}的是 {0}`,
        answer: [pickOne(r, opts[idx], opts)],
        steps: [`写法不一样，先都化成用「万」作单位的数（1 亿 = 10000 万）`, ...conv, f === 'near' ? `相差最少的是 ${opts[idx]}` : `比一比，最${f === 'max' ? '大' : '小'}的是 ${opts[idx]}`],
        hint: '1 亿是多少万？',
      };
    },
  },
  {
    id: 'g4a-x-abacus', grade: 4, term: 1, unit: '大数的认识', name: '计数器上拨珠子',
    tip: '按最高位上的珠子数从多到少有序地数，不重复、不遗漏', level: 2,
    gen(r) {
      const k = r.chance(0.4) ? 2 : 3, ps = r.sample([0, 1, 2, 3, 4, 5, 6, 7, 8], k).sort((a, b) => b - a);
      const each = r.bool(), f = r.pick(['count', 'count', 'max', 'min']);
      const b = k === 2 ? r.int(3, 8) : (each || f !== 'count' ? r.int(4, 7) : r.int(3, 6));
      const where = ps.map((p) => PLACE[p] + '位').join('、');
      const head = `在计数器的${where}上一共拨 ${b} 颗珠子（${b} 颗都要用上${each || f !== 'count' ? '，每一位上至少拨 1 颗' : ''}）`;
      const val = (cs) => sum(cs.map((c, i) => c * 10 ** ps[i]));
      if (f === 'count') {
        const lo = each ? 1 : 0;
        const cnt = k === 2 ? b - 2 * lo + 1 : C2(b - 3 * lo + 2);
        const st = k === 2
          ? [`${PLACE[ps[0]]}位上可以拨 ${b - lo} 颗、${b - lo - 1} 颗……${lo} 颗，剩下的都拨在${PLACE[ps[1]]}位上`, `每种拨法得到一个不同的数，一共 ${cnt} 个`]
          : [`按${PLACE[ps[0]]}位上的珠子数有序地数：`, ...Array.from({ length: b - 3 * lo + 1 }, (_, t) => { const h = b - lo * 2 - t, rest = b - h; return `${PLACE[ps[0]]}位 ${h} 颗，剩下 ${rest} 颗分到另外两位：${rest - 2 * lo + 1} 种`; }).slice(0, 3), `一共 ${Array.from({ length: b - 3 * lo + 1 }, (_, t) => t + 1).join(' + ')} = ${cnt}（个）`];
        if (k === 3 && b - 3 * lo + 1 > 3) st.splice(4, 0, '……');
        return { q: `${head}，能表示 {0} 个不同的数`, answer: [num(cnt, '个')], steps: [...st, '有序地数，才不会重复或漏掉'], hint: `先想${PLACE[ps[0]]}位上最多能拨几颗` };
      }
      const cs = f === 'max' ? [b - (k - 1), ...Array(k - 1).fill(1)] : [...Array(k - 1).fill(1), b - (k - 1)];
      const v = val(cs);
      return {
        q: `${head}，能表示的数中最${f === 'max' ? '大' : '小'}的是 {0}`, answer: [num(v)],
        steps: [`每一位至少 1 颗，先在${where}上各拨 1 颗，还剩 ${b - k} 颗`, f === 'max' ? `要最大，剩下的珠子都拨在最高的${PLACE[ps[0]]}位上：${PLACE[ps[0]]}位 ${cs[0]} 颗` : `要最小，剩下的珠子都拨在最低的${PLACE[ps[k - 1]]}位上：${PLACE[ps[k - 1]]}位 ${cs[k - 1]} 颗`, `这个数是 ${v}`],
        hint: f === 'max' ? '珠子拨在高位，数就大' : '珠子拨在低位，数就小',
      };
    },
  },
);

// ---------- 公顷和平方千米 ----------
/** 面积（平方米）的几种写法 */
function areaForms(v) {
  const f = [`${v} 平方米`];
  if (v % 1e4 === 0) f.push(`${v / 1e4} 公顷`);
  if (v % 1e6 === 0) f.push(`${v / 1e6} 平方千米`);
  else if (v % 1e4 === 0 && v > 1e6) f.push(`${Math.floor(v / 1e6)} 平方千米 ${(v / 1e4) % 100} 公顷`);
  return f;
}
/** 长方形地，右边多出一条（长增加） */
function figRectGrow(Ltxt, etxt, wtxt, ratio) {
  const x0 = 56, y0 = 34, Lp = 220, ep = Math.max(40, Math.min(110, 220 * ratio)), H = 120;
  let s = poly([[x0, y0], [x0 + Lp, y0], [x0 + Lp, y0 + H], [x0, y0 + H]], C.fill);
  s += poly([[x0 + Lp, y0], [x0 + Lp + ep, y0], [x0 + Lp + ep, y0 + H], [x0 + Lp, y0 + H]], C.fill2, { dash: '6 4' });
  s += fig.text(x0 + Lp / 2, y0 - 16, Ltxt) + fig.text(x0 + Lp + ep / 2, y0 - 16, etxt, { color: C.acc }) + fig.text(x0 - 8, y0 + H / 2, wtxt, { anchor: 'end' });
  return fig.raw(x0 + Lp + ep + 16, y0 + H + 16, s);
}
/** 正方形地，边长增加：上面一条、右边一条、右上角一个小正方形 */
function figSquareGrow(etxt, ratio) {
  const x0 = 30, y0 = 40, a = 160, e = Math.max(30, Math.min(70, 160 * ratio));
  const R = (x, y, w, h, fill, dash) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, { dash });
  let s = R(x0, y0 + e, a, a, C.fill) + R(x0, y0, a, e, C.fill2, '6 4') + R(x0 + a, y0 + e, e, a, C.fill2, '6 4') + R(x0 + a, y0, e, e, '#ffe3b0', '6 4');
  s += fig.text(x0 + a / 2, y0 + e + a / 2, '原来的地', { size: 15 }) + fig.text(x0 + a / 2, y0 + e + a + 16, '边长 ?', { size: 15 });
  s += fig.text(x0 + a + e / 2, y0 - 14, etxt, { size: 14, color: C.acc });
  return fig.raw(x0 + a + e + 24, y0 + e + a + 30, s);
}

const AREA = [
  {
    id: 'g4a-x-area-sort', grade: 4, term: 1, unit: '公顷和平方千米', name: '不同面积单位比大小',
    tip: '先统一单位再比：1 平方千米 = 100 公顷，1 公顷 = 10000 平方米；别只看数字的大小', level: 2,
    gen(r) {
      const K = r.int(2, 9), wantMax = r.bool();
      const o = r.until(() => {
        const ds = r.sample([...Array.from({ length: 30 }, (_, i) => i - 30), ...Array.from({ length: 30 }, (_, i) => i + 1)], 3);
        const vs = [K * 1e6, ...ds.map((d) => K * 1e6 + d * 1e4 + (r.chance(0.25) ? r.pick([5000, -5000]) : 0))];
        const opts = vs.map((v, i) => (i === 0 ? `${K} 平方千米` : r.pick(areaForms(v).filter((t) => !t.endsWith(' 平方千米')))));
        return { vs, opts };
      }, (o) => new Set(o.opts).size === 4 && new Set(o.vs).size === 4 && o.opts.some((t) => t.endsWith('平方米')));
      const { vs, opts } = o;
      const inM = vs.some((v) => v % 1e4 !== 0), U = inM ? '平方米' : '公顷', k = inM ? 1 : 1e4;
      const best = wantMax ? Math.max(...vs) : Math.min(...vs), idx = vs.indexOf(best);
      return {
        q: `下面的面积中，最${wantMax ? '大' : '小'}的是 {0}`,
        answer: [pickOne(r, opts[idx], opts)],
        steps: [
          `单位不同，先都化成${U}（1 平方千米 = 100 公顷 = 1000000 平方米，1 公顷 = 10000 平方米）`,
          ...opts.map((t, i) => (t === `${vs[i] / k} ${U}` ? `${t}（本来就是${U}）` : `${t} = ${vs[i] / k} ${U}`)),
          `比一比，最${wantMax ? '大' : '小'}的是 ${opts[idx]}`,
        ],
        hint: '数字大的，单位不一定大',
      };
    },
  },
  {
    id: 'g4a-x-area-chain', grade: 4, term: 1, unit: '公顷和平方千米', name: '三级面积单位换算',
    tip: '平方千米 → 公顷乘 100，公顷 → 平方米乘 10000；复名数分开化，再合起来；不够的数位补 0', level: 2,
    gen(r) {
      const f = r.int(0, 4);
      const small = () => r.pick([r.int(1, 9), r.int(10, 99), r.int(100, 999), r.int(1000, 9999), r.int(1, 9) * 1000]);
      if (f === 0) {
        const a = r.int(1, 9), b = r.pick([r.int(1, 9), r.int(10, 99)]), c = small(), N = a * 1e6 + b * 1e4 + c;
        return {
          q: `${N} 平方米 = {0} 平方千米 {1} 公顷 {2} 平方米`, answer: [num(a), num(b), num(c)],
          steps: ['1 平方千米 = 1000000 平方米，1 公顷 = 10000 平方米', `${N} 里面有 ${a} 个 1000000，是 ${a} 平方千米，还剩 ${N - a * 1e6} 平方米`, `${N - a * 1e6} 里面有 ${b} 个 10000，是 ${b} 公顷，还剩 ${c} 平方米`, `所以 ${N} 平方米 = ${a} 平方千米 ${b} 公顷 ${c} 平方米`],
          hint: '先看里面有几个 1000000',
        };
      }
      if (f === 1) {
        const a = r.int(1, 9), b = r.pick([r.int(1, 9), r.int(10, 99)]), N = a * 1e6 + b * 1e4;
        return {
          q: `${a} 平方千米 ${b} 公顷 = {0}`, answer: [num(N, '平方米')],
          steps: [`${a} 平方千米 = ${a * 1e6} 平方米`, `${b} 公顷 = ${b * 1e4} 平方米`, `${a * 1e6} + ${b * 1e4} = ${N}（平方米）`, b < 10 ? `注意：${b} 公顷只有 ${b * 1e4} 平方米，十万位上要写 0` : '两部分都化成平方米再相加'],
          hint: '两部分都先化成平方米',
        };
      }
      if (f === 2) {
        const a = r.int(1, 9), c = small(), N = a * 1e6 + c;
        if (r.bool()) return {
          q: `${a} 平方千米 ${c} 平方米 = {0}`, answer: [num(N, '平方米')],
          steps: [`${a} 平方千米 = ${a * 1e6} 平方米`, `${a * 1e6} + ${c} = ${N}（平方米）`, `${c} 平方米不到 10000 平方米，所以十万位、万位上都要写 0`],
          hint: '1 平方千米是多少平方米？',
        };
        return {
          q: `${a} 平方千米 ${c} 平方米 = {0} 公顷 {1} 平方米`, answer: [num(a * 100), num(c)],
          steps: [`${a} 平方千米 = ${a * 100} 公顷`, `${c} 平方米比 10000 平方米小，不够 1 公顷，留着不变`, `所以是 ${a * 100} 公顷 ${c} 平方米`],
          hint: '平方米够不够 1 公顷？',
        };
      }
      if (f === 3) {
        const g = r.int(0, 3);
        if (g === 0) { const x = r.int(1, 9), y = r.int(1, x * 100 - 1); return { q: `${x} 平方千米 - ${y} 公顷 = {0}`, answer: [num(x * 100 - y, '公顷')], steps: ['单位不同不能直接减，先统一成公顷', `${x} 平方千米 = ${x * 100} 公顷`, `${x * 100} - ${y} = ${x * 100 - y}（公顷）`], hint: '先统一单位' }; }
        if (g === 1) { const x = r.int(1, 20), y = r.pick([1, r.int(2, 99), r.int(100, 9999)]); return { q: `${x} 公顷 - ${y} 平方米 = {0}`, answer: [num(x * 1e4 - y, '平方米')], steps: ['单位不同不能直接减，先统一成平方米', `${x} 公顷 = ${x * 1e4} 平方米`, vSub(x * 1e4, y), `结果是 ${x * 1e4 - y} 平方米`], hint: '先统一单位' }; }
        if (g === 2) { const x = r.int(1, 9), y = r.int(1, 99); return { q: `${x} 平方千米 + ${y} 公顷 = {0}`, answer: [num(x * 100 + y, '公顷')], steps: ['先统一成公顷', `${x} 平方千米 = ${x * 100} 公顷`, `${x * 100} + ${y} = ${x * 100 + y}（公顷）`], hint: '先统一单位' }; }
        const x = r.int(1, 5), y = r.pick([1, r.int(2, 99), r.int(100, 99999)]);
        return { q: `${x} 平方千米 - ${y} 平方米 = {0}`, answer: [num(x * 1e6 - y, '平方米')], steps: ['先统一成平方米', `${x} 平方千米 = ${x * 1e6} 平方米`, vSub(x * 1e6, y), `结果是 ${x * 1e6 - y} 平方米`], hint: '1 平方千米是多少平方米？' };
      }
      const k = r.int(2, 60), N = k * 1e6;
      return {
        q: `${N} 平方米 = {0} 公顷 = {1} 平方千米`, answer: [num(k * 100, '公顷'), num(k, '平方千米')],
        steps: [`平方米化成公顷，除以 10000：${N} ÷ 10000 = ${k * 100}（公顷）`, `公顷化成平方千米，除以 100：${k * 100} ÷ 100 = ${k}（平方千米）`, `也可以直接想：1 平方千米 = 1000000 平方米，${N} ÷ 1000000 = ${k}`],
        hint: '先化成公顷，再化成平方千米',
      };
    },
  },
  {
    id: 'g4a-x-area-yield', grade: 4, term: 1, unit: '公顷和平方千米', name: '面积和产量（多步）', process: true,
    tip: '先求出面积并化成公顷，再用「每公顷产量 × 公顷数 = 总产量」；千克化吨除以 1000', level: 2,
    gen(r) {
      const f = r.int(0, 3);
      const crop = r.pick([['麦田', '小麦'], ['稻田', '水稻'], ['玉米地', '玉米'], ['大豆地', '大豆']]);
      const rectHa = () => r.until(() => { const L = r.step(200, 1000, 50), W = r.step(100, 600, 50); return { L, W, h: (L * W) / 1e4 }; }, (o) => o.L > o.W && Number.isInteger(o.h));
      if (f === 0) {
        const { L, W, h } = rectHa();
        const y = r.until(() => r.step(4000, 9000, 500), (v) => (v * h) % 1000 === 0), kg = y * h;
        return {
          q: `一块长方形${crop[0]}长 ${L} 米、宽 ${W} 米，平均每公顷收${crop[1]} ${y} 千克。这块${crop[0]}一共收${crop[1]}多少吨？`, answer: [num(kg / 1000, '吨')],
          steps: [`面积：${L} × ${W} = ${L * W}（平方米）= ${h} 公顷`, `总产量 = 每公顷产量 × 公顷数：${y} × ${h} = ${kg}（千克）`, `1 吨 = 1000 千克，${kg} 千克 = ${kg / 1000} 吨`, `答：一共收${crop[1]} ${kg / 1000} 吨。`],
        };
      }
      if (f === 1) {
        const { L, W, h } = rectHa();
        const y = r.until(() => r.step(4000, 9000, 500), (v) => (v * h) % 1000 === 0), kg = y * h;
        return {
          q: `一块长方形${crop[0]}长 ${L} 米、宽 ${W} 米，一共收${crop[1]} ${kg / 1000} 吨。平均每公顷收${crop[1]}多少千克？`, answer: [num(y, '千克')],
          steps: [`面积：${L} × ${W} = ${L * W}（平方米）= ${h} 公顷`, `${kg / 1000} 吨 = ${kg} 千克`, `每公顷产量 = 总产量 ÷ 公顷数：${kg} ÷ ${h} = ${y}（千克）`, `答：平均每公顷收${crop[1]} ${y} 千克。`],
        };
      }
      if (f === 2) {
        const a = r.int(2, 9), b = r.int(20, a * 100 - 20), rest = a * 100 - b;
        const y = r.until(() => r.step(5000, 9000, 500), (v) => (v * rest) % 1000 === 0), kg = y * rest;
        return {
          q: `一个农场有耕地 ${a} 平方千米，其中 ${b} 公顷种蔬菜，其余的种玉米。平均每公顷收玉米 ${y} 千克，这个农场一共收玉米多少吨？`, answer: [num(kg / 1000, '吨')],
          steps: [`${a} 平方千米 = ${a * 100} 公顷`, `种玉米的：${a * 100} - ${b} = ${rest}（公顷）`, `玉米产量：${y} × ${rest} = ${kg}（千克）= ${kg / 1000} 吨`, `答：一共收玉米 ${kg / 1000} 吨。`],
          hint: '先统一成公顷，再算种玉米的有多少公顷',
        };
      }
      const { L, W, h } = rectHa();
      const t = r.step(300, 1500, 50), tot = t * h;
      return {
        q: `一块长方形林地长 ${L} 米、宽 ${W} 米，平均每公顷种树 ${t} 棵。这块林地一共种树多少棵？`, answer: [num(tot, '棵')],
        steps: [`面积：${L} × ${W} = ${L * W}（平方米）`, `${L * W} 平方米 = ${h} 公顷`, `${t} × ${h} = ${tot}（棵）`, `答：一共种树 ${tot} 棵。`],
        hint: '先求面积，再化成公顷',
      };
    },
  },
  {
    id: 'g4a-x-area-change', grade: 4, term: 1, unit: '公顷和平方千米', name: '边长变了，面积变多少', process: true,
    tip: '画图看增加的部分：长增加时多出一个长方形，它的宽就是原来的宽；正方形边长增加时多出两条和一个小正方形', level: 3,
    gen(r) {
      const f = r.pick([0, 1, 1, 2, 2]);
      if (f === 0) {
        const o = r.until(() => ({ L: r.step(200, 900, 50), W: r.step(100, 500, 50), e: r.step(50, 300, 50) }), (o) => (o.L * o.e) % 1e4 === 0 && o.L > o.W);
        const inc = (o.L * o.e) / 1e4;
        return {
          q: `一块长方形草地长 ${o.L} 米、宽 ${o.W} 米。如果宽增加 ${o.e} 米，面积增加多少公顷？`, answer: [num(inc, '公顷')],
          steps: ['宽增加后，多出来的是一个长方形：长还是原来的长，宽是增加的部分', `增加的面积：${o.L} × ${o.e} = ${o.L * o.e}（平方米）`, `${o.L * o.e} 平方米 = ${inc} 公顷`, `答：面积增加 ${inc} 公顷（和原来的宽 ${o.W} 米没有关系）。`],
          hint: '多出来的那一块是什么形状？',
        };
      }
      if (f === 1) {
        const o = r.until(() => ({ L: r.step(300, 1200, 100), W: r.step(100, 600, 100), e: r.pick([50, 100, 150, 200, 250, 300]) }), (o) => (o.W * o.e) % 1e4 === 0 && o.L > o.W);
        const Z = (o.W * o.e) / 1e4, S = (o.L * o.W) / 1e4;
        return {
          q: `一块长方形果园，长 ${o.L} 米。如果把长增加 ${o.e} 米，面积就增加 ${Z} 公顷。原来这个果园的面积是多少公顷？`,
          fig: figRectGrow(`${o.L}米`, `${o.e}米`, '宽?', o.e / o.L), answer: [num(S, '公顷')],
          steps: ['长增加后，多出来的长方形（图里虚线那块）的长是增加的长，宽就是果园原来的宽', `${Z} 公顷 = ${Z * 1e4} 平方米`, `原来的宽：${Z * 1e4} ÷ ${o.e} = ${o.W}（米）`, `原来的面积：${o.L} × ${o.W} = ${o.L * o.W}（平方米）= ${S} 公顷`, `答：原来的面积是 ${S} 公顷。`],
          hint: '多出来的那块长方形的宽是多少？',
        };
      }
      const o = { a: r.step(100, 900, 100), e: r.pick([100, 200, 300]) };
      const Z = 2 * o.a * o.e + o.e * o.e, S = (o.a * o.a) / 1e4, Zt = `${Z / 1e4} 公顷`;
      return {
        q: `一块正方形菜地，边长增加 ${o.e} 米后，面积增加了 ${Zt}。原来这块菜地的面积是多少公顷？`,
        fig: figSquareGrow(`${o.e}米`, o.e / o.a), answer: [num(S, '公顷')],
        steps: [
          `${Zt} = ${Z} 平方米`,
          `看图：增加的部分是右上角一个边长 ${o.e} 米的小正方形，加上两个一样的长方形（长是原来的边长，宽 ${o.e} 米）`,
          `小正方形：${o.e} × ${o.e} = ${o.e * o.e}（平方米）；两个长方形一共 ${Z} - ${o.e * o.e} = ${Z - o.e * o.e}（平方米），一个是 ${(Z - o.e * o.e) / 2} 平方米`,
          `原来的边长：${(Z - o.e * o.e) / 2} ÷ ${o.e} = ${o.a}（米）`,
          `原来的面积：${o.a} × ${o.a} = ${o.a * o.a}（平方米）= ${S} 公顷`,
        ],
        hint: '把增加的部分分成几块来看',
      };
    },
  },
  {
    id: 'g4a-x-area-perim', grade: 4, term: 1, unit: '公顷和平方千米', name: '由周长求土地面积', process: true,
    tip: '先由周长求出边长（正方形边长 = 周长 ÷ 4，长 + 宽 = 周长 ÷ 2），再算面积、换单位', level: 2,
    gen(r) {
      const f = r.int(0, 3);
      if (f === 0) {
        const a = r.step(100, 900, 100), P = 4 * a, S = a * a;
        return {
          q: `一块正方形苗圃的周长是 ${P} 米，它的面积是多少公顷？`, answer: [num(S / 1e4, '公顷')],
          steps: [`边长：${P} ÷ 4 = ${a}（米）`, `面积：${a} × ${a} = ${S}（平方米）`, `${S} ÷ 10000 = ${S / 1e4}（公顷）`, `答：面积是 ${S / 1e4} 公顷。`],
        };
      }
      if (f === 1) {
        const a = r.int(2, 9), P = 4 * a;
        return {
          q: `一个正方形湖区的周长是 ${P} 千米，它的面积是多少公顷？`, answer: [num(a * a * 100, '公顷')],
          steps: [`边长：${P} ÷ 4 = ${a}（千米）`, `面积：${a} × ${a} = ${a * a}（平方千米）`, `1 平方千米 = 100 公顷，${a * a} 平方千米 = ${a * a * 100} 公顷`, `答：面积是 ${a * a * 100} 公顷。`],
        };
      }
      if (f === 2) {
        const o = r.until(() => ({ L: r.step(200, 1000, 50), W: r.step(100, 800, 50) }), (o) => o.L > o.W && (o.L * o.W) % 1e4 === 0);
        const h = (o.L * o.W) / 1e4, P = 2 * (o.L + o.W);
        return {
          q: `一块长方形牧场的面积是 ${h} 公顷，长 ${o.L} 米。沿着牧场四周围一圈栅栏，栅栏长多少米？`, answer: [num(P, '米')],
          steps: [`${h} 公顷 = ${h * 1e4} 平方米`, `宽：${h * 1e4} ÷ ${o.L} = ${o.W}（米）`, `栅栏长就是周长：(${o.L} + ${o.W}) × 2 = ${P}（米）`, `答：栅栏长 ${P} 米。`],
          hint: '先求宽',
        };
      }
      const o = r.until(() => ({ L: r.step(200, 900, 100), W: r.step(100, 800, 100) }), (o) => o.L > o.W);
      const P = 2 * (o.L + o.W), d = o.L - o.W, S = (o.L * o.W) / 1e4;
      return {
        q: `一块长方形试验田的周长是 ${P} 米，长比宽多 ${d} 米。这块试验田的面积是多少公顷？`, answer: [num(S, '公顷')],
        steps: [`长 + 宽 = ${P} ÷ 2 = ${P / 2}（米）`, `和差问题：长 = (${P / 2} + ${d}) ÷ 2 = ${o.L}（米），宽 = ${o.L} - ${d} = ${o.W}（米）`, `面积：${o.L} × ${o.W} = ${o.L * o.W}（平方米）= ${S} 公顷`, `答：面积是 ${S} 公顷。`],
        hint: '先求长和宽的和',
      };
    },
  },
  {
    id: 'g4a-x-area-tile', grade: 4, term: 1, unit: '公顷和平方千米', name: '大面积里有几块小面积',
    tip: '1 公顷是边长 100 米的正方形，1 平方千米是边长 1000 米的正方形；大面积 ÷ 一块的面积 = 块数', level: 2,
    gen(r) {
      const f = r.int(0, 2);
      if (f === 0) {
        const big = r.bool();
        const s = big ? r.pick([20, 25, 40, 50, 100, 125, 200, 250, 500]) : r.pick([10, 20, 25, 50]);
        const k = big ? r.int(1, 6) : r.int(1, 12), A = k * (big ? 1e6 : 1e4), n = A / (s * s);
        const At = `${k} ${big ? '平方千米' : '公顷'}`;
        return {
          q: `把一块 ${At} 的土地分成边长 ${s} 米的正方形小块，能分成多少块？`, answer: [num(n, '块')],
          steps: [`${At} = ${A} 平方米`, `一小块：${s} × ${s} = ${s * s}（平方米）`, `${A} ÷ ${s * s} = ${n}（块）`, `也可以按边分：${big ? '1000' : '100'} 米长的边能分成 ${(big ? 1000 : 100) / s} 段，${(big ? 1000 : 100) / s} × ${(big ? 1000 : 100) / s} = ${(big ? 1e6 : 1e4) / (s * s)}，是 1 ${big ? '平方千米' : '公顷'}里的块数${k > 1 ? `，再乘 ${k}` : ''}`],
          hint: '先把单位统一成平方米',
        };
      }
      if (f === 1) {
        const big = r.chance(0.4), m = r.int(1, 9), area = m * m;
        if (big) return {
          q: `一块正方形土地的面积是 ${area * 100} 公顷，它的边长是多少米？`, answer: [num(m * 1000, '米')],
          steps: [`${area * 100} 公顷 = ${area} 平方千米`, `${m} × ${m} = ${area}，边长是 ${m} 千米`, `${m} 千米 = ${m * 1000} 米`],
          hint: '先化成平方千米，想几乘几等于它',
        };
        return {
          q: `一块正方形土地的面积是 ${area} 公顷，它的边长是多少米？`, answer: [num(m * 100, '米')],
          steps: [`${area} 公顷 = ${area * 1e4} 平方米`, `想：几乘几等于 ${area * 1e4}？${m * 100} × ${m * 100} = ${area * 1e4}`, `边长是 ${m * 100} 米（1 公顷是边长 100 米的正方形，${area} 公顷的边长是 100 米的 ${m} 倍）`],
          hint: '1 公顷的正方形边长是多少米？',
        };
      }
      const [L, W] = r.pick([[50, 40], [80, 50], [100, 50], [125, 80], [200, 125], [250, 200], [100, 25], [40, 25], [250, 40], [500, 200], [400, 250], [80, 25]]);
      const big = 1e4 % (L * W) !== 0 || L * W > 4000 || r.chance(0.3), T = big ? 1e6 : 1e4, n = T / (L * W);
      return {
        q: `一块长方形场地长 ${L} 米、宽 ${W} 米。多少块这样的场地，面积合起来正好是 1 ${big ? '平方千米' : '公顷'}？`, answer: [num(n, '块')],
        steps: [`一块场地：${L} × ${W} = ${L * W}（平方米）`, `1 ${big ? '平方千米' : '公顷'} = ${T} 平方米`, `${T} ÷ ${L * W} = ${n}（块）`],
        hint: '1 公顷、1 平方千米各是多少平方米？',
      };
    },
  },
];

// ---------- 角的度量 ----------
/** 钟面上两针所成的较小的角（分钟数为偶数时是整数度） */
const clockAng = (h, m) => { const d = Math.abs(((h % 12) * 30 + m / 2) - m * 6); return Math.min(d, 360 - d); };
const clockNaive = (h, m) => { const d = Math.abs((h % 12) * 30 - m * 6); return Math.min(d, 360 - d); };
/** 平角（180）或直角（90）被射线分成几个角，从右往左（逆时针）依次是 ∠1、∠2… */
function figSplit(total, parts) {
  const right = total === 90;
  const cx = right ? 44 : 175, cy = right ? 196 : 160, R = right ? 175 : 140;
  let s = right ? ln([cx, cy], [cx + 195, cy]) + ln([cx, cy], [cx, cy - 180]) + `<rect x="${cx}" y="${cy - 14}" width="14" height="14" fill="none" stroke="${C.line}" stroke-width="1.5"/>` : ln([cx - 160, cy], [cx + 160, cy]);
  let a = 0;
  const cols = [C.acc, '#2a6fdb', '#2e9e5b'];
  parts.forEach((p, i) => {
    const a2 = a + p;
    if (i < parts.length - 1) s += ln([cx, cy], pt(cx, cy, a2, R));
    s += arc(cx, cy, a, a2, 30 + i * 8, cols[i % 3]);
    s += fig.text(...pt(cx, cy, (a + a2) / 2, p < 35 ? 92 : 66), `∠${i + 1}`, { size: 16, weight: 'bold', color: cols[i % 3] });
    a = a2;
  });
  s += dot([cx, cy]) + fig.text(cx, cy + 16, 'O', { size: 14 });
  return right ? fig.raw(250, 222, s) : fig.raw(350, 186, s);
}
/** 从 O 引出几条射线（角度为数学角度，0° 朝右），端点标字母；marks 在相邻两条射线之间写度数 */
function figFan(angs, letters, marks = []) {
  const cx = 180, cy = 175, R = 150;
  let s = '';
  angs.forEach((t, i) => { s += ln([cx, cy], pt(cx, cy, t, R)) + fig.text(...pt(cx, cy, t, R + 16), letters[i], { size: 16, weight: 'bold' }); });
  marks.forEach(([a1, a2, txt], i) => { s += arc(cx, cy, a1, a2, 36 + (i % 2) * 10, i % 2 ? '#2a6fdb' : C.acc) + fig.text(...pt(cx, cy, (a1 + a2) / 2, 74 + (i % 2) * 22), txt, { size: 13, color: i % 2 ? '#2a6fdb' : C.acc }); });
  s += dot([cx, cy]) + fig.text(cx, cy + 16, 'O', { size: 15, weight: 'bold' });
  return fig.raw(360, 200, s);
}
/** 折纸：长方形纸的下边上有点 O。two=false 只折左下角（∠1 = a）；two=true 左右两个角都折、折过去的边重合（∠1 = a，∠2 = 90 - a） */
function figFold(a, two) {
  const W = 3, H = 2, sc = 100, X = (p) => [24 + p[0] * sc, 24 + (H - p[1]) * sc];
  const rad = (d) => (d * Math.PI) / 180, tan = (d) => Math.tan(rad(d));
  const b = 90 - a;
  const ox = two ? (Math.max(0.35, W - 1.75 / tan(b)) + Math.min(W - 0.35, 1.75 / tan(a))) / 2 : 1.1;
  const O = [ox, 0], P = [0, ox * tan(a)], CL = [ox + ox * Math.cos(rad(180 - 2 * a)), ox * Math.sin(rad(180 - 2 * a))];
  const Q = [W, (W - ox) * tan(b)], CR = [ox + (W - ox) * Math.cos(rad(2 * b)), (W - ox) * Math.sin(rad(2 * b))];
  const paper = two ? [P, [0, H], [W, H], Q, O] : [P, [0, H], [W, H], [W, 0], O];
  let s = poly(paper.map(X), '#fffdf5');
  s += poly([O, [0, 0], P].map(X), 'none', { stroke: C.dash, w: 1.5, dash: '5 4' }) + poly([O, CL, P].map(X), C.fill);
  if (two) s += poly([O, [W, 0], Q].map(X), 'none', { stroke: C.dash, w: 1.5, dash: '5 4' }) + poly([O, CR, Q].map(X), 'rgba(255,227,176,0.85)');
  const [cx, cy] = X(O);
  s += arc(cx, cy, 180 - a, 180, 30) + fig.text(...pt(cx, cy, 180 - a / 2, 46), '1', { size: 15, weight: 'bold', color: C.acc });
  if (two) s += arc(cx, cy, 0, b, 30, '#2a6fdb') + fig.text(...pt(cx, cy, b / 2, 46), '2', { size: 15, weight: 'bold', color: '#2a6fdb' });
  else {
    s += arc(cx, cy, 180 - 2 * a, 180 - a, 38, '#2a6fdb') + fig.text(...pt(cx, cy, 180 - 1.5 * a, 56), '2', { size: 15, weight: 'bold', color: '#2a6fdb' });
    s += arc(cx, cy, 0, 180 - 2 * a, 26, '#2e9e5b') + fig.text(...pt(cx, cy, 90 - a, 42), '3', { size: 15, weight: 'bold', color: '#2e9e5b' });
  }
  s += dot([cx, cy]) + fig.text(cx, cy + 15, 'O', { size: 14 });
  return fig.raw(W * sc + 48, H * sc + 48, s);
}

const ANGLE = [
  {
    id: 'g4a-x-clock-any', grade: 4, term: 1, unit: '角的度量', name: '任意时刻两针夹角',
    tip: '分针每分钟走 6°；时针每小时走 30°，每 2 分钟还要多走 1°', level: 2,
    gen(r) {
      const h = r.int(1, 12), m = r.until(() => r.int(1, 29) * 2, (x) => x % 10 !== 0);
      const ma = m * 6, ha = (h % 12) * 30 + m / 2, diff = Math.abs(ha - ma), d = clockAng(h, m);
      return {
        q: `${h} 时 ${m} 分，时针和分针所成的较小的角是 {0}`, fig: fig.clock(h, m), answer: [num(d, '°')],
        steps: [
          '都从 12 起按顺时针量：分针每分钟走 6°；时针每小时走 30°，每 2 分钟还要多走 1°',
          `分针：${m} × 6° = ${ma}°`,
          `时针：先到 ${h}，是 ${(h % 12) * 30}°；${m} 分钟又走了 ${m} ÷ 2 = ${m / 2}°，一共 ${ha}°`,
          `两针相差 ${Math.max(ha, ma)}° - ${Math.min(ha, ma)}° = ${diff}°`,
          diff > 180 ? `比 180° 大，较小的角是 360° - ${diff}° = ${d}°` : `所以较小的角是 ${d}°`,
        ],
        hint: '这几分钟里，时针也走了一点',
      };
    },
  },
  {
    id: 'g4a-x-clock-pick', grade: 4, term: 1, unit: '角的度量', name: '哪个时刻成这个角',
    tip: '几时几分时时针不在整点上：每过 2 分钟时针多走 1°，要把这一点加进去', level: 2,
    gen(r) {
      const h = r.int(1, 12), m = r.pick([12, 24, 36, 48]), A = clockAng(h, m);
      const all = [];
      for (let hh = 1; hh <= 12; hh++) for (let mm = 2; mm <= 58; mm += 2) all.push([hh, mm]);
      const naive = all.filter(([x, y]) => clockNaive(x, y) === A && clockAng(x, y) !== A);
      const near = [[h % 12 + 1, m], [h === 1 ? 12 : h - 1, m], [h, m + 6 <= 58 ? m + 6 : m - 6], [h, m - 12 >= 2 ? m - 12 : m + 10]].filter(([x, y]) => clockAng(x, y) !== A);
      const pool = uniq([...r.sample(naive, Math.min(2, naive.length)), ...r.shuffle(near)].map(([x, y]) => `${x}:${y}`)).slice(0, 3);
      const opts = [[h, m], ...pool.map((t) => t.split(':').map(Number))];
      const show = ([x, y]) => `${x} 时 ${y} 分`;
      const trap = opts.slice(1).find(([x, y]) => clockNaive(x, y) === A);
      return {
        q: `下面哪个时刻，时针和分针所成的较小的角正好是 ${A}°？{0}`,
        answer: [pickOne(r, show(opts[0]), opts.map(show))],
        steps: [
          '分针每分钟走 6°，时针每 2 分钟走 1°，都从 12 起量，再求相差多少',
          ...opts.map(([x, y]) => `${show([x, y])}：分针 ${y * 6}°，时针 ${(x % 12) * 30 + y / 2}°，夹角 ${clockAng(x, y)}°`),
          `正好是 ${A}° 的是 ${show(opts[0])}${trap ? `；${show(trap)} 最容易选错：只看格子以为是 ${A}°，忘了时针又走了 ${trap[1] / 2}°` : ''}`,
        ],
        hint: '每个时刻都要算上时针多走的那一点',
      };
    },
  },
  {
    id: 'g4a-x-clock-turn', grade: 4, term: 1, unit: '角的度量', name: '时针分针转了多少度',
    tip: '分针 1 分钟转 6°，时针 1 分钟转 0.5°（2 分钟转 1°）；分针转的度数是时针的 12 倍', level: 2,
    gen(r) {
      const f = r.int(0, 2);
      if (f === 0) {
        const h1 = r.int(1, 9), m1 = r.int(0, 29) * 2, t = r.until(() => r.int(20, 240) * 2, (x) => h1 * 60 + m1 + x < 12 * 60 + 59 && (h1 * 60 + m1 + x) % 60 !== m1);
        const e = h1 * 60 + m1 + t, h2 = Math.floor(e / 60), m2 = e % 60;
        const tt = `${Math.floor(t / 60) ? `${Math.floor(t / 60)} 小时` : ''}${t % 60 ? ` ${t % 60} 分` : ''}`.trim();
        return {
          q: `从 ${h1} 时 ${m1 ? `${m1} 分` : '整'}到 ${h2} 时 ${m2 ? `${m2} 分` : '整'}，时针转了 {0}，分针转了 {1}`,
          answer: [num(t / 2, '°', '时针'), num(t * 6, '°', '分针')],
          steps: [`经过的时间：${tt}，一共 ${t} 分钟`, `时针每 2 分钟转 1°：${t} ÷ 2 = ${t / 2}（°）`, `分针每分钟转 6°：${t} × 6 = ${t * 6}（°）${t * 6 >= 360 ? `，转了 ${Math.floor(t / 60)} 圈多` : ''}`, `检查：分针转的度数是时针的 12 倍，${t / 2} × 12 = ${t * 6} ✓`],
          hint: '先算一共经过了多少分钟',
        };
      }
      if (f === 1) {
        const n = r.int(1, 6), extra = r.pick([0, 60, 120, 180, 240, 300]), M = 360 * n + extra;
        const txt = extra === 180 ? `${n} 圈半` : extra === 0 ? `${n} 圈` : `${n} 圈又 ${extra}°`;
        return {
          q: `分针按顺时针方向转了 ${txt}，同一段时间里时针转了 {0}`, answer: [num(M / 12, '°')],
          steps: [`分针转一圈 360° 要 60 分钟，同样的 60 分钟时针只走 1 个大格 30°`, `所以分针转的度数是时针的 360 ÷ 30 = 12 倍`, extra ? `分针转了 ${n} × 360° + ${extra}° = ${M}°` : `分针转了 ${n} × 360° = ${M}°`, `时针：${M} ÷ 12 = ${M / 12}（°）`],
          hint: '分针转一圈，时针转多少度？',
        };
      }
      const X = r.until(() => r.int(31, 179), (x) => x % 30 !== 0), mins = 2 * X;
      return {
        q: `时针按顺时针方向转了 ${X}°，经过了 {0} 小时 {1} 分`, answer: [num(Math.floor(mins / 60)), num(mins % 60)],
        steps: ['时针每小时转 30°，每 2 分钟转 1°', `${X}° 要 ${X} × 2 = ${mins}（分钟）`, `${mins} 分钟 = ${Math.floor(mins / 60)} 小时 ${mins % 60} 分`],
        hint: '时针转 1° 要几分钟？',
      };
    },
  },
  {
    id: 'g4a-x-angle-parts', grade: 4, term: 1, unit: '角的度量', name: '平角直角里的倍数角',
    tip: '几个角合起来是平角（180°）或直角（90°）：用和倍、和差的方法，先求「1 份」', level: 2,
    gen(r) {
      const f = r.int(0, 4);
      if (f <= 1) {
        const right = f === 1, tot = right ? 90 : 180;
        const ks = right ? [2, 4, 5] : [2, 3, 4, 5, 8, 9];
        if (r.chance(0.6)) {
          const k = r.pick(ks), one = tot / (k + 1), big = k * one, askBig = r.bool();
          return {
            q: `如图，∠1 和 ∠2 合起来是一个${right ? '直角' : '平角'}，∠1 是 ∠2 的 ${k} 倍。${askBig ? '∠1' : '∠2'} = {0}`,
            fig: figSplit(tot, [big, one]), answer: [num(askBig ? big : one, '°')],
            steps: [`${right ? '直角' : '平角'}是 ${tot}°`, `把 ∠2 看作 1 份，∠1 是 ${k} 份，一共 ${k + 1} 份`, `1 份：${tot}° ÷ ${k + 1} = ${one}°，就是 ∠2`, `∠1 = ${one}° × ${k} = ${big}°`],
            hint: '一共有几份？',
          };
        }
        const d = r.until(() => r.int(5, right ? 30 : 70) * 2, (x) => (tot - x) / 2 >= 20), big = (tot + d) / 2, small = tot - big, askBig = r.bool();
        return {
          q: `如图，∠1 和 ∠2 合起来是一个${right ? '直角' : '平角'}，∠1 比 ∠2 大 ${d}°。${askBig ? '∠1' : '∠2'} = {0}`,
          fig: figSplit(tot, [big, small]), answer: [num(askBig ? big : small, '°')],
          steps: [`∠1 + ∠2 = ${tot}°，∠1 - ∠2 = ${d}°`, `和差问题：∠1 = (${tot}° + ${d}°) ÷ 2 = ${big}°`, `∠2 = ${tot}° - ${big}° = ${small}°`],
          hint: '和是多少？差是多少？',
        };
      }
      if (f <= 3) {
        const [a, b] = r.pick([[1, 2], [2, 1], [1, 3], [3, 1], [2, 2], [1, 4], [4, 1], [2, 3], [3, 2], [3, 5], [5, 3], [4, 4], [2, 6], [6, 2], [4, 5], [5, 4], [3, 8], [5, 6]]);
        const one = 180 / (1 + a + b), ask = r.int(1, 3), vals = [one, a * one, b * one];
        return {
          q: `如图，∠1、∠2、∠3 合起来是一个平角，${a === 1 ? '∠2 和 ∠1 相等' : `∠2 是 ∠1 的 ${a} 倍`}，${b === 1 ? '∠3 和 ∠1 相等' : `∠3 是 ∠1 的 ${b} 倍`}。∠${ask} = {0}`,
          fig: figSplit(180, vals), answer: [num(vals[ask - 1], '°')],
          steps: ['平角是 180°', `把 ∠1 看作 1 份，∠2 是 ${a} 份，∠3 是 ${b} 份，一共 1 + ${a} + ${b} = ${1 + a + b}（份）`, `∠1 = 180° ÷ ${1 + a + b} = ${one}°`, ask === 1 ? `所以 ∠1 = ${one}°` : (ask === 2 ? a : b) === 1 ? `∠${ask} 和 ∠1 相等，所以 ∠${ask} = ${one}°` : `∠${ask} = ${one}° × ${ask === 2 ? a : b} = ${vals[ask - 1]}°`],
          hint: '把 ∠1 看作 1 份',
        };
      }
      const x = r.int(10, 70) * 2, side = (180 - x) / 2;
      return {
        q: `如图，∠1、∠2、∠3 合起来是一个平角，∠1 = ∠3，∠2 = ${x}°。∠1 = {0}`,
        fig: figSplit(180, [side, x, side]), answer: [num(side, '°')],
        steps: ['平角是 180°', `∠1 + ∠3 = 180° - ${x}° = ${180 - x}°`, `∠1 = ∠3，各占一半：${180 - x}° ÷ 2 = ${side}°`],
        hint: '先求 ∠1 和 ∠3 合起来是多少度',
      };
    },
  },
];

ANGLE.push(
  {
    id: 'g4a-x-angle-overlap', grade: 4, term: 1, unit: '角的度量', name: '两个角叠在一起',
    tip: '两个角叠放时，重叠的那部分被算了两次：大角 = 两个角的和 - 重叠部分', level: 2,
    gen(r) {
      const f = r.int(0, 3);
      const o = r.until(() => {
        const al = f <= 1 ? 90 : r.step(40, 120, 5), be = f <= 1 ? 90 : r.step(40, 120, 5);
        const x = r.step(10, Math.min(al, be) - 10, 5);
        return { al, be, x, T: al + be - x };
      }, (o) => o.T <= 170 && o.T >= 60 && (f !== 3 || o.be - o.x >= 15));
      const { al, be, x, T } = o, s0 = (180 - T) / 2;
      const figure = figFan([s0, s0 + al - x, s0 + al, s0 + T], ['A', 'C', 'B', 'D'], [[s0, s0 + al, ''], [s0 + al - x, s0 + T, '']]);
      const sq = f <= 1 ? '把两块三角板的直角顶点 O 重合叠放（如图），∠AOB 和 ∠COD 都是直角' : `如图，∠AOB = ${al}°，∠COD = ${be}°`;
      if (f === 0 || f === 2) return {
        q: `${sq}，∠BOC = ${x}°。∠AOD = {0}`, fig: figure, answer: [num(T, '°')],
        steps: [`∠AOC = ∠AOB - ∠BOC = ${al}° - ${x}° = ${al - x}°`, `∠AOD = ∠AOC + ∠COD = ${al - x}° + ${be}° = ${T}°`, `也可以这样想：∠AOB + ∠COD = ${al + be}°，重叠的 ∠BOC 被算了两次，要减去一次：${al + be}° - ${x}° = ${T}°`],
        hint: '重叠的部分被算了几次？',
      };
      if (f === 1) return {
        q: `${sq}，∠AOD = ${T}°。∠BOC = {0}`, fig: figure, answer: [num(x, '°')],
        steps: [`∠AOB + ∠COD = 90° + 90° = 180°`, '这 180° 把中间重叠的 ∠BOC 算了两次，所以比 ∠AOD 多出来的就是 ∠BOC', `∠BOC = 180° - ${T}° = ${x}°`],
        hint: '两个直角的和比 ∠AOD 多了哪一块？',
      };
      const y = al - x, bod = be - x;
      return {
        q: `${sq}，∠AOC = ${y}°。∠BOD = {0}`, fig: figure, answer: [num(bod, '°')],
        steps: [`先求重叠的部分：∠BOC = ∠AOB - ∠AOC = ${al}° - ${y}° = ${x}°`, `∠BOD = ∠COD - ∠BOC = ${be}° - ${x}° = ${bod}°`, '找准哪个角是哪两条射线组成的，再用加减'],
        hint: '先求 ∠BOC',
      };
    },
  },
  {
    id: 'g4a-x-angle-fold', grade: 4, term: 1, unit: '角的度量', name: '折纸中的角',
    tip: '折过去的角和原来的角完全重合，度数相等；纸的边是直线，几个角拼成平角 180°', level: 2,
    gen(r) {
      const f = r.int(0, 2);
      if (f === 2) {
        const a = r.int(25, 65), b = 90 - a;
        return {
          q: `把一张长方形纸的左下角和右下角都折上去，两条折过去的边正好重合（如图）。∠1 = ${a}°，∠2 = {0}`,
          fig: figFold(a, true), answer: [num(b, '°')],
          steps: ['折过去的部分和原来完全重合：左边折过去的角等于 ∠1，右边折过去的角等于 ∠2', '两条折过去的边重合，所以 ∠1、它折过去的角、∠2、它折过去的角，正好拼成下边这条直线上的平角 180°', '∠1 + ∠1 + ∠2 + ∠2 = 180°，所以 ∠1 + ∠2 = 90°', `∠2 = 90° - ${a}° = ${b}°`],
          hint: '四个角拼成什么角？',
        };
      }
      const a = f === 0 ? r.int(20, 56) : r.int(12, 28) * 2, c = 180 - 2 * a;
      const head = '把一张长方形纸的左下角折上去（如图），虚线是这个角原来的位置。';
      if (f === 0) return {
        q: `${head}∠1 = ${a}°，∠3 = {0}`, fig: figFold(a, false), answer: [num(c, '°')],
        steps: ['折过去的角和原来的角完全重合，所以 ∠2 = ∠1 = ' + a + '°', '∠1、∠2、∠3 拼在纸的下边上，合起来是一个平角 180°', `∠3 = 180° - ${a}° - ${a}° = ${c}°`],
        hint: '∠2 和 ∠1 有什么关系？',
      };
      return {
        q: `${head}∠3 = ${c}°，∠1 = {0}`, fig: figFold(a, false), answer: [num(a, '°')],
        steps: ['∠1、∠2、∠3 合起来是一个平角 180°', `∠1 + ∠2 = 180° - ${c}° = ${180 - c}°`, `折过去的角和原来的角相等，∠1 = ∠2，所以 ∠1 = ${180 - c}° ÷ 2 = ${a}°`],
        hint: '∠1 和 ∠2 一样大',
      };
    },
  },
  {
    id: 'g4a-x-angle-sum-all', grade: 4, term: 1, unit: '角的度量', name: '图中所有角的和',
    tip: '先有序地数出所有的角（以 OA 为一边的、以 OB 为一边的……），再把度数加起来', level: 3,
    gen(r) {
      const n = r.int(3, 5), k = n - 1, equal = r.chance(0.35), L = 'ABCDE'.slice(0, n).split('');
      const parts = equal ? Array(k).fill(r.step(15, Math.floor(170 / k / 5) * 5, 5)) : r.until(() => Array.from({ length: k }, () => r.step(15, 60, 5)), (p) => sum(p) <= 170);
      const cum = [0]; parts.forEach((p) => cum.push(cum[cum.length - 1] + p));
      const T = cum[k], s0 = (180 - T) / 2;
      const rows = [];
      for (let i = 0; i < n - 1; i++) {
        const vs = []; for (let j = i + 1; j < n; j++) vs.push(cum[j] - cum[i]);
        rows.push({ names: vs.map((_, t) => `∠${L[i]}O${L[i + 1 + t]}`), vs, s: sum(vs) });
      }
      const tot = sum(rows.map((x) => x.s));
      const given = equal ? `射线把 ∠AO${L[k]} 分成 ${k} 个相等的角，每个都是 ${parts[0]}°` : parts.map((p, i) => `∠${L[i]}O${L[i + 1]} = ${p}°`).join('，');
      return {
        q: `如图，${given}。图中所有的角（小于平角）的度数之和是 {0}`,
        fig: figFan(cum.map((c) => s0 + c), L, parts.map((p, i) => [s0 + cum[i], s0 + cum[i + 1], `${p}°`])),
        answer: [num(tot, '°')],
        steps: [
          `图中有 ${n} 条射线，一共有 ${Array.from({ length: k }, (_, i) => k - i).join(' + ')} = ${C2(n)} 个角，按顺序一个一个找`,
          ...rows.map((x, i) => `以 O${L[i]} 为一边（向后数）：${x.names.join('、')}，${x.vs.length === 1 ? `${x.s}°` : `${x.vs.map((v) => v + '°').join(' + ')} = ${x.s}°`}`),
          `合起来：${rows.map((x) => x.s + '°').join(' + ')} = ${tot}°`,
        ],
        hint: '先数一数一共有几个角',
      };
    },
  },
);

// ---------- 平行四边形和梯形 ----------
/** 平行四边形被分成 m 列 n 行的小平行四边形 */
function figParaGrid(m, n) {
  const x0 = 20, y0 = 20, W = 260, H = n === 1 ? 90 : 150, k = 60;
  const P = (u, v) => [x0 + k + u * W - v * k, y0 + v * H]; // u 横向 0..1，v 从上到下 0..1
  let s = poly([P(0, 0), P(1, 0), P(1, 1), P(0, 1)], C.fill);
  for (let i = 1; i < m; i++) s += ln(P(i / m, 0), P(i / m, 1), { w: 2 });
  for (let j = 1; j < n; j++) s += ln(P(0, j / n), P(1, j / n), { w: 2 });
  return fig.raw(x0 * 2 + W + k, y0 * 2 + H, s);
}
/** 三角形（或梯形）里画横线和从顶点出发的线：rays 条斜线（含两边），q 条内部横线 */
function figTriLines(rays, q, trap) {
  const cx = 190, top = 20, base = 220, half = 170, ht = trap ? 0.4 : 0; // ht：梯形上底所在高度比例（从顶点量）
  const X = (t, f) => cx + (t - 0.5) * 2 * half * f; // t：斜线在底边的位置 0..1；f：到顶点的距离比例
  const off = (base - top) * ht, Y = (f) => top + (base - top) * f - off;
  const ts = Array.from({ length: rays }, (_, i) => (i === 0 ? 0 : i === rays - 1 ? 1 : (i + (i % 2 ? 0.15 : -0.1)) / (rays - 1)));
  const fs = [ht, ...Array.from({ length: q }, (_, j) => ht + ((1 - ht) * (j + 1)) / (q + 1) + (j % 2 ? 0.04 : -0.03)), 1];
  let s = '';
  if (trap) s += poly([[X(0, ht), Y(ht)], [X(1, ht), Y(ht)], [X(1, 1), Y(1)], [X(0, 1), Y(1)]], C.fill);
  else s += poly([[cx, Y(0)], [X(1, 1), Y(1)], [X(0, 1), Y(1)]], C.fill);
  ts.forEach((t, i) => { if (i > 0 && i < rays - 1) s += ln([X(t, ht), Y(ht)], [X(t, 1), Y(1)], { w: 2 }); });
  fs.slice(1, -1).forEach((f) => { s += ln([X(0, f), Y(f)], [X(1, f), Y(f)], { w: 2 }); });
  return fig.raw(380, base + 20 - off, s);
}
/** 梯形 ABCD（AD∥BC），过 D 画 DE∥AB */
function figTrapCut() {
  const B = [30, 170], Cc = [330, 170], A = [80, 40], D = [210, 40], E = [B[0] + (D[0] - A[0]), 170];
  let s = poly([A, B, Cc, D], C.fill) + ln(D, E, { color: C.acc, w: 2.5 });
  const lab = (p, t, dx, dy) => fig.text(p[0] + dx, p[1] + dy, t, { size: 16, weight: 'bold' });
  s += lab(A, 'A', -6, -14) + lab(D, 'D', 6, -14) + lab(B, 'B', -12, 12) + lab(Cc, 'C', 12, 12) + lab(E, 'E', 0, 18);
  return fig.raw(360, 200, s);
}
const PL_TRUE = [
  ['正方形既是长方形，也是平行四边形。', '正方形两组对边分别平行，四个角都是直角，它是特殊的长方形，也是特殊的平行四边形。'],
  ['梯形的两条腰一定不平行。', '如果两条腰也平行，就有两组对边平行，成了平行四边形，不是梯形了。'],
  ['一个梯形可以分成一个平行四边形和一个三角形。', '从上底的一个端点画另一条腰的平行线，就分成一个平行四边形和一个三角形。'],
  ['两个完全一样的梯形可以拼成一个平行四边形。', '把其中一个倒过来，和另一个靠着一条腰拼在一起，就是平行四边形。'],
  ['直角梯形里，和底垂直的那条腰就是梯形的一条高。', '这条腰和上底、下底都垂直，它的长度就是两底之间的距离。'],
  ['有一个角是直角的平行四边形是长方形。', '一条边和一组平行线中的一条垂直，也和另一条垂直，所以四个角都是直角，是长方形。'],
  ['平行四边形一条边上的高，一定不比和这条边相邻的边长。', '高是垂直线段，相邻的边是斜着连过去的线段，垂直线段最短。'],
  ['梯形的高有无数条，而且长度都相等。', '上底和下底互相平行，平行线之间的垂直线段长度都相等。'],
  ['平行四边形两组对边之间的距离不一定相等。', '比如长 8 厘米、宽 5 厘米的长方形，一组对边之间相距 5 厘米，另一组相距 8 厘米。'],
  ['两个完全一样的直角梯形可以拼成一个长方形。', '把一个倒过来，两条斜着的腰对齐拼起来，四个角都是直角，是长方形。'],
  ['把一个长方形框架拉成平行四边形，它的周长不变。', '四条边的长度都没有变，所以周长不变。'],
  ['平行四边形相对的两条边互相平行，而且长度相等。', '平行四边形两组对边分别平行，对边也相等。'],
  ['从平行四边形一条边上的不同点向对边画高，这些高都一样长。', '这两条边互相平行，平行线之间的垂直线段长度都相等。'],
  ['一个长方形可以分成两个完全一样的直角梯形。', '画一条经过长方形中心、两端分别落在长边上的斜线，就分成两个完全一样的直角梯形。'],
];
const PL_FALSE = [
  ['有一组对边平行的四边形是梯形。', '平行四边形也有一组对边平行。梯形要「只有」一组对边平行。'],
  ['平行四边形是特殊的梯形。', '梯形只有一组对边平行，平行四边形有两组，平行四边形不是梯形。'],
  ['一个梯形最多有 3 个直角。', '如果有 3 个直角，两组对边就都互相平行了，成了长方形。梯形最多有 2 个直角。'],
  ['四条边都相等的四边形一定是正方形。', '把正方形框架拉歪，四条边还相等，可角不是直角了，就不是正方形。'],
  ['两组对边分别相等的四边形一定是长方形。', '平行四边形的两组对边也分别相等，可它的角不一定是直角。'],
  ['等腰梯形的上底和下底相等。', '上底和下底相等就成了平行四边形。等腰梯形是两条腰相等。'],
  ['梯形的腰就是梯形的高。', '一般的腰是斜的，比高长；只有直角梯形里和底垂直的那条腰才是高。'],
  ['把平行四边形框架拉成长方形，周长变大了。', '四条边的长度都没有变，周长也不变。'],
  ['平行四边形不容易变形。', '平行四边形容易变形，伸缩门、升降架就利用了这一点。'],
  ['从平行四边形的一个顶点出发，只能画一条高。', '这个顶点对着两条边，向每条边都能画一条垂直线段，可以画两条高。'],
  ['长方形不是平行四边形。', '长方形两组对边分别平行，是特殊的平行四边形。'],
  ['平行四边形的四个角都相等。', '只有长方形、正方形这样的平行四边形，四个角才都相等。'],
  ['梯形只有一条高。', '上底和下底之间可以画无数条垂直线段，梯形有无数条高。'],
];

const PARA = [
  {
    id: 'g4a-x-pl-chain', grade: 4, term: 1, unit: '平行四边形和梯形', name: '平行垂直连锁推理',
    tip: '同一平面内：平行于同一条直线的两条直线平行；垂直于同一条直线的两条直线平行；和两条平行线中的一条垂直，也和另一条垂直', level: 2,
    gen(r) {
      const n = r.int(3, 5), L = r.shuffle(['a', 'b', 'c', 'd', 'e'].slice(0, n));
      const rel = Array.from({ length: n - 1 }, () => (r.bool() ? '∥' : '⊥'));
      const stmts = r.shuffle(rel.map((x, i) => (r.bool() ? `${L[i]}${x}${L[i + 1]}` : `${L[i + 1]}${x}${L[i]}`)));
      const [i0, j0] = r.until(() => [r.int(0, n - 1), r.int(0, n - 1)], ([i, j]) => Math.abs(i - j) >= 2);
      const dir = j0 > i0 ? 1 : -1;
      const st = [];
      let cur = '∥'; // i0 和自己
      for (let t = i0; t !== j0; t += dir) {
        const link = rel[dir > 0 ? t : t - 1], nx = t + dir;
        if (t === i0) { cur = link; continue; }
        const res = cur === link ? '∥' : '⊥';
        const why = cur === '∥' && link === '∥' ? '平行于同一条直线' : cur === '⊥' && link === '⊥' ? '垂直于同一条直线' : '和两条平行线中的一条垂直，也和另一条垂直';
        const mid = L[t];
        st.push(`${L[i0]}${cur}${mid}，${mid}${link}${L[nx]}：${why}，所以 ${L[i0]}${res}${L[nx]}`);
        cur = res;
      }
      const ans = cur === '∥' ? '互相平行' : '互相垂直';
      return {
        q: `在同一平面内，${stmts.join('，')}。那么 ${L[i0]} 和 ${L[j0]} {0}`,
        answer: [pickOne(r, ans, ['互相平行', '互相垂直', '不能确定'])],
        steps: [`从 ${L[i0]} 出发，顺着关系一步一步往下推（∥ 表示平行，⊥ 表示垂直）`, ...st, `所以 ${L[i0]} 和 ${L[j0]} ${ans}。小窍门：数一数一路上有几个 ⊥，偶数个就平行，奇数个就垂直`],
        hint: '画一画，或者一步一步推',
      };
    },
  },
  {
    id: 'g4a-x-line-cross', grade: 4, term: 1, unit: '平行四边形和梯形', name: '直线最多有几个交点',
    tip: '每两条不平行的直线最多有 1 个交点；n 条直线最多有 1 + 2 + … + (n - 1) 个交点，平行的两条之间没有交点', level: 3,
    gen(r) {
      const f = r.pick([0, 1, 1, 2, 3]);
      const sumTo = (n) => `${Array.from({ length: n - 1 }, (_, i) => i + 1).join(' + ')} = ${C2(n)}`;
      if (f === 3) {
        const n = r.int(4, 10), X = C2(n);
        return {
          q: `在同一平面内画几条直线，每两条都相交，最多有 ${X} 个交点。一共画了 {0} 条直线`, answer: [num(n, '条')],
          steps: ['第 2 条直线和第 1 条最多 1 个交点，第 3 条和前 2 条最多又有 2 个，第 4 条最多又有 3 个……', '交点个数：1、1 + 2 = 3、3 + 3 = 6、6 + 4 = 10……', `一直加到 ${sumTo(n)}，正好是 ${X}`, `所以画了 ${n} 条直线`],
          hint: '从 2 条、3 条、4 条开始，看最多有几个交点',
        };
      }
      const n = r.int(4, 8);
      if (f === 0) return {
        q: `在同一平面内画 ${n} 条直线，最多有 {0} 个交点`, answer: [num(C2(n), '个')],
        steps: ['要交点最多：任意两条都不平行，而且不让三条直线交在同一点', `第 2 条和第 1 条最多 1 个交点，第 3 条和前 2 条最多又有 2 个……第 ${n} 条最多又有 ${n - 1} 个`, `一共 ${sumTo(n)}（个）`],
        hint: '一条一条地加上去',
      };
      if (f === 1) {
        const p = r.int(2, n - 1);
        return {
          q: `在同一平面内画 ${n} 条直线，其中有 ${p} 条互相平行，这 ${n} 条直线最多有 {0} 个交点`, answer: [num(C2(n) - C2(p), '个')],
          steps: [`如果 ${n} 条直线两两相交，最多有 ${sumTo(n)}（个）交点`, `可是其中 ${p} 条互相平行，它们彼此之间没有交点，少了 ${p > 2 ? sumTo(p) : '1'}（个）`, `最多有 ${C2(n)} - ${C2(p)} = ${C2(n) - C2(p)}（个）`],
          hint: '先当作每两条都相交来算，再减去平行的',
        };
      }
      const p = r.int(2, n - 2), q2 = r.int(2, n - p);
      return {
        q: `在同一平面内画 ${n} 条直线，其中 ${p} 条互相平行，另外有 ${q2} 条也互相平行（和前 ${p} 条不平行）。这 ${n} 条直线最多有 {0} 个交点`,
        answer: [num(C2(n) - C2(p) - C2(q2), '个')],
        steps: [`如果 ${n} 条直线两两相交，最多有 ${sumTo(n)}（个）交点`, `第一组 ${p} 条平行线之间少了 ${C2(p)} 个，第二组 ${q2} 条平行线之间少了 ${C2(q2)} 个`, `最多有 ${C2(n)} - ${C2(p)} - ${C2(q2)} = ${C2(n) - C2(p) - C2(q2)}（个）`],
        hint: '平行的两条直线之间没有交点',
      };
    },
  },
  {
    id: 'g4a-x-count-para', grade: 4, term: 1, unit: '平行四边形和梯形', name: '数平行四边形', pool: 11,
    tip: '一排的个数 = 1 + 2 + … + 小格数；格子图里：横着的组数 × 斜着的组数', level: 3,
    gen(r) {
      const [m, n] = r.pick([[2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [2, 2], [3, 2], [4, 2], [2, 3], [3, 3], [4, 3]]);
      const cm = (m * (m + 1)) / 2, cn = (n * (n + 1)) / 2, tot = cm * cn;
      const row = (k) => `${Array.from({ length: k }, (_, i) => k - i).join(' + ')} = ${(k * (k + 1)) / 2}`;
      if (n === 1) return {
        q: `如图，一个平行四边形被 ${m - 1} 条线段分成 ${m} 个小平行四边形。图中一共有几个平行四边形？`, fig: figParaGrid(m, 1), answer: [num(tot, '个')],
        steps: [`单个的有 ${m} 个，两个拼成的有 ${m - 1} 个……${m} 个拼成的有 1 个`, `一共 ${row(m)}（个）`, '按「几个拼成的」有序地数，不重复也不遗漏'],
        hint: '先数单个的，再数两个拼成的……',
      };
      return {
        q: `如图，一个平行四边形被 ${m - 1} 条斜线段和 ${n - 1} 条横线段分成 ${m * n} 个小平行四边形。图中一共有几个平行四边形？`, fig: figParaGrid(m, n), answer: [num(tot, '个')],
        steps: [`只看一排：有 ${m} 个小格，能组成 ${row(m)} 种不同宽度的平行四边形`, `只看一列：有 ${n} 个小格，能组成 ${row(n)} 种不同高度的平行四边形`, '每一种宽度配上每一种高度，都正好是图中的一个平行四边形', `一共 ${cm} × ${cn} = ${tot}（个）`],
        hint: '先只看一排有几个，再只看一列有几个',
      };
    },
  },
  {
    id: 'g4a-x-count-trap', grade: 4, term: 1, unit: '平行四边形和梯形', name: '数梯形', pool: 17,
    tip: '梯形的上底、下底在两条横线上，两条腰在两条斜线上：横线的选法 × 斜线的选法', level: 3,
    gen(r) {
      const trap = r.chance(0.45);
      const [rays, q] = trap ? r.pick([[2, 1], [2, 2], [3, 0], [3, 1], [3, 2], [4, 0], [4, 1], [4, 2]]) : r.pick([[3, 1], [3, 2], [3, 3], [4, 1], [4, 2], [4, 3], [5, 1], [5, 2], [5, 3]]);
      const lv = trap ? q + 2 : q + 1, tot = C2(lv) * C2(rays);
      const row = (k) => (k === 2 ? '1' : `${Array.from({ length: k - 1 }, (_, i) => k - 1 - i).join(' + ')} = ${C2(k)}`);
      const q0 = trap
        ? `如图，在梯形里${q ? `画了 ${q} 条和上下底平行的线段` : ''}${q && rays > 2 ? '，还' : ''}${rays > 2 ? `画了 ${rays - 2} 条连接上下底的线段（这些斜线互不平行）` : ''}。图中一共有几个梯形？`
        : `如图，三角形里画了 ${q} 条和底边平行的线段，又从顶点向底边画了 ${rays - 2} 条线段。图中一共有几个梯形？`;
      return {
        q: q0, fig: figTriLines(rays, q, trap), answer: [num(tot, '个')],
        steps: [
          '梯形的上底和下底在两条互相平行的横线上，两条腰在两条不平行的斜线上',
          `横线一共 ${lv} 条（${trap ? '包括上底和下底' : '包括底边'}），任选两条做上下底：${row(lv)}（种）`,
          `斜线一共 ${rays} 条（包括${trap ? '两条腰' : '两条边'}），任选两条做腰：${row(rays)}（种）`,
          `一共 ${C2(lv)} × ${C2(rays)} = ${tot}（个）`,
        ],
        hint: '一个梯形由两条横线和两条斜线围成',
      };
    },
  },
];

PARA.push(
  {
    id: 'g4a-x-para-height', grade: 4, term: 1, unit: '平行四边形和梯形', name: '平行四边形的高有多长',
    tip: '高是垂直线段，比斜着的边短：一条边上的高不会超过和它相邻的那条边', level: 2,
    gen(r) {
      const [a, b] = r.until(() => [r.int(6, 20), r.int(4, 18)], ([x, y]) => x - y >= 2);
      if (r.chance(0.7)) {
        const over = r.chance(0.6), h = over ? r.int(b + 1, a - 1) : r.int(2, b - 1);
        const ans = over ? `${b} 厘米那条边上的高` : '两种都有可能';
        return {
          q: `一个平行四边形相邻的两条边分别长 ${a} 厘米和 ${b} 厘米，它的一条高是 ${h} 厘米。这条高是 {0}`,
          answer: [pickOne(r, ans, [`${a} 厘米那条边上的高`, `${b} 厘米那条边上的高`, '两种都有可能'])],
          steps: [
            '高是两条平行的边之间的垂直线段，和它相邻的边是斜着连过去的，垂直线段最短',
            `所以：${a} 厘米那条边上的高，不会超过相邻的 ${b} 厘米；${b} 厘米那条边上的高，不会超过相邻的 ${a} 厘米`,
            over ? `${h} 厘米比 ${b} 厘米长，不可能是 ${a} 厘米那条边上的高，只能是 ${b} 厘米那条边上的高` : `${h} 厘米比 ${b} 厘米和 ${a} 厘米都短，两条边上的高都可能是 ${h} 厘米`,
            over ? `最容易错选「${a} 厘米那条边上的高」：以为长边上的高就长，其实它被另一条边 ${b} 厘米「管着」` : '所以两种都有可能',
          ],
          hint: '高能比斜着的边长吗？',
        };
      }
      const can = r.bool();
      const ok = r.sample(Array.from({ length: a - 2 }, (_, i) => i + 2), can ? 1 : 3), bad = r.sample(Array.from({ length: 10 }, (_, i) => a + 1 + i), can ? 3 : 1);
      const ans = (can ? ok : bad)[0], opts = [...ok, ...bad].map((x) => `${x} 厘米`);
      return {
        q: `一个平行四边形相邻的两条边分别长 ${a} 厘米和 ${b} 厘米。下面${can ? '可能' : '不可能'}是它的高的是 {0}`,
        answer: [pickOne(r, `${ans} 厘米`, opts)],
        steps: [
          '高是垂直线段，比和它相邻的斜边短（最多一样长）',
          `${a} 厘米那条边上的高最长也只有 ${b} 厘米；${b} 厘米那条边上的高最长也只有 ${a} 厘米`,
          `所以这个平行四边形的高都不会超过 ${a} 厘米`,
          can ? `只有 ${ans} 厘米没超过 ${a} 厘米，可能是它的高` : `${ans} 厘米超过了 ${a} 厘米，不可能是它的高`,
        ],
        hint: '高最长能有多长？',
      };
    },
  },
  {
    id: 'g4a-x-para-perim', grade: 4, term: 1, unit: '平行四边形和梯形', name: '平行四边形和梯形的周长', process: true,
    tip: '平行四边形对边相等：周长 ÷ 2 = 相邻两边的和；等腰梯形两腰相等：周长 = 上底 + 下底 + 腰 × 2', level: 2,
    gen(r) {
      const f = r.int(0, 4);
      const [a, b] = r.until(() => [r.int(8, 40), r.int(5, 30)], ([x, y]) => x > y);
      const P = 2 * (a + b);
      if (f === 0) {
        const wire = r.bool();
        return {
          q: wire ? `用一根长 ${P} 厘米的铁丝正好围成一个平行四边形，其中一条边长 ${a} 厘米，和它相邻的边长多少厘米？` : `一个平行四边形的周长是 ${P} 厘米，一条边长 ${b} 厘米，和它相邻的边长多少厘米？`,
          answer: [num(wire ? b : a, '厘米')],
          steps: ['平行四边形的两组对边分别相等，周长 = (相邻两边的和) × 2', `相邻两边的和：${P} ÷ 2 = ${a + b}（厘米）`, `另一条边：${a + b} - ${wire ? a : b} = ${wire ? b : a}（厘米）`, `答：相邻的边长 ${wire ? b : a} 厘米。`],
        };
      }
      if (f === 1) return {
        q: `一个平行四边形的周长是 ${P} 厘米，相邻的两条边相差 ${a - b} 厘米。长边 {0}，短边 {1}`,
        answer: [num(a, '厘米', '长边'), num(b, '厘米', '短边')],
        steps: [`相邻两边的和：${P} ÷ 2 = ${a + b}（厘米）`, `和差问题：长边 = (${a + b} + ${a - b}) ÷ 2 = ${a}（厘米）`, `短边 = ${a} - ${a - b} = ${b}（厘米）`, '检查：(' + a + ' + ' + b + ') × 2 = ' + P + ' ✓'],
        hint: '先求相邻两边的和',
      };
      if (f === 2) {
        const k = r.int(2, 5), s1 = r.int(3, 15), s2 = s1 * k, PP = 2 * (s1 + s2);
        return {
          q: `一个平行四边形的周长是 ${PP} 厘米，长边是短边的 ${k} 倍。长边 {0}，短边 {1}`,
          answer: [num(s2, '厘米', '长边'), num(s1, '厘米', '短边')],
          steps: [`相邻两边的和：${PP} ÷ 2 = ${s1 + s2}（厘米）`, `和倍问题：短边是 1 份，长边是 ${k} 份，一共 ${k + 1} 份`, `短边：${s1 + s2} ÷ ${k + 1} = ${s1}（厘米），长边：${s1} × ${k} = ${s2}（厘米）`],
          hint: '周长 ÷ 2 是哪两条边的和？',
        };
      }
      const [top, bot, leg] = r.until(() => { const t = r.int(4, 20); return [t, t + r.int(4, 20), r.int(5, 20)]; }, ([t, b2, l]) => 2 * l > b2 - t + 2); // 腰要比两底差的一半长，梯形才画得出来
      const PT = top + bot + 2 * leg;
      if (f === 3) return {
        q: `一个等腰梯形的周长是 ${PT} 厘米，上底 ${top} 厘米，下底 ${bot} 厘米。它的一条腰长多少厘米？`, answer: [num(leg, '厘米')],
        steps: ['等腰梯形的两条腰相等', `两条腰一共：${PT} - ${top} - ${bot} = ${2 * leg}（厘米）`, `一条腰：${2 * leg} ÷ 2 = ${leg}（厘米）`, `答：一条腰长 ${leg} 厘米。`],
      };
      const lg = r.int(6, 20), d = r.int(1, lg - 3), tp = lg - d, bt = tp * 2, PP = tp + bt + 2 * lg;
      return {
        q: `一个等腰梯形的腰长 ${lg} 厘米，上底比腰短 ${d} 厘米，下底是上底的 2 倍。这个梯形的周长是多少厘米？`, answer: [num(PP, '厘米')],
        steps: [`上底：${lg} - ${d} = ${tp}（厘米）`, `下底：${tp} × 2 = ${bt}（厘米）`, `周长：${tp} + ${bt} + ${lg} × 2 = ${PP}（厘米）`, `答：周长是 ${PP} 厘米。`],
      };
    },
  },
  {
    id: 'g4a-x-trap-cut', grade: 4, term: 1, unit: '平行四边形和梯形', name: '梯形分出平行四边形', process: true,
    tip: 'DE∥AB 时 ABED 是平行四边形：DE = AB，BE = AD；梯形周长 = 三角形 DEC 的周长 + AD × 2', level: 2,
    gen(r) {
      const f = r.int(0, 3);
      const [AB, CD, EC] = r.until(() => [r.int(5, 15), r.int(5, 15), r.int(3, 15)], ([x, y, z]) => x + y > z + 1 && x + z > y + 1 && y + z > x + 1); // 三角形 DEC 要能画出来
      const AD = r.int(3, 15), BC = AD + EC;
      const pT = AB + EC + CD, PT = AB + BC + CD + AD;
      const head = '如图，梯形 ABCD 中，AD∥BC，从 D 画 DE∥AB，交 BC 于 E。';
      const base = ['DE∥AB，AD∥BE，所以 ABED 是平行四边形，DE = AB，BE = AD'];
      const rel = '梯形周长 = AB + BC + CD + AD，三角形 DEC 的周长 = DE + EC + CD；把 AB 换成 DE、BC 拆成 BE + EC，梯形周长 = 三角形 DEC 的周长 + AD + AD';
      if (f === 0) return {
        q: `${head}AD = ${AD} 厘米，三角形 DEC 的周长是 ${pT} 厘米。梯形 ABCD 的周长是多少厘米？`, fig: figTrapCut(), answer: [num(PT, '厘米')],
        steps: [...base, rel, `${pT} + ${AD} + ${AD} = ${PT}（厘米）`, `答：梯形的周长是 ${PT} 厘米。`], hint: 'BE 和哪条线段一样长？',
      };
      if (f === 1) return {
        q: `${head}梯形 ABCD 的周长是 ${PT} 厘米，AD = ${AD} 厘米。三角形 DEC 的周长是多少厘米？`, fig: figTrapCut(), answer: [num(pT, '厘米')],
        steps: [...base, rel, `三角形 DEC 的周长 = ${PT} - ${AD} - ${AD} = ${pT}（厘米）`, `答：三角形 DEC 的周长是 ${pT} 厘米。`], hint: '梯形的周长比三角形多了哪两段？',
      };
      if (f === 2) return {
        q: `${head}梯形 ABCD 的周长是 ${PT} 厘米，三角形 DEC 的周长是 ${pT} 厘米。AD 长多少厘米？`, fig: figTrapCut(), answer: [num(AD, '厘米')],
        steps: [...base, rel, `AD + AD = ${PT} - ${pT} = ${2 * AD}（厘米），AD = ${2 * AD} ÷ 2 = ${AD}（厘米）`, `答：AD 长 ${AD} 厘米。`], hint: '两个周长相差的是哪两段？',
      };
      return {
        q: `${head}AB = ${AB} 厘米，AD = ${AD} 厘米，BC = ${BC} 厘米，CD = ${CD} 厘米。三角形 DEC 的周长是多少厘米？`, fig: figTrapCut(), answer: [num(pT, '厘米')],
        steps: [...base, `DE = AB = ${AB} 厘米，EC = BC - BE = ${BC} - ${AD} = ${EC}（厘米）`, `三角形 DEC 的周长：${AB} + ${EC} + ${CD} = ${pT}（厘米）`, `答：三角形 DEC 的周长是 ${pT} 厘米。`], hint: 'DE 和 EC 各是多长？',
      };
    },
  },
  {
    id: 'g4a-x-quad-truth', grade: 4, term: 1, unit: '平行四边形和梯形', name: '四边形说法辨一辨',
    tip: '抓住定义里的关键词：平行四边形「两组对边分别平行」，梯形「只有一组对边平行」；举一个反例就能说明一句话是错的', level: 2,
    gen(r) {
      const wantTrue = r.bool();
      const pick = wantTrue ? [r.pick(PL_TRUE), ...r.sample(PL_FALSE, 3)] : [r.pick(PL_FALSE), ...r.sample(PL_TRUE, 3)];
      const ans = pick[0][0];
      const opts = r.shuffle(pick.map((x) => x[0]));
      const isT = (t) => PL_TRUE.some((x) => x[0] === t);
      const why = (t) => [...PL_TRUE, ...PL_FALSE].find((x) => x[0] === t)[1];
      return {
        q: `下面的说法中，${wantTrue ? '正确' : '错误'}的是 {0}`,
        answer: [pickOne(r, ans, opts)],
        steps: [...opts.map((t) => `「${t}」${isT(t) ? '对' : '错'}：${why(t)}`), `所以${wantTrue ? '正确' : '错误'}的是「${ans}」`],
        hint: '每一句都想一想有没有反例',
      };
    },
  },
);

// ---------- 条形统计图 ----------
/** 纵向条形统计图：每格 step；labels=false 时纵轴不写数；cover 号直条被遮住 */
function barFig(cats, vals, step, unit, { labels = true, cover = -1 } = {}) {
  const G = Math.ceil(Math.max(...vals) / step) + 1;
  const x0 = 58, y0 = 215, ch = 180, gh = ch / G, W = x0 + 30 + cats.length * 72;
  let s = '';
  for (let i = 0; i <= G; i++) {
    const y = y0 - i * gh;
    s += `<line x1="${x0}" y1="${y.toFixed(1)}" x2="${W - 12}" y2="${y.toFixed(1)}" stroke="${labels ? '#c2cbd8' : '#7b899e'}" stroke-width="${labels ? '1' : '1.3'}"/>`;
    if (!labels && i > 0) s += `<line x1="${x0 - 5}" y1="${y.toFixed(1)}" x2="${x0}" y2="${y.toFixed(1)}" stroke="${C.line}" stroke-width="1.5"/>`;
    if (labels || i === 0) s += fig.text(x0 - 8, y, i * step, { size: 12, anchor: 'end' });
  }
  s += ln([x0, y0], [W - 8, y0], { w: 2 }) + ln([x0, y0], [x0, y0 - ch - 18], { w: 2 }) + fig.text(x0 - 4, 12, `（${unit}）`, { size: 12, anchor: 'end' });
  cats.forEach((c, i) => {
    const x = x0 + 22 + i * 72, h = (vals[i] / step) * gh;
    if (i === cover) s += `<rect x="${x - 8}" y="${(y0 - ch).toFixed(1)}" width="52" height="${ch.toFixed(1)}" rx="10" fill="#c9cfd8"/>` + fig.text(x + 18, y0 - ch / 2, '?', { size: 26, weight: 'bold', color: '#5b6577' });
    else s += `<rect x="${x}" y="${(y0 - h).toFixed(1)}" width="36" height="${h.toFixed(1)}" fill="${C.fill}" stroke="${C.line}" stroke-width="1.5"/>`;
    s += fig.text(x + 18, y0 + 16, c, { size: 13 });
  });
  return fig.raw(W, 240, s);
}
const BAR_T = [
  { t: '四（1）班同学最喜欢的运动', cats: ['跳绳', '足球', '篮球', '乒乓球'], unit: '人', who: '人数', cap: 2 },
  { t: '学校各兴趣小组的人数', cats: ['美术', '书法', '科技', '合唱'], unit: '人', who: '人数', cap: 10 },
  { t: '各年级回收的废纸', cats: ['三年级', '四年级', '五年级', '六年级'], unit: '千克', who: '质量' },
  { t: '文具店一周卖出的文具', cats: ['铅笔', '橡皮', '尺子', '本子'], unit: '件', who: '数量' },
  { t: '小明家四个季度的用电量', cats: ['一季度', '二季度', '三季度', '四季度'], unit: '千瓦时', who: '用电量' },
  { t: '同学们最喜欢的水果', cats: ['苹果', '香蕉', '葡萄', '西瓜'], unit: '人', who: '人数', cap: 10 },
  { t: '果园里各种果树的棵数', cats: ['桃树', '梨树', '苹果树', '杏树'], unit: '棵', who: '棵数' },
];
/** 每格表示 step 时合适的统计场景（人数类的数不能太大） */
const barT = (r, step) => r.pick(BAR_T.filter((T) => (T.cap ?? 1e9) >= step));

const BAR = [
  {
    id: 'g4a-x-bar-scale', grade: 4, term: 1, unit: '条形统计图', name: '倒推一格表示几',
    tip: '纵轴的数看不清时，用已知的那个直条倒推：一格表示的数 = 已知的数量 ÷ 它的格数', level: 2,
    gen(r) {
      const step = r.pick([2, 4, 5, 10, 20, 25, 50, 100]), T = barT(r, step);
      const cells = r.until(() => T.cats.map(() => r.int(1, 9)), (v) => new Set(v).size === v.length);
      const vals = cells.map((c) => c * step);
      const f = r.int(0, 1);
      const figure = barFig(T.cats, vals, step, T.unit, { labels: false });
      if (f === 0) {
        const [i, j] = r.sample([0, 1, 2, 3], 2);
        return {
          q: `${T.t}如图，纵轴上的数被擦掉了，只知道${T.cats[i]}是 ${vals[i]} ${T.unit}。${T.cats[j]}是多少${T.unit}？`, fig: figure, answer: [num(vals[j], T.unit)],
          steps: [`${T.cats[i]}的直条有 ${cells[i]} 格，表示 ${vals[i]} ${T.unit}`, `一格表示：${vals[i]} ÷ ${cells[i]} = ${step}（${T.unit}）`, `${T.cats[j]}的直条有 ${cells[j]} 格：${cells[j]} × ${step} = ${vals[j]}（${T.unit}）`],
          hint: '先算出一格表示多少',
        };
      }
      const [i, j] = r.sample([0, 1, 2, 3], 2).sort((x, y) => cells[y] - cells[x]);
      const d = vals[i] - vals[j], tot = sum(vals);
      return {
        q: `${T.t}如图，纵轴上的数被擦掉了，只知道${T.cats[i]}比${T.cats[j]}多 ${d} ${T.unit}。四项一共是多少${T.unit}？`, fig: figure, answer: [num(tot, T.unit)],
        steps: [`${T.cats[i]}有 ${cells[i]} 格，${T.cats[j]}有 ${cells[j]} 格，多 ${cells[i] - cells[j]} 格`, `${cells[i] - cells[j]} 格表示 ${d} ${T.unit}，一格表示 ${d} ÷ ${cells[i] - cells[j]} = ${step}（${T.unit}）`, `四个直条一共 ${cells.join(' + ')} = ${sum(cells)}（格）`, `${sum(cells)} × ${step} = ${tot}（${T.unit}）`],
        hint: '多出来的几格表示多少？',
      };
    },
  },
  {
    id: 'g4a-x-bar-missing', grade: 4, term: 1, unit: '条形统计图', name: '被遮住的直条', process: true,
    tip: '用总数减去看得见的几项，就是被遮住的那一项；再接着比较', level: 2,
    gen(r) {
      const step = r.pick([2, 5, 10, 20, 50]), T = barT(r, step);
      const o = r.until(() => {
        const cells = T.cats.map(() => r.int(1, 9)), vals = cells.map((c) => c * step), cv = r.int(0, 3);
        const others = [0, 1, 2, 3].filter((k) => k !== cv);
        const times = others.filter((k) => vals[cv] % vals[k] === 0 && vals[cv] > vals[k]);
        return { vals, cv, others, times };
      }, (o) => new Set(o.vals).size === 4);
      const { vals, cv, others, times } = o;
      const tot = sum(vals), x = vals[cv], seen = others.map((k) => vals[k]);
      let q2, a2, st2;
      if (times.length && r.chance(0.6)) {
        const k = r.pick(times);
        q2 = `${T.cats[cv]}是${T.cats[k]}的 {1} 倍`; a2 = num(x / vals[k]); st2 = `${x} ÷ ${vals[k]} = ${x / vals[k]}，${T.cats[cv]}是${T.cats[k]}的 ${x / vals[k]} 倍`;
      } else {
        const k = r.pick(others), more = x >= vals[k];
        q2 = `${T.cats[cv]}比${T.cats[k]}${more ? '多' : '少'} {1} ${T.unit}`; a2 = num(Math.abs(x - vals[k]));
        st2 = `${more ? `${x} - ${vals[k]}` : `${vals[k]} - ${x}`} = ${Math.abs(x - vals[k])}（${T.unit}）`;
        if (x === vals[k]) { q2 = `${T.cats[cv]}和${T.cats[k]}一共 {1} ${T.unit}`; a2 = num(x + vals[k]); st2 = `${x} + ${vals[k]} = ${x + vals[k]}（${T.unit}）`; }
      }
      return {
        q: `${T.t}如图，${T.cats[cv]}的直条被墨水遮住了。已知四项一共是 ${tot} ${T.unit}。${T.cats[cv]}是 {0} ${T.unit}，${q2}`,
        fig: barFig(T.cats, vals, step, T.unit, { cover: cv }), answer: [num(x), a2],
        steps: [`纵轴每格表示 ${step} ${T.unit}`, `看得见的三项：${others.map((k) => `${T.cats[k]} ${vals[k]}`).join('，')}`, `${T.cats[cv]}：${tot} - ${seen.join(' - ')} = ${x}（${T.unit}）`, st2],
        hint: '总数减去看得见的',
      };
    },
  },
  {
    id: 'g4a-x-bar-plan', grade: 4, term: 1, unit: '条形统计图', name: '画图时一格表示几',
    tip: '最大的数要画得下，直条又尽量长：从小到大试，找第一个能画下最大数的', level: 2,
    gen(r) {
      const S = [1, 2, 5, 10, 20, 50, 100, 200, 500], G = r.pick([8, 10, 12]);
      const si = r.int(1, S.length - 3), s = S[si], sp = S[si - 1], T = barT(r, s);
      const M = r.int(G * sp + 1, G * s);
      const o = r.until(() => {
        const [big, k] = r.sample([0, 1, 2, 3], 2);
        const vals = T.cats.map(() => r.int(Math.max(1, Math.floor(M / 4)), M - 1));
        vals[big] = M; vals[k] = s * r.int(Math.max(1, Math.ceil(M / 4 / s)), Math.floor((M - 1) / s));
        return { vals, big, k };
      }, (o) => new Set(o.vals).size === 4 && o.vals[o.k] < M);
      const { vals, big, k } = o;
      const opts = [sp, s, S[si + 1], S[si + 2]].map(String);
      return {
        q: `${T.t}：${T.cats.map((c, i) => `${c} ${vals[i]} ${T.unit}`).join('，')}。画条形统计图时纵轴一共有 ${G} 格，要让最长的直条画得下、又尽量长，每格表示 {0} ${T.unit}最合适；这时${T.cats[k]}的直条要画 {1} 格`,
        answer: [pickOne(r, String(s), opts), num(vals[k] / s, '格')],
        steps: [
          `最大的数是${T.cats[big]}的 ${M} ${T.unit}`,
          `每格表示 ${sp}：${G} 格最多表示 ${G} × ${sp} = ${G * sp}，比 ${M} 小，画不下`,
          `每格表示 ${s}：${G} 格最多表示 ${G * s}，画得下；每格表示 ${S[si + 1]} 或 ${S[si + 2]} 也画得下，但直条太短，不好比较`,
          `所以每格表示 ${s} 最合适。${T.cats[k]}：${vals[k]} ÷ ${s} = ${vals[k] / s}（格）`,
        ],
        hint: `${G} 格最多能表示多少？`,
      };
    },
  },
  {
    id: 'g4a-x-bar-clues', grade: 4, term: 1, unit: '条形统计图', name: '根据线索补统计数据', process: true,
    tip: '把其中一项看作 1 份，用「多几」「几倍」把别的项都说成份数，再从总数里去掉多出来的', level: 3,
    gen(r) {
      const T = barT(r, 10), u = T.unit;
      const o = r.until(() => {
        const ix = r.shuffle([0, 1, 2, 3]), [B, A, Cc, D] = ix; // B 是「1 份」
        const vb = r.int(6, 40), d1 = r.int(3, 20), k = r.int(2, 3), f = r.int(0, 1);
        const vals = [];
        vals[B] = vb; vals[A] = vb + d1; vals[Cc] = k * vb;
        vals[D] = f === 0 ? r.int(5, 60) : vb - r.int(2, Math.max(2, vb - 3));
        return { B, A, Cc, D, vb, d1, k, f, vals, d2: vb - vals[D] };
      }, (o) => o.vals.every((v) => v > 0) && new Set(o.vals).size === 4);
      const { B, A, Cc, D, vb, d1, k, f, vals, d2 } = o, tot = sum(vals), N = T.cats;
      const ask = r.pick(f === 0 ? [B, A, Cc] : [B, A, Cc, D]);
      const clues = [`${N[A]}比${N[B]}多 ${d1} ${u}`, `${N[Cc]}是${N[B]}的 ${k} 倍`, f === 0 ? `${N[D]}是 ${vals[D]} ${u}` : `${N[D]}比${N[B]}少 ${d2} ${u}`];
      const parts = f === 0 ? 2 + k : 3 + k, rest = f === 0 ? tot - vals[D] - d1 : tot - d1 + d2;
      return {
        q: `${T.t}统计表被弄脏了，只知道：四项一共 ${tot} ${u}，${r.shuffle(clues).join('，')}。${N[ask]}是多少${u}？`,
        answer: [num(vals[ask], u)],
        steps: [
          `把${N[B]}看作 1 份：${N[A]}是 1 份多 ${d1}，${N[Cc]}是 ${k} 份${f === 0 ? `，${N[D]}是 ${vals[D]}，不用份数表示` : `，${N[D]}是 1 份少 ${d2}`}`,
          f === 0 ? `去掉${N[D]}和多出来的 ${d1}：${tot} - ${vals[D]} - ${d1} = ${rest}，正好是 1 + 1 + ${k} = ${parts}（份）` : `去掉多出来的 ${d1}、补上少的 ${d2}：${tot} - ${d1} + ${d2} = ${rest}，正好是 1 + 1 + ${k} + 1 = ${parts}（份）`,
          `1 份：${rest} ÷ ${parts} = ${vb}（${u}），就是${N[B]}`,
          ask === B ? `所以${N[B]}是 ${vb} ${u}` : ask === A ? `${N[A]}：${vb} + ${d1} = ${vals[A]}（${u}）` : ask === Cc ? `${N[Cc]}：${vb} × ${k} = ${vals[Cc]}（${u}）` : f === 0 ? `${N[D]}题目里已经给了：${vals[D]} ${u}` : `${N[D]}：${vb} - ${d2} = ${vals[D]}（${u}）`,
        ],
        hint: `把${N[B]}看作 1 份`,
      };
    },
  },
];

export default [...BIG, ...AREA, ...ANGLE, ...PARA, ...BAR];
