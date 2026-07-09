# SKILL: AdonisJS 6 文档汉化工程经验

> **本文件由 AI 生成**：使用 CodeBuddy（编程助手，https://www.codebuddy.ai）驱动，底层模型为 **Hy3**。
> 内容为一次真实的「AdonisJS v6 英文文档 → 简体中文站」汉化 + 搜索修复 + 部署工程复盘，
> 供后续同类「英文技术文档 → 中文静态站」项目（尤其是还要翻译 Lucid / EdgeJS 等剩余章节时）学习复用。
>
> 目标读者：接手同类 AdonisJS v6（dimer 静态文档站）汉化、在 **Windows** 上开发、计划部署到
> **Cloudflare Pages / Netlify / 任意静态托管**的工程师。
>
> 与 `SKILL-adonisjs7doctranslation.md` 的区别：v7 是 `ace build` 动态站（可 node 也可静态），
> **本 v6 starter 是纯静态站**，生产**不需要 Node 进程**，`bin/serve.ts` 仅本地开发用。坑也更碎（搜索/路径/二进制都手动填过）。

---

## 1. 项目背景与需求全貌

把 AdonisJS v6 官方英文文档站（基于 dimer 的静态文档 starter）汉化为简体中文单语站，并上线。
工程中陆续出现的需求与任务：

1. **翻译正文**：按 `TRANSLATION_GUIDE.md` 规范翻译 `content/docs/**/*.md`（代码块/链接/专有名词保留原文）。
2. **修代码块/图片显示**：早期约 14 篇文档渲染异常，已修复（不在本复盘重点）。
3. **搜索中文化**：原站用 Algolia DocSearch（apiKey 是官方站的），中文站根本搜不到/搜到官方英文结果 → 决定换成**本地静态 Pagefind**。
4. **修搜索框 UI**：换引擎后搜索框消失、样式错位。
5. **修搜索结果 404**：结果链接带 `.html`，点击进不去。
6. **修构建阻塞**：Windows 下 OG 图生成 `sharp.toFile` 报 `unable to open for write`，每篇都挂。
7. **部署**：确认纯静态，把 `dist/` 直传 Cloudflare Pages，`_redirects` 原生生效。
8. **沉淀经验**：产出本 SKILL 文件。

---

## 2. 技术栈速览（影响排障思路）

- **AdonisJS v6 + dimer**：`content/docs/**/*.md` → dimer markdown → Edge.js 模板 → 预渲染静态 HTML。
- **@dimerapp/docs-theme**：文档主题（含 header 搜索框、侧边栏、代码高亮）。
- **Vite 5 + Alpine.js**：前端资源与轻交互（主题切换、目录高亮、搜索触发）。
- **Pagefind v1.5.2**（`@pagefind/default-ui` + `pagefind` 命令行）：纯静态全文搜索，构建期扫描 HTML 生成 `pagefind` 索引，运行时纯前端。
- **sharp**：构建期生成 OG 社交分享图（PNG）。

关键构建链（`package.json`）：

```
npm run export (= npm run build)
  = vite build
  && npm run download:sponsors
  && node --import=ts-node-maintained/register/esm bin/build.ts   # 把全部 md 渲染成 dist/*.html + 生成 OG 图
  && pagefind --site dist --output-path public/pagefind          # 构建搜索索引
  && node bin/fix_pagefind_urls.cjs                              # 改写索引 url 去 .html
  (postexport) copyfiles -u 1 public/* public/**/* dist           # 把 public/ 拷进 dist（含 pagefind/og/assets/icons/_redirects）
```

- `bin/build.ts`：把每个集合条目 `writeToDisk(dist)`，并 `generateOgImage()`（sharp 出 PNG）。
- `bin/serve.ts`：**仅本地开发 SSR 服务器**（catch-all 路由按需 `entry.render()`），生产部署用不到。
- 产物 `dist/`：`guides/`（87 个 .html 页）、`assets/`、`og/`、`pagefind/`、`icons/`、`_redirects`。

---

## 3. 各问题的根因与解决办法

### 3.1 搜索引擎替换：Algolia → Pagefind（架构决策）

**表象**：中文关键词搜不到；英文关键词能搜到，但点开跳到官方英文文档站。

