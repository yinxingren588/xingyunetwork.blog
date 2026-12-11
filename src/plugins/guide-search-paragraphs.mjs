function textOf(node) {
  if (node.type === 'text') return node.value;
  return node.children?.map(textOf).join('') ?? '';
}

export default function guideSearchParagraphs() {
  return (tree, file) => {
    if (!/\/invisible-guides\/[^/]+\.md$/.test(file.path?.replaceAll('\\', '/') ?? '')) return;

    const paragraphs = [];
    function visit(node) {
      if (node.type === 'element' && node.tagName === 'p') {
        const text = textOf(node).replace(/\s+/g, ' ').trim();
        if (text) {
          const id = `guide-paragraph-${paragraphs.length + 1}`;
          node.properties.id = id;
          node.properties.tabIndex = -1;
          paragraphs.push({ id, text });
        }
      }
      node.children?.forEach(visit);
    }
    visit(tree);
    file.data.astro ??= {};
    file.data.astro.frontmatter ??= {};
    file.data.astro.frontmatter.guideSearchParagraphs = paragraphs;
  };
}
