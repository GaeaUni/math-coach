// 三年级上册提高题（x3a）：单元名和 g3.js 上册一字不差，App 里会归到同一个单元。
// 基础题孩子都会了，这里每个题型都比基础题多走一步：倒着推、分段算、找临界、比方案、条件藏在题干里。
import { fig, fix, frac, gcd, vAdd, vSub, vMul, vDiv } from '../js/lib.js';

// ================= 局部工具 =================
const num = (value, o = {}) => ({ kind: 'num', value: fix(value), ...o });
const pick = (options, value, o = {}) => ({ kind: 'choice', options, value, ...o });
const fr = (n, d, o = {}) => ({ kind: 'frac', value: [n, d], simplest: false, ...o }); // 三年级没学约分，不要求最简
const C = fig.colors;
const SHADE = '#ffc861';
const hm = (h, m) => `${h}:${String(m).padStart(2, '0')}`;
const hmOf = (t) => hm(Math.floor(t / 60), t % 60); // 分钟数 → 9:05
/** 一天里的时刻（从 0 时起的分钟数）→ 上午 9:05 / 中午 12:10 / 下午 3:20 */
const clockText = (t) => { const h = Math.floor(t / 60), m = t % 60; return h < 12 ? `上午 ${hm(h, m)}` : h < 13 ? `中午 ${hm(h, m)}` : `下午 ${hm(h - 12, m)}`; };
/** 时长（分钟）→ 1 时 20 分 / 2 时 / 45 分 */
const dur = (d) => { const h = Math.floor(d / 60), m = d % 60; return h && m ? `${h} 时 ${m} 分` : h ? `${h} 时` : `${m} 分`; };
const hmAns = (t) => [num(Math.floor(t / 60), { unit: '时' }), num(t % 60, { unit: '分' })];
/** 从时刻 t 往后推 d 分的讲解 */
function fwdText(t, d) {
  const h = Math.floor(d / 60), m = d % 60, sh = Math.floor(t / 60), sm = t % 60, mm = sm + m;
  return `${hmOf(t)} 再过 ${dur(d)}：时加时 ${sh} + ${h} = ${sh + h}，分加分 ${sm} + ${m} = ${mm}` + (mm >= 60 ? `，${mm} 分 = 1 时 ${mm - 60} 分，要进 1 时，是 ${hmOf(t + d)}` : `，是 ${hmOf(t + d)}`);
}
/** 从时刻 t 往前推 d 分的讲解 */
function backText(t, d) {
  const h = Math.floor(d / 60), m = d % 60;
  let s = '', cur = t;
  if (h) { cur -= 60 * h; s += `先往前推 ${h} 时，是 ${hmOf(cur)}`; if (!m) return s; s += '；再'; }
  const cm = cur % 60;
  if (m <= cm) return s + `往前推 ${m} 分：${cm} - ${m} = ${cm - m}，是 ${hmOf(cur - m)}`;
  return s + `往前推 ${m} 分：${cm} 分不够减 ${m} 分，借 1 时当 60 分，${cm} + 60 - ${m} = ${cm + 60 - m}，是 ${hmOf(cur - m)}`;
}

// ================= 时、分、秒 =================
const TIME = [
  {
    id: 'g3a-x-time-noon', grade: 3, term: 1, unit: '时、分、秒', name: '跨中午求经过时间', process: true,
    tip: '从上午到下午，以中午 12 时为界分两段：先算到 12 时，再算 12 时以后的，最后合起来', level: 2,
    gen(r) {
      const n = r.name();
      const T = r.pick([
        { q: (s, e) => `${n}和爸爸${s} 出发去郊游，${e} 回到家。`, ask: '他们一共出去了多长时间？', a: '一共出去了', rest: [20, 60], rq: (k) => `中间吃午饭用了 ${k} 分。除去吃午饭的时间，他们玩了多长时间？`, ra: '玩了' },
        { q: (s, e) => `学校组织植树活动，${s} 开始，${e} 结束。`, ask: '这次活动进行了多长时间？', a: '活动进行了', rest: [30, 60], rq: (k) => `中间午休了 ${k} 分。除去午休，同学们植树用了多长时间？`, ra: '植树用了' },
        { q: (s, e) => `一架飞机${s} 从北京起飞，${e} 降落在广州。`, ask: '飞机飞行了多长时间？', a: '飞行了' },
        { q: (s, e) => `学校运动会${s} 开幕，${e} 闭幕。`, ask: '运动会进行了多长时间？', a: '进行了', rest: [40, 90], rq: (k) => `中午休息了 ${k} 分。除去休息，比赛进行了多长时间？`, ra: '比赛进行了' },
        { q: (s, e) => `一列火车${s} 从北京开出，${e} 到达济南。`, ask: '火车一共用了多长时间？', a: '一共用了', rest: [5, 15], rq: (k) => `途中在天津停车 ${k} 分。除去停车，火车真正行驶了多长时间？`, ra: '真正行驶了' },
        { q: (s, e) => `${n}${s} 走进科技馆，${e} 从科技馆出来。`, ask: `${n}在科技馆里待了多长时间？`, a: '待了', rest: [25, 50], rq: (k) => `中间在餐厅吃饭用了 ${k} 分。除去吃饭，${n}参观了多长时间？`, ra: '参观了' },
      ]);
      const useRest = !!T.rest && r.chance(0.45);
      const [s, e, k] = r.until(
        () => [r.int(96, 142) * 5, r.int(146, 215) * 5, useRest ? r.step(T.rest[0], T.rest[1], 5) : 0],
        ([s0, e0, k0]) => { const d = e0 - s0 - k0; return d >= 70 && d % 60 !== 0 && (e0 - s0) % 60 !== 0; },
      );
      const seg1 = 720 - s, seg2 = e - 720, tot = e - s, ans = tot - k;
      const sh = Math.floor(s / 60), sm = s % 60;
      const [h1, m1, h2, m2] = [Math.floor(seg1 / 60), seg1 % 60, Math.floor(seg2 / 60), seg2 % 60];
      const steps = ['上午的钟点和下午的钟点不能直接相减，以中午 12 时为界，分两段来算'];
      steps.push(`第一段：${clockText(s)} 到中午 12:00，是 ${dur(seg1)}` + (sm ? `（${sm} 分到 ${sh + 1} 时还差 ${60 - sm} 分${sh + 1 < 12 ? `，${sh + 1} 时到 12 时还有 ${11 - sh} 时` : ''}）` : ''));
      steps.push(`第二段：中午 12:00 到 ${clockText(e)}，` + (e >= 780 ? `下午 ${hmOf(e - 720)} 就是 12 时以后又过了 ${dur(seg2)}` : `过了 ${seg2} 分`));
      steps.push(`合起来：时加时 ${h1} + ${h2} = ${h1 + h2}，分加分 ${m1} + ${m2} = ${m1 + m2}` + (m1 + m2 >= 60 ? `，${m1 + m2} 分 = 1 时 ${m1 + m2 - 60} 分，一共 ${dur(tot)}` : `，一共 ${dur(tot)}`));
      if (k) steps.push(`再减去 ${k} 分：${dur(tot)} - ${k} 分 = ${dur(ans)}` + (tot % 60 < k ? '（分不够减，借 1 时当 60 分）' : ''));
      steps.push(`答：${k ? T.ra : T.a} ${dur(ans)}。`);
      return { q: T.q(clockText(s), clockText(e)) + (k ? T.rq(k) : T.ask), answer: hmAns(ans), steps, hint: '先算到中午 12 时，再算 12 时以后的。' };
    },
  },
  {
    id: 'g3a-x-time-clock', grade: 3, term: 1, unit: '时、分、秒', name: '钟表快慢', process: true,
    tip: '快钟每过 1 时多走几分，慢钟少走几分：过了几时，就一共快（慢）了几个几分', level: 3,
    gen(r) {
      const pm = r.bool(), lo = pm ? 60 : 360, hi = pm ? 360 : 720;
      const [S, n, k, fast] = r.until(
        () => [lo + r.int(0, 2) * 60 + r.pick([0, 0, 10, 20, 30, 40]), r.int(2, 5), r.int(1, 6), r.bool()],
        ([S0, n0, k0, f0]) => S0 + 60 * n0 + (f0 ? n0 * k0 : 0) < hi && n0 * k0 < 60,
      );
      const T = S + 60 * n, nk = n * k, D = fast ? T + nk : T - nk;
      const ap = pm ? '下午' : '上午', at = (t) => `${ap} ${hmOf(t)}`, fw = fast ? '快' : '慢', sp = fast ? 60 + k : 60 - k;
      const mode = r.int(0, 2);
      if (mode === 0) {
        return {
          q: `一只钟每时${fw} ${k} 分。${at(S)} 把它对准了标准时间，到了当天标准时间${at(T)}，这只钟显示的是几时几分？`,
          answer: hmAns(D),
          steps: [`从 ${at(S)} 到 ${at(T)}，标准时间过了 ${n} 时`, `每时${fw} ${k} 分，${n} 时一共${fw}了 ${k} × ${n} = ${nk}（分）`, fast ? `钟比标准时间多走 ${nk} 分：${fwdText(T, nk)}` : `钟比标准时间少走 ${nk} 分：从 ${hmOf(T)} ${backText(T, nk)}`, `答：这只钟显示 ${hmOf(D)}。`, `易错：每时${fw} ${k} 分，过了 ${n} 时就${fw}了 ${n} 个 ${k} 分，不是只${fw} ${k} 分`],
          hint: `过了几时？每时${fw}几分？`,
        };
      }
      if (mode === 1) {
        return {
          q: `一只钟${at(S)} 对准了标准时间。到了当天标准时间${at(T)}，这只钟显示的却是 ${hmOf(D)}。\n这只钟每时 {0} {1} 分`,
          answer: [pick(['快', '慢'], fw), num(k)],
          steps: [`标准时间从 ${hmOf(S)} 到 ${hmOf(T)}，过了 ${n} 时`, `钟显示 ${hmOf(D)}，比标准时间 ${hmOf(T)} ${fast ? '多' : '少'}走了 ${nk} 分，说明钟走${fw}了`, `${n} 时一共${fw}了 ${nk} 分，每时${fw}：${nk} ÷ ${n} = ${k}（分）`, `答：这只钟每时${fw} ${k} 分。`],
          hint: '先比一比：钟显示的时刻比标准时刻多还是少？',
        };
      }
      return {
        q: `一只钟每时${fw} ${k} 分，${at(S)} 把它对准了标准时间。当天当这只钟显示 ${hmOf(D)} 时，标准时间是几时几分？`,
        answer: hmAns(T),
        steps: [`标准时间每过 1 时，这只钟自己走了 60 ${fast ? '+' : '-'} ${k} = ${sp}（分）`, `从对准到现在，这只钟一共走了 ${hmOf(D)} - ${hmOf(S)} = ${dur(D - S)}，也就是 ${D - S} 分`, `${D - S} 里面有几个 ${sp}？${sp} × ${n} = ${D - S}，所以标准时间过了 ${n} 时`, `标准时间：${hmOf(S)} 再过 ${n} 时，是 ${hmOf(T)}`, `答：标准时间是${at(T)}。`, `易错：不能把钟上的 ${hmOf(D)} 直接当标准时间，也不能只${fast ? '减' : '加'} ${k} 分`],
        hint: `标准时间过 1 时，这只钟走了多少分？`,
      };
    },
  },
  {
    id: 'g3a-x-time-plan', grade: 3, term: 1, unit: '时、分、秒', name: '分段推算时刻', process: true,
    tip: '把每段时间按先后排好：往后推就一段段加，往前推就一段段减；几节课之间有几个课间要数清', level: 2,
    gen(r) {
      const n = r.name(), t = r.int(0, 3);
      if (t === 0) {
        const arrive = r.step(450, 480, 5), c = r.int(5, 15), b = r.step(10, 25, 5), a = r.int(8, 25), sum = a + b + c, wake = arrive - sum;
        return {
          q: `学校上午 ${hmOf(arrive)} 开始早读。${n}起床后洗漱要 ${c} 分，吃早饭要 ${b} 分，从家走到学校要 ${a} 分。${n}最晚几时几分起床才不会迟到？`,
          answer: hmAns(wake),
          steps: ['倒着推：从到校的时刻往前，减去每一段要用的时间', `三件事一共要 ${c} + ${b} + ${a} = ${sum}（分）`, `从 ${hmOf(arrive)} ${backText(arrive, sum)}`, `答：最晚上午 ${hmOf(wake)} 起床。`, '“最晚”的意思是正好赶上，再晚一分钟就迟到了'],
          hint: '从到校的时刻往前推',
        };
      }
      if (t === 1) {
        const [S, L, B, k, end] = r.until(() => [r.step(470, 490, 5), r.pick([35, 40, 45]), r.pick([10, 10, 15, 20]), r.int(2, 4), r.bool()], ([S0, L0, B0, k0, e0]) => S0 + (k0 - 1) * (L0 + B0) + (e0 ? L0 : 0) < 720);
        const lessons = end ? k : k - 1, breaks = k - 1, tot = L * lessons + B * breaks, T = S + tot;
        return {
          q: `学校上午第一节课 ${hmOf(S)} 开始，每节课 ${L} 分，每两节课之间休息 ${B} 分。第 ${k} 节课几时几分${end ? '下课' : '上课'}？`,
          answer: hmAns(T),
          steps: [`到第 ${k} 节课${end ? '下课' : '上课'}，已经上完了 ${lessons} 节课，中间有 ${breaks} 个课间（课间比课少）`, `上课用了 ${L} × ${lessons} = ${L * lessons}（分），课间用了 ${B} × ${breaks} = ${B * breaks}（分）`, `一共经过 ${L * lessons} + ${B * breaks} = ${tot}（分），就是 ${dur(tot)}`, fwdText(S, tot), `答：第 ${k} 节课上午 ${hmOf(T)} ${end ? '下课' : '上课'}。`],
          hint: '画一条时间线：课、课间、课……数一数各有几段',
        };
      }
      if (t === 2) {
        const pm = r.bool(), ap = pm ? '下午' : '上午';
        const [S, d1, p, d2] = r.until(() => [(pm ? r.int(1, 2) : r.int(7, 8)) * 60 + r.step(0, 55, 5), r.step(65, 110, 5), r.pick([5, 8, 10, 12, 15]), r.step(25, 70, 5)], ([S0, a0, p0, b0]) => S0 + a0 + p0 + b0 < (pm ? 360 : 720));
        const tot = d1 + p + d2, T = S + tot;
        return {
          q: `一列火车${ap} ${hmOf(S)} 从甲站开出，行驶 ${dur(d1)}到达乙站，在乙站停车 ${p} 分后，又行驶了 ${dur(d2)}到达丙站。火车几时几分到达丙站？`,
          answer: hmAns(T),
          steps: ['按先后顺序往后推：开车 → 停车 → 再开车，停车的时间也要算进去', `一共经过 ${d1} 分 + ${p} 分 + ${d2} 分 = ${tot} 分，就是 ${dur(tot)}${d1 >= 60 ? `（${dur(d1)} = ${d1} 分）` : ''}`, fwdText(S, tot), `答：火车${ap} ${hmOf(T)} 到达丙站。`],
          hint: '停车的那几分钟算不算？',
        };
      }
      const [E, w, d] = r.until(() => [r.int(4, 7) * 60 + r.step(0, 55, 5), r.int(12, 35), r.step(85, 140, 5)], ([E0, w0, d0]) => E0 - w0 - d0 >= 60);
      const end = E - w, st = end - d;
      return {
        q: `${n}看了一场 ${dur(d)}的电影，看完后又走了 ${w} 分回到家，到家时是下午 ${hmOf(E)}。电影是下午几时几分开始的？`,
        answer: hmAns(st),
        steps: ['倒着推：到家时刻 - 走路的时间 = 电影结束时刻；电影结束时刻 - 电影的时长 = 开始时刻', `电影结束：从 ${hmOf(E)} ${backText(E, w)}`, `电影开始：从 ${hmOf(end)} ${backText(end, d)}`, `答：电影下午 ${hmOf(st)} 开始。`],
        hint: '先推出电影几时结束',
      };
    },
  },
  {
    id: 'g3a-x-time-gap', grade: 3, term: 1, unit: '时、分、秒', name: '敲钟、爬楼与间隔', process: true,
    tip: '敲几下只有（下数 - 1）个间隔，走到几楼只走了（楼层 - 1）层：先求 1 个间隔用多久', level: 3,
    gen(r) {
      const n = r.name(), t = r.int(0, 3);
      if (t === 0 || t === 3) {
        const [a, g, b] = r.until(() => [r.int(3, 8), r.int(2, 5), r.int(2, 12)], ([a0, , b0]) => a0 !== b0);
        const ta = (a - 1) * g, tb = (b - 1) * g;
        const common = [`敲 ${a} 下，下和下之间只有 ${a} - 1 = ${a - 1} 个间隔（画一画：● — ● — ●，3 下只有 2 段）`, `1 个间隔用 ${ta} ÷ ${a - 1} = ${g}（秒）`];
        if (t === 0) {
          return {
            q: `一座大钟 ${a} 时敲 ${a} 下，从敲第一下到敲完最后一下用了 ${ta} 秒。照这样，${b} 时敲 ${b} 下，从第一下到最后一下要用多少秒？`,
            answer: [num(tb, { unit: '秒' })],
            steps: [...common, `敲 ${b} 下有 ${b - 1} 个间隔：${g} × ${b - 1} = ${tb}（秒）`, `答：要用 ${tb} 秒。`, `易错：用 ${ta} ÷ ${a} 求“每下几秒”，没想到间隔比下数少 1`],
            hint: '敲 3 下，中间有几段空？',
          };
        }
        return {
          q: `一座大钟 ${a} 时敲 ${a} 下，从敲第一下到敲完最后一下用了 ${ta} 秒。照这样，有一次从第一下到最后一下用了 ${tb} 秒，这时是几时？`,
          answer: [num(b, { unit: '时' })],
          steps: [...common, `${tb} 秒里有 ${tb} ÷ ${g} = ${b - 1} 个间隔`, `间隔数比敲的下数少 1，所以敲了 ${b - 1} + 1 = ${b}（下），是 ${b} 时`, `答：这时是 ${b} 时。`],
          hint: '先求 1 个间隔几秒，再看有几个间隔',
        };
      }
      if (t === 1) {
        const [f1, g, f2, from] = r.until(() => [r.int(3, 5), r.int(8, 20), r.int(6, 12), r.chance(0.3) ? r.int(2, 4) : 1], ([a0, , b0, c0]) => b0 > a0 && b0 - c0 !== a0 - 1);
        const t1 = (f1 - 1) * g, t2 = (f2 - from) * g;
        return {
          q: `${n}从 1 楼走到 ${f1} 楼用了 ${t1} 秒。照这样的速度，${n}从 ${from} 楼走到 ${f2} 楼要用多少秒？`,
          answer: [num(t2, { unit: '秒' })],
          steps: [`从 1 楼到 ${f1} 楼，只走了 ${f1} - 1 = ${f1 - 1} 层楼梯（1 楼不用爬）`, `走 1 层用 ${t1} ÷ ${f1 - 1} = ${g}（秒）`, `从 ${from} 楼到 ${f2} 楼要走 ${f2} - ${from} = ${f2 - from} 层：${g} × ${f2 - from} = ${t2}（秒）`, `答：要用 ${t2} 秒。`, `易错：用 ${t1} ÷ ${f1} 算每层的时间`],
          hint: '从 1 楼到 3 楼，爬了几层楼梯？',
        };
      }
      const [p1, g, p2] = r.until(() => [r.int(3, 6), r.int(2, 6), r.int(2, 12)], ([a0, , b0]) => a0 !== b0);
      const t1 = (p1 - 1) * g, t2 = (p2 - 1) * g;
      return {
        q: `把一根木头锯成 ${p1} 段要 ${t1} 分。照这样，把同样的一根木头锯成 ${p2} 段要多少分？`,
        answer: [num(t2, { unit: '分' })],
        steps: [`锯成 ${p1} 段只要锯 ${p1} - 1 = ${p1 - 1} 次（锯 1 次变 2 段）`, `锯 1 次用 ${t1} ÷ ${p1 - 1} = ${g}（分）`, `锯成 ${p2} 段要锯 ${p2 - 1} 次：${g} × ${p2 - 1} = ${t2}（分）`, `答：要 ${t2} 分。`],
        hint: '锯 1 次能变成几段？',
      };
    },
  },
  {
    id: 'g3a-x-time-race', grade: 3, term: 1, unit: '时、分、秒', name: '比赛用时排名次',
    tip: '单位不同先都化成秒再比；比快慢是用时少的赢，比坚持是时间长的赢', level: 2,
    gen(r) {
      const names = r.names(3);
      const ctx = r.pick([
        { what: '跑 400 米', less: true }, { what: '游 50 米', less: true }, { what: '跳绳 200 下', less: true }, { what: '拼好一个魔方', less: true },
        { what: '平板支撑，看谁坚持的时间长', less: false }, { what: '单脚站立，看谁坚持的时间长', less: false },
      ]);
      const ts = r.until(() => { const b = r.int(62, 110); return [0, 1, 2].map(() => b + r.int(-12, 12)); }, (x) => new Set(x).size === 3 && x.filter((v) => v >= 60).length >= 2 && Math.min(...x) >= 50);
      const modes = r.until(() => ts.map(() => r.pick(['s', 'ms'])), (ms) => ms.some((m, i) => m === 's' && ts[i] >= 60) && ms.some((m, i) => m === 'ms' && ts[i] >= 60));
      const show = (s, m) => (m === 's' || s < 60 ? `${s} 秒` : s % 60 ? `${Math.floor(s / 60)} 分 ${s % 60} 秒` : `${s / 60} 分`);
      const verb = ctx.less ? '用了' : '坚持了';
      const order = [0, 1, 2].sort((i, j) => (ctx.less ? ts[i] - ts[j] : ts[j] - ts[i]));
      const second = r.bool();
      const [who, diff] = second ? [order[1], Math.abs(ts[order[1]] - ts[order[0]])] : [order[0], Math.abs(ts[order[0]] - ts[order[2]])];
      const ask = second ? `第二名是 {0}，第二名比第一名${ctx.less ? '慢' : '少坚持了'} {1} 秒` : `第一名是 {0}，第一名比最后一名${ctx.less ? '快' : '多坚持了'} {1} 秒`;
      const conv = [0, 1, 2].map((i) => `${names[i]}：${show(ts[i], modes[i])}${modes[i] === 'ms' && ts[i] >= 60 ? ` = 60 秒 × ${Math.floor(ts[i] / 60)} + ${ts[i] % 60} 秒 = ${ts[i]} 秒` : ''}`);
      return {
        q: `${names.join('、')}三人比赛${ctx.what}。${[0, 1, 2].map((i) => `${names[i]}${verb} ${show(ts[i], modes[i])}`).join('，')}。\n${ask}`,
        answer: [pick(r.shuffle(names), names[who]), num(diff)],
        steps: ['单位不一样，先都化成秒', ...conv, `${ctx.less ? '用时越少越快' : '坚持的时间越长越好'}，名次：${order.map((i) => `${names[i]}（${ts[i]} 秒）`).join(' → ')}`, second ? `第二名${names[order[1]]}和第一名${names[order[0]]}相差：${Math.max(ts[order[0]], ts[order[1]])} - ${Math.min(ts[order[0]], ts[order[1]])} = ${diff}（秒）` : `第一名${names[order[0]]}和最后一名${names[order[2]]}相差：${Math.max(ts[order[0]], ts[order[2]])} - ${Math.min(ts[order[0]], ts[order[2]])} = ${diff}（秒）`, '易错：不能只比数字，“1 分 5 秒”里的 1 分是 60 秒，一共 65 秒，比 70 秒还少'],
        hint: '1 分 = 60 秒，先统一单位',
      };
    },
  },
];

