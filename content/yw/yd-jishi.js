// 阅读理解 · 写人记事：30 篇原创记叙文（前 10 篇中等，后 20 篇偏难），每篇 5~6 道选择题
import { reading } from './kit.js';
import A from './data/yd-jishi-1.js';
import B from './data/yd-jishi-2.js';
import C from './data/yd-jishi-3.js';

export default [
  reading({
    id: 'yw-yd-jishi', name: '写人记事', level: 2,
    tip: '读记叙文：先理清起因、经过、结果，再从人物的语言、动作、神态、心理体会人物的品质和心情',
    passages: [...A, ...B, ...C],
  }),
];
