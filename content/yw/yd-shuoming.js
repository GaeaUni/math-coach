// 阅读理解 · 说明文（16 篇）+ 非连续性文本（8 篇）+ 现代诗和小古文（8 篇），共 32 篇，3 个题型
import { reading } from './kit.js';
import S1 from './data/yd-shuoming-1.js';
import S2 from './data/yd-shuoming-2.js';
import F from './data/yd-shuoming-3.js';
import P from './data/yd-shuoming-4.js';

export default [
  reading({ id: 'yw-yd-shuoming', name: '说明文', tip: '读说明文：找出说明的对象和它的特点，认识列数字、举例子、作比较、打比方等说明方法', level: 2, passages: [...S1, ...S2] }),
  reading({ id: 'yw-yd-feilianxu', name: '非连续性文本', tip: '读几则材料（通知、表格、说明书、新闻……）：先看清每则材料讲什么，再按问题去对应的材料里找信息', level: 3, passages: F }),
  reading({ id: 'yw-yd-shiwen', name: '现代诗和小古文', tip: '读诗看想象和情感，读小古文先借助注释弄懂每句话的意思，再想道理', level: 3, passages: P }),
];
