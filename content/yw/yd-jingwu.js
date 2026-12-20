// 阅读理解 · 写景状物：30 篇原创短文（前 10 篇中等，后 20 篇偏难），每篇 5~6 道选择题
import { reading } from './kit.js';
import A from './data/yd-jingwu-1.js';
import B from './data/yd-jingwu-2.js';
import C from './data/yd-jingwu-3.js';

export default [
  reading({
    id: 'yw-yd-jingwu',
    name: '写景状物',
    tip: '读写景状物的文章：抓住描写的顺序（时间、空间、游览顺序）和景物的特点，体会作者的感情',
    level: 2,
    passages: [...A, ...B, ...C],
  }),
];
