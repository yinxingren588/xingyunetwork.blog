const origin = 'https://xingyunetwork.blog';
const key = process.env.INDEXNOW_KEY;

async function submit(paths) {
  if (!key || !/^[a-zA-Z0-9-]{8,128}$/.test(key)) throw new Error('请设置有效的 INDEXNOW_KEY。');
  if (paths.length === 0 || paths.length > 10_000) throw new Error('请指定 1 到 10000 个变更页面路径。');

  const urls = [...new Set(paths.map((path) => {
    const url = new URL(path, origin);
    if (url.origin !== origin || url.search || url.hash || url.username || url.password) {
      throw new Error(`请使用本站不含参数或片段的 URL：${path}`);
    }
    if (!url.pathname.endsWith('/')) throw new Error(`页面路径应以 / 结尾：${path}`);
    return url.href;
  }))];

  const keyLocation = new URL(`/${key}.txt`, origin).href;
  const verification = await fetch(keyLocation, { redirect: 'error', signal: AbortSignal.timeout(10_000) });
  if (!verification.ok || (await verification.text()).trim() !== key) {
    throw new Error('线上验证文件不可用。请先使用同一个密钥构建并部署网站。');
  }

  const response = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: new URL(origin).hostname, key, keyLocation, urlList: urls }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`IndexNow 拒绝了请求（HTTP ${response.status}）。`);
  console.log(`已提交 ${urls.length} 个 URL（HTTP ${response.status}）`);
}

try {
  await submit(process.argv.slice(2));
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
