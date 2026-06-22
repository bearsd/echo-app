/**
 * 哈希 → 吉卜力大地色板。低饱和，像水彩画。
 * 用于：memo 卡片左侧情绪色条 / tag 配色
 */

type Palette = {
  bar: string;
  bg: string;
  text: string;
};

// 12 套吉卜力大地色 - 阳光、草地、海、土、麦穗、苔藓、夕阳等
const PALETTE: Palette[] = [
  // 阳光黄
  { bar: "bg-amber-400", bg: "bg-amber-100/80 dark:bg-amber-900/30", text: "text-amber-800 dark:text-amber-200" },
  // 草地绿
  { bar: "bg-lime-500", bg: "bg-lime-100/80 dark:bg-lime-900/30", text: "text-lime-800 dark:text-lime-200" },
  // 天空蓝
  { bar: "bg-sky-400", bg: "bg-sky-100/80 dark:bg-sky-900/30", text: "text-sky-700 dark:text-sky-200" },
  // 夕阳橙
  { bar: "bg-orange-400", bg: "bg-orange-100/80 dark:bg-orange-900/30", text: "text-orange-700 dark:text-orange-200" },
  // 苔藓绿
  { bar: "bg-emerald-500", bg: "bg-emerald-100/80 dark:bg-emerald-900/30", text: "text-emerald-700 dark:text-emerald-200" },
  // 麦穗金
  { bar: "bg-yellow-500", bg: "bg-yellow-100/80 dark:bg-yellow-900/30", text: "text-yellow-800 dark:text-yellow-200" },
  // 陶土红
  { bar: "bg-red-400", bg: "bg-red-100/70 dark:bg-red-900/30", text: "text-red-700 dark:text-red-200" },
  // 雾灰青
  { bar: "bg-teal-400", bg: "bg-teal-100/80 dark:bg-teal-900/30", text: "text-teal-700 dark:text-teal-200" },
  // 烟紫
  { bar: "bg-violet-400", bg: "bg-violet-100/70 dark:bg-violet-900/30", text: "text-violet-700 dark:text-violet-200" },
  // 河蓝
  { bar: "bg-blue-400", bg: "bg-blue-100/80 dark:bg-blue-900/30", text: "text-blue-700 dark:text-blue-200" },
  // 浆果紫
  { bar: "bg-fuchsia-400", bg: "bg-fuchsia-100/70 dark:bg-fuchsia-900/30", text: "text-fuchsia-700 dark:text-fuchsia-200" },
  // 苹果绿
  { bar: "bg-green-500", bg: "bg-green-100/80 dark:bg-green-900/30", text: "text-green-700 dark:text-green-200" },
];

function hashStr(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

export function paletteForMemo(id: number) {
  return PALETTE[id % PALETTE.length];
}

export function paletteForTag(name: string) {
  return PALETTE[hashStr(name) % PALETTE.length];
}
