import { TOOLS } from '../data/tools';
import { SearchMatch } from '../types/tasklume';

const INTENT_SYNONYMS: Record<string, string[]> = {
  compress: ['shrink', 'smaller', 'reduce', 'minify', 'optimize', 'lightweight'],
  merge: ['combine', 'join', 'append', 'together', 'bind', 'concat'],
  split: ['separate', 'divide', 'cut', 'break', 'pages'],
  extract: ['pull', 'pick', 'select', 'keep', 'pages'],
  crop: ['trim', 'cut', 'frame', 'square', 'aspect'],
  resize: ['scale', 'dimensions', 'width', 'height', 'thumbnail', 'px'],
  convert: ['turn', 'change', 'transform', 'export', 'format'],
  color: ['hex', 'rgb', 'hsl', 'eyedropper', 'palette', 'swatch', 'pick'],
  duplicate: ['dedupe', 'unique', 'repeat', 'repeated'],
  clean: ['strip', 'tidy', 'sanitize', 'spaces', 'unwrap', 'html'],
  count: ['length', 'words', 'characters', 'letters', 'bytes', 'reading'],
  percent: ['percentage', 'discount', 'tax', 'margin', 'increase', 'decrease'],
  date: ['days', 'calendar', 'birthday', 'age', 'working', 'business'],
  time: ['hours', 'minutes', 'duration', 'shift', 'timesheet', 'elapsed'],
  average: ['mean', 'median', 'mode', 'stats', 'deviation', 'sum'],
  unit: ['km', 'miles', 'kg', 'lbs', 'celsius', 'fahrenheit', 'mb', 'gb', 'inches', 'cm'],
  json: ['payload', 'api', 'pretty', 'validate', 'lint', 'csv', 'excel'],
  encode: ['decode', 'base64', 'url', 'percent', 'entity', 'escape', 'unescape'],
  summarize: ['tldr', 'summary', 'condense', 'brief', 'takeaways'],
  email: ['rewrite', 'reply', 'message', 'professional', 'polite'],
};

function expandQueryTokens(rawQuery: string): string[] {
  const cleaned = rawQuery
    .toLowerCase()
    .replace(/[^a-z0-9\s/_-]+/g, ' ')
    .trim();
  if (!cleaned) return [];

  const tokens = cleaned.split(/\s+/).filter((t) => t.length >= 2);
  const expanded = new Set<string>(tokens);

  for (const token of tokens) {
    for (const [root, syns] of Object.entries(INTENT_SYNONYMS)) {
      if (token === root || syns.includes(token)) {
        expanded.add(root);
        syns.forEach((s) => expanded.add(s));
      }
    }
  }

  return Array.from(expanded);
}

export function searchTools(query: string, limit = 8): SearchMatch[] {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return [];

  const rawTokens = trimmed.split(/\s+/).filter(Boolean);
  const expandedTokens = expandQueryTokens(trimmed);

  const scored: SearchMatch[] = [];

  for (const tool of TOOLS) {
    let score = 0;
    let matchedTerm: string | undefined;

    const nameLower = tool.name.toLowerCase();
    const descLower = tool.shortDescription.toLowerCase();
    const catLower = tool.category.toLowerCase();
    const keywordsLower = tool.keywords.map((k) => k.toLowerCase());
    const synonymsLower = tool.synonyms.map((s) => s.toLowerCase());

    if (nameLower === trimmed) {
      score += 120;
      matchedTerm = tool.name;
    } else if (nameLower.includes(trimmed)) {
      score += 80;
      matchedTerm = tool.name;
    }

    if (keywordsLower.some((k) => k.includes(trimmed))) {
      score += 65;
      matchedTerm = matchedTerm || keywordsLower.find((k) => k.includes(trimmed));
    }

    if (synonymsLower.some((s) => s.includes(trimmed))) {
      score += 55;
      matchedTerm = matchedTerm || synonymsLower.find((s) => s.includes(trimmed));
    }

    for (const token of rawTokens) {
      if (nameLower.includes(token)) score += 28;
      if (catLower.includes(token)) score += 16;
      if (descLower.includes(token)) score += 14;
      if (keywordsLower.some((k) => k.includes(token))) score += 24;
      if (synonymsLower.some((s) => s.includes(token))) score += 20;
    }

    for (const ext of expandedTokens) {
      if (rawTokens.includes(ext)) continue;
      if (nameLower.includes(ext)) score += 10;
      if (keywordsLower.some((k) => k.includes(ext))) score += 9;
      if (synonymsLower.some((s) => s.includes(ext))) score += 8;
      if (descLower.includes(ext)) score += 5;
    }

    if (score > 0) {
      if (tool.popular) score += 2;
      scored.push({ tool, score, matchedTerm });
    }
  }

  return scored.sort((a, b) => b.score - a.score).slice(0, limit);
}