// ================= 万以内的加法和减法（一） =================
const U1 = '万以内的加法和减法（一）';
const ORAL = [
  {
    id: 'g3a-x-oral-misread', grade: 3, term: 1, unit: U1, name: '看错数字求正确结果', process: true,
    tip: '先按看错的算式倒推出没看错的那个数，再按正确的算式重新算', level: 2,
    gen(r) {
      const n = r.name(), hund = r.chance(0.4), t = r.int(0, 2);
      const swap = () => { const [p, q] = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 2); return hund ? [100 * p + 10 * q, 100 * q + 10 * p] : [10 * p + q, 10 * q + p]; };
      const more = (x, y) => (x > y ? '多' : '少');
      if (t === 0) {
        const [b, b2] = swap(), x = hund ? r.int(12, 98) * 10 : r.int(21, 99), R = x + b2, ans = x + b, d = Math.abs(b2 - b);
        return {
          q: `${n}在计算一个数加 ${b} 时，把 ${b} 看成了 ${b2}，算出的结果是 ${R}。正确的结果是多少？`,
          answer: [num(ans)],
          steps: [`先倒推出原来那个数：这个数 + ${b2} = ${R}，所以这个数 = ${R} - ${b2} = ${x}`, `再按正确的算：${x} + ${b} = ${ans}`, `另一种想法：${b2} 比 ${b} ${more(b2, b)} ${d}，算出的结果也${more(b2, b)}了 ${d}，${R} ${b2 > b ? '-' : '+'} ${d} = ${ans}`, `答：正确的结果是 ${ans}。`],
          hint: '那个没看错的数是多少？',
        };
      }
      if (t === 1) {
        const [b, b2, x] = r.until(() => { const [p, q] = swap(); return [p, q, hund ? r.int(20, 99) * 10 : r.int(40, 180)]; }, ([p, q, x0]) => x0 > Math.max(p, q) + 5);
        const R = x - b2, ans = x - b, d = Math.abs(b2 - b);
        return {
          q: `${n}在计算一个数减 ${b} 时，把减数 ${b} 看成了 ${b2}，算出的差是 ${R}。正确的差是多少？`,
          answer: [num(ans)],
          steps: [`先倒推出被减数：被减数 = 差 + 减数 = ${R} + ${b2} = ${x}`, `再按正确的算：${x} - ${b} = ${ans}`, `另一种想法：减数${more(b2, b)}看了 ${d}，差就${more(b, b2)}了 ${d}，${R} ${b2 > b ? '+' : '-'} ${d} = ${ans}`, `答：正确的差是 ${ans}。`, '易错：减数看大了，差反而变小'],
          hint: '被减数是多少？',
        };
      }
      const [a0, a2, y] = r.until(() => { const [p, q] = swap(); return [p, q, hund ? r.int(1, 60) * 10 : r.int(11, 60)]; }, ([p, q, y0]) => y0 < Math.min(p, q) - 3);
      const R = a2 - y, ans = a0 - y, d = Math.abs(a2 - a0);
      return {
        q: `${n}在计算 ${a0} 减一个数时，把被减数 ${a0} 看成了 ${a2}，算出的差是 ${R}。正确的差是多少？`,
        answer: [num(ans)],
        steps: [`先倒推出减数：减数 = 被减数 - 差 = ${a2} - ${R} = ${y}`, `再按正确的算：${a0} - ${y} = ${ans}`, `另一种想法：被减数${more(a2, a0)}看了 ${d}，差也${more(a2, a0)}了 ${d}，${R} ${a2 > a0 ? '-' : '+'} ${d} = ${ans}`, `答：正确的差是 ${ans}。`],
        hint: '减数是多少？',
      };
    },
  },
  {
    id: 'g3a-x-oral-cards', grade: 3, term: 1, unit: U1, name: '数字卡片组数求和差', level: 3,
    tip: '十位比个位重要：和要大，大数放十位；差要大，被减数尽量大、减数尽量小；差要小，两个十位要挨得近',
    gen(r) {
      const cards = r.sample(r.chance(0.35) ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] : [1, 2, 3, 4, 5, 6, 7, 8, 9], 4).sort((x, y) => x - y);
      const ask = r.pick(['sumMax', 'sumMin', 'diffMax', 'diffMin']);
      // 穷举所有摆法
      let best = null;
      const perms = (arr) => (arr.length <= 1 ? [arr] : arr.flatMap((x, i) => perms([...arr.slice(0, i), ...arr.slice(i + 1)]).map((p) => [x, ...p])));
      for (const [p, q, s, t] of perms(cards)) {
        if (!p || !s) continue;
        const A = 10 * p + q, B = 10 * s + t, v = ask.startsWith('sum') ? A + B : Math.abs(A - B);
        if (best === null || (ask.endsWith('Max') ? v > best : v < best)) best = v;
      }
      const nz = cards.filter((x) => x), [c0, c1, c2, c3] = cards, has0 = !c0;
      const steps = [];
      if (ask === 'sumMax') {
        const A = 10 * c3 + c1, B = 10 * c2 + c0;
        steps.push('十位上的 1 表示 1 个十，个位上的 1 只表示 1 个一，所以大的数字要放在十位', `和最大：最大的两张 ${c3}、${c2} 放十位，${c1}、${c0} 放个位`, `例如 ${A} + ${B} = ${A + B}（个位的两张换一换，和不变）`);
      } else if (ask === 'sumMin') {
        const [t1, t2] = nz.slice(0, 2), [o1, o2] = cards.filter((x) => x !== t1 && x !== t2), A = 10 * t1 + o2, B = 10 * t2 + o1;
        steps.push('十位上的数字作用大，要使和最小，小的数字放十位', `${has0 ? '0 不能放在十位，' : ''}十位放 ${t1}、${t2}，个位放 ${o1}、${o2}`, `例如 ${A} + ${B} = ${A + B}`);
      } else if (ask === 'diffMax') {
        const tb = c3, ts = nz.filter((x) => x !== tb)[0], [o1, o2] = cards.filter((x) => x !== tb && x !== ts), A = 10 * tb + o2, B = 10 * ts + o1;
        steps.push('差要大：被减数尽量大，减数尽量小', `被减数的十位放最大的 ${tb}，减数的十位放最小的${has0 ? '（0 不能做十位）' : ''} ${ts}`, `剩下 ${o1}、${o2}：大的 ${o2} 给被减数的个位，小的 ${o1} 给减数的个位`, `${A} - ${B} = ${A - B}`);
      } else {
        let gap = 99; for (let i = 0; i < nz.length; i++) for (let j = i + 1; j < nz.length; j++) gap = Math.min(gap, nz[j] - nz[i]);
        const cand = [];
        for (let i = 0; i < nz.length; i++) for (let j = i + 1; j < nz.length; j++) if (nz[j] - nz[i] === gap) {
          const [o1, o2] = cards.filter((x) => x !== nz[i] && x !== nz[j]), A = 10 * nz[j] + o1, B = 10 * nz[i] + o2;
          cand.push([A, B, A - B]);
        }
        const m = Math.min(...cand.map((c) => c[2]));
        steps.push(`差要小：两个十位要尽量接近，十位上的数最多相差 ${gap}`, '十位定好后，大数的个位放小的，小数的个位放大的，这样差最小', ...cand.map(([A, B, d]) => `十位放 ${Math.floor(A / 10)} 和 ${Math.floor(B / 10)}：${A} - ${B} = ${d}`), `比一比，最小的差是 ${m}`);
      }
      const label = { sumMax: '和最大', sumMin: '和最小', diffMax: '差最大', diffMin: '差最小' }[ask];
      steps.push(`答：${label}是 ${best}。`);
      return {
        q: `用 ${r.shuffle(cards).join('、')} 四张数字卡片组成两个两位数，每张卡片都要用上，而且只能用一次。这两个两位数的${label}是多少？`,
        answer: [num(best)],
        steps,
        hint: '十位上的数字和个位上的数字，哪个对结果影响大？',
      };
    },
  },
  {
    id: 'g3a-x-oral-box', grade: 3, term: 1, unit: U1, name: '□里最大最小填几', level: 2,
    tip: '把带 □ 的数看成一个整体，先算出它要比几大（小），再试一试临界的数字；“<”“>”都不能取相等',
    gen(r) {
      const sh = r.int(0, 3), K = r.int(1, 9);
      const SH = [
        { str: `${K}□`, ds: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], val: (d) => 10 * K + d, big: false },
        { str: `□${K % 9}`, ds: [1, 2, 3, 4, 5, 6, 7, 8, 9], val: (d) => 10 * d + (K % 9), big: false },
        { str: `□${K}0`, ds: [1, 2, 3, 4, 5, 6, 7, 8, 9], val: (d) => 100 * d + 10 * K, big: true },
        { str: `${K}□0`, ds: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], val: (d) => 100 * K + 10 * d, big: true },
      ][sh];
      const f = r.int(0, 4), isMax = [true, false, false, true, true][f];
      const lo = SH.val(SH.ds[0]), cR = () => (f === 2 || f === 4 ? (SH.big ? r.int(1, lo / 10) * 10 : r.int(2, lo)) : SH.big ? r.int(11, 89) * 10 : r.int(11, 89));
      const g = r.until(() => {
        const i = r.int(1, SH.ds.length - 2), d0 = SH.ds[i];
        const L = isMax ? SH.val(d0) + r.int(1, SH.val(SH.ds[i + 1]) - SH.val(d0)) : SH.val(d0) - r.int(1, SH.val(d0) - SH.val(SH.ds[i - 1]));
        let c = cR(), B;
        if (f === 0 || f === 1) B = L + c;
        else if (f === 2 || f === 4) B = L - c;
        else { B = SH.big ? r.int(1, 40) * 10 : r.int(5, 40); c = L + B; }
        return { d0, L, c, B };
      }, ({ L, c, B }) => B > 0 && (f === 2 || f === 4 ? SH.val(SH.ds[0]) >= c : true) && (f === 3 ? c >= SH.val(9) : true) && c < 2000 && B < 2000);
      const { L, c, B } = g;
      const expr = [`${SH.str} + ${c} < ${B}`, `${SH.str} + ${c} > ${B}`, `${SH.str} - ${c} > ${B}`, `${c} - ${SH.str} > ${B}`, `${SH.str} - ${c} < ${B}`][f];
      const ok = (d) => { const A = SH.val(d); return [A + c < B, A + c > B, A - c > B, c - A > B, A - c < B][f]; };
      const good = SH.ds.filter(ok), ans = isMax ? Math.max(...good) : Math.min(...good), nb = isMax ? ans + 1 : ans - 1;
      const rel = isMax ? '<' : '>';
      const first = [`把 ${SH.str} 看成一个整体：${SH.str} < ${B} - ${c} = ${L}`, `把 ${SH.str} 看成一个整体：${SH.str} > ${B} - ${c} = ${L}`, `${SH.str} 减去 ${c} 还比 ${B} 大，所以 ${SH.str} > ${B} + ${c} = ${L}`, `${c} 减去 ${SH.str} 还比 ${B} 大，减去的数要比 ${c} - ${B} = ${L} 小，所以 ${SH.str} < ${L}`, `${SH.str} 减去 ${c} 比 ${B} 小，所以 ${SH.str} < ${B} + ${c} = ${L}`][f];
      return {
        q: `${expr}，□ 里最${isMax ? '大' : '小'}能填 {0}`,
        answer: [num(ans)],
        steps: [first, `□ 填 ${ans}：${SH.val(ans)} ${rel} ${L} ✓`, `□ 填 ${nb}：${SH.val(nb)} ${SH.val(nb) === L ? `= ${L}，相等也不行` : `${rel === '<' ? '>' : '<'} ${L}，不行`} ✗`, `所以 □ 里最${isMax ? '大' : '小'}能填 ${ans}。`],
        hint: `先算出 ${SH.str} 要比几${isMax ? '小' : '大'}`,
      };
    },
  },
  {
    id: 'g3a-x-oral-change', grade: 3, term: 1, unit: U1, name: '和与差的变化', level: 2,
    tip: '加数变多少，和就跟着变多少；被减数变大差变大，减数变大差反而变小；两数同时加减同一个数，差不变',
    gen(r) {
      const t = r.int(0, 7);
      const sm = () => r.pick([r.int(12, 49), r.step(20, 90, 10), r.int(51, 89)]);
      const [a, b] = r.until(() => [sm(), sm()], ([x, y]) => x !== y);
      const S = r.until(() => r.int(15, 90) * 10 + r.pick([0, 0, r.int(1, 9)]), (x) => x - a - b > 20);
      if (t <= 5) {
        const sum = t <= 1;
        const T = [
          { q: `两个数的和是 ${S}。如果一个加数增加 ${a}，另一个加数减少 ${b}，和变成 {0}`, v: S + a - b, s: [`一个加数增加 ${a}，和就增加 ${a}；另一个加数减少 ${b}，和就减少 ${b}`, `${S} + ${a} - ${b} = ${S + a - b}`] },
          { q: `两个数的和是 ${S}。如果一个加数减少 ${a}，另一个加数也减少 ${b}，和变成 {0}`, v: S - a - b, s: [`两个加数都减少，和一共减少 ${a} + ${b} = ${a + b}`, `${S} - ${a + b} = ${S - a - b}`] },
          { q: `两个数的差是 ${S}。如果被减数增加 ${a}，减数减少 ${b}，差变成 {0}`, v: S + a + b, s: [`被减数增加 ${a}，差就增加 ${a}`, `减数减少 ${b}，减掉的少了，差反而增加 ${b}`, `${S} + ${a} + ${b} = ${S + a + b}`] },
          { q: `两个数的差是 ${S}。如果被减数减少 ${a}，减数增加 ${b}，差变成 {0}`, v: S - a - b, s: [`被减数减少 ${a}，差就减少 ${a}`, `减数增加 ${b}，减掉的多了，差也减少 ${b}`, `${S} - ${a} - ${b} = ${S - a - b}`] },
          { q: `两个数的差是 ${S}。如果被减数增加 ${a}，减数也增加 ${b}，差变成 {0}`, v: S + a - b, s: [`被减数增加 ${a}，差就增加 ${a}`, `减数增加 ${b}，差就减少 ${b}`, `${S} + ${a} - ${b} = ${S + a - b}`] },
          { q: `两个数的差是 ${S}。如果被减数和减数都增加 ${a}，差变成 {0}`, v: S, s: [`被减数增加 ${a}，差增加 ${a}；减数也增加 ${a}，差又减少 ${a}`, `一增一减抵消了，差不变，还是 ${S}`, '可以想成两个人同时长大 1 岁，年龄差不变'] },
        ][t];
        return { q: T.q, answer: [num(T.v)], steps: [sum ? '和的变化跟着加数走：加数加几，和就加几' : '被减数和差同方向变，减数和差反方向变', ...T.s], hint: sum ? '加数变了多少，和就变多少' : '减数变大，差变大还是变小？' };
      }
      const up = r.bool();
      if (t === 6) {
        return {
          q: `两个数相减，减数${up ? '增加' : '减少'} ${a}，要使差不变，被减数应该 {0} {1}`,
          answer: [pick(['增加', '减少'], up ? '增加' : '减少'), num(a)],
          steps: [`减数${up ? '增加' : '减少'} ${a}，差就会${up ? '减少' : '增加'} ${a}`, `要让差不变，被减数也要${up ? '增加' : '减少'} ${a}，把它抵消掉`, `答：被减数${up ? '增加' : '减少'} ${a}。`, '易错：以为被减数要反着变'],
          hint: '被减数和减数同时加（减）同一个数，差变不变？',
        };
      }
      return {
        q: `两个数相加，一个加数${up ? '增加' : '减少'} ${a}，要使和不变，另一个加数应该 {0} {1}`,
        answer: [pick(['增加', '减少'], up ? '减少' : '增加'), num(a)],
        steps: [`一个加数${up ? '增加' : '减少'} ${a}，和就${up ? '增加' : '减少'} ${a}`, `要让和不变，另一个加数要${up ? '减少' : '增加'} ${a}，一多一少正好抵消`, `答：另一个加数${up ? '减少' : '增加'} ${a}。`],
        hint: '一个加数多了，另一个要怎样和才不变？',
      };
    },
  },
];

// ================= 测量 =================
const MFAM = [
  { us: [['米', 100], ['分米', 10], ['厘米', 1]], lead: [2, 9], offs: [3, 5, 8, 30, 50, 80, 35, 53, 58, 85, -5, -20], kind: '长度' },
  { us: [['分米', 100], ['厘米', 10], ['毫米', 1]], lead: [2, 9], offs: [3, 5, 8, 30, 50, 80, 35, 53, 58, 85, -5, -20], kind: '长度' },
  { us: [['千米', 1000], ['米', 1]], lead: [1, 9], offs: [5, 8, 50, 80, 500, 800, 55, 505, 550, 850, 580, -20, -200], kind: '长度' },
  { us: [['吨', 1000], ['千克', 1]], lead: [1, 9], offs: [5, 8, 50, 80, 500, 800, 55, 505, 550, 850, 580, -20, -200], kind: '质量' },
  { us: [['千克', 1000], ['克', 1]], lead: [1, 9], offs: [5, 8, 50, 80, 500, 800, 55, 505, 550, 850, 580, -20, -200], kind: '质量' },
];
/** 一个量（最小单位的数）所有规范的写法：单名数，或「最大单位 + 一个小单位」的复名数 */
function measReps(v, us) {
  const out = [];
  for (const [u, f] of us) if (v % f === 0) out.push({ s: `${v / f} ${u}`, parts: [[v / f, u, f]] });
  const [tu, tf] = us[0], hi = Math.floor(v / tf), rest = v - hi * tf;
  if (hi >= 1 && rest > 0) for (const [u, f] of us.slice(1)) if (rest % f === 0) out.push({ s: `${hi} ${tu} ${rest / f} ${u}`, parts: [[hi, tu, tf], [rest / f, u, f]] });
  return out;
}
/** 克 → 1 千克 200 克 / 800 克 */
const kgText = (g) => (g >= 1000 ? (g % 1000 ? `${Math.floor(g / 1000)} 千克 ${g % 1000} 克` : `${g / 1000} 千克`) : `${g} 克`);
const tonText = (kg) => (kg % 1000 ? (kg > 1000 ? `${Math.floor(kg / 1000)} 吨 ${kg % 1000} 千克` : `${kg} 千克`) : `${kg / 1000} 吨`);

const MEAS = [
  {
    id: 'g3a-x-meas-sort', grade: 3, term: 1, unit: '测量', name: '多种单位比大小',
    tip: '先把所有的量化成同一个最小单位再比；复名数里小单位不满位数时要用 0 占位（2 千米 5 米 = 2005 米）', level: 2,
    gen(r) {
      const F = r.pick(MFAM), base = F.us[F.us.length - 1][0], top = F.us[0][1];
      const a = r.int(F.lead[0], F.lead[1]);
      const vals = r.sample(F.offs, 4).map((o) => a * top + o);
      const picks = r.until(() => vals.map((v) => r.pick(measReps(v, F.us))), (ps) => ps.some((p) => p.parts.length === 2) && ps.some((p) => p.parts.length === 1));
      const big = r.bool(), word = F.kind === '长度' ? (big ? '长' : '短') : big ? '重' : '轻';
      const best = vals.indexOf(big ? Math.max(...vals) : Math.min(...vals));
      const conv = picks.map((p, i) => {
        if (p.parts.length === 1) return p.parts[0][2] === 1 ? `${p.s}` : `${p.s} = ${vals[i]} ${base}`;
        const [[h, , hf], [x, , xf]] = p.parts;
        return `${p.s} = ${h * hf} ${base} + ${x * xf} ${base} = ${vals[i]} ${base}`;
      });
      const zero = picks.find((p, i) => p.parts.length === 2 && p.parts[1][2] === 1 && String(vals[i] % top).length < String(top).length - 1);
      return {
        q: `下面四个${F.kind}中，最${word}的是 {0}`,
        answer: [pick(r.shuffle(picks.map((p) => p.s)), picks[best].s)],
        steps: [`单位不同不能直接比，先都化成${base}`, ...conv, `${vals[best]} ${base}最${big ? '大' : '小'}，所以最${word}的是 ${picks[best].s}`, ...(zero ? [`注意：${zero.s} 的小单位不满位数，化的时候要用 0 占位`] : ['易错：只看前面的数字，或者忘了 1 ' + F.us[0][0] + ' = ' + top + ' ' + base])],
        hint: `1 ${F.us[0][0]} = ${top} ${base}`,
      };
    },
  },
  {
    id: 'g3a-x-meas-compound', grade: 3, term: 1, unit: '测量', name: '复名数的加减',
    tip: '大单位和大单位算，小单位和小单位算；小单位满了进率要进 1，不够减就从大单位借 1', level: 2,
    gen(r) {
      const [B, S, f] = r.pick([['千米', '米', 1000], ['吨', '千克', 1000], ['千克', '克', 1000], ['米', '厘米', 100]]);
      const small = () => (f === 1000 ? r.int(11, 99) * 10 : r.int(11, 99));
      const add = r.bool(), hard = r.chance(0.8);
      const txt = (h, x) => (x ? `${h} ${B} ${x} ${S}` : `${h} ${B}`);
      let a1, b1, a2, b2, tot, steps;
      if (add) {
        [a1, b1, a2, b2] = r.until(() => [r.int(1, 6), small(), r.int(1, 5), small()], ([, x, , y]) => (hard ? x + y > f : x + y < f));
        tot = a1 * f + b1 + a2 * f + b2;
        steps = [`${S}加${S}：${b1} + ${b2} = ${b1 + b2}（${S}）` + (hard ? `，满 ${f} ${S}就是 1 ${B}，留下 ${b1 + b2 - f} ${S}，向${B}进 1` : ''), `${B}加${B}：${a1} + ${a2}${hard ? ' + 1' : ''} = ${Math.floor(tot / f)}（${B}）`];
      } else {
        [a1, b1, a2, b2] = r.until(() => [r.int(3, 9), r.chance(0.3) ? 0 : small(), r.int(1, 6), small()], ([p, x, q, y]) => (hard ? x < y : x > y) && p - q - (hard ? 1 : 0) >= 1);
        tot = a1 * f + b1 - a2 * f - b2;
        steps = [hard ? `${S}减${S}：${b1} ${S}不够减 ${b2} ${S}，从 ${a1} ${B}里借 1 ${B}，就是 ${f} ${S}：${b1} + ${f} - ${b2} = ${b1 + f - b2}（${S}）` : `${S}减${S}：${b1} - ${b2} = ${b1 - b2}（${S}）`, `${B}减${B}：${a1}${hard ? ' - 1' : ''} - ${a2} = ${Math.floor(tot / f)}（${B}）`];
      }
      const op = add ? '+' : '-', hi = Math.floor(tot / f), lo = tot % f;
      return {
        q: `${txt(a1, b1)} ${op} ${txt(a2, b2)} = {0} ${B} {1} ${S}`,
        answer: [num(hi), num(lo)],
        steps: [`1 ${B} = ${f} ${S}。大单位和大单位算，小单位和小单位算`, ...steps, `所以得 ${hi} ${B} ${lo} ${S}`, `检查：都化成${S}，${a1 * f + b1} ${op} ${a2 * f + b2} = ${tot}（${S}），就是 ${hi} ${B} ${lo} ${S} ✓`],
        hint: add ? `${S}加起来满 ${f} 了吗？` : `${S}够不够减？`,
      };
    },
  },
  {
    id: 'g3a-x-meas-basket', grade: 3, term: 1, unit: '测量', name: '连筐重：求筐重', process: true,
    tip: '前后两次都带着筐，筐的重量没变：前后相差的重量就是拿走的那一半东西', level: 3,
    gen(r) {
      const t = r.int(0, 2);
      if (t < 2) {
        const A = r.int(10, 45) * 2, b = r.int(2, 9), W = A + b, V = A / 2 + b;
        const c = t === 0 ? r.pick([{ w: '一筐苹果', box: '筐', th: '苹果', act: '卖出一半苹果', did: '卖出' }, { w: '一箱橘子', box: '箱子', th: '橘子', act: '卖出一半橘子', did: '卖出' }]) : r.pick([{ w: '一桶油', box: '桶', th: '油', act: '倒出一半油', did: '倒出' }, { w: '一桶花生油', box: '桶', th: '油', act: '用去一半油', did: '用去' }]);
        return {
          q: `${c.w}连${c.box}重 ${W} 千克，${c.act}后，连${c.box}还重 ${V} 千克。${c.box}重多少千克？原来的${c.th}重多少千克？`,
          answer: [num(b, { unit: '千克', label: c.box }), num(A, { unit: '千克', label: c.th })],
          steps: [`前后两次都连着${c.box}称，${c.box}的重量没变`, `前后相差的重量就是${c.did}的那一半${c.th}：${W} - ${V} = ${A / 2}（千克）`, `原来的${c.th}是 2 个一半：${A / 2} × 2 = ${A}（千克）`, `${c.box}重：${W} - ${A} = ${b}（千克）`, `检查：剩下的${c.th} ${A / 2} 千克 + ${c.box} ${b} 千克 = ${V} 千克 ✓`],
          hint: '前后两次称，少掉的是什么？',
        };
      }
      const A = r.int(12, 30) * 40, b = r.step(150, 400, 10), W = A + b, V = A / 2 + b;
      const c = r.pick([{ w: '一瓶果汁', box: '瓶子', th: '果汁', act: '喝了一半果汁', did: '喝掉' }, { w: '一罐蜂蜜', box: '罐子', th: '蜂蜜', act: '吃了一半蜂蜜', did: '吃掉' }, { w: '一瓶洗发水', box: '瓶子', th: '洗发水', act: '用了一半洗发水', did: '用掉' }]);
      return {
        q: `${c.w}连${c.box}重 ${kgText(W)}，${c.act}后，连${c.box}还重 ${kgText(V)}。${c.box}重多少克？原来的${c.th}重多少克？`,
        answer: [num(b, { unit: '克', label: c.box }), num(A, { unit: '克', label: c.th })],
        steps: [`单位不同先化成克：${kgText(W)} = ${W} 克${V >= 1000 ? `，${kgText(V)} = ${V} 克` : ''}`, `前后两次都连着${c.box}称，相差的就是${c.did}的那一半${c.th}：${W} - ${V} = ${A / 2}（克）`, `原来的${c.th}：${A / 2} × 2 = ${A}（克）`, `${c.box}重：${W} - ${A} = ${b}（克）`, `检查：${A / 2} 克 + ${b} 克 = ${V} 克 ✓`],
        hint: '1 千克 = 1000 克；前后两次称，少掉的是什么？',
      };
    },
  },
  {
    id: 'g3a-x-meas-load', grade: 3, term: 1, unit: '测量', name: '限重载重：最多几、至少几', process: true,
    tip: '先统一单位再除；“最多装几”把余数去掉，“至少几次（个）”有余数要再加 1', level: 2,
    gen(r) {
      const n = r.name(), t = r.int(0, 3);
      if (t === 0) {
        const [Lim, self, w] = r.until(() => [r.int(4, 10), r.int(15, 45) * 100, r.pick([100, 200, 300, 400, 500])], ([L, s, w0]) => { const c = L * 1000 - s; return c > 0 && c / w0 >= 2 && c / w0 <= 30 && (c % w0 !== 0 || r.chance(0.3)); });
        const cap = Lim * 1000 - self, q = Math.floor(cap / w), rem = cap % w;
        return {
          q: `一座桥限重 ${Lim} 吨。一辆卡车自身重 ${tonText(self)}，车上装的货物每箱重 ${w} 千克。这辆卡车最多能装几箱货物过桥？`,
          answer: [num(q, { unit: '箱' })],
          steps: [`单位不同先化成千克：${Lim} 吨 = ${Lim * 1000} 千克，${tonText(self)} = ${self} 千克`, `车自己就有 ${self} 千克，货物最多还能有：${Lim * 1000} - ${self} = ${cap}（千克）`, `${cap} 里面有几个 ${w}：${cap / 100} 个百 ÷ ${w / 100} 个百 = ${q}${rem ? ` 余 ${rem / 100} 个百，也就是余 ${rem} 千克` : ''}`, rem ? `剩下的 ${rem} 千克不够再装 1 箱，所以最多装 ${q} 箱（余数去掉）` : `正好装 ${q} 箱`, `答：最多能装 ${q} 箱。`, '易错：忘了减去卡车自己的重量'],
          hint: '车自己也有重量',
        };
      }
      if (t === 1) {
        const [T, R, c] = r.until(() => [r.int(5, 30), r.step(100, 900, 100), r.int(2, 5)], ([T0, , c0]) => T0 >= 2 * c0);
        const total = T * 1000 + R, q = Math.floor(total / (c * 1000)), rem = total - q * c * 1000;
        return {
          q: `有 ${T} 吨 ${R} 千克货物，用一辆每次最多运 ${c} 吨的卡车来运。至少要运几次才能运完？`,
          answer: [num(q + 1, { unit: '次' })],
          steps: [`看 ${T} 吨 ${R} 千克里面有几个 ${c} 吨：${c} × ${q} = ${c * q}（吨），运 ${q} 次能运 ${c * q} 吨`, `还剩 ${tonText(rem)} 没运完，虽然不满 ${c} 吨，也要再运 1 次`, `${q} + 1 = ${q + 1}（次）`, `答：至少要运 ${q + 1} 次。`, '易错：把剩下的零头丢掉了，“至少几次”有剩余就要加 1'],
          hint: '剩下不满一车的货也要运走',
        };
      }
      if (t === 2) {
        const [L, s] = r.until(() => [r.int(2, 9), r.int(3, 9)], ([L0, s0]) => (L0 * 10) % s0 !== 0);
        const q = Math.floor((L * 10) / s), rem = L * 10 - q * s;
        return {
          q: `一根彩带长 ${L} 米，每 ${s} 分米剪一段做蝴蝶结。最多能剪 {0} 段，还剩 {1} 分米。`,
          answer: [num(q), num(rem)],
          steps: [`单位不同先化成分米：${L} 米 = ${L * 10} 分米`, `${L * 10} ÷ ${s} = ${q} 余 ${rem}`, `能剪 ${q} 段，剩下的 ${rem} 分米不够 ${s} 分米，不能再剪一段`, `答：最多剪 ${q} 段，还剩 ${rem} 分米。`],
          hint: '1 米 = 10 分米',
        };
      }
      const [K, w] = r.until(() => [r.int(2, 6), r.pick([300, 400, 600, 700, 800, 900])], ([K0, w0]) => (K0 * 1000) % w0 !== 0);
      const q = Math.floor((K * 1000) / w), rem = K * 1000 - q * w;
      return {
        q: `${n}妈妈做了 ${K} 千克饼干，每 ${w} 克装一盒。要把饼干全部装完，至少需要几个盒子？`,
        answer: [num(q + 1, { unit: '个' })],
        steps: [`单位不同先化成克：${K} 千克 = ${K * 1000} 克`, `${K * 1000} 里面有几个 ${w}：${K * 10} 个百 ÷ ${w / 100} 个百 = ${q} 余 ${rem / 100} 个百，也就是装满 ${q} 盒还剩 ${rem} 克`, `剩下的 ${rem} 克也要装，还要 1 个盒子：${q} + 1 = ${q + 1}（个）`, `答：至少需要 ${q + 1} 个盒子。`],
        hint: '剩下不满一盒的也要装',
      };
    },
  },
];

