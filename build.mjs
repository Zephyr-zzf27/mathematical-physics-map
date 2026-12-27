/**
 * Build script for Zephyr-zzf27/mathematical-physics-map interactive web atlas.
 * Compiles all authentic complex-analysis-map notes + math-physics-methods notes
 * into docs/data.js, parses [[wikilinks]] into a real prerequisite DAG,
 * copies figures and offline KaTeX/Marked vendor bundles into docs/.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DOCS = path.join(ROOT, 'docs');
const VENDOR = path.join(DOCS, 'vendor');
const SITE_TOOLS = 'C:\\Users\\21562\\.gemini\\antigravity\\scratch\\site-tools\\node_modules';

fs.mkdirSync(DOCS, { recursive: true });
fs.mkdirSync(VENDOR, { recursive: true });
fs.mkdirSync(path.join(DOCS, 'figures'), { recursive: true });

// 1. Copy offline KaTeX & Marked assets
function copyRecursive(src, dst) {
  if (!fs.existsSync(src)) return;
  const st = fs.statSync(src);
  if (st.isDirectory()) {
    fs.mkdirSync(dst, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dst, entry));
    }
  } else {
    fs.copyFileSync(src, dst);
  }
}

const katexDist = path.join(SITE_TOOLS, 'katex', 'dist');
copyRecursive(path.join(katexDist, 'katex.min.js'), path.join(VENDOR, 'katex.min.js'));
copyRecursive(path.join(katexDist, 'katex.min.css'), path.join(VENDOR, 'katex.min.css'));
copyRecursive(path.join(katexDist, 'contrib', 'auto-render.min.js'), path.join(VENDOR, 'auto-render.min.js'));
copyRecursive(path.join(katexDist, 'fonts'), path.join(VENDOR, 'fonts'));
copyRecursive(path.join(SITE_TOOLS, 'marked', 'lib', 'marked.umd.js'), path.join(VENDOR, 'marked.umd.js'));

// 2. Copy SVG figures
const figSrc = path.join(ROOT, 'assets', 'figures');
const figures = [];
if (fs.existsSync(figSrc)) {
  for (const f of fs.readdirSync(figSrc).sort()) {
    if (f.endsWith('.svg')) {
      fs.copyFileSync(path.join(figSrc, f), path.join(DOCS, 'figures', f));
      figures.push(f);
    }
  }
}

// 3. Parse frontmatter and wikilinks
function parseNote(filePath, group, category, orderHint = 99) {
  let raw = fs.readFileSync(filePath, 'utf8');
  let tags = [];
  let aliases = [];
  const fmMatch = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n(?:---\r?\n)?/);
  let body = raw;
  if (fmMatch) {
    const fm = fmMatch[1];
    body = raw.slice(fmMatch[0].length).trim();
    const tMatch = fm.match(/tags:\s*\[([^\]]*)\]/);
    if (tMatch) tags = tMatch[1].split(',').map(s => s.trim()).filter(Boolean);
    const aMatch = fm.match(/aliases:\s*\[([^\]]*)\]/);
    if (aMatch) aliases = aMatch[1].split(',').map(s => s.trim()).filter(Boolean);
  }
  // Fix relative figure paths for docs/
  body = body.replace(/\(\.\.\/\.\.\/assets\/figures\//g, '(./figures/');
  body = body.replace(/\(\.\.\/assets\/figures\//g, '(./figures/');

  const baseName = path.basename(filePath, '.md');
  const h1 = body.match(/^#\s+(.+)$/m);
  const title = h1 ? h1[1].trim() : baseName;

  // Extract [[wikilinks]]
  const links = new Set();
  for (const m of body.matchAll(/\[\[([^\]|#]+)(?:#[^\]|]+)?(?:\|[^\]]+)?\]\]/g)) {
    links.add(m[1].trim());
  }

  // Extract one-sentence summary
  const ess = body.match(/> \[!essence\][^\n]*\n(?:>\s*)?([^\n]+)/);
  const summary = ess ? ess[1].replace(/\*\*/g, '').trim() : title;

  return {
    id: baseName,
    title,
    group,
    category,
    orderHint,
    tags,
    aliases,
    links: [...links],
    summary,
    markdown: body,
  };
}

// Ordered chapters for Complex Analysis Map
const complexOrder = [
  ['复数与复平面', 'Ch.1 复数与复平面', 1],
  ['复平面区域与复变函数', 'Ch.1 复数与复平面', 2],
  ['初等复函数', 'Ch.2 解析函数', 3],
  ['复导数与解析函数', 'Ch.2 解析函数', 4],
  ['柯西-黎曼方程与调和函数', 'Ch.2 解析函数', 5],
  ['复积分', 'Ch.3 复积分', 6],
  ['柯西积分定理', 'Ch.3 复积分', 7],
  ['柯西积分公式与高阶导数', 'Ch.3 复积分', 8],
  ['最大模原理与代数基本定理', 'Ch.3 复积分', 9],
  ['幂级数', 'Ch.4 级数与奇点', 10],
  ['泰勒级数', 'Ch.4 级数与奇点', 11],
  ['洛朗级数', 'Ch.4 级数与奇点', 12],
  ['孤立奇点与零点', 'Ch.4 级数与奇点', 13],
  ['留数与留数定理', 'Ch.5 留数与拓扑', 14],
  ['留数在实积分中的应用', 'Ch.5 留数与拓扑', 15],
  ['辐角原理与鲁歇定理', 'Ch.5 留数与拓扑', 16],
  ['共形映射', 'Ch.6 共形映射', 17],
  ['分式线性变换', 'Ch.6 共形映射', 18],
  ['初等映射与边值问题', 'Ch.6 共形映射', 19],
  ['傅里叶级数与傅里叶积分', 'Ch.7 傅里叶变换', 20],
  ['傅里叶变换及其性质', 'Ch.7 傅里叶变换', 21],
  ['δ函数与卷积', 'Ch.7 傅里叶变换', 22],
  ['离散傅里叶变换与采样定理', 'Ch.7 傅里叶变换', 23],
  ['复数矩阵与快速傅里叶变换', 'Ch.7 傅里叶变换', 24],
  ['拉普拉斯变换', 'Ch.8 拉普拉斯变换', 25],
  ['拉普拉斯变换的性质', 'Ch.8 拉普拉斯变换', 26],
  ['拉普拉斯逆变换', 'Ch.8 拉普拉斯变换', 27],
  ['拉普拉斯变换解微分方程', 'Ch.8 拉普拉斯变换', 28],
];

