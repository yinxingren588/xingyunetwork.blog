export const normalizeSearchText = (value: string) => value.normalize('NFKC').toLowerCase();
export const guideResultsScrollParam = 'resultsScroll';

export interface GuideSearchBlock {
  id: string;
  text: string;
}

export function getSearchTerms(query: string) {
  return [...new Set(normalizeSearchText(query.slice(0, 100).trim()).split(/\s+/).filter(Boolean))];
}

type Match = { start: number; end: number };

export function getMatches(value: string, terms: string[]) {
  const positions: Match[] = [];
  let folded = '';
  // Fold characters for matching while retaining offsets into the displayed text.
  for (const part of value.matchAll(/\P{M}\p{M}*|\p{M}+/gu)) {
    const key = normalizeSearchText(part[0]);
    const position = { start: part.index, end: part.index + part[0].length };
    folded += key;
    for (let i = 0; i < key.length; i++) positions.push(position);
  }

  const matches: Match[] = [];
  for (const term of terms) {
    for (let index = folded.indexOf(term); index !== -1; index = folded.indexOf(term, index + 1)) {
      matches.push({ start: positions[index].start, end: positions[index + term.length - 1].end });
    }
  }
  const merged: Match[] = [];
  for (const match of matches.sort((a, b) => a.start - b.start)) {
    const previous = merged.at(-1);
    if (previous && match.start < previous.end) previous.end = Math.max(previous.end, match.end);
    else merged.push(match);
  }
  return merged;
}

export function markedText(value: string, matches: Match[], start = 0, end = value.length) {
  const fragment = document.createDocumentFragment();
  let cursor = start;
  for (const match of matches) {
    const from = Math.max(cursor, match.start);
    const to = Math.min(end, match.end);
    if (from >= to) continue;

    const mark = document.createElement('mark');
    mark.textContent = value.slice(from, to);
    fragment.append(value.slice(cursor, from), mark);
    cursor = to;
  }
  fragment.append(value.slice(cursor, end));
  return fragment;
}

export function highlightElement(element: HTMLElement, terms: string[]) {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);

  const matches = getMatches(nodes.map(({ data }) => data).join(''), terms)
    .map((range) => ({ range, parts: [] as HTMLElement[] }));
  let offset = 0;
  for (const node of nodes) {
    const end = offset + node.data.length;
    const overlaps = matches.filter(({ range }) => range.start < end && range.end > offset);
    if (overlaps.length) {
      const localMatches = overlaps.map(({ range }) => ({ start: range.start - offset, end: range.end - offset }));
      const fragment = markedText(node.data, localMatches);
      fragment.querySelectorAll('mark').forEach((mark, index) => overlaps[index].parts.push(mark));
      node.replaceWith(fragment);
    }
    offset = end;
  }
  return matches.map(({ parts }) => parts);
}
