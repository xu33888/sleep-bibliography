# 睡眠研究文献库 · 中文索引（349 篇）

一个可复用的**睡眠科学文献结构化数据集**：349 篇核心论文的元数据（DOI / PMID / 期刊 / 年份 / 类型）、人工核对的中文标题、中文摘要要点，以及按 11 个主题的归类。

数据同时驱动 <https://sleeplens.cn>（睡眠机制知识库）的文献页，本仓库是其可直接下载的版本。

## 文件

| 文件 | 说明 |
|---|---|
| `papers.json` | 主数据，349 条，UTF-8，缩进 2 空格，便于 diff |
| `papers.csv` | 同一份数据的表格版（带 BOM，Excel 直接打开不乱码） |
| `stats.json` | 汇总统计（类型、主题、DOI/PMID 覆盖率、年份范围） |
| `export.js` | **生成上面三个文件的脚本**，读站点项目的 `data.js`，输出可复现 |

改数据不要手改 JSON —— 手改会让 CSV 与统计和 JSON 对不上。正确做法见文末「更新数据」。

## 字段

| 字段 | 类型 | 说明 |
|---|---|---|
| `id` | string | 库内编号，`P001`–`P349`，与站点页面 URL 对应 |
| `title_cn` | string | 中文标题（人工撰写，不是机器翻译） |
| `title_en` | string | 原文标题（保留出版方书写，含大小写与标点） |
| `authors` | string[] | 作者，`姓 缩写` 形式，按原文顺序，不做截断 |
| `journal` | string | 期刊名（原文写法） |
| `year` | string | 出版年 |
| `volume` / `issue` / `pages` | string | 卷、期、页码（文章号形式如 `zsag255` 亦按原样保留） |
| `doi` | string | DOI，去掉 `https://doi.org/` 前缀 |
| `pmid` / `pmcid` | string | PubMed / PMC 编号，缺失为空串 |
| `type` | string | `original` / `review` / `milestone` / `guideline` / `meta-analysis` / `preprint` |
| `type_cn` | string | 类型中文名 |
| `is_preprint` | boolean | 是否预印本（同一研究的预印本与正式版会同时存在，见下方说明） |
| `open_access` | boolean | 是否开放获取 |
| `citation_count` | number\|null | 采集时的被引次数快照 |
| `subfields` | object[] | `[{id, name_cn}]`，11 个主题之一或多个 |
| `tags` | string[] | 主题标签，全库共 413 个 |
| `summary_cn` | string | 中文摘要要点（人工撰写，非官方摘要译文） |
| `significance_cn` | string | 这条记录为什么值得读 / 证据强度与局限 |
| `doi_url` / `pubmed_url` / `page_url` | string | 三个现成链接；`page_url` 指向站点上的中文解读页 |

## 统计

- 349 篇，年份跨度 **1976–2026**（`stats.json` 的 `year_max` 显示 2027，因 `P180` 期刊卷期标为 2027 年，实际 2026-10 已在线发表）
- 有 DOI **347** 篇、有 PMID **342** 篇、开放获取 **154** 篇、预印本 **7** 篇
- 类型：原始研究 184 / 综述 100 / 荟萃分析 31 / 里程碑 18 / 指南 9 / 预印本 7
- 主题（一篇可属多个）：睡眠障碍病理生理 129、助眠成分与营养干预 77、睡眠分期与神经电生理 44、内分泌代谢与生长发育 44、昼夜节律与视交叉上核 42、类淋巴系统与代谢废物清除 31、神经递质调控 22、记忆巩固与海马—皮层重放 17、睡眠稳态与腺苷 14、睡眠遗传学与个体差异 10、突触稳态假说 9

## 数据是怎么来的

1. 从 PubMed / Europe PMC 取元数据（标题、作者、期刊、DOI、PMID），**不抓取全文**；
2. 逐条核对 DOI 与 PMID 是否对应同一篇文献；对 DOI 返回 403 的 4 篇，改用 PMID 核验；
3. 中文标题与中文摘要是**人工撰写的概括**，不是原文摘要的翻译，因此不含原文措辞；
4. 分主题归类按"这篇研究主要贡献落在哪个机制问题"判断，一篇可多属。

已知缺口（都写进了站点的方法页）：

- 5 条记录没有摘要可读（评论、勘误类），`summary_cn` 只能依据标题转述，条目内会注明；
- 7 条预印本与正式版成对存在（如 `P102`/`P103`、`P107`/`P108`），**不是两条独立证据**，`is_preprint` 已标出；
- `citation_count` 是采集当天快照，不随后续增长更新；
- 极少数期刊名带副标题（如 `Journal of clinical sleep medicine : JCSM : ...`），保留原文未做规范化。

## 使用

```js
const papers = require("./papers.json");
const byDoi = Object.fromEntries(papers.filter(p => p.doi).map(p => [p.doi, p]));
console.log(byDoi["10.1016/0165-1781(89)90047-4"].title_cn);
```

## 更新数据

这三个数据文件由脚本生成，不手改：

```bash
# 1. 在站点项目里增删文献（改 sleep-kb-site/data.js）
# 2. 重新生成
node export.js ../sleep-kb-site/data.js
# 3. 提交
git add -A && git commit -m "新增 P175：xxx"
git push
```

生成是**幂等**的：数据没变时重复执行，`papers.json` 的 SHA-256 不变，git 不会产生空提交噪音。

## 引用

在论文、课程作业或文章里用到这份索引时，请引用数据集本身（引用具体论文时仍请引用论文原文）：

> 霁川. (2026). 睡眠机制知识库：349 篇睡眠研究文献的中文书目索引与摘要要点（1976–2026）[Data set]. Zenodo. https://doi.org/10.5281/zenodo.24215444

- **概念 DOI**（**推荐**，始终指向最新版本）：`10.5281/zenodo.24215444`
- **版本 DOI**（固定指向某一个版本，需写明引的是哪一版）：v1.0.0（174 篇）= `10.5281/zenodo.24215445`；v1.1.0（349 篇）发布后见 Zenodo 记录页的「Versions」列表
- 仓库里的 `papers.json` 跟随站点更新，可能比 Zenodo 上已发布的版本更新；引用时若要求版本可复现，请用版本 DOI，并在文中写明版本号
- 机器可读的引用信息见 [`CITATION.cff`](CITATION.cff)

## 许可

- **编译成果与中文文字**（`title_cn`、`summary_cn`、`significance_cn`、`tags`、归类）：[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.zh)，转载或再分发请注明来源。许可全文见 [`LICENSE`](LICENSE)，署名方式与例外条款见 [`NOTICE.md`](NOTICE.md)。
- **原始文献的元数据**（标题原文、作者、期刊、DOI、PMID）属于客观书目事实，版权归各出版方所有；本仓库不包含任何原文全文。
- 引用原始论文时，请引用论文本身，而不是本仓库。

## 免责

本数据集是文献整理，**不构成医疗建议**，不能替代医生诊断。涉及症状、用药、治疗的问题请就医。

## 纠错

发现编号错位、DOI 失效、归类错误：提 issue，或邮件联系作者（见仓库 profile / 站点 `关于` 页）。
