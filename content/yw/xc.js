// 修辞手法（新版，不分年级，全集）：辨别修辞手法、比喻与拟人辨析、修辞作用与运用。
import { cover, pickOne } from './kit.js';
import { BIYU, FEIBIYU, NIREN, KUAZHANG, PAIBI, SHEWEN, FANWEN, DUIOU, ZUOYONG } from './data/ju-xiuci.js';
import { XC_BIYU_MORE, XC_FEIBIYU_MORE, XC_DUIOU_MORE } from './data/xc-bianbie.js';
import { XC_ZY_NEW, XC_BUQUAN } from './data/xc-zuoyong.js';

const UNIT = '修辞手法';
const ALL_KINDS = ['比喻', '拟人', '夸张', '排比', '设问', '反问', '对偶'];
const XC_TIP = {
  比喻: '比喻：把一种事物比作另一种不同的事物（常有「像、好像、仿佛、宛如、犹如、是」）',
  拟人: '拟人：把事物当作人来写，赋予它人的动作、语言、神态或心情',
  夸张: '夸张：故意把事物的特点往大里说或往小里说，超过实际情况',
  排比: '排比：三个或三个以上结构相同、语气一致的分句或短语连在一起',
  设问: '设问：先提出问题，紧接着自己回答（自问自答）',
  反问: '反问：用疑问的语气表达确定的意思，只问不答，答案就在问句里',
  对偶: '对偶：两句字数相等、结构相同、词性相对、意思相关',
  没有运用修辞: '带「像、好像、仿佛」的句子不一定是比喻：同类比较、猜测、想象、举例都不是比喻',
};
const XC_CONF = { 比喻: '拟人', 拟人: '比喻', 夸张: '比喻', 排比: '对偶', 设问: '反问', 反问: '设问', 对偶: '排比' };

function xcWhy(it) {
  switch (it.r) {
    case '比喻': return `把「${it.ben}」比作「${it.yu}」，两种不同事物有相似点，是比喻`;
    case '拟人': return `「${it.act}」是人才有的动作或神态，把「${it.w}」当作人来写，是拟人`;
    case '夸张': return `故意把「${it.w}」说得远远超出实际，是夸张`;
    case '排比': return '连用三个或三个以上结构相同、语气一致的部分，增强气势，是排比';
    case '设问': return '先提出一个问题，紧接着自己给出了答案（自问自答），是设问';
    case '反问': return '用问句表达非常确定的意思，只问不答，是反问';
    case '对偶': return '前后两句字数相等、结构相同、工整相对，是对偶';
    case '没有运用修辞': return it.why;
  }
  return '';
}

// ---------- 1. 辨别修辞手法（124 条：七种修辞 + 16 条「像/好像」非比喻陷阱）----------
const BIANBIE_ITEMS = [
  ...BIYU.slice(0, 10).map((x) => ({ ...x, r: '比喻', likeWord: true })),
  ...XC_BIYU_MORE.slice(0, 10).map((x) => ({ ...x, r: '比喻', likeWord: /像|仿佛|宛如|犹如/.test(x.ci) })),
  ...NIREN.slice(0, 18).map((x) => ({ ...x, r: '拟人' })),
  ...KUAZHANG.filter((x) => !x.s.includes('一百遍')).slice(0, 16).map((x) => ({ ...x, r: '夸张' })),
  ...PAIBI.slice(0, 16).map((x) => ({ ...x, r: '排比' })),
  ...FANWEN.slice(0, 14).map((x) => ({ ...x, r: '反问' })),
  ...SHEWEN.slice(0, 14).map((x) => ({ ...x, r: '设问' })),
  ...DUIOU.filter((x) => !x.s.includes('风声雨声')).slice(0, 6).map((x) => ({ ...x, r: '对偶' })),
  ...XC_DUIOU_MORE.map((x) => ({ ...x, r: '对偶' })),
  ...FEIBIYU.slice(0, 8).map((x) => ({ ...x, r: '没有运用修辞' })),
  ...XC_FEIBIYU_MORE.slice(0, 8).map((x) => ({ ...x, r: '没有运用修辞' })),
];

