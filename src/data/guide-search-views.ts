import { getSearchTerms } from './guide-search-text';

export const returnedGuideParam = 'openedGuide';
export const guideUnreadOnlyParam = 'unread';

export interface GuideSearchResult {
  id: string;
  anchor?: string;
}

export function guideViewKey(query: string, category: string) {
  return `xingyu-guide-views:${JSON.stringify([getSearchTerms(query).sort(), category])}`;
}

export function saveGuideResults(key: string, results: GuideSearchResult[]) {
  try {
    sessionStorage.setItem(`${key}:results`, JSON.stringify(results));
  } catch {}
}

export function getGuideResults(key: string): GuideSearchResult[] {
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(`${key}:results`) ?? 'null');
    if (Array.isArray(saved)) return saved;
  } catch {}
  return [];
}

export function getGuideViews(key: string): { recent: string | null; viewed: string[] } {
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) ?? 'null');
    if (Array.isArray(saved?.viewed)) {
      return {
        recent: typeof saved.recent === 'string' ? saved.recent : null,
        viewed: saved.viewed.filter((id: unknown) => typeof id === 'string'),
      };
    }
  } catch {}
  return { recent: null, viewed: [] };
}

export function recordGuideView(query: string, category: string, id: string) {
  const key = guideViewKey(query, category);
  const { viewed } = getGuideViews(key);
  try {
    sessionStorage.setItem(key, JSON.stringify({ recent: id, viewed: [...new Set([...viewed, id])] }));
  } catch {}
}
