// 一二年级拓展题（思维题）：孩子已经读四年级，一二年级的内容只练思维——培优 / 数学思维课里的题型。
// 单元名和 g1.js / g2.js 里那一册的单元一字不差，App 里会归到同一个单元下面。
// 讲解可以用四年级会的方法：画图、列表、假设、乘除法。
import { fig, readInt } from '../js/lib.js';

// ================= 局部工具 =================
const num = (value, o = {}) => ({ kind: 'num', value, ...o });
const pick = (options, value, o = {}) => ({ kind: 'choice', options, value, ...o });
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const sum = (arr) => arr.reduce((x, y) => x + y, 0);
const C = fig.colors, T = fig.text;
const CN = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
const WEEK = ['日', '一', '二', '三', '四', '五', '六'];
const hm = (h, m) => `${h}:${String(m).padStart(2, '0')}`;
const tri = (n) => (n * (n + 1)) / 2;

/** 正确答案 ans + 干扰项 others（按顺序取，去重）凑够 k 个，打乱 */
function opts(r, ans, others, k = 4) {
  const out = [ans];
  for (const x of others) { if (out.length >= k) break; if (!out.includes(x)) out.push(x); }
  return r.shuffle(out);
}
/** 全排列 */
function perms(arr) {
  if (arr.length <= 1) return [arr.slice()];
  const out = [];
  arr.forEach((x, i) => { for (const p of perms([...arr.slice(0, i), ...arr.slice(i + 1)])) out.push([x, ...p]); });
  return out;
}
/** 一排圆圈：marks 里的位置画 ●，其余 ○ */
const dots = (n, marks = []) => range(1, n).map((i) => (marks.includes(i) ? '●' : '○')).join('');

// ================= 配图 =================
const ST = `stroke="${C.line}" stroke-width="2.5" stroke-linejoin="round"`;
const ln = (x1, y1, x2, y2, extra = ST) => `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" ${extra}/>`;