// ================= 万以内的加法和减法（二） =================
const U2 = '万以内的加法和减法（二）';
const perms = (arr) => (arr.length <= 1 ? [arr] : arr.flatMap((x, i) => perms([...arr.slice(0, i), ...arr.slice(i + 1)]).map((p) => [x, ...p])));
const PLACE = [['个位', 1, '一'], ['十位', 10, '十'], ['百位', 100, '百']];
const digitAt = (x, p) => Math.floor(x / p) % 10;
const ADDSUB = [
  {
    id: 'g3a-x-add-cards3', grade: 3, term: 1, unit: U2, name: '数字卡片组三位数', level: 3,
    tip: '百位最重要：要大，把大数字往高位放；要小，把小数字往高位放（0 不能放在最高位）',
    gen(r) {
      const t = r.int(0, 3), pool = r.chance(0.45) ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] : [1, 2, 3, 4, 5, 6, 7, 8, 9];
      if (t <= 1) {
        const cards = r.sample(pool, 4).sort((x, y) => x - y), nz = cards.filter((x) => x), has0 = !cards[0];
        let mx = 0, mn = 1000;
        for (const [a, b, c] of perms(cards).map((p) => p.slice(0, 3))) if (a) { const v = 100 * a + 10 * b + c; mx = Math.max(mx, v); mn = Math.min(mn, v); }
        const lead = nz[0], rest = cards.filter((x) => x !== lead).slice(0, 2), add = t === 1, res = add ? mx + mn : mx - mn;
        return {
          q: `从 ${r.shuffle(cards).join('、')} 四张数字卡片中任选三张，组成三位数（每张卡片只能用一次）。组成的最大三位数和最小三位数的${add ? '和' : '差'}是多少？`,
          answer: [num(res)],
          steps: [`最大的三位数：挑最大的三张，从大到小放：${mx}`, `最小的三位数：${has0 ? '0 不能放在百位，' : ''}百位放最小的${has0 ? '非 0 ' : ''}数字 ${lead}，十位、个位从剩下的里挑最小的 ${rest[0]}、${rest[1]}：${mn}`, `${mx} ${add ? '+' : '-'} ${mn} = ${res}`, add ? vAdd(mx, mn) : vSub(mx, mn), `答：${add ? '和' : '差'}是 ${res}。`],
          hint: '先分别找出最大的和最小的三位数',
        };
      }
      const cards = r.sample(pool, 6).sort((x, y) => x - y), has0 = !cards[0];
      const ask = t === 3 ? 'diffMax' : r.pick(['sumMax', 'sumMin']);
      let best = null;
      for (const p of perms(cards)) {
        if (!p[0] || !p[3]) continue;
        const A = 100 * p[0] + 10 * p[1] + p[2], B = 100 * p[3] + 10 * p[4] + p[5], v = ask === 'diffMax' ? Math.abs(A - B) : A + B;
        if (best === null || (ask === 'sumMin' ? v < best : v > best)) best = v;
      }
      const d = cards.slice().reverse(), steps = [];
      if (ask === 'sumMax') {
        const A = 100 * d[0] + 10 * d[2] + d[4], B = 100 * d[1] + 10 * d[3] + d[5];
        steps.push('百位上的 1 是 1 个百，最重要；其次是十位', `和最大：最大的 ${d[0]}、${d[1]} 放百位，接着的 ${d[2]}、${d[3]} 放十位，最小的 ${d[4]}、${d[5]} 放个位`, `例如 ${A} + ${B} = ${A + B}（同一位上的两张交换，和不变）`, vAdd(A, B));
      } else if (ask === 'sumMin') {
        const nz = cards.filter((x) => x), h = nz.slice(0, 2), rest = cards.filter((x) => !h.includes(x)), A = 100 * h[0] + 10 * rest[0] + rest[2], B = 100 * h[1] + 10 * rest[1] + rest[3];
        steps.push('和最小：小的数字放高位', `${has0 ? '0 不能放在百位，' : ''}百位放 ${h[0]}、${h[1]}，十位放 ${rest[0]}、${rest[1]}，个位放 ${rest[2]}、${rest[3]}`, `例如 ${A} + ${B} = ${A + B}`, vAdd(A, B));
      } else {
        const left = cards.slice(), take = (x) => left.splice(left.indexOf(x), 1)[0];
        const xh = take(Math.max(...left)), yh = take(Math.min(...left.filter((v) => v))), xt = take(Math.max(...left)), yt = take(Math.min(...left)), xo = take(Math.max(...left)), yo = left[0];
        const A = 100 * xh + 10 * xt + xo, B = 100 * yh + 10 * yt + yo;
        steps.push('差最大：被减数尽量大，减数尽量小，一位一位从高往低定', `百位：被减数放最大的 ${xh}，减数放最小的${has0 ? '（0 不能做百位）' : ''} ${yh}`, `十位：被减数放剩下最大的 ${xt}，减数放剩下最小的 ${yt}；个位：被减数 ${xo}，减数 ${yo}`, `${A} - ${B} = ${A - B}`, vSub(A, B));
      }
      const label = { sumMax: '和最大', sumMin: '和最小', diffMax: '差最大' }[ask];
      steps.push(`答：${label}是 ${best}。`);
      return {
        q: `用 ${r.shuffle(cards).join('、')} 六张数字卡片组成两个三位数，每张卡片都要用上，而且只能用一次。这两个三位数的${label}是多少？`,
        answer: [num(best)],
        steps,
        hint: '先定百位，再定十位，最后定个位',
      };
    },
  },
  {
    id: 'g3a-x-add-misdigit', grade: 3, term: 1, unit: U2, name: '看错某一位求正确结果', process: true,
    tip: '看错一位，这个数就多（少）了几个一、几个十或几个百：加数、被减数多了，结果也多；减数多了，差反而少', level: 2,
    gen(r) {
      const n = r.name(), t = r.int(0, 3);
      const mis = (x) => {
        const [pl, p, w] = r.pick(PLACE), d = digitAt(x, p);
        const d2 = r.until(() => r.int(p === 100 ? 1 : 0, 9), (v) => v !== d);
        return { pl, p, w, d, d2, x2: x + (d2 - d) * p, delta: Math.abs(d2 - d) * p, up: d2 > d };
      };
      const word = (m) => `${m.pl}上的 ${m.d} 看成 ${m.d2}，这个数就${m.up ? '多' : '少'}了 ${Math.abs(m.d2 - m.d)} 个${m.w}，也就是${m.up ? '多' : '少'}了 ${m.delta}`;
      if (t === 0) {
        const [x, y, m] = r.until(() => { const a = r.int(105, 899), b = r.int(105, 899); return [a, b, mis(a)]; }, ([a, b, mm]) => a + b < 1500 && mm.x2 + b < 1600);
        const R = m.x2 + y, ans = x + y;
        return {
          q: `${n}计算两个三位数相加时，把一个加数${m.pl}上的 ${m.d} 看成了 ${m.d2}，算出的和是 ${R}。正确的和是多少？`,
          answer: [num(ans)],
          steps: [word(m), `加数${m.up ? '多' : '少'}了 ${m.delta}，和也就${m.up ? '多' : '少'}了 ${m.delta}`, `正确的和：${R} ${m.up ? '-' : '+'} ${m.delta} = ${ans}`, `答：正确的和是 ${ans}。`],
          hint: '看错的那个数变大了还是变小了？变了多少？',
        };
      }
      if (t === 1 || t === 2) {
        const sub = t === 1;
        const [x, y, m] = r.until(() => { const a = r.int(400, 999), b = r.int(105, 399); return [a, b, mis(sub ? b : a)]; }, ([a, b, mm]) => (sub ? a - mm.x2 > 0 && mm.x2 >= 100 : mm.x2 - b > 0) && a - b > 0);
        const R = sub ? x - m.x2 : m.x2 - y, ans = x - y, down = sub ? m.up : !m.up;
        return {
          q: `${n}计算三位数减三位数时，把${sub ? '减数' : '被减数'}${m.pl}上的 ${m.d} 看成了 ${m.d2}，算出的差是 ${R}。正确的差是多少？`,
          answer: [num(ans)],
          steps: [word(m), sub ? `减数${m.up ? '多' : '少'}了 ${m.delta}，${m.up ? '多减了' : '少减了'} ${m.delta}，差就${m.up ? '少' : '多'}了 ${m.delta}` : `被减数${m.up ? '多' : '少'}了 ${m.delta}，差也${m.up ? '多' : '少'}了 ${m.delta}`, `正确的差：${R} ${down ? '+' : '-'} ${m.delta} = ${ans}`, `答：正确的差是 ${ans}。`, ...(sub ? ['易错：减数看大了，差是变小，不是变大'] : [])],
          hint: '看错的数变了多少？差会怎样变？',
        };
      }
      const [x, y, m1, m2] = r.until(() => { const a = r.int(105, 899), b = r.int(105, 899); return [a, b, mis(a), mis(b)]; }, ([a, b, p1, p2]) => p1.p !== p2.p && a + b < 1500 && p1.x2 + p2.x2 < 1700 && p1.x2 + p2.x2 > 0 && p1.delta !== p2.delta);
      const R = m1.x2 + m2.x2, ans = x + y, net = (m1.up ? m1.delta : -m1.delta) + (m2.up ? m2.delta : -m2.delta);
      return {
        q: `${n}计算两个三位数相加时，把一个加数${m1.pl}上的 ${m1.d} 看成了 ${m1.d2}，又把另一个加数${m2.pl}上的 ${m2.d} 看成了 ${m2.d2}，算出的和是 ${R}。正确的和是多少？`,
        answer: [num(ans)],
        steps: [
          `第一个加数：${word(m1)}`,
          `第二个加数：${word(m2)}`,
          m1.up === m2.up
            ? `合起来，算出的和比正确的${net > 0 ? '多' : '少'}了 ${m1.delta} + ${m2.delta} = ${Math.abs(net)}`
            : `一多一少抵消，算出的和比正确的${net > 0 ? '多' : '少'}了 ${Math.max(m1.delta, m2.delta)} - ${Math.min(m1.delta, m2.delta)} = ${Math.abs(net)}`,
          `正确的和：${R} ${net > 0 ? '-' : '+'} ${Math.abs(net)} = ${ans}`,
          `答：正确的和是 ${ans}。`,
        ],
        hint: '两处看错，分别算出多了还是少了多少',
      };
    },
  },
  {
    id: 'g3a-x-add-budget', grade: 3, term: 1, unit: U2, name: '三项估算再精算', process: true,
    tip: '往大估还不超过就够，往小估都超过了就不够；估完再准确算出相差多少', level: 2,
    gen(r) {
      const ok = r.bool(), H = r.int(6, 10);
      const parts = r.until(() => [r.int(1, H - 2), r.int(1, H - 2)], ([p, q]) => p + q < H).concat([]);
      const Hs = [parts[0], parts[1], H - parts[0] - parts[1]], B = H * 100;
      const xs = Hs.map((h) => (ok ? h * 100 - r.int(3, 40) : h * 100 + r.int(3, 40)));
      const [x, y, z] = xs, tot = x + y + z, diff = Math.abs(B - tot);
      const c = r.pick([
        { q: `妈妈带了 ${B} 元去商场，想买一件 ${x} 元的大衣、一双 ${y} 元的鞋和一个 ${z} 元的包。`, ask: '先估一估，带的钱够吗？', o: ['够', '不够'], cmp: '带的钱和这三样东西的总价', u: '元' },
        { q: `学校礼堂有 ${B} 个座位。三年级有 ${x} 人，四年级有 ${y} 人，五年级有 ${z} 人。`, ask: '先估一估，三个年级的同学一起去礼堂，座位够吗？', o: ['够', '不够'], cmp: '座位数和总人数', u: '' },
        { q: `一辆货车最多能装 ${B} 千克货物，现在要运 ${x} 千克大米、${y} 千克面粉和 ${z} 千克白糖。`, ask: '先估一估，能一次运完吗？', o: ['能', '不能'], cmp: '最多能装的和货物总重', u: '千克' },
        { q: `书架最多能放 ${B} 本书，已经放了 ${x} 本故事书和 ${y} 本科技书，又买来 ${z} 本连环画。`, ask: '先估一估，能全部放下吗？', o: ['能', '不能'], cmp: '书架能放的本数和书的总本数', u: '本' },
      ]);
      const v = ok ? c.o[0] : c.o[1], up = Hs.map((h) => h * 100);
      return {
        q: `${c.q}${c.ask}{0}\n再准确算一算，${c.cmp}相差 {1}${c.u ? ' ' + c.u : ''}。`,
        answer: [pick(c.o, v), num(diff)],
        steps: ok
          ? [`往大了估：${x} < ${up[0]}，${y} < ${up[1]}，${z} < ${up[2]}`, `${up[0]} + ${up[1]} + ${up[2]} = ${B}，实际的总数比 ${B} 还小，所以${v}`, `准确算：${x} + ${y} + ${z} = ${tot}`, `${B} - ${tot} = ${diff}`, `答：${v}，相差 ${diff}。`, '注意：要往大估才能说“够”，往小估或四舍五入估出正好等于限量时，还不能下结论']
          : [`往小了估：${x} > ${up[0]}，${y} > ${up[1]}，${z} > ${up[2]}`, `${up[0]} + ${up[1]} + ${up[2]} = ${B}，实际的总数比 ${B} 还大，所以${v}`, `准确算：${x} + ${y} + ${z} = ${tot}`, `${tot} - ${B} = ${diff}`, `答：${v}，相差 ${diff}。`, '注意：要往小估才能说“不够”，往大估超过了还不能下结论'],
        hint: '每个数看成接近的整百数，是往大估还是往小估？',
      };
    },
  },
  {
    id: 'g3a-x-add-even', grade: 3, term: 1, unit: U2, name: '移多补少', process: true,
    tip: '甲给乙 x 个，甲少 x、乙多 x，两人相差的就变了 2 个 x；要一样多，就给出相差数的一半', level: 2,
    gen(r) {
      const [A, B] = r.names(2);
      const c = r.pick([
        { X: A, Y: B, u: '张', person: true }, { X: '第一个书架', Y: '第二个书架', u: '本' },
        { X: '甲筐', Y: '乙筐', u: '千克' }, { X: '东仓库', Y: '西仓库', u: '袋' }, { X: '一班图书角', Y: '二班图书角', u: '本' },
      ]);
      const mv = (x) => (c.person ? `${c.X}给${c.Y} ${x} ${c.u}` : `从${c.X}拿 ${x} ${c.u}放到${c.Y}`);
      const same = c.person ? '两人' : '两边', t = r.int(0, 4);
      if (t === 0) {
        const x = r.int(12, 150);
        return { q: `${mv(x)}后，${same}同样多。原来${c.X}比${c.Y}多几${c.u}？`, answer: [num(2 * x, { unit: c.u })], steps: [`${c.X}拿出 ${x} ${c.u}，自己少了 ${x}；${c.Y}得到 ${x} ${c.u}，多了 ${x}`, `这样一少一多就一样了，说明原来${c.X}比${c.Y}多 2 个 ${x}`, `${x} × 2 = ${2 * x}（${c.u}）`, `答：原来多 ${2 * x} ${c.u}。`, `易错：以为原来只多 ${x} ${c.u}`], hint: '画两条线段，拿走一段放到另一边' };
      }
      if (t === 1) {
        const [P, Q] = r.until(() => [r.int(150, 950), r.int(105, 800)], ([p, q]) => p - q >= 20 && (p - q) % 2 === 0);
        const d = P - Q;
        return { q: `${c.X}有 ${P} ${c.u}，${c.Y}有 ${Q} ${c.u}。要${c.person ? `${c.X}给${c.Y}` : `从${c.X}拿`}几${c.u}${c.person ? '' : `放到${c.Y}`}，${same}才同样多？`, answer: [num(d / 2, { unit: c.u })], steps: [`先求相差多少：${P} - ${Q} = ${d}（${c.u}）`, `把相差的 ${d} 分成两半，拿出一半给少的那边，${same}就同样多：${d} ÷ 2 = ${d / 2}（${c.u}）`, `检查：${P} - ${d / 2} = ${P - d / 2}，${Q} + ${d / 2} = ${Q + d / 2}，一样多 ✓`, `易错：把相差的 ${d} 全拿过去，结果${c.Y}反而多了`], hint: '相差的数要全部拿过去吗？' };
      }
      if (t === 2) {
        const x = r.int(12, 120), y = r.int(5, 90);
        return { q: `${mv(x)}后，${c.X}还比${c.Y}多 ${y} ${c.u}。原来${c.X}比${c.Y}多几${c.u}？`, answer: [num(2 * x + y, { unit: c.u })], steps: [`${c.X}少了 ${x}，${c.Y}多了 ${x}，两边相差的数缩小了 2 个 ${x}，就是 ${2 * x}`, `现在还多 ${y}，原来多：${2 * x} + ${y} = ${2 * x + y}（${c.u}）`, `答：原来多 ${2 * x + y} ${c.u}。`], hint: '拿走以后，相差的数变小了多少？' };
      }
      if (t === 3) {
        const [x, y] = r.until(() => [r.int(12, 120), r.int(4, 90)], ([a, b]) => b < 2 * a - 2);
        return { q: `${mv(x)}后，${c.Y}反而比${c.X}多 ${y} ${c.u}。原来${c.X}比${c.Y}多几${c.u}？`, answer: [num(2 * x - y, { unit: c.u })], steps: [`${c.X}少了 ${x}，${c.Y}多了 ${x}，两边的差一共变了 2 个 ${x}，就是 ${2 * x}`, `如果原来多 ${2 * x}，拿完正好一样多；现在${c.Y}反而多 ${y}，说明原来多的比 ${2 * x} 少 ${y}`, `${2 * x} - ${y} = ${2 * x - y}（${c.u}）`, `答：原来多 ${2 * x - y} ${c.u}。`], hint: '先想：原来多多少，拿完才会正好一样多？' };
      }
      const [S, x] = r.until(() => [r.int(100, 800) * 2, r.int(12, 200)], ([s, a]) => s / 2 - a >= 30);
      const h = S / 2;
      return { q: `${c.X}和${c.Y}一共有 ${S} ${c.u}。${mv(x)}后，${same}同样多。原来${c.X}和${c.Y}各有多少${c.u}？`, answer: [num(h + x, { unit: c.u, label: c.X }), num(h - x, { unit: c.u, label: c.Y })], steps: [`拿来拿去，总数不变，最后两边一样多，各有 ${S} ÷ 2 = ${h}（${c.u}）`, `${c.X}拿出了 ${x}，原来是 ${h} + ${x} = ${h + x}（${c.u}）`, `${c.Y}得到了 ${x}，原来是 ${h} - ${x} = ${h - x}（${c.u}）`, `检查：${h + x} + ${h - x} = ${S} ✓`], hint: '总数变了吗？最后每边有多少？' };
    },
  },
  {
    id: 'g3a-x-add-parts', grade: 3, term: 1, unit: U2, name: '被减数减数差的和', process: true,
    tip: '被减数 = 减数 + 差，所以被减数、减数、差三个数加起来是 2 个被减数；加法里两个加数和“和”加起来是 2 个和', level: 3,
    gen(r) {
      const t = r.int(0, 3), M = r.int(150, 900), S = 2 * M;
      const why = ['减法里：被减数 = 减数 + 差，比如 9 - 4 = 5，就有 4 + 5 = 9', `所以“减数 + 差”正好等于被减数，三个数加起来就是 2 个被减数：被减数 = ${S} ÷ 2 = ${M}`];
      if (t === 0) return { q: `在一道减法算式里，被减数、减数与差加起来是 ${S}。被减数是多少？`, answer: [num(M)], steps: [...why, `答：被减数是 ${M}。`], hint: '被减数和“减数 + 差”有什么关系？' };
      if (t === 1) {
        const c = r.int(20, M - 20);
        return { q: `在一道减法算式里，被减数、减数与差加起来是 ${S}，差是 ${c}。减数是多少？`, answer: [num(M - c)], steps: [...why, `减数 = 被减数 - 差 = ${M} - ${c} = ${M - c}`, `检查：${M} + ${M - c} + ${c} = ${S} ✓`], hint: '先求被减数' };
      }
      if (t === 2) {
        const d = r.until(() => r.int(6, M - 20), (x) => (M + x) % 2 === 0);
        const s1 = (M + d) / 2, s2 = (M - d) / 2;
        return { q: `在一道减法算式里，被减数、减数与差加起来是 ${S}，减数比差多 ${d}。减数和差各是多少？`, answer: [num(s1, { label: '减数' }), num(s2, { label: '差' })], steps: [...why, `减数 + 差 = ${M}，减数 - 差 = ${d}，这是和差问题`, `差 = (${M} - ${d}) ÷ 2 = ${s2}，减数 = ${s2} + ${d} = ${s1}`, `检查：${M} - ${s1} = ${s2} ✓`], hint: '先求被减数，再用和差问题的方法' };
      }
      const a = r.int(20, M - 20);
      return { q: `在一道加法算式里，两个加数与它们的和加起来是 ${S}，其中一个加数是 ${a}。另一个加数是多少？`, answer: [num(M - a)], steps: ['加法里：两个加数加起来就是和，比如 3 + 4 = 7', `所以“两个加数”加起来和“和”一样大，三个数加起来是 2 个和：和 = ${S} ÷ 2 = ${M}`, `另一个加数 = ${M} - ${a} = ${M - a}`, `检查：${a} + ${M - a} + ${M} = ${S} ✓`], hint: '两个加数加起来是什么？' };
    },
  },
];