**根因**：原站搜索是 **Algolia DocSearch**，其 `appId`/`apiKey`/`indexName` 指向**官方站点**的索引。
中文站只是换了文案，没有自己的 Algolia 索引，所以中文无结果、英文命中官方站 → 跳官方。
这不是"换个中文索引"能解决的——Algolia 是托管服务，需要自有索引+爬虫，对纯静态汉化站不划算。

**决定**：弃用 Algolia，换成 **Pagefind**（本地静态、零后端、中文友好、可离线、免费）。

**做法**：
- `package.json`：移除 `@docsearch/js`、`@docsearch/css`；加 `@pagefind/default-ui`、`pagefind`。
- `assets/app.js`：注册 `Alpine.data('search', ...)`；点 `#docsearch .DocSearch-Button` 打开自建 `.pagefind-ui` 模态框，实例化 `new PagefindUI({ element: '#pagefind-ui', showSubResults: true, showImages: false })`；绑定 Ctrl/Cmd+K 打开、Esc 关闭，placeholder 设「搜索」。
- `assets/app.css`：`@import '@pagefind/default-ui/css/ui.css'` 替代 `@docsearch/css`。
- `package.json` 脚本：
  - `search:index` = `node bin/build.ts && pagefind --site dist --output-path public/pagefind && node bin/fix_pagefind_urls.cjs`
  - `export` 末尾同样接 `pagefind ... && node bin/fix_pagefind_urls.cjs`

> **结论**：对纯静态汉化文档站，Pagefind 是比 Algolia 更省心的选择。

### 3.2 搜索框消失（主题条件渲染陷阱）

**表象**：折腾搜索后搜索框整个没了。

**根因**：`content/config.json` 的 `search` 块被移除。而主题 `node_modules/@dimerapp/docs-theme/build/templates/header.edge` 用
`@if(search && search.appId && search.indexName && search.apiKey)` 条件渲染搜索框——块没了 → 框不渲染。

**修复**：恢复 `content/config.json` 的 `search` 块（值仍为官方死配置，但 Algolia 代码已全部移除，它**只用于门控搜索框是否渲染**）。

> **可选更干净做法**：覆盖主题的 `header.edge` 到 `templates/`，无条件渲染搜索框，从而彻底去掉对死 `search` 配置的依赖。本项目暂未做，留作后续。

### 3.3 搜索框样式错位（缺失的 flex 布局）

**表象**：搜索按钮内部图标/文字/快捷键堆叠错位。

**根因**：移除 `@docsearch/css` 同时把 `.DocSearch-Button-Container`（图标+文字的 flex 容器）布局也带走了；
主题自带的 `doc_search.css` 只有 `.DocSearch-Button` 基础样式，**不含** `.DocSearch-Button-Container` 布局。

**修复**：在 `assets/app.css` 补一套自包含的 `.DocSearch-Button*` 样式：

```css
.DocSearch-Button {
  display: flex; align-items: center; width: 100%;
  height: var(--search-input-height, 35px); padding: 0 14px;
  border: 1px solid var(--neutral-gray-6, #e3e3e8); border-radius: 6px;
  background: var(--search-bg-color, var(--neutral-gray-a4, #f2f2f4));
  color: var(--docsearch-default-text-color, #59617a);
  font-family: var(--font-sans, sans-serif); font-size: 14px;
  cursor: pointer; box-sizing: border-box;
}
.DocSearch-Button-Container { display: flex; align-items: center; flex: 1; min-width: 0; }
.DocSearch-Button .DocSearch-Search-Icon { width: 16px; height: 16px; flex-shrink: 0; color: var(--docsearch-muted-color, #6b7280); }
.DocSearch-Button-Placeholder { padding-left: 8px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.DocSearch-Button-Keys { display: flex; align-items: center; gap: 2px; margin-left: auto; padding-left: 8px; }
.DocSearch-Button-Key { display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 20px; border-radius: 4px; border: 1px solid var(--neutral-gray-6, #e3e3e8); background: var(--docsearch-key-gradient, #fff); color: var(--docsearch-muted-color, #6b7280); font-size: 12px; line-height: 1; }
```

### 3.4 【核心】搜索结果链接带 `.html` → 404

**表象**：点搜索结果进不去，404。

**排查关键（含被否定的中间假设）**：
1. 先试图用 `data-pagefind-url` 属性让 Pagefind 存干净 URL：`bin/build.ts` 在 `generateOgImage` 里注入
   `<html data-pagefind-url="${pageUrl}">`（`pageUrl` 取自 og:url 的 pathname，本就是本地干净路径）。
   **但经隔离最小测试证明**：在本项目的 Pagefind v1.5.2 下，`data-pagefind-url` **被忽略**，
   存出的 url 回退到文件系统路径（测试中设 `/my-clean-url` 仍得到 `/`）。所以此路不通（注入保留无害，但无效）。