const nuclearOrder = [
  ['分离变量法与亥姆霍兹方程', '核工程数理方程', 41],
  ['斯特姆-刘维尔本征值问题', '核工程数理方程', 42],
  ['贝塞尔函数与柱形堆芯通量', '核工程数理方程', 43],
  ['勒让德多项式与各向异性散射', '核工程数理方程', 44],
  ['球谐函数与输运角展开', '核工程数理方程', 45],
  ['格林函数与点源扩散核', '核工程数理方程', 46],
  ['拉普拉斯变换与反应堆传递函数', '核工程数理方程', 47],
  ['傅里叶变换与中子慢化年龄理论', '核工程数理方程', 48],
  ['矩阵指数与贝特曼衰变链', '核工程数理方程', 49],
  ['复变共形映射与堆芯导热边值', '核工程数理方程', 50],
];

const notes = [];
const complexDir = path.join(ROOT, 'complex-analysis-map', 'concepts');
const orderMap = new Map(complexOrder.map(([name, cat, ord]) => [name, { cat, ord }]));

for (const f of fs.readdirSync(complexDir).filter(x => x.endsWith('.md'))) {
  const base = path.basename(f, '.md');
  const meta = orderMap.get(base) || { cat: '复变函数', ord: 35 };
  notes.push(parseNote(path.join(complexDir, f), 'complex', meta.cat, meta.ord));
}

const threadsDir = path.join(ROOT, 'complex-analysis-map', 'threads');
fs.readdirSync(threadsDir).filter(x => x.endsWith('.md')).sort().forEach((f, idx) => {
  notes.push(parseNote(path.join(threadsDir, f), 'thread', '跨章思想主线', 30 + idx));
});

const reviewPath = path.join(ROOT, 'complex-analysis-map', '复习与错题.md');
if (fs.existsSync(reviewPath)) {
  notes.push(parseNote(reviewPath, 'thread', '复习与错题', 39));
}

const nucDir = path.join(ROOT, 'math-physics-methods', 'concepts');
const nucMap = new Map(nuclearOrder.map(([name, cat, ord]) => [name, { cat, ord }]));
for (const f of fs.readdirSync(nucDir).filter(x => x.endsWith('.md'))) {
  const base = path.basename(f, '.md');
  const meta = nucMap.get(base) || { cat: '核工程数理方程', ord: 55 };
  notes.push(parseNote(path.join(nucDir, f), 'nuclear', meta.cat, meta.ord));
}

notes.sort((a, b) => a.orderHint - b.orderHint);

// Build normalized ID lookup and real directed DAG edges
const idSet = new Set(notes.map(n => n.id));
const aliasToId = new Map();
for (const n of notes) {
  aliasToId.set(n.id, n.id);
  for (const al of n.aliases) aliasToId.set(al, n.id);
}

const edges = [];
const edgeKeySet = new Set();
for (const n of notes) {
  for (const rawTarget of n.links) {
    const resolved = aliasToId.get(rawTarget);
    if (resolved && resolved !== n.id && idSet.has(resolved)) {
      const k = `${n.id}->${resolved}`;
      if (!edgeKeySet.has(k)) {
        edgeKeySet.add(k);
        edges.push({ source: n.id, target: resolved });
      }
    }
  }
}

const payload = {
  generatedAt: new Date().toISOString(),
  stats: {
    totalNotes: notes.length,
    complexNodes: notes.filter(n => n.group === 'complex').length,
    threadNodes: notes.filter(n => n.group === 'thread').length,
    nuclearNodes: notes.filter(n => n.group === 'nuclear').length,
    totalEdges: edges.length,
    figures: figures.length,
  },
  figures,
  figCaptions: {},
  notes,
  edges,
};

// Merge English academic companion notes & metadata (preserving authentic Chinese originals)
const enPath = path.join(ROOT, 'scripts', 'en_companion.json');
if (fs.existsSync(enPath)) {
  const enData = JSON.parse(fs.readFileSync(enPath, 'utf8'));
  const catEnMap = enData.categories || {};
  const noteEnMap = enData.notes || {};
  payload.figCaptions = enData.figures || {};
  for (const n of payload.notes) {
    const en = noteEnMap[n.id] || {};
    n.categoryEn = catEnMap[n.category] || n.category;
    n.titleEn = en.titleEn || n.title;
    n.shortEn = en.shortEn || n.titleEn;
    n.markdownEn = en.markdownEn || n.markdown;
  }
}

fs.writeFileSync(
  path.join(DOCS, 'data.js'),
  `window.MATHPHYS_DATA = ${JSON.stringify(payload)};\n`,
  'utf8'
);
fs.writeFileSync(path.join(DOCS, '.nojekyll'), '', 'utf8');
console.log('MATHPHYS_BUILD_OK', payload.stats);