// ================= 倍的认识 =================
const TIMES = [
  {
    id: 'g3a-x-times-chain', grade: 3, term: 1, unit: '倍的认识', name: '倍的推理链', process: true,
    tip: '三个量连成一串时，顺着倍数一步步乘，倒着倍数一步步除；甲是乙的 a 倍、乙是丙的 b 倍，甲就是丙的 a × b 倍', level: 2,
    gen(r) {
      const [A, B, C0] = r.names(3);
      const ctx = r.pick([
        { X: A, Y: B, Z: C0, th: '颗星星', act: '折了', ref: '折的星星', u: '颗', all: '三人' },
        { X: A, Y: B, Z: C0, th: '张贴纸', act: '收集了', ref: '的贴纸', u: '张', all: '三人' },
        { X: A, Y: B, Z: C0, th: '本课外书', act: '有', ref: '的课外书', u: '本', all: '三人' },
        { X: '苹果树', Y: '梨树', Z: '桃树', th: '棵', act: '有', ref: '的棵数', u: '棵', all: '三种树' },
        { X: '红气球', Y: '黄气球', Z: '蓝气球', th: '个', act: '有', ref: '的个数', u: '个', all: '三种气球' },
        { X: '故事书', Y: '科技书', Z: '漫画书', th: '本', act: '有', ref: '的本数', u: '本', all: '三种书' },
      ]);
      const t = r.int(0, 3);
      if (t === 0) {
        const z = r.int(3, 12), k1 = r.int(2, 5), k2 = r.int(2, 5), y = z * k1, x = y * k2;
        return {
          q: `${ctx.Z}${ctx.act} ${z} ${ctx.th}，${ctx.Y}${ctx.ref}是${ctx.Z}的 ${k1} 倍，${ctx.X}${ctx.ref}是${ctx.Y}的 ${k2} 倍。${ctx.X}${ctx.act}多少${ctx.u}？`,
          answer: [num(x, { unit: ctx.u })],
          steps: [`先顺着推算出${ctx.Y}：${z} × ${k1} = ${y}（${ctx.u}）`, `再算出${ctx.X}：${y} × ${k2} = ${x}（${ctx.u}）`, `也可以先算倍数：${ctx.X}是${ctx.Z}的 ${k1} × ${k2} = ${k1 * k2} 倍，${z} × ${k1 * k2} = ${x}（${ctx.u}）`, `答：${ctx.X}${ctx.act} ${x} ${ctx.u}。`],
          hint: `先算出${ctx.Y}有多少`,
        };
      }
      if (t === 1) {
        const z = r.int(2, 9), k1 = r.int(2, 5), k2 = r.int(2, 5), y = z * k1, x = y * k2;
        return {
          q: `${ctx.X}${ctx.act} ${x} ${ctx.th}，${ctx.X}${ctx.ref}是${ctx.Y}的 ${k2} 倍，${ctx.Y}${ctx.ref}是${ctx.Z}的 ${k1} 倍。${ctx.Z}${ctx.act}多少${ctx.u}？`,
          answer: [num(z, { unit: ctx.u })],
          steps: [`倒着一步步推：先由${ctx.X}求${ctx.Y}，${x} ÷ ${k2} = ${y}（${ctx.u}）`, `再由${ctx.Y}求${ctx.Z}：${y} ÷ ${k1} = ${z}（${ctx.u}）`, `检查：${z} × ${k1} = ${y}，${y} × ${k2} = ${x} ✓`, `答：${ctx.Z}${ctx.act} ${z} ${ctx.u}。`],
          hint: `从已知的${ctx.X}倒着推出${ctx.Y}`,
        };
      }
      if (t === 2) {
        const y = r.int(3, 12), [k1, k2] = r.sample([2, 3, 4, 5, 6, 7], 2), x = y * k1, z = y * k2;
        return {
          q: `${ctx.X}${ctx.act} ${x} ${ctx.th}，${ctx.X}${ctx.ref}是${ctx.Y}的 ${k1} 倍，${ctx.Z}${ctx.ref}是${ctx.Y}的 ${k2} 倍。${ctx.Z}${ctx.act}多少${ctx.u}？`,
          answer: [num(z, { unit: ctx.u })],
          steps: [`${ctx.Y}是中间的桥梁，先由${ctx.X}求出${ctx.Y}：${x} ÷ ${k1} = ${y}（${ctx.u}）`, `再由${ctx.Y}求出${ctx.Z}：${y} × ${k2} = ${z}（${ctx.u}）`, `答：${ctx.Z}${ctx.act} ${z} ${ctx.u}。`, `易错：不能直接用 ${x} 乘或除以 ${k2}，要先把共同的标准“${ctx.Y}”算出来`],
          hint: `${ctx.X}和${ctx.Z}都是拿谁作标准的？先算出它`,
        };
      }
      const z = r.int(2, 9), k1 = r.int(2, 4), k2 = r.int(2, 4), y = z * k1, x = y * k2, tot = x + y + z;
      return {
        q: `${ctx.Z}${ctx.act} ${z} ${ctx.th}，${ctx.Y}${ctx.ref}是${ctx.Z}的 ${k1} 倍，${ctx.X}${ctx.ref}是${ctx.Y}的 ${k2} 倍。\n${ctx.X}${ctx.ref}是${ctx.Z}的 {0} 倍，${ctx.all}一共有 {1} ${ctx.u}。`,
        answer: [num(k1 * k2), num(tot)],
        steps: [`把${ctx.Z}看作 1 份，${ctx.Y}是 ${k1} 份，${ctx.X}是 ${k1} × ${k2} = ${k1 * k2} 份，所以${ctx.X}是${ctx.Z}的 ${k1 * k2} 倍`, `${ctx.Y}有 ${z} × ${k1} = ${y}（${ctx.u}），${ctx.X}有 ${y} × ${k2} = ${x}（${ctx.u}）`, `${ctx.all}一共：${z} + ${y} + ${x} = ${tot}（${ctx.u}）`, `易错：算倍数时是 ${k1} × ${k2} = ${k1 * k2}，不是 ${k1} + ${k2}`],
        hint: `把${ctx.Z}看作 1 份，${ctx.X}有这样的几份？`,
      };
    },
  },
  {
    id: 'g3a-x-times-adjust', grade: 3, term: 1, unit: '倍的认识', name: '增减几个正好成整数倍', process: true,
    tip: '先看谁的数量不变，按它的数量算出另一个的目标数，再和原来的数相减', level: 2,
    gen(r) {
      const ctx = r.pick([
        { at: '盒子里', X: '红球', Y: '黄球', u: '个' }, { at: '果篮里', X: '苹果', Y: '梨', u: '个' },
        { at: '书架上', X: '故事书', Y: '连环画', u: '本' }, { at: '草地上', X: '白兔', Y: '灰兔', u: '只' },
        { at: '花坛里', X: '红花', Y: '黄花', u: '朵' }, { at: '袋子里', X: '贴纸', Y: '书签', u: '张' },
      ]);
      const t = r.int(0, 3);
      if (t === 0 || t === 1) {
        const B = r.int(4, 12), k = r.int(3, 8), target = B * k, d = r.int(1, B - 1);
        const add = t === 0, A = add ? target - d : target + d;
        return {
          q: `${ctx.at}有 ${A} ${ctx.u}${ctx.X}和 ${B} ${ctx.u}${ctx.Y}。如果${ctx.Y}的数量不变，${ctx.X}要${add ? '增加' : '减少'}多少${ctx.u}，${ctx.X}的数量才正好是${ctx.Y}的 ${k} 倍？`,
          answer: [num(d, { unit: ctx.u })],
          steps: [`${ctx.Y}不变，还是 ${B} ${ctx.u}`, `要使${ctx.X}是${ctx.Y}的 ${k} 倍，${ctx.X}应该是：${B} × ${k} = ${target}（${ctx.u}）`, add ? `现在只有 ${A} ${ctx.u}，要增加：${target} - ${A} = ${d}（${ctx.u}）` : `现在有 ${A} ${ctx.u}，要减少：${A} - ${target} = ${d}（${ctx.u}）`, `检查：${add ? `${A} + ${d}` : `${A} - ${d}`} = ${target}，${target} ÷ ${B} = ${k} ✓`],
          hint: `${ctx.Y}不变时，${ctx.X}目标是多少？`,
        };
      }
      const k = r.int(3, 8), targetB = r.int(4, 12), A = targetB * k, add = t === 2;
      const d = add ? r.int(1, targetB - 2) : r.int(1, Math.min(8, A - targetB - 1));
      const B = add ? targetB - d : targetB + d;
      return {
        q: `${ctx.at}有 ${A} ${ctx.u}${ctx.X}和 ${B} ${ctx.u}${ctx.Y}。如果${ctx.X}的数量不变，${ctx.Y}要${add ? '增加' : '减少'}多少${ctx.u}，${ctx.X}的数量才正好是${ctx.Y}的 ${k} 倍？`,
        answer: [num(d, { unit: ctx.u })],
        steps: [`${ctx.X}不变，还是 ${A} ${ctx.u}`, `要使 ${A} 是${ctx.Y}的 ${k} 倍，${ctx.Y}应该是：${A} ÷ ${k} = ${targetB}（${ctx.u}）`, add ? `现在${ctx.Y}只有 ${B} ${ctx.u}，要增加：${targetB} - ${B} = ${d}（${ctx.u}）` : `现在${ctx.Y}有 ${B} ${ctx.u}，要减少：${B} - ${targetB} = ${d}（${ctx.u}）`, `检查：${A} ÷ ${targetB} = ${k} ✓`],
        hint: `${ctx.X}不变，${A} 是几的 ${k} 倍？`,
      };
    },
  },
  {
    id: 'g3a-x-times-moreless', grade: 3, term: 1, unit: '倍的认识', name: '几倍多几与几倍少几', process: true,
    tip: '正着求先乘后加（减）；倒着求“1 倍量”时，多几就先减掉，少几就先补上，再除以倍数', level: 2,
    gen(r) {
      const [A, B] = r.names(2);
      const ctx = r.pick([
        { X: A, Y: B, u: '本', th: '故事书', v: '有' },
        { X: A, Y: B, u: '张', th: '画片', v: '收集了' },
        { X: '足球', Y: '跳绳', u: '元', th: '', v: '每个', price: true },
        { X: '科技书', Y: '漫画书', u: '本', th: '', v: '有' },
        { X: '公鸡', Y: '母鸡', u: '只', th: '', v: '有' },
        { X: '大客车', Y: '小轿车', u: '辆', th: '', v: '有' },
      ]);
      const t = r.int(0, 3), k = r.int(2, 6), more = r.bool();
      const b = r.int(6, 28), e = r.int(2, Math.min(18, b - 2));
      const a = more ? b * k + e : b * k - e;
      const rel = `${ctx.X}比${ctx.Y}的 ${k} 倍${more ? '多' : '少'} ${e} ${ctx.u}`;
      const sayY = ctx.price ? `一根${ctx.Y} ${b} 元` : `${ctx.Y}${ctx.v} ${b} ${ctx.u}${ctx.th}`;
      const sayX = ctx.price ? `一个${ctx.X} ${a} 元` : `${ctx.X}${ctx.v} ${a} ${ctx.u}${ctx.th}`;
      if (t === 0 || t === 1) {
        const askSum = t === 0, ans = askSum ? a + b : a - b;
        return {
          q: `${sayY}，${rel}。${askSum ? `${ctx.X}和${ctx.Y}一共多少${ctx.u}？` : `${ctx.X}比${ctx.Y}多多少${ctx.u}？`}`,
          answer: [num(ans, { unit: ctx.u })],
          steps: [`先求${ctx.X}：${ctx.Y}的 ${k} 倍是 ${b} × ${k} = ${b * k}（${ctx.u}）`, `${more ? '多' : '少'} ${e} ${ctx.u}：${b * k} ${more ? '+' : '-'} ${e} = ${a}（${ctx.u}）`, askSum ? `一共：${a} + ${b} = ${ans}（${ctx.u}）` : `${ctx.X}比${ctx.Y}多：${a} - ${b} = ${ans}（${ctx.u}）`, `答：${askSum ? '一共' : '多'} ${ans} ${ctx.u}。`],
          hint: `先算出${ctx.X}是多少`,
        };
      }
      const isMore = t === 2, A2 = isMore ? b * k + e : b * k - e;
      const sayX2 = ctx.price ? `一个${ctx.X} ${A2} 元` : `${ctx.X}${ctx.v} ${A2} ${ctx.u}${ctx.th}`;
      return {
        q: `${sayX2}，${ctx.X}比${ctx.Y}的 ${k} 倍${isMore ? '多' : '少'} ${e} ${ctx.u}。${ctx.Y}是多少${ctx.u}？`,
        answer: [num(b, { unit: ctx.u })],
        steps: [isMore ? `${ctx.X}比${ctx.Y}的 ${k} 倍多 ${e}，先把多出来的 ${e} 减掉，就正好是 ${k} 倍：${A2} - ${e} = ${b * k}（${ctx.u}）` : `${ctx.X}比${ctx.Y}的 ${k} 倍少 ${e}，先把少了的 ${e} 补上，就正好是 ${k} 倍：${A2} + ${e} = ${b * k}（${ctx.u}）`, `再除以 ${k} 求${ctx.Y}：${b * k} ÷ ${k} = ${b}（${ctx.u}）`, `检查：${b} × ${k} ${isMore ? '+' : '-'} ${e} = ${A2} ✓`, `易错：倒着求时“多几”要先减，“少几”要先加，别和正着求弄反`],
        hint: `先算出${ctx.Y}的 ${k} 倍正好是多少`,
      };
    },
  },
  {
    id: 'g3a-x-times-sumdiff', grade: 3, term: 1, unit: '倍的认识', name: '和倍与差倍进阶', process: true,
    tip: '把小的看作 1 份：多几就先减掉、少几就先补上，变成整倍数后再除以份数和（或份数差）', level: 3,
    gen(r) {
      const [A, B] = r.names(2);
      const ctx = r.pick([
        { X: A, Y: B, u: '本', th: '书', ref: '的书' }, { X: A, Y: B, u: '张', th: '邮票', ref: '的邮票' },
        { X: '甲筐', Y: '乙筐', u: '千克', th: '苹果', ref: '的苹果' }, { X: '故事书', Y: '科技书', u: '本', th: '', ref: '的本数' },
        { X: '白兔', Y: '灰兔', u: '只', th: '', ref: '的只数' }, { X: '一班', Y: '二班', u: '棵', th: '树', ref: '植的树' },
      ]);
      const t = r.int(0, 3), k = r.int(2, 6), s = r.int(5, 22);
      if (t === 0) {
        const big = s * k, D = big - s;
        return {
          q: `${ctx.X}${ctx.ref}是${ctx.Y}的 ${k} 倍，且${ctx.X}比${ctx.Y}多 ${D} ${ctx.u}${ctx.th}。${ctx.X}和${ctx.Y}各有多少${ctx.u}？`,
          fig: fig.bars([{ label: ctx.Y, units: 1, text: '?' }, { label: ctx.X, units: k, text: '?' }]),
          answer: [num(big, { unit: ctx.u, label: ctx.X }), num(s, { unit: ctx.u, label: ctx.Y })],
          steps: [`把${ctx.Y}看作 1 份，${ctx.X}是 ${k} 份，${ctx.X}比${ctx.Y}多 ${k} - 1 = ${k - 1}（份）`, `多的 ${D} ${ctx.u}正好是 ${k - 1} 份，1 份（${ctx.Y}）：${D} ÷ ${k - 1} = ${s}（${ctx.u}）`, `${ctx.X}：${s} × ${k} = ${big}（${ctx.u}）`, `检查：${big} - ${s} = ${D} ✓`],
          hint: `${ctx.X}比${ctx.Y}多几份？`,
        };
      }
      const e = r.int(2, Math.min(16, s - 1));
      if (t === 1) {
        const big = s * k + e, T = big + s;
        return {
          q: `${ctx.X}和${ctx.Y}一共有 ${T} ${ctx.u}${ctx.th}，${ctx.X}比${ctx.Y}的 ${k} 倍多 ${e} ${ctx.u}。${ctx.X}和${ctx.Y}各有多少${ctx.u}？`,
          fig: fig.bars([{ label: ctx.Y, units: 1, text: '?' }, { label: ctx.X, units: k, extra: 0.5, extraText: `多${e}${ctx.u}`, text: '?' }]),
          answer: [num(big, { unit: ctx.u, label: ctx.X }), num(s, { unit: ctx.u, label: ctx.Y })],
          steps: [`把${ctx.Y}看作 1 份，把${ctx.X}多出的 ${e} ${ctx.u}先拿走，总数变成 ${T} - ${e} = ${T - e}（${ctx.u}）`, `这时${ctx.X}正好是 ${k} 份，合起来是 ${k} + 1 = ${k + 1}（份）`, `1 份（${ctx.Y}）：${T - e} ÷ ${k + 1} = ${s}（${ctx.u}）`, `${ctx.X}：${s} × ${k} + ${e} = ${big}（${ctx.u}）`, `检查：${big} + ${s} = ${T} ✓`],
          hint: `把多出来的 ${e} 先去掉，一共是几份？`,
        };
      }
      if (t === 2) {
        const big = s * k - e, T = big + s;
        return {
          q: `${ctx.X}和${ctx.Y}一共有 ${T} ${ctx.u}${ctx.th}，${ctx.X}比${ctx.Y}的 ${k} 倍少 ${e} ${ctx.u}。${ctx.X}和${ctx.Y}各有多少${ctx.u}？`,
          answer: [num(big, { unit: ctx.u, label: ctx.X }), num(s, { unit: ctx.u, label: ctx.Y })],
          steps: [`把${ctx.Y}看作 1 份，如果给${ctx.X}补上 ${e} ${ctx.u}，总数变成 ${T} + ${e} = ${T + e}（${ctx.u}）`, `补上后${ctx.X}正好是 ${k} 份，合起来是 ${k} + 1 = ${k + 1}（份）`, `1 份（${ctx.Y}）：${T + e} ÷ ${k + 1} = ${s}（${ctx.u}）`, `${ctx.X}：${s} × ${k} - ${e} = ${big}（${ctx.u}）`, `检查：${big} + ${s} = ${T} ✓`],
          hint: `把少了的 ${e} 补上，总数变成多少？一共是几份？`,
        };
      }
      const big = s * k + e, D = big - s;
      return {
        q: `${ctx.X}${ctx.ref}比${ctx.Y}的 ${k} 倍多 ${e} ${ctx.u}，而且${ctx.X}比${ctx.Y}多 ${D} ${ctx.u}。${ctx.X}和${ctx.Y}各有多少${ctx.u}？`,
        fig: fig.bars([{ label: ctx.Y, units: 1, text: '?' }, { label: ctx.X, units: k, extra: 0.5, extraText: `多${e}${ctx.u}`, text: '?' }]),
        answer: [num(big, { unit: ctx.u, label: ctx.X }), num(s, { unit: ctx.u, label: ctx.Y })],
        steps: [`把${ctx.Y}看作 1 份，如果把${ctx.X}多出的 ${e} ${ctx.u}去掉，${ctx.X}就正好是 ${k} 份`, `去掉后，${ctx.X}还比${ctx.Y}多：${D} - ${e} = ${D - e}（${ctx.u}），正好是 ${k} - 1 = ${k - 1}（份）`, `1 份（${ctx.Y}）：${D - e} ÷ ${k - 1} = ${s}（${ctx.u}）`, `${ctx.X}：${s} × ${k} + ${e} = ${big}（${ctx.u}）`, `检查：${big} - ${s} = ${D} ✓`],
        hint: `把多出来的 ${e} 去掉后，${ctx.X}还比${ctx.Y}多多少？对应几份？`,
      };
    },
  },
  {
    id: 'g3a-x-times-hidden', grade: 3, term: 1, unit: '倍的认识', name: '隐藏倍数条件的应用题', process: true,
    tip: '找出藏在题里的条件：年龄一起长、给来给去总数不变、大盒换成几个小盒、对折一次翻一倍', level: 3,
    gen(r) {
      const [A, B] = r.names(2), t = r.int(0, 3);
      if (t === 0) {
        const past = r.bool(), par = r.pick(['妈妈', '爸爸']);
        const [c, y, k] = r.until(
          () => [r.int(7, 13), r.int(2, 5), r.int(3, 6)],
          ([c0, y0, k0]) => { const c1 = past ? c0 - y0 : c0 + y0; const p0 = past ? c1 * k0 + y0 : c1 * k0 - y0; return c1 >= 4 && p0 >= 28 && p0 <= 50 && p0 - c0 >= 22; },
        );
        const c1 = past ? c - y : c + y, p1 = c1 * k, p0 = past ? p1 + y : p1 - y;
        return {
          q: `今年${A} ${c} 岁。${y} 年${past ? '前' : '后'}，${par}的年龄正好是${A}的 ${k} 倍。今年${par}多少岁？`,
          answer: [num(p0, { unit: '岁' })],
          steps: [`先算 ${y} 年${past ? '前' : '后'}${A}的年龄：${c} ${past ? '-' : '+'} ${y} = ${c1}（岁）`, `那时${par}是${A}的 ${k} 倍：${c1} × ${k} = ${p1}（岁）`, `推回今年，${par}的年龄也要${past ? '加' : '减'} ${y} 岁：${p1} ${past ? '+' : '-'} ${y} = ${p0}（岁）`, `答：今年${par} ${p0} 岁。`, `易错：忘了把${par}的年龄也从 ${y} 年${past ? '前' : '后'}推回今年`],
          hint: `${y} 年${past ? '前' : '后'}${A}几岁？那时${par}几岁？`,
        };
      }
      if (t === 1) {
        const [k, s, g] = r.until(() => [r.int(2, 5), r.int(6, 22), r.int(3, 18)], ([k0, s0, g0]) => k0 * s0 - g0 >= 5 && k0 * s0 - g0 !== s0 + g0);
        const a = k * s - g, b = s + g, T = a + b;
        const c = r.pick([{ X: A, Y: B, u: '张', th: '贴纸', act: `${B}要给${A}多少张` }, { X: '甲书架', Y: '乙书架', u: '本', th: '书', act: '要从乙书架拿多少本放到甲书架' }, { X: '第一筐', Y: '第二筐', u: '个', th: '苹果', act: '要从第二筐拿多少个放到第一筐' }]);
        return {
          q: `${c.X}有 ${a} ${c.u}${c.th}，${c.Y}有 ${b} ${c.u}${c.th}。${c.act}，${c.X}的数量才正好是${c.Y}的 ${k} 倍？`,
          answer: [num(g, { unit: c.u })],
          steps: [`不管怎么拿，两边的总数不变：${a} + ${b} = ${T}（${c.u}）`, `后来${c.X}是${c.Y}的 ${k} 倍，总数就是 ${k} + 1 = ${k + 1}（份）`, `后来${c.Y}有（1 份）：${T} ÷ ${k + 1} = ${s}（${c.u}）`, `${c.Y}原来有 ${b} ${c.u}，需要拿出：${b} - ${s} = ${g}（${c.u}）`, `检查：拿完后${c.X}有 ${a + g}，${c.Y}有 ${s}，${a + g} ÷ ${s} = ${k} ✓`],
          hint: '拿来拿去，总数变了吗？按和倍先算出后来少的那边有多少',
        };
      }
      if (t === 2) {
        const [k, p, q] = r.until(() => [r.int(2, 4), r.int(1, 3), r.int(1, 5)], ([k0, p0, q0]) => p0 * k0 + q0 >= 4 && p0 * k0 + q0 <= 9);
        const s = r.int(4, 18), units = p * k + q, T = units * s;
        const c = r.pick([{ big: '大盒', sm: '小盒', th: '支铅笔', u: '支' }, { big: '大箱', sm: '小箱', th: '千克橘子', u: '千克' }, { big: '大袋', sm: '小袋', th: '颗糖', u: '颗' }, { big: '大桶', sm: '小桶', th: '千克油', u: '千克' }]);
        return {
          q: `1 个${c.big}能装的是 1 个${c.sm}的 ${k} 倍。把 ${T} ${c.th}正好装满 ${p} 个${c.big}和 ${q} 个${c.sm}。1 个${c.sm}和 1 个${c.big}各装多少${c.u}？`,
          answer: [num(s, { unit: c.u, label: c.sm }), num(s * k, { unit: c.u, label: c.big })],
          steps: [`1 个${c.big} = ${k} 个${c.sm}，把 ${p} 个${c.big}全换成${c.sm}：${p} × ${k} = ${p * k}（个）`, `加上原来的 ${q} 个${c.sm}，一共相当于 ${p * k} + ${q} = ${units} 个${c.sm}`, `1 个${c.sm}装：${T} ÷ ${units} = ${s}（${c.u}）`, `1 个${c.big}装：${s} × ${k} = ${s * k}（${c.u}）`, `检查：${p} × ${s * k} + ${q} × ${s} = ${T} ✓`],
          hint: `把 ${p} 个${c.big}都换成${c.sm}，一共相当于几个${c.sm}？`,
        };
      }
      const n = r.pick([2, 3]), mult = 2 ** n, L = r.int(8, 25), orig = L * mult;
      if (r.bool()) {
        const used = r.int(12, orig - 10), rem = orig - used;
        return {
          q: `一根彩带对折 ${n} 次后，量得长 ${L} 厘米。展开后包装礼盒用去了 ${used} 厘米，还剩多少厘米？`,
          answer: [num(rem, { unit: '厘米' })],
          steps: [`对折 1 次变成 2 段，对折 2 次变成 4 段${n === 3 ? '，对折 3 次变成 8 段（每次翻倍，不是 6 段）' : ''}`, `彩带原长：${L} × ${mult} = ${orig}（厘米）`, `用去 ${used} 厘米后还剩：${orig} - ${used} = ${rem}（厘米）`, `答：还剩 ${rem} 厘米。`],
          hint: `对折 ${n} 次，原来的长度是现在的几倍？`,
        };
      }
      const m = r.pick(n === 2 ? [1, 3] : [3, 5, 7]);
      return {
        q: `一根长 ${orig} 厘米的绳子，对折 ${n} 次后沿所有折痕剪开，取出其中的 ${m} 段。这 ${m} 段一共长多少厘米？`,
        answer: [num(L * m, { unit: '厘米' })],
        steps: [`对折 ${n} 次沿折痕剪开，绳子被平均分成 ${mult} 段（2${n === 3 ? ' × 2 × 2 = 8' : ' × 2 = 4'} 段）`, `每段长：${orig} ÷ ${mult} = ${L}（厘米）`, `取出 ${m} 段一共长：${L} × ${m} = ${L * m}（厘米）`, `答：这 ${m} 段一共长 ${L * m} 厘米。`],
        hint: `对折 ${n} 次剪开后，平均分成了几段？`,
      };
    },
  },
];

// ================= 多位数乘一位数 =================
const tailZ = (n) => { let c = 0; while (n > 0 && n % 10 === 0) { c++; n /= 10; } return c; };
const MUL = [
  {
    id: 'g3a-x-mul-digits', grade: 3, term: 1, unit: '多位数乘一位数', name: '积的位数：□里填几', level: 2,
    tip: '三位数小于 1000，四位数大于或等于 1000；从临界值试一试，别漏算进位',
    gen(r) {
      const sh = r.int(0, 3), wantBig = r.bool();
      const bound = sh === 3 ? 100 : 1000, smallName = sh === 3 ? '两位数' : '三位数', bigName = sh === 3 ? '三位数' : '四位数';
      const g = r.until(() => {
        if (sh === 0) {
          const ab = r.int(12, 98), d = r.int(2, 9);
          return { expr: `□${ab} × ${d}`, ds: [1, 2, 3, 4, 5, 6, 7, 8, 9], prod: (x) => (x * 100 + ab) * d, show: (x) => `${x * 100 + ab} × ${d}` };
        }
        if (sh === 1) {
          const a = r.int(1, 4), b = r.int(1, 9), d = r.int(2, 9);
          return { expr: `${a}□${b} × ${d}`, ds: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], prod: (x) => (a * 100 + x * 10 + b) * d, show: (x) => `${a * 100 + x * 10 + b} × ${d}` };
        }
        if (sh === 2) {
          const abc = r.int(115, 498);
          return { expr: `${abc} × □`, ds: [1, 2, 3, 4, 5, 6, 7, 8, 9], prod: (x) => abc * x, show: (x) => `${abc} × ${x}` };
        }
        const a = r.int(1, 9), d = r.int(2, 9);
        return { expr: `□${a} × ${d}`, ds: [1, 2, 3, 4, 5, 6, 7, 8, 9], prod: (x) => (x * 10 + a) * d, show: (x) => `${x * 10 + a} × ${d}` };
      }, (o) => {
        const ok = o.ds.filter((x) => (wantBig ? o.prod(x) >= bound : o.prod(x) < bound));
        return ok.length >= 1 && ok.length < o.ds.length;
      });
      const good = g.ds.filter((x) => (wantBig ? g.prod(x) >= bound : g.prod(x) < bound));
      const ans = wantBig ? Math.min(...good) : Math.max(...good);
      const nb = wantBig ? ans - 1 : ans + 1;
      const goal = wantBig ? bigName : smallName, ask = wantBig ? '最小' : '最大';
      return {
        q: `要使 ${g.expr} 的积是${goal}，□ 里${ask}能填 {0}`,
        answer: [num(ans)],
        steps: [
          `积是${goal}，就是积${wantBig ? `大于或等于 ${bound}` : `小于 ${bound}`}`,
          `试一试临界的数字：□ 填 ${ans} 时，${g.show(ans)} = ${g.prod(ans)}，是${goal} ✓`,
          `□ 填 ${nb} 时，${g.show(nb)} = ${g.prod(nb)}，是${wantBig ? smallName : bigName} ✗`,
          `所以 □ 里${ask}能填 ${ans}。`,
        ],
        hint: `积是${goal}，说明积要比 ${bound} ${wantBig ? '大（或相等）' : '小'}`,
      };
    },
  },
  {
    id: 'g3a-x-mul-zeros', grade: 3, term: 1, unit: '多位数乘一位数', name: '积末尾 0 的个数推理', level: 2,
    tip: '不仅要数因数末尾原来的 0，还要看 0 前面的数相乘会不会新凑出 0（如 5×2、25×4、125×8）',
    gen(r) {
      const t = r.int(0, 2);
      if (t === 0) {
        const sub = r.int(0, 2);
        const g = r.until(() => {
          let expr, ds, prod, show;
          if (sub === 0) {
            const base = r.pick([150, 250, 350, 450, 550, 650, 750, 850, 125, 225, 375, 120, 140, 160, 180, 240, 260, 280, 320, 340, 360, 380, 420, 480]);
            expr = `${base} × □`; ds = [1, 2, 3, 4, 5, 6, 7, 8, 9]; prod = (x) => base * x; show = (x) => `${base} × ${x}`;
          } else if (sub === 1) {
            const a = r.int(1, 8), d = r.pick([2, 4, 5, 6, 8]);
            expr = `${a}□0 × ${d}`; ds = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]; prod = (x) => (a * 100 + x * 10) * d; show = (x) => `${a * 100 + x * 10} × ${d}`;
          } else {
            const a = r.int(1, 8), d = r.pick([2, 4, 5, 6, 8]);
            expr = `${a}□ × ${d}`; ds = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]; prod = (x) => (a * 10 + x) * d; show = (x) => `${a * 10 + x} × ${d}`;
          }
          const z = r.pick([2, 3, 2, 1]);
          const good = ds.filter((x) => tailZ(prod(x)) === z);
          return { expr, ds, prod, show, z, good };
        }, (o) => o.good.length >= 1 && o.good.length < o.ds.length && o.z >= 1);
        const uniq = g.good.length === 1, isMax = r.bool();
        const ans = uniq ? g.good[0] : isMax ? Math.max(...g.good) : Math.min(...g.good);
        const askText = uniq ? `□ 里只能填 {0}` : `□ 里${isMax ? '最大' : '最小'}能填 {0}`;
        const listStr = g.good.map((x) => `${x}（${g.show(x)} = ${g.prod(x)}）`).join('，');
        return {
          q: `要使 ${g.expr} 的积的末尾恰好有 ${g.z} 个 0，${askText}（□ 是 ${sub === 0 ? '1～9' : '0～9'} 中的一位数）。`,
          answer: [num(ans)],
          steps: [
            `把 □ 里的数字逐个试一试，数清楚积的末尾有几个 0`,
            `能使积末尾恰好有 ${g.z} 个 0 的有：${listStr}`,
            uniq ? `只有 ${ans} 符合条件，所以填 ${ans}。` : `其中${isMax ? '最大' : '最小'}的是 ${ans}，所以填 ${ans}。`,
            '易错：“恰好有”的意思是不能少，也不能多（比如 1000 末尾有 3 个 0，不是 2 个 0）',
          ],
          hint: '5 乘双数会多出 0，25 × 4 会多出两个 0，试着算一算',
        };
      }
      if (t === 1) {
        const wantMax = r.bool();
        const pool = [
          [125, 8], [250, 4], [500, 2], [250, 8], [750, 4], [500, 6], [500, 8],
          [150, 2], [150, 4], [150, 6], [250, 2], [350, 4], [450, 2], [120, 5], [140, 5], [160, 5], [180, 5], [240, 5], [300, 3], [400, 2], [200, 4], [600, 3], [25, 4], [75, 4], [50, 4],
          [150, 3], [250, 3], [320, 4], [410, 2], [120, 4], [180, 3], [230, 3], [340, 2], [105, 2], [205, 4], [125, 4],
          [105, 3], [204, 3], [307, 2], [108, 4], [209, 3],
        ];
        const items = r.until(
          () => r.sample(pool, 4).map(([a, d]) => ({ s: `${a} × ${d}`, a, d, p: a * d, z: tailZ(a * d), az: tailZ(a) })),
          (arr) => {
            const zs = arr.map((x) => x.z), tgt = wantMax ? Math.max(...zs) : Math.min(...zs);
            if (zs.filter((v) => v === tgt).length !== 1) return false;
            const win = arr.find((x) => x.z === tgt);
            return arr.some((x) => x !== win && x.z !== x.az);
          },
        );
        const tgt = wantMax ? Math.max(...items.map((x) => x.z)) : Math.min(...items.map((x) => x.z));
        const win = items.find((x) => x.z === tgt);
        return {
          q: `下面四个算式中，积的末尾 0 的个数最${wantMax ? '多' : '少'}的是 {0}`,
          answer: [pick(items.map((x) => x.s), win.s)],
          steps: [
            '不能只看因数末尾有几个 0，要先算出每个算式的积再数',
            ...items.map((x) => `${x.s} = ${x.p}，末尾有 ${x.z} 个 0`),
            `比一比，${win.s} 积的末尾有 ${win.z} 个 0，最${wantMax ? '多' : '少'}。`,
          ],
          hint: '先算出每个算式的结果，再数末尾的 0',
        };
      }
      const [a, b, c, pairTxt] = r.pick([
        [25, r.pick([3, 7, 9, 11, 13]), 4, '25 × 4 = 100'],
        [25, r.pick([3, 7, 9, 11]), 8, '25 × 8 = 200'],
        [125, r.pick([3, 5, 7, 9]), 8, '125 × 8 = 1000'],
        [125, r.pick([3, 7, 9]), 4, '125 × 4 = 500'],
        [50, r.pick([3, 7, 9, 11, 13]), 2, '50 × 2 = 100'],
        [50, r.pick([3, 7, 9]), 4, '50 × 4 = 200'],
        [20, r.pick([3, 7, 9, 13, 17]), 5, '20 × 5 = 100'],
        [15, r.pick([3, 7, 9]), 4, '15 × 4 = 60'],
        [15, r.pick([2, 4, 6, 8]), 5, '2、4、6、8 乘 5 凑整十'],
        [5, r.pick([7, 9, 11, 13, 17, 19]), 2, '5 × 2 = 10'],
        [35, r.pick([3, 7, 9]), 2, '35 × 2 = 70'],
        [45, r.pick([3, 7]), 2, '45 × 2 = 90'],
      ]);
      const ord = r.shuffle([a, b, c]), prod = a * b * c, z = tailZ(prod);
      return {
        q: `${ord.join(' × ')} 的积的末尾有 {0} 个 0`,
        answer: [num(z)],
        steps: [
          `先找能凑成整十、整百、整千的好朋友：${pairTxt}`,
          `算出总积：${ord.join(' × ')} = ${prod}`,
          `${prod} 的末尾有 ${z} 个 0，所以填 ${z}。`,
        ],
        hint: '把容易凑成 10、100、1000 的两个数先乘在一起',
      };
    },
  },
  {
    id: 'g3a-x-mul-wrong', grade: 3, term: 1, unit: '多位数乘一位数', name: '看错因数求正确的积', process: true,
    tip: '先按看错的算式倒推出原来的因数（或算清积多算、少算了多少），再算正确的积', level: 2,
    gen(r) {
      const n = r.name(), t = r.int(0, 3);
      if (t === 0) {
        const [d, d2] = r.sample([2, 3, 4, 5, 6, 7, 8, 9], 2);
        const a = r.int(14, 195), wrong = a * d2, right = a * d;
        return {
          q: `${n}算一道乘法题时，把一位数因数 ${d} 看成了 ${d2}，算出的积是 ${wrong}。正确的积是多少？`,
          answer: [num(right)],
          steps: [
            `另一个因数没有看错，先倒推出来：${wrong} ÷ ${d2} = ${a}`,
            `再按正确的因数相乘：${a} × ${d} = ${right}`,
            vMul(a, d),
            `答：正确的积是 ${right}。`,
          ],
          hint: '先用错的积除以看错的数，求出另一个因数',
        };
      }
      if (t === 1) {
        const [d, d2] = r.sample([2, 3, 4, 5, 6, 7, 8, 9], 2);
        const a = r.int(15, 220), diff = Math.abs(d2 - d) * a, right = a * d, more = d2 > d, gap = Math.abs(d2 - d);
        return {
          q: `${n}算一个数乘 ${d} 时，把 ${d} 看成了 ${d2}，结果算出的积比正确的积${more ? '多' : '少'}了 ${diff}。正确的积是多少？`,
          answer: [num(right)],
          steps: [
            `把 ${d} 看成 ${d2}，相当于${more ? '多' : '少'}乘了 ${gap} 个原来的数`,
            `${gap} 个原来的数是 ${diff}，所以原来的数是：${diff} ÷ ${gap} = ${a}`,
            `正确的积：${a} × ${d} = ${right}`,
            vMul(a, d),
            `答：正确的积是 ${right}。`,
          ],
          hint: `把 ${d} 看成 ${d2}，结果多（或少）了几个原来的数？`,
        };
      }
      if (t === 2) {
        const [pl, p, w] = r.pick(PLACE);
        const [a, d, dOld, dNew] = r.until(() => {
          const x = r.int(105, 899), m = r.int(2, 9), old = digitAt(x, p), nw = r.int(p === 100 ? 1 : 0, 9);
          return [x, m, old, nw];
        }, ([x, m, old, nw]) => old !== nw && (x + (nw - old) * p) * m < 8000 && x * m < 8000);
        const a2 = a + (dNew - dOld) * p, wrong = a2 * d, right = a * d, up = dNew > dOld, deltaA = Math.abs(dNew - dOld) * p, deltaP = deltaA * d;
        return {
          q: `${n}算一个三位数乘 ${d} 时，把三位数${pl}上的 ${dOld} 看成了 ${dNew}，算出的积是 ${wrong}。正确的积是多少？`,
          answer: [num(right)],
          steps: [
            `${pl}上的 ${dOld} 看成 ${dNew}，这个三位数${up ? '多' : '少'}了 ${Math.abs(dNew - dOld)} 个${w}，也就是${up ? '多' : '少'}了 ${deltaA}`,
            `乘 ${d} 以后，积就${up ? '多' : '少'}了：${deltaA} × ${d} = ${deltaP}`,
            `正确的积：${wrong} ${up ? '-' : '+'} ${deltaP} = ${right}`,
            `答：正确的积是 ${right}。`,
          ],
          hint: '三位数变大了还是变小了多少？乘完以后积变化了多少？',
        };
      }
      const d = r.int(3, 9), a = r.int(24, 320), wrong = a + d, right = a * d;
      return {
        q: `${n}在计算一个数乘 ${d} 时，不小心把乘号看成了加号，算出的结果是 ${wrong}。正确的积是多少？`,
        answer: [num(right)],
        steps: [
          `按看错的算式倒推原来的数：这个数 + ${d} = ${wrong}，所以这个数是 ${wrong} - ${d} = ${a}`,
          `再按乘法算正确的积：${a} × ${d} = ${right}`,
          vMul(a, d),
          `答：正确的积是 ${right}。`,
        ],
        hint: '先把那个原来的数倒推出来',
      };
    },
  },
  {
    id: 'g3a-x-mul-cards', grade: 3, term: 1, unit: '多位数乘一位数', name: '数字卡片组最大最小积', level: 3,
    tip: '积最大：最大数做一位数，其余从大到小排；积最小：最小数做一位数，其余从小到大排（再和交换最高位比一比）',
    gen(r) {
      const four = r.chance(0.7), isMax = r.bool();
      const pool = four && isMax && r.chance(0.4) ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] : [1, 2, 3, 4, 5, 6, 7, 8, 9];
      const cards = r.sample(pool, four ? 4 : 3).sort((x, y) => x - y);
      let best = null;
      for (const p of perms(cards)) {
        const single = p[p.length - 1];
        if (!p[0] || !single) continue;
        const multi = p.slice(0, -1).reduce((s, d) => s * 10 + d, 0);
        const v = multi * single;
        if (best === null || (isMax ? v > best : v < best)) best = v;
      }
      const d = cards.slice().reverse();
      let A1, B1, A2, B2;
      if (four) {
        if (isMax) { A1 = d[1] * 100 + d[2] * 10 + d[3]; B1 = d[0]; A2 = d[0] * 100 + d[2] * 10 + d[3]; B2 = d[1]; }
        else { A1 = cards[1] * 100 + cards[2] * 10 + cards[3]; B1 = cards[0]; A2 = cards[0] * 100 + cards[2] * 10 + cards[3]; B2 = cards[1]; }
      } else {
        if (isMax) { A1 = d[1] * 10 + d[2]; B1 = d[0]; A2 = d[0] * 10 + d[2]; B2 = d[1]; }
        else { A1 = cards[1] * 10 + cards[2]; B1 = cards[0]; A2 = cards[0] * 10 + cards[2]; B2 = cards[1]; }
      }
      const kind = four ? '三位数乘一位数' : '两位数乘一位数', ask = isMax ? '最大' : '最小';
      return {
        q: `用 ${r.shuffle(cards).join('、')} ${four ? '四' : '三'}张数字卡片组成一道${kind}的乘法算式（每张卡片只能用一次）。积${ask}是多少？`,
        answer: [num(best)],
        steps: [
          isMax
            ? `要积最大，最大的两张 ${d[0]}、${d[1]} 要放在最高位和一位数的位置，剩下的从大到小排，有两种最有希望的摆法：`
            : `要积最小，最小的两张 ${cards[0]}、${cards[1]} 要放在最高位和一位数的位置，剩下的从小到大排，有两种最有希望的摆法：`,
          `摆法一：${A1} × ${B1} = ${A1 * B1}`,
          `摆法二：${A2} × ${B2} = ${A2 * B2}`,
          `比一比：最高位乘积一样大，但剩下的部分乘 ${B1} 比乘 ${B2} 更${isMax ? '大' : '小'}，所以 ${A1} × ${B1} = ${best} 最${isMax ? '大' : '小'}`,
          vMul(A1, B1),
          `答：积${ask}是 ${best}。`,
        ],
        hint: `把最${isMax ? '大' : '小'}的两张分别放在一位数和最高位，两种摆法都算一算再比`,
      };
    },
  },
  {
    id: 'g3a-x-mul-twostep', grade: 3, term: 1, unit: '多位数乘一位数', name: '归一与归总多步应用', process: true,
    tip: '“照这样”先求 1 份（归一），总量不变先求一共（归总）；最后看清问的是“一共”“还要”还是“提前/多买”', level: 3,
    gen(r) {
      const n = r.name(), t = r.int(0, 3);
      if (t === 0) {
        const a = r.int(3, 7), b = r.int(2, 8);
        const c = r.pick([
          { p: r.int(12, 35), q: (p) => `${n} ${a} 天看了 ${a * p} 页故事书。照这样的速度，再看 ${b} 天正好把这本书看完。这本书一共有多少页？`, one: '每天看几页', u: '页', ans: '这本书一共有' },
          { p: r.int(12, 45), q: (p) => `买 ${a} 个同样的笔记本花了 ${a * p} 元。照这样，再买 ${b} 个，一共要花多少元？`, one: '每个笔记本多少元', u: '元', ans: '一共要花' },
          { p: r.int(15, 40), q: (p) => `工人叔叔 ${a} 小时加工了 ${a * p} 个零件。照这样，再加工 ${b} 小时，一共加工了多少个零件？`, one: '每小时加工几个', u: '个', ans: '一共加工了' },
          { p: r.int(14, 38), q: (p) => `${a} 辆同样的货车一次运了 ${a * p} 箱水果。照这样，再来 ${b} 辆同样的货车，这些货车一次一共能运多少箱？`, one: '每辆车运几箱', u: '箱', ans: '一共能运' },
        ]);
        const p = c.p, tot = (a + b) * p;
        return {
          q: c.q(p),
          answer: [num(tot, { unit: c.u })],
          steps: [
            `先归一，求${c.one}：${a * p} ÷ ${a} = ${p}（${c.u}）`,
            `“再”说明加上原来的 ${a} 份，一共是 ${a} + ${b} = ${a + b}（份）`,
            `总数：${p} × ${a + b} = ${tot}（${c.u}）（也可以先算再增加的 ${p} × ${b} = ${p * b}，再加 ${a * p} 得 ${tot}）`,
            `答：${c.ans} ${tot} ${c.u}。`,
            '易错：只算了“再增加”的那部分，忘了加原来的',
          ],
          hint: '先求 1 份是多少，再注意题目问的是“一共”',
        };
      }
      if (t === 1) {
        const a = r.int(2, 6), b = r.int(3, 9), p = r.int(8, 25), done = a * p, tot = (a + b) * p, rem = b * p;
        const c = r.pick([
          { q: `一本故事书共 ${tot} 页，${n} ${a} 天看了 ${done} 页。照这样的速度，剩下的还要看几天？`, one: '每天看几页', u: '天', u0: '页', ans: `剩下的还要看 ${b} 天` },
          { q: `一批零件共 ${tot} 个，师傅 ${a} 小时加工了 ${done} 个。照这样的速度，剩下的还要加工几小时？`, one: '每小时加工几个', u: '小时', u0: '个', ans: `还要加工 ${b} 小时` },
          { q: `一条 ${tot} 米长的路要铺砖，工程队 ${a} 天铺了 ${done} 米。照这样的速度，剩下的还要铺几天？`, one: '每天铺几米', u: '天', u0: '米', ans: `剩下的还要铺 ${b} 天` },
        ]);
        return {
          q: c.q,
          answer: [num(b, { unit: c.u })],
          steps: [
            `先求${c.one}：${done} ÷ ${a} = ${p}（${c.u0}）`,
            `再求还剩多少：${tot} - ${done} = ${rem}（${c.u0}）`,
            `剩下的还要：${rem} ÷ ${p} = ${b}（${c.u}）`,
            `答：${c.ans}。`,
          ],
          hint: '先求每天（每小时）做多少，再算还剩多少没做',
        };
      }
      if (t === 2) {
        const [r1, d1, r2] = r.until(
          () => [r.int(3, 8), r.int(4, 9), r.int(4, 9)],
          ([x, y, z]) => z > x && (x * y) % z === 0 && (x * y) / z < y,
        );
        const mult = r.pick([1, 10]), inc = (r2 - r1) * mult, T = r1 * mult * d1, d2 = T / (r2 * mult), save = d1 - d2;
        const c = r.pick([
          { q: `修一条小路，原计划每天修 ${r1 * mult} 米，${d1} 天修完。实际每天多修 ${inc} 米，可以提前几天修完？`, u0: '米', act: '修' },
          { q: `运一批货物，原计划每天运 ${r1 * mult} 吨，${d1} 天运完。实际每天多运 ${inc} 吨，可以提前几天运完？`, u0: '吨', act: '运' },
          { q: `${n}读一本书，原计划每天读 ${r1 * mult} 页，${d1} 天读完。实际每天多读 ${inc} 页，可以提前几天读完？`, u0: '页', act: '读' },
        ]);
        return {
          q: c.q,
          answer: [num(save, { unit: '天' })],
          steps: [
            `先归总，求总量：${r1 * mult} × ${d1} = ${T}（${c.u0}）`,
            `实际每天${c.act}：${r1 * mult} + ${inc} = ${r2 * mult}（${c.u0}）`,
            `实际需要的天数：${T} ÷ ${r2 * mult} = ${d2}（天）`,
            `提前的天数：${d1} - ${d2} = ${save}（天）`,
            `答：可以提前 ${save} 天完成。`,
            '易错：算出的 ' + d2 + ' 是实际用的天数，不是提前的天数',
          ],
          hint: '先求总量，再求实际用了几天，最后算比原计划少用几天',
        };
      }
      const [p1, n1, p2] = r.until(
        () => [r.int(4, 9), r.int(4, 9), r.int(2, 8)],
        ([a, b, c]) => c < a && (a * b) % c === 0 && (a * b) / c > b && (a * b) / c <= 30,
      );
      const mult = r.pick([1, 10]), P1 = p1 * mult, P2 = p2 * mult, T = P1 * n1, n2 = T / P2, more = n2 - n1;
      const c = mult === 10
        ? r.pick([
          { q: `老师带了一些钱，买 ${P1} 元一个的足球正好能买 ${n1} 个。如果改买 ${P2} 元一副的羽毛球拍，可以比足球多买几副？`, u: '副' },
          { q: `学校用一笔钱买 ${P1} 元一盏的台灯，正好买 ${n1} 盏。如果改买 ${P2} 元一个的书包，可以比台灯多买几个？`, u: '个' },
          { q: `食堂用一批钱买 ${P1} 元一桶的花生油，正好买 ${n1} 桶。如果改买 ${P2} 元一袋的面粉，可以比花生油多买几袋？`, u: '袋' },
        ])
        : r.pick([
          { q: `妈妈带的钱买 ${P1} 元一本的绘本正好能买 ${n1} 本。如果改买 ${P2} 元一本的练习本，可以比绘本多买几本？`, u: '本' },
          { q: `老师带了一些钱，买 ${P1} 元一支的钢笔正好能买 ${n1} 支。如果改买 ${P2} 元一支的铅笔，可以比钢笔多买几支？`, u: '支' },
          { q: `食堂用一批钱买 ${P1} 元一千克的大米，正好买 ${n1} 千克。改买 ${P2} 元一千克的土豆，可以多买多少千克？`, u: '千克' },
        ]);
      return {
        q: c.q,
        answer: [num(more, { unit: c.u })],
        steps: [
          `总钱数不变，先归总：${P1} × ${n1} = ${T}（元）`,
          `改买便宜的能买：${T} ÷ ${P2} = ${n2}（${c.u}）`,
          `比原来多买：${n2} - ${n1} = ${more}（${c.u}）`,
          `答：可以多买 ${more} ${c.u}。`,
        ],
        hint: '先算出一共带了多少钱，再算改买后能买多少，最后求多买多少',
      };
    },
  },
];

