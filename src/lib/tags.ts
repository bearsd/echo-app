/**
 * 从 memo 内容里提取 #标签。
 * 规则：
 * - 必须以 # 开头，后面紧跟字母/数字/中文/_/- 一个或多个
 * - 不能是 markdown 标题（行首 #开头后面有空格）—— 我们要求 # 后立刻是合法字符
 * - 不能是 ## 或更多 # 开头的 markdown 标题
 * - 同一条 memo 内去重，保留原始大小写
 */
const TAG_RE = /(?:^|[\s\p{P}])#([\p{L}\p{N}_一-鿿][\p{L}\p{N}_\-一-鿿]{0,49})(?=$|[\s\p{P}])/gu;

export function extractTags(content: string): string[] {
  if (!content) return [];
  const found = new Set<string>();
  // 移除 markdown 代码块（避免里面的 # 被当 tag）
  const cleaned = content
    .replace(/```[\s\S]*?```/g, "")
    .replace(/`[^`]*`/g, "");
  // 跳过 markdown 标题行（^#+ 空格）
  const lines = cleaned.split("\n").map((line) => {
    if (/^\s{0,3}#{1,6}\s/.test(line)) return "";
    return line;
  });
  const text = lines.join("\n");
  let m: RegExpExecArray | null;
  TAG_RE.lastIndex = 0;
  while ((m = TAG_RE.exec(text))) {
    const tag = m[1];
    // 全数字不当 tag（防止 "#100" 这种 issue 引用风格）
    if (/^\d+$/.test(tag)) continue;
    found.add(tag);
  }
  return Array.from(found);
}