/** 大三角形：从顶点向底边画 n - 1 条线（底边分成 n 段），再画 h - 1 条横线（连底边一共 h 条横线） */
function fanFig(n, h) {
  const ax = 180, ay = 14, by = 236, xl = 16, xr = 344;
  let s = `<polygon points="${ax},${ay} ${xl},${by} ${xr},${by}" fill="${C.fill}" ${ST}/>`;
  for (let i = 1; i < n; i++) s += ln(ax, ay, xl + ((xr - xl) * i) / n + (i % 2 ? 9 : -7), by);
  for (let j = 1; j < h; j++) {
    const f = 0.2 + (0.7 * j) / h, y = ay + (by - ay) * f;
    s += ln(ax + (xl - ax) * f, y, ax + (xr - ax) * f, y);
  }
  return fig.raw(360, 250, s);
}
/** cols 列 rows 行的方格图（小格是正方形） */
function gridFig(cols, rows) {
  const c = Math.min(62, Math.floor(320 / cols)), o = 14, W = cols * c, H = rows * c;
  let s = `<rect x="${o}" y="${o}" width="${W}" height="${H}" fill="${C.fill}" ${ST}/>`;
  for (let i = 1; i < cols; i++) s += ln(o + i * c, o, o + i * c, o + H);
  for (let j = 1; j < rows; j++) s += ln(o, o + j * c, o + W, o + j * c);
  return fig.raw(W + 2 * o, H + 2 * o, s);
}
/** 一条线上的点 A、B、C……，相邻两点间标长度 ds（厘米） */
function segLineFig(ds) {
  const tot = sum(ds), W = 440, x0 = 30, y = 40, L = W - 2 * x0;
  const xs = [x0];
  ds.forEach((d) => xs.push(xs.at(-1) + (L * (d + 1.2)) / (tot + 1.2 * ds.length)));
  let s = ln(x0, y, xs.at(-1), y, `stroke="${C.line}" stroke-width="3"`);
  xs.forEach((x, i) => { s += `<circle cx="${x.toFixed(1)}" cy="${y}" r="5" fill="${C.line}"/>` + T(x, y - 20, 'ABCDEF'[i], { size: 16, weight: 'bold' }); });
  ds.forEach((d, i) => { s += T((xs[i] + xs[i + 1]) / 2, y + 22, `${d} cm`, { size: 14, color: C.acc }); });
  return fig.raw(W, 76, s);
}
/** 两个圈的重叠图 */
function vennFig(la, lb, mid, out = '') {
  const st = `stroke="${C.line}" stroke-width="2.5"`;
  let s = `<rect x="6" y="6" width="368" height="208" rx="12" fill="#fff" stroke="${C.dash}" stroke-width="2" stroke-dasharray="6 4"/>`;
  s += `<circle cx="140" cy="112" r="82" fill="${C.fill}" fill-opacity="0.8" ${st}/><circle cx="240" cy="112" r="82" fill="${C.fill2}" fill-opacity="0.7" ${st}/><circle cx="140" cy="112" r="82" fill="none" ${st}/>`;
  s += T(105, 112, la, { size: 15, weight: 'bold' }) + T(275, 112, lb, { size: 15, weight: 'bold' }) + T(190, 112, mid, { size: 14, weight: 'bold', color: C.acc });
  if (out) s += T(190, 205, out, { size: 14, color: C.dash });
  return fig.raw(380, 220, s);
}
/** 三角形数阵：6 个圈，vals 依次是 上角、左下角、右下角、左边中间、底边中间、右边中间（'' 表示空圈） */
function triCircleFig(vals) {
  const P = [[150, 26], [26, 226], [274, 226]];
  const M = [[(P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2], [(P[1][0] + P[2][0]) / 2, P[1][1]], [(P[0][0] + P[2][0]) / 2, (P[0][1] + P[2][1]) / 2]];
  let s = `<polygon points="${P.map((p) => p.join(',')).join(' ')}" fill="none" ${ST}/>`;
  [...P, ...M].forEach(([x, y], i) => {
    s += `<circle cx="${x}" cy="${y}" r="21" fill="#fff" ${ST}/>`;
    if (vals[i] !== '') s += T(x, y + 1, String(vals[i]), { size: 19, weight: 'bold', color: vals[i] === '?' ? C.acc : C.text });
  });
  return fig.raw(300, 252, s);
}
/** n 张纸条粘成一长条（上下错开画，看得清重叠部分） */
function stripsFig(n, a, c) {
  const u = 300 / (n * a - (n - 1) * c), h = 26, o = 12;
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = o + i * (a - c) * u, y = o + (i % 2) * 18;
    s += `<rect x="${x.toFixed(1)}" y="${y}" width="${(a * u).toFixed(1)}" height="${h}" fill="${i % 2 ? C.fill2 : C.fill}" fill-opacity="0.85" stroke="${C.line}" stroke-width="2"/>`;
  }
  const x1 = o + (a - c) * u, x2 = o + a * u, yb = o + h + 26;
  s += ln(x1, yb, x2, yb, `stroke="${C.acc}" stroke-width="3"`) + ln(x1, yb - 5, x1, yb + 5, `stroke="${C.acc}" stroke-width="2"`) + ln(x2, yb - 5, x2, yb + 5, `stroke="${C.acc}" stroke-width="2"`);
  s += T((x1 + x2) / 2, yb + 16, '重叠', { size: 13, color: C.acc });
  return fig.raw(330, yb + 30, s);
}
/** 数墙：rows 从顶到底，每行依次 1, 2, 3... 块砖 */
function wallFig(rows) {
  const n = rows.length, bw = 64, bh = 36, pad = 14, W = n * bw + 2 * pad, H = n * bh + 2 * pad;
  let s = '';
  rows.forEach((row, i) => {
    const x0 = pad + ((n - row.length) * bw) / 2, y = pad + i * bh;
    row.forEach((v, j) => {
      const x = x0 + j * bw, isQ = v === '?';
      const fill = isQ ? C.fill2 : v === '' ? '#fff' : C.fill;
      s += `<rect x="${x.toFixed(1)}" y="${y}" width="${bw}" height="${bh}" fill="${fill}" ${ST}/>`;
      if (v !== '') s += T(x + bw / 2, y + bh / 2 + 1, String(v), { size: 18, weight: 'bold', color: isQ ? C.acc : C.text });
    });
  });
  return fig.raw(W, H, s);
}
/** 图形规律前几幅小图：kind = stair | cross | stickSq | stickTri | rectDot */
function patternFig(kind, count = 3) {
  const bw = kind === 'stickSq' ? 128 : 112, bh = 104, gap = 12, pad = 10;
  const W = count * bw + (count - 1) * gap + 2 * pad, H = bh + 30;
  let s = '';
  for (let k = 1; k <= count; k++) {
    const ox = pad + (k - 1) * (bw + gap), cx = ox + bw / 2, cy = bh / 2 + 4;
    s += `<rect x="${ox}" y="4" width="${bw}" height="${bh}" rx="10" fill="#fff" stroke="${C.dash}" stroke-width="1.5" stroke-dasharray="5 4"/>`;
    if (kind === 'stair') {
      const d = 17, y0 = cy - ((k - 1) * d) / 2;
      for (let r = 0; r < k; r++) for (let c = 0; c <= r; c++) {
        const x = ox + 22 + c * d, y = y0 + r * d;
        s += `<circle cx="${x}" cy="${y}" r="5.5" fill="${C.line}"/>`;
      }
    } else if (kind === 'cross') {
      const d = 14;
      s += `<circle cx="${cx}" cy="${cy}" r="5" fill="${C.acc}"/>`;
      for (let i = 1; i < k; i++) {
        for (const [dx, dy] of [[i * d, 0], [-i * d, 0], [0, i * d], [0, -i * d]]) {
          s += `<circle cx="${cx + dx}" cy="${cy + dy}" r="5" fill="${C.line}"/>`;
        }
      }
    } else if (kind === 'stickSq') {
      const u = 32, x0 = cx - (k * u) / 2, y0 = cy - u / 2;
      for (let i = 0; i <= k; i++) s += ln(x0 + i * u, y0, x0 + i * u, y0 + u, `stroke="${C.line}" stroke-width="3.2" stroke-linecap="round"`);
      for (let i = 0; i < k; i++) {
        s += ln(x0 + i * u, y0, x0 + (i + 1) * u, y0, `stroke="${C.line}" stroke-width="3.2" stroke-linecap="round"`);
        s += ln(x0 + i * u, y0 + u, x0 + (i + 1) * u, y0 + u, `stroke="${C.line}" stroke-width="3.2" stroke-linecap="round"`);
      }
      for (let i = 0; i <= k; i++) {
        s += `<circle cx="${x0 + i * u}" cy="${y0}" r="3.5" fill="${C.acc}"/><circle cx="${x0 + i * u}" cy="${y0 + u}" r="3.5" fill="${C.acc}"/>`;
      }
    } else if (kind === 'stickTri') {
      const u = 28, h = 25, wTot = ((k + 1) * u) / 2, x0 = cx - wTot / 2, yb = cy + h / 2, yt = cy - h / 2;
      const pts = range(0, k + 1).map((i) => [x0 + (i * u) / 2, i % 2 === 0 ? yb : yt]);
      for (let i = 0; i < k; i++) {
        const [a, b, c] = [pts[i], pts[i + 1], pts[i + 2]];
        s += ln(a[0], a[1], b[0], b[1], `stroke="${C.line}" stroke-width="3" stroke-linecap="round"`);
        s += ln(b[0], b[1], c[0], c[1], `stroke="${C.line}" stroke-width="3" stroke-linecap="round"`);
        s += ln(a[0], a[1], c[0], c[1], `stroke="${C.line}" stroke-width="3" stroke-linecap="round"`);
      }
      for (const [px, py] of pts) s += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="3.2" fill="${C.acc}"/>`;
    } else {
      const d = 17, cols = k + 1, rows = k, x0 = cx - ((cols - 1) * d) / 2, y0 = cy - ((rows - 1) * d) / 2;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) s += `<circle cx="${x0 + c * d}" cy="${y0 + r * d}" r="5" fill="${C.line}"/>`;
    }
    s += T(cx, bh + 18, `图 ${k}`, { size: 14, weight: 'bold' });
  }
  return fig.raw(W, H, s);
}
/** 带 ★ 标记的方格图（sr 行 sc 列，1-indexed） */
function gridStarFig(cols, rows, sr, sc) {
  const c = Math.min(62, Math.floor(320 / cols)), o = 14, W = cols * c, H = rows * c;
  let s = `<rect x="${o}" y="${o}" width="${W}" height="${H}" fill="${C.fill}" ${ST}/>`;
  s += `<rect x="${o + (sc - 1) * c}" y="${o + (sr - 1) * c}" width="${c}" height="${c}" fill="${C.fill2}"/>`;
  for (let i = 1; i < cols; i++) s += ln(o + i * c, o, o + i * c, o + H);
  for (let j = 1; j < rows; j++) s += ln(o, o + j * c, o + W, o + j * c);
  s += T(o + (sc - 0.5) * c, o + (sr - 0.5) * c + 1, '★', { size: Math.min(28, c * 0.55), color: C.acc, weight: 'bold' });
  return fig.raw(W + 2 * o, H + 2 * o, s);
}
/** 带 ★ 的分层扇形三角形：n 段底边，h 层（h 条横线），starSeg ∈ 1..n，starBand ∈ 1..h（从顶往下数第几层） */
function fanStarFig(n, h, starSeg, starBand) {
  const ax = 180, ay = 16, by = 236, xl = 20, xr = 340;
  const fs = [0];
  for (let j = 1; j < h; j++) fs.push(0.28 + (0.64 * j) / h);
  fs.push(1);
  const pt = (seg, band) => {
    const f = fs[band], bx = xl + ((xr - xl) * seg) / n;
    return [ax + (bx - ax) * f, ay + (by - ay) * f];
  };
  let s = `<polygon points="${ax},${ay} ${xl},${by} ${xr},${by}" fill="${C.fill}" ${ST}/>`;
  const p1 = pt(starSeg - 1, starBand - 1), p2 = pt(starSeg, starBand - 1), p3 = pt(starSeg, starBand), p4 = pt(starSeg - 1, starBand);
  s += `<polygon points="${[p1, p2, p3, p4].map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="${C.fill2}"/>`;
  for (let i = 1; i < n; i++) s += ln(ax, ay, xl + ((xr - xl) * i) / n, by);
  for (let j = 1; j < h; j++) { const [x1, y1] = pt(0, j), [x2, y2] = pt(n, j); s += ln(x1, y1, x2, y2); }
  const sx = (p1[0] + p2[0] + p3[0] + p4[0]) / 4, sy = (p1[1] + p2[1] + p3[1] + p4[1]) / 4 + (starBand === 1 ? 8 : 1);
  s += T(sx, sy, '★', { size: 18, color: C.acc, weight: 'bold' });
  return fig.raw(360, 252, s);
}
/** 边长为 m 的正三角形网格（金字塔） */
function triGridFig(m) {
  const side = 240, h = side * 0.866, ox = 60, oy = 20 + h;
  const pt = (r, c) => [ox + (c * side) / m + ((m - r) * side) / (2 * m), oy - ((m - r) * h) / m];
  const top = pt(0, 0), bl = pt(m, 0), br = pt(m, m);
  let s = `<polygon points="${top[0].toFixed(1)},${top[1].toFixed(1)} ${bl[0].toFixed(1)},${bl[1].toFixed(1)} ${br[0].toFixed(1)},${br[1].toFixed(1)}" fill="${C.fill}" ${ST}/>`;
  for (let r = 1; r < m; r++) {
    const a = pt(r, 0), b = pt(r, r); s += ln(a[0], a[1], b[0], b[1]);
    const c = pt(r, 0), d = pt(m, m - r); s += ln(c[0], c[1], d[0], d[1]);
    const e = pt(r, r), f = pt(m, r); s += ln(e[0], e[1], f[0], f[1]);
  }
  return fig.raw(360, Math.ceil(oy + 18), s);
}
/** 顶点引出多条射线组成角，标出相邻小角的度数 */
function angleFanFig(degs) {
  const ox = 180, oy = 188, L = 148, tot = sum(degs), start = 90 - tot / 2;
  let cur = start, s = '';
  const rad = (d) => (d * Math.PI) / 180;
  const end = (d, r = L) => [ox + r * Math.cos(rad(d)), oy - r * Math.sin(rad(d))];
  const [fx, fy] = end(start); s += ln(ox, oy, fx, fy, `stroke="${C.line}" stroke-width="2.8"`);
  degs.forEach((g, i) => {
    const nxt = cur + g, mid = (cur + nxt) / 2, [x2, y2] = end(nxt);
    s += ln(ox, oy, x2, y2, `stroke="${C.line}" stroke-width="2.8"`);
    const ar = 44 + (i % 2) * 10, [ax1, ay1] = end(cur, ar), [ax2, ay2] = end(nxt, ar);
    s += `<path d="M${ax1.toFixed(1)},${ay1.toFixed(1)} A${ar},${ar} 0 0,0 ${ax2.toFixed(1)},${ay2.toFixed(1)}" fill="none" stroke="${C.acc}" stroke-width="2"/>`;
    const [tx, ty] = end(mid, 96 + (i % 2) * 18);
    s += T(tx, ty, `${g}°`, { size: 14, weight: 'bold', color: C.acc });
    cur = nxt;
  });
  s += `<circle cx="${ox}" cy="${oy}" r="4.5" fill="${C.line}"/>`;
  return fig.raw(360, 210, s);
}
/** 多架平衡天平示意图：rows = [{ left: '1瓜 + 2梨', right: '1200克' }, ...] */
function scaleFig(rows) {
  const W = 400, rh = 96, H = rows.length * rh + 12;
  let s = '';
  rows.forEach((row, i) => {
    const y0 = 14 + i * rh, yb = y0 + 54, cx = W / 2;
    // 支点三角形
    s += `<polygon points="${cx},${yb} ${cx - 14},${yb + 24} ${cx + 14},${yb + 24}" fill="${C.fill}" ${ST}/>`;
    // 横梁与托盘
    s += ln(cx - 140, yb, cx + 140, yb, `stroke="${C.line}" stroke-width="3"`);
    s += `<rect x="${cx - 178}" y="${y0 + 10}" width="152" height="36" rx="8" fill="${C.fill}" stroke="${C.line}" stroke-width="2"/>`;
    s += `<rect x="${cx + 26}" y="${y0 + 10}" width="152" height="36" rx="8" fill="${C.fill2}" stroke="${C.line}" stroke-width="2"/>`;
    s += ln(cx - 102, y0 + 46, cx - 102, yb, `stroke="${C.line}" stroke-width="2.2"`);
    s += ln(cx + 102, y0 + 46, cx + 102, yb, `stroke="${C.line}" stroke-width="2.2"`);
    s += T(cx - 102, y0 + 29, row.left, { size: 15, weight: 'bold' });
    s += T(cx + 102, y0 + 29, row.right, { size: 15, weight: 'bold', color: C.acc });
    s += T(cx, y0 + 29, '=', { size: 18, weight: 'bold', color: C.dash });
  });
  return fig.raw(W, H, s);
}

// ================= 排位置 / 排名次推理 =================
// n 个人占 1..n 号位置（座位从左数，名次从第一名数）。线索 c = { t, a, b, k, ks, d, text }：
//   at：a 在 k 号；not：a 不在 ks 里；off：pos[a] - pos[b] = d；less：pos[a] < pos[b]；dist：a、b 相隔 m 个位置（不说谁在前）
function holds(c, P) {
  if (c.t === 'at') return P[c.a] === c.k;
  if (c.t === 'not') return !c.ks.includes(P[c.a]);
  if (c.t === 'off') return P[c.a] - P[c.b] === c.d;
  if (c.t === 'less') return P[c.a] < P[c.b];
  return Math.abs(P[c.a] - P[c.b]) === c.m;
}
/** 像人一样用排除法推：先用只说一个人的线索，再用两人之间的关系、「这个位置已经有人了」「这个位置只有他能去」。
 *  推出唯一结果时返回 { sol, steps }，推不动返回 null。W = { one(k), many(ks), slot(k), verb } 决定说法 */
function deduce(n, clues, names, W) {
  const D = names.map(() => new Set(range(1, n)));
  const steps = [];
  const list = (i) => [...D[i]].sort((x, y) => x - y);
  const show = (i) => `${names[i]}${D[i].size === 1 ? W.one(list(i)[0]) : W.many(list(i))}`;
  const restrict = (i, keep) => { const b = D[i].size; for (const v of [...D[i]]) if (!keep(v)) D[i].delete(v); return D[i].size < b; };
  for (const c of clues) {
    if (c.t === 'at' && restrict(c.a, (v) => v === c.k)) steps.push(`「${c.text}」：${show(c.a)}`);
    if (c.t === 'not' && restrict(c.a, (v) => !c.ks.includes(v))) steps.push(`「${c.text}」：${show(c.a)}`);
  }
  const used = new Set();
  const occ = names.map(() => new Map()); // occ[i]：因为「已经有人了」悄悄从 i 的可能里去掉的位置 → 占着的人
  for (let round = 0; round < 12; round++) {
    let changed = false;
    for (let i = 0; i < n; i++) {
      if (D[i].size !== 1 || used.has(i)) continue;
      used.add(i); const k = list(i)[0];
      for (let j = 0; j < n; j++) if (j !== i && D[j].has(k)) { restrict(j, (v) => v !== k); occ[j].set(k, i); changed = true; if (D[j].size === 1) steps.push(`${W.slot(k)}已经是${names[i]}了：${show(j)}`); }
    }
    for (const c of clues) {
      if (!['off', 'less', 'dist'].includes(c.t)) continue;
      const fit = (v, od, self) => {
        if (c.t === 'off') return self === c.a ? od.has(v - c.d) : od.has(v + c.d);
        if (c.t === 'dist') return od.has(v - c.m) || od.has(v + c.m);
        return self === c.a ? Math.max(...od) > v : Math.min(...od) < v;
      };
      const ctx = (other) => (D[other].size === n ? '' : `，${show(other)}`);
      const pre = [ctx(c.b), ctx(c.a)], ch = [];
      // 讲解里要点出：按这条线索本来能去、但已经被第三个人占了的位置
      const R = (x) => new Set([...D[x], ...occ[x].keys()]);
      const taken = [];
      for (const [self, other] of [[c.a, c.b], [c.b, c.a]]) {
        const Ro = R(other);
        for (const [v, j] of occ[self]) if (j !== c.a && j !== c.b && fit(v, Ro, self) && !taken.some(([u]) => u === v)) taken.push([v, j]);
      }
      for (const [self, other, k] of [[c.a, c.b, 0], [c.b, c.a, 1]]) if (restrict(self, (v) => fit(v, D[other], self))) ch.push({ self, k });
      if (!ch.length) continue;
      changed = true;
      taken.sort((x, y) => x[0] - y[0]);
      const note = taken.length ? `，${taken.map(([v, j]) => `${W.slot(v)}已经是${names[j]}了`).join('，')}` : '';
      if (ch.length === 2) steps.push(`「${c.text}」${note}：${show(c.a)}，${show(c.b)}`);
      else steps.push(`「${c.text}」${pre[ch[0].k]}${note}：${show(ch[0].self)}`);
    }
    for (let k = 1; k <= n; k++) {
      const who = range(0, n - 1).filter((i) => D[i].has(k));
      if (who.length === 1 && D[who[0]].size > 1) { restrict(who[0], (v) => v === k); changed = true; steps.push(`${W.slot(k)}只有${names[who[0]]}${W.verb}：${show(who[0])}`); }
    }
    if (D.some((d) => !d.size)) return null;
    if (D.every((d) => d.size === 1)) return { sol: D.map((d) => [...d][0]), steps };
    if (!changed) return null;
  }
  return null;
}

const W_SEAT = { one: (k) => `坐第 ${k} 个`, many: (ks) => `只能坐第 ${ks.join('、')} 个`, slot: (k) => `第 ${k} 个座位`, verb: '能坐' };
const W_RANK = { one: (k) => `是第 ${k} 名`, many: (ks) => `只能是第 ${ks.join('、')} 名`, slot: (k) => `第 ${k} 名`, verb: '能当' };
const PERM6 = perms([0, 1, 2, 3, 4, 5]);
/** 三角形数阵：6 个数 nums 放进 [上角, 左下角, 右下角, 左边中间, 底边中间, 右边中间]，三边的和 */
const triSides = (v) => [v[0] + v[3] + v[1], v[1] + v[4] + v[2], v[2] + v[5] + v[0]];

const SKILLS = [
  // ======================= 一年级上册 =======================
  {
    id: 'g1a-x-seat-logic', grade: 1, term: 1, unit: '位置', name: '排座位（推理）',
    tip: '先找能直接确定的人，再用「谁挨着谁」「谁在谁左边」一个一个排；排不出时想想这个位置还有谁能坐',
    level: 3, process: true,
    gen(r) {
      return r.until(() => {
        const n = r.pick([4, 5, 5]), names = r.names(n), P = r.shuffle(range(1, n)); // P[i]：第 i 个人从左数坐第几个
        const cand = [];
        for (let i = 0; i < n; i++) {
          const p = P[i], x = names[i];
          if (p === 1) cand.push({ t: 'at', a: i, k: 1, text: `${x}坐在最左边` });
          if (p === n) cand.push({ t: 'at', a: i, k: n, text: `${x}坐在最右边` });
          if (n === 5 && p === 3) cand.push({ t: 'at', a: i, k: 3, text: `${x}坐在正中间` });
          if (p !== 1 && p !== n) cand.push({ t: 'not', a: i, ks: [1, n], text: `${x}不坐在两头` });
          else cand.push({ t: 'not', a: i, ks: [p === 1 ? n : 1], text: `${x}不坐在最${p === 1 ? '右' : '左'}边` });
          for (let j = 0; j < n; j++) {
            if (j === i) continue;
            const d = P[i] - P[j], y = names[j], side = d > 0 ? '右' : '左';
            if (Math.abs(d) === 1) cand.push({ t: 'off', a: i, b: j, d, text: `${x}紧挨着坐在${y}的${side}边` });
            if (Math.abs(d) >= 2) cand.push({ t: 'off', a: i, b: j, d, text: `${x}坐在${y}的${side}边，中间隔着 ${Math.abs(d) - 1} 人` });
            if (d <= -2) cand.push({ t: 'less', a: i, b: j, text: `${x}坐在${y}的左边（不一定挨着）` });
            if (i < j) cand.push({ t: 'dist', a: i, b: j, m: Math.abs(d), text: Math.abs(d) === 1 ? `${x}和${y}挨着坐` : `${x}和${y}中间隔着 ${Math.abs(d) - 1} 人` });
          }
        }
        const clues = [], seen = new Set();
        for (const c of r.shuffle(cand)) {
          const key = c.b == null ? `u${c.a}` : `p${Math.min(c.a, c.b)}-${Math.max(c.a, c.b)}`;
          if (seen.has(key) || (c.t === 'at' && clues.some((x) => x.t === 'at'))) continue;
          seen.add(key); clues.push(c);
          if (clues.length >= (n === 4 ? 3 : r.pick([3, 4]))) break;
        }
        const res = deduce(n, clues, names, W_SEAT);
        if (!res || res.steps.length < 3 || res.steps.length > 6) return null;
        const direct = clues.filter((c) => c.t === 'at').map((c) => c.k);
        const slot = r.pick(range(1, n).filter((s) => !direct.includes(s)));
        const order = range(1, n).map((s) => names[P.indexOf(s)]), ans = order[slot - 1];
        return {
          q: `${CN[n]}个小朋友坐成一排：${names.join('、')}。${clues.map((c) => c.text).join('；')}。从左往右数，第 ${slot} 个是谁？`,
          answer: [pick(r.shuffle(names), ans)],
          steps: [`把座位从左往右编成 1～${n} 号，一条一条用线索：`, ...res.steps, `从左往右排好：${order.join('、')}`, `答：从左数第 ${slot} 个是${ans}。`],
          hint: '先用能直接确定位置的那条线索',
        };
      }, (x) => x);
    },
  },
  {
    id: 'g1a-x-grid-pos', grade: 1, term: 1, unit: '位置', name: '方阵里的位置',
    tip: '先算一行有几人、一共几行（同一个人从两头数被数了两次，要减 1），再用乘法',
    level: 3, process: true,
    gen(r) {
      const p = r.name(), form = r.int(0, 3), ctx = r.pick(['做操', '升旗', '照集体照', '参加入场式', '跳集体舞']);
      const pre = `同学们${ctx}时站成一个长方形队伍，每一行的人数同样多。`;
      if (form === 0) {
        const a = r.int(2, 7), b = r.int(2, 7), c = r.int(2, 6), d = r.int(2, 6), row = a + b - 1, col = c + d - 1;
        return {
          q: `${pre}${p}从左往右数是第 ${a} 个，从右往左数是第 ${b} 个；从前往后数是第 ${c} 个，从后往前数是第 ${d} 个。这个队伍一共有几人？`,
          answer: [num(row * col, { unit: '人' })],
          steps: [`先看${p}站的这一行：从左数到${p}有 ${a} 人，从右数到${p}有 ${b} 人，${p}被数了两次`, `一行有：${a} + ${b} - 1 = ${row}（人）`, `再看${p}站的这一列：${c} + ${d} - 1 = ${col}（人），一列 ${col} 人就是有 ${col} 行`, `${col} 行，每行 ${row} 人：${row} × ${col} = ${row * col}（人）`, `答：一共有 ${row * col} 人。`],
          hint: `${p}这一行有几人？`,
        };
      }
      if (form === 1) {
        const a = r.int(1, 6), b = r.int(1, 6), c = r.int(1, 5), d = r.int(1, 5), row = a + b + 1, col = c + d + 1;
        return {
          q: `${pre}${p}的左边有 ${a} 人，右边有 ${b} 人，前面有 ${c} 人，后面有 ${d} 人。这个队伍一共有几人？`,
          answer: [num(row * col, { unit: '人' })],
          steps: [`「左边、右边」说的是${p}这一行，别忘了${p}自己：${a} + ${b} + 1 = ${row}（人）`, `「前面、后面」说的是${p}这一列：${c} + ${d} + 1 = ${col}（人），也就是有 ${col} 行`, `${row} × ${col} = ${row * col}（人）`, `答：一共有 ${row * col} 人。`],
          hint: '前后左右的人数里都没算他自己',
        };
      }
      if (form === 2) {
        const M = r.int(5, 12), R = r.int(4, 9), a = r.int(2, M - 1), c = r.int(2, R - 1);
        return {
          q: `${pre}一共 ${R} 行，每行 ${M} 人。${p}从左往右数是第 ${a} 个，从前往后数在第 ${c} 行。从右往左数，${p}是第 {0} 个；从后往前数，${p}在第 {1} 行。`,
          answer: [num(M - a + 1), num(R - c + 1)],
          steps: [`一行 ${M} 人，${p}右边有：${M} - ${a} = ${M - a}（人）`, `从右往左数，先数这 ${M - a} 人，再数到${p}：${M - a} + 1 = ${M - a + 1}，是第 ${M - a + 1} 个`, `一共 ${R} 行，${p}后面还有：${R} - ${c} = ${R - c}（行）`, `从后往前数：${R - c} + 1 = ${R - c + 1}，在第 ${R - c + 1} 行`],
          hint: `${p}右边还有几人？`,
        };
      }
      const a = r.int(2, 7), b = r.int(1, 6), c = r.int(1, 5), d = r.int(2, 6), row = a + b, col = c + d;
      return {
        q: `${pre}${p}从左往右数是第 ${a} 个，${p}右边还有 ${b} 人；${p}前面有 ${c} 人，从后往前数${p}是第 ${d} 个。这个队伍一共有几人？`,
        answer: [num(row * col, { unit: '人' })],
        steps: [`这一行：从左数第 ${a} 个，已经把${p}算进去了，再加右边的 ${b} 人：${a} + ${b} = ${row}（人）`, `这一列：从后数第 ${d} 个也算上了${p}，再加前面的 ${c} 人：${c} + ${d} = ${col}（人），有 ${col} 行`, `${row} × ${col} = ${row * col}（人）`, `答：一共有 ${row * col} 人。`, '注意：「第几个」包括他自己，「有几人」不包括他自己'],
        hint: '「第几个」里有没有算他自己？',
      };
    },
  },
  {
    id: 'g1a-x-split-ways', grade: 1, term: 1, unit: '10以内数的认识和加减法', name: '分一分，有几种分法',
    tip: '有顺序地列：三个数从小到大排，先定最小的，再定中间的，最后一个用减法算，不重复不遗漏',
    level: 3,
    gen(r) {
      const form = r.int(0, 3);
      const byMin = (L) => [...new Set(L.map((x) => x[0]))].map((a) => `最小的是 ${a}：${L.filter((x) => x[0] === a).map((x) => x.join(' + ')).join('，')}`);
      if (form === 0 || form === 3) {
        const n = form === 0 ? r.int(6, 13) : r.int(12, 22), cap = form === 0 ? n : 9, L = [];
        for (let a = 1; a <= cap; a++) for (let b = a + 1; b <= cap; b++) { const c = n - a - b; if (c > b && c <= cap) L.push([a, b, c]); }
        return {
          q: form === 0 ? `把 ${n} 分成 3 个不同的数相加，每个数都不是 0，不考虑顺序（1 + 2 + 3 和 3 + 2 + 1 算同一种）。有几种分法？` : `从 1～9 里选 3 个不同的数，使它们的和是 ${n}，不考虑顺序。有几种选法？`,
          answer: [num(L.length, { unit: '种' })],
          steps: ['三个数从小到大写，先定最小的数，再让中间的数从小往大试，最大的数用减法算出来：', ...byMin(L), ...(form === 3 ? ['最大的数不能超过 9，太大的不要'] : []), `一共 ${L.length} 种`],
          hint: '最小的数是 1 时，有哪几种？',
        };
      }
      if (form === 1) {
        const n = r.int(5, 12), [emo, u, what] = r.pick([['🍎', '个', '苹果'], ['🍬', '颗', '糖'], ['⭐', '颗', '星星'], ['📕', '本', '书'], ['🎈', '个', '气球']]), L = [];
        for (let a = 1; a <= n; a++) for (let b = a; b <= n; b++) { const c = n - a - b; if (c >= b) L.push([a, b, c]); }
        return {
          q: `${n} ${u}${what}分成 3 堆，每堆至少 1 ${u}，不管哪一堆在前（1、2、3 ${u}和 3、2、1 ${u}算同一种）。有几种分法？`,
          answer: [num(L.length, { unit: '种' })],
          steps: ['三堆可以一样多。从少到多写三堆的个数，先定最少的一堆：', ...byMin(L), `一共 ${L.length} 种`],
          hint: '最少的一堆是 1 时，另外两堆合起来是几？',
        };
      }
      const n = r.int(4, 9), [box, item] = r.pick([[['红', '黄', '蓝'], '球'], [['大', '中', '小'], '苹果'], [['小明', '小红', '小军'], '糖']]);
      const rows = range(1, n - 2).map((a) => [a, n - a - 1]);
      const total = sum(rows.map((x) => x[1]));
      const who = box[0].length === 1 ? box.map((b) => `${b}盒`) : box;
      return {
        q: box[0].length === 1 ? `把 ${n} 个一样的${item}放进${box.join('、')} 3 个盒子里，每个盒子至少放 1 个。有几种放法？` : `把 ${n} 颗一样的${item}分给${box.join('、')} 3 人，每人至少 1 颗。有几种分法？`,
        answer: [num(total, { unit: '种' })],
        steps: [`${who.join('、')}是不同的，${who[0]} 1、${who[1]} 2 和 ${who[0]} 2、${who[1]} 1 是两种`, `先定${who[0]}：可以是 1～${n - 2}；剩下的给${who[1]}和${who[2]}，${who[1]}至少 1、最多留给${who[2]} 1`, ...rows.map(([a, k]) => `${who[0]} ${a}：剩 ${n - a}，${who[1]}可以是 1～${k}，${k} 种`), `${rows.map((x) => x[1]).join(' + ')} = ${total}（种）`],
        hint: `先定${who[0]}有几个`,
      };
    },
  },
  {
    id: 'g1a-x-magic-tri', grade: 1, term: 1, unit: '10以内数的认识和加减法', name: '三角形数阵',
    tip: '角上的数在两条边上，被加了两次：三条边的和 = 所有数的和 + 三个角上的数',
    level: 3,
    gen(r) {
      return r.until(() => {
        const a = r.int(0, 5), step = r.chance(0.25) ? 2 : 1;
        const set = range(0, 5).map((i) => a + i * step).filter((x) => x <= 12);
        if (set.length < 6) return null;
        const total = sum(set), sides = new Map();
        for (const p of PERM6) {
          const v = p.map((i) => set[i]), s = triSides(v);
          if (s[0] === s[1] && s[1] === s[2] && !sides.has(s[0])) sides.set(s[0], v);
        }
        const Ss = [...sides.keys()].sort((x, y) => x - y), form = r.int(0, 3);
        const head = `把 ${set.join('、')} 这 6 个数填进图中的圆圈里（每个数只用一次），使三角形每条边上 3 个数的和都相等。`;
        const why = ['每个角上的数同时在两条边上，三条边加起来时，角上的数被加了两次', `所以：三条边的和合起来 = 6 个数的和 + 3 个角上的数`, `6 个数的和：${set.join(' + ')} = ${total}`];
        const show = (S) => { const v = sides.get(S); return `填法举例：角上填 ${v[0]}、${v[1]}、${v[2]}，三条边 ${v[0]} + ${v[3]} + ${v[1]}，${v[1]} + ${v[4]} + ${v[2]}，${v[2]} + ${v[5]} + ${v[0]}，都等于 ${S}`; };
        if (form <= 1) {
          const big = form === 0, cs = big ? set.slice(3) : set.slice(0, 3), S = (total + sum(cs)) / 3;
          if (S !== (big ? Ss.at(-1) : Ss[0])) return null;
          return {
            q: `${head}每条边上的和${big ? '最大' : '最小'}是几？`, fig: triCircleFig(['', '', '', '', '', '']),
            answer: [num(S)],
            steps: [...why, `要每条边的和${big ? '最大' : '最小'}，角上放${big ? '最大' : '最小'}的三个数 ${cs.join('、')}：${total} + ${sum(cs)} = ${3 * S}`, `每条边：${3 * S} ÷ 3 = ${S}`, show(S)],
            hint: '角上的数被加了几次？',
          };
        }
        const S = r.pick(Ss), cs = 3 * S - total;
        if (form === 2) {
          return {
            q: `${head}如果每条边上的和都是 ${S}，三个角上的数加起来是几？`, fig: triCircleFig(['', '', '', '', '', '']),
            answer: [num(cs)],
            steps: [...why, `三条边的和合起来：${S} × 3 = ${3 * S}`, `角上三个数的和：${3 * S} - ${total} = ${cs}`, show(S)],
            hint: '三条边的和合起来比 6 个数的和多了什么？',
          };
        }
        const v = sides.get(S), [x, y, z] = r.shuffle([v[0], v[1], v[2]]);
        return {
          q: `${head}每条边上的和都是 ${S}，上面的角填 ${x}，左下角填 ${y}，右下角「?」该填几？`, fig: triCircleFig([x, y, '?', '', '', '']),
          answer: [num(z)],
          steps: [...why, `三条边的和合起来：${S} × 3 = ${3 * S}，角上三个数的和：${3 * S} - ${total} = ${cs}`, `「?」= ${cs} - ${x} - ${y} = ${z}`, `检验：中间三个圈填 ${set.filter((k) => ![x, y, z].includes(k)).join('、')}，能让三条边都是 ${S}`],
          hint: '先算三个角上的数加起来是几',
        };
      }, (x) => x);
    },
  },
  {
    id: 'g1a-x-queue-two', grade: 1, term: 1, unit: '20以内的进位加法', name: '排队问题（两个人）',
    tip: '画圆圈，把两个人都标出来；两人谁在前要看清楚，没说清楚就两种情况都画',
    level: 3, process: true,
    gen(r) {
      const [p, q] = r.names(2), form = r.int(0, 3);
      if (form === 0) {
        const a = r.int(2, 9), b = r.int(2, 9), m = r.int(1, 6), n = a + m + b;
        return {
          q: `同学们排成一队。从前往后数，${p}是第 ${a} 个；从后往前数，${q}是第 ${b} 个。${p}在${q}前面，两人中间有 ${m} 人。这一队一共有几人？`,
          answer: [num(n, { unit: '人' })],
          steps: [`画一画（左边是前）：${dots(n, [a, a + m + 1])}`, `从排头到${p}：${a} 人；两人中间：${m} 人；从${q}到排尾：${b} 人`, `${a} + ${m} + ${b} = ${n}（人）`, `答：一共有 ${n} 人。`],
          hint: '画圆圈，前面一段、中间一段、后面一段',
        };
      }
      if (form === 1) {
        const m = r.int(1, 4), a = r.int(m + 2, 11), b = r.int(m + 2, 11), qp = a - m - 1, n = qp + b - 1;
        return {
          q: `同学们排成一队。从前往后数，${p}是第 ${a} 个；从后往前数，${q}是第 ${b} 个。${q}在${p}前面，两人中间有 ${m} 人。这一队一共有几人？`,
          answer: [num(n, { unit: '人' })],
          steps: [`${q}在${p}前面：从${p}往前隔 ${m} 人才是${q}，${q}从前往后数是第 ${a} - ${m} - 1 = ${qp} 个`, `${q}从前数是第 ${qp} 个、从后数是第 ${b} 个，${q}被数了两次：${qp} + ${b} - 1 = ${n}（人）`, `画一画（左边是前）：${dots(n, [qp, a])}`, `答：一共有 ${n} 人。`, `⚠️ 不能直接 ${a} + ${m} + ${b}：两段数的人有重叠`],
          hint: `先算出${q}从前往后数是第几个`,
        };
      }
      if (form === 2) {
        const m = r.int(1, 4), a = r.int(m + 2, 10), b = r.int(m + 2, 10), mx = a + b + m, mn = a + b - m - 2;
        return {
          q: `一队小朋友，从前往后数${p}是第 ${a} 个，从后往前数${q}是第 ${b} 个，${p}和${q}中间有 ${m} 人。这一队最多有 {0} 人，最少有 {1} 人。`,
          answer: [num(mx, { unit: '人' }), num(mn, { unit: '人' })],
          steps: ['没说谁在前面，要分两种情况画一画', `${p}在${q}前面：${dots(mx, [a, a + m + 1])}，${a} + ${m} + ${b} = ${mx}（人）`, `${q}在${p}前面：${q}从前数是第 ${a} - ${m} - 1 = ${a - m - 1} 个，${dots(mn, [a - m - 1, a])}，${a - m - 1} + ${b} - 1 = ${mn}（人）`, `最多 ${mx} 人，最少 ${mn} 人`],
          hint: '谁在前面？两种情况都画一画',
        };
      }
      const a = r.int(3, 10), b = r.int(4, 12), m = r.int(1, b - 2), n = a + b - 1, v = b - m - 1;
      return {
        q: `小朋友排成一队报数。从前往后报，${p}报 ${a}；从后往前报，${p}报 ${b}。${q}在${p}后面，两人中间有 ${m} 人。这一队有 {0} 人；从后往前报数时，${q}报 {1}。`,
        answer: [num(n, { unit: '人' }), num(v)],
        steps: [`从前报到${p}是 ${a} 人，从后报到${p}是 ${b} 人，${p}被数了两次：${a} + ${b} - 1 = ${n}（人）`, `${q}在${p}后面，中间隔 ${m} 人，${q}比${p}靠后 ${m + 1} 个位置`, `从后往前报，越靠后报的数越小：${b} - ${m + 1} = ${v}`, `画一画（左边是前）：${dots(n, [a, a + m + 1])}`],
        hint: `${q}比${p}靠后几个位置？`,
      };
    },
  },
  {
    id: 'g1a-x-num-wall', grade: 1, term: 1, unit: '10以内数的认识和加减法', name: '数墙（填数阵）',
    tip: '上面一块砖等于下面相邻两块砖之和；缺中间块时，想一想它被加了两次',
    level: 3, process: true,
    gen(r) {
      const form = r.int(0, 3);
      const intro = '数墙里，上面每一块砖里的数等于它下面紧挨着的两块砖之和。';
      if (form === 0) {
        const a = r.int(1, 9), b = r.int(2, 9), c = r.int(1, 9), T0 = a + 2 * b + c;
        return {
          q: `${intro}图中「?」处应该填几？`,
          fig: wallFig([[T0], ['', ''], [a, '?', c]]),
          answer: [num(b)],
          steps: [
            `把「?」记作 □，中间一层左边是 ${a} + □，右边是 □ + ${c}`,
            `最上面一块砖等于中间两块相加：(${a} + □) + (□ + ${c}) = ${T0}`,
            `也就是说，${a} + ${c} 再加上 2 个 □ 等于 ${T0}，中间那块被加了两次`,
            `2 个 □ = ${T0} - ${a} - ${c} = ${2 * b}，所以 □ = ${2 * b} ÷ 2 = ${b}`,
            `检验：中间层是 ${a + b} 和 ${b + c}，${a + b} + ${b + c} = ${T0}，正确！`,
          ],
          hint: '最底层中间的数，对顶层贡献了几次？',
        };
      }
      if (form === 1) {
        const a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 9);
        const m1 = a + b, m2 = b + c, T0 = m1 + m2, left = r.bool();
        if (left) {
          return {
            q: `${intro}从已知数一步步倒推，图中「?」处应该填几？`,
            fig: wallFig([[T0], [m1, ''], [a, '', '?']]),
            answer: [num(c)],
            steps: [
              `先看最上面一层：中间层右边 = ${T0} - ${m1} = ${m2}`,
              `再看中间层左边：底层中间 = ${m1} - ${a} = ${b}`,
              `最后看中间层右边：「?」= ${m2} - ${b} = ${c}`,
              `答：「?」处填 ${c}。`,
            ],
            hint: '哪两块相邻的砖已经知道了两个数？先从那里算起',
          };
        }
        return {
          q: `${intro}从已知数一步步倒推，图中「?」处应该填几？`,
          fig: wallFig([[T0], ['', m2], ['?', '', c]]),
          answer: [num(a)],
          steps: [
            `先看最上面一层：中间层左边 = ${T0} - ${m2} = ${m1}`,
            `再看中间层右边：底层中间 = ${m2} - ${c} = ${b}`,
            `最后看中间层左边：「?」= ${m1} - ${b} = ${a}`,
            `答：「?」处填 ${a}。`,
          ],
          hint: '先算出中间层左边，再算出底层中间',
        };
      }
      if (form === 2) {
        const a = r.int(1, 6), b = r.int(1, 6), c = r.int(1, 6), d = r.int(1, 6);
        const u1 = a + b, u2 = b + c, u3 = c + d, v1 = u1 + u2, v2 = u2 + u3, T0 = v1 + v2;
        return {
          q: `${intro}这面 4 层数墙最顶上的「?」应该填几？`,
          fig: wallFig([['?'], ['', ''], ['', '', ''], [a, b, c, d]]),
          answer: [num(T0)],
          steps: [
            `从下往上一层一层算：`,
            `倒数第 2 层：${a} + ${b} = ${u1}，${b} + ${c} = ${u2}，${c} + ${d} = ${u3}`,
            `第 2 层：${u1} + ${u2} = ${v1}，${u2} + ${u3} = ${v2}`,
            `最顶层：${v1} + ${v2} = ${T0}`,
            `答：最顶上填 ${T0}。`,
          ],
          hint: '从最下面一层开始，相邻两数相加填到上面',
        };
      }
      const a = r.int(1, 6), b = r.int(1, 6), c = r.int(1, 6), d = r.int(1, 6);
      const u1 = a + b, u2 = b + c, u3 = c + d, v1 = u1 + u2, v2 = u2 + u3, T0 = v1 + v2;
      if (r.bool()) {
        return {
          q: `${intro}根据图中给出的数一步步倒推，「?」处应该填几？`,
          fig: wallFig([[T0], [v1, ''], ['', u2, ''], ['', '?', '', d]]),
          answer: [num(b)],
          steps: [
            `第 2 层右边 = ${T0} - ${v1} = ${v2}`,
            `第 3 层右边 = ${v2} - ${u2} = ${u3}`,
            `最底层右数第 2 块 = ${u3} - ${d} = ${c}`,
            `「?」与 ${c} 相加等于 ${u2}，所以「?」= ${u2} - ${c} = ${b}`,
            `答：「?」处填 ${b}。`,
          ],
          hint: '先从最顶层算出第 2 层右边，再一步步往下推',
        };
      }
      return {
        q: `${intro}根据图中给出的数一步步倒推，「?」处应该填几？`,
        fig: wallFig([[T0], ['', v2], ['', u2, ''], [a, '', '?', '']]),
        answer: [num(c)],
        steps: [
          `第 2 层左边 = ${T0} - ${v2} = ${v1}`,
          `第 3 层左边 = ${v1} - ${u2} = ${u1}`,
          `最底层左数第 2 块 = ${u1} - ${a} = ${b}`,
          `${b} 与「?」相加等于 ${u2}，所以「?」= ${u2} - ${b} = ${c}`,
          `答：「?」处填 ${c}。`,
        ],
        hint: '先从最顶层算出第 2 层左边，再一步步往下推',
      };
    },
  },
  {
    id: 'g1a-x-shape-sub', grade: 1, term: 1, unit: '20以内的进位加法', name: '图形算式（等量代换）',
    tip: '别急着一个一个猜，把相同的组合「打包」代入，或者把几个算式整体相加',
    level: 3, process: true,
    gen(r) {
      const [A, B, C0] = r.pick([['△', '○', '□'], ['☆', '△', '○'], ['◆', '○', '□'], ['★', '▲', '●']]);
      const form = r.int(0, 3);
      if (form === 0) {
        const [a, b, c] = r.sample(range(2, 14), 3), s1 = a + b, s2 = a + b + c, s3 = a + c;
        return {
          q: `已知：\n${A} + ${B} = ${s1}\n${A} + ${B} + ${C0} = ${s2}\n${A} + ${C0} = ${s3}\n那么 ${C0} = {0}，${A} = {1}。`,
          answer: [num(c), num(a)],
          steps: [
            `把第一式的「${A} + ${B}」整体打包换成 ${s1}，放进第二式：`,
            `${s1} + ${C0} = ${s2}，所以 ${C0} = ${s2} - ${s1} = ${c}`,
            `再把 ${C0} = ${c} 代进第三式：${A} + ${c} = ${s3}，所以 ${A} = ${s3} - ${c} = ${a}`,
            `检验：${B} = ${s1} - ${a} = ${b}，${a} + ${b} + ${c} = ${s2}，全对！`,
          ],
          hint: `把「${A} + ${B}」看成一个整体代进第二行`,
        };
      }
      if (form === 1) {
        const [a, b] = r.sample(range(3, 17), 2), s1 = a + b, s2 = 2 * a + b;
        return {
          q: `已知：\n${A} + ${A} + ${B} = ${s2}\n${A} + ${B} = ${s1}\n那么 ${A} = {0}，${B} = {1}。`,
          answer: [num(a), num(b)],
          steps: [
            `观察第一式：${A} + (${A} + ${B}) = ${s2}`,
            `把括号里的「${A} + ${B}」整体换成 ${s1}：${A} + ${s1} = ${s2}`,
            `算出 ${A} = ${s2} - ${s1} = ${a}`,
            `再代回第二式：${B} = ${s1} - ${a} = ${b}`,
          ],
          hint: `第一行比第二行正好多了 1 个什么图形？`,
        };
      }
      if (form === 2) {
        const [a, b, c] = r.sample(range(2, 14), 3), s1 = a + b, s2 = b + c, s3 = a + c, tot = a + b + c;
        return {
          q: `已知：\n${A} + ${B} = ${s1}\n${B} + ${C0} = ${s2}\n${A} + ${C0} = ${s3}\n那么 ${A} + ${B} + ${C0} = {0}，${C0} = {1}。`,
          answer: [num(tot), num(c)],
          steps: [
            `把三个算式的左边和右边分别加起来：`,
            `(${A} + ${B}) + (${B} + ${C0}) + (${A} + ${C0}) = ${s1} + ${s2} + ${s3} = ${2 * tot}`,
            `每个图形都正好出现了 2 次，所以 ${A} + ${B} + ${C0} = ${2 * tot} ÷ 2 = ${tot}`,
            `用三数之和减去「${A} + ${B} = ${s1}」：${C0} = ${tot} - ${s1} = ${c}`,
            `（还能顺便算出 ${A} = ${tot} - ${s2} = ${a}，${B} = ${tot} - ${s3} = ${b}）`,
          ],
          hint: '把三个算式全部加起来，每种图形各有几个？',
        };
      }
      const [a, b] = r.sample(range(2, 14), 2), s1 = 2 * a + b, s2 = a + 2 * b, ab = a + b;
      return {
        q: `已知：\n${A} + ${A} + ${B} = ${s1}\n${A} + ${B} + ${B} = ${s2}\n那么 ${A} = {0}，${B} = {1}。`,
        answer: [num(a), num(b)],
        steps: [
          `把两个算式左右分别相加，左边有 3 个 ${A} 和 3 个 ${B}：`,
          `3 × (${A} + ${B}) = ${s1} + ${s2} = ${3 * ab}`,
          `所以 ${A} + ${B} = ${3 * ab} ÷ 3 = ${ab}`,
          `把「${A} + ${B} = ${ab}」代回第一式：${A} + ${ab} = ${s1}，得 ${A} = ${a}`,
          `再算出 ${B} = ${ab} - ${a} = ${b}`,
        ],
        hint: '把两个算式加在一起，看看各有几个图形',
      };
    },
  },
  {
    id: 'g1a-x-pattern-fig', grade: 1, term: 1, unit: '找规律', name: '图形与数列规律',
    tip: '先数出图 1、图 2、图 3 的个数写成一排数，再看每次多几个或怎样拆成乘法',
    level: 3,
    gen(r) {
      const form = r.int(0, 3);
      if (form === 0) {
        const n = r.int(5, 10), ans = tri(n);
        return {
          q: `按下面的规律画圆点，第 ${n} 幅图一共有几个圆点？`,
          fig: patternFig('stair', 4),
          answer: [num(ans, { unit: '个' })],
          steps: [
            '数一数每幅图的圆点：图 1 是 1 个，图 2 是 1 + 2 = 3 个，图 3 是 1 + 2 + 3 = 6 个，图 4 是 1 + 2 + 3 + 4 = 10 个',
            `规律：第几幅图，就是从 1 一直加到几`,
            `图 ${n}：${range(1, n).join(' + ')} = ${ans}（个）`,
            `（配对巧算：(1 + ${n}) × ${n} ÷ 2 = ${ans}）`,
          ],
          hint: '每一幅图比前一幅图多了一行，多了几个点？',
        };
      }
      if (form === 1) {
        const n = r.int(6, 16), ans = 1 + 4 * (n - 1), rev = r.bool();
        if (!rev) {
          return {
            q: `按下面的十字规律画圆点，第 ${n} 幅图一共有几个圆点？`,
            fig: patternFig('cross', 4),
            answer: [num(ans, { unit: '个' })],
            steps: [
              '先看每幅图：图 1 是 1 个，图 2 是 5 个，图 3 是 9 个，图 4 是 13 个',
              '发现：中心固定 1 个红点，上下左右 4 个方向每次各多 1 个，也就是每次多 4 个点',
              `图 ${n} 有 ${n - 1} 个 4，再加上中心 1 个：1 + 4 × (${n} - 1) = 1 + ${4 * (n - 1)} = ${ans}（个）`,
              `答：第 ${n} 幅图有 ${ans} 个圆点。`,
            ],
            hint: '把中心红点单独留出来，四个方向各有几个点？',
          };
        }
        return {
          q: `按下面的十字规律画圆点，如果某一幅图正好有 ${ans} 个圆点，它是第几幅图？`,
          fig: patternFig('cross', 4),
          answer: [num(n)],
          steps: [
            '中心固定 1 个红点，四个方向各延伸相同个数：图 1 有 1 个，图 2 有 5 个，图 3 有 9 个……',
            `去掉中心 1 个红点，四个方向共有：${ans} - 1 = ${ans - 1}（个）`,
            `每个方向有：${ans - 1} ÷ 4 = ${n - 1}（个）`,
            `图 1 方向上是 0 个，图 2 是 1 个……所以方向上有 ${n - 1} 个的是第 ${n - 1} + 1 = ${n} 幅图`,
          ],
          hint: '先减去中间的 1 个点，剩下的平均分成 4 份',
        };
      }
      if (form === 2) {
        const isSq = r.bool(), step = isSq ? 3 : 2, n = r.int(6, isSq ? 18 : 22), ans = 1 + step * n, rev = r.bool();
        const shape = isSq ? '正方形' : '三角形', kind = isSq ? 'stickSq' : 'stickTri';
        const first3 = isSq ? '图 1 用 4 根，图 2 用 7 根，图 3 用 10 根' : '图 1 用 3 根，图 2 用 5 根，图 3 用 7 根';
        if (!rev) {
          return {
            q: `像下面这样用小棒一排拼${shape}，拼 ${n} 个${shape}一共需要多少根小棒？`,
            fig: patternFig(kind, 3),
            answer: [num(ans, { unit: '根' })],
            steps: [
              `先数前 3 幅图：${first3}`,
              `每多拼 1 个${shape}，公用 1 条边，只需要再加 ${step} 根小棒`,
              `把最左边第 1 根单独留出来，每个${shape}配 ${step} 根：1 + ${step} × ${n} = ${ans}（根）`,
              `（也可以想成：第 1 个 ${step + 1} 根，后面 ${n - 1} 个各 ${step} 根，${step + 1} + ${step} × ${n - 1} = ${ans}）`,
            ],
            hint: `每多拼 1 个${shape}，多用几根小棒？`,
          };
        }
        return {
          q: `像下面这样用小棒一排拼${shape}，一共用了 ${ans} 根小棒，能拼出多少个${shape}？`,
          fig: patternFig(kind, 3),
          answer: [num(n, { unit: '个' })],
          steps: [
            `观察规律：${first3}，也就是「1 根打底 + 每个${shape}用 ${step} 根」`,
            `先拿走最左边的 1 根：${ans} - 1 = ${ans - 1}（根）`,
            `每 ${step} 根拼出 1 个${shape}：${ans - 1} ÷ ${step} = ${n}（个）`,
            `答：能拼出 ${n} 个${shape}。`,
          ],
          hint: '先去掉最左边那 1 根，剩下的每几根拼 1 个？',
        };
      }
      const n = r.int(5, 12), ans = n * (n + 1);
      return {
        q: `按下面的长方形点阵规律画圆点，第 ${n} 幅图一共有多少个圆点？`,
        fig: patternFig('rectDot', 3),
        answer: [num(ans, { unit: '个' })],
        steps: [
          '看每幅图有几行、每行几个：',
          '图 1 是 1 行 2 列（1 × 2 = 2），图 2 是 2 行 3 列（2 × 3 = 6），图 3 是 3 行 4 列（3 × 4 = 12）',
          `规律：第几幅图就有几行，每行比行数多 1 个`,
          `图 ${n} 是 ${n} 行 ${n + 1} 列：${n} × ${n + 1} = ${ans}（个）`,
        ],
        hint: '数一数每幅图有几行、每行有几个',
      };
    },
  },
  // ======================= 一年级下册 =======================
  {
    id: 'g1b-x-count-rect', grade: 1, term: 2, unit: '认识图形（二）', name: '数长方形和正方形',
    tip: '长方形数 = 横边线段数 × 竖边线段数；正方形按边长 1、2、3… 分类数；含 ★ 的看四条边各有几种选法',
    level: 3,
    gen(r) {
      const form = r.int(0, 3);
      if (form === 0) {
        const c = r.int(2, 6), rw = r.int(2, 5);
        const hc = tri(c), hr = tri(rw), ans = hc * hr;
        return {
          q: '下图中一共有多少个长方形？（正方形也算特殊的长方形）',
          fig: gridFig(c, rw),
          answer: [num(ans, { unit: '个' })],
          steps: [
            `方法：选一条横线段当「长」、选一条竖线段当「宽」，就能围出一个长方形`,
            `横着有 ${c} 格，线段数：${range(1, c).reverse().join(' + ')} = ${hc}（条）`,
            `竖着有 ${rw} 格，线段数：${range(1, rw).reverse().join(' + ')} = ${hr}（条）`,
            `合起来：${hc} × ${hr} = ${ans}（个）`,
          ],
          hint: '先数一行有几个长方形，再数一列有几段',
        };
      }
      if (form === 1) {
        const c = r.int(2, 6), rw = r.int(2, 5), m = Math.min(c, rw);
        const parts = range(1, m).map((k) => [k, (c - k + 1) * (rw - k + 1)]);
        const ans = sum(parts.map((x) => x[1]));
        return {
          q: '下图中每个小格都是正方形，图中一共有多少个正方形？',
          fig: gridFig(c, rw),
          answer: [num(ans, { unit: '个' })],
          steps: [
            '按正方形的边长分类数，不重不漏：',
            ...parts.map(([k, cnt]) => `边长是 ${k} 格的：(${c} - ${k - 1}) × (${rw} - ${k - 1}) = ${c - k + 1} × ${rw - k + 1} = ${cnt}（个）`),
            `合起来：${parts.map((x) => x[1]).join(' + ')} = ${ans}（个）`,
          ],
          hint: '分别数边长为 1 格、2 格……的正方形',
        };
      }
      if (form === 2) {
        const c = r.int(2, 5), rw = r.int(2, 5), m = Math.min(c, rw);
        const allR = tri(c) * tri(rw), sq = sum(range(1, m).map((k) => (c - k + 1) * (rw - k + 1))), ans = allR - sq;
        return {
          q: '下图中每个小格都是正方形。图中「不是正方形的长方形」一共有多少个？',
          fig: gridFig(c, rw),
          answer: [num(ans, { unit: '个' })],
          steps: [
            '反着想：全部长方形（含正方形）减去正方形，剩下的就是「不是正方形的长方形」',
            `全部长方形：${tri(c)} × ${tri(rw)} = ${allR}（个）`,
            `正方形：${range(1, m).map((k) => `${c - k + 1}×${rw - k + 1}`).join(' + ')} = ${sq}（个）`,
            `不是正方形的长方形：${allR} - ${sq} = ${ans}（个）`,
          ],
          hint: '先算全部长方形，再减去正方形',
        };
      }
      const c = r.int(3, 5), rw = r.int(2, 4), sc = r.int(1, c), sr = r.int(1, rw);
      const L = sc, R = c - sc + 1, U = sr, D = rw - sr + 1, ans = L * R * U * D;
      return {
        q: '下图中包含「★」的长方形一共有多少个？（正方形也算特殊的长方形）',
        fig: gridStarFig(c, rw, sr, sc),
        answer: [num(ans, { unit: '个' })],
        steps: [
          '要框住 ★，长方形的左、右、上、下四条边必须分别在 ★ 的左、右、上、下侧：',
          `左边线有 ${L} 条可选，右边线有 ${R} 条可选，左右配法：${L} × ${R} = ${L * R}（种）`,
          `上边线有 ${U} 条可选，下边线有 ${D} 条可选，上下配法：${U} × ${D} = ${U * D}（种）`,
          `合起来：${L * R} × ${U * D} = ${ans}（个）`,
        ],
        hint: '分别数一数 ★ 左边、右边、上边、下边各有几条线能当边界',
      };
    },
  },
  {
    id: 'g1b-x-count-tri', grade: 1, term: 2, unit: '认识图形（二）', name: '数三角形（分类数）',
    tip: '分层扇形：先数最上面一层，再乘层数；金字塔三角形要分「正放」和「倒放」两类数',
    level: 3,
    gen(r) {
      const roll = r.next();
      if (roll < 0.35) {
        const n = r.int(3, 6), h = r.int(2, 4), base = tri(n), ans = base * h;
        return {
          q: '下图中一共有多少个三角形？',
          fig: fanFig(n, h),
          answer: [num(ans, { unit: '个' })],
          steps: [
            `所有三角形都共用最上面的顶点，按「底边落在哪一条横线上」分层来数：`,
            `只看最上面 1 层，底边被分成 ${n} 段，能组成：${range(1, n).reverse().join(' + ')} = ${base}（个）`,
            `图里一共有 ${h} 条横线（含大底边），每一条横线作底边都能组成 ${base} 个三角形`,
            `一共：${base} × ${h} = ${ans}（个）`,
          ],
          hint: '先遮住下面，只数最上面一层有几个三角形',
        };
      }
      if (roll < 0.85) {
        const n = r.int(3, 5), h = r.int(2, 3), seg = r.int(1, n), band = r.int(1, h);
        const L = seg, R = n - seg + 1, B = h - band + 1, ans = L * R * B;
        return {
          q: '下图中包含「★」所在区域的三角形一共有多少个？',
          fig: fanStarFig(n, h, seg, band),
          answer: [num(ans, { unit: '个' })],
          steps: [
            '每个三角形都以最顶上的点为顶点，要包住 ★，左斜边必须在 ★ 左侧、右斜边在 ★ 右侧、底边横线在 ★ 下方：',
            `左斜边有 ${L} 条可选，右斜边有 ${R} 条可选`,
            `底边横线必须位于 ★ 下面（含 ★ 紧挨着的那条），有 ${B} 条可选`,
            `合起来：${L} × ${R} × ${B} = ${ans}（个）`,
          ],
          hint: '看 ★ 左边有几条斜线、右边有几条斜线、下面有几条横线',
        };
      }
      const m = r.int(2, 5);
      const up = range(1, m).map((k) => [k, tri(m - k + 1)]);
      const dn = range(1, Math.floor(m / 2)).map((k) => [k, tri(m - 2 * k + 1)]);
      const upSum = sum(up.map((x) => x[1])), dnSum = sum(dn.map((x) => x[1])), ans = upSum + dnSum;
      return {
        q: `下图的正三角形每条边都平均分成了 ${m} 段。图中一共有多少个三角形？`,
        fig: triGridFig(m),
        answer: [num(ans, { unit: '个' })],
        steps: [
          '分「尖朝上（正放）」和「尖朝下（倒放）」两类，按边长从小到大数：',
          `尖朝上：${up.map(([k, c]) => `边长 ${k} 有 ${c} 个`).join('，')}，共 ${upSum} 个`,
          `尖朝下：${dn.map(([k, c]) => `边长 ${k} 有 ${c} 个`).join('，')}，共 ${dnSum} 个`,
          `一共：${upSum} + ${dnSum} = ${ans}（个）`,
          '⚠️ 很容易漏数尖朝下（倒放）的三角形',
        ],
        hint: '除了尖朝上的三角形，还有尖朝下的倒三角形',
      };
    },
  },
  {
    id: 'g1b-x-digit-puzzle', grade: 1, term: 2, unit: '100以内数的认识', name: '数字卡片与数位推理',
    tip: '0 不能放最高位；和最大把大数放高位；两位数个位十位对调后，新旧数相差 9 的倍数',
    level: 3, process: true,
    gen(r) {
      const form = r.int(0, 3);
      if (form === 0) {
        const ds = [0, ...r.sample(range(1, 9), 3)].sort((a, b) => a - b);
        const cards = r.shuffle(ds);
        const mx = ds[3] * 10 + ds[2], mn = ds[1] * 10 + 0;
        const askSum = r.bool(), ans = askSum ? mx + mn : mx - mn;
        return {
          q: `有四张数字卡片：${cards.join('、')}。任选两张组成一个两位数，最大的两位数和最小的两位数相${askSum ? '加，和' : '减，差'}是多少？`,
          answer: [num(ans)],
          steps: [
            `先从小到大排好卡片：${ds.join('、')}`,
            `最大的两位数：十位选最大的 ${ds[3]}，个位选第二大的 ${ds[2]}，是 ${mx}`,
            `最小的两位数：0 不能在十位！所以十位选 ${ds[1]}，个位选 0，是 ${mn}`,
            `${askSum ? '相加' : '相减'}：${mx} ${askSum ? '+' : '-'} ${mn} = ${ans}`,
          ],
          hint: '组成最小两位数时，十位上能不能放 0？',
        };
      }
      if (form === 1) {
        const ds = r.sample(range(1, 9), 4).sort((a, b) => a - b), cards = r.shuffle(ds);
        const sub = r.int(0, 2);
        if (sub === 0) {
          const a = ds[3] * 10 + ds[1], b = ds[2] * 10 + ds[0], ans = a + b;
          return {
            q: `用 ${cards.join('、')} 这四张数字卡片组成两个两位数（每张卡片只能用一次），这两个两位数的和最大是多少？`,
            answer: [num(ans)],
            steps: [
              '要让两个两位数的和最大，应该把最大的两个数字放在十位上，剩下的放在个位上',
              `最大的两个数字是 ${ds[3]} 和 ${ds[2]}，放十位；${ds[1]} 和 ${ds[0]} 放个位`,
              `例如组成 ${a} 和 ${b}：${a} + ${b} = ${ans}`,
              `（换成 ${ds[3] * 10 + ds[0]} + ${ds[2] * 10 + ds[1]} 也是 ${ans}）`,
            ],
            hint: '哪两个数字放在十位上，合起来的十位最大？',
          };
        }
        if (sub === 1) {
          const a = ds[3] * 10 + ds[2], b = ds[0] * 10 + ds[1], ans = a - b;
          return {
            q: `用 ${cards.join('、')} 这四张数字卡片组成两个两位数（每张卡片只能用一次），这两个两位数的差最大是多少？`,
            answer: [num(ans)],
            steps: [
              '要让差最大，被减数要尽量大，减数要尽量小',
              `最大的两位数用较大的两张：${a}；最小的两位数用较小的两张：${b}`,
              `${a} - ${b} = ${ans}`,
            ],
            hint: '差最大 = 最大两位数 - 最小两位数',
          };
        }
        let best = 999, ba = 0, bb = 0;
        for (const p of perms(ds)) {
          const x = p[0] * 10 + p[1], y = p[2] * 10 + p[3];
          if (x > y && x - y < best) { best = x - y; ba = x; bb = y; }
        }
        return {
          q: `用 ${cards.join('、')} 这四张数字卡片组成两个两位数（每张卡片只能用一次），这两个两位数的差最小是多少？`,
          answer: [num(best)],
          steps: [
            '要让差最小，两个数的十位要尽量接近，同时大数的个位尽量小、小数的个位尽量大',
            `从小到大是 ${ds.join('、')}，试一试十位相近的配法：`,
            `组成 ${ba} 和 ${bb} 时，相差 ${ba} - ${bb} = ${best}，这是能得到的最小差`,
          ],
          hint: '让十位上的两个数字尽量接近，大数配小个位、小数配大个位',
        };
      }
      if (form === 2) {
        return r.until(() => {
          const t = r.int(1, 9), u = r.int(1, 9);
          if (t === u) return null;
          const orig = t * 10 + u, rev = u * 10 + t, S = t + u, diff = Math.abs(rev - orig), bigger = rev > orig;
          return {
            q: `一个两位数，十位和个位上的数字之和是 ${S}。如果把它的十位和个位上的数字对调，得到的新两位数比原数${bigger ? '大' : '小'} ${diff}。原来的两位数是多少？`,
            answer: [num(orig)],
            steps: [
              `两位数对调个位和十位，新数与原数的差总是「两位数字之差 × 9」`,
              `所以十位和个位相差：${diff} ÷ 9 = ${Math.abs(u - t)}`,
              `因为新数比原数${bigger ? '大' : '小'}，说明原来${bigger ? '个位比十位大' : '十位比个位大'} ${Math.abs(u - t)}`,
              `和差法：大数 = (${S} + ${Math.abs(u - t)}) ÷ 2 = ${Math.max(t, u)}，小数 = ${Math.min(t, u)}`,
              `所以原来的两位数是 ${orig}（检验：对调成 ${rev}，相差 ${diff}）`,
            ],
            hint: '先想想 21 与 12 差 9，31 与 13 差 18……对调后的差和两位数字的差有什么关系？',
          };
        }, (x) => x);
      }
      const k = r.int(10, 16), mx = 90 + (k - 9), mn = (k - 9) * 10 + 9, cnt = 19 - k;
      return {
        q: `在十位、个位数位表上用 ${k} 颗珠子摆两位数（每个数位最多放 9 颗珠子，珠子必须全用完）。摆出的最小两位数是 {0}，一共能摆出 {1} 个不同的两位数。`,
        answer: [num(mn), num(cnt)],
        steps: [
          `每个数位最多放 9 颗珠子，十位 + 个位 = ${k}`,
          `要让两位数最小，个位尽量多放（最多放 9 颗），十位放 ${k} - 9 = ${k - 9} 颗，最小是 ${mn}`,
          `要让两位数最大，十位放 9 颗、个位放 ${k - 9} 颗，最大是 ${mx}`,
          `十位可以从 ${k - 9} 依次摆到 9，共有：9 - ${k - 9} + 1 = ${cnt}（个）`,
        ],
        hint: '个位最多只能放 9 颗珠子，十位最少要放几颗？',
      };
    },
  },
  {
    id: 'g1b-x-rmb-combo', grade: 1, term: 2, unit: '认识人民币', name: '凑钱有几种方法',
    tip: '从最大面值开始有序枚举：大面值从最多张数依次减 1，再看次大面值，不重复不遗漏',
    level: 3, process: true,
    gen(r) {
      const form = r.int(0, 3);
      if (form === 0) {
        const bigSet = r.bool();
        const [v1, v2, v3, M] = bigSet ? [10, 5, 2, r.int(14, 28)] : [5, 2, 1, r.int(9, 17)];
        const ways = [];
        for (let a = Math.floor(M / v1); a >= 0; a--) {
          const rem1 = M - a * v1;
          for (let b = Math.floor(rem1 / v2); b >= 0; b--) {
            const rem2 = rem1 - b * v2;
            if (rem2 % v3 === 0) ways.push([a, b, rem2 / v3]);
          }
        }
        const groups = [...new Set(ways.map((w) => w[0]))].map((a) => {
          const sub = ways.filter((w) => w[0] === a);
          return `${v1} 元用 ${a} 张（还差 ${M - a * v1} 元）：${v2} 元可用 ${sub.map((w) => `${w[1]} 张`).join('、')}，共 ${sub.length} 种`;
        });
        return {
          q: `有足够多的 ${v1} 元、${v2} 元、${v3} 元纸币，要正好凑出 ${M} 元，一共有多少种不同的凑法？`,
          answer: [num(ways.length, { unit: '种' })],
          steps: [
            `按最大面值（${v1} 元）的张数从多到少有序列表：`,
            ...groups,
            `合起来：${[...new Set(ways.map((w) => w[0]))].map((a) => ways.filter((w) => w[0] === a).length).join(' + ')} = ${ways.length}（种）`,
          ],
          hint: `先定 ${v1} 元最多能用几张，再依次减少 1 张`,
        };
      }
      if (form === 1) {
        const M = r.int(12, 23), rem = M - 8, ways = [];
        for (let a = Math.floor(rem / 5); a >= 0; a--) {
          const r1 = rem - a * 5;
          for (let b = Math.floor(r1 / 2); b >= 0; b--) ways.push([a + 1, b + 1, r1 - b * 2 + 1]);
        }
        const groups = [...new Set(ways.map((w) => w[0]))].map((a) => {
          const sub = ways.filter((w) => w[0] === a);
          return `5 元用 ${a} 张：2 元可用 ${sub.map((w) => w[1]).join('、')} 张，共 ${sub.length} 种`;
        });
        return {
          q: `有足够多的 5 元、2 元、1 元纸币，要正好付 ${M} 元，而且要求三种面值**每种至少用 1 张**。一共有多少种付法？`,
          answer: [num(ways.length, { unit: '种' })],
          steps: [
            `先给每种面值各留出 1 张：5 + 2 + 1 = 8（元），还剩 ${M} - 8 = ${rem}（元）自由搭配`,
            `剩下的 ${rem} 元按 5 元从多到少列（再加回刚才各留的 1 张）：`,
            ...groups,
            `一共 ${ways.length} 种`,
          ],
          hint: '既然每种至少 1 张，先把 5 元、2 元、1 元各拿 1 张出来',
        };
      }
      if (form === 2) {
        return r.until(() => {
          const c5 = r.int(2, 4), c2 = r.int(2, 5), c1 = r.int(2, 5);
          const M = r.int(9, Math.min(24, c5 * 5 + c2 * 2 + c1 - 2));
          const ways = [];
          for (let a = Math.min(c5, Math.floor(M / 5)); a >= 0; a--) {
            for (let b = Math.min(c2, Math.floor((M - 5 * a) / 2)); b >= 0; b--) {
              const c = M - 5 * a - 2 * b;
              if (c >= 0 && c <= c1) ways.push([a, b, c]);
            }
          }
          if (ways.length < 3 || ways.length > 9) return null;
          return {
            q: `钱包里有 5 元纸币 ${c5} 张、2 元纸币 ${c2} 张、1 元纸币 ${c1} 张。要正好付 ${M} 元，有多少种不同的付法？`,
            answer: [num(ways.length, { unit: '种' })],
            steps: [
              '注意每种纸币都有张数上限，按 5 元从多到少有序枚举（5元, 2元, 1元）：',
              ...ways.map(([a, b, c]) => `${a} 张 5 元 + ${b} 张 2 元 + ${c} 张 1 元 = ${M} 元`),
              `一共 ${ways.length} 种`,
            ],
            hint: '按 5 元张数从多到少试，注意剩下的钱不能超过 2 元和 1 元的张数',
          };
        }, (x) => x);
      }
      return r.until(() => {
        const M = r.int(11, 22), K = r.int(4, 7), ways = [];
        for (let a = Math.floor(M / 5); a >= 0; a--) {
          for (let b = Math.floor((M - 5 * a) / 2); b >= 0; b--) {
            const c = M - 5 * a - 2 * b;
            if (a + b + c <= K) ways.push([a, b, c]);
          }
        }
        if (ways.length < 3 || ways.length > 9) return null;
        const yuan = Math.floor(M / 10), jiao = M % 10;
        const price = jiao ? `${yuan} 元 ${jiao} 角` : `${yuan} 元`;
        return {
          q: `有足够多的 5 角、2 角、1 角硬币，要正好凑出 ${price}，而且硬币总数**不超过 ${K} 枚**。一共有多少种凑法？`,
          answer: [num(ways.length, { unit: '种' })],
          steps: [
            `先把 ${price} 换成 ${M} 角，再按 5 角枚数从多到少试，只留下总枚数 ≤ ${K} 的：`,
            ...ways.map(([a, b, c]) => `${a} 枚 5 角 + ${b} 枚 2 角 + ${c} 枚 1 角（共 ${a + b + c} 枚）`),
            `一共 ${ways.length} 种`,
          ],
          hint: `先把 ${price} 换算成 ${M} 角，从多用 5 角开始列`,
        };
      }, (x) => x);
    },
  },
  {
    id: 'g1b-x-give-balance', grade: 1, term: 2, unit: '100以内的加法和减法（一）', name: '移多补少（进阶）',
    tip: '给出去 1 个，我少 1 个、你多 1 个，两人相差一下子变了 2 个！给 k 个，差变化 2×k',
    level: 3, process: true,
    gen(r) {
      const [p, q] = r.names(2), [u, what] = r.pick([['张', '贴纸'], ['颗', '糖'], ['本', '画册'], ['支', '彩笔'], ['个', '玻璃球']]);
      const form = r.int(0, 3);
      if (form === 0) {
        const k = r.int(3, 12), b = r.int(8, 28), a = b + 2 * k;
        return {
          q: `${p}和${q}收集${what}，${p}给${q} ${k} ${u}后，两人的${what}就同样多了。已知${q}原来有 ${b} ${u}，${p}原来有多少${u}？`,
          answer: [num(a, { unit: u })],
          steps: [
            `${p}给${q} ${k} ${u}后，${p}少了 ${k} ${u}，${q}多了 ${k} ${u}，两人现在一样多`,
            `说明原来${p}比${q}多 2 个 ${k}：${k} × 2 = ${2 * k}（${u}）`,
            `${p}原来有：${b} + ${2 * k} = ${a}（${u}）`,
            `检验：${a} - ${k} = ${a - k}，${b} + ${k} = ${b + k}，两人都是 ${a - k} ${u}！`,
            `⚠️ 常见错误：以为只多 ${k} ${u}，算成 ${b} + ${k} = ${b + k}`,
          ],
          hint: `给 ${k} ${u}后一样多，原来相差几个 ${k}？`,
        };
      }
      if (form === 1) {
        const over = r.bool();
        if (!over) {
          const k = r.int(2, 9), rem = r.int(2, 14), d = 2 * k + rem;
          return {
            q: `${p}的${what}原来比${q}多 ${d} ${u}。后来${p}给了${q} ${k} ${u}，现在${p}还比${q}多多少${u}？`,
            answer: [num(rem, { unit: u })],
            steps: [
              `${p}给${q} ${k} ${u}，${p}少 ${k} ${u}、${q}多 ${k} ${u}，两人差距缩小了 ${k} × 2 = ${2 * k}（${u}）`,
              `现在${p}还比${q}多：${d} - ${2 * k} = ${rem}（${u}）`,
              `答：现在还多 ${rem} ${u}。`,
            ],
            hint: `给 1 ${u}差距缩小 2 ${u}，给 ${k} ${u}差距缩小几${u}？`,
          };
        }
        const d = r.int(4, 14), k = Math.floor(d / 2) + r.int(2, 8), diff = 2 * k - d;
        return {
          q: `${p}的${what}原来比${q}多 ${d} ${u}。后来${p}给了${q} ${k} ${u}，现在${q}反而比${p}多多少${u}？`,
          answer: [num(diff, { unit: u })],
          steps: [
            `假设${q}原来有 10 ${u}，则${p}原来有 10 + ${d} = ${10 + d}（${u}）`,
            `${p}给${q} ${k} ${u}后，${p}剩 ${10 + d} - ${k} = ${10 + d - k}（${u}），${q}变成 10 + ${k} = ${10 + k}（${u}）`,
            `现在${q}比${p}多：${10 + k} - ${10 + d - k} = ${diff}（${u}）`,
            `（用差的变化算：给 ${k} ${u}差变了 ${2 * k} ${u}，超过原来的 ${d} ${u}，反超 ${2 * k} - ${d} = ${diff} ${u}）`,
          ],
          hint: '可以给两人各设一个具体数算一算，也可以看差距变化了 2 个几',
        };
      }
      if (form === 2) {
        const k = r.int(2, 10), m = r.int(2, 12), b = r.int(6, 25), a = b + 2 * k + m;
        return {
          q: `${p}有 ${a} ${u}${what}，${q}有 ${b} ${u}${what}。${p}给${q}多少${u}后，${p}还比${q}多 ${m} ${u}？`,
          answer: [num(k, { unit: u })],
          steps: [
            `原来${p}比${q}多：${a} - ${b} = ${a - b}（${u}）`,
            `最后还要留下 ${m} ${u}的差距，所以差距需要缩小：${a - b} - ${m} = ${2 * k}（${u}）`,
            `每给 1 ${u}差距缩小 2 ${u}，所以要给：${2 * k} ÷ 2 = ${k}（${u}）`,
            `检验：${p}剩 ${a - k} ${u}，${q}有 ${b + k} ${u}，相差 ${a - k - (b + k)} ${u}，正确！`,
          ],
          hint: '先算原来多几，再减去最后要留下的差，剩下的平分给对方一半',
        };
      }
      const b = r.int(8, 22), d = r.int(4, 14), a = b + d;
      const extra = r.int(2, 10) * 2, c = d + extra, toA = extra / 2, toB = d + toA;
      return {
        q: `${p}有 ${a} ${u}${what}，${q}有 ${b} ${u}${what}。妈妈又买来 ${c} ${u}${what}全部分给两人，使两人的${what}同样多。应该分给${p} {0} ${u}，分给${q} {1} ${u}。`,
        answer: [num(toA, { unit: u }), num(toB, { unit: u })],
        steps: [
          `方法一（先补齐再平分）：原来${p}比${q}多 ${a} - ${b} = ${d}（${u}），先从新买的 ${c} ${u}里给${q} ${d} ${u}让两人拉平`,
          `还剩 ${c} - ${d} = ${extra}（${u}），平均分给两人，每人再分 ${extra} ÷ 2 = ${toA}（${u}）`,
          `所以分给${p} ${toA} ${u}，分给${q} ${d} + ${toA} = ${toB}（${u}）`,
          `方法二（算总数）：合起来一共 ${a} + ${b} + ${c} = ${a + b + c}（${u}），每人应有 ${(a + b + c) / 2} ${u}，${p}补 ${(a + b + c) / 2 - a} ${u}，${q}补 ${(a + b + c) / 2 - b} ${u}`,
        ],
        hint: '先算合起来一共有多少，每人最后应该有几个',
      };
    },
  },
  {
    id: 'g1b-x-age-diff', grade: 1, term: 2, unit: '100以内的加法和减法（一）', name: '年龄差不变（入门）',
    tip: '年龄差永远不变；过 t 年，几个人就一共长「人数 × t」岁，别忘了每个人都长岁！',
    level: 2, process: true,
    gen(r) {
      const p = r.name(), form = r.int(0, 3);
      if (form === 0) {
        const a = r.int(6, 12), d = r.int(22, 32), b = a + d, t = r.int(3, 12);
        const elder = r.pick(['爸爸', '妈妈']);
        return {
          q: `今年${p} ${a} 岁，${elder} ${b} 岁。过 ${t} 年后，${elder}比${p}大 {0} 岁，两人的年龄和是 {1} 岁。`,
          answer: [num(d, { unit: '岁' }), num(a + b + 2 * t, { unit: '岁' })],
          steps: [
            `年龄差永远不变：今年${elder}比${p}大 ${b} - ${a} = ${d}（岁），${t} 年后还是大 ${d} 岁`,
            `今年两人的年龄和：${a} + ${b} = ${a + b}（岁）`,
            `过 ${t} 年，${p}长 ${t} 岁，${elder}也长 ${t} 岁，两人一共长 ${t} × 2 = ${2 * t}（岁）`,
            `${t} 年后年龄和：${a + b} + ${2 * t} = ${a + b + 2 * t}（岁）`,
          ],
          hint: '差会变吗？年龄和是加 1 个 t 还是加 2 个 t？',
        };
      }
      if (form === 1) {
        const past = r.bool(), a = r.int(9, 15), b = a + r.int(2, 7), S = a + b, t = r.int(3, 7);
        const ans = past ? S - 2 * t : S + 2 * t;
        return {
          q: `${p}和哥哥今年${past ? `都已经上小学了（年龄都大于 ${t} 岁），` : ''}两人的年龄和是 ${S} 岁。${t} 年${past ? '前' : '后'}，两人的年龄和是多少岁？`,
          answer: [num(ans, { unit: '岁' })],
          steps: [
            `${t} 年${past ? '前，两人都比今年小' : '后，两人都比今年大'} ${t} 岁`,
            `2 个人一共${past ? '减少' : '增加'}：${t} × 2 = ${2 * t}（岁）`,
            `${S} ${past ? '-' : '+'} ${2 * t} = ${ans}（岁）`,
            `⚠️ 常见错误：只${past ? '减' : '加'}了一个 ${t}`,
          ],
          hint: '有几个人一起变大（或变小）？',
        };
      }
      if (form === 2) {
        const b = r.int(5, 11), d = r.int(3, 9), a = b + d, pass = r.int(4, 15), target = b + pass;
        return {
          q: `姐姐今年 ${a} 岁，弟弟今年 ${b} 岁。当弟弟长到 ${target} 岁时，姐姐多少岁？`,
          answer: [num(a + pass, { unit: '岁' })],
          steps: [
            `方法一（用年龄差不变）：姐姐比弟弟大 ${a} - ${b} = ${d}（岁），当弟弟 ${target} 岁时，姐姐是 ${target} + ${d} = ${a + pass}（岁）`,
            `方法二（算过了几年）：弟弟从 ${b} 岁长到 ${target} 岁，过了 ${target} - ${b} = ${pass}（年），姐姐也长 ${pass} 岁：${a} + ${pass} = ${a + pass}（岁）`,
            `答：姐姐 ${a + pass} 岁。`,
          ],
          hint: '先算姐姐比弟弟大几岁，或者先算过了几年',
        };
      }
      const kid = r.int(8, 12), mom = kid + r.int(24, 30), dad = mom + r.int(1, 5), S = kid + mom + dad;
      const t = r.int(3, 7), past = r.bool(), ans = past ? S - 3 * t : S + 3 * t;
      return {
        q: `${p}今年已经 ${kid} 岁了，今年${p}、爸爸、妈妈三人的年龄和是 ${S} 岁。${t} 年${past ? '前' : '后'}，他们三人的年龄和是多少岁？`,
        answer: [num(ans, { unit: '岁' })],
        steps: [
          `今年${p} ${kid} 岁，${past ? `${t} 年前都已经出生了，` : ''}三个人每人都${past ? '小' : '长'} ${t} 岁`,
          `3 个人一共${past ? '减少' : '增加'}：${t} × 3 = ${3 * t}（岁）`,
          `${S} ${past ? '-' : '+'} ${3 * t} = ${ans}（岁）`,
          `答：${t} 年${past ? '前' : '后'}三人的年龄和是 ${ans} 岁。`,
        ],
        hint: '一共 3 个人，每人都变化了几年？',
      };
    },
  },
  {
    id: 'g1b-x-seq-adv', grade: 1, term: 2, unit: '找规律', name: '找规律填数（进阶）',
    tip: '一算相邻差（看看差是不是有规律），二看前两数之和，三隔一个数拆成两排看',
    level: 3,
    gen(r) {
      const form = r.int(0, 3);
      if (form === 0) {
        const a0 = r.int(1, 10), d0 = r.int(1, 4), step = r.int(1, 3);
        const seq = [a0];
        for (let i = 0; i < 6; i++) seq.push(seq.at(-1) + d0 + i * step);
        const diffs = range(0, 3).map((i) => d0 + i * step);
        return {
          q: `找规律填数：${seq.slice(0, 5).join('，')}，{0}，{1}。`,
          answer: [num(seq[5]), num(seq[6])],
          steps: [
            `先算相邻两个数的差：${diffs.map((d) => `+${d}`).join('，')}`,
            `发现差也在变，每次比前一个差多 ${step}（二级等差）`,
            `下一个差是 ${diffs.at(-1) + step}：${seq[4]} + ${diffs.at(-1) + step} = ${seq[5]}`,
            `再下一个差是 ${diffs.at(-1) + 2 * step}：${seq[5]} + ${diffs.at(-1) + 2 * step} = ${seq[6]}`,
          ],
          hint: '把相邻两个数的差写在下面，看看这些差有什么规律',
        };
      }
      if (form === 1) {
        const a = r.int(1, 5), b = r.int(1, 6), seq = [a, b];
        for (let i = 0; i < 5; i++) seq.push(seq.at(-1) + seq.at(-2));
        const midBlank = r.bool();
        if (!midBlank) {
          return {
            q: `找规律填数：${seq.slice(0, 5).join('，')}，{0}，{1}。`,
            answer: [num(seq[5]), num(seq[6])],
            steps: [
              `观察前面几个数：${seq[0]} + ${seq[1]} = ${seq[2]}，${seq[1]} + ${seq[2]} = ${seq[3]}，${seq[2]} + ${seq[3]} = ${seq[4]}`,
              '规律（斐波那契规律）：从第 3 个数起，每个数都等于前面两个数的和',
              `第 6 个数：${seq[3]} + ${seq[4]} = ${seq[5]}`,
              `第 7 个数：${seq[4]} + ${seq[5]} = ${seq[6]}`,
            ],
            hint: '试着把相邻的两个数加起来，看看得什么',
          };
        }
        return {
          q: `找规律填数：${seq[0]}，${seq[1]}，${seq[2]}，${seq[3]}，{0}，${seq[5]}，${seq[6]}。`,
          answer: [num(seq[4])],
          steps: [
            `看前面：${seq[0]} + ${seq[1]} = ${seq[2]}，${seq[1]} + ${seq[2]} = ${seq[3]}，每个数等于前两数之和`,
            `所以空里填：${seq[2]} + ${seq[3]} = ${seq[4]}`,
            `检验后面：${seq[3]} + ${seq[4]} = ${seq[5]}，${seq[4]} + ${seq[5]} = ${seq[6]}，完全吻合！`,
          ],
          hint: '看看第 1 个数加第 2 个数等于谁',
        };
      }
      if (form === 2) {
        const o0 = r.int(2, 12), od = r.int(2, 6), e0 = r.int(30, 55), ed = r.int(2, 5);
        const seq = [];
        for (let i = 0; i < 4; i++) { seq.push(o0 + i * od); seq.push(e0 - i * ed); }
        return {
          q: `找规律填数（提示：可以隔一个看一个）：${seq.slice(0, 6).join('，')}，{0}，{1}。`,
          answer: [num(seq[6]), num(seq[7])],
          steps: [
            '数一会儿大、一会儿小，把奇数位和偶数位拆成两排看：',
            `第 1、3、5 个数是 ${seq[0]}，${seq[2]}，${seq[4]}，每次加 ${od}，所以下一个是 ${seq[4]} + ${od} = ${seq[6]}`,
            `第 2、4、6 个数是 ${seq[1]}，${seq[3]}，${seq[5]}，每次减 ${ed}，所以下一个是 ${seq[5]} - ${ed} = ${seq[7]}`,
            `依次填 ${seq[6]} 和 ${seq[7]}`,
          ],
          hint: '把第 1、3、5 个数圈出来看，再把第 2、4、6 个数圈出来看',
        };
      }
      const add = r.bool(), c = r.int(1, 3), a0 = add ? r.int(1, 5) : r.int(c + 2, c + 6);
      const seq = [a0];
      for (let i = 0; i < 4; i++) seq.push(add ? seq.at(-1) * 2 + c : seq.at(-1) * 2 - c);
      return {
        q: `找规律填数：${seq.slice(0, 4).join('，')}，{0}。`,
        answer: [num(seq[4])],
        steps: [
          `相邻的数差不多翻倍了，试着乘 2 再看差几：`,
          `${seq[0]} × 2 ${add ? '+' : '-'} ${c} = ${seq[1]}，${seq[1]} × 2 ${add ? '+' : '-'} ${c} = ${seq[2]}，${seq[2]} × 2 ${add ? '+' : '-'} ${c} = ${seq[3]}`,
          `规律：前一个数 × 2 ${add ? '+' : '-'} ${c} = 后一个数`,
          `下一个数：${seq[3]} × 2 ${add ? '+' : '-'} ${c} = ${seq[4]}`,
        ],
        hint: '后一个数大约是前一个数的 2 倍，看看多了几还是少了几',
      };
    },
  },
  {
    id: 'g1b-x-logic-rank', grade: 1, term: 2, unit: '分类与整理', name: '逻辑推理（名次与匹配）',
    tip: '排顺序用「标号排除法」，人配物品画一个 4×4 表格，确定的打 √、排除的打 ×',
    level: 3, process: true,
    gen(r) {
      if (r.bool()) {
        return r.until(() => {
          const n = r.pick([4, 5]), names = r.names(n), P = r.shuffle(range(1, n));
          const game = r.pick(['跑步', '跳绳', '口算', '踢毽子', '游泳']);
          const cand = [];
          for (let i = 0; i < n; i++) {
            const p = P[i], x = names[i];
            if (p === 1) cand.push({ t: 'at', a: i, k: 1, text: `${x}得了第 1 名` });
            if (p === n) cand.push({ t: 'at', a: i, k: n, text: `${x}得了最后一名（第 ${n} 名）` });
            if (p !== 1 && p !== n) cand.push({ t: 'not', a: i, ks: [1, n], text: `${x}既不是第 1 名，也不是最后一名` });
            else cand.push({ t: 'not', a: i, ks: [p === 1 ? n : 1], text: `${x}不是${p === 1 ? '最后一名' : '第 1 名'}` });
            for (let j = 0; j < n; j++) {
              if (j === i) continue;
              const d = P[i] - P[j], y = names[j];
              if (d === -1) cand.push({ t: 'off', a: i, b: j, d, text: `${x}的名次紧挨着排在${y}前面（高 1 名）` });
              if (d === 1) cand.push({ t: 'off', a: i, b: j, d, text: `${x}的名次紧挨着排在${y}后面（低 1 名）` });
              if (d <= -2) cand.push({ t: 'less', a: i, b: j, text: `${x}的名次排在${y}前面` });
              if (i < j && Math.abs(d) >= 2) cand.push({ t: 'dist', a: i, b: j, m: Math.abs(d), text: `${x}和${y}之间正好隔着 ${Math.abs(d) - 1} 名同学` });
            }
          }
          const clues = [], seen = new Set();
          for (const c of r.shuffle(cand)) {
            const key = c.b == null ? `u${c.a}` : `p${Math.min(c.a, c.b)}-${Math.max(c.a, c.b)}`;
            if (seen.has(key) || (c.t === 'at' && clues.some((x) => x.t === 'at'))) continue;
            seen.add(key); clues.push(c);
            if (clues.length >= (n === 4 ? 3 : r.pick([3, 4]))) break;
          }
          const res = deduce(n, clues, names, W_RANK);
          if (!res || res.steps.length < 3 || res.steps.length > 6) return null;
          const direct = clues.filter((c) => c.t === 'at').map((c) => c.k);
          const askRank = r.pick(range(1, n).filter((k) => !direct.includes(k)));
          const order = range(1, n).map((k) => names[P.indexOf(k)]), ans = order[askRank - 1];
          return {
            q: `${names.join('、')} ${CN[n]}人参加${game}比赛（名次没有并列）。已知：${clues.map((c) => c.text).join('；')}。请问第 ${askRank} 名是谁？`,
            answer: [pick(r.shuffle(names), ans)],
            steps: [`把名次记成第 1～${n} 名，一条一条用线索：`, ...res.steps, `按名次排好：${order.map((x, i) => `第${i + 1}名 ${x}`).join('，')}`, `答：第 ${askRank} 名是${ans}。`],
            hint: '先找直接确定名次的线索，再连着推出其他人的名次',
          };
        }, (x) => x);
      }
      const theme = r.pick([
        { intro: '戴着不同颜色的帽子', ask: '戴的是什么帽子', items: ['红帽子', '黄帽子', '蓝帽子', '绿帽子'], pos: (n, x) => `${n}戴的是${x}`, neg: (n, x) => `${n}戴的不是${x}`, neg2: (n, x, y) => `${n}戴的既不是${x}，也不是${y}`, negPair: (n1, n2, x, y) => `${n1}和${n2}戴的都不是${x}，也都不是${y}` },
        { intro: '参加了不同的兴趣班', ask: '参加的是什么班', items: ['围棋班', '画画班', '钢琴班', '足球班'], pos: (n, x) => `${n}参加的是${x}`, neg: (n, x) => `${n}参加的不是${x}`, neg2: (n, x, y) => `${n}既没有参加${x}，也没有参加${y}`, negPair: (n1, n2, x, y) => `${n1}和${n2}都没有参加${x}，也都没有参加${y}` },
        { intro: '各自最喜欢吃一种水果', ask: '最喜欢吃什么水果', items: ['苹果', '香蕉', '草莓', '西瓜'], pos: (n, x) => `${n}最喜欢吃${x}`, neg: (n, x) => `${n}最喜欢吃的不是${x}`, neg2: (n, x, y) => `${n}最喜欢吃的既不是${x}，也不是${y}`, negPair: (n1, n2, x, y) => `${n1}和${n2}最喜欢吃的都不是${x}，也都不是${y}` },
        { intro: '在角色扮演中分别扮演一种职业', ask: '扮演的是什么职业', items: ['医生', '老师', '警察', '厨师'], pos: (n, x) => `${n}扮演的是${x}`, neg: (n, x) => `${n}扮演的不是${x}`, neg2: (n, x, y) => `${n}扮演的既不是${x}，也不是${y}`, negPair: (n1, n2, x, y) => `${n1}和${n2}扮演的都不是${x}，也都不是${y}` },
      ]);
      const names = r.names(4), items = r.shuffle(theme.items); // names[i] 对应 items[i]
      const mode = r.bool();
      let clues, trace, askIdx;
      if (mode) {
        clues = r.shuffle([
          theme.pos(names[0], items[0]),
          theme.neg2(names[1], items[2], items[3]),
          theme.neg(names[2], items[3]),
        ]);
        trace = [
          `先找直接确定的：${names[0]} → ${items[0]}`,
          `${names[1]}不是 ${items[2]}、${items[3]}，又因为 ${items[0]} 已经属于${names[0]}，所以 ${names[1]} → ${items[1]}`,
          `剩下 ${items[2]} 和 ${items[3]}：${names[2]}不是 ${items[3]}，所以 ${names[2]} → ${items[2]}`,
          `最后只剩 ${names[3]} → ${items[3]}`,
        ];
        askIdx = r.pick([1, 2, 3]);
      } else {
        clues = r.shuffle([
          theme.negPair(names[0], names[1], items[2], items[3]),
          theme.neg(names[0], items[1]),
          theme.neg(names[2], items[3]),
        ]);
        trace = [
          `${names[0]}和${names[1]}都不是 ${items[2]}、${items[3]}，说明他俩只能占 ${items[0]} 和 ${items[1]}；同时${names[2]}和${names[3]}只能占 ${items[2]} 和 ${items[3]}`,
          `由「${names[0]}不是 ${items[1]}」，得 ${names[0]} → ${items[0]}，${names[1]} → ${items[1]}`,
          `由「${names[2]}不是 ${items[3]}」，得 ${names[2]} → ${items[2]}，${names[3]} → ${items[3]}`,
        ];
        askIdx = r.pick([0, 1, 2, 3]);
      }
      const ans = items[askIdx], options = r.shuffle(items);
      return {
        q: `${r.shuffle(names).join('、')}四人${theme.intro}（分别是${r.shuffle(items).join('、')}，各不相同）。已知：${clues.join('；')}。请问${names[askIdx]}${theme.ask}？`,
        answer: [pick(options, ans)],
        steps: ['画一个 4×4 排除表，确定的打 √、不是的打 ×：', ...trace, `答：${theme.pos(names[askIdx], ans)}。`],
        hint: '把四个人的名字写一行、四种东西写一列，不是的打 ×',
      };
    },
  },
  // ======================= 二年级上册 =======================
  {
    id: 'g2a-x-seg-sum', grade: 2, term: 1, unit: '长度单位', name: '数线段与长度总和',
    tip: 'n 个点能组成 1 + 2 + … + (n - 1) 条线段；算所有线段长度总和，数清每一小段被包含了几次',
    level: 3, process: true,
    gen(r) {
      const form = r.int(0, 3);
      if (form === 0 || form === 1) {
        const k = form === 0 ? r.int(3, 5) : r.int(3, 4); // k 段基本线段，k+1 个点
        const ds = range(1, k).map(() => r.int(2, 9));
        const cnt = tri(k);
        const times = range(1, k).map((i) => i * (k - i + 1));
        const totLen = sum(ds.map((d, i) => d * times[i]));
        const segNames = range(0, k - 1).map((i) => 'ABCDEF'[i] + 'ABCDEF'[i + 1]);
        const multiSteps = [
          `把每一小段单独看，算它被多少条线段包含了（左端点数 × 右端点数）：`,
          ...ds.map((d, i) => `${segNames[i]}（${d} cm）：左边 ${i + 1} 个点、右边 ${k - i} 个点，被包含 ${i + 1} × ${k - i} = ${times[i]} 次，贡献 ${d} × ${times[i]} = ${d * times[i]} cm`),
          `总长度：${ds.map((d, i) => d * times[i]).join(' + ')} = ${totLen}（厘米）`,
        ];
        if (form === 0) {
          return {
            q: `下图中一共有 {0} 条线段，这些线段的长度加起来一共是 {1} 厘米。`,
            fig: segLineFig(ds),
            answer: [num(cnt, { unit: '条' }), num(totLen, { unit: '厘米' })],
            steps: [
              `有 ${k} 段基本线段，线段总数：${range(1, k).reverse().join(' + ')} = ${cnt}（条）`,
              ...multiSteps,
            ],
            hint: '先数 1 段、2 段……合起来有几条线段，再看每小段被算了几次',
          };
        }
        return {
          q: '下图中所有线段的长度加起来，一共是多少厘米？',
          fig: segLineFig(ds),
          answer: [num(totLen, { unit: '厘米' })],
          steps: [`一共有 ${cnt} 条线段，不用一条一条列，直接看每一小段被用了几次：`, ...multiSteps],
          hint: '每一小段被多少条线段包含了？',
        };
      }
      if (form === 2) {
        const n = r.int(5, 10), roundTrip = r.bool(), oneWay = tri(n - 1), ans = roundTrip ? oneWay * 2 : oneWay;
        const kind = r.pick(['高铁', '动车', '地铁快线', '城际列车']);
        return {
          q: `一条${kind}线路从起点到终点一共有 ${n} 个车站（含起点和终点），每两个车站之间都要准备不同的车票。如果是${roundTrip ? '往返（去程和回程算两种车票）' : '单程（只算从起点往终点方向）'}，一共要准备多少种不同的车票？`,
          answer: [num(ans, { unit: '种' })],
          steps: [
            `把 ${n} 个车站画成一条直线上的 ${n} 个点，任意 2 个站对应 1 条线段`,
            `单程车票数 = 线段数：${range(1, n - 1).reverse().join(' + ')} = ${oneWay}（种）`,
            ...(roundTrip ? [`往返时，每两个站之间有「去」和「回」2 种票：${oneWay} × 2 = ${ans}（种）`] : [`答：单程一共要准备 ${ans} 种车票。`]),
          ],
          hint: '把每个车站看作一条直线上的点，先数出有多少条线段',
        };
      }
      const k = r.int(4, 10), total = tri(k), pts = k + 1;
      return {
        q: `一条直线上标了若干个点，如果这些点一共能组成 ${total} 条线段，这条直线上标了多少个点？`,
        answer: [num(pts, { unit: '个' })],
        steps: [
          `有 k 段基本线段时，线段总数是 1 + 2 + 3 + … + k`,
          `从 1 往后连续加，加到正好等于 ${total}：${range(1, k).join(' + ')} = ${total}，说明有 ${k} 段基本线段`,
          `点数比基本段数多 1：${k} + 1 = ${pts}（个）`,
          `⚠️ 常见错误：忘记加 1，答成 ${k} 个点`,
        ],
        hint: '1 + 2 + 3 + … 加到几正好等于线段总数？点数比段数多 1',
      };
    },
  },
  {
    id: 'g2a-x-angle-adv', grade: 2, term: 1, unit: '角的初步认识', name: '数角（进阶）',
    tip: '从同一顶点引出 n 条射线，一共组成 1 + 2 + … + (n - 1) 个角；分类数锐角、直角、钝角时按小角个数有序枚举',
    level: 3, process: true,
    gen(r) {
      const form = r.int(0, 3);
      if (form === 0 || form === 1) {
        return r.until(() => {
          const k = r.pick([3, 4]), degs = range(1, k).map(() => r.pick([15, 20, 25, 30, 35, 40, 45, 50]));
          if (sum(degs) < 100 || sum(degs) > 155) return null;
          const all = [];
          for (let i = 0; i < k; i++) {
            let s = 0;
            for (let j = i; j < k; j++) { s += degs[j]; all.push({ len: j - i + 1, deg: s }); }
          }
          const acute = all.filter((x) => x.deg < 90), right = all.filter((x) => x.deg === 90), obtuse = all.filter((x) => x.deg > 90);
          if (form === 0) {
            if (acute.length < 3 || obtuse.length < 1) return null;
            return {
              q: '下图中相邻两条射线之间的夹角已经标出。图中一共有 {0} 个锐角，有 {1} 个钝角。',
              fig: angleFanFig(degs),
              answer: [num(acute.length, { unit: '个' }), num(obtuse.length, { unit: '个' })],
              steps: [
                `按由几个小角拼成，有序算出所有 ${all.length} 个角的度数：`,
                ...range(1, k).map((L) => `由 ${L} 个小角拼成：${all.filter((x) => x.len === L).map((x) => `${x.deg}°`).join('、')}`),
                `小于 90° 的锐角有 ${acute.length} 个（${acute.map((x) => `${x.deg}°`).join('、')}）`,
                ...(right.length ? [`等于 90° 的直角有 ${right.length} 个（不算锐角也不算钝角）`] : []),
                `大于 90° 且小于 180° 的钝角有 ${obtuse.length} 个（${obtuse.map((x) => `${x.deg}°`).join('、')}）`,
              ],
              hint: '先列出单个小角，再列出 2 个、3 个拼成的角，逐个和 90° 比大小',
            };
          }
          if (right.length < 1) return null;
          return {
            q: '下图中相邻两条射线之间的夹角已经标出。图中一共有 {0} 个角，其中正好是直角的有 {1} 个。',
            fig: angleFanFig(degs),
            answer: [num(all.length, { unit: '个' }), num(right.length, { unit: '个' })],
            steps: [
              `一共有 ${k} 个基本小角，总角数：${range(1, k).reverse().join(' + ')} = ${all.length}（个）`,
              `把所有角的度数算出来找等于 90° 的直角：`,
              ...range(1, k).map((L) => `由 ${L} 个小角拼成：${all.filter((x) => x.len === L).map((x) => `${x.deg}°`).join('、')}`),
              `正好等于 90° 的直角有 ${right.length} 个`,
            ],
            hint: '看看哪几个相邻小角合起来正好是 90°',
          };
        }, (x) => x);
      }
      if (form === 2) {
        return r.until(() => {
          const k = r.pick([3, 4]), degs = range(1, k).map(() => r.pick([15, 20, 25, 30, 35, 40]));
          if (sum(degs) > 150) return null;
          const cnt = tri(k), times = range(1, k).map((i) => i * (k - i + 1));
          const tot = sum(degs.map((d, i) => d * times[i]));
          return {
            q: '下图中一共有 {0} 个角，所有这些角的度数加起来一共是多少度？填 {1}°。',
            fig: angleFanFig(degs),
            answer: [num(cnt, { unit: '个' }), num(tot)],
            steps: [
              `有 ${k} 个基本小角，总角数：${range(1, k).reverse().join(' + ')} = ${cnt}（个）`,
              '和数线段总长一样，看每个小角被包含在多少个角里：',
              ...degs.map((d, i) => `第 ${i + 1} 个小角（${d}°）：被包含 ${i + 1} × ${k - i} = ${times[i]} 次，贡献 ${d} × ${times[i]} = ${d * times[i]}°`),
              `所有角的度数总和：${degs.map((d, i) => d * times[i]).join(' + ')} = ${tot}°`,
            ],
            hint: '算一算每一个小角在所有角里一共被加了几次',
          };
        }, (x) => x);
      }
      const k = r.int(4, 11), total = tri(k), rays = k + 1;
      return {
        q: `从一个顶点出发画了若干条射线（所有射线张开的总角度小于 180°），一共组成了 ${total} 个角。从这个顶点一共画了多少条射线？`,
        answer: [num(rays, { unit: '条' })],
        steps: [
          `有 k 个基本小角时，总角数 = 1 + 2 + 3 + … + k`,
          `从 1 依次相加：${range(1, k).join(' + ')} = ${total}，说明有 ${k} 个基本小角`,
          `射线数比基本小角数多 1：${k} + 1 = ${rays}（条）`,
          `⚠️ 常见错误：把小角数 ${k} 直接当成射线数`,
        ],
        hint: '先想 1 + 2 + 3 + … 加到几等于总角数，射线数比小角数多 1',
      };
    },
  },
  {
    id: 'g2a-x-quick-calc', grade: 2, term: 1, unit: '100以内的加法和减法（二）', name: '巧算与配对求和',
    tip: '凑整十整百、带符号搬家、等差数列首尾配对、加减交替两两分组，能省掉大量笔算',
    level: 3, process: true,
    gen(r) {
      const form = r.int(0, 3);
      if (form === 0) {
        const type = r.bool();
        if (type) {
          const base = r.pick([20, 30, 40, 50, 100]), d = r.pick([1, 2]), n = r.pick([4, 5]);
          const nums = range(0, n - 1).map((i) => base + i * 10 - d);
          const tens = range(0, n - 1).map((i) => base + i * 10);
          const ans = sum(nums);
          return {
            q: `巧算：${nums.join(' + ')} = {0}`,
            answer: [num(ans)],
            steps: [
              `每个数都比整十（整百）数少 ${d}，先给每个数都借 ${d} 凑成整十数：`,
              `${tens.join(' + ')} = ${sum(tens)}`,
              `一共多加了 ${n} 个 ${d}（${n} × ${d} = ${n * d}），最后再减去：`,
              `${sum(tens)} - ${n * d} = ${ans}`,
            ],
            hint: `每个数都加上 ${d}，会变成哪几个好算的数？`,
          };
        }
        const a = r.pick([99, 98, 97, 96]), k = r.int(3, 5);
        const nums = range(0, k - 1).map((i) => a - i), diffs = nums.map((x) => 100 - x), ans = sum(nums);
        return {
          q: `巧算：${nums.join(' + ')} = {0}`,
          answer: [num(ans)],
          steps: [
            `这些数都接近 100，把每个数看成「100 减几」：`,
            `${k} 个 100 是 ${k * 100}`,
            `多加的部分合起来：${diffs.join(' + ')} = ${sum(diffs)}`,
            `${k * 100} - ${sum(diffs)} = ${ans}`,
          ],
          hint: '把每个数都当成 100 来加，再减去多算的部分',
        };
      }
      if (form === 1) {
        const a1 = r.int(2, 6) * 10, u = r.int(2, 8), a = a1 + u, c = r.int(1, a1 / 10 - 1) * 10 + u;
        const b1 = r.int(1, 5) * 10, v = r.int(2, 8), b = b1 + v, d = r.int(1, 4) * 10 + (10 - v);
        const ans = a + b - c + d;
        return {
          q: `巧算（带符号搬家）：${a} + ${b} - ${c} + ${d} = {0}`,
          answer: [num(ans)],
          steps: [
            '同级加减运算可以带着数前面的运算符号「搬家」，让同尾相减、补尾相加：',
            `(${a} - ${c}) + (${b} + ${d})`,
            `= ${a - c} + ${b + d}`,
            `= ${ans}`,
          ],
          hint: '找一找哪两个数相减得整十、哪两个数相加得整十',
        };
      }
      if (form === 2) {
        const mode = r.int(0, 2);
        let first, step, count;
        if (mode === 0) { first = 1; step = 1; count = r.int(10, 20); }
        else if (mode === 1) { first = r.pick([1, 2]); step = 2; count = r.int(7, 14); }
        else { first = r.int(2, 6); step = r.pick([3, 4, 5]); count = r.int(6, 10); }
        const seq = range(0, count - 1).map((i) => first + i * step);
        const last = seq.at(-1), ans = ((first + last) * count) / 2;
        const expr = `${seq[0]} + ${seq[1]} + ${seq[2]} + … + ${seq.at(-2)} + ${last}`;
        return {
          q: `巧算（等差数列求和）：${expr} = {0}`,
          answer: [num(ans)],
          steps: [
            `相邻两个数每次多 ${step}，先算一共有几个数：(${last} - ${first}) ÷ ${step} + 1 = ${count}（个）`,
            `首尾配对：第 1 个配最后 1 个，${first} + ${last} = ${first + last}；第 2 个配倒数第 2 个，${seq[1]} + ${seq.at(-2)} = ${first + last}`,
            `套用配对公式：(首项 + 末项) × 项数 ÷ 2 = (${first} + ${last}) × ${count} ÷ 2 = ${ans}`,
          ],
          hint: '把第一个数和最后一个数配成一对，看看每对的和是不是一样',
        };
      }
      const d = r.pick([1, 2, 3]), g = r.int(6, 14), top = 2 * g * d, ans = g * d;
      const expr = `${top} - ${top - d} + ${top - 2 * d} - ${top - 3 * d} + … + ${2 * d} - ${d}`;
      return {
        q: `巧算（分组抵消）：${expr} = {0}`,
        answer: [num(ans)],
        steps: [
          `相邻两数两两加括号：(${top} - ${top - d}) + (${top - 2 * d} - ${top - 3 * d}) + … + (${2 * d} - ${d})`,
          `每个括号里的差都是 ${d}`,
          `从 ${d} 到 ${top} 每次多 ${d}，一共有 ${top} ÷ ${d} = ${2 * g} 个数，每 2 个一组，共 ${2 * g} ÷ 2 = ${g} 组`,
          `${g} 个 ${d} 相加：${g} × ${d} = ${ans}`,
        ],
        hint: '两个两个加上括号，每个括号里得几？一共有几组？',
      };
    },
  },
  {
    id: 'g2a-x-overlap', grade: 2, term: 1, unit: '100以内的加法和减法（二）', name: '重叠问题（粘接与韦恩）',
    tip: '纸条粘接：n 张纸条有 n - 1 个接头，总长 = 原总长 - 重叠总长；两项活动：总人数 = A + B - 都参加 + 都没参加',
    level: 3, process: true,
    gen(r) {
      const form = r.int(0, 3);
      if (form === 0) {
        const n = r.int(3, 6), a = r.int(12, 28), c = r.int(2, 6), ans = n * a - (n - 1) * c;
        const obj = r.pick(['纸条', '木板', '彩带']);
        return {
          q: `把 ${n} 根同样长的${obj}首尾粘接成一根长${obj}，每根长 ${a} 厘米，每个接头处重叠 ${c} 厘米。粘好后的总长度是多少厘米？`,
          fig: stripsFig(n, a, c),
          answer: [num(ans, { unit: '厘米' })],
          steps: [
            `不重叠时，${n} 根一共长：${a} × ${n} = ${n * a}（厘米）`,
            `${n} 根首尾粘接，一共有 ${n} - 1 = ${n - 1} 个接头（注意不是 ${n} 个！）`,
            `重叠部分一共减少了：${c} × ${n - 1} = ${(n - 1) * c}（厘米）`,
            `粘好后的总长：${n * a} - ${(n - 1) * c} = ${ans}（厘米）`,
          ],
          hint: `${n} 根粘成一根，一共有几个接头？`,
        };
      }
      if (form === 1) {
        const n = r.int(3, 6), a = r.int(14, 30), c = r.int(2, 7), L = n * a - (n - 1) * c;
        const obj = r.pick(['纸条', '木板', '竹竿']);
        return {
          q: `把 ${n} 根长 ${a} 厘米的${obj}首尾粘接（每个接头重叠的长度相同），粘好后总长 ${L} 厘米。每个接头处重叠了多少厘米？`,
          fig: stripsFig(n, a, c),
          answer: [num(c, { unit: '厘米' })],
          steps: [
            `如果不重叠，${n} 根总长：${a} × ${n} = ${n * a}（厘米）`,
            `实际只有 ${L} 厘米，少了 ${n * a} - ${L} = ${(n - 1) * c}（厘米），这就是所有接头重叠的总长`,
            `${n} 根粘接有 ${n} - 1 = ${n - 1} 个接头`,
            `每个接头重叠：${(n - 1) * c} ÷ ${n - 1} = ${c}（厘米）`,
          ],
          hint: '先算粘接后比原来总长少了多少，再除以接头个数',
        };
      }
      const [actA, actB] = r.pick([['画画组', '合唱组'], ['编程社', '机器人社'], ['围棋班', '书法班'], ['足球队', '篮球队']]);
      const onlyA = r.int(6, 18), onlyB = r.int(6, 18), both = r.int(4, 12), none = r.chance(0.6) ? r.int(2, 8) : 0;
      const a = onlyA + both, b = onlyB + both, tot = onlyA + onlyB + both + none;
      if (form === 2) {
        const askBoth = r.bool();
        if (askBoth) {
          return {
            q: `班里共有 ${tot} 人。参加${actA}的有 ${a} 人，参加${actB}的有 ${b} 人${none ? `，有 ${none} 人两个组都没参加` : '，每人至少参加了其中一个组'}。两个组都参加的有多少人？`,
            fig: vennFig(`${actA}${a}人`, `${actB}${b}人`, '都参加 ? 人', none ? `都没参加 ${none} 人` : ''),
            answer: [num(both, { unit: '人' })],
            steps: [
              ...(none ? [`至少参加一个组的人数：${tot} - ${none} = ${tot - none}（人）`] : [`全班 ${tot} 人都至少参加了一个组`]),
              `把两个组的人数直接相加：${a} + ${b} = ${a + b}（人），其中「都参加」的人被多算了一次`,
              `多出来的就是两项都参加的人数：${a + b} - ${tot - none} = ${both}（人）`,
            ],
            hint: '把两组人数加起来，为什么比实际参加活动的人数多？',
          };
        }
        return {
          q: `班里参加${actA}的有 ${a} 人，参加${actB}的有 ${b} 人，两个组都参加的有 ${both} 人${none ? `，还有 ${none} 人两个组都没参加` : '，其余同学都至少参加了一个组'}。全班一共有多少人？`,
          fig: vennFig(`${actA}${a}人`, `${actB}${b}人`, `都参加 ${both} 人`, none ? `都没参加 ${none} 人` : ''),
          answer: [num(tot, { unit: '人' })],
          steps: [
            `把两组人数相加时，都参加的 ${both} 人被算了两次，所以要减去一次：`,
            `至少参加一个组的有：${a} + ${b} - ${both} = ${a + b - both}（人）`,
            ...(none ? [`再加上都没参加的 ${none} 人：${a + b - both} + ${none} = ${tot}（人）`] : [`全班一共 ${tot} 人`]),
          ],
          hint: '两组人数相加后，中间重叠部分被算了几次？',
        };
      }
      return {
        q: `班里共有 ${tot} 人，其中 ${none ? `${none} 人两个组都没参加，` : '每人至少参加一个组，'}参加${actA}的有 ${a} 人，参加${actB}的有 ${b} 人。请问「只参加${actA}、没有参加${actB}」的有多少人？`,
        fig: vennFig(`${actA}${a}人`, `${actB}${b}人`, '重叠部分', none ? `都没参加 ${none} 人` : ''),
        answer: [num(onlyA, { unit: '人' })],
        steps: [
          `方法一：先求至少参加一个组的人数${none ? ` ${tot} - ${none} = ${tot - none}（人）` : ` ${tot} 人`}`,
          `两项都参加的人数：${a} + ${b} - ${tot - none} = ${both}（人）`,
          `只参加${actA}的：${a} - ${both} = ${onlyA}（人）`,
          `方法二（直接看图）：至少参加一项的 ${tot - none} 人里，去掉参加${actB}的 ${b} 人，剩下的全是只参加${actA}的：${tot - none} - ${b} = ${onlyA}（人）`,
        ],
        hint: '先算出两个组都参加的有几人，或者从总人数里直接去掉参加另一组的人',
      };
    },
  },
  {
    id: 'g2a-x-interval-adv', grade: 2, term: 1, unit: '表内乘法（二）', name: '间隔问题（锯剪爬种）',
    tip: '锯木头看次数（段数 - 1），爬楼梯看层数（楼层差），剪绳子看切口数，环形种树棵数 = 间隔数',
    level: 3, process: true,
    gen(r) {
      const form = r.int(0, 3);
      if (form === 0) {
        const a = r.int(3, 6), b = r.until(() => r.int(4, 10), (x) => x !== a), per = r.int(2, 6);
        const t1 = (a - 1) * per, t2 = (b - 1) * per;
        return {
          q: `木工叔叔把一根圆木锯成 ${a} 段，一共用了 ${t1} 分钟。照这样的速度，把一根同样的圆木锯成 ${b} 段，需要多少分钟？`,
          answer: [num(t2, { unit: '分钟' })],
          steps: [
            `锯成 ${a} 段，实际只需要锯：${a} - 1 = ${a - 1}（次）`,
            `锯 1 次用时：${t1} ÷ ${a - 1} = ${per}（分钟）`,
            `锯成 ${b} 段，需要锯：${b} - 1 = ${b - 1}（次）`,
            `一共需要：${per} × ${b - 1} = ${t2}（分钟）`,
            `⚠️ 常见错误：直接用 ${t1} ÷ ${a} 来算每段的时间，锯木头的时间花在「次数」上，不是「段数」上`,
          ],
          hint: `锯成 ${a} 段锯了几次？锯成 ${b} 段要锯几次？`,
        };
      }
      if (form === 1) {
        const p = r.name(), a = r.int(3, 6), sec = r.int(8, 20), t1 = (a - 1) * sec;
        const from = r.int(1, 4), to = from + r.int(3, 6), t2 = (to - from) * sec;
        return {
          q: `${p}从 1 楼走到 ${a} 楼用了 ${t1} 秒。照这样的速度，${p}从 ${from} 楼走到 ${to} 楼需要多少秒？`,
          answer: [num(t2, { unit: '秒' })],
          steps: [
            `从 1 楼走到 ${a} 楼，实际只走了 ${a} - 1 = ${a - 1} 层楼梯`,
            `走 1 层楼梯用时：${t1} ÷ ${a - 1} = ${sec}（秒）`,
            `从 ${from} 楼走到 ${to} 楼，需要走 ${to} - ${from} = ${to - from} 层楼梯`,
            `一共用时：${sec} × ${to - from} = ${t2}（秒）`,
          ],
          hint: `从 1 楼到 ${a} 楼走了几层楼梯？每层用几秒？`,
        };
      }
      if (form === 2) {
        const folds = r.pick([1, 2]), layers = 2 ** folds, k = r.int(1, 7), cuts = layers * k, ans = cuts + 1;
        return {
          q: `把一根绳子对折 ${folds} 次（变成 ${layers} 层），再从中间剪 ${k} 刀（每刀都把所有层全部剪断）。剪完后，这根绳子一共变成了多少段？`,
          answer: [num(ans, { unit: '段' })],
          steps: [
            `切口法：原来是 1 根完整的绳子，每剪出 1 个断口，绳子就多 1 段（总段数 = 断口总数 + 1）`,
            `对折 ${folds} 次后绳子有 ${layers} 层，每剪 1 刀就同时剪出 ${layers} 个断口`,
            `剪 ${k} 刀一共剪出：${layers} × ${k} = ${cuts}（个）断口`,
            `所以一共变成：${cuts} + 1 = ${ans}（段）`,
            `（画折线数一数：剪 1 刀变 ${layers + 1} 段，每多剪 1 刀多 ${layers} 段）`,
          ],
          hint: '数一数这几刀一共在绳子上剪出了几个断口？段数 = 断口数 + 1',
        };
      }
      const sub = r.int(0, 2);
      if (sub === 0) {
        const d = r.pick([4, 5, 6, 8, 10]), segs = r.int(5, 12), L = d * segs, ans = segs - 1;
        return {
          q: `教学楼和实验楼之间有一条长 ${L} 米的小路，在路的一侧每隔 ${d} 米种 1 棵树，两端紧挨着楼房都不种。一共要种多少棵树？`,
          answer: [num(ans, { unit: '棵' })],
          steps: [
            `先算间隔数：${L} ÷ ${d} = ${segs}（个）间隔`,
            `两端都不种树时，棵数比间隔数少 1：${segs} - 1 = ${ans}（棵）`,
            `答：一共要种 ${ans} 棵树。`,
          ],
          hint: '先算有几个间隔；两端都不种时，棵数和间隔数谁多 1？',
        };
      }
      if (sub === 1) {
        const d = r.pick([3, 4, 5, 6, 8]), segs = r.int(6, 15), L = d * segs;
        return {
          q: `一个圆形花坛一圈长 ${L} 米，沿着花坛周围每隔 ${d} 米摆 1 盆花。一共要摆多少盆花？`,
          answer: [num(segs, { unit: '盆' })],
          steps: [
            `在封闭的圆圈上摆花，1 盆花正好对应 1 个间隔（盆数 = 间隔数）`,
            `${L} ÷ ${d} = ${segs}（盆）`,
            `⚠️ 封闭图形既不用加 1，也不用减 1`,
          ],
          hint: '画一个小圆圈试试：3 个间隔摆几盆花？',
        };
      }
      const a = r.int(3, 6), b = r.until(() => r.int(5, 12), (x) => x !== a), per = r.int(2, 4), t1 = (a - 1) * per, t2 = (b - 1) * per;
      return {
        q: `爷爷家的老座钟敲 ${a} 下用了 ${t1} 秒。照这样计算，${b} 时整敲 ${b} 下需要多少秒？`,
        answer: [num(t2, { unit: '秒' })],
        steps: [
          `时间花在两下钟声之间的「间隔」上：敲 ${a} 下有 ${a} - 1 = ${a - 1} 个间隔`,
          `每个间隔：${t1} ÷ ${a - 1} = ${per}（秒）`,
          `敲 ${b} 下有 ${b} - 1 = ${b - 1} 个间隔，一共需要：${per} × ${b - 1} = ${t2}（秒）`,
        ],
        hint: `敲 ${a} 下中间有几个间隔？`,
      };
    },
  },
  {
    id: 'g2a-x-clock-mirror', grade: 2, term: 1, unit: '认识时间', name: '钟面镜面与时间推算',
    tip: '镜子里的钟面左右翻转：镜面时间 + 实际时间 = 12 时（11 时 60 分）；算时间差可分段凑整时',
    level: 3, process: true,
    gen(r) {
      const form = r.int(0, 3);
      if (form === 0) {
        const mh = r.int(1, 12), mm = r.pick([5, 10, 15, 20, 25, 35, 40, 45, 50, 55]);
        const ah = (11 - (mh % 12)) || 12, am = 60 - mm;
        return {
          q: '小强从镜子里看到对面墙上挂钟（没有标数字，正上方是 12）的指针如下图所示。现在实际是 {0} 时 {1} 分。',
          fig: fig.clock(mh, mm, { numbers: false }),
          answer: [num(ah), num(am)],
          steps: [
            `先读出镜子里的钟面像是：${mh} 时 ${mm} 分`,
            `镜子把钟面左右对折，规律是「镜面时间 + 实际时间 = 12 时（也就是 11 时 60 分）」`,
            `分钟：60 - ${mm} = ${am}（分）`,
            mh === 12 ? `小时：镜面里 12 时按 0 时算，11 - 0 = 11` : `小时：11 - ${mh} = ${11 - mh}${11 - mh === 0 ? '（0 时就是 12 时）' : ''}`,
            `所以实际时间是 ${ah} 时 ${am} 分（检验：${hm(mh, mm)} + ${hm(ah, am)} 正好凑满 12 小时）`,
          ],
          hint: '先读出图里看起来是几时几分，再用 11 时 60 分减去它',
        };
      }
      if (form === 1) {
        const sh = r.int(8, 16), sm = r.pick([5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]);
        const p1 = r.pick([25, 30, 35, 40, 45]), rest = r.pick([10, 15, 20]), p2 = r.pick([25, 30, 35, 40, 45]);
        const tot = p1 + rest + p2, endMin = sh * 60 + sm + tot, eh = Math.floor(endMin / 60), em = endMin % 60;
        const act = r.pick(['看儿童剧', '上书法课', '做手工', '练钢琴']);
        return {
          q: `乐乐${act}分上下两场，上半场 ${p1} 分钟，中间休息 ${rest} 分钟，下半场 ${p2} 分钟，全部结束时是 ${hm(eh, em)}。开始时间是 {0} 时 {1} 分。`,
          answer: [num(sh), num(sm)],
          steps: [
            `先算从开始到结束一共经过了多久：${p1} + ${rest} + ${p2} = ${tot}（分钟）`,
            `把 ${tot} 分钟换成几小时几分：${Math.floor(tot / 60)} 小时 ${tot % 60} 分钟`,
            `从 ${hm(eh, em)} 往前倒推 ${Math.floor(tot / 60)} 小时 ${tot % 60} 分钟${em < tot % 60 ? '（分钟不够减，借 1 小时当 60 分）' : ''}：`,
            `得到开始时间是 ${hm(sh, sm)}，即 ${sh} 时 ${sm} 分`,
          ],
          hint: '先把三段时间加起来算出一共用了几小时几分，再从结束时间往前退',
        };
      }
      if (form === 2) {
        const fast = r.bool(), per = r.int(2, 6), hrs = r.int(3, 7), sh = r.int(7, 11);
        const eh = sh + hrs, drift = per * hrs, dispMin = eh * 60 + (fast ? drift : -drift);
        const dh = Math.floor(dispMin / 60), dm = dispMin % 60;
        return {
          q: `一只旧闹钟走得不准，每小时会${fast ? '快' : '慢'} ${per} 分钟。早上 ${sh}:00 把它对准了标准时间，当标准时间到了当天 ${eh}:00 时，这只闹钟显示的时间是 {0} 时 {1} 分。`,
          answer: [num(dh), num(dm)],
          steps: [
            `先算从 ${sh}:00 到 ${eh}:00 一共经过了：${eh} - ${sh} = ${hrs}（小时）`,
            `每小时${fast ? '快' : '慢'} ${per} 分钟，${hrs} 小时一共${fast ? '快' : '慢'}了：${per} × ${hrs} = ${drift}（分钟）`,
            `标准时间 ${eh}:00 ${fast ? '加上' : '减去'} ${drift} 分钟，就是 ${dh} 时 ${dm} 分`,
          ],
          hint: '先算经过了几小时，一共快（或慢）了多少分钟',
        };
      }
      const sh = r.int(8, 10), sm = r.pick([10, 15, 20, 25, 35, 40, 45, 50]);
      const dur = r.pick([35, 40, 45, 50, 55, 65, 70, 75, 80, 85]);
      const t1 = sh * 60 + sm, t2 = t1 + dur;
      const eh = Math.floor(t2 / 60), em = t2 % 60;
      const toMir = (h, m) => (m === 0 ? [(12 - (h % 12)) || 12, 0] : [(11 - (h % 12)) || 12, 60 - m]);
      const [m1h, m1m] = toMir(sh, sm), [m2h, m2m] = toMir(eh, em);
      const mirStep = (mh, mm, rh, rm) => (mh === 12 && mm === 0
        ? '镜面 12:00 左右对称，实际就是 12:00'
        : mh === 12
          ? `镜面 ${hm(mh, mm)} 按 0:${String(mm).padStart(2, '0')} 算，12:00 - 0:${String(mm).padStart(2, '0')} = ${hm(rh, rm)}`
          : `12:00 - ${hm(mh, mm)} = ${hm(rh, rm)}`);
      return {
        q: `朵朵写作业前后，各从镜子里看了一次无数字挂钟：开始时镜子里看起来像 ${hm(m1h, m1m)}，写完时镜子里看起来像 ${hm(m2h, m2m)}。朵朵写作业实际用了多少分钟？`,
        answer: [num(dur, { unit: '分钟' })],
        steps: [
          `用「12:00 - 镜面时间」分别还原成实际时间：`,
          `开始时实际是：${mirStep(m1h, m1m, sh, sm)}`,
          `结束时实际是：${mirStep(m2h, m2m, eh, em)}`,
          `从 ${hm(sh, sm)} 到 ${hm(eh, em)} 一共经过了 ${dur} 分钟`,
        ],
        hint: '先用 12:00 分别减去两个镜面时间，算出实际的开始和结束时间',
      };
    },
  },
  {
    id: 'g2a-x-mul-sub', grade: 2, term: 1, unit: '表内乘法（二）', name: '乘法图形等量代换',
    tip: '看到「△ × △」先想相同数相乘的口诀；看到「○ 是 △ 的几倍」就把 ○ 全换成几个 △',
    level: 3, process: true,
    gen(r) {
      const [A, B, C0] = r.pick([['△', '○', '□'], ['☆', '△', '○'], ['◆', '●', '■']]);
      const form = r.int(0, 3);
      if (form === 0) {
        const a = r.int(3, 9), b = r.until(() => r.int(2, 9), (x) => x !== a), c = r.until(() => r.int(2, 9), (x) => x !== a && x !== b);
        const addLast = r.bool();
        return {
          q: `已知：\n${A} × ${A} = ${a * a}\n${A} × ${B} = ${a * b}\n${addLast ? `${B} + ${C0} = ${b + c}` : `${B} × ${C0} = ${b * c}`}\n那么 ${C0} = {0}，${A} + ${B} + ${C0} = {1}。`,
          answer: [num(c), num(a + b + c)],
          steps: [
            `从第一式入手：哪两个相同的数相乘得 ${a * a}？由口诀得 ${A} = ${a}`,
            `代进第二式：${a} × ${B} = ${a * b}，所以 ${B} = ${a * b} ÷ ${a} = ${b}`,
            `代进第三式：${addLast ? `${b} + ${C0} = ${b + c}，${C0} = ${b + c} - ${b} = ${c}` : `${b} × ${C0} = ${b * c}，${C0} = ${b * c} ÷ ${b} = ${c}`}`,
            `${A} + ${B} + ${C0} = ${a} + ${b} + ${c} = ${a + b + c}`,
          ],
          hint: `先看第一行：哪两个一样的数相乘等于 ${a * a}？`,
        };
      }
      if (form === 1) {
        const k = r.int(2, 5), a = r.int(3, 12), b = k * a, isSum = r.bool();
        const rhs = Array(k).fill(A).join(' + ');
        if (isSum) {
          return {
            q: `已知：\n${B} = ${rhs}\n${B} + ${A} = ${b + a}\n那么 ${A} = {0}，${B} = {1}。`,
            answer: [num(a), num(b)],
            steps: [
              `第一式说明：1 个 ${B} 可以换成 ${k} 个 ${A}`,
              `把第二式里的 ${B} 换成 ${k} 个 ${A}，左边合起来就有 ${k} + 1 = ${k + 1} 个 ${A}`,
              `${k + 1} × ${A} = ${b + a}，所以 ${A} = ${b + a} ÷ ${k + 1} = ${a}`,
              `${B} = ${a} × ${k} = ${b}`,
            ],
            hint: `把第二行里的 ${B} 全部换成 ${A}，一共有几个 ${A}？`,
          };
        }
        return {
          q: `已知：\n${B} = ${rhs}\n${B} - ${A} = ${b - a}\n那么 ${A} = {0}，${B} = {1}。`,
          answer: [num(a), num(b)],
          steps: [
            `1 个 ${B} 可以换成 ${k} 个 ${A}`,
            `把第二式里的 ${B} 换成 ${k} 个 ${A}：${k} 个 ${A} 减去 1 个 ${A}，还剩 ${k - 1} 个 ${A}`,
            `${k - 1} × ${A} = ${b - a}，所以 ${A} = ${b - a} ÷ ${k - 1} = ${a}`,
            `${B} = ${a} × ${k} = ${b}`,
          ],
          hint: `把 ${B} 换成 ${k} 个 ${A}，再减掉 1 个 ${A}，剩几个 ${A}？`,
        };
      }
      if (form === 2) {
        const [a, b] = r.sample(range(3, 12), 2), m = r.pick([2, 3]);
        const s1 = a + b, s2 = m * a + (m + 1) * b;
        return {
          q: `已知：\n${A} + ${B} = ${s1}\n${A} × ${m} + ${B} × ${m + 1} = ${s2}\n那么 ${B} = {0}，${A} = {1}。`,
          answer: [num(b), num(a)],
          steps: [
            `把第二式拆成 ${m} 组「${A} + ${B}」，还多出 1 个 ${B}：`,
            `(${A} + ${B}) × ${m} + ${B} = ${s2}`,
            `把「${A} + ${B} = ${s1}」整体代入：${s1} × ${m} + ${B} = ${s2}，即 ${s1 * m} + ${B} = ${s2}`,
            `所以 ${B} = ${s2} - ${s1 * m} = ${b}，再得 ${A} = ${s1} - ${b} = ${a}`,
          ],
          hint: `从第二行里能打包凑出几组「${A} + ${B}」？`,
        };
      }
      return r.until(() => {
        const a = r.int(4, 9), b = r.int(2, a - 1), P = a * b, isSum = r.bool(), S = isSum ? a + b : a - b;
        // 确认在 1..9 中 (a > b) 解唯一
        const sols = [];
        for (let x = 2; x <= 9; x++) for (let y = 1; y < x; y++) if (x * y === P && (isSum ? x + y === S : x - y === S)) sols.push([x, y]);
        if (sols.length !== 1) return null;
        const pairs = [];
        for (let y = 1; y <= 9; y++) if (P % y === 0 && P / y <= 9 && P / y > y) pairs.push([P / y, y]);
        return {
          q: `已知 ${A} 和 ${B} 都是一位整数，且 ${A} > ${B}：\n${A} × ${B} = ${P}\n${A} ${isSum ? '+' : '-'} ${B} = ${S}\n那么 ${A} = {0}，${B} = {1}。`,
          answer: [num(a), num(b)],
          steps: [
            `先用乘法口诀找出哪两个不同的一位数相乘等于 ${P}：${pairs.map(([x, y]) => `${x} × ${y}`).join('，')}`,
            `逐一检验它们的${isSum ? '和' : '差'}是不是 ${S}：`,
            `只有 ${a} ${isSum ? '+' : '-'} ${b} = ${S} 符合条件`,
            `因为 ${A} > ${B}，所以 ${A} = ${a}，${B} = ${b}`,
          ],
          hint: `先用乘法口诀列出乘积是 ${P} 的所有可能`,
        };
      }, (x) => x);
    },
  },
  {
    id: 'g2a-x-combo-adv', grade: 2, term: 1, unit: '数学广角——搭配（一）', name: '搭配与组合（进阶）',
    tip: '分步完成用乘法原理；组数时先照顾特殊位置（最高位不能是 0、个位决定单双）；区分握手与互送',
    level: 3, process: true,
    gen(r) {
      const form = r.int(0, 3);
      if (form === 0) {
        const a = r.int(2, 4), b = r.int(3, 5), c = r.int(2, 4), broken = r.bool();
        const effB = broken ? b - 1 : b, ans = a * effB * c;
        const isRoute = r.bool();
        if (isRoute) {
          return {
            q: `从学校到图书馆有 ${a} 条路，从图书馆到科技馆有 ${b} 条路${broken ? '（其中 1 条正在修路不能走）' : ''}，从科技馆到公园有 ${c} 条路。从学校经图书馆、科技馆去公园，一共有多少种不同的走法？`,
            answer: [num(ans, { unit: '种' })],
            steps: [
              `走完全程分 3 步：第 1 段有 ${a} 种选法`,
              `第 2 段${broken ? `原来 ${b} 条，去掉修路的 1 条，有 ${b} - 1 = ${effB} 种选法` : `有 ${effB} 种选法`}`,
              `第 3 段有 ${c} 种选法`,
              `乘法原理，三步相乘：${a} × ${effB} × ${c} = ${ans}（种）`,
            ],
            hint: '把路线分成 3 段，先确定每一段有几种走法，再相乘',
          };
        }
        return {
          q: `食堂午餐提供 ${a} 种主食、${b} 种热菜${broken ? '（其中 1 种已经卖完）' : ''}和 ${c} 种汤。如果主食、热菜、汤各选 1 种，一共有多少种不同的搭配？`,
          answer: [num(ans, { unit: '种' })],
          steps: [
            `选齐一顿午餐分 3 步：主食 ${a} 种，热菜 ${broken ? `${b} - 1 = ${effB}` : effB} 种，汤 ${c} 种`,
            `三步相乘：${a} × ${effB} × ${c} = ${ans}（种）`,
          ],
          hint: '主食、热菜、汤各有多少种可选？分步相乘',
        };
      }
      if (form === 1) {
        if (r.bool()) {
          const n = r.pick([4, 5]), ds = [0, ...r.sample(range(1, 9), n - 1)];
          const cards = r.shuffle(ds), ans = (n - 1) * (n - 1);
          return {
            q: `用 ${cards.join('、')} 这 ${n} 张数字卡片，能组成多少个没有重复数字的两位数？`,
            answer: [num(ans, { unit: '个' })],
            steps: [
              `先定十位：0 不能放十位，所以十位只能从非 0 的 ${n - 1} 张里选，有 ${n - 1} 种选法`,
              `再定个位：剩下的 ${n - 1} 张卡片（包括 0）都可以放个位，有 ${n - 1} 种选法`,
              `一共：${n - 1} × ${n - 1} = ${ans}（个）`,
              `⚠️ 常见错误：忘记 0 不能放十位，算成 ${n} × ${n - 1} = ${n * (n - 1)}`,
            ],
            hint: '0 不能放在十位，先看十位有几种选法，再看个位有几种',
          };
        }
        const askEven = r.bool(), ds = r.until(() => r.sample(range(1, 9), 4), (arr) => {
          const ev = arr.filter((x) => x % 2 === 0).length;
          return ev >= 1 && ev <= 3;
        });
        const ev = ds.filter((x) => x % 2 === 0), od = ds.filter((x) => x % 2 === 1);
        const target = askEven ? ev : od, ans = target.length * 3;
        return {
          q: `用 ${ds.join('、')} 这 4 张数字卡片组成没有重复数字的两位数，其中一共有多少个${askEven ? '双数（偶数）' : '单数（奇数）'}？`,
          answer: [num(ans, { unit: '个' })],
          steps: [
            `优先照顾有要求的位置——个位决定${askEven ? '双数' : '单数'}`,
            `个位只能选${askEven ? '双数' : '单数'}：${target.join('、')}，共有 ${target.length} 种选法`,
            `个位选好后，十位从剩下的 3 张卡片里任选 1 张，有 3 种选法`,
            `一共：${target.length} × 3 = ${ans}（个）`,
          ],
          hint: `决定一个数是${askEven ? '双数' : '单数'}的是哪一位？先定这一位`,
        };
      }
      if (form === 2) {
        const sub = r.int(0, 2);
        if (sub === 0) {
          const a = r.int(4, 8), b = r.int(4, 8), ans = a * b;
          return {
            q: `乒乓球友谊赛，阳光队有 ${a} 名队员，飞跃队有 ${b} 名队员。赛前，阳光队的每名队员都要和飞跃队的每名队员握一次手（同队队员不握手）。一共要握多少次手？`,
            answer: [num(ans, { unit: '次' })],
            steps: [
              `阳光队的 1 名队员要和飞跃队的 ${b} 名队员各握 1 次，也就是 ${b} 次`,
              `阳光队共有 ${a} 名队员：${a} × ${b} = ${ans}（次）`,
              `（两队之间配对，不会重复计算，不用除以 2）`,
            ],
            hint: '阳光队里 1 个人要握几次手？一共几个人？',
          };
        }
        if (sub === 1) {
          const n = r.int(5, 10), ans = n * (n - 1);
          return {
            q: `新年到了，${n} 个好朋友互相赠送新年贺卡，每两人都互相送给对方 1 张贺卡。他们一共需要准备多少张贺卡？`,
            answer: [num(ans, { unit: '张' })],
            steps: [
              `每个人都要送给除了自己以外的 ${n} - 1 = ${n - 1} 个人，每人送出 ${n - 1} 张`,
              `${n} 个人一共送出：${n} × ${n - 1} = ${ans}（张）`,
              `⚠️ 对比握手：A 送给 B 和 B 送给 A 是 2 张不同的贺卡，所以不用除以 2`,
            ],
            hint: '每个人要送出几张贺卡？互相送要不要除以 2？',
          };
        }
        const n = r.int(5, 10), ans = (n * (n - 1)) / 2;
        return {
          q: `学校足球赛有 ${n} 支球队参加，采用单循环赛制（每两支球队之间正好比赛 1 场）。一共要进行多少场比赛？`,
          answer: [num(ans, { unit: '场' })],
          steps: [
            `每支球队都要和另外 ${n - 1} 支球队各赛 1 场，${n} × ${n - 1} = ${n * (n - 1)}`,
            `但「甲对乙」和「乙对甲」是同一场比赛，每场都被算了 2 次`,
            `所以总场次：${n} × ${n - 1} ÷ 2 = ${ans}（场）`,
          ],
          hint: '每支球队比几场？有没有重复计算？',
        };
      }
      const m = r.pick([3, 4]), k = r.int(3, 5), ans = k * (k - 1) ** (m - 1);
      const colors = ['红', '黄', '蓝', '绿', '紫'].slice(0, k);
      return {
        q: `一排有 ${m} 个紧挨着的方格，用${colors.join('、')}这 ${k} 种颜色给方格涂色（每格涂 1 种颜色），要求**相邻两个方格的颜色不能相同**。一共有多少种不同的涂法？`,
        answer: [num(ans, { unit: '种' })],
        steps: [
          `从左往右一格一格涂：`,
          `第 1 格没有任何限制，有 ${k} 种颜色可选`,
          `第 2 格只要不和第 1 格同色就行，有 ${k} - 1 = ${k - 1} 种可选`,
          `后面的每一格都只要不和左边那一格同色，也各有 ${k - 1} 种可选`,
          `合起来：${[k, ...Array(m - 1).fill(k - 1)].join(' × ')} = ${ans}（种）`,
        ],
        hint: '从左到右一格格看：第 1 格几种选法？第 2 格几种？第 3 格几种？',
      };
    },
  },
  // ======================= 二年级下册 =======================
  {
    id: 'g2b-x-period-count', grade: 2, term: 2, unit: '有余数的除法', name: '周期问题（个数与星期）',
    tip: '先找几个一组（周期），再用「总数 ÷ 每组个数 = 组数……余数」；算总个数 = 每组个数 × 组数 + 余数里的个数',
    level: 3, process: true,
    gen(r) {
      const form = r.int(0, 3);
      if (form === 0) {
        const pat = r.pick([
          { seq: ['红', '红', '黄', '黄', '黄', '蓝'], desc: '2 颗红珠、3 颗黄珠、1 颗蓝珠', a: '红', b: '黄' },
          { seq: ['红', '黄', '黄', '蓝', '蓝'], desc: '1 颗红珠、2 颗黄珠、2 颗蓝珠', a: '黄', b: '蓝' },
          { seq: ['红', '红', '黄', '蓝', '蓝', '绿'], desc: '2 颗红珠、1 颗黄珠、2 颗蓝珠、1 颗绿珠', a: '红', b: '蓝' },
          { seq: ['红', '红', '红', '黄', '黄'], desc: '3 颗红珠、2 颗黄珠', a: '红', b: '黄' },
        ]);
        const T0 = pat.seq.length, n = r.int(22, 52), q = Math.floor(n / T0), rem = n % T0;
        const cntIn = (arr, col) => arr.filter((x) => x === col).length;
        const perA = cntIn(pat.seq, pat.a), exA = cntIn(pat.seq.slice(0, rem), pat.a), ansA = q * perA + exA;
        const perB = cntIn(pat.seq, pat.b), exB = cntIn(pat.seq.slice(0, rem), pat.b), ansB = q * perB + exB;
        return {
          q: `一串彩珠按「${pat.desc}」的顺序重复串下去。前 ${n} 颗珠子里，${pat.a}珠有 {0} 颗，${pat.b}珠有 {1} 颗。`,
          answer: [num(ansA, { unit: '颗' }), num(ansB, { unit: '颗' })],
          steps: [
            `每组有 ${T0} 颗珠子（${pat.seq.join('、')}）`,
            rem ? `算组数和余数：${n} ÷ ${T0} = ${q}（组）…… ${rem}（颗）` : `算组数：${n} ÷ ${T0} = ${q}（组），正好整除、没有余数`,
            rem ? `${pat.a}珠：每组 ${perA} 颗，余下的前 ${rem} 颗里有 ${exA} 颗 → ${q} × ${perA} + ${exA} = ${ansA}（颗）` : `${pat.a}珠：每组 ${perA} 颗，${q} 组共 ${q} × ${perA} = ${ansA}（颗）`,
            rem ? `${pat.b}珠：每组 ${perB} 颗，余下的前 ${rem} 颗里有 ${exB} 颗 → ${q} × ${perB} + ${exB} = ${ansB}（颗）` : `${pat.b}珠：每组 ${perB} 颗，${q} 组共 ${q} × ${perB} = ${ansB}（颗）`,
          ],
          hint: `先用 ${n} 除以每组个数，看看有几组、还余几颗`,
        };
      }
      if (form === 1) {
        const T0 = r.pick([4, 5]), grp = r.sample(range(1, 9), T0), gSum = sum(grp);
        const n = r.int(22, 48), q = Math.floor(n / T0), rem = n % T0;
        const exSum = sum(grp.slice(0, rem)), ans = q * gSum + exSum;
        return {
          q: `有一列数按规律重复排列：${grp.join('，')}，${grp.join('，')}，${grp[0]}，${grp[1]}，…… 这列数的前 ${n} 个数加起来，总和是多少？`,
          answer: [num(ans)],
          steps: [
            `每 ${T0} 个数一组：（${grp.join('，')}），一组的和：${grp.join(' + ')} = ${gSum}`,
            rem ? `${n} ÷ ${T0} = ${q}（组）…… ${rem}（个）` : `${n} ÷ ${T0} = ${q}（组），正好整除`,
            `${q} 整组的和：${gSum} × ${q} = ${q * gSum}`,
            ...(rem ? [`余下前 ${rem} 个数是 ${grp.slice(0, rem).join('、')}，和为 ${exSum}，总和：${q * gSum} + ${exSum} = ${ans}`] : [`没有余数，总和就是 ${ans}`]),
          ],
          hint: '先算出一组有几个数、这一组的和是多少',
        };
      }
      if (form === 2) {
        const w0 = r.int(0, 6), byDate = r.bool();
        if (!byDate) {
          const d = r.int(18, 60), rem = d % 7, ansIdx = (w0 + rem) % 7, ans = `星期${WEEK[ansIdx]}`;
          const wrong1 = `星期${WEEK[(w0 + rem + 1) % 7]}`, wrong2 = `星期${WEEK[(w0 + rem + 6) % 7]}`, wrong3 = `星期${WEEK[(w0 + rem + 2) % 7]}`;
          return {
            q: `今天是星期${WEEK[w0]}，再过 ${d} 天是星期几？`,
            answer: [pick(opts(r, ans, [wrong1, wrong2, wrong3]), ans)],
            steps: [
              rem ? `每 7 天是一个星期（周期为 7）：${d} ÷ 7 = ${Math.floor(d / 7)}（周）…… ${rem}（天）` : `每 7 天是一个星期（周期为 7）：${d} ÷ 7 = ${Math.floor(d / 7)}（周），正好整周`,
              rem ? `过整周星期几不变，只需从星期${WEEK[w0]}再往后数 ${rem} 天` : `正好过了整周，星期几不变`,
              `得到：${ans}`,
            ],
            hint: '7 天一循环，除以 7 看余数',
          };
        }
        const day = r.int(16, 30), diff = day - 1, rem = diff % 7, ansIdx = (w0 + rem) % 7, ans = `星期${WEEK[ansIdx]}`;
        const wrong1 = `星期${WEEK[(w0 + (day % 7)) % 7]}`, wrong2 = `星期${WEEK[(w0 + rem + 6) % 7]}`, wrong3 = `星期${WEEK[(w0 + rem + 2) % 7]}`;
        return {
          q: `某个月的 1 日是星期${WEEK[w0]}，这个月的 ${day} 日是星期几？`,
          answer: [pick(opts(r, ans, [wrong1, wrong2, wrong3]), ans)],
          steps: [
            `先算从 1 日到 ${day} 日一共过了几天：${day} - 1 = ${diff}（天）`,
            rem ? `${diff} ÷ 7 = ${Math.floor(diff / 7)}（周）…… ${rem}（天）` : `${diff} ÷ 7 = ${Math.floor(diff / 7)}（周），正好整周`,
            rem ? `从星期${WEEK[w0]}往后数 ${rem} 天，是${ans}` : `正好过了整周，还是${ans}`,
            `⚠️ 常见错误：直接用 ${day} ÷ 7，忘了 1 日到 ${day} 日只隔了 ${day} - 1 = ${diff} 天`,
          ],
          hint: `从 1 日到 ${day} 日过了几天？别忘了减 1`,
        };
      }
      const pre = r.pick([2, 3]), pat = ['红', '黄', '黄', '蓝'], T0 = pat.length;
      const n = r.int(22, 46), eff = n - pre, q = Math.floor(eff / T0), rem = eff % T0;
      const exY = pat.slice(0, rem).filter((x) => x === '黄').length, ans = q * 2 + exY;
      return {
        q: `穿一串手链，先穿 ${pre} 颗白珠子打头，后面按「1 红、2 黄、1 蓝」的顺序重复穿下去。一共穿了 ${n} 颗珠子，其中黄珠子有多少颗？`,
        answer: [num(ans, { unit: '颗' })],
        steps: [
          `最前面 ${pre} 颗白珠子不参加循环，先减掉：${n} - ${pre} = ${eff}（颗）`,
          rem ? `后面的 ${eff} 颗按「红、黄、黄、蓝」每 ${T0} 颗一组循环：${eff} ÷ ${T0} = ${q}（组）…… ${rem}（颗）` : `后面的 ${eff} 颗按「红、黄、黄、蓝」每 ${T0} 颗一组循环：${eff} ÷ ${T0} = ${q}（组），正好整除`,
          rem ? `每组有 2 颗黄珠，余下的前 ${rem} 颗里有 ${exY} 颗黄珠` : `每组有 2 颗黄珠，正好 ${q} 组、没有余数`,
          rem ? `黄珠一共：${q} × 2 + ${exY} = ${ans}（颗）` : `黄珠一共：${q} × 2 = ${ans}（颗）`,
        ],
        hint: `先减掉不参加循环的前 ${pre} 颗白珠子，再按每 4 颗一组算`,
      };
    },
  },
  {
    id: 'g2b-x-balance-mass', grade: 2, term: 2, unit: '克和千克', name: '天平称重与等量代换',
    tip: '1 千克 = 1000 克；两架天平可以「相同部分一起拿掉」消元，也可以把大件全换成小件打包算',
    level: 3, process: true,
    gen(r) {
      const form = r.int(0, 3);
      const fmtMass = (g) => (g % 1000 === 0 ? `${g / 1000} 千克` : g > 1000 ? `${Math.floor(g / 1000)} 千克 ${g % 1000} 克` : `${g} 克`);
      if (form === 0) {
        const [a, b] = r.pick([[2, 3], [2, 5], [3, 4], [3, 5]]), c = r.int(2, 5), k = r.int(2, 4);
        const target = k * a, ans = k * b * c;
        const [big, mid, sm] = r.pick([['大球', '中球', '小球'], ['西瓜', '菠萝', '苹果'], ['鹅', '鸭', '小鸡']]);
        return {
          q: `看下面的两架平衡天平，${target} 个${big}和多少个${sm}一样重？`,
          fig: scaleFig([{ left: `${a} 个${big}`, right: `${b} 个${mid}` }, { left: `1 个${mid}`, right: `${c} 个${sm}` }]),
          answer: [num(ans, { unit: '个' })],
          steps: [
            `从第一架天平看：${a} 个${big} = ${b} 个${mid}`,
            `${target} 个${big}是 ${a} 个${big}的 ${k} 倍（${target} ÷ ${a} = ${k}），所以可以换成：${b} × ${k} = ${k * b} 个${mid}`,
            `再看第二架天平：1 个${mid} = ${c} 个${sm}`,
            `${k * b} 个${mid}可以换成：${k * b} × ${c} = ${ans} 个${sm}`,
          ],
          hint: `先把 ${target} 个${big}换成${mid}，再全部换成${sm}`,
        };
      }
      if (form === 1) {
        const [big, sm] = r.pick([['西瓜', '梨'], ['哈密瓜', '苹果'], ['菠萝', '橘子']]);
        const sw = r.pick([100, 150, 200, 250]), bw = r.pick([800, 900, 1000, 1200, 1400]);
        const p = r.int(1, 3), d = r.int(2, 4), q = p + d;
        const w1 = bw + p * sw, w2 = bw + q * sw;
        return {
          q: `两架平衡天平如下图所示，1 个${sm}重 {0} 克，1 个${big}重 {1} 克。`,
          fig: scaleFig([{ left: `1 个${big} + ${p} 个${sm}`, right: fmtMass(w1) }, { left: `1 个${big} + ${q} 个${sm}`, right: fmtMass(w2) }]),
          answer: [num(sw, { unit: '克' }), num(bw, { unit: '克' })],
          steps: [
            ...(w1 >= 1000 || w2 >= 1000 ? [`先把质量统一换成克：第 1 架 ${w1} 克，第 2 架 ${w2} 克`] : []),
            `对比两架天平，都去掉相同的「1 个${big} + ${p} 个${sm}」，第 2 架多了 ${q} - ${p} = ${d} 个${sm}`,
            `多出来的质量：${w2} - ${w1} = ${w2 - w1}（克），所以 1 个${sm}重：${w2 - w1} ÷ ${d} = ${sw}（克）`,
            `代回第 1 架：1 个${big} = ${w1} - ${p} × ${sw} = ${bw}（克）`,
          ],
          hint: '对比两架天平，左边多出了几个小水果？右边多了多少克？',
        };
      }
      if (form === 2) {
        const [big, sm] = r.pick([['柚子', '橙子'], ['南瓜', '土豆'], ['大礼盒', '小零食盒'], ['大罐糖', '小包糖']]);
        const k = r.int(2, 4), m = r.int(1, 3), sw = r.pick([150, 200, 250, 300]), bw = k * sw, tot = (k + m) * sw;
        return {
          q: `两架平衡天平如下图所示，1 个${sm}重 {0} 克，1 个${big}重 {1} 克。`,
          fig: scaleFig([{ left: `1 个${big}`, right: `${k} 个${sm}` }, { left: `1 个${big} + ${m} 个${sm}`, right: fmtMass(tot) }]),
          answer: [num(sw, { unit: '克' }), num(bw, { unit: '克' })],
          steps: [
            ...(tot >= 1000 ? [`先把 ${fmtMass(tot)} 换成 ${tot} 克`] : []),
            `把第 2 架天平里的「1 个${big}」换成「${k} 个${sm}」，左边合起来是 ${k} + ${m} = ${k + m} 个${sm}`,
            `1 个${sm}重：${tot} ÷ ${k + m} = ${sw}（克）`,
            `1 个${big}重：${sw} × ${k} = ${bw}（克）`,
          ],
          hint: `把第 2 架天平里的 1 个${big}全部换成${sm}，左边一共是几个${sm}？`,
        };
      }
      const [itemA, itemB] = r.pick([['盒牛奶', '袋面包'], ['瓶果汁', '袋饼干'], ['听罐头', '盒巧克力']]);
      const a = r.pick([200, 250, 300, 350, 400]), b = r.until(() => r.pick([150, 200, 250, 300, 350, 450]), (x) => x !== a);
      const w1 = 2 * a + b, w2 = a + b;
      return {
        q: `两架平衡天平如下图所示，1 ${itemA}重 {0} 克，1 ${itemB}重 {1} 克。`,
        fig: scaleFig([{ left: `2 ${itemA} + 1 ${itemB}`, right: fmtMass(w1) }, { left: `1 ${itemA} + 1 ${itemB}`, right: fmtMass(w2) }]),
        answer: [num(a, { unit: '克' }), num(b, { unit: '克' })],
        steps: [
          ...(w1 >= 1000 || w2 >= 1000 ? [`先把质量统一换成克：第 1 架 ${w1} 克，第 2 架 ${w2} 克`] : []),
          `第 1 架比第 2 架正好多了 1 ${itemA}，所以 1 ${itemA} = ${w1} - ${w2} = ${a}（克）`,
          `代回第 2 架：1 ${itemB} = ${w2} - ${a} = ${b}（克）`,
        ],
        hint: '把两架天平相减，左边多出来的正好是什么？',
      };
    },
  },
  {
    id: 'g2b-x-num4-puzzle', grade: 2, term: 2, unit: '万以内数的认识', name: '万以内数字卡片推理',
    tip: '读数时，末尾的 0 不读、中间连续几个 0 只读一个零；求第 2 大把末两位对调；拨四位数千位至少 1 颗珠',
    level: 3, process: true,
    gen(r) {
      const form = r.int(0, 3);
      if (form === 0) {
        return r.until(() => {
          const twoZeros = r.bool();
          const ds = twoZeros ? [0, 0, ...r.sample(range(1, 9), 2)] : [0, ...r.sample(range(1, 9), 3)];
          const cards = r.shuffle(ds);
          const wantZero = r.bool(), wantMax = r.bool();
          const all4 = new Set();
          for (const p of perms(ds)) if (p[0] !== 0) all4.add(p[0] * 1000 + p[1] * 100 + p[2] * 10 + p[3]);
          const valid = [...all4].filter((x) => {
            const zc = readInt(x).split('零').length - 1;
            return wantZero ? zc === 1 : zc === 0;
          }).sort((a, b) => a - b);
          if (valid.length < 2) return null;
          const ans = wantMax ? valid.at(-1) : valid[0];
          const rule = wantZero ? '只读一个「零」' : '一个「零」也不读';
          return {
            q: `用 ${cards.join('、')} 这四张数字卡片组成一个四位数（每张都用），要使这个数${rule}，组成的${wantMax ? '最大' : '最小'}四位数是多少？`,
            answer: [num(ans)],
            steps: [
              `读数规则：末尾的 0 都不读，中间（百位或十位）的 0 才读「零」（连续两个 0 也只读一个零）`,
              wantZero
                ? `要只读一个「零」，必须把 0 放在中间（百位或十位）`
                : `要一个「零」也不读，必须把所有的 0 都放在末尾（个位${twoZeros ? '和十位' : ''}）`,
              `在满足条件的数里选${wantMax ? '最大' : '最小'}的（高位尽量${wantMax ? '大' : '小'}且千位不能是 0）：得到 ${ans}`,
              `检验读法：${ans} 读作「${readInt(ans)}」，符合要求！`,
            ],
            hint: '想想 0 放在哪一位会读出来、放在哪一位不读出来',
          };
        }, (x) => x);
      }
      if (form === 1) {
        const hasZero = r.bool();
        const ds = (hasZero ? [0, ...r.sample(range(1, 9), 3)] : r.sample(range(1, 9), 4)).sort((a, b) => a - b);
        const cards = r.shuffle(ds);
        const all4 = [...new Set(perms(ds).filter((p) => p[0] !== 0).map((p) => p[0] * 1000 + p[1] * 100 + p[2] * 10 + p[3]))].sort((a, b) => a - b);
        const sub = r.int(0, 2);
        if (sub === 0) {
          const mx = all4.at(-1), mn = all4[0], diff = mx - mn;
          return {
            q: `用 ${cards.join('、')} 这四张数字卡片组成四位数（每张都用），能组成的最大四位数和最小四位数相差多少？`,
            answer: [num(diff)],
            steps: [
              `把卡片从小到大排：${ds.join('、')}`,
              `最大四位数（从大到小排）：${mx}`,
              `最小四位数（千位不能是 0，选最小非零数 ${ds[hasZero ? 1 : 0]}，其余从小到大）：${mn}`,
              `相差：${mx} - ${mn} = ${diff}`,
            ],
            hint: '先分别写出最大和最小的四位数，再相减',
          };
        }
        const secondMax = sub === 1, ans = secondMax ? all4.at(-2) : all4[1];
        const base = secondMax ? all4.at(-1) : all4[0];
        return {
          q: `用 ${cards.join('、')} 这四张数字卡片组成四位数（每张都用），把所有能组成的四位数${secondMax ? '从大到小' : '从小到大'}排列，排在第 2 个的是哪个数？`,
          answer: [num(ans)],
          steps: [
            `先写出排在第 1 个（${secondMax ? '最大' : '最小'}）的四位数：${base}`,
            `要让它变化最小（排第 2 个），只要把最低的两位——十位和个位对调即可`,
            `把 ${base} 的十位和个位交换，得到 ${ans}`,
          ],
          hint: `先找到${secondMax ? '最大' : '最小'}的那个数，只动它的最后两位`,
        };
      }
      if (form === 2) {
        return r.until(() => {
          const d0 = r.int(1, 4), mult = r.int(2, 3), d1 = d0 * mult;
          if (d1 > 9) return null;
          const d2 = r.int(0, 6), d3 = r.int(2, 9);
          const S = d3 + d2 + d1 + d0, ans = d3 * 1000 + d2 * 100 + d1 * 10 + d0;
          const diff = d3 - d2;
          if (diff <= 0) return null;
          return {
            q: `一个四位数，个位上的数字是 ${d0}，十位上的数字是个位的 ${mult} 倍，千位上的数字比百位多 ${diff}，且四个数位上的数字之和是 ${S}。这个四位数是多少？`,
            answer: [num(ans)],
            steps: [
              `先算已直接关联的低两位：个位是 ${d0}，十位是 ${d0} × ${mult} = ${d1}`,
              `千位 + 百位 = 总和 - 十位 - 个位 = ${S} - ${d1} - ${d0} = ${d3 + d2}`,
              `又知道千位比百位多 ${diff}，用和差法：千位 = (${d3 + d2} + ${diff}) ÷ 2 = ${d3}，百位 = ${d3} - ${diff} = ${d2}`,
              `合起来这个四位数是 ${ans}`,
            ],
            hint: '先算出十位是几，再用四个数字总和减去十位和个位，得到千位和百位的和',
          };
        }, (x) => x);
      }
      const k = r.int(4, 15);
      const mx = k <= 9 ? k * 1000 : 9000 + (k - 9) * 100;
      const mn = k - 1 <= 9 ? 1000 + (k - 1) : 1000 + (k - 10) * 10 + 9;
      return {
        q: `在四位计数器（千位、百位、十位、个位）上用 ${k} 颗珠子拨出一个四位数（珠子必须全用完，每个数位最多拨 9 颗）。拨出的最大四位数是 {0}，最小四位数是 {1}。`,
        answer: [num(mx), num(mn)],
        steps: [
          `要拨出最大的四位数，把珠子尽量往最高位（千位）放：${k <= 9 ? `全放千位，得到 ${mx}` : `千位最多放 9 颗，剩下 ${k - 9} 颗放百位，得到 ${mx}`}`,
          `要拨出最小的四位数，千位不能空（至少放 1 颗），剩下的 ${k - 1} 颗尽量往最低位放：`,
          k - 1 <= 9
            ? `剩下的 ${k - 1} 颗全放个位，得到 ${mn}`
            : `个位最多放 9 颗，剩下的 ${k - 10} 颗放十位，得到 ${mn}`,
        ],
        hint: '四位数的千位至少要放 1 颗珠子，剩下的珠子放高位变大、放低位变小',
      };
    },
  },
  {
    id: 'g2b-x-chicken-rabbit', grade: 2, term: 2, unit: '解决问题（拓展）', name: '鸡兔同笼（入门）',
    tip: '假设法四步：先假设全是一种 → 算总脚数（或总轮数）→ 看比实际少（多）了多少 → 除以每换 1 个的差',
    level: 3, process: true,
    gen(r) {
      const form = r.int(0, 3);
      const scenes = [
        { aName: '鸡', bName: '兔', aU: '只', bU: '只', aV: 2, bV: 4, vName: '只脚', head: '头', totUnit: '只' },
        { aName: '自行车', bName: '三轮车', aU: '辆', bU: '辆', aV: 2, bV: 3, vName: '个轮子', head: '辆车', totUnit: '辆' },
        { aName: '小船', bName: '大船', aU: '条', bU: '条', aV: 4, bV: 6, vName: '名同学', head: '条船', totUnit: '条' },
        { aName: ' 2 元纸币', bName: ' 5 元纸币', aU: '张', bU: '张', aV: 2, bV: 5, vName: '元', head: '张纸币', totUnit: '张' },
      ];
      const sc = scenes[form];
      const n = r.int(8, 18), b = r.int(2, n - 2), a = n - b;
      const totV = a * sc.aV + b * sc.bV, allA = n * sc.aV, diff = totV - allA, step = sc.bV - sc.aV;
      let qText;
      if (form === 0) qText = `笼子里有鸡和兔共 ${n} 只，数一数一共有 ${totV} 只脚。笼子里有鸡 {0} 只，兔 {1} 只。`;
      else if (form === 1) qText = `车棚里停着自行车（2 个轮子）和三轮车（3 个轮子）共 ${n} 辆，一共数出 ${totV} 个轮子。自行车有 {0} 辆，三轮车有 {1} 辆。`;
      else if (form === 2) qText = `同学们去划船，一共租了大船和小船共 ${n} 条，正好坐满 ${totV} 名同学。每条小船坐 4 人，每条大船坐 6 人。小船租了 {0} 条，大船租了 {1} 条。`;
      else qText = `储蓄罐里有 2 元纸币和 5 元纸币共 ${n} 张，合起来正好是 ${totV} 元。2 元纸币有 {0} 张，5 元纸币有 {1} 张。`;
      return {
        q: qText,
        answer: [num(a, { unit: sc.aU }), num(b, { unit: sc.bU })],
        steps: [
          `假设这 ${n} ${sc.totUnit}全都是${sc.aName}，一共只有：${n} × ${sc.aV} = ${allA}（${sc.vName}）`,
          `比实际的 ${totV} 少了：${totV} - ${allA} = ${diff}`,
          `每把 1 ${sc.totUnit}${sc.aName}换成 1 ${sc.totUnit}${sc.bName}，会多出 ${sc.bV} - ${sc.aV} = ${step}`,
          `所以${sc.bName}有：${diff} ÷ ${step} = ${b}（${sc.bU}），${sc.aName}有：${n} - ${b} = ${a}（${sc.aU}）`,
          `检验：${a} × ${sc.aV} + ${b} × ${sc.bV} = ${a * sc.aV} + ${b * sc.bV} = ${totV}，正确！`,
        ],
        hint: `先假设这 ${n} ${sc.totUnit}全是${sc.aName}，算一算比实际少了多少`,
      };
    },
  },
  {
    id: 'g2b-x-truth-lie', grade: 2, term: 2, unit: '数学广角——推理', name: '真假话与条件排除',
    tip: '真假话问题用「假设法」：挨个假设是谁，数一数有几人说真话；「如果 A 就 B」配合唯一名额可用反证法排除',
    level: 3, process: true,
    gen(r) {
      const form = r.int(0, 3);
      if (form === 0 || form === 1) {
        const wantTrue = form === 0 ? 1 : 3;
        const deed = r.pick(['悄悄打扫了教室', '把捡到的校徽交给了老师', '把一束花放进了老师办公室', '帮图书角整理好了全部绘本']);
        return r.until(() => {
          const names = r.names(4);
          // 构造 4 条陈述，其中 0..2 为基础陈述，最后一条允许引用前面某人撒谎
          const stmts = names.map((_, i) => {
            const t = r.pick(['notMe', 'is', 'not', 'liar']);
            if (t === 'notMe') return { kind: 'notMe', who: i, text: '不是我做的' };
            const others = range(0, 3).filter((j) => j !== i);
            const target = r.pick(others);
            if (t === 'is') return { kind: 'is', who: i, target, text: `是${names[target]}做的` };
            if (t === 'not') return { kind: 'not', who: i, target, text: `不是${names[target]}做的` };
            return { kind: 'liar', who: i, target, text: `${names[target]}在说假话` };
          });
          // 防止 liar 循环引用，并保证 4 句话各不相同
          if (stmts.some((s) => s.kind === 'liar' && stmts[s.target].kind === 'liar')) return null;
          if (new Set(stmts.map((s) => s.text)).size < 4) return null;
          const evalOne = (s, w) => {
            if (s.kind === 'notMe') return w !== s.who;
            if (s.kind === 'is') return w === s.target;
            if (s.kind === 'not') return w !== s.target;
            return !evalOne(stmts[s.target], w);
          };
          const counts = range(0, 3).map((w) => stmts.filter((s) => evalOne(s, w)).length);
          const sols = range(0, 3).filter((w) => counts[w] === wantTrue);
          if (sols.length !== 1) return null;
          const ansIdx = sols[0], ans = names[ansIdx];
          const ruleText = wantTrue === 1 ? '只有 1 个人说了真话' : '只有 1 个人说了假话（其余 3 人都说了真话）';
          const checkLines = range(0, 3).map((w) => {
            const trues = stmts.filter((s) => evalOne(s, w)).map((s) => names[s.who]);
            const ok = counts[w] === wantTrue;
            return `假设是${names[w]}做的：说真话的是${trues.length ? trues.join('、') : '（无人）'}，共 ${counts[w]} 人说真话 → ${ok ? '符合！' : '不符合'}`;
          });
          return {
            q: `有 1 位同学${deed}。老师问${names.join('、')}四人，他们分别说：\n${stmts.map((s) => `${names[s.who]}：「${s.text}。」`).join('\n')}\n已知他们四人中${ruleText}。这件好事是谁做的？`,
            answer: [pick(r.shuffle(names), ans)],
            steps: ['用「假设法」，分别假设是这 4 个人做的，数一数各有几人说真话：', ...checkLines, `答：这件好事是${ans}做的。`],
            hint: '挨个假设是这 4 人中的某一个，看看每句话是对还是错',
          };
        }, (x) => x);
      }
      if (form === 2) {
        const theme = r.pick([
          { ctx: '猜红、黄、蓝三个盒子里的奖品', slots: ['红盒', '黄盒', '蓝盒'], items: ['钢笔', '笔记本', '橡皮'], verb: '装的是' },
          { ctx: '猜运动会前三名（金、银、铜牌）的得主', slots: ['金牌', '银牌', '铜牌'], items: null, verb: '得主是' },
        ]);
        return r.until(() => {
          const speakers = r.names(3);
          const vals = theme.items ? r.shuffle(theme.items) : r.sample(['小明', '小红', '小军', '乐乐', '朵朵', '亮亮'].filter((x) => !speakers.includes(x)), 3);
          // 真实映射：slot i → vals[i]
          const claims = speakers.map(() => {
            const [s1, s2] = r.sample([0, 1, 2], 2);
            const firstTrue = r.bool();
            const v1 = firstTrue ? s1 : r.pick([0, 1, 2].filter((x) => x !== s1));
            const v2 = !firstTrue ? s2 : r.pick([0, 1, 2].filter((x) => x !== s2));
            return { s1, v1, s2, v2 };
          });
          // 验证所有 6 种排列中，恰好只有 [0, 1, 2] 满足每人对 1 句错 1 句
          const okPerms = perms([0, 1, 2]).filter((P) =>
            claims.every((c) => ((P[c.s1] === c.v1 ? 1 : 0) + (P[c.s2] === c.v2 ? 1 : 0)) === 1)
          );
          if (okPerms.length !== 1) return null;
          const askSlot = r.int(0, 2), ans = vals[askSlot];
          const stmtText = (c) => `${theme.slots[c.s1]}${theme.verb}${vals[c.v1]}，${theme.slots[c.s2]}${theme.verb}${vals[c.v2]}`;
          const c0 = claims[0];
          const firstTrue = c0.v1 === c0.s1;
          return {
            q: `${speakers.join('、')}三人${theme.ctx}（各不相同）：\n${speakers.map((sp, i) => `${sp}说：「${stmtText(claims[i])}。」`).join('\n')}\n已知三个人每人都**只猜对了一半**。请问${theme.slots[askSlot]}${theme.verb}什么？`.replace('得主是什么', '得主是谁'),
            answer: [pick(r.shuffle(vals), ans)],
            steps: [
              `用假设法，看${speakers[0]}说的两半句话：`,
              firstTrue
                ? `假设前半句错、后半句对（${theme.slots[c0.s2]}→${vals[c0.v2]}），代入后面两人会产生矛盾，不成立`
                : `假设前半句对、后半句错（${theme.slots[c0.s1]}→${vals[c0.v1]}），代入后面两人会产生矛盾，不成立`,
              `所以${speakers[0]}是${firstTrue ? `前半句对（${theme.slots[c0.s1]}→${vals[c0.v1]}）` : `后半句对（${theme.slots[c0.s2]}→${vals[c0.v2]}）`}，顺着推出全部对应：`,
              `${theme.slots.map((sl, i) => `${sl}→${vals[i]}`).join('，')}（检验：三人均正好猜对一半！）`,
              `答：${theme.slots[askSlot]}${theme.verb}${ans}。`,
            ],
            hint: `先假设${speakers[0]}的前半句对、后半句错，看看后面两人的话有没有矛盾`,
          };
        }, (x) => x);
      }
      const names = r.names(4); // names[0] 是唯一去值日/获奖的人
      const act = r.pick(['获得了一等奖', '被选为升旗手', '留下来擦了黑板', '拿到了满星贴纸']);
      const clues = r.shuffle([
        `如果${names[1]}${act}，那么${names[2]}也一定${act}`,
        `如果${names[3]}${act}，那么${names[0]}也一定${act}`,
        `${names[2]}没有${act.replace('了', '')}`,
      ]);
      return {
        q: `${r.shuffle(names).join('、')}四人中，**只有 1 个人**${act}。已知：\n① ${clues[0]}；\n② ${clues[1]}；\n③ ${clues[2]}。\n请问${act}的是谁？`,
        answer: [pick(r.shuffle(names), names[0])],
        steps: [
          `抓住关键前提：「只有 1 个人${act}」`,
          `用反证法看「如果${names[1]}……那么${names[2]}也……」：假如${names[1]}${act}，${names[2]}也会${act}，就变成 2 个人了，矛盾！所以排除${names[1]}`,
          `同理，由「如果${names[3]}……那么${names[0]}也……」推出：如果${names[3]}${act}就会有 2 个人，矛盾！所以排除${names[3]}`,
          `又已知${names[2]}没有，4 个人排除 3 个，只剩${names[0]}`,
          `答：${act}的是${names[0]}。`,
        ],
        hint: '只有 1 个人符合，如果「如果甲这样，乙也一定这样」，甲有没有可能是那唯一的人？',
      };
    },
  },
  {
    id: 'g2b-x-snail-reverse', grade: 2, term: 2, unit: '解决问题（拓展）', name: '蜗牛爬井与倒推还原',
    tip: '蜗牛爬井：最后一天白天爬出井口不再下滑！倒推还原：从结果往回算，加变减、减变加、乘变除、除变乘',
    level: 3, process: true,
    gen(r) {
      const form = r.int(0, 3);
      if (form === 0) {
        const a = r.int(3, 6), b = r.int(1, a - 2), net = a - b;
        const H = r.int(a + net + 1, a + net * 7);
        const needBefore = H - a, fullDays = Math.ceil(needBefore / net), ans = fullDays + 1;
        return {
          q: `一只蜗牛掉进了深 ${H} 米的枯井里。它每天白天向上爬 ${a} 米，晚上睡觉时又向下滑 ${b} 米。从第 1 天白天开始爬，第几天白天能爬出井口？`,
          answer: [num(ans, { unit: '天' })],
          steps: [
            `最后一天白天只要爬到井口就成功了，不会再下滑！所以先留出最后一天白天爬的 ${a} 米`,
            `最后一天之前，至少要爬到：${H} - ${a} = ${needBefore}（米）高`,
            `前面每过 1 整天（一爬一滑），净上升：${a} - ${b} = ${net}（米）`,
            `要爬够 ${needBefore} 米需要 ${fullDays} 个整天（${fullDays} 天晚上停在 ${fullDays * net} 米，第 ${ans} 天白天爬到 ${fullDays * net + a} 米 ≥ ${H} 米）`,
            `所以一共需要：${fullDays} + 1 = ${ans}（天）`,
            `⚠️ 常见错误：直接拿 ${H} ÷ ${net}，忘了最后一天爬出井口不会再滑下来`,
          ],
          hint: `先留出最后一天白天爬的 ${a} 米，算算前面每天净爬几米`,
        };
      }
      if (form === 1) {
        const [u, what] = r.pick([['个', '苹果'], ['颗', '草莓'], ['块', '饼干'], ['张', '卡片']]);
        const k2 = r.int(1, 3), s2 = r.bool() ? 1 : -1;
        // 保证每天实际吃掉的数量和剩余数量都严格为正（s=-1 时 rem > 2*k2、mid > 2*k1）
        const rem = s2 === -1 ? r.int(2 * k2 + 2, 2 * k2 + 7) : r.int(3, 8);
        const mid = (rem + s2 * k2) * 2;
        const s1 = r.bool() ? 1 : -1;
        const k1 = s1 === -1 ? r.int(1, Math.min(4, Math.floor((mid - 2) / 2))) : r.int(1, 4);
        const orig = (mid + s1 * k1) * 2;
        const w1 = s1 === 1 ? `一半多 ${k1} ${u}` : `一半少 ${k1} ${u}`;
        const w2 = s2 === 1 ? `一半多 ${k2} ${u}` : `一半少 ${k2} ${u}`;
        return {
          q: `一筐${what}，第一天吃掉了总数的一半${s1 === 1 ? '多' : '少'} ${k1} ${u}，第二天又吃掉了剩下的一半${s2 === 1 ? '多' : '少'} ${k2} ${u}，最后还剩 ${rem} ${u}。这筐${what}原来有多少${u}？`,
          answer: [num(orig, { unit: u })],
          steps: [
            `倒推法——从最后剩下的 ${rem} ${u}往回退：`,
            `退回第二天（吃了剩下的${w2}）：剩下的另一半是 ${rem} ${s2 === 1 ? '+' : '-'} ${k2} = ${rem + s2 * k2}（${u}），所以第一天吃完后剩 (${rem + s2 * k2}) × 2 = ${mid}（${u}）`,
            `退回第一天（吃了总数的${w1}）：总数的一半是 ${mid} ${s1 === 1 ? '+' : '-'} ${k1} = ${mid + s1 * k1}（${u}），所以原来有 (${mid + s1 * k1}) × 2 = ${orig}（${u}）`,
            `检验：第一天吃 ${orig / 2 + s1 * k1} 剩 ${mid}，第二天吃 ${mid / 2 + s2 * k2} 剩 ${rem}，完全正确！`,
          ],
          hint: '从最后剩下的往回倒推：多吃掉的要加回来，少吃掉的要减出去，再乘 2',
        };
      }
      if (form === 2) {
        const x = r.int(5, 22), op1 = r.bool() ? '+' : '-', a = op1 === '+' ? r.int(3, 12) : r.int(2, x - 2);
        const v1 = op1 === '+' ? x + a : x - a, b = r.int(2, 5), v2 = v1 * b;
        const op3 = r.bool() ? '+' : '-', c = op3 === '+' ? r.int(4, 20) : r.int(3, Math.min(20, v2 - 4));
        const res = op3 === '+' ? v2 + c : v2 - c;
        const rOp1 = op1 === '+' ? '-' : '+', rOp3 = op3 === '+' ? '-' : '+';
        return {
          q: `一个数先${op1 === '+' ? '加上' : '减去'} ${a}，再乘 ${b}，最后${op3 === '+' ? '加上' : '减去'} ${c}，结果正好是 ${res}。原来的数是多少？`,
          answer: [num(x)],
          steps: [
            '画「顺推 → 倒推」还原流程图（运算全部反过来）：',
            { pre: `顺推： ?  ──(${op1} ${a})──▶  ${v1}  ──(× ${b})──▶  ${v2}  ──(${op3} ${c})──▶  ${res}\n倒推： ${x}  ◀──(${rOp1} ${a})──  ${v1}  ◀──(÷ ${b})──  ${v2}  ◀──(${rOp3} ${c})──  ${res}` },
            `第 1 步倒推：${res} ${rOp3} ${c} = ${v2}`,
            `第 2 步倒推：${v2} ÷ ${b} = ${v1}`,
            `第 3 步倒推：${v1} ${rOp1} ${a} = ${x}`,
          ],
          hint: '从最后的结果往回算，每一步的运算都反过来',
        };
      }
      const [p, q] = r.names(2), a1 = r.int(5, 14), k1 = r.int(3, 10), b1 = Math.max(a1 + r.int(4, 15), k1 + r.int(3, 12));
      const a0 = a1 + k1, b0 = b1 - k1;
      // 第 1 步：p 给 q k1 颗 → (a1, b1)；第 2 步：q 给 p 与 p 现有同样多的糖 → (2*a1, b1 - a1)
      const a2 = 2 * a1, b2 = b1 - a1;
      return {
        q: `${p}和${q}各有若干颗糖。先由${p}给${q} ${k1} 颗，接着${q}又给了${p}与${p}当时手头**同样多**的糖，这时${p}有 ${a2} 颗，${q}有 ${b2} 颗。原来${p}有 {0} 颗，${q}有 {1} 颗。`,
        answer: [num(a0, { unit: '颗' }), num(b0, { unit: '颗' })],
        steps: [
          `倒推第 2 步：${q}给了${p}与${p}当时同样多的糖，使${p}的糖翻倍变成了 ${a2} 颗`,
          `所以给之前${p}有 ${a2} ÷ 2 = ${a1}（颗），${p}还回 ${a1} 颗给${q}，${q}变成 ${b2} + ${a1} = ${b1}（颗）`,
          `倒推第 1 步：刚才${p}给了${q} ${k1} 颗，现在退回给${p}：`,
          `${p}原来有 ${a1} + ${k1} = ${a0}（颗），${q}原来有 ${b1} - ${k1} = ${b0}（颗）`,
          `检验：(${a0}, ${b0}) → 给 ${k1} 颗变 (${a1}, ${b1}) → 翻倍变 (${a2}, ${b2})，全对！`,
        ],
        hint: `先退回第二步：${p}翻倍变成 ${a2} 颗，翻倍前是多少颗？`,
      };
    },
  },
  {
    id: 'g2b-x-div-trick', grade: 2, term: 2, unit: '混合运算', name: '错中求解（小马虎）',
    tip: '将错就错：先按小马虎的错误算法把藏着的数（□）倒推出来，再代回正确算式算出真答案',
    level: 2, process: true,
    gen(r) {
      const form = r.int(0, 3);
      if (form === 0) {
        const a = r.int(4, 18), x = r.int(2, 9), b = r.int(2, 8);
        const wrong = a + x * b, right = (a + x) * b;
        return {
          q: `小马虎在计算 (${a} + □) × ${b} 时，漏看了小括号，按「先算乘法、再算加法」算出结果是 ${wrong}。这道题正确的得数是多少？`,
          answer: [num(right)],
          steps: [
            `将错就错：漏看小括号后，小马虎算的是 ${a} + □ × ${b} = ${wrong}`,
            `倒推 □ × ${b} = ${wrong} - ${a} = ${x * b}，所以 □ = ${x * b} ÷ ${b} = ${x}`,
            `把 □ = ${x} 代回正确的算式：(${a} + ${x}) × ${b} = ${a + x} × ${b} = ${right}`,
            `答：正确的得数是 ${right}。`,
          ],
          hint: `先按错误算式 ${a} + □ × ${b} = ${wrong} 求出 □ 是几`,
        };
      }
      if (form === 1) {
        const b = r.int(2, 6), q1 = r.int(2, 9), q2 = r.int(2, 9), a = q1 * b, x = q2 * b;
        const wrong = a + q2, right = q1 + q2;
        return {
          q: `小马虎在计算 (${a} + □) ÷ ${b} 时，漏看了小括号，先算除法再算加法，得到的结果是 ${wrong}。这道题正确的得数是多少？`,
          answer: [num(right)],
          steps: [
            `将错就错：小马虎算的是 ${a} + □ ÷ ${b} = ${wrong}`,
            `先算 □ ÷ ${b} = ${wrong} - ${a} = ${q2}，所以 □ = ${q2} × ${b} = ${x}`,
            `代回正确的算式：(${a} + ${x}) ÷ ${b} = ${a + x} ÷ ${b} = ${right}`,
            `答：正确的得数是 ${right}。`,
          ],
          hint: `按错误算式 ${a} + □ ÷ ${b} = ${wrong} 先算出 □ ÷ ${b} 是几`,
        };
      }
      if (form === 2) {
        return r.until(() => {
          const [d1, d2] = r.sample(range(4, 9), 2);
          const qRight = r.int(4, 12), N = d1 * qRight;
          const qWrong = Math.floor(N / d2), rWrong = N % d2;
          if (rWrong === 0 || qWrong < 2) return null;
          return {
            q: `小马虎做除法题「□ ÷ ${d1}」时，粗心把除数 ${d1} 看成了 ${d2}，算得的商是 ${qWrong}，余数是 ${rWrong}。这道题正确的商是多少？`,
            answer: [num(qRight)],
            steps: [
              `虽然除数看错了，但被除数 □ 没有变！先用错算式算出被除数：`,
              `被除数 = 错除数 × 错商 + 余数 = ${d2} × ${qWrong} + ${rWrong} = ${N}`,
              `再用真正的除数 ${d1} 去除：${N} ÷ ${d1} = ${qRight}`,
              `答：正确的商是 ${qRight}。`,
            ],
            hint: '先用「除数 × 商 + 余数」算出原来的被除数是多少',
          };
        }, (x) => x);
      }
      return r.until(() => {
        const d = r.pick([3, 6, 9]);
        const qWrong = r.int(4, 19), wrong = d * qWrong;
        if (wrong < 12 || wrong > 98) return null;
        const t = Math.floor(wrong / 10), u = wrong % 10;
        if (u === 0 || t === u) return null;
        const orig = u * 10 + t;
        if (orig % d !== 0) return null;
        const qRight = orig / d;
        return {
          q: `一道除法题的除数是 ${d}。小马虎把两位数被除数的十位和个位看颠倒了，算得的商是 ${qWrong}（没有余数）。这道题正确的商是多少？`,
          answer: [num(qRight)],
          steps: [
            `先算出小马虎看错后的被除数：${d} × ${qWrong} = ${wrong}`,
            `把 ${wrong} 的十位和个位颠倒回来，原来的被除数是 ${orig}`,
            `算出正确的商：${orig} ÷ ${d} = ${qRight}`,
            `答：正确的商是 ${qRight}。`,
          ],
          hint: '先算出看错后的被除数是几，再把它的个位和十位调换回来',
        };
      }, (x) => x);
    },
  },
];

export default SKILLS;