// ---------- 2. 比喻与拟人辨析（96 条，全部互不重复的句子）----------
// 找本体 16 + 找喻体 16 + 找比喻词 14 + 真假比喻 30（12 真 + 18 假）+ 比喻 vs 拟人 20（10 比喻 + 10 拟人）
const BIYU_NIREN_ITEMS = [
  ...BIYU.slice(0, 16).map((x) => ({ k: 'ben', ...x })),
  ...BIYU.slice(16, 32).map((x) => ({ k: 'yu', ...x })),
  ...XC_BIYU_MORE.slice(0, 10).map((x) => ({ k: 'ci', ...x })),
  ...BIYU.slice(32, 36).map((x) => ({ k: 'ci', ci: '像', ...x })),
  ...BIYU.slice(36, 48).map((x) => ({ k: 'yn', yes: true, ...x })),
  ...FEIBIYU.slice(0, 14).map((x) => ({ k: 'yn', yes: false, ...x })),
  ...XC_FEIBIYU_MORE.slice(0, 4).map((x) => ({ k: 'yn', yes: false, ...x })),
  ...BIYU.slice(48, 58).map((x) => ({ k: 'bn', r: '比喻', ...x })),
  ...NIREN.slice(0, 10).map((x) => ({ k: 'bn', r: '拟人', ...x })),
];

// ---------- 3. 修辞作用与运用（96 条：76 条修辞作用 + 20 条按要求选修辞补全）----------
const ZUOYONG_ITEMS = [
  ...ZUOYONG.map((x) => ({ k: 'zy', ...x })),
  ...XC_ZY_NEW.map((x) => ({ k: 'zy', ...x })),
  ...XC_BUQUAN.map((x) => ({ k: 'bq', ...x })),
];

