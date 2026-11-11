/* 从 sleep-kb-site/data.js 重新生成 papers.json / papers.csv / stats.json
 *
 * 用法（在仓库目录下）：
 *   node export.js ..\sleep-kb-site\data.js
 *   node export.js "D:\path\to\data.js"
 *
 * data.js 不进本仓库（它在站点项目里），这里只读取它导出的全局变量：
 *   SITE_PAPERS / SITE_SUBFIELDS_CN / SITE_SUBFIELD_ORDER
 */
const fs = require("fs");
const vm = require("vm");
const path = require("path");

const arg = process.argv[2];
if (!arg) {
  console.error("用法: node export.js <data.js 的路径>");
  process.exit(1);
}
const DATA = path.resolve(arg);
if (!fs.existsSync(DATA)) {
  console.error("找不到文件: " + DATA);
  process.exit(1);
}
const OUT = __dirname;

const ctx = { console: console };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(DATA, "utf8"), ctx, { filename: path.basename(DATA) });

const PAPERS = ctx.SITE_PAPERS;
const SUBCN = ctx.SITE_SUBFIELDS_CN;
if (!Array.isArray(PAPERS)) {
  console.error("data.js 里没有 SITE_PAPERS，确认路径是否正确");
  process.exit(1);
}

const TYPE_CN = {
  original: "原始研究",
  review: "综述",
  milestone: "里程碑",
  guideline: "指南",
  "meta-analysis": "荟萃分析",
  preprint: "预印本",
};

/* 站点里用 X:\ 开头的本地路径会被 builder 脱敏，这里同样清掉 */
function clean(s) {
  return String(s == null ? "" : s).replace(/X:\\[^\s"]*/g, "").replace(/\s+/g, " ").trim();
}

const rows = PAPERS.map(function (p) {
  const doi = clean(p.doi);
  const pmid = clean(p.pmid);
  return {
    id: p.id,
    title_cn: clean(p.title_cn),
    title_en: clean(p.title_en),
    authors: Array.isArray(p.authors) ? p.authors.map(clean) : [],
    journal: clean(p.journal),
    year: p.year ? String(p.year) : "",
    volume: clean(p.volume),
    issue: clean(p.issue),
    pages: clean(p.pages),
    doi: doi,
    pmid: pmid,
    pmcid: clean(p.pmcid),
    type: clean(p.type),
    type_cn: TYPE_CN[p.type] || "",
    is_preprint: !!p.is_preprint,
    open_access: !!p.open_access,
    citation_count: typeof p.citations === "number" ? p.citations : null,
    subfields: (p.subfields || []).map(function (s) {
      return { id: s, name_cn: SUBCN[s] || "" };
    }),
    tags: (p.tags || []).map(clean),
    summary_cn: clean(p.summary_cn),
    significance_cn: clean(p.why_it_matters),
    doi_url: doi ? "https://doi.org/" + doi : "",
    pubmed_url: pmid ? "https://pubmed.ncbi.nlm.nih.gov/" + pmid + "/" : "",
    page_url: "https://sleeplens.cn/paper/" + p.id,
  };
});

fs.writeFileSync(path.join(OUT, "papers.json"), JSON.stringify(rows, null, 2) + "\n", "utf8");

function cell(v) {
  if (v == null) return "";
  const s = Array.isArray(v) ? v.join("；") : String(v);
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
const cols = [
  "id", "title_cn", "title_en", "authors", "journal", "year", "volume", "issue", "pages",
  "doi", "pmid", "pmcid", "type", "type_cn", "is_preprint", "open_access", "citation_count",
  "subfields", "tags", "summary_cn", "significance_cn", "doi_url", "pubmed_url", "page_url",
];
const csv = [cols.join(",")]
  .concat(
    rows.map(function (r) {
      return cols
        .map(function (c) {
          const v = r[c];
          if (c === "subfields") return cell(v.map(function (s) { return s.id + " " + s.name_cn; }));
          if (c === "is_preprint" || c === "open_access") return cell(v ? "是" : "否");
          return cell(v);
        })
        .join(",");
    })
  )
  .join("\r\n");
fs.writeFileSync(path.join(OUT, "papers.csv"), "\uFEFF" + csv + "\r\n", "utf8");

const stat = {
  papers: rows.length,
  with_doi: rows.filter(function (r) { return r.doi; }).length,
  with_pmid: rows.filter(function (r) { return r.pmid; }).length,
  open_access: rows.filter(function (r) { return r.open_access; }).length,
  preprints: rows.filter(function (r) { return r.is_preprint; }).length,
  year_min: Math.min.apply(null, rows.map(function (r) { return parseInt(r.year, 10) || 9999; })),
  year_max: Math.max.apply(null, rows.map(function (r) { return parseInt(r.year, 10) || 0; })),
  tags: Array.from(new Set([].concat.apply([], rows.map(function (r) { return r.tags; })))).length,
  by_type: {},
  by_subfield: {},
};
rows.forEach(function (r) {
  stat.by_type[r.type_cn || r.type] = (stat.by_type[r.type_cn || r.type] || 0) + 1;
  (r.subfields || []).forEach(function (s) {
    stat.by_subfield[s.name_cn] = (stat.by_subfield[s.name_cn] || 0) + 1;
  });
});
fs.writeFileSync(path.join(OUT, "stats.json"), JSON.stringify(stat, null, 2) + "\n", "utf8");

console.log("导出完成：" + rows.length + " 篇");
console.log("DOI " + stat.with_doi + " / PMID " + stat.with_pmid + " / OA " + stat.open_access + " / 预印本 " + stat.preprints);
console.log("年份 " + stat.year_min + "–" + stat.year_max + " / 标签 " + stat.tags + " 个");