2. 真因：Pagefind 最终把结果 url 存成磁盘路径 `/guides/basics/routing.html`（带 `.html`）。
   - 本地 `bin/serve.ts` 是 SSR，只认干净 permalink `/guides/basics/routing`，`.html` 直接 404。
   - 静态托管（CF Pages）下 `.html` 反而能直接访问，所以此坑主要在本地 dev 暴露——但干净 URL 仍是应有形态。

**修复**：新建 `bin/fix_pagefind_urls.cjs`，在 `pagefind` 产出后 gzip 改写每个 fragment 的 `url` 字段去 `.html`：

```js
const zlib = require('zlib'); const fs = require('fs'); const path = require('path');
const fragmentDir = path.join(process.cwd(), 'public', 'pagefind', 'fragment');
if (!fs.existsSync(fragmentDir)) { console.log('No pagefind index found; skipping.'); process.exit(0); }
let rewritten = 0;
for (const file of fs.readdirSync(fragmentDir)) {
  const full = path.join(fragmentDir, file);
  const buf = fs.readFileSync(full);
  let txt; try { txt = zlib.gunzipSync(buf).toString('utf8'); } catch { continue; }
  if (!txt.includes('.html')) continue;
  const replaced = txt.replace(/("url":")([^"]*?)\.html(")/g, '$1$2$3'); // 仅改 url 字段，不动正文链接
  if (replaced === txt) continue;
  fs.writeFileSync(full, zlib.gzipSync(Buffer.from(replaced)));
  rewritten++;
}
console.log(`Rewrote ${rewritten} Pagefind fragment URL(s) to clean URLs.`);
```

接入 `export` 与 `search:index`（见 3.1）。**验证**：脚本报 `Rewrote 87 Pagefind fragment URL(s)`，
二次校验 `public/pagefind/fragment` 内 0 个分片 url 仍含 `.html`；点结果可进本地页面。

> ⚠️ **增量翻译必做**：改完文档内容后必须重跑 `npm run search:index`（或 `npm run build`）重建索引并跑此脚本，
> 否则新内容搜不到、且结果可能带 `.html`。

### 3.5 Pagefind 中文语言检测 / 避免混合索引

- Pagefind 自动检测语言为 `zh-hans`（来自 HTML lang/meta）。**拼写务必用 `zh-hans` 而非 `zh-cn`**，
  否则重建时旧 `zh-cn` 与新 `zh-hans` 两套 meta 并存，形成混合索引。
- 重建索引前先清空旧产物：
  ```powershell
  Remove-Item public/pagefind -Recurse -Force
  npm run search:index
  ```
- Pagefind 对 `zh-hans` **不支持词干还原（stemming）**：搜索仍可用，但不会跨词根匹配（如「运行」≠「运行时」）。属已知限制，按需告知译者。

### 3.6 【核心】OG 图 Windows 写入失败（构建阻塞）

**表象**：`npm run build` 每篇文档都报
`png: unable to open for write` / `windows error: 系统找不到指定的文件`，
栈在 `Sharp.toFile` ← `generateOgImage`（`bin/build.ts`）。构建虽不中断（被 catch），但 OG 图全没生成。

**排查**：
- `bin/build.ts` 原代码：
  ```js
  const relativePath = relative(join(fileURLToPath(APP_ROOT), "content/docs"), entry.contentPath);
  const filename = relativePath.replace(".md", "").replace(/\//g, "-").replace("-", "_");
  const output = `public/og/${filename}.png`;
  ```
- `/\//g` 只匹配**正斜杠**。`path.relative()` 在 **Windows 返回反斜杠** `concepts\container_services.md`
  → `filename` 变成 `concepts\container_services` → `output` = `public/og/concepts\container_services.png`。
  子目录 `public/og/concepts` 不存在 → sharp 写不进去。
- **官方仓库 / Linux CI 不暴露**：那边 `path.relative()` 返回正斜杠，文件名扁平 `concepts_container_services.png`，
  直接落在已存在的 `public/og/` 下，正常。只有「Windows + 生产 build」组合触发。

**修复**（`bin/build.ts`）：