// ================= 长方形和正方形 =================
function polyFig(pts, { edgeLabels = [], dashed = [], W = 420, H = 250, padX = 78, padY = 34, fill = C.fill } = {}) {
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
    s += Math.abs(nx) > Math.abs(ny) ? fig.text(mx + nx * 9, my, lab, { anchor: nx > 0 ? 'start' : 'end', size: 15 }) : fig.text(mx, my - ny * 16, lab, { size: 15 });
  });
  return fig.raw(W, H, s);
}

/** 单位方格拼图：cells = [[col, row], ...]（row 向下），返回 { svg, outerEdges, sharedEdges } */
function polyCells(cells, sideLabel = '') {
  const has = new Set(cells.map(([c, r]) => `${c},${r}`));
  const minC = Math.min(...cells.map((x) => x[0])), maxC = Math.max(...cells.map((x) => x[0]));
  const minR = Math.min(...cells.map((x) => x[1])), maxR = Math.max(...cells.map((x) => x[1]));
  const cols = maxC - minC + 1, rows = maxR - minR + 1;
  const u = Math.min(54, Math.floor(280 / cols), Math.floor(170 / rows));
  const padX = 56, padY = 34, W = cols * u + 2 * padX, H = rows * u + 2 * padY;
  let s = '', outer = 0, shared = 0, labPos = null;
  for (const [c, r] of cells) {
    const x = padX + (c - minC) * u, y = padY + (r - minR) * u;
    s += `<rect x="${x}" y="${y}" width="${u}" height="${u}" fill="${C.fill}" stroke="none"/>`;
  }
  const dirs = [[0, -1, 0, 0, 1, 0], [0, 1, 0, 1, 1, 1], [-1, 0, 0, 0, 0, 1], [1, 0, 1, 0, 1, 1]];
  for (const [c, r] of cells) {
    const x = padX + (c - minC) * u, y = padY + (r - minR) * u;
    for (const [dc, dr, x1, y1, x2, y2] of dirs) {
      const nb = has.has(`${c + dc},${r + dr}`);
      const px1 = x + x1 * u, py1 = y + y1 * u, px2 = x + x2 * u, py2 = y + y2 * u;
      if (!nb) {
        outer++;
        s += `<line x1="${px1}" y1="${py1}" x2="${px2}" y2="${py2}" stroke="${C.line}" stroke-width="3" stroke-linecap="square"/>`;
        if (!labPos && dr === -1 && r === minR) labPos = [(px1 + px2) / 2, py1 - 14];
      } else if (dc > 0 || dr > 0) {
        shared++;
        s += `<line x1="${px1}" y1="${py1}" x2="${px2}" y2="${py2}" stroke="${C.dash}" stroke-width="1.5" stroke-dasharray="5 4"/>`;
      }
    }
  }
  if (sideLabel && labPos) s += fig.text(labPos[0], labPos[1], sideLabel, { size: 15, color: C.acc, weight: 'bold' });
  return { svg: fig.raw(W, H, s), outerEdges: outer, sharedEdges: shared };
}

function oneWallFig(top, depth, labTop, labDepth) {
  const k = Math.min(250 / top, 115 / depth), w = top * k, h = depth * k, x0 = (390 - w) / 2, y0 = 48;
  let s = `<line x1="${x0 - 22}" y1="${y0}" x2="${x0 + w + 22}" y2="${y0}" stroke="${C.line}" stroke-width="6"/>`;
  for (let x = x0 - 18; x < x0 + w + 18; x += 14) s += `<line x1="${x}" y1="${y0 - 3}" x2="${x + 9}" y2="${y0 - 14}" stroke="${C.dash}" stroke-width="2"/>`;
  s += fig.text(x0 + w + 38, y0 - 8, '墙', { size: 15, weight: 'bold' });
  s += `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="${C.fill}" stroke="none"/>`;
  s += `<path d="M${x0},${y0} L${x0},${y0 + h} L${x0 + w},${y0 + h} L${x0 + w},${y0}" fill="none" stroke="${C.acc}" stroke-width="3" stroke-dasharray="8 5"/>`;
  if (labTop) s += fig.text(x0 + w / 2, y0 + h + 18, labTop, { size: 15 });
  if (labDepth) s += fig.text(x0 + w + 10, y0 + h / 2, labDepth, { anchor: 'start', size: 15 });
  return fig.raw(410, y0 + h + 34, s);
}

function cornerWallFig(l, w, unit) {
  const k = Math.min(230 / l, 120 / w), rw = l * k, rh = w * k, x0 = 86, y0 = 48;
  let s = `<line x1="${x0 - 16}" y1="${y0}" x2="${x0 + rw + 26}" y2="${y0}" stroke="${C.line}" stroke-width="6"/>`;
  s += `<line x1="${x0}" y1="${y0 - 16}" x2="${x0}" y2="${y0 + rh + 24}" stroke="${C.line}" stroke-width="6"/>`;
  for (let x = x0; x < x0 + rw + 20; x += 14) s += `<line x1="${x}" y1="${y0 - 3}" x2="${x + 9}" y2="${y0 - 14}" stroke="${C.dash}" stroke-width="2"/>`;
  for (let y = y0; y < y0 + rh + 18; y += 14) s += `<line x1="${x0 - 3}" y1="${y}" x2="${x0 - 14}" y2="${y + 9}" stroke="${C.dash}" stroke-width="2"/>`;
  s += fig.text(x0 + rw + 40, y0 - 8, '墙', { size: 15, weight: 'bold' }) + fig.text(x0 - 24, y0 + rh + 18, '墙', { size: 15, weight: 'bold' });
  s += `<rect x="${x0}" y="${y0}" width="${rw}" height="${rh}" fill="${C.fill}" stroke="none"/>`;
  s += `<path d="M${x0},${y0 + rh} L${x0 + rw},${y0 + rh} L${x0 + rw},${y0}" fill="none" stroke="${C.acc}" stroke-width="3" stroke-dasharray="8 5"/>`;
  s += fig.text(x0 + rw / 2, y0 + rh + 18, `${l}${unit}`, { size: 15 }) + fig.text(x0 + rw + 10, y0 + rh / 2, `${w}${unit}`, { anchor: 'start', size: 15 });
  return fig.raw(x0 + rw + 76, y0 + rh + 38, s);
}

const POLY_SHAPES = [
  [[0, 0], [1, 0], [2, 0], [1, 1]],                         // T(4)
  [[0, 0], [0, 1], [0, 2], [1, 2]],                         // L(4)
  [[0, 0], [1, 0], [1, 1], [2, 1]],                         // Z(4)
  [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]],                 // 十字(5)
  [[0, 0], [1, 0], [2, 0], [1, 1], [1, 2]],                 // 长T(5)
  [[0, 0], [0, 1], [1, 1], [2, 1], [2, 0]],                 // U(5)
  [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2]],                 // 阶梯(5)
  [[0, 0], [1, 0], [0, 1], [1, 1], [2, 1]],                 // P(5)
  [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [0, 2]],         // 3级角梯(6)
  [[0, 0], [1, 0], [2, 0], [3, 0], [1, 1], [2, 1]],         // 凸(6)
  [[0, 0], [1, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]], // 门(7)
];
const rotCells = (cells, k, flip) => cells.map(([c, r]) => {
  let x = flip ? -c : c, y = r;
  for (let i = 0; i < k; i++) [x, y] = [-y, x];
  return [x, y];
});

