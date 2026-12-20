// 题目渲染、判分、掌握度和今日计划（无 DOM 依赖的部分）
import { fmt, fix, gcd } from './lib.js';

// ---------- 标记渲染 ----------
const escHTML = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const fracHTML = (n, d) => `<span class="frac"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
/** [[春天|chūn tiān]] → 每个字上方注音 */
const rubyHTML = (hz, py) => { const cs = [...hz], ps = py.trim().split(/\s+/); return `<span class="py">${cs.map((c, i) => `<ruby>${c}<rt>${ps[i] ?? ''}</rt></ruby>`).join('')}</span>`; };
const RUBY = /\[\[([^|\]]+)\|([^\]]+)\]\]/g;

/** 题干 / 讲解标记 → HTML。blank(k) 返回第 k 个答题空的 HTML */
/** 竖式标记 ⟪格,格/-/格,格⟫：'/' 分行，',' 分格，单独的 '-' 是横线（画在下一行上面） */
const VGRID = /\n?⟪([^⟫]*)⟫\n?/g;
function vgridHTML(body) {
  let line = false, html = '';
  for (const row of body.split('/')) {
    if (row === '-') { line = true; continue; }
    html += `<tr${line ? ' class="top"' : ''}>${row.split(',').map((c) => `<td${/^[+\-×÷]$/.test(c) ? ' class="sg"' : ''}>${c}</td>`).join('')}</tr>`;
    line = false;
  }
  return `<table class="vgrid">${html}</table>`;
}
const vgridText = (body) => '\n' + body.split('/').map((row) => (row === '-' ? '------' : row.split(',').map((c) => c || ' ').join(' '))).join('\n') + '\n';

export function renderMarkup(text, blank) {
  const svgs = [];
  let s = String(text).replace(/<svg[\s\S]*?<\/svg>/g, (m) => { svgs.push(m); return `\u0000${svgs.length - 1}\u0000`; });
  s = escHTML(s)
    .replace(/\{\{\s*(-?\d+)\s+(\d+)\/(\d+)\s*\}\}/g, (_, w, n, d) => `<span class="mixed">${w}${fracHTML(n, d)}</span>`)
    .replace(/\{\{\s*(-?\d+)\/(\d+)\s*\}\}/g, (_, n, d) => fracHTML(n, d))
    .replace(RUBY, (_, hz, py) => rubyHTML(hz, py))
    .replace(VGRID, (_, b) => vgridHTML(b))
    .replace(/\*\*(.+?)\*\*/g, (_, x) => { const t = x.replace(/<rt>.*?<\/rt>/g, '').replace(/<[^>]+>/g, ''), n = (t.match(/\p{Script=Han}/gu) || []).length; return `<b class="${!n ? 'em-no' : n > 4 ? 'em-line' : 'em-dot'}">${x}</b>`; })
    .replace(/\n/g, '<br>');
  if (blank) s = s.replace(/\{(\d+)\}/g, (_, k) => blank(+k));
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => svgs[+i]);
}

/** 纯文字（给 AI 看）：分数写成 a/b，答题空写成（ ） */
export function plainText(text) {
  return String(text).replace(/<svg[\s\S]*?<\/svg>/g, '[图]').replace(VGRID, (_, b) => vgridText(b))
    .replace(/\{\{\s*(-?\d+)\s+(\d+)\/(\d+)\s*\}\}/g, '$1又$2/$3')
    .replace(/\{\{\s*(-?\d+)\/(\d+)\s*\}\}/g, '$1/$2')
    .replace(RUBY, '$1（$2）')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/\{(\d+)\}/g, '（ ）');
}

/** 去掉注音、加点标记，只留字（答案、孩子的选择给 AI 和错题本看） */
export const stripMarks = (v) => String(v ?? '').replace(RUBY, '$1').replace(/\*\*(.+?)\*\*/g, '$1');
export function answerText(a) {
  const pre = a.label ? a.label + '：' : '';
  switch (a.kind) {
    case 'num': return pre + fmt(a.value) + (a.unit || '');
    case 'frac': { const [n, d] = a.value; if (a.mixed && n > d) return pre + `${Math.trunc(n / d)}又${n % d}/${d}`; return pre + `${n}/${d}`; }
    case 'ratio': return pre + a.value.join(':');
    case 'choice': return pre + stripMarks(a.value);
    case 'text': return pre + (Array.isArray(a.value) ? a.value[0] : a.value);
    case 'hanzi': return pre + a.value;
    case 'order': return pre + a.value.map(stripMarks).join(a.sep ?? '');
  }
  return '';
}
/** 答案的 HTML（用于展示正确答案） */
export function answerHTML(a) {
  switch (a.kind) {
    case 'frac': { const [n, d] = a.value; if (a.mixed && n > d) return `<span class="mixed">${Math.trunc(n / d)}${fracHTML(n % d, d)}</span>`; return fracHTML(n, d); }
    case 'num': return escHTML(fmt(a.value)) + (a.unit ? `<small>${escHTML(a.unit)}</small>` : '');
    case 'choice': return renderMarkup(String(a.value));
    default: return escHTML(answerText({ ...a, label: '' }));
  }
}

// ---------- 判分 ----------
export function normNum(s) {
  s = String(s ?? '').trim()
    .replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/[。．·]/g, '.').replace(/[－—–−]/g, '-').replace(/[,，\s]/g, '')
    .replace(/[oO〇]/g, '0').replace(/[lI|]/g, '1');
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return null;
  return Number(s);
}
const toInt = (s) => { const n = normNum(s); return n !== null && Number.isInteger(n) ? n : null; };

/** a：答案定义；v：孩子填的（num/text/choice 是字符串，frac 是 {w,n,d}，ratio 是 {a,b}） */
export function gradeBlank(a, v, ctx = {}) {
  // 约分五年级下册才学；标准答案本身没约分时也不要求约分
  const needSimplest = a.simplest !== false && (ctx.grade || 6) >= 5 && (a.kind !== 'frac' || gcd(a.value[0], a.value[1]) === 1);
  switch (a.kind) {
    case 'num': { const n = normNum(v); if (n === null) return { ok: false, empty: !String(v ?? '').trim() }; return { ok: Math.abs(fix(n) - fix(a.value)) < 1e-9 }; }
    case 'choice': return { ok: v === a.value, empty: v == null };
    // 写字：v = { text: 写出的字, fails: 提示后才写出 / 放弃的字数 }
    case 'hanzi': { const t = v?.text || ''; if (!t) return { ok: false, empty: true }; return { ok: t === a.value && !v.fails, msg: t === a.value && v.fails ? '有的字是看了提示才写出来的，再写一遍记牢' : '' }; }
    // 排序：v = 卡片顺序（字符串数组）
    case 'order': { if (!Array.isArray(v) || !v.length) return { ok: false, empty: true }; if (v.length < a.value.length) return { ok: false, msg: '还有卡片没排进去' }; const sep = a.sep ?? '', got = v.join(sep); return { ok: [a.value, ...(a.alts || [])].some((x) => x.join(sep) === got) }; }
    case 'text': { const norm = (x) => String(x ?? '').replace(/\s/g, '').toLowerCase(); const vals = Array.isArray(a.value) ? a.value : [a.value]; return { ok: vals.some((x) => norm(x) === norm(v)), empty: !norm(v) }; }
    case 'frac': {
      const w = v?.w ? toInt(v.w) : 0, n = toInt(v?.n), d = toInt(v?.d);
      if (w === null || n === null || d === null || d <= 0) {
        // 只写了整数（答案是整数时）
        const whole = toInt(v?.w ?? v?.n);
        if (whole !== null && !v?.d && a.value[1] === 1) return { ok: whole === a.value[0] };
        return { ok: false, empty: !v?.n && !v?.d && !v?.w };
      }
      const num = (w < 0 ? -1 : 1) * (Math.abs(w) * d + n);
      if (num * a.value[1] !== a.value[0] * d) return { ok: false };
      if (needSimplest && (gcd(n, d) !== 1 || (w && n >= d))) return { ok: false, msg: '数值对了，但要化成最简分数' };
      return { ok: true };
    }
    case 'ratio': {
      const x = toInt(v?.a), y = toInt(v?.b);
      if (x === null || y === null || y === 0) return { ok: false, empty: !v?.a && !v?.b };
      if (x * a.value[1] !== y * a.value[0]) return { ok: false };
      if (gcd(x, y) !== 1) return { ok: false, msg: '比值对了，但要化成最简整数比' };
      return { ok: true };
    }
  }
  return { ok: false };
}

// ---------- 进度 / 掌握 ----------
export const DAY = 86400000;
export const today = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const REVIEW_GAPS = [1, 2, 4, 7, 15, 30]; // 掌握后第几天复习

export function newProgress() {
  return {
    version: 1, name: '小朋友', grade: 3, term: 1,
    settings: { streak: 5, autoNext: true, sound: true, aiAuto: true, input: 'pad', dailyGoal: 30, readAloud: 'auto' },
    skills: {}, items: {}, wrong: [], days: {}, updatedAt: 0,
  };
}

// ---------- 全集题型（sk.items）：每个条目的进度 ----------
// prog.items[题型 id] 是一串字符，第 i 位对应第 i 个条目：0 没做过、1 做对过、2 做错了还没改对
export function itemStr(prog, sk) {
  const n = sk.items.length, s = (prog.items ||= {})[sk.id] || '';
  return s.length >= n ? s.slice(0, n) : s + '0'.repeat(n - s.length);
}
export function coverage(prog, sk) {
  const s = itemStr(prog, sk); let ok = 0, bad = 0;
  for (const c of s) { if (c === '1') ok++; else if (c === '2') bad++; }
  return { ok, bad, total: s.length };
}
/** 下一个条目：先按顺序出没做过的，三成机会回头出做错的；都做过了就从错的和全部里随机。rnd() 返回 [0,1) */
export function pickItem(prog, sk, rnd, avoid = -1) {
  const s = itemStr(prog, sk), fresh = s.indexOf('0'), bad = [];
  for (let i = 0; i < s.length; i++) if (s[i] === '2' && i !== avoid) bad.push(i);
  if (bad.length && (fresh < 0 || rnd() < 0.3)) return bad[Math.floor(rnd() * bad.length)];
  if (fresh >= 0) return fresh;
  let i = Math.floor(rnd() * s.length);
  if (i === avoid && s.length > 1) i = (i + 1) % s.length;
  return i;
}
export function markItem(prog, sk, i, ok) {
  if (!sk.items || !(i >= 0 && i < sk.items.length)) return;
  const s = itemStr(prog, sk);
  prog.items[sk.id] = s.slice(0, i) + (ok ? '1' : '2') + s.slice(i + 1);
}
export function ss(prog, id) {
  return (prog.skills[id] ||= { n: 0, c: 0, streak: 0, recent: [], times: [], mastered: 0, box: 0, due: 0, last: 0 });
}
export function status(prog, sk, now = Date.now()) {
  const s = prog.skills[sk.id];
  if (!s || !s.n) return 'new';
  if (!s.mastered) return 'learning';
  return s.due && s.due <= now ? 'due' : 'mastered';
}
const median = (a) => { if (!a.length) return 0; const b = [...a].sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; };

/** 记一次作答。target: 'master' | 'review'；item：全集题型这道题出自第几个条目。返回 { justMastered, reviewPassed, needSpeed } */
export function record(prog, sk, { ok, ms, target = 'master', item }) {
  const s = ss(prog, sk.id), now = Date.now();
  if (sk.items && item != null) markItem(prog, sk, item, ok);
  s.n++; if (ok) s.c++;
  s.streak = ok ? s.streak + 1 : 0;
  s.recent = [...s.recent, ok ? 1 : 0].slice(-20);
  if (ok) s.times = [...s.times, Math.round(ms / 100) / 10].slice(-20);
  s.last = now;
  const d = (prog.days[today()] ||= { n: 0, c: 0, sec: 0, skills: {} });
  d.n++; if (ok) d.c++; d.sec += Math.min(ms, 600000) / 1000; d.skills[sk.id] = (d.skills[sk.id] || 0) + 1;
  const res = {};
  const need = target === 'review' ? 3 : prog.settings.streak;
  if (target === 'review') {
    if (!ok) { s.box = 0; s.due = now; }
    else if (s.streak >= need && s.due <= now) { s.box = Math.min(s.box + 1, REVIEW_GAPS.length - 1); s.due = now + REVIEW_GAPS[s.box] * DAY; res.reviewPassed = true; }
  } else if (!s.mastered && (sk.items ? ok && item != null && coverage(prog, sk).ok === sk.items.length : s.streak >= need)) {
    const t = median(s.times.slice(-need));
    if (sk.speed && t > sk.speed) res.needSpeed = { median: t, target: sk.speed };
    else { s.mastered = now; s.box = 0; s.due = now + REVIEW_GAPS[0] * DAY; res.justMastered = true; }
  }
  prog.updatedAt = now;
  return res;
}
export function accuracy(s, k = 20) { const r = (s?.recent || []).slice(-k); return r.length ? r.reduce((a, b) => a + b, 0) / r.length : null; }

/**
 * 今日任务：该复习的 → 正在练的 → 下一个新题型。
 * 语文（nograde，不分年级）全部算在范围里，正在练的轮着来（最久没练的先），每天带一篇阅读；
 * 专题（topic，如方程专题）开始练了才进今日任务，按专题顺序往下走；数学新题型先出提高 / 拓展题。
 */
export function todayPlan(prog, skills) {
  const now = Date.now();
  const started = new Set(skills.filter((s) => s.topic && prog.skills[s.id]?.n).map((s) => s.topic));
  const inScope = (s) => (s.topic ? started.has(s.topic) : s.nograde || s.grade < prog.grade || (s.grade === prog.grade && s.term <= prog.term));
  const mine = skills.filter(inScope);
  const last = (s) => prog.skills[s.id]?.last || 0;
  const due = mine.filter((s) => status(prog, s, now) === 'due').sort((a, b) => prog.skills[a.id].due - prog.skills[b.id].due).slice(0, 3);
  const learning = mine.filter((s) => status(prog, s, now) === 'learning')
    .sort((a, b) => (a.nograde && b.nograde ? last(a) - last(b) : (accuracy(prog.skills[a.id]) ?? 1) - (accuracy(prog.skills[b.id]) ?? 1))).slice(0, 2);
  const cur = mine.filter((s) => s.topic || s.nograde || (s.grade === prog.grade && s.term === prog.term));
  const ywPri = (s) => (s.unit === '四上同步主攻' ? 0 : s.unit === '阅读方法与技巧' ? 1 : /g4a|ci-4|moxie-34/.test(s.id) ? 2 : 3);
  const fresh = cur.filter((s) => status(prog, s, now) === 'new').sort((a, b) => (a.nograde && b.nograde ? ywPri(a) - ywPri(b) : a.nograde || b.nograde ? 0 : (b.level >= 2) - (a.level >= 2))).slice(0, learning.length ? 1 : 2);
  const plan = [...due.map((s) => ({ skill: s, target: 'review' })), ...learning.map((s) => ({ skill: s, target: 'master' })), ...fresh.map((s) => ({ skill: s, target: 'master' }))];
  if (skills.some((s) => s.nograde) && !plan.some((p) => p.skill.perDay)) {
    const rd = mine.filter((s) => s.perDay && status(prog, s, now) !== 'mastered').sort((a, b) => last(a) - last(b))[0];
    if (rd) plan.push({ skill: rd, target: status(prog, rd, now) === 'due' ? 'review' : 'master' });
  }
  return plan;
}

/** 错题本：同一题型最多留 8 道，总共 300 道 */
export function addWrong(prog, sk, problem, given) {
  dropWrong(prog, (w) => w.skillId === sk.id && w.problem.q === problem.q);
  prog.wrong.unshift({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), skillId: sk.id, problem, given, at: Date.now(), fixed: 0 });
  capWrong(prog);
}
function capWrong(prog) {
  const per = {};
  prog.wrong = prog.wrong.filter((w) => (per[w.skillId] = (per[w.skillId] || 0) + 1) <= 8).slice(0, 300);
}
/** 把错题移出错题本，并记下移走的时间：别的设备同步过来时不会再把它加回来 */
export function dropWrong(prog, pred) {
  const gone = (prog.gone ||= {}), now = Date.now();
  prog.wrong = prog.wrong.filter((w) => { if (!pred(w)) return true; gone[w.id] = now; return false; });
}

// ---------- 几台设备的进度合并（云同步） ----------
const MERGED = new Set(['skills', 'items', 'days', 'wrong', 'gone', 'stats', 'settings', 'updatedAt', 'epoch']);
const ITEM_RANK = { 0: 0, 2: 1, 1: 2 }; // 条目进度合并：做对过 > 做错了 > 没做过
/**
 * 把 o（另一台设备 / 云端的进度）合进 t，原地修改 t（练习中拿着的题型记录对象不会失效）。返回 t 有没有变。
 * 规则：题型记录取最近练过的那份；全集条目每一位取「做对过」优先；每天的记录取做题多的；错题取并集（任一边移走过的不要）；星星、最佳连对取大的，徽章取并集；
 * 名字、年级、设置取后改的那边。导入备份、清空进度会换 epoch：epoch 不同时整份用 epoch 新的那边，不合并。
 */
export function mergeInto(t, o) {
  if (!o || typeof o !== 'object' || !o.skills) return false;
  const before = JSON.stringify(t);
  const te = t.epoch || 0, oe = o.epoch || 0;
  if (te !== oe) {
    if (oe < te) return false;
    for (const k of Object.keys(t)) delete t[k];
    Object.assign(t, JSON.parse(JSON.stringify(o)));
    return true;
  }
  o = JSON.parse(JSON.stringify(o));
  if ((o.updatedAt || 0) > (t.updatedAt || 0)) {
    for (const [k, v] of Object.entries(o)) if (!MERGED.has(k)) t[k] = v;
    t.settings = { ...t.settings, ...o.settings };
  }
  t.skills ||= {};
  for (const [id, r] of Object.entries(o.skills)) {
    const m = t.skills[id];
    if (!m) t.skills[id] = r;
    else if ((r.last || 0) > (m.last || 0) || ((r.last || 0) === (m.last || 0) && (r.n || 0) > (m.n || 0))) Object.assign(m, r);
  }
  t.items ||= {};
  for (const [id, os] of Object.entries(o.items || {})) {
    const ts = t.items[id] || '', n = Math.max(ts.length, os.length);
    let m = '';
    for (let i = 0; i < n; i++) { const a = ts[i] || '0', b = os[i] || '0'; m += ITEM_RANK[b] > ITEM_RANK[a] ? b : a; }
    t.items[id] = m;
  }
  t.days ||= {};
  for (const [d, r] of Object.entries(o.days || {})) { const m = t.days[d]; if (!m) t.days[d] = r; else if ((r.n || 0) > (m.n || 0)) Object.assign(m, r); }
  const gone = (t.gone ||= {}), old = Date.now() - 120 * DAY;
  for (const [id, at] of Object.entries(o.gone || {})) gone[id] = Math.max(gone[id] || 0, at);
  for (const [id, at] of Object.entries(gone)) if (at < old) delete gone[id];
  const byId = new Map((t.wrong ||= []).map((w) => [w.id, w]));
  for (const w of o.wrong || []) { const m = byId.get(w.id); if (m) m.fixed = Math.max(m.fixed || 0, w.fixed || 0); else byId.set(w.id, w); }
  const seen = new Set();
  t.wrong = [...byId.values()].filter((w) => !gone[w.id]).sort((a, b) => (b.at || 0) - (a.at || 0))
    .filter((w) => { const k = w.skillId + '\u0000' + w.problem?.q; if (seen.has(k)) return false; seen.add(k); return true; });
  capWrong(t);
  const ts = (t.stats ||= {}), os = o.stats || {};
  for (const [k, v] of Object.entries(os)) if (typeof v === 'number') ts[k] = Math.max(ts[k] || 0, v);
  const bd = (ts.badges ||= {});
  for (const [k, v] of Object.entries(os.badges || {})) bd[k] = bd[k] ? Math.min(bd[k], v) : v;
  t.updatedAt = Math.max(t.updatedAt || 0, o.updatedAt || 0);
  return JSON.stringify(t) !== before;
}

export const LEVEL = { 1: '基础', 2: '提高', 3: '拓展' };
export const GRADE_CN = ['', '一', '二', '三', '四', '五', '六'];
export const termName = (g, t) => `${GRADE_CN[g]}年级${t === 1 ? '上册' : '下册'}`;