// ======================================================================
export default [
  // 1. 辨别修辞手法
  cover({
    id: 'yw-xc-bianbie', unit: UNIT, name: '辨别修辞手法', level: 2,
    tip: '认清七种修辞特点：比喻、拟人、夸张、排比、设问、反问、对偶；注意带「像/好像」不一定是比喻',
    items: BIANBIE_ITEMS,
    genItem(r, it) {
      let opts;
      if (it.r === '没有运用修辞') {
        opts = ['没有运用修辞', '比喻', '拟人', '夸张'];
      } else if (it.r === '比喻' && it.likeWord) {
        // 带比喻词的真比喻也放入「没有运用修辞」，防止看选项猜答案
        opts = ['比喻', '没有运用修辞', '拟人', r.pick(['夸张', '排比'])];
      } else {
        const conf = XC_CONF[it.r];
        opts = [it.r, conf, ...r.sample(ALL_KINDS.filter((k) => k !== it.r && k !== conf), 2)];
      }
      const conf = it.r === '没有运用修辞' ? '比喻' : XC_CONF[it.r];
      return {
        q: `下面这句话运用了什么修辞手法？\n${it.s}`,
        answer: [pickOne(r, opts)],
        steps: [
          '判断修辞先抓句子核心特点，再对照每种修辞的定义；遇到「像/好像/仿佛」要先看是不是两种不同事物打比方',
          XC_TIP[it.r],
          xcWhy(it),
          ...(conf && opts.includes(conf) ? [`注意区分${XC_TIP[conf]}`] : []),
        ],
        hint: '先找句中关键标志：有没有把甲比作乙、赋予物人的动作、明显夸大、三项并列、自问自答、只问不答或工整对仗？',
      };
    },
  }),

  // 2. 比喻与拟人辨析
  cover({
    id: 'yw-xc-biyu-niren', unit: UNIT, name: '比喻与拟人辨析', level: 2,
    tip: '比喻有三要素（本体、喻体、比喻词），必须是两种不同事物；拟人是把物当作人来写，赋予人的动作或心情',
    items: BIYU_NIREN_ITEMS,
    genItem(r, it) {
      if (it.k === 'ben' || it.k === 'yu') {
        const askBen = it.k === 'ben';
        const ans = askBen ? it.ben : it.yu;
        const other = askBen ? it.yu : it.ben;
        return {
          q: `这个比喻句的「${askBen ? '本体' : '喻体'}」是什么？\n${it.s}`,
          answer: [pickOne(r, [ans, other, it.o])],
          steps: [
            '比喻句中，被比的事物叫本体，拿来打比方的事物叫喻体',
            `这句话把「${it.ben}」比作「${it.yu}」`,
            `本体是「${it.ben}」，喻体是「${it.yu}」；「${it.o}」既不是本体也不是喻体`,
            `所以选「${ans}」`,
          ],
          hint: '先在心里说出「把什么比作了什么」：前面的是本体，后面的是喻体',
        };
      }
      if (it.k === 'ci') {
        return {
          q: `这个比喻句中的「比喻词」是什么？\n${it.s}`,
          answer: [pickOne(r, [it.ci, it.ben, it.yu, it.o])],
          steps: [
            '比喻词是连接本体和喻体的词，常见的有「像、好像、仿佛、宛如、犹如、是、成了、变成」',
            `这句话把本体「${it.ben}」和喻体「${it.yu}」用「${it.ci}」连接起来`,
            `所以比喻词是「${it.ci}」`,
          ],
          hint: '找连接本体和喻体的那个词（「像、仿佛、宛如、犹如、是、成了」等）',
        };
      }
      if (it.k === 'yn') {
        const ans = it.yes ? '是比喻句' : '不是比喻句';
        const wrong = it.yes ? '不是比喻句' : '是比喻句';
        return {
          q: `判断：下面这句话是不是比喻句？\n${it.s}`,
          answer: [pickOne(r, [ans, wrong])],
          steps: [
            '比喻句必须把一种事物比作另一种不同的事物；带「像/好像/仿佛」却表比较、猜测、想象、举例的，都不是比喻句',
            it.yes ? `把「${it.ben}」比作「${it.yu}」，两种不同事物有相似点` : it.why,
            `所以选「${ans}」`,
          ],
          hint: '问自己两个问题：有没有两种不同的事物？它们有没有相似的地方？',
        };
      }
      const other = it.r === '比喻' ? '拟人' : '比喻';
      return {
        q: `下面这句话运用的是比喻还是拟人？\n${it.s}`,
        answer: [pickOne(r, [it.r, other])],
        steps: [
          '区分比喻和拟人：比喻要把甲比作另一种事物（有喻体）；拟人是把物当作人，让它有人才有的动作、神态或心情',
          it.r === '比喻'
            ? `这句话把「${it.ben}」比作「${it.yu}」，有明确的喻体，没有赋予它人的动作或心情，是比喻`
            : `「${it.act}」是人才有的动作或神态，把「${it.w}」当作人来写，没有拿别的东西来打比方，是拟人`,
          `所以选「${it.r}」`,
        ],
        hint: '看句子里是出现了「另一种事物（喻体）」，还是出现了「人才有的动作、心情」',
      };
    },
  }),

  // 3. 修辞作用与运用
  cover({
    id: 'yw-xc-zuoyong', unit: UNIT, name: '修辞作用与运用', level: 2,
    tip: '分析修辞作用：先认准手法，再看把什么写成了什么、突出了什么特点或增强了什么语气；补写句子要紧扣修辞要求',
    items: ZUOYONG_ITEMS,
    genItem(r, it) {
      if (it.k === 'bq') {
        return {
          q: `按要求把下面的句子补充成一个【${it.req}】，选最恰当的一项：\n${it.stem}{0}`,
          answer: [pickOne(r, [it.ok, ...it.d.map((x) => x.s)])],
          steps: [
            `题目要求补成【${it.req}】，既要语意衔接自然，又要真正用上${it.req.replace('句', '')}手法`,
            `「${it.ok}」${it.why}`,
            `「${it.d[0].s}」${it.d[0].why}；「${it.d[1].s}」${it.d[1].why}`,
            `所以选「${it.ok}」`,
          ],
          hint: `先想清楚【${it.req}】的核心特征，再把四个选项接在后面逐一检查`,
        };
      }
      const pair = (s) => { const m = s.match(/把(.+?)比作(.+?)，/); return m ? [m[1], m[2]] : null; };
      const okPair = pair(it.ok);
      const whyNo = (s) => {
        const name = (s.match(/^运用(.+?)，/) || [])[1];
        if (name && name !== it.r) return `「${s}」修辞手法认错了，这句用的是${it.r}`;
        const p = pair(s);
        if (okPair && p && p[0] === okPair[1] && p[1] === okPair[0]) return `「${s}」把本体和喻体说反了`;
        const nm = s.match(/把(.+?)当作(.+?)来写/), om = it.ok.match(/把(.+?)当作人来写/);
        if (nm && nm[2] !== '人') return `「${s}」说反了，拟人是把事物当作人来写`;
        if (nm && om && nm[1] !== om[1]) return `「${s}」对象说错了，这句是把「${om[1]}」当作人来写`;
        if (/减弱/.test(s)) return `「${s}」说错了，${it.r}是加强语气而不是减弱语气`;
        return `「${s}」写出的特点或表达的意思与原句不符`;
      };
      const no2 = r.sample(it.no, 2);
      return {
        q: `下面这句话用了什么修辞，有什么表达效果？选最恰当的一项。\n${it.s}`,
        answer: [pickOne(r, [it.ok, ...it.no])],
        steps: [
          '答修辞作用三步走：①认准修辞手法；②看清本体喻体或描写对象；③结合句意说出写出了什么特点、增强了什么语气',
          ...no2.map(whyNo),
          `所以选「${it.ok}」`,
        ],
        hint: '先判断句子用了什么修辞，再核对选项里说的对象和特点是不是和原句一致',
      };
    },
  }),
];