const PERIM = [
  {
    id: 'g3a-x-perim-join', grade: 3, term: 1, unit: '长方形和正方形', name: '多正方形拼图周长变化', process: true,
    tip: '拼在一起重合的边不算周长：每重合 1 条边，总周长少 2 条边；拼长方形时越接近正方形周长越短', level: 3,
    gen(r) {
      const t = r.int(0, 2);
      if (t === 0) {
        const base = r.pick(POLY_SHAPES), cells = rotCells(base, r.int(0, 3), r.bool());
        const a = r.int(2, 9), k = cells.length, g = polyCells(cells, `${a}厘米`);
        const P = g.outerEdges * a, orig = 4 * k * a, loss = orig - P;
        if (r.bool()) {
          return {
            q: `用 ${k} 个边长是 ${a} 厘米的小正方形拼成下图。这个图形的周长是多少厘米？`,
            fig: g.svg,
            answer: [num(P, { unit: '厘米' })],
            steps: [
              `沿着图形最外面一圈数，共有 ${g.outerEdges} 条小正方形的边（中间虚线处的边在里面，不算周长）`,
              `每条小边长 ${a} 厘米：${g.outerEdges} × ${a} = ${P}（厘米）`,
              `也可以用“减少法”：原来 ${k} 个正方形周长和是 ${k} × 4 × ${a} = ${orig} 厘米，重合了 ${g.sharedEdges} 处（少了 ${2 * g.sharedEdges} 条边），${orig} - ${loss} = ${P}（厘米）`,
              `答：这个图形的周长是 ${P} 厘米。`,
            ],
            hint: '只数最外圈露出来的边，中间虚线不算',
          };
        }
        return {
          q: `用 ${k} 个边长是 ${a} 厘米的小正方形拼成下图。拼成的图形周长比原来 ${k} 个小正方形的周长总和少了多少厘米？`,
          fig: g.svg,
          answer: [num(loss, { unit: '厘米' })],
          steps: [
            `每把 2 个小正方形贴在一起，贴合处的 2 条边就藏到图形里面了，不再算周长`,
            `数一数图中的虚线，一共有 ${g.sharedEdges} 处贴合，一共少了 ${g.sharedEdges} × 2 = ${2 * g.sharedEdges} 条边`,
            `每条边长 ${a} 厘米，一共少了：${2 * g.sharedEdges} × ${a} = ${loss}（厘米）`,
            `验证：原来周长和 ${orig} 厘米，拼成后外圈有 ${g.outerEdges} 条边共 ${P} 厘米，${orig} - ${P} = ${loss}（厘米） ✓`,
          ],
          hint: '数一数图里有几条虚线（重合处），每处少了 2 条边',
        };
      }
      if (t === 1) {
        const N = r.pick([6, 8, 9, 12, 16, 18, 20, 24]), a = r.int(2, 8), wantMin = r.chance(0.75);
        const pairs = [];
        for (let row = 1; row * row <= N; row++) if (N % row === 0) pairs.push([row, N / row]);
        const best = wantMin ? pairs[pairs.length - 1] : pairs[0];
        const ans = 2 * (best[0] + best[1]) * a;
        return {
          q: `用 ${N} 个边长是 ${a} 厘米的小正方形拼成一个大长方形（含正方形），拼出的图形周长最${wantMin ? '短' : '长'}是多少厘米？`,
          answer: [num(ans, { unit: '厘米' })],
          steps: [
            `先列出 ${N} 个小正方形拼成大长方形的所有排法（行数 × 列数 = ${N}）：`,
            ...pairs.map(([row, col]) => `排 ${row} 行、每行 ${col} 个：长 ${col * a} 厘米、宽 ${row * a} 厘米，周长 = (${col * a} + ${row * a}) × 2 = ${2 * (row + col) * a}（厘米）`),
            wantMin ? `排成 ${best[0]} 行 ${best[1]} 列时最接近正方形，重合的边最多，周长最短，是 ${ans} 厘米` : `排成 1 行 ${N} 列时重合的边最少，周长最长，是 ${ans} 厘米`,
            `答：周长最${wantMin ? '短' : '长'}是 ${ans} 厘米。`,
          ],
          hint: `把 ${N} 拆成“几 × 几”，把每种排法的长和宽算出来比一比`,
        };
      }
      const twoRow = r.bool();
      const rows = twoRow ? 2 : 1, cols = twoRow ? r.int(2, 4) : r.int(3, 5);
      const cells = [];
      for (let rr = 0; rr < rows; rr++) for (let cc = 0; cc < cols; cc++) cells.push([cc, rr]);
      const a = r.int(2, 9), g = polyCells(cells), P = g.outerEdges * a, askPerim = r.bool(), ans = askPerim ? 4 * a : a;
      return {
        q: `如图，用 ${rows * cols} 个完全相同的小正方形拼成一个大长方形，这个大长方形的周长是 ${P} 厘米。每个小正方形的${askPerim ? '周长' : '边长'}是多少厘米？`,
        fig: g.svg,
        answer: [num(ans, { unit: '厘米' })],
        steps: [
          `沿着大长方形外圈数一数，周长一共由 ${g.outerEdges} 条小正方形的边组成（长边有 ${cols} 条、宽边有 ${rows} 条，(${cols} + ${rows}) × 2 = ${g.outerEdges} 条）`,
          `每条小正方形的边长：${P} ÷ ${g.outerEdges} = ${a}（厘米）`,
          ...(askPerim ? [`每个小正方形的周长：${a} × 4 = ${4 * a}（厘米）`] : []),
          `答：每个小正方形的${askPerim ? '周长' : '边长'}是 ${ans} 厘米。`,
        ],
        hint: '大长方形的周长相当于几条小正方形的边长？',
      };
    },
  },
  {
    id: 'g3a-x-perim-cut', grade: 3, term: 1, unit: '长方形和正方形', name: '剪正方形与周长变化', process: true,
    tip: '剪最大正方形边长看短边；每次切一刀，新露出的 2 条切边会让周长总和增加', level: 2,
    gen(r) {
      const t = r.int(0, 2);
      if (t === 0) {
        const [l, w] = r.until(() => [r.int(10, 28), r.int(4, 15)], ([L, W]) => L > W && L - W !== W && L - W !== 2 * W && W - (L - W) !== L - W);
        const r1 = l - w, s2 = Math.min(w, r1), remA = Math.max(w, r1) - s2, remB = s2, P = 2 * (remA + remB);
        const cut2 = r1 > w ? [[2 * w, 0], [2 * w, w]] : [[w, r1], [l, r1]];
        return {
          q: `一张长 ${l} 厘米、宽 ${w} 厘米的长方形纸，先剪下一个最大的正方形，再从剩下的长方形里剪下一个最大的正方形（如图）。最后剩下的图形周长是多少厘米？`,
          fig: polyFig([[0, 0], [l, 0], [l, w], [0, w]], { edgeLabels: [`${l}厘米`, `${w}厘米`], dashed: [[[w, 0], [w, w]], cut2] }),
          answer: [num(P, { unit: '厘米' })],
          steps: [
            `第 1 次剪下边长 ${w} 厘米的正方形，剩下的长方形两条边是 ${r1} 厘米和 ${w} 厘米`,
            `第 2 次剪下的最大正方形边长取短边：${s2} 厘米`,
            `最后剩下的图形两条边是 ${Math.max(w, r1)} - ${s2} = ${remA}（厘米）和 ${remB} 厘米`,
            `最后剩下图形的周长：(${remA} + ${remB}) × 2 = ${P}（厘米）`,
            `答：最后剩下的图形周长是 ${P} 厘米。`,
          ],
          hint: '剪完第一次后，先算出剩下的长方形长和宽分别是多少',
        };
      }
      if (t === 1) {
        const [l, w] = r.until(() => [r.int(8, 26), r.int(3, 14)], ([L, W]) => L > W + 1 && L - W !== W);
        if (r.bool()) {
          const Prem = 2 * l;
          return {
            q: `一张长方形纸的宽是 ${w} 厘米，从中剪下一个最大的正方形后（如图），剩下的长方形周长是 ${Prem} 厘米。原来这张长方形纸的长是多少厘米？`,
            fig: polyFig([[0, 0], [l, 0], [l, w], [0, w]], { edgeLabels: ['?厘米', `${w}厘米`], dashed: [[[w, 0], [w, w]]] }),
            answer: [num(l, { unit: '厘米' })],
            steps: [
              `剪下最大的正方形，边长等于宽 ${w} 厘米`,
              `剩下的长方形：一条边是原长 - ${w}，另一条边是 ${w}`,
              `剩下长方形的一条长加一条宽 = (原长 - ${w}) + ${w} = 原长！正好等于原来长方形的长`,
              `所以原长 = 剩下长方形的周长 ÷ 2 = ${Prem} ÷ 2 = ${l}（厘米）`,
              `检查：原长 ${l}，剪去 ${w} 剩 ${l - w}，剩下周长 (${l - w} + ${w}) × 2 = ${Prem} ✓`,
            ],
            hint: '算一算：剩下长方形的一条长加一条宽，正好等于什么？',
          };
        }
        const add = 2 * w;
        return {
          q: `一张长 ${l} 厘米、宽 ${w} 厘米的长方形纸，从中剪下一个最大的正方形（如图）。剪下的正方形和剩下的长方形，它们的周长总和比原来大长方形的周长增加了多少厘米？`,
          fig: polyFig([[0, 0], [l, 0], [l, w], [0, w]], { edgeLabels: [`${l}厘米`, `${w}厘米`], dashed: [[[w, 0], [w, w]]] }),
          answer: [num(add, { unit: '厘米' })],
          steps: [
            `沿着虚线剪 1 刀，切口的长度等于长方形的宽 ${w} 厘米`,
            `剪开后切口两边各露出一条 ${w} 厘米的新边，所以周长总和增加了 2 条宽：${w} × 2 = ${add}（厘米）`,
            `验证：原周长 (${l} + ${w}) × 2 = ${2 * (l + w)}，正方形周长 ${4 * w}，剩下周长 ${2 * l}，总和 ${4 * w + 2 * l}，增加了 ${4 * w + 2 * l - 2 * (l + w)} 厘米 ✓`,
          ],
          hint: '剪 1 刀，图形多了几条新露出来的边？每条多长？',
        };
      }
      const k = r.pick([2, 3, 4]), b = r.int(2, 8), a = k * b, askAdd = r.bool();
      const dashed = []; for (let i = 1; i < k; i++) dashed.push([[i * b, 0], [i * b, a]]);
      const add = 2 * (k - 1) * a, tot = 4 * a + add, ans = askAdd ? add : tot;
      return {
        q: `把一张边长是 ${a} 厘米的正方形纸平均剪成 ${k} 个同样大的小长方形（如图）。这 ${k} 个小长方形的周长总和${askAdd ? '比原来正方形的周长增加了' : '是'}多少厘米？`,
        fig: polyFig([[0, 0], [a, 0], [a, a], [0, a]], { edgeLabels: [`${a}厘米`, `${a}厘米`], dashed }),
        answer: [num(ans, { unit: '厘米' })],
        steps: [
          `剪成 ${k} 个小长方形要剪 ${k - 1} 刀，每剪 1 刀多出 2 条 ${a} 厘米的边`,
          `一共增加了 ${(k - 1) * 2} 条边：${a} × ${(k - 1) * 2} = ${add}（厘米）`,
          ...(askAdd ? [`答：周长总和增加了 ${add} 厘米。`] : [`原来正方形周长：${a} × 4 = ${4 * a}（厘米），周长总和：${4 * a} + ${add} = ${tot}（厘米）`, `也可以先算 1 个小长方形：长 ${a}、宽 ${b}，周长 (${a} + ${b}) × 2 = ${2 * (a + b)}，${k} 个一共 ${2 * (a + b) * k} 厘米 ✓`]),
        ],
        hint: `剪成 ${k} 份要剪几刀？每剪 1 刀增加几条边？`,
      };
    },
  },
  {
    id: 'g3a-x-perim-wall', grade: 3, term: 1, unit: '长方形和正方形', name: '靠墙围篱笆：最省与逆推', process: true,
    tip: '要篱笆最少，把最长的边靠墙；靠直角墙角时只围两条边；已知篱笆总长反推边长，先看清围了几条边', level: 2,
    gen(r) {
      const what = r.pick(['菜地', '花圃', '养鸡场', '小羊圈', '草坪']);
      const t = r.int(0, 3);
      if (t === 0) {
        const [l, w] = r.until(() => [r.int(8, 24), r.int(3, 15)], ([L, W]) => L > W + 1);
        const minF = l + 2 * w, maxF = 2 * l + w, save = maxF - minF;
        return {
          q: `靠一面足够长的墙围一个长 ${l} 米、宽 ${w} 米的长方形${what}。\n至少需要 {0} 米篱笆，这比另一种围法节省 {1} 米。`,
          answer: [num(minF), num(save)],
          steps: [
            `有两种围法：长靠墙或宽靠墙`,
            `长靠墙（省掉一条长）：${l} + ${w} × 2 = ${minF}（米）`,
            `宽靠墙（省掉一条宽）：${w} + ${l} × 2 = ${maxF}（米）`,
            `要篱笆最少，把长边靠墙，至少需要 ${minF} 米；比宽靠墙节省 ${maxF} - ${minF} = ${save}（米）`,
          ],
          hint: '把长靠墙还是把宽靠墙更省篱笆？两种都算一算',
        };
      }
      if (t === 1) {
        const [l, w] = r.until(() => [r.int(6, 22), r.int(3, 14)], ([L, W]) => L > W);
        const ans = l + w;
        return {
          q: `靠着两面成直角的墙角围一个长 ${l} 米、宽 ${w} 米的长方形${what}（如图），需要多少米篱笆？`,
          fig: cornerWallFig(l, w, '米'),
          answer: [num(ans, { unit: '米' })],
          steps: [
            `有两面墙帮忙挡住了一条长和一条宽`,
            `只需要围剩下的 1 条长和 1 条宽：${l} + ${w} = ${ans}（米）`,
            `答：需要 ${ans} 米篱笆。`,
            `易错：不能再乘 2，靠两面墙只要围周长的一半`,
          ],
          hint: '看图数一数，有几条边需要围篱笆？',
        };
      }
      if (t === 2) {
        const sub = r.int(0, 2);
        if (sub === 0) {
          const a = r.int(4, 18), F = 3 * a;
          return {
            q: `一面靠墙，用 ${F} 米长的篱笆正好围成一个正方形${what}（如图）。这个正方形${what}的边长是多少米？`,
            fig: oneWallFig(a, a, '?米', ''),
            answer: [num(a, { unit: '米' })],
            steps: [
              `正方形有 4 条相等的边，其中 1 条边靠墙不用围，篱笆只围了 3 条边`,
              `边长 = ${F} ÷ 3 = ${a}（米）`,
              `答：边长是 ${a} 米。`,
              `易错：一面靠墙只围 3 条边，要除以 3，不是除以 4`,
            ],
            hint: '正方形一面靠墙，篱笆围了几条边？',
          };
        }
        const [l, w] = r.until(() => [r.int(8, 22), r.int(3, 12)], ([L, W]) => L > W);
        const F = l + 2 * w;
        if (sub === 1) {
          return {
            q: `一面靠墙，用 ${F} 米长的篱笆围成一个长方形${what}，长边靠墙（如图），宽是 ${w} 米。它的长是多少米？`,
            fig: oneWallFig(l, w, '?米', `${w}米`),
            answer: [num(l, { unit: '米' })],
            steps: [
              `长边靠墙，篱笆围的是 1 条长和 2 条宽`,
              `2 条宽一共：${w} × 2 = ${2 * w}（米）`,
              `长 = ${F} - ${2 * w} = ${l}（米）`,
              `检查：${l} + ${w} × 2 = ${F} ✓`,
            ],
            hint: '篱笆包括几条长、几条宽？',
          };
        }
        return {
          q: `一面靠墙，用 ${F} 米长的篱笆围成一个长方形${what}，长边靠墙（如图），长是 ${l} 米。它的宽是多少米？`,
          fig: oneWallFig(l, w, `${l}米`, '?米'),
          answer: [num(w, { unit: '米' })],
          steps: [
            `长边靠墙，篱笆围的是 1 条长和 2 条宽`,
            `先去掉 1 条长，剩下 2 条宽：${F} - ${l} = ${2 * w}（米）`,
            `宽 = ${2 * w} ÷ 2 = ${w}（米）`,
            `检查：${l} + ${w} × 2 = ${F} ✓`,
          ],
          hint: '从篱笆总长里减去长，剩下的是几条宽？',
        };
      }
      const k = r.int(2, 4), w = r.int(3, 12), l = k * w, F = l + 2 * w;
      return {
        q: `一面靠墙，用 ${F} 米长的篱笆围成一个长方形${what}，长边靠墙（如图），且长是宽的 ${k} 倍。这个${what}的长和宽各是多少米？`,
        fig: oneWallFig(l, w, `宽的${k}倍`, '?米'),
        answer: [num(l, { unit: '米', label: '长' }), num(w, { unit: '米', label: '宽' })],
        steps: [
          `长边靠墙，篱笆围了 1 条长和 2 条宽`,
          `把宽看作 1 份，长是 ${k} 份，2 条宽是 2 份，篱笆一共是 ${k} + 2 = ${k + 2}（份）`,
          `宽（1 份）：${F} ÷ ${k + 2} = ${w}（米）`,
          `长：${w} × ${k} = ${l}（米）`,
          `检查：${l} + ${w} × 2 = ${F} ✓`,
        ],
        hint: '把宽看作 1 份，篱笆一共相当于几份？',
      };
    },
  },
  {
    id: 'g3a-x-perim-step', grade: 3, term: 1, unit: '长方形和正方形', name: '复杂平移与凹凸求周长', level: 3,
    tip: '先找外框总长和总宽：能向外平移补齐的边不改变周长，平移不出去的凹槽两条侧边必须额外加上',
    gen(r) {
      const ctx = r.pick([
        { w: '一张纸片', u: '厘米', ask: '它的周长是多少厘米？' },
        { w: '一块木板', u: '分米', ask: '它的周长是多少分米？' },
        { w: '一块菜地', u: '米', ask: '它的周长是多少米？' },
        { w: '一个花坛', u: '米', ask: '花坛的周长是多少米？' },
      ]);
      const u = ctx.u, t = r.int(0, 3);
      if (t === 0) {
        if (r.bool()) {
          const L = r.int(14, 24), W = r.int(10, Math.min(18, L - 2));
          const x1 = r.int(2, Math.floor(L / 3)), x2 = r.int(x1 + 2, Math.floor((2 * L) / 3)), x3 = r.int(x2 + 2, L - 2);
          const y1 = r.int(2, Math.floor(W / 3)), y2 = r.int(y1 + 2, Math.floor((2 * W) / 3)), y3 = r.int(y2 + 2, W - 2);
          const pts = [[0, 0], [L, 0], [L, y1], [x3, y1], [x3, y2], [x2, y2], [x2, y3], [x1, y3], [x1, W], [0, W]];
          const labels = []; labels[0] = `${L}${u}`; labels[9] = `${W}${u}`;
          const P = 2 * (L + W);
          return {
            q: `${ctx.w}的形状如下图（图中的角都是直角）。${ctx.ask}`,
            fig: polyFig(pts, { edgeLabels: labels }),
            answer: [num(P, { unit: u })],
            steps: [
              `用平移法：把台阶上所有朝上的短横线向上平移，合起来正好等于底边 ${L} ${u}`,
              `把所有朝右的短竖线向右平移，合起来正好等于左边 ${W} ${u}`,
              `整个图形的周长和长 ${L} ${u}、宽 ${W} ${u}的长方形一样`,
              `周长 = (${L} + ${W}) × 2 = ${P}（${u}）`,
            ],
            hint: '把每一级台阶的横边向上移、竖边向右移，会补成什么图形？',
          };
        }
        const h1 = r.int(3, 7), h2 = r.int(3, 7), W = h1 + h2, L = r.int(Math.max(12, W + 2), 24);
        const x1 = r.int(2, Math.floor(L / 3)), x2 = r.int(Math.ceil((2 * L) / 3), L - 2);
        const pts = [[0, 0], [L, 0], [L, h1], [x2, h1], [x2, W], [x1, W], [x1, h1], [0, h1]];
        const labels = []; labels[0] = `${L}${u}`; labels[7] = `${h1}${u}`; labels[5] = `${h2}${u}`;
        const P = 2 * (L + W);
        return {
          q: `${ctx.w}的形状如下图（左右两角都缺了一块，图中的角都是直角）。${ctx.ask}`,
          fig: polyFig(pts, { edgeLabels: labels }),
          answer: [num(P, { unit: u })],
          steps: [
            `先把总高度算出来：${h1} + ${h2} = ${W}（${u}）`,
            `把左右两边缺角的横边都向上平移、竖边分别向左和向右平移，正好补成一个长 ${L} ${u}、宽 ${W} ${u}的大长方形`,
            `周长 = (${L} + ${W}) × 2 = ${P}（${u}）`,
          ],
          hint: '先算出图形的总高度，再把两边的缺角向外平移补齐',
        };
      }
      if (t === 1) {
        const L = r.int(16, 24), W = r.int(12, Math.min(18, L - 2)), e1 = r.int(2, 4), e2 = r.int(2, 4);
        const x1 = r.int(2, 4), x2 = r.int(x1 + 4, L - e2 - 2);
        const y1 = r.int(2, 3), y2 = r.int(y1 + 3, W - e1 - 2);
        const pts = [[0, 0], [L, 0], [L, y1], [L - e2, y1], [L - e2, y2], [L, y2], [L, W], [x2, W], [x2, W - e1], [x1, W - e1], [x1, W], [0, W]];
        const labels = []; labels[0] = `${L}${u}`; labels[11] = `${W}${u}`; labels[7] = `${e1}${u}`; labels[2] = `${e2}${u}`;
        const P = 2 * (L + W) + 2 * e1 + 2 * e2;
        return {
          q: `${ctx.w}的形状如下图（上边和右边各凹进一块，图中的角都是直角）。${ctx.ask}`,
          fig: polyFig(pts, { edgeLabels: labels }),
          answer: [num(P, { unit: u })],
          steps: [
            `先把凹槽底部的边向外平移补齐外框，外框大长方形周长 = (${L} + ${W}) × 2 = ${2 * (L + W)}（${u}）`,
            `上边凹进去的两条竖边（各 ${e1} ${u}）平移不出去，多出 ${e1} × 2 = ${2 * e1}（${u}）`,
            `右边凹进去的两条横边（各 ${e2} ${u}）也平移不出去，多出 ${e2} × 2 = ${2 * e2}（${u}）`,
            `总周长 = ${2 * (L + W)} + ${2 * e1} + ${2 * e2} = ${P}（${u}）`,
          ],
          hint: '两处凹槽里，各有两条边平移不出去',
        };
      }
      if (t === 2) {
        const L = r.int(16, 24), W = r.int(10, Math.min(16, L - 2)), e = r.int(2, 4);
        const x1 = r.int(2, 4), x2 = r.int(x1 + 4, Math.floor((2 * L) / 3)), x3 = r.int(x2 + 2, L - 3), h = r.int(3, W - 3);
        const pts = [[0, 0], [L, 0], [L, h], [x3, h], [x3, W], [x2, W], [x2, W - e], [x1, W - e], [x1, W], [0, W]];
        const labels = []; labels[0] = `${L}${u}`; labels[9] = `${W}${u}`; labels[6] = `${e}${u}`;
        const P = 2 * (L + W) + 2 * e;
        return {
          q: `${ctx.w}的形状如下图（图中的角都是直角）。${ctx.ask}`,
          fig: polyFig(pts, { edgeLabels: labels }),
          answer: [num(P, { unit: u })],
          steps: [
            `先看右上角的缺角：把缺角的两条边向外平移，正好补齐长方形的角，不增加周长`,
            `再看上边中间的凹槽：底边向上平移补齐顶边，但左右两条深 ${e} ${u}的竖边平移不出去，多出 ${e} × 2 = ${2 * e}（${u}）`,
            `外框大长方形周长 = (${L} + ${W}) × 2 = ${2 * (L + W)}（${u}）`,
            `总周长 = ${2 * (L + W)} + ${2 * e} = ${P}（${u}）`,
          ],
          hint: '右上角的缺角和中间的凹槽，哪一处会增加周长？',
        };
      }
      const L = r.int(14, 24), W = r.int(9, Math.min(16, L - 2)), a = r.int(2, Math.min(4, Math.floor((W - 2) / 2)));
      const corner = r.bool();
      if (corner) {
        const pts = [[a, 0], [L - a, 0], [L - a, a], [L, a], [L, W - a], [L - a, W - a], [L - a, W], [a, W], [a, W - a], [0, W - a], [0, a], [a, a]];
        const dashed = [[[0, 0], [a, 0]], [[0, 0], [0, a]], [[L, 0], [L - a, 0]], [[L, 0], [L, a]], [[L, W], [L - a, W]], [[L, W], [L, W - a]], [[0, W], [a, W]], [[0, W], [0, W - a]]];
        const P = 2 * (L + W);
        return {
          q: `从一张长 ${L} 厘米、宽 ${W} 厘米的长方形纸的四个角，各剪去一个边长 ${a} 厘米的小正方形（如图）。剩下图形的周长是多少厘米？`,
          fig: polyFig(pts, { dashed }),
          answer: [num(P, { unit: '厘米' })],
          steps: [
            `在角上剪去一个小正方形，原来角上的两条 ${a} 厘米的边没了，但同时新露出两条 ${a} 厘米的边`,
            `把四个角新露出的边向外平移，正好还原成原来的大长方形，周长一点也没变`,
            `周长 = (${L} + ${W}) × 2 = ${P}（厘米）`,
            `易错：剪去的是角上的小正方形，面积变小了，但周长没有减少 ${a * 8} 厘米`,
          ],
          hint: '把四个角剪出来的边向外平移，会变成什么图形？',
        };
      }
      const x1 = Math.floor((L - a) / 2), x2 = x1 + a;
      const pts = [[0, 0], [L, 0], [L, W], [x2, W], [x2, W - a], [x1, W - a], [x1, W], [0, W]];
      const dashed = [[[x1, W], [x2, W]]];
      const P = 2 * (L + W) + 2 * a;
      return {
        q: `从一张长 ${L} 厘米、宽 ${W} 厘米的长方形纸的一条长边中间，剪去一个边长 ${a} 厘米的小正方形（如图）。剩下图形的周长是多少厘米？`,
        fig: polyFig(pts, { edgeLabels: [`${L}厘米`, `${W}厘米`, '', `${a}厘米`], dashed }),
        answer: [num(P, { unit: '厘米' })],
        steps: [
          `从边中间剪去一个小正方形，剪掉顶上 1 条 ${a} 厘米的边，新露出凹槽底和左右共 3 条 ${a} 厘米的边`,
          `一减一加，周长反而增加了 2 条 ${a} 厘米的边：${a} × 2 = ${2 * a}（厘米）`,
          `原来周长 = (${L} + ${W}) × 2 = ${2 * (L + W)}（厘米）`,
          `现在周长 = ${2 * (L + W)} + ${2 * a} = ${P}（厘米）`,
          `注意对比：从角上剪周长不变，从边中间剪周长会增加`,
        ],
        hint: '在边中间剪去一个小正方形，少了 1 条边，新露出了几条边？',
      };
    },
  },
  {
    id: 'g3a-x-perim-rel', grade: 3, term: 1, unit: '长方形和正方形', name: '周长与长宽关系求边长', process: true,
    tip: '先用“周长 ÷ 2”算出一条长加一条宽的和，再用和差或和倍求出长和宽；铁丝改围时周长不变', level: 2,
    gen(r) {
      const u = r.pick(['厘米', '分米', '米']), t = r.int(0, 3);
      if (t === 0) {
        const w = r.int(4, 22), d = r.int(2, 16), l = w + d, half = l + w, P = 2 * half;
        return {
          q: `一个长方形的周长是 ${P} ${u}，长比宽多 ${d} ${u}。这个长方形的长和宽各是多少${u}？`,
          answer: [num(l, { unit: u, label: '长' }), num(w, { unit: u, label: '宽' })],
          steps: [
            `长方形周长包含 2 条长和 2 条宽，先求 1 条长 + 1 条宽：${P} ÷ 2 = ${half}（${u}）`,
            `长 + 宽 = ${half}，长 - 宽 = ${d}，用和差问题求：`,
            `宽 = (${half} - ${d}) ÷ 2 = ${w}（${u}），长 = ${w} + ${d} = ${l}（${u}）`,
            `检查：(${l} + ${w}) × 2 = ${P} ✓`,
            `易错：不能直接用周长 ${P} 去减 ${d}，一定要先除以 2`,
          ],
          hint: '先算出一条长和一条宽一共是多少',
        };
      }
      if (t === 1) {
        const k = r.int(2, 5), w = r.int(3, 18), l = k * w, half = l + w, P = 2 * half;
        return {
          q: `一个长方形的周长是 ${P} ${u}，长是宽的 ${k} 倍。这个长方形的长和宽各是多少${u}？`,
          answer: [num(l, { unit: u, label: '长' }), num(w, { unit: u, label: '宽' })],
          steps: [
            `先求一条长加一条宽：${P} ÷ 2 = ${half}（${u}）`,
            `把宽看作 1 份，长是 ${k} 份，合起来是 ${k} + 1 = ${k + 1}（份）`,
            `宽（1 份）：${half} ÷ ${k + 1} = ${w}（${u}），长：${w} × ${k} = ${l}（${u}）`,
            `检查：(${l} + ${w}) × 2 = ${P} ✓`,
          ],
          hint: '先用周长除以 2 求长 + 宽，再用和倍问题',
        };
      }
      if (t === 2) {
        const sub = r.int(0, 2);
        if (sub === 0) {
          const [a, l] = r.until(() => [r.int(6, 20), r.int(8, 30)], ([A, L]) => L > A && 2 * A - L >= 2);
          const P = 4 * a, w = 2 * a - l;
          return {
            q: `用一根铁丝正好围成一个边长 ${a} ${u}的正方形。如果把这根铁丝改围成一个长 ${l} ${u}的长方形，长方形的宽是多少${u}？`,
            answer: [num(w, { unit: u })],
            steps: [
              `改围时铁丝的总长（周长）不变：${a} × 4 = ${P}（${u}）`,
              `长方形的一条长加一条宽：${P} ÷ 2 = ${2 * a}（${u}）`,
              `宽 = ${2 * a} - ${l} = ${w}（${u}）`,
              `检查：(${l} + ${w}) × 2 = ${P} ✓`,
            ],
            hint: '铁丝的长度变了吗？先求铁丝总长',
          };
        }
        if (sub === 1) {
          const [k, w] = r.until(() => [r.int(2, 4), r.int(3, 14)], ([K, W]) => ((K + 1) * W) % 2 === 0);
          const l = k * w, half = l + w, a = half / 2, P = 4 * a;
          return {
            q: `用一根铁丝正好围成一个边长 ${a} ${u}的正方形。如果把这根铁丝改围成一个长是宽的 ${k} 倍的长方形，长方形的宽是多少${u}？`,
            answer: [num(w, { unit: u })],
            steps: [
              `铁丝总长（周长）不变：${a} × 4 = ${P}（${u}）`,
              `长方形的一条长加一条宽：${P} ÷ 2 = ${half}（${u}）`,
              `长是宽的 ${k} 倍，长 + 宽一共是 ${k} + 1 = ${k + 1} 份，宽 = ${half} ÷ ${k + 1} = ${w}（${u}）`,
              `检查：长 ${l}、宽 ${w}，周长 (${l} + ${w}) × 2 = ${P} ✓`,
            ],
            hint: '先算出周长，再求长 + 宽，按和倍求宽',
          };
        }
        const [l, w] = r.until(() => [r.int(8, 28), r.int(4, 18)], ([L, W]) => L > W + 1 && (L + W) % 2 === 0);
        const P = 2 * (l + w), a = P / 4;
        return {
          q: `用一根铁丝正好围成一个长 ${l} ${u}、宽 ${w} ${u}的长方形。如果把这根铁丝改围成一个正方形，正方形的边长是多少${u}？`,
          answer: [num(a, { unit: u })],
          steps: [
            `铁丝的总长（周长）不变：(${l} + ${w}) × 2 = ${P}（${u}）`,
            `改围成正方形，4 条边相等：${P} ÷ 4 = ${a}（${u}）`,
            `答：正方形的边长是 ${a} ${u}。`,
          ],
          hint: '先算长方形的周长，就是铁丝的长度',
        };
      }
      const k = r.int(2, 4), w = r.int(4, 15), e = r.int(2, 10), l = k * w + e, half = l + w, P = 2 * half;
      return {
        q: `一个长方形的周长是 ${P} ${u}，长比宽的 ${k} 倍多 ${e} ${u}。这个长方形的长和宽各是多少${u}？`,
        answer: [num(l, { unit: u, label: '长' }), num(w, { unit: u, label: '宽' })],
        steps: [
          `先求一条长加一条宽：${P} ÷ 2 = ${half}（${u}）`,
          `把多出来的 ${e} ${u}去掉，剩下的就是宽的 ${k} + 1 = ${k + 1} 倍：${half} - ${e} = ${half - e}（${u}）`,
          `宽 = ${half - e} ÷ ${k + 1} = ${w}（${u}），长 = ${w} × ${k} + ${e} = ${l}（${u}）`,
          `检查：(${l} + ${w}) × 2 = ${P} ✓`,
        ],
        hint: '先求长 + 宽，再把多出的部分去掉，看看一共是宽的几倍',
      };
    },
  },
];

// ================= 分数的初步认识 =================
/** 不均匀分割分数配图生成器，返回 { svg, n, d, explain }，且 gcd(n, d) === 1 */
function unevenFracFig(r) {
  const fam = r.int(0, 3);
  if (fam === 0) {
    // 长方形二分后再细分（分母 4 或 8）
    const W = 320, H = 160, ox = 16, oy = 16;
    const eight = r.chance(0.65), flipX = r.bool(), flipY = r.bool();
    const xL = flipX ? ox + W / 2 : ox, xR = flipX ? ox : ox + W / 2;
    const yT = flipY ? oy + H / 2 : oy, yB = flipY ? oy : oy + H / 2;
    if (!eight) {
      const shHalf = r.bool(); // 1/4 或 3/4
      const n = shHalf ? 3 : 1;
      let s = `<rect x="${xL}" y="${oy}" width="${W / 2}" height="${H}" fill="${shHalf ? SHADE : '#fff'}" stroke="${C.line}" stroke-width="2.5"/>`;
      s += `<rect x="${xR}" y="${yT}" width="${W / 2}" height="${H / 2}" fill="${SHADE}" stroke="${C.line}" stroke-width="2.5"/>`;
      s += `<rect x="${xR}" y="${yB}" width="${W / 2}" height="${H / 2}" fill="#fff" stroke="${C.line}" stroke-width="2.5"/>`;
      return {
        svg: fig.raw(W + 32, H + 32, s), n, d: 4, shapeName: '长方形',
        explain: ['图形左右分成两大半，其中一半又平均分成 2 小块', '把另一大半也同样横着平均分成 2 小块，整个长方形就平均分成了 4 份', shHalf ? '涂色部分占了一大半（2 份）加 1 小块，一共 3 份' : '涂色部分占了 1 小块，也就是 1 份'],
      };
    }
    const [shH, shQ, n] = r.pick([[0, 0, 1], [0, 1, 3], [1, 0, 5], [1, 1, 7]]);
    const xQ1 = xR, xQ2 = xR + W / 4;
    const leftEighth = r.bool();
    let s = `<rect x="${xL}" y="${oy}" width="${W / 2}" height="${H}" fill="${shH ? SHADE : '#fff'}" stroke="${C.line}" stroke-width="2.5"/>`;
    s += `<rect x="${xR}" y="${yB}" width="${W / 2}" height="${H / 2}" fill="${shQ ? SHADE : '#fff'}" stroke="${C.line}" stroke-width="2.5"/>`;
    s += `<rect x="${xQ1}" y="${yT}" width="${W / 4}" height="${H / 2}" fill="${leftEighth ? SHADE : '#fff'}" stroke="${C.line}" stroke-width="2.5"/>`;
    s += `<rect x="${xQ2}" y="${yT}" width="${W / 4}" height="${H / 2}" fill="${leftEighth ? '#fff' : SHADE}" stroke="${C.line}" stroke-width="2.5"/>`;
    return {
      svg: fig.raw(W + 32, H + 32, s), n, d: 8, shapeName: '长方形',
      explain: [
        '最小的格子是四分之一又平均分成 2 份，所以最小的格子是整个长方形的 {{1/8}}',
        '把大块都照这样细分：四分之一相当于 2 小格，一大半相当于 4 小格，整个长方形一共 8 小格',
        `数一数涂色部分相当于几个最小格：${shH ? '4 + ' : ''}${shQ ? '2 + ' : ''}1 = ${n}（份）`,
      ],
    };
  }
  if (fam === 1) {
    // 格子条或方格阵里，有 1 格被对角线切成 2 个相等的三角形
    const [rows, cols] = r.pick([[1, 2], [1, 3], [1, 4], [1, 5], [2, 2], [2, 3], [2, 4]]);
    const cells = rows * cols, d = 2 * cells;
    const full = r.until(() => r.int(0, cells - 1), (k) => gcd(2 * k + 1, d) === 1);
    const n = 2 * full + 1;
    const idxs = r.shuffle([...Array(cells).keys()]);
    const splitIdx = idxs[0], fullSet = new Set(idxs.slice(1, 1 + full));
    const u = cols >= 5 ? 60 : 70, ox = 16, oy = 16, diagA = r.bool(), topTri = r.bool();
    let s = '';
    for (let i = 0; i < cells; i++) {
      const c = i % cols, rr = Math.floor(i / cols), x = ox + c * u, y = oy + rr * u;
      if (i === splitIdx) {
        const t1 = diagA ? `${x},${y} ${x + u},${y} ${x},${y + u}` : `${x},${y} ${x + u},${y} ${x + u},${y + u}`;
        const t2 = diagA ? `${x + u},${y} ${x + u},${y + u} ${x},${y + u}` : `${x},${y} ${x + u},${y + u} ${x},${y + u}`;
        s += `<polygon points="${t1}" fill="${topTri ? SHADE : '#fff'}" stroke="${C.line}" stroke-width="2.5" stroke-linejoin="round"/>`;
        s += `<polygon points="${t2}" fill="${topTri ? '#fff' : SHADE}" stroke="${C.line}" stroke-width="2.5" stroke-linejoin="round"/>`;
      } else {
        s += `<rect x="${x}" y="${y}" width="${u}" height="${u}" fill="${fullSet.has(i) ? SHADE : '#fff'}" stroke="${C.line}" stroke-width="2.5"/>`;
      }
    }
    return {
      svg: fig.raw(cols * u + 32, rows * u + 32, s), n, d, shapeName: rows === cols ? '正方形' : '长方形',
      explain: [
        `整个图形分成 ${cells} 个一样大的方格，其中 1 个方格被对角线平均分成 2 个相等的三角形`,
        `把其余每个方格也看成 2 个这样的三角形，整个图形一共平均分成 ${cells} × 2 = ${d} 份`,
        full ? `涂色部分有 ${full} 个整格（${2 * full} 个三角形）和 1 个三角形，一共 ${n} 份` : `涂色部分正好是 1 个三角形，占 1 份`,
      ],
    };
  }
  if (fam === 2) {
    // 圆分成两半，其中一半再平均分成 m 份
    const m = r.pick([2, 3, 4, 5]), d = 2 * m;
    const [wh, sc] = r.until(() => [r.int(0, 1), r.int(1, m - 1)], ([w0, s0]) => gcd(w0 * m + s0, d) === 1);
    const n = wh * m + sc, c = 110, R = 90, rot = r.pick([0, 90, 180, 270]) * (Math.PI / 180);
    const pt = (a) => `${(c + R * Math.cos(a)).toFixed(1)},${(c + R * Math.sin(a)).toFixed(1)}`;
    let s = `<path d="M${c},${c} L${pt(rot)} A${R},${R} 0 0,1 ${pt(rot + Math.PI)} Z" fill="${wh ? SHADE : '#fff'}" stroke="${C.line}" stroke-width="2.5"/>`;
    const picked = new Set(r.sample([...Array(m).keys()], sc));
    for (let i = 0; i < m; i++) {
      const a0 = rot + Math.PI + (i / m) * Math.PI, a1 = rot + Math.PI + ((i + 1) / m) * Math.PI;
      s += `<path d="M${c},${c} L${pt(a0)} A${R},${R} 0 0,1 ${pt(a1)} Z" fill="${picked.has(i) ? SHADE : '#fff'}" stroke="${C.line}" stroke-width="2.5"/>`;
    }
    return {
      svg: fig.raw(220, 220, s), n, d, shapeName: '圆',
      explain: [
        `圆被一条直径分成两半，其中一半又平均分成了 ${m} 小份`,
        `把没分的那一半也同样平均分成 ${m} 小份，整个圆就平均分成了 ${m} × 2 = ${d} 份`,
        wh ? `涂色部分有半个圆（${m} 份）加上 ${sc} 小份，一共 ${n} 份` : `涂色部分有 ${sc} 小份`,
      ],
    };
  }
  // 长方形三等分或四等分，其中一栏再细分成 m 份（分母 6, 8, 9, 12）
  const [cols, m] = r.pick([[3, 2], [3, 3], [3, 4], [4, 2], [4, 3]]), d = cols * m;
  const [colsSh, smSh] = r.until(() => [r.int(0, cols - 1), r.int(1, m - 1)], ([c0, s0]) => gcd(c0 * m + s0, d) === 1);
  const n = colsSh * m + smSh, splitCol = r.int(0, cols - 1);
  const otherCols = [...Array(cols).keys()].filter((i) => i !== splitCol);
  const shColSet = new Set(r.sample(otherCols, colsSh));
  const shSmSet = new Set(r.sample([...Array(m).keys()], smSh));
  const cw = cols === 4 ? 76 : 96, H = 168, sh = H / m, ox = 16, oy = 16;
  let s = '';
  for (let col = 0; col < cols; col++) {
    const x = ox + col * cw;
    if (col === splitCol) {
      for (let j = 0; j < m; j++) s += `<rect x="${x}" y="${(oy + j * sh).toFixed(1)}" width="${cw}" height="${sh.toFixed(1)}" fill="${shSmSet.has(j) ? SHADE : '#fff'}" stroke="${C.line}" stroke-width="2.5"/>`;
    } else {
      s += `<rect x="${x}" y="${oy}" width="${cw}" height="${H}" fill="${shColSet.has(col) ? SHADE : '#fff'}" stroke="${C.line}" stroke-width="2.5"/>`;
    }
  }
  return {
    svg: fig.raw(cols * cw + 32, H + 32, s), n, d, shapeName: '长方形',
    explain: [
      `大长方形先平均分成 ${cols} 大条，其中 1 大条又平均分成 ${m} 小块`,
      `把另外 ${cols - 1} 大条也同样各分成 ${m} 小块，整个长方形就平均分成了 ${cols} × ${m} = ${d} 份`,
      colsSh ? `涂色部分有 ${colsSh} 大条（${colsSh * m} 小块）加上 ${smSh} 小块，一共 ${n} 份` : `涂色部分有 ${smSh} 小块`,
    ],
  };
}

