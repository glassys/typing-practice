import type { ChallengeContent } from '../types';

export const challengeContents: ChallengeContent[] = [
  {
    id: 'en-fox',
    title: 'The Quick Brown Fox',
    author: '经典全字母句',
    content: 'The quick brown fox jumps over the lazy dog.',
    mode: 'EN',
    difficulty: 'easy',
  },
  {
    id: 'en-gettysburg',
    title: '葛底斯堡演说（节选）',
    author: 'Abraham Lincoln',
    content: 'Four score and seven years ago our fathers brought forth on this continent, a new nation, conceived in Liberty, and dedicated to the proposition that all men are created equal.',
    mode: 'EN',
    difficulty: 'medium',
  },
  {
    id: 'zh-lunyu',
    title: '论语·学而（节选）',
    author: '孔子',
    content: '学而时习之，不亦说乎？有朋自远方来，不亦乐乎？人不知而不愠，不亦君子乎？',
    mode: 'ZH',
    difficulty: 'easy',
  },
  {
    id: 'zh-hometown',
    title: '故乡（节选）',
    author: '鲁迅',
    content: '其实地上本没有路，走的人多了，也便成了路。',
    mode: 'ZH',
    difficulty: 'easy',
  },
  {
    id: 'code-fizzbuzz',
    title: 'FizzBuzz',
    author: '经典编程题',
    content: 'for (let i = 1; i <= 100; i++) {\n  if (i % 15 === 0) {\n    console.log("FizzBuzz");\n  } else if (i % 3 === 0) {\n    console.log("Fizz");\n  } else if (i % 5 === 0) {\n    console.log("Buzz");\n  } else {\n    console.log(i);\n  }\n}',
    mode: 'CODE',
    difficulty: 'easy',
  },
  {
    id: 'code-binary-search',
    title: '二分查找',
    author: '经典算法',
    content: 'function binarySearch(arr: number[], target: number): number {\n  let left = 0;\n  let right = arr.length - 1;\n  while (left <= right) {\n    const mid = Math.floor((left + right) / 2);\n    if (arr[mid] === target) return mid;\n    if (arr[mid] < target) left = mid + 1;\n    else right = mid - 1;\n  }\n  return -1;\n}',
    mode: 'CODE',
    difficulty: 'medium',
  },
];
