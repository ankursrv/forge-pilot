export function replaceOccurrences(
  content: string,
  query: string,
  replacement: string
): { content: string; count: number } {
  if (!query) return { content, count: 0 }
  const parts = content.split(query)
  return { content: parts.join(replacement), count: parts.length - 1 }
}