const FRAC = [
  {
    id: 'g3a-x-frac-cmp', grade: 3, term: 1, unit: '分数的初步认识', name: '分数大小比较推理', level: 2,
    tip: '同分母比分子（分子大的大），同分子比分母（分母大的反而小）；不同时可找中间分数搭桥，或比离 1 差多少',
    gen(r) {
      const t = r.int(0, 3);
      if (t === 0) {
        if (r.bool()) {
          const d = r.int(6, 12), [a, b] = r.until(() => [r.int(1, d - 3), r.int(3, d - 1)], ([x, y]) => y - x >= 3);
          const isMax = r.bool(), ans = isMax ? b - 1 : a + 1;
          return {
            q: `一个分数的分母是 ${d}，分子是正整数 □。要使这个分数比 ${frac(a, d)} 大、且比 ${frac(b, d)} 小，□ 里最${isMax ? '大' : '小'}能填 {0}`,
            answer: [num(ans)],
            steps: [
              `分母都是 ${d}，比大小只看分子：分子要比 ${a} 大、比 ${b} 小`,
              `在 ${a} 和 ${b} 之间的正整数有 ${Array.from({ length: b - a - 1 }, (_, i) => a + 1 + i).join('、')}`,
              `其中最${isMax ? '大' : '小'}的是 ${ans}（填 ${isMax ? b : a} 会相等，不行），所以填 ${ans}。`,
            ],
            hint: '分母相同时，分子越大分数越大，且不能取相等',
          };
        }
        const n = r.pick([1, 1, 2, 3]);
        const [d2, d1] = r.until(() => [r.int(n + 1, 8), r.int(n + 4, 15)], ([x, y]) => y - x >= 3);
        const isMax = r.bool(), ans = isMax ? d1 - 1 : d2 + 1;
        return {
          q: `一个分数的分子是 ${n}，分母是正整数 □。要使这个分数比 ${frac(n, d1)} 大、且比 ${frac(n, d2)} 小，□ 里最${isMax ? '大' : '小'}能填 {0}`,
          answer: [num(ans)],
          steps: [
            `分子都是 ${n}，分母越大分数反而越小！`,
            `要比 ${frac(n, d1)} 大，分母 □ 要比 ${d1} 小；要比 ${frac(n, d2)} 小，分母 □ 要比 ${d2} 大`,
            `在 ${d2} 和 ${d1} 之间的整数有 ${Array.from({ length: d1 - d2 - 1 }, (_, i) => d2 + 1 + i).join('、')}`,
            `其中最${isMax ? '大' : '小'}的是 ${ans}，所以填 ${ans}。`,
            '易错：同分子时分母和分数大小方向相反，别把大小弄反了',
          ],
          hint: '同分子分数比大小：分母越大，分数越……？',
        };
      }
      if (t === 1) {
        const [a, b, d2, d1] = r.until(() => [r.int(1, 5), r.int(2, 7), r.int(4, 10), r.int(5, 12)], ([x, y, p, q]) => x < y && y < p && p < q);
        const typeA = r.bool(), wantMax = r.bool();
        const [f1, f2, f3] = typeA ? [frac(a, d1), frac(a, d2), frac(b, d2)] : [frac(a, d1), frac(b, d1), frac(b, d2)];
        const ans = wantMax ? f3 : f1;
        return {
          q: `下面三个分数中，最${wantMax ? '大' : '小'}的是 {0}`,
          answer: [pick(r.shuffle([f1, f2, f3]), ans)],
          steps: [
            `用中间的 ${f2} 当“桥梁”，两两比大小：`,
            typeA ? `${f1} 和 ${f2} 分子相同，分母 ${d1} > ${d2}，所以 ${f1} < ${f2}` : `${f1} 和 ${f2} 分母相同，分子 ${a} < ${b}，所以 ${f1} < ${f2}`,
            typeA ? `${f2} 和 ${f3} 分母相同，分子 ${a} < ${b}，所以 ${f2} < ${f3}` : `${f2} 和 ${f3} 分子相同，分母 ${d1} > ${d2}，所以 ${f2} < ${f3}`,
            `连起来排：${f1} < ${f2} < ${f3}，所以最${wantMax ? '大' : '小'}的是 ${ans}。`,
          ],
          hint: '找一个能分别和另外两个直接比的分数，排成一排',
        };
      }
      if (t === 2) {
        const [A, B] = r.names(2), sameNum = r.bool();
        let fA, fB, cmpEat, whyEat;
        if (sameNum) {
          const n = r.pick([1, 1, 2, 3]), [d1, d2] = r.sample([n + 1, n + 2, n + 3, n + 4, n + 5, n + 6].filter((x) => x <= 12), 2);
          fA = frac(n, d1); fB = frac(n, d2); cmpEat = d1 < d2 ? '>' : '<';
          whyEat = `分子都是 ${n}，分母 ${d1} ${d1 < d2 ? '<' : '>'} ${d2}，所以 ${fA} ${cmpEat} ${fB}`;
        } else {
          const d = r.int(5, 12), [a, b] = r.sample(Array.from({ length: d - 1 }, (_, i) => i + 1), 2);
          fA = frac(a, d); fB = frac(b, d); cmpEat = a > b ? '>' : '<';
          whyEat = `分母都是 ${d}，分子 ${a} ${cmpEat} ${b}，所以 ${fA} ${cmpEat} ${fB}`;
        }
        const winner = cmpEat === '>' ? B : A;
        const th = r.pick(['两块同样大的蛋糕，', '两瓶同样多的果汁，', '两根同样长的彩带，']);
        const act = th.includes('蛋糕') ? '吃了' : th.includes('果汁') ? '喝了' : '用去了';
        return {
          q: `${th}${A}${act}自己那份的 ${fA}，${B}${act}自己那份的 ${fB}。谁剩下的多？{0}`,
          answer: [pick(r.shuffle([A, B]), winner)],
          steps: [
            `原来同样多，${act}越少，剩下的就越多`,
            `先比两人${act}多少：${whyEat}`,
            `${winner}${act}的较少，所以${winner}剩下的多。`,
            `易错：题目问的是“谁剩下的多”，不是“谁${act}多”`,
          ],
          hint: '原来一样多，吃（用）得多的人，剩下的反而……？',
        };
      }
      const k = r.pick([1, 1, 2]), [d1, d2] = r.sample(Array.from({ length: 12 - k - 1 }, (_, i) => i + k + 2), 2);
      const f1 = frac(d1 - k, d1), f2 = frac(d2 - k, d2), v = d1 > d2 ? '>' : '<';
      return {
        q: `比一比，填上合适的符号：\n${f1} {0} ${f2}`,
        answer: [pick(['>', '<', '='], v)],
        steps: [
          `分子、分母都不相同，但它们都离 1 只差一点点，比一比离 1 差多少：`,
          `1 - ${f1} = ${frac(k, d1)}，1 - ${f2} = ${frac(k, d2)}`,
          `${frac(k, d1)} 和 ${frac(k, d2)} 分子相同，分母 ${d1} ${d1 > d2 ? '>' : '<'} ${d2}，所以 ${frac(k, d1)} ${d1 > d2 ? '<' : '>'} ${frac(k, d2)}`,
          `离 1 差得越少，这个分数就越大，所以 ${f1} ${v} ${f2}。`,
        ],
        hint: '分别算一算它们离 1 还差几分之几',
      };
    },
  },
  {
    id: 'g3a-x-frac-shade', grade: 3, term: 1, unit: '分数的初步认识', name: '不均匀分割看图写分数', level: 3,
    tip: '图形没有平均分时，先把大块接着平均分成和最小块同样大小的份，再数一共几份、涂色几份',
    gen(r) {
      const g = unevenFracFig(r), blank = r.chance(0.35);
      const ansN = blank ? g.d - g.n : g.n, what = blank ? '没涂色' : '涂色';
      return {
        q: `下图中${what}的部分占整个${g.shapeName}的几分之几？（图形还没平均分，可以先添线再分一分）`,
        fig: g.svg,
        answer: [fr(ansN, g.d)],
        steps: [
          ...g.explain,
          ...(blank ? [`所以涂色部分占 ${frac(g.n, g.d)}，没涂色的部分占：1 - ${frac(g.n, g.d)} = ${frac(ansN, g.d)}。`] : [`所以涂色部分占整个${g.shapeName}的 ${frac(ansN, g.d)}。`]),
          '易错：不能直接数现在画出来的块数作分母，必须每份大小完全相等才能写分数',
        ],
        hint: '把大块继续平均分成和最小块一样大，一共能分成几份？',
      };
    },
  },
  {
    id: 'g3a-x-frac-multi', grade: 3, term: 1, unit: '分数的初步认识', name: '求整体的几分之几（多步）', process: true,
    tip: '求整体的几分之几先除以分母再乘分子；第二次若是“剩下的几分之几”，整体要先换成剩下的数', level: 2,
    gen(r) {
      const [A, B] = r.names(2), t = r.int(0, 3);
      if (t === 0) {
        const d = r.int(3, 9), a = r.int(1, d - 1), per = r.int(3, 15), T = d * per, used = a * per, rem = T - used;
        const c = r.pick([
          { q: `一盒糖有 ${T} 颗，${A}吃了这盒糖的 ${frac(a, d)}。还剩多少颗糖？`, u: '颗', act: '吃了' },
          { q: `一本故事书有 ${T} 页，${A}已经看了全书的 ${frac(a, d)}。还剩多少页没看？`, u: '页', act: '看了' },
          { q: `一筐苹果有 ${T} 个，卖出这筐苹果的 ${frac(a, d)}。还剩多少个苹果？`, u: '个', act: '卖出' },
          { q: `一根彩带长 ${T} 分米，包装礼盒用去了全长的 ${frac(a, d)}。还剩多少分米？`, u: '分米', act: '用去' },
        ]);
        return {
          q: c.q,
          answer: [num(rem, { unit: c.u })],
          steps: [
            `方法一：先算 1 份是多少：${T} ÷ ${d} = ${per}（${c.u}）`,
            `${c.act} ${a} 份：${per} × ${a} = ${used}（${c.u}），还剩：${T} - ${used} = ${rem}（${c.u}）`,
            `方法二：先算还剩几分之几，1 - ${frac(a, d)} = ${frac(d - a, d)}，还剩 ${d - a} 份：${per} × ${d - a} = ${rem}（${c.u}）`,
            `答：还剩 ${rem} ${c.u}。`,
          ],
          hint: '先算 1 份是多少，再算剩下几份（或先算用去多少再减）',
        };
      }
      if (t === 1) {
        const d = r.int(5, 10), [a, b] = r.until(() => [r.int(1, d - 2), r.int(1, d - 2)], ([x, y]) => x > y && x + y < d);
        const per = r.int(3, 12), T = d * per, sub = r.int(0, 2);
        const [ask, fNum, ans, opTxt] = [
          ['两人一共吃了多少个？', a + b, (a + b) * per, `一共吃了 ${frac(a, d)} + ${frac(b, d)} = ${frac(a + b, d)}，即 ${a + b} 份`],
          [`${A}比${B}多吃了多少个？`, a - b, (a - b) * per, `多吃了 ${frac(a, d)} - ${frac(b, d)} = ${frac(a - b, d)}，即 ${a - b} 份`],
          ['这箱水果还剩多少个？', d - a - b, (d - a - b) * per, `还剩 1 - ${frac(a, d)} - ${frac(b, d)} = ${frac(d - a - b, d)}，即 ${d - a - b} 份`],
        ][sub];
        const fruit = r.pick(['草莓', '橘子', '圣女果', '桂圆']);
        return {
          q: `一盒${fruit}有 ${T} 个，${A}吃了这盒${fruit}的 ${frac(a, d)}，${B}吃了这盒${fruit}的 ${frac(b, d)}。${ask}`,
          answer: [num(ans, { unit: '个' })],
          steps: [
            `把 ${T} 个平均分成 ${d} 份，1 份是：${T} ÷ ${d} = ${per}（个）`,
            `${opTxt}`,
            `所以是：${per} × ${fNum} = ${ans}（个）`,
            `验算：${A}吃了 ${a * per} 个，${B}吃了 ${b * per} 个，${sub === 0 ? `${a * per} + ${b * per}` : sub === 1 ? `${a * per} - ${b * per}` : `${T} - ${a * per} - ${b * per}`} = ${ans}（个） ✓`,
          ],
          hint: '先算 1 份是多少个，再看问题对应几份',
        };
      }
      if (t === 2) {
        const [d1, d2] = r.pick([[3, 4], [3, 5], [4, 5], [3, 6], [4, 6], [4, 8], [5, 6], [3, 8], [6, 8]]);
        const L = (d1 * d2) / gcd(d1, d2);
        const [a, b] = r.until(() => [r.int(1, d1 - 1), r.int(1, d2 - 1)], ([x, y]) => x * d2 + y * d1 < d1 * d2);
        const mult = r.int(1, Math.max(1, Math.floor(96 / L))), T = L * mult;
        const p1 = (T / d1) * a, p2 = (T / d2) * b, askRem = r.bool(), ans = askRem ? T - p1 - p2 : p1 + p2;
        return {
          q: `一本故事书共 ${T} 页，${A}第一天看了全书的 ${frac(a, d1)}，第二天看了全书的 ${frac(b, d2)}。${askRem ? '还剩多少页没看？' : '两天一共看了多少页？'}`,
          answer: [num(ans, { unit: '页' })],
          steps: [
            `两次都是“全书的”几分之几，整体都是 ${T} 页，分别算出每天看的页数：`,
            `第一天：${T} ÷ ${d1} × ${a} = ${T / d1} × ${a} = ${p1}（页）`,
            `第二天：${T} ÷ ${d2} × ${b} = ${T / d2} × ${b} = ${p2}（页）`,
            askRem ? `还剩：${T} - ${p1} - ${p2} = ${ans}（页）` : `两天一共：${p1} + ${p2} = ${ans}（页）`,
            `答：${askRem ? '还剩' : '两天一共看了'} ${ans} 页。`,
          ],
          hint: '两次的整体都是全书的总页数，分别算出两天各看多少页',
        };
      }
      const [d1, a, d2, b, m] = r.until(
        () => { const x1 = r.int(3, 6), a0 = r.int(1, x1 - 1), x2 = r.int(2, 5), b0 = r.int(1, x2 - 1); return [x1, a0, x2, b0, r.int(1, 3)]; },
        ([x1, a0, x2, , m0]) => x1 * x2 * m0 <= 90 && x1 * x2 * m0 >= 12,
      );
      const per1 = d2 * m, T = d1 * per1, u1 = a * per1, rem1 = T - u1, u2 = (rem1 / d2) * b, rem2 = rem1 - u2;
      const c = r.pick([
        { q: `一箱橘子有 ${T} 个，第一天吃了这箱橘子的 ${frac(a, d1)}，第二天吃了剩下的 ${frac(b, d2)}。最后还剩多少个橘子？`, u: '个', act: '吃了' },
        { q: `一本绘本共 ${T} 页，${A}第一天看了全书的 ${frac(a, d1)}，第二天看了剩下的 ${frac(b, d2)}。还剩多少页没看？`, u: '页', act: '看了' },
        { q: `一根绳子长 ${T} 米，第一次用去全长的 ${frac(a, d1)}，第二次用去剩下的 ${frac(b, d2)}。还剩多少米？`, u: '米', act: '用去' },
      ]);
      return {
        q: c.q,
        answer: [num(rem2, { unit: c.u })],
        steps: [
          `第一次的整体是原来的 ${T} ${c.u}：${T} ÷ ${d1} × ${a} = ${u1}（${c.u}），第一次后还剩 ${T} - ${u1} = ${rem1}（${c.u}）`,
          `注意！第二次是“剩下的” ${frac(b, d2)}，这时的整体是 ${rem1} ${c.u}！`,
          `第二次${c.act}：${rem1} ÷ ${d2} × ${b} = ${u2}（${c.u}）`,
          `最后还剩：${rem1} - ${u2} = ${rem2}（${c.u}）`,
          `易错：不能把第二次的 ${frac(b, d2)} 也当成原来 ${T} 的 ${frac(b, d2)}`,
        ],
        hint: '先算出第一次后还剩多少，再算剩下的几分之几',
      };
    },
  },
  {
    id: 'g3a-x-frac-reverse', grade: 3, term: 1, unit: '分数的初步认识', name: '已知几分之几反推整体', process: true,
    tip: '先看已知的数量占整体的几分之几，除以分子求出 1 份是多少，再乘分母求出整体', level: 3,
    gen(r) {
      const A = r.name(), t = r.int(0, 2);
      if (t === 0) {
        const d = r.int(3, 9), a = r.int(2, d - 1), per = r.int(3, 18), part = a * per, T = d * per;
        const c = r.pick([
          { q: `${A}看一本故事书，已经看了全书的 ${frac(a, d)}，正好看了 ${part} 页。这本书一共有多少页？`, u: '页', ans: '这本书一共有' },
          { q: `一筐梨卖出了这筐梨的 ${frac(a, d)}，正好卖出 ${part} 千克。这筐梨原来有多少千克？`, u: '千克', ans: '原来有' },
          { q: `修一条路，已经修了全长的 ${frac(a, d)}，正好修了 ${part} 米。这条路全长多少米？`, u: '米', ans: '全长' },
          { q: `一盒彩笔里，红色笔占总数的 ${frac(a, d)}，共有 ${part} 支。这盒彩笔一共有多少支？`, u: '支', ans: '一共有' },
        ]);
        return {
          q: c.q,
          answer: [num(T, { unit: c.u })],
          steps: [
            `${frac(a, d)} 表示把整体平均分成 ${d} 份，取其中的 ${a} 份`,
            `${a} 份正好是 ${part} ${c.u}，先求 1 份：${part} ÷ ${a} = ${per}（${c.u}）`,
            `整体有 ${d} 份：${per} × ${d} = ${T}（${c.u}）`,
            `检查：${T} ÷ ${d} × ${a} = ${part} ✓，答：${c.ans} ${T} ${c.u}。`,
          ],
          hint: `${part} 对应的是几份？先算出 1 份是多少`,
        };
      }
      if (t === 1) {
        const d = r.int(3, 9), a = r.int(1, d - 2), leftParts = d - a, per = r.int(3, 16), rem = leftParts * per, T = d * per;
        const c = r.pick([
          { q: `一根彩带用去了全长的 ${frac(a, d)}，还剩 ${rem} 厘米。这根彩带原来长多少厘米？`, u: '厘米', ans: '原来长' },
          { q: `一袋大米吃掉了这袋大米的 ${frac(a, d)}，还剩 ${rem} 千克。这袋大米原来重多少千克？`, u: '千克', ans: '原来重' },
          { q: `${A}读一本书，已经读了全书的 ${frac(a, d)}，还剩 ${rem} 页没读。这本书一共有多少页？`, u: '页', ans: '一共有' },
        ]);
        return {
          q: c.q,
          answer: [num(T, { unit: c.u })],
          steps: [
            `先把整体看作 1（${frac(d, d)}），剩下的占整体的：1 - ${frac(a, d)} = ${frac(leftParts, d)}`,
            `${leftParts} 份是 ${rem} ${c.u}，1 份是：${rem} ÷ ${leftParts} = ${per}（${c.u}）`,
            `整体是 ${d} 份：${per} × ${d} = ${T}（${c.u}）`,
            `答：${c.ans} ${T} ${c.u}。`,
            `易错：${rem} 是剩下的，对应的是 ${leftParts} 份，不是 ${a} 份`,
          ],
          hint: '先算出剩下的占整体的几分之几',
        };
      }
      const d = r.int(5, 10), [a, b] = r.until(() => [r.int(1, d - 2), r.int(1, d - 2)], ([x, y]) => x > y && x + y < d);
      const per = r.int(3, 14), T = d * per, useDiff = r.bool(), parts = useDiff ? a - b : a + b, val = parts * per;
      return {
        q: `${A}读一本书，第一天读了全书的 ${frac(a, d)}，第二天读了全书的 ${frac(b, d)}，${useDiff ? `第一天比第二天多读了 ${val} 页` : `两天一共读了 ${val} 页`}。这本书一共有多少页？`,
        answer: [num(T, { unit: '页' })],
        steps: [
          useDiff ? `先算第一天比第二天多读了全书的几分之几：${frac(a, d)} - ${frac(b, d)} = ${frac(parts, d)}` : `先算两天一共读了全书的几分之几：${frac(a, d)} + ${frac(b, d)} = ${frac(parts, d)}`,
          `${parts} 份正好是 ${val} 页，1 份是：${val} ÷ ${parts} = ${per}（页）`,
          `全书一共 ${d} 份：${per} × ${d} = ${T}（页）`,
          `答：这本书一共有 ${T} 页。`,
        ],
        hint: `先算出 ${val} 页占全书的几分之几`,
      };
    },
  },
  {
    id: 'g3a-x-frac-eq', grade: 3, term: 1, unit: '分数的初步认识', name: '分数加减逆向与凑整', level: 2,
    tip: '同分母分数加减只算分子，把 1 写成 {{d/d}}；缺项或不等式都转化成整数加减法来推',
    gen(r) {
      const t = r.int(0, 3);
      if (t === 0) {
        const d = r.int(5, 12), sub = r.int(0, 3);
        if (sub === 0) {
          const [a, b] = r.until(() => [r.int(1, d - 2), r.int(1, d - 2)], ([x, y]) => x + y < d);
          const ans = d - a - b;
          return {
            q: `${frac(a, d)} + {0} + ${frac(b, d)} = 1`,
            answer: [fr(ans, d)],
            steps: [`把 1 看成 ${frac(d, d)}`, `已知两个分数的和：${frac(a, d)} + ${frac(b, d)} = ${frac(a + b, d)}`, `缺的分数：${frac(d, d)} - ${frac(a + b, d)} = ${frac(ans, d)}`],
            hint: `1 等于 ${frac(d, d)}，三个分子加起来要等于 ${d}`,
          };
        }
        if (sub === 1) {
          const a = r.int(1, d - 1), ans = d - a;
          return {
            q: `1 - {0} = ${frac(a, d)}`,
            answer: [fr(ans, d)],
            steps: [`把 1 看成 ${frac(d, d)}`, `减数 = 被减数 - 差：${frac(d, d)} - ${frac(a, d)} = ${frac(ans, d)}`],
            hint: '减数等于被减数减差',
          };
        }
        if (sub === 2) {
          const [a, b] = r.until(() => [r.int(1, d - 2), r.int(1, d - 2)], ([x, y]) => x + y < d);
          return {
            q: `{0} - ${frac(a, d)} = ${frac(b, d)}`,
            answer: [fr(a + b, d)],
            steps: [`被减数 = 差 + 减数`, `${frac(b, d)} + ${frac(a, d)} = ${frac(a + b, d)}`],
            hint: '倒过来想：被减数等于差加减数',
          };
        }
        const c = r.int(3, d - 1), a = r.int(1, c - 1);
        return {
          q: `${frac(c, d)} - {0} = ${frac(a, d)}`,
          answer: [fr(c - a, d)],
          steps: [`减数 = 被减数 - 差`, `${frac(c, d)} - ${frac(a, d)} = ${frac(c - a, d)}`],
          hint: '减数等于被减数减差',
        };
      }
      if (t === 1) {
        const d = r.int(6, 12), sub = r.int(0, 2);
        if (sub === 0) {
          const [a, b] = r.until(() => [r.int(1, d - 2), r.int(1, d - 2)], ([x, y]) => x + y < d);
          const ans = d - a - b;
          return {
            q: `1 - ${frac(a, d)} - ${frac(b, d)} = {0}`,
            answer: [fr(ans, d)],
            steps: [`把 1 看成 ${frac(d, d)}`, `先算 ${frac(d, d)} - ${frac(a, d)} = ${frac(d - a, d)}，再减 ${frac(b, d)} 得 ${frac(ans, d)}`, `也可以先合起来再减：${frac(d, d)} - (${frac(a, d)} + ${frac(b, d)}) = ${frac(d, d)} - ${frac(a + b, d)} = ${frac(ans, d)}`],
          };
        }
        if (sub === 1) {
          const [a, b, c] = r.until(() => [r.int(2, d - 2), r.int(2, d - 2), r.int(1, d - 2)], ([x, y, z]) => x + y <= d && x + y > z && x + y - z < d);
          const ans = a + b - c;
          return {
            q: `${frac(a, d)} + ${frac(b, d)} - ${frac(c, d)} = {0}`,
            answer: [fr(ans, d)],
            steps: [`分母都是 ${d}，分母不变，只按顺序算分子：${a} + ${b} - ${c} = ${ans}`, `所以得 ${frac(ans, d)}`],
          };
        }
        const [a, b] = r.until(() => [r.int(1, d - 2), r.int(1, d - 2)], ([x, y]) => x + y < d);
        const ans = d - a - b;
        return {
          q: `1 - (${frac(a, d)} + ${frac(b, d)}) = {0}`,
          answer: [fr(ans, d)],
          steps: [`先算括号里的加法：${frac(a, d)} + ${frac(b, d)} = ${frac(a + b, d)}`, `再把 1 看成 ${frac(d, d)}：${frac(d, d)} - ${frac(a + b, d)} = ${frac(ans, d)}`],
        };
      }
      if (t === 2) {
        const d = r.int(6, 12), sub = r.int(0, 2);
        if (sub === 0) {
          const a = r.int(1, d - 3), ans = d - a - 1;
          return {
            q: `一个分母是 ${d}、分子是正整数 □ 的分数，加上 ${frac(a, d)} 后仍然小于 1。□ 里最大能填 {0}`,
            answer: [num(ans)],
            steps: [`1 就是 ${frac(d, d)}，所以 □ + ${a} < ${d}`, `□ < ${d} - ${a} = ${d - a}`, `□ 不能等于 ${d - a}（那样和正好等于 1），所以最大填 ${ans}。`],
            hint: `把 1 看成 ${frac(d, d)}，两个分子加起来要比 ${d} 小`,
          };
        }
        if (sub === 1) {
          const [a, c] = r.until(() => [r.int(1, d - 3), r.int(4, d - 1)], ([x, y]) => y - x >= 2);
          const ans = c - a - 1;
          return {
            q: `一个分母是 ${d}、分子是正整数 □ 的分数，加上 ${frac(a, d)} 后仍然小于 ${frac(c, d)}。□ 里最大能填 {0}`,
            answer: [num(ans)],
            steps: [`分母都是 ${d}，只看分子：□ + ${a} < ${c}`, `□ < ${c} - ${a} = ${c - a}`, `不能取相等，所以 □ 里最大能填 ${ans}。`],
            hint: `只看分子：□ + ${a} 要比 ${c} 小`,
          };
        }
        const a = r.int(2, d - 2), ans = d - a + 1;
        return {
          q: `用 1 减去一个分母是 ${d}、分子是正整数 □ 的分数，结果比 ${frac(a, d)} 小。□ 里最小能填 {0}`,
          answer: [num(ans)],
          steps: [`把 1 看成 ${frac(d, d)}，只看分子：${d} - □ < ${a}`, `要让剩下的比 ${a} 小，减去的 □ 要比 ${d} - ${a} = ${d - a} 大`, `所以 □ 里最小能填 ${ans}（验证：${frac(d, d)} - ${frac(ans, d)} = ${frac(d - ans, d)} < ${frac(a, d)} ✓）。`],
          hint: `1 是 ${frac(d, d)}，${d} 减去几以后会比 ${a} 小？`,
        };
      }
      const [d, diff] = r.until(() => [r.int(5, 12), r.int(1, 7)], ([D, k]) => (D + k) % 2 === 0 && (D - k) / 2 >= 1);
      const big = (d + diff) / 2, small = (d - diff) / 2;
      return {
        q: `两个分母都是 ${d} 的分数相加正好等于 1，且较大分数的分子比较小分数的分子多 ${diff}。这两个分数分别是多少？`,
        answer: [fr(big, d, { label: '较大' }), fr(small, d, { label: '较小' })],
        steps: [
          `两个分母是 ${d} 的分数相加等于 1（${frac(d, d)}），说明两个分子的和是 ${d}`,
          `分子的和是 ${d}，分子的差是 ${diff}，用和差问题求：`,
          `小分子 = (${d} - ${diff}) ÷ 2 = ${small}，大分子 = ${small} + ${diff} = ${big}`,
          `所以较大分数是 ${frac(big, d)}，较小分数是 ${frac(small, d)}（检查：${frac(big, d)} + ${frac(small, d)} = ${frac(d, d)} = 1 ✓）。`,
        ],
        hint: `两个分数相加等于 1，它们的分子加起来等于几？`,
      };
    },
  },
];

// ================= 数学广角——集合 =================
const SET_CTX = [
  { x: '参加语文小组', y: '参加数学小组', both: '两个小组都参加', any: '参加这两个小组的', none: '两个小组都没参加', one: '只参加其中一个小组的', xs: '语文小组', ys: '数学小组' },
  { x: '会跳绳', y: '会踢毽子', both: '两样都会', any: '至少会一样的', none: '两样都不会', one: '只会其中一样的', xs: '跳绳', ys: '踢毽子' },
  { x: '参加合唱队', y: '参加舞蹈队', both: '两个队都参加', any: '参加这两个队的', none: '两个队都没参加', one: '只参加其中一个队的', xs: '合唱队', ys: '舞蹈队' },
  { x: '订了《少年报》', y: '订了《童话报》', both: '两种报都订了', any: '至少订了一种报的', none: '两种报都没订', one: '只订了其中一种报的', xs: '少年报', ys: '童话报' },
  { x: '会游泳', y: '会滑冰', both: '两样都会', any: '至少会一样的', none: '两样都不会', one: '只会其中一样的', xs: '游泳', ys: '滑冰' },
  { x: '参加书法班', y: '参加美术班', both: '两个班都参加', any: '参加这两个班的', none: '两个班都没参加', one: '只参加其中一个班的', xs: '书法班', ys: '美术班' },
];