```js
import { join, relative, dirname } from "node:path";
// ...
const relativePath = relative(join(fileURLToPath(APP_ROOT), "content/docs"), entry.contentPath);
// 同时替换正/反斜杠，保证扁平且跨平台
const filename = relativePath.replace(".md", "").replace(/[\\/]+/g, "_");
const output = `public/og/${filename}.png`;
// 写前确保目录存在（保险）
if (shouldGenerateOgImage) {
  await mkdir(dirname(output), { recursive: true });
  await sharp(Buffer.from(svg)).resize(1200 * 1.1, 630 * 1.1).png().toFile(output);
}
```

**验证**：删掉一个 `public/og/xxx.png` 重跑 `node bin/build.ts`，该文件以新时间戳重新生成，不再报错。
`public/og` 目录已有 `if (!existsSync("public/og")) await mkdir(...)` 兜底，扁平文件名落其下即可。

> **跨平台安全**：Linux/macOS 路径无反斜杠 → `.replace(/[\\/]+/g,"_")` 是空操作，无回归。

### 3.7 小修：TS 类型错误

`bin/build.ts` 的 `catch (error)` 中 `error` 为 `unknown`，传给 `.failed()` 需 `string | Error`：
```js
} catch (error) {
  ace.ui.logger.action(`create ${entry.permalink}`).failed(error as string | Error);
}
```

### 3.8 OG 图域名硬编码（待办，非阻塞）

`bin/build.ts` 把 `og:image` 写成写死的 `https://v6-docs.adonisjs.com/...`：
```js
const ogImageUrl = output.replace("public/", "https://v6-docs.adonisjs.com/");
```
部署到你自己的域名后，社交分享卡片预览图会指向旧站。建议改为读 `APP_URL`（构建时经环境变量传入你的域名）。
**当前不影响构建与搜索**，仅影响分享卡片美观，留作后续。

---

## 4. 可复用的方法论清单

1. **区分「第三方服务不可用」与「本地 bug」**：Algolia 是官方托管索引，中文站本不该依赖 → 换本地方案（Pagefind），别在配置上打转。
2. **验证第三方行为用隔离最小测试**：Pagefind 是否忽略 `data-pagefind-url`，用 `/temp/pf_test` 单页 + `pagefind` 实测，证伪后改用 gzip 改写兜底。比读文档/猜更可靠。
3. **Windows 反斜杠是高频坑**：路径一律归一化到通用标准（`[\\/]+` → `_` 或 `/`），保证跨平台。本次 OG 图、历史上 v7 的 `resolveAsset` 都栽在这。
4. **dev 正常 ≠ 生产/静态正常**：搜索框渲染、SSR 干净 URL 在 `bin/serve.ts` dev 下 OK，但 `.html` 在 SSR 下 404、在静态托管下却能直接开——两套环境行为相反，要分别验证。
5. **主题条件渲染陷阱**：删/改配置前，查清主题是否依赖它门控 UI（删 `search` 块致搜索框消失）。
6. **改索引/构建产物先清后建**：避免 `zh-cn`/`zh-hans` 双 meta 混合。
7. **善用一次性 `.cjs` 脚本探查二进制产物**：Pagefind fragment 是 gzip 包，用 Node `zlib` 解压改完再压，比在 PowerShell 里硬拼转义稳得多（Windows 对引号/`$` 转义极坑）。
8. **部署前先确认产物是否真静态**：本工程 `dist/` 即完整静态站，`bin/serve.ts` 仅 dev 用，生产无需 Node 进程——别被「AdonisJS 要起服务器」的直觉误导。

---

## 5. 部署速查（纯静态，Cloudflare Pages 为例）

**核心认知**：本工程是**纯静态站点**。`npm run build` 把 Markdown 预渲染成 `dist/` 内静态 HTML + 资源 + `pagefind` 索引。
生产**不需要 Node 进程**，`bin/serve.ts` 只是本地 dev SSR。直接把 `dist/` 内容传到任意静态托管即可。

### 方式一：连 Git 自动构建（推荐）
Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git：

| 配置项 | 值 |
|------|-----|
| Framework preset | `None` |
| Build command | `npm run build` |
| Build output directory | `dist` |
| 环境变量 `NODE_VERSION` | `20`（或 22） |

以后 `git push` 自动重建部署。

