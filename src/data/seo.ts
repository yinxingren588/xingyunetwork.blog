export function breadcrumbs(site: URL, trail: [string, string][]) {
  const entries: [string, string][] = [['首页', '/'], ...trail];
  return {
    '@type': 'BreadcrumbList',
    itemListElement: entries.map(([name, path], index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      item: new URL(`${import.meta.env.BASE_URL.replace(/\/$/, '')}${path}`, site).href,
    })),
  };
}