function vennFig(a, b, both, { left = '', right = '', all = '', outside = '' } = {}) {
  const top = all ? 30 : 0, H = 226 + top;
  let s = '';
  if (all) s += `<rect x="6" y="6" width="408" height="${H - 12}" rx="14" fill="#fafbff" stroke="${C.dash}" stroke-width="2"/>` + fig.text(20, 24, all, { anchor: 'start', size: 15 });
  s += `<circle cx="160" cy="${128 + top}" r="84" fill="#7fb2ff" fill-opacity="0.35" stroke="${C.line}" stroke-width="2.5"/>`;
  s += `<circle cx="260" cy="${128 + top}" r="84" fill="${SHADE}" fill-opacity="0.45" stroke="${C.line}" stroke-width="2.5"/>`;
  s += fig.text(118, 24 + top, a, { size: 15 }) + fig.text(302, 24 + top, b, { size: 15 });
  if (left) s += fig.text(122, 128 + top, left, { size: 15 });
  if (both) s += fig.text(210, 128 + top, both, { size: 15, weight: 'bold' });
  if (right) s += fig.text(298, 128 + top, right, { size: 15 });
  if (outside) s += fig.text(398, H - 20, outside, { anchor: 'end', size: 14, color: C.acc });
  return fig.raw(420, H, s);
}

/** n 张纸条/木板粘接重叠示意图（n = 2 或 3） */
function stripFig(n, { topLabs = [], ovLab = '', totalLab = '' } = {}) {
  const sw = n === 2 ? 170 : 126, ov = n === 2 ? 42 : 28, h = 28, ox = 24, y0 = 42;
  const totW = n * sw - (n - 1) * ov;
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = ox + i * (sw - ov), y = y0 + (i % 2) * (h - 2);
    s += `<rect x="${x}" y="${y}" width="${sw}" height="${h}" fill="${i % 2 ? '#fff3d6' : C.fill}" stroke="${C.line}" stroke-width="2.5"/>`;
    if (topLabs[i]) s += fig.text(x + sw / 2, i % 2 ? y + h + 16 : y - 14, topLabs[i], { size: 14 });
    if (i > 0) {
      s += `<rect x="${x}" y="${y0}" width="${ov}" height="${2 * h - 2}" fill="${SHADE}" fill-opacity="0.45" stroke="${C.acc}" stroke-width="1.5" stroke-dasharray="4 3"/>`;
      if (ovLab && i === 1) s += fig.text(x + ov / 2, y0 + h - 1, ovLab, { size: 13, color: C.acc, weight: 'bold' });
    }
  }
  const by = y0 + 2 * h + 30;
  if (totalLab) {
    s += `<line x1="${ox}" y1="${by}" x2="${ox + totW}" y2="${by}" stroke="${C.line}" stroke-width="2"/>`;
    s += `<line x1="${ox}" y1="${by - 6}" x2="${ox}" y2="${by + 6}" stroke="${C.line}" stroke-width="2"/>`;
    s += `<line x1="${ox + totW}" y1="${by - 6}" x2="${ox + totW}" y2="${by + 6}" stroke="${C.line}" stroke-width="2"/>`;
    s += fig.text(ox + totW / 2, by + 16, totalLab, { size: 15, weight: 'bold' });
  }
  return fig.raw(ox * 2 + totW, totalLab ? by + 34 : y0 + 2 * h + 28, s);
}

const SET = [
  {
    id: 'g3a-x-set-only', grade: 3, term: 1, unit: '数学广角——集合', name: '只参加一项与韦恩图', process: true,
    tip: '分清“参加甲”和“只参加甲”：总人数 = 只参加甲 + 两项都参加 + 只参加乙；求只参加一项要把重叠减两次', level: 2,
    gen(r) {
      const p = r.pick(SET_CTX), t = r.int(0, 3);
      const onlyA = r.int(5, 18), onlyB = r.int(5, 18), c = r.int(3, 12);
      const a = onlyA + c, b = onlyB + c, T = onlyA + onlyB + c;
      if (t === 0) {
        const onlyOne = onlyA + onlyB;
        return {
          q: `三年级一班${p.x}的有 ${a} 人，${p.y}的有 ${b} 人，${p.both}的有 ${c} 人。${p.one}一共有多少人？`,
          fig: vennFig(`${p.xs} ${a}人`, `${p.ys} ${b}人`, `${c}人`),
          answer: [num(onlyOne, { unit: '人' })],
          steps: [
            `“${p.x}的 ${a} 人”里包含了${p.both}的 ${c} 人，所以只${p.x}：${a} - ${c} = ${onlyA}（人）`,
            `只${p.y}：${b} - ${c} = ${onlyB}（人）`,
            `${p.one}一共：${onlyA} + ${onlyB} = ${onlyOne}（人）`,
            `易错：${a} + ${b} - ${c} = ${T} 是总人数（还包含${p.both}的），要求“${p.one.replace(/的$/, '')}”要把 ${c} 减两次`,
          ],
          hint: '先分别算出只符合第一项、只符合第二项的人数',
        };
      }
      if (t === 1) {
        return {
          q: `三年级一班共有 ${T} 人${p.any.replace('的', '')}，其中只${p.x}的有 ${onlyA} 人，只${p.y}的有 ${onlyB} 人。${p.both}的有多少人？`,
          fig: vennFig(p.xs, p.ys, '?人', { left: `只 ${onlyA}人`, right: `只 ${onlyB}人`, all: `一共 ${T} 人` }),
          answer: [num(c, { unit: '人' })],
          steps: [
            `看韦恩图：总人数分成三块——只${p.x}、${p.both}、只${p.y}，三块互不重叠`,
            `${p.both}的人数 = 总人数 - 只${p.x} - 只${p.y}`,
            `${T} - ${onlyA} - ${onlyB} = ${c}（人）`,
            `答：${p.both}的有 ${c} 人。`,
          ],
          hint: '总人数由韦恩图里的哪三块拼成？',
        };
      }
      if (t === 2) {
        return {
          q: `三年级一班有 ${T} 人${p.any.replace('的', '')}，其中${p.x}的有 ${a} 人，${p.y}的有 ${b} 人。只${p.x}和只${p.y}的各有多少人？`,
          fig: vennFig(`${p.xs} ${a}人`, `${p.ys} ${b}人`, '?', { all: `一共 ${T} 人` }),
          answer: [num(onlyA, { unit: '人', label: `只${p.xs}` }), num(onlyB, { unit: '人', label: `只${p.ys}` })],
          steps: [
            `先求${p.both}的：${a} + ${b} - ${T} = ${c}（人）`,
            `只${p.x}：${a} - ${c} = ${onlyA}（人）（也可以直接用总人数减${p.y}的：${T} - ${b} = ${onlyA}）`,
            `只${p.y}：${b} - ${c} = ${onlyB}（人）（或 ${T} - ${a} = ${onlyB}）`,
            `检查：${onlyA} + ${c} + ${onlyB} = ${T} ✓`,
          ],
          hint: '先求出两项都参加的人数，再分别减一减',
        };
      }
      if (r.bool()) {
        return {
          q: `三年级一班只${p.x}的有 ${onlyA} 人，${p.y}的有 ${b} 人，${p.both}的有 ${c} 人。${p.any}一共有多少人？`,
          answer: [num(T, { unit: '人' })],
          steps: [
            `仔细审题：“只${p.x}的 ${onlyA} 人”不含重叠部分，而“${p.y}的 ${b} 人”已经包含了${p.both}的 ${c} 人`,
            `这两部分正好拼成全部人数，没有重复：${onlyA} + ${b} = ${T}（人）`,
            `验证：${p.x}的共有 ${onlyA} + ${c} = ${a} 人，总人数 = ${a} + ${b} - ${c} = ${T}（人） ✓`,
            `易错：不要再去减 ${c}，因为“只${p.x}”里本来就没有算 ${c}`,
          ],
          hint: '“只参加第一项”和“参加第二项”有重叠吗？',
        };
      }
      return {
        q: `三年级一班有 ${T} 人${p.any.replace('的', '')}，其中只${p.x}的有 ${onlyA} 人，${p.both}的有 ${c} 人。${p.y}的有多少人？`,
        answer: [num(b, { unit: '人' })],
        steps: [
          `总人数 = 只${p.x} + ${p.y}（含${p.both}的）`,
          `所以${p.y}的人数 = ${T} - ${onlyA} = ${b}（人）`,
          `也可以分步算：只${p.y} = ${T} - ${onlyA} - ${c} = ${onlyB}（人），再加上${p.both}的 ${c} 人：${onlyB} + ${c} = ${b}（人）`,
          `易错：别忘了${p.y}的人数里包含${p.both}的 ${c} 人`,
        ],
        hint: '从总人数里去掉只符合第一项的人，剩下的是哪些人？',
      };
    },
  },
  {
    id: 'g3a-x-set-neither', grade: 3, term: 1, unit: '数学广角——集合', name: '含“都没参加”的逆向推理', process: true,
    tip: '全班人数 - 都没参加的 = 至少参加一项的人数；再用“甲 + 乙 - 都参加 = 至少参加一项”倒推', level: 2,
    gen(r) {
      const p = r.pick(SET_CTX), t = r.int(0, 3);
      const onlyA = r.int(6, 18), onlyB = r.int(6, 18), c = r.int(3, 12), m = r.int(3, 10);
      const a = onlyA + c, b = onlyB + c, U = onlyA + onlyB + c, N = U + m;
      if (t === 0) {
        return {
          q: `三年级一班有 ${N} 人，${p.x}的有 ${a} 人，${p.y}的有 ${b} 人，${p.none}的有 ${m} 人。${p.both}的有多少人？`,
          fig: vennFig(`${p.xs} ${a}人`, `${p.ys} ${b}人`, '?人', { all: `全班 ${N} 人`, outside: `都没 ${m}人` }),
          answer: [num(c, { unit: '人' })],
          steps: [
            `先把${p.none}的去掉，求${p.any}：${N} - ${m} = ${U}（人）`,
            `两项人数合起来：${a} + ${b} = ${a + b}（人）`,
            `多出来的就是${p.both}的：${a + b} - ${U} = ${c}（人）`,
            `答：${p.both}的有 ${c} 人。`,
          ],
          hint: '先算出至少参加一项的有多少人',
        };
      }
      if (t === 1) {
        return {
          q: `三年级一班有 ${N} 人，${p.x}的有 ${a} 人，${p.both}的有 ${c} 人，${p.none}的有 ${m} 人。${p.y}的有多少人？`,
          fig: vennFig(`${p.xs} ${a}人`, `${p.ys} ?人`, `${c}人`, { all: `全班 ${N} 人`, outside: `都没 ${m}人` }),
          answer: [num(b, { unit: '人' })],
          steps: [
            `先求${p.any}：${N} - ${m} = ${U}（人）`,
            `只${p.y}的人数：${U} - ${a} = ${onlyB}（人）`,
            `再加上${p.both}的 ${c} 人，就是${p.y}的总人数：${onlyB} + ${c} = ${b}（人）`,
            `检查：${a} + ${b} - ${c} + ${m} = ${N} ✓`,
          ],
          hint: '先算至少参加一项的人数，再推第二项的人数',
        };
      }
      if (t === 2) {
        return {
          q: `三年级一班${p.x}的有 ${a} 人，${p.y}的有 ${b} 人，${p.both}的有 ${c} 人，另外还有 ${m} 人${p.none}。三年级一班一共有多少人？`,
          fig: vennFig(`${p.xs} ${a}人`, `${p.ys} ${b}人`, `${c}人`, { all: '全班 ? 人', outside: `都没 ${m}人` }),
          answer: [num(N, { unit: '人' })],
          steps: [
            `先算${p.any}：${a} + ${b} - ${c} = ${U}（人）`,
            `再加上${p.none}的 ${m} 人：${U} + ${m} = ${N}（人）`,
            `答：三年级一班一共有 ${N} 人。`,
          ],
          hint: '全班人数 = 至少参加一项的 + 都没参加的',
        };
      }
      return {
        q: `三年级一班有 ${N} 人，${p.none}的有 ${m} 人，${p.x}的有 ${a} 人，${p.y}的有 ${b} 人。只${p.x}的有多少人？`,
        fig: vennFig(`${p.xs} ${a}人`, `${p.ys} ${b}人`, '?', { all: `全班 ${N} 人`, outside: `都没 ${m}人` }),
        answer: [num(onlyA, { unit: '人' })],
        steps: [
          `先算${p.any}：${N} - ${m} = ${U}（人）`,
          `方法一：从 ${U} 人里去掉${p.y}的 ${b} 人，剩下的就是只${p.x}的：${U} - ${b} = ${onlyA}（人）`,
          `方法二：先算${p.both}的 ${a} + ${b} - ${U} = ${c}（人），再算只${p.x}：${a} - ${c} = ${onlyA}（人）`,
          `答：只${p.x}的有 ${onlyA} 人。`,
        ],
        hint: '先减去都没参加的，再看去掉第二项后剩下谁',
      };
    },
  },
  {
    id: 'g3a-x-set-glue', grade: 3, term: 1, unit: '数学广角——集合', name: '纸条木板粘接重叠', process: true,
    tip: '总长 = 各段长度和 - 重叠处总长；n 张纸条粘成一排只有 (n - 1) 处重叠', level: 2,
    gen(r) {
      const t = r.int(0, 3);
      if (t === 0) {
        const a = r.int(2, 6), b = r.int(12, 48), c = r.int(3, Math.min(10, b - 2));
        const aCm = a * 10, tot = aCm + b - c;
        return {
          q: `把一根长 ${a} 分米的木条和一根长 ${b} 厘米的木条钉在一起（如图），中间重叠部分长 ${c} 厘米。钉好后的木条总长是多少厘米？`,
          fig: stripFig(2, { topLabs: [`${a}分米`, `${b}厘米`], ovLab: `${c}厘米`, totalLab: '?厘米' }),
          answer: [num(tot, { unit: '厘米' })],
          steps: [
            `单位不同，先统一化成厘米：${a} 分米 = ${aCm} 厘米`,
            `两根木条如果不重叠，总长是 ${aCm} + ${b} = ${aCm + b}（厘米）`,
            `中间重叠了 ${c} 厘米，多算了一次要减去：${aCm + b} - ${c} = ${tot}（厘米）`,
            `答：钉好后总长 ${tot} 厘米。`,
          ],
          hint: '先统一单位，再把两根长度相加减去重叠部分',
        };
      }
      if (t === 1) {
        const [a, b] = r.until(() => [r.int(18, 45), r.int(15, 42)], ([x, y]) => Math.min(x, y) >= 15);
        const c = r.int(3, Math.min(a, b) - 5), tot = a + b - c;
        return {
          q: `把两根分别长 ${a} 厘米和 ${b} 厘米的木板接在一起（如图），接好后的总长是 ${tot} 厘米。中间重叠部分长多少厘米？`,
          fig: stripFig(2, { topLabs: [`${a}厘米`, `${b}厘米`], ovLab: '?', totalLab: `总长 ${tot} 厘米` }),
          answer: [num(c, { unit: '厘米' })],
          steps: [
            `两根木板原来的总长度：${a} + ${b} = ${a + b}（厘米）`,
            `接在一起后变短了，少掉的长度就是重叠部分的长度`,
            `${a + b} - ${tot} = ${c}（厘米）`,
            `答：中间重叠部分长 ${c} 厘米。`,
          ],
          hint: '接好后比两根原来的长度和少了多少？',
        };
      }
      if (t === 2) {
        const k = r.pick([3, 3, 4]), a = r.int(12, 30), c = r.int(2, 6), gaps = k - 1, tot = k * a - gaps * c;
        const sub = r.int(0, 2);
        if (sub === 0) {
          return {
            q: `把 ${k} 张同样长的纸条粘成一排${k === 3 ? '（如图）' : ''}，每张纸条长 ${a} 厘米，每个接头重叠 ${c} 厘米。粘好后纸条的总长是多少厘米？`,
            fig: k === 3 ? stripFig(3, { topLabs: [`${a}厘米`, `${a}厘米`, `${a}厘米`], ovLab: `${c}厘米`, totalLab: '?厘米' }) : undefined,
            answer: [num(tot, { unit: '厘米' })],
            steps: [
              `${k} 张纸条粘成一排，中间一共有 ${k} - 1 = ${gaps} 个接头（不是 ${k} 个！）`,
              `${k} 张纸条原长总和：${a} × ${k} = ${k * a}（厘米）`,
              `重叠部分总长：${c} × ${gaps} = ${gaps * c}（厘米）`,
              `粘好后总长：${k * a} - ${gaps * c} = ${tot}（厘米）`,
            ],
            hint: `${k} 张纸条粘成一排，一共有几处重叠？`,
          };
        }
        if (sub === 1) {
          return {
            q: `把 ${k} 张同样长的纸条粘成一排${k === 3 ? '（如图）' : ''}，每个接头重叠 ${c} 厘米，粘好后总长是 ${tot} 厘米。原来每张纸条长多少厘米？`,
            fig: k === 3 ? stripFig(3, { topLabs: ['?', '?', '?'], ovLab: `${c}厘米`, totalLab: `总长 ${tot} 厘米` }) : undefined,
            answer: [num(a, { unit: '厘米' })],
            steps: [
              `${k} 张纸条有 ${k} - 1 = ${gaps} 个接头，重叠部分一共长：${c} × ${gaps} = ${gaps * c}（厘米）`,
              `把重叠减掉的部分补回来，就是 ${k} 张纸条原来的总长：${tot} + ${gaps * c} = ${k * a}（厘米）`,
              `原来每张纸条长：${k * a} ÷ ${k} = ${a}（厘米）`,
              `检查：${a} × ${k} - ${c} × ${gaps} = ${tot} ✓`,
            ],
            hint: `先把 ${gaps} 处重叠的长度加回到总长里`,
          };
        }
        return {
          q: `把 ${k} 张各长 ${a} 厘米的纸条粘成一排${k === 3 ? '（如图）' : ''}，每个接头重叠的长度相同，粘好后总长是 ${tot} 厘米。每个接头重叠多少厘米？`,
          fig: k === 3 ? stripFig(3, { topLabs: [`${a}厘米`, `${a}厘米`, `${a}厘米`], ovLab: '?', totalLab: `总长 ${tot} 厘米` }) : undefined,
          answer: [num(c, { unit: '厘米' })],
          steps: [
            `${k} 张纸条原长总和：${a} × ${k} = ${k * a}（厘米）`,
            `粘接后一共缩短了：${k * a} - ${tot} = ${gaps * c}（厘米），这就是 ${gaps} 个接头的总重叠长`,
            `每个接头重叠：${gaps * c} ÷ ${gaps} = ${c}（厘米）`,
            `易错：${k} 张纸条有 ${gaps} 个接头，要除以 ${gaps}，不是除以 ${k}`,
          ],
          hint: `${k} 张纸条有几个接头？一共缩短了多少厘米？`,
        };
      }
      const [a, b] = r.until(() => [r.int(20, 48), r.int(16, 44)], ([x, y]) => x !== y);
      const c = r.int(3, Math.min(a, b) - 6), tot = a + b - c;
      return {
        q: `两根木条钉在一起（如图），总长是 ${tot} 厘米，中间重叠部分长 ${c} 厘米。已知其中一根木条长 ${a} 厘米，另一根木条长多少厘米？`,
        fig: stripFig(2, { topLabs: [`${a}厘米`, '?厘米'], ovLab: `${c}厘米`, totalLab: `总长 ${tot} 厘米` }),
        answer: [num(b, { unit: '厘米' })],
        steps: [
          `两根木条原长之和 = 总长 + 重叠部分：${tot} + ${c} = ${a + b}（厘米）`,
          `另一根木条长：${a + b} - ${a} = ${b}（厘米）`,
          `检查：${a} + ${b} - ${c} = ${tot} ✓`,
        ],
        hint: '先用总长加上重叠长度，求出两根木条原来的长度和',
      };
    },
  },
  {
    id: 'g3a-x-set-minmax', grade: 3, term: 1, unit: '数学广角——集合', name: '集合最值：至少最多几人', process: true,
    tip: '要重叠最多，让少的那组全在多的那组里；要重叠最少，让两组尽量分开，超出全班人数的部分才必须重叠', level: 3,
    gen(r) {
      const p = r.pick(SET_CTX), t = r.int(0, 2);
      if (t === 0) {
        const [N, a, b] = r.until(() => {
          const n0 = r.int(32, 50), x = r.int(18, n0 - 4), y = r.int(18, n0 - 4);
          return [n0, x, y];
        }, ([n0, x, y]) => x !== y && x + y > n0 + 2 && x + y < n0 + Math.min(x, y));
        const mn = a + b - N, mx = Math.min(a, b);
        return {
          q: `三年级一班有 ${N} 人，其中${p.x}的有 ${a} 人，${p.y}的有 ${b} 人。\n${p.both}的至少有 {0} 人，最多有 {1} 人。`,
          answer: [num(mn), num(mx)],
          steps: [
            `要让${p.both}的人数最少，就让两组尽量分开站，没有空余的人（0 人都没参加）`,
            `全班只有 ${N} 人，但 ${a} + ${b} = ${a + b}（人），超出全班的 ${a + b} - ${N} = ${mn}（人）必须两项都参加，所以至少 ${mn} 人`,
            `要让${p.both}的人数最多，就让人数少的那组（${mx} 人）全部都参加另一项，所以最多 ${mx} 人`,
            `答：至少有 ${mn} 人，最多有 ${mx} 人。`,
          ],
          hint: '想两种极端情况：两组尽量分开，和一组完全包在另一组里面',
        };
      }
      if (t === 1) {
        const [a, b] = r.until(() => [r.int(12, 32), r.int(12, 32)], ([x, y]) => x !== y);
        const mn = Math.max(a, b), mx = a + b;
        return {
          q: `三年级有 ${a} 人${p.x}，有 ${b} 人${p.y}。\n${p.any}最少有 {0} 人，最多有 {1} 人。`,
          answer: [num(mn), num(mx)],
          steps: [
            `总人数 = ${a} + ${b} - 都参加的人数，所以都参加的人越多，总人数越少；都参加的人越少，总人数越多`,
            `都参加最多有 ${Math.min(a, b)} 人（少的那组全在多的里面），这时总人数最少：${a} + ${b} - ${Math.min(a, b)} = ${mn}（人）`,
            `都参加最少有 0 人（两组完全没有重复），这时总人数最多：${a} + ${b} = ${mx}（人）`,
            `答：最少有 ${mn} 人，最多有 ${mx} 人。`,
          ],
          hint: '如果两组完全不重复，一共多少人？如果少的那组全在多的那组里，一共多少人？',
        };
      }
      const noGap = r.chance(0.4);
      const [N, a, b] = r.until(() => {
        const n0 = r.int(34, 52), x = r.int(14, n0 - 6), y = r.int(14, n0 - 6);
        return [n0, x, y];
      }, ([n0, x, y]) => x !== y && (noGap ? x + y >= n0 : x + y <= n0 - 3));
      const mn = Math.max(0, N - a - b), mx = N - Math.max(a, b);
      return {
        q: `三年级一班有 ${N} 人，其中${p.x}的有 ${a} 人，${p.y}的有 ${b} 人。\n${p.none}的最少有 {0} 人，最多有 {1} 人。`,
        answer: [num(mn), num(mx)],
        steps: [
          `${p.none}的人数 = ${N} - 至少参加一项的人数`,
          noGap
            ? `两组尽量分开时，${a} + ${b} = ${a + b} 已经达到或超过全班 ${N} 人，全班都可以至少参加一项，所以都没参加的最少有 0 人`
            : `两组完全不重叠时，参加的最多有 ${a} + ${b} = ${a + b}（人），这时都没参加的最少：${N} - ${a + b} = ${mn}（人）`,
          `少的那组全在多的那组里时，参加的最少只有 ${Math.max(a, b)} 人，这时都没参加的最多：${N} - ${Math.max(a, b)} = ${mx}（人）`,
          `答：最少有 ${mn} 人，最多有 ${mx} 人。`,
        ],
        hint: '先算出“至少参加一项”的人数最少和最多各是多少，再用全班人数去减',
      };
    },
  },
  {
    id: 'g3a-x-set-line', grade: 3, term: 1, unit: '数学广角——集合', name: '排队与方阵中的重叠', process: true,
    tip: '同一个人被数了两次要减 1；一排里两人从两头数时，先看加起来有没有超过总人数，判断是否交叉重叠', level: 3,
    gen(r) {
      const [A, B] = r.names(2), t = r.int(0, 2);
      if (t === 0) {
        const [r1, r2, c1, c2] = r.until(
          () => [r.int(2, 6), r.int(2, 6), r.int(3, 9), r.int(3, 9)],
          ([a, b, c, d]) => { const rows = a + b - 1, cols = c + d - 1; return rows >= 4 && rows <= 9 && cols >= 5 && cols <= 16 && rows !== cols; },
        );
        const rows = r1 + r2 - 1, cols = c1 + c2 - 1, tot = rows * cols;
        return {
          q: `同学们排成一个长方形队列做操（每行人数相同）。${A}站在队里，从前往后数是第 ${r1} 个，从后往前数是第 ${r2} 个；从左往右数是第 ${c1} 个，从右往左数是第 ${c2} 个。这个队列一共有多少人？`,
          answer: [num(tot, { unit: '人' })],
          steps: [
            `先算一列有几人（行数）：从前数和从后数都把${A}数了一次，多算 1 次，所以有 ${r1} + ${r2} - 1 = ${rows}（行）`,
            `再算一行有几人（列数）：从左数和从右数也把${A}多算了 1 次，所以每行有 ${c1} + ${c2} - 1 = ${cols}（人）`,
            `队列总人数 = 行数 × 每行人数：${rows} × ${cols} = ${tot}（人）`,
            `答：这个队列一共有 ${tot} 人。`,
            `易错：忘了减 1，直接把 ${r1} + ${r2} 或 ${c1} + ${c2} 当成行数和列数`,
          ],
          hint: '先分别算出队列有多少行、每行有多少人（注意本人被数了两次）',
        };
      }
      if (t === 1) {
        const cross = r.chance(0.65);
        const [N, a, b] = r.until(
          () => [r.int(16, 36), r.int(5, 28), r.int(5, 28)],
          ([n0, x, y]) => x < n0 && y < n0 && (cross ? x + y >= n0 + 3 : x + y <= n0 - 1),
        );
        const between = cross ? a + b - N - 2 : N - a - b;
        return {
          q: `一排有 ${N} 个同学。从左往右数，${A}排第 ${a} 个；从右往左数，${B}排第 ${b} 个。${A}和${B}之间有多少人？`,
          answer: [num(between, { unit: '人' })],
          steps: cross
            ? [
              `先比一比：${a} + ${b} = ${a + b}，比总人数 ${N} 还多，说明两人交叉重叠了（${B}在${A}的左边）`,
              `重叠的那一段（包括${A}和${B}在内）一共有：${a + b} - ${N} = ${a + b - N}（人）`,
              `题目问的是“之间”，不含${A}和${B}两人本身：${a + b - N} - 2 = ${between}（人）`,
              `验算：从左数${A}是第 ${a} 个，${B}是第 ${N} - ${b} + 1 = ${N - b + 1} 个，中间有 ${a} - ${N - b + 1} - 1 = ${between} 人 ✓`,
            ]
            : [
              `先比一比：${a} + ${b} = ${a + b}，小于总人数 ${N}，说明两人没有交叉重叠`,
              `从左到${A}有 ${a} 人，从右到${B}有 ${b} 人，剩下的就是两人之间的人`,
              `${N} - ${a} - ${b} = ${between}（人）`,
              `答：${A}和${B}之间有 ${between} 人。`,
            ],
          hint: `先把 ${a} 和 ${b} 加起来，和总人数 ${N} 比一比：有没有重叠？`,
        };
      }
      const cross = r.chance(0.65), k = r.int(2, 7);
      const [a, b] = r.until(() => [r.int(k + 3, 20), r.int(k + 3, 20)], ([x, y]) => x !== y);
      const N = cross ? a + b - k - 2 : a + b + k;
      return {
        q: `同学们排成一排。从左往右数，${A}排第 ${a} 个；从右往左数，${B}排第 ${b} 个。已知${A}和${B}之间有 ${k} 人，且${cross ? `${B}在${A}的左边` : `${A}在${B}的左边`}。这一排一共有多少人？`,
        answer: [num(N, { unit: '人' })],
        steps: cross
          ? [
            `画一画位置：${B}在${A}的左边，所以从左数到${A}（${a} 人）已经把${B}和中间的 ${k} 人都数进去了`,
            `从右数到${B}（${b} 人）又把${A}和中间的 ${k} 人数了一遍，所以重复数了 ${k} + 2 = ${k + 2}（人）`,
            `总人数 = ${a} + ${b} - ${k + 2} = ${N}（人）`,
            `验算：从左数${B}是第 ${N} - ${b} + 1 = ${N - b + 1} 个，${A}是第 ${a} 个，中间有 ${a} - ${N - b + 1} - 1 = ${k} 人 ✓`,
          ]
          : [
            `画一画位置：${A}在${B}的左边，从左数到${A}（${a} 人）和从右数到${B}（${b} 人）没有重叠`,
            `再加上中间的 ${k} 人就是总人数：${a} + ${b} + ${k} = ${N}（人）`,
            `答：这一排一共有 ${N} 人。`,
          ],
        hint: '在草稿纸上标出两人的左右顺序，看看哪一段被数了两次',
      };
    },
  },
];

export default [...TIME, ...ORAL, ...MEAS, ...ADDSUB, ...TIMES, ...MUL, ...PERIM, ...FRAC, ...SET];