### 方式二：Wrangler 直传本地 `dist/`（最快看效果）
```powershell
npx --yes wrangler pages deploy dist --project-name=adonisjs6-doc-zhhans
```
> 注意是 `dist`（目录内容铺到站点根），不是 `dist/` 或 `dist/*`，否则 URL 会变成 `/dist/...`。

### 方式三：Dashboard 拖拽上传
Create → Pages → Upload assets → 拖 `dist` 文件夹 → Deploy。

### `_redirects` 怎么起作用（用户高频疑问）
Cloudflare Pages **原生支持**输出目录根的 `_redirects`（与 Netlify 同格式）。部署时 CF 扫描 `dist/_redirects`
编译成边缘重定向规则；访客请求先匹配规则，命中即 30x 跳走，不查静态文件。本项目规则示例：
- `/ /guides/introduction` → 首页跳转（无状态码默认 302）
- `/guides /guides/preface/introduction` → 章节索引跳转
- `/guides/testing/fakes /guides/testing/mocks-and-fakes` → 旧路径改名内部跳转
- `/cookbooks/... https://v5-docs.adonisjs.com/... 308` → 外部永久跳转

**干净 URL 自动**：CF Pages 把 `/guides/introduction` 自动映射到 `introduction.html`，配合站内干净链接与
Pagefind 干净结果 URL，无需额外配置。搜索用相对路径 `/pagefind/`，跨域名无碍。

**上线后验证**（`_redirects`/干净 URL 是 CF 边缘行为，本地 `npx serve dist` 不解析，须上线后验）：
```powershell
curl -I https://你的站.pages.dev/                # 应 30x 跳 /guides/introduction
curl -I https://你的站.pages.dev/guides/introduction  # 应 200 且是 HTML
curl -I https://你的站.pages.dev/guides/testing/fakes # 应 30x 跳 mocks-and-fakes
```
上传后 `/_redirects` 文件本身可被下载（规则非秘密），无害。

> 其它平台：Netlify 同样原生认 `_redirects`；Vercel 需转成 `vercel.json`；GitHub Pages 不认 `_redirects` 且需另加 `index.html` 首页跳转。

---

## 6. 变更文件索引

| 文件 | 变更 | 对应问题 |
|------|------|----------|
| `assets/app.js` | 接入 Pagefind（Alpine `search` data、PagefindUI、自建 modal、Ctrl/Cmd+K） | 3.1 / 3.2 |
| `assets/app.css` | 换 `@pagefind/default-ui/css/ui.css`；补自包含 `.DocSearch-Button*` 样式 | 3.3 |
| `bin/build.ts` | OG 路径归一化 `[\\/]+`→`_` + `mkdir` 保险；注入 `data-pagefind-url`（无效但无害）；TS cast | 3.4 / 3.6 / 3.7 |
| `bin/fix_pagefind_urls.cjs` | **新增**：gzip 改写 fragment `url` 去 `.html` | 3.4 |
| `package.json` | 移除 `@docsearch/*`；加 `pagefind`/`@pagefind/default-ui`；`search:index`/`export` 接入 pagefind + fix | 3.1 / 3.4 |
| `content/config.json` | 恢复 `search` 块（仅门控搜索框渲染，Algolia 代码已移除） | 3.2 |
| `.gitignore` | 忽略 `public/pagefind`、`dev_*.log`、`search_*.log` | — |

---

## 7. 给后续翻译（Lucid / EdgeJS 等剩余章节）的提醒

1. 翻译只动 `content/docs/**/*.md` 正文，严格遵循 `TRANSLATION_GUIDE.md`（代码块/URL/专有名词/标签原样保留）。
2. 译完**必须重跑 `npm run search:index`**（或 `npm run build`）重建 Pagefind 索引并保持干净 URL，否则新内容搜不到。
3. 若新增/改动图片，同样需重建；Windows 下 OG 图已修好，正常构建即可。
4. 想让社交分享卡片指向你的域名，先处理 3.8 的 `og:image` 硬编码（读 `APP_URL`）。
5. 本地预览用 `npm run dev`（会起 `bin/serve.ts` SSR，端口 3333）；验证搜索/样式请**硬刷新**避免旧 bundle 缓存。

---

*本 SKILL 由 **CodeBuddy**（https://www.codebuddy.ai）驱动、**Hy3** 模型生成，作为工程知识资产提交入库；
其中不含任何密钥，密钥仅存于被忽略的 `.env*` 文件。后续翻译 Lucid / EdgeJS 等章节时，可直接复用本文件的方法论与修复脚本。*
