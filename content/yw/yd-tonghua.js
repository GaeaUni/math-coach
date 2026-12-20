// 阅读理解 · 童话寓言神话：30 篇（原创童话、改写的古代寓言 / 伊索寓言、中外神话和民间传说；前 10 篇中等，后 20 篇偏难），每篇 5~6 道选择题
import { reading } from './kit.js';
import A from './data/yd-tonghua-1.js';
import B from './data/yd-tonghua-2.js';
import C from './data/yd-tonghua-3.js';

export default [
  reading({
    id: 'yw-yd-tonghua', name: '童话寓言神话', level: 2,
    tip: '读童话、寓言、神话：理清故事的起因经过结果，抓住神奇的想象和人物的特点，想想故事告诉我们什么道理',
    passages: [...A, ...B, ...C],
  }),
];
