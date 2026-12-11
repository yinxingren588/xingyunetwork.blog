# 星域网络

面向简体中文读者的二次元网络服务博客。使用 Astro、Tailwind CSS 和 MDX 生成静态站点，正式域名设为 `https://xingyunetwork.blog`。

## 本地运行

需要 Node.js 22.12 或更新版本。PowerShell 中可使用 `npm.cmd`。

```powershell
npm.cmd ci
npm.cmd run dev
```

开发服务器启动后会打印本地预览地址。运行 `npm.cmd run check` 检查类型，再用 `npm.cmd run build` 生成 `dist/`。可用 `npm.cmd run preview` 预览构建结果。

## 关键词和路径

| 路径 | 主关键词 | 内容边界 |
| --- | --- | --- |
| `/` | 机场推荐 | 综合选购、常用检查标准与专题入口 |
| `/nodes/` | 节点推荐 | 按地区、网络和用途试选节点 |
| `/proxy/` | 梯子推荐 | 比较订阅代理、VPN 应用与自行管理 |
| `/vpn/` | VPN | 隧道、路由和隐私边界 |
| `/airport-nodes/` | 机场节点 | 入口、出口、中转和线路标签 |
| `/premium/` | 优质机场 | 可靠性、客服与条款透明度 |
| `/high-end/` | 高端机场 | 专线覆盖、峰值容量与冗余 |
| `/budget/` | 性价比机场 | 流量倍率、重置和实际成本 |
| `/vpn-recommendation/` | VPN推荐 | 按设备、隐私与付费条款选购 |

专题标题、关键词、正文与相关链接集中在 `src/data/topics.ts`。在 `src/content/articles/` 新增 Markdown 或 MDX 即可发布文章。使用 `topic` 指向表中的专题路径名，综合选购相关文章使用 `home`。用 `keyword` 记录文章的长尾词，`published` 与 `updated` 需反映实际发布与修改日期。

## 品牌与榜单

在 `src/data/brands.json` 填写品牌的唯一 `slug` 和 `name`，并提供 `officialUrl` 或 `affiliateUrl`。推广链接会自动标注。可用 `summary` 补充品牌介绍。

每个 `plans` 条目包含 `name`、`price`、`period`、`traffic` 和 `line`。价格填写该周期的人民币支付总额，月度额度和一次性总量明确区分。可设置品牌通用的 `planReference`（`url`、`kind` 和可选的资料日期 `date`），或用条目级 `source` 指向该条的出处。品牌自述用 `brand`，第三方公开资料用 `public`。独立的线路出处可放在 `lineReference`，差异可用 `planNotes` 记录。`verifiedOn` 保存本站查阅资料的日期（YYYY-MM-DD）。有可复现的评测时可填写 `rank.position` 和 `rank.evidence`。品牌详情和对比页从同一份数据生成。

## 部署和 Bing

将 `dist/` 部署到支持目录索引及自定义 `404.html` 的静态托管环境。正式域名生效后查看首页与 `/robots.txt`，然后在 Bing Webmaster Tools 完成域名验证并提交 `/sitemap-index.xml`。

IndexNow 按变更页面提交。将申请得到的密钥配置为构建环境变量 `INDEXNOW_KEY` 后重新构建，构建会生成站点根目录验证文件。部署后，用同一个环境变量和需提交的路径运行命令。

```powershell
npm.cmd run indexnow -- / /nodes/ /blog/peak-hour-testing/
```

命令先检查线上验证文件，再向 [IndexNow](https://www.indexnow.org/faq) 提交。开发和普通构建不会发出提交请求。

## 原创插画

全站背景使用 `public/images/space-panorama.webp`。内置 ImageGen 以原有银发领航员立绘为参考，扩展为蓝色行星、轨道空间站和观景甲板的宽幅场景。领航员头像源自初版立绘，可收起或在本次浏览期间隐藏。

全站背景提示词

> Edit the attached silver-haired, blue-eyed anime navigator artwork into a full-bleed, widescreen 16:9 wallpaper for the same Chinese sci-fi blog. Preserve this exact original adult character's face, silver hair, blue crystal barrette and white-and-navy high-neck uniform. Recompose her at center-right, face centered around x=76% and y=33%, with clear space above her head and room to crop on mobile. Show her head through waist, not an oversized head cropped at the top. Extend the world to every edge of the frame, especially the formerly empty left side: richly atmospheric cobalt nebula, distant stars, cyan orbital paths, a prominent ring-shaped futuristic space station in the upper left distance and a faint navy metallic observation-deck rim below. A large ice-blue planetary horizon arches behind the navigator. Left-middle must contain visibly drawn science-fiction environment but be darker and lower-contrast in sapphire tones to support white live text over it, with no big bright highlight behind the text. Keep the bottom quarter cinematic deep blue with visible dim stars and blue circuitry for translucent web cards. High-end Japanese anime concept art, dramatic crystalline cyan light, crisp and elegant. Edge-to-edge uninterrupted illustration. No flat black fields, no text, no numbers, no logos, no UI panels, no borders, no watermark.

初版立绘提示词

> Landscape 3:2 premium original anime key art for xingyunetwork.blog website, image only no words. Midnight cobalt and clear icy cyan palette. Center-right large waist-up portrait of an ORIGINAL fictional adult female star navigator, long silver-white hair drifting left in zero gravity, bright crystalline blue eyes, elegant opaque white and navy futuristic navigator uniform with cobalt accents, asymmetric blue hairclip, poised warm expression, gazing toward viewer. Head and eyes at upper third, face fully visible, occupy right 55% of canvas. In background an enormous luminous pale blue planet limb and faint geometric orbit lines, sparse stars and a small retro-futurist space station silhouette. Leftmost third falls off into uniform very dark ink navy #080d22 for an HTML title overlay. Crisp high-end Japanese anime concept art, refined linework, dramatic cobalt rim light, rich contrast, no purple, no magenta, no text, no logos, no panels, no watermark.
