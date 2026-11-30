import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SRC_HTML = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

const SITE_ORIGIN = ['https:', '', 'vice-codex.ghostmss86.workers.dev'].join('/');
const SITEMAP_NS = ['http:', '', 'www.sitemaps.org', 'schemas', 'sitemap', '0.9'].join('/');

function extractBetween(html, startMarker, endMarker, includeEnd = false) {
  const s = html.indexOf(startMarker);
  if (s === -1) throw new Error(`Missing start marker: ${startMarker}`);
  const e = html.indexOf(endMarker, s + startMarker.length);
  if (e === -1) throw new Error(`Missing end marker: ${endMarker}`);
  return html.slice(s, includeEnd ? e + endMarker.length : e);
}

const fontLinks = extractBetween(SRC_HTML, '  <link rel="preconnect"', '  <link rel="stylesheet"');
const faqLdJson = extractBetween(SRC_HTML, '  <script type="application/ld+json">', '</head>');

const heroSection = extractBetween(SRC_HTML, '    <section class="hero-stage"', '    <nav class="wayfinding-bar"');
const livePulseStrip = extractBetween(SRC_HTML, '    <div class="live-pulse-strip"', '    <div class="resume-next-bar"');
const videosSection = extractBetween(SRC_HTML, '    <section class="section" id="videos">', '    <section class="section section-alt" id="sweep">');
const sweepSection = extractBetween(SRC_HTML, '    <section class="section section-alt" id="sweep">', '    <section class="section" id="regions">');
const regionsSection = extractBetween(SRC_HTML, '    <section class="section" id="regions">', '    <section class="section section-alt" id="mechanics">');
const mechanicsSection = extractBetween(SRC_HTML, '    <section class="section section-alt" id="mechanics">', '    <section class="section" id="arsenal">');
const arsenalSection = extractBetween(SRC_HTML, '    <section class="section" id="arsenal">', '    <section class="section section-alt" id="chapters">');
const chaptersSection = extractBetween(SRC_HTML, '    <section class="section section-alt" id="chapters">', '    <section class="section" id="checklist">');
const checklistSection = extractBetween(SRC_HTML, '    <section class="section" id="checklist">', '    <section class="section section-alt" id="lounge">');
const loungeSection = extractBetween(SRC_HTML, '    <section class="section section-alt" id="lounge">', '    <section class="section section-alt" id="sponsor">');
const sponsorSection = extractBetween(SRC_HTML, '    <section class="section section-alt" id="sponsor">', '  </main>');

let footerAndOverlays = extractBetween(SRC_HTML, '  <footer class="site-footer">', '  <script src="./cloud-config.js">');
if (!footerAndOverlays.includes('id="scrollTopBtn"')) {
  footerAndOverlays = footerAndOverlays.replace(
    '    <button type="button" class="dock-btn dock-btn-feedback"',
    '    <button type="button" class="scroll-top-btn" id="scrollTopBtn" aria-label="返回顶部">&#8593;</button>\n    <button type="button" class="dock-btn dock-btn-feedback"'
  );
}

const NAV_ITEMS = [
  { key: 'videos', label: '70 视频库', mobileLabel: '70 条高流量视频（无限滚动流）' },
  { key: 'sweep', label: '第二屏工具', mobileLabel: '区域扫荡、销赃计算与三站接力' },
  { key: 'regions', label: '六大区域', mobileLabel: '莱奥尼达六大区域与五大章节' },
  { key: 'mechanics', label: '机制密码', mobileLabel: '全玩法机制与 8 组门禁密码' },
  { key: 'arsenal', label: '超跑武器', mobileLabel: '极速超跑与传奇武器榜' },
  { key: 'checklist', label: '100% 战绩卡', mobileLabel: '100% 奖杯追踪与战绩海报' },
  { key: 'lounge', label: '社交聊天', mobileLabel: '社交聊天与交友大厅', isSocial: true }
];

const BRAND_MENU_ITEMS = [
  { key: 'home', num: '00', title: '首页 · 无限视频流', desc: '全景封面轮播 + 完整视频信息流' },
  { key: 'videos', num: '01', title: '视频库（纯无限流）', desc: '站内原位播放，下滑自动加载全部视频' },
  { key: 'sweep', num: '02', title: '第二屏工具工作台', desc: '区域扫荡清单、劫案计算器与三站接力' },
  { key: 'regions', num: '03', title: '六大区域与五大章节', desc: '莱奥尼达全景图鉴与 91 任务避坑路线' },
  { key: 'mechanics', num: '04', title: '机制与 8 组门禁密码', desc: '全图固定密码一键复制 + 核心机制速查' },
  { key: 'arsenal', num: '05', title: '超跑与 127 传奇武器', desc: '极速超跑 Top 8 与传奇武器精确点位' },
  { key: 'checklist', num: '06', title: '100% 奖杯与战绩卡', desc: '权重勾选追踪 + 一键导出 PNG 海报' },
  { key: 'lounge', num: '07', title: '社交聊天与攻略广场', desc: '实时聊天室、玩家投稿与车队交友墙', isSocial: true }
];

function buildHeader(pageKey, base) {
  const hrefFor = (k) => (k === 'home' ? (base === '.' ? './' : '../') : `${base}/${k}/`);
  const headerClass = pageKey === 'home' ? 'site-header' : 'site-header solid-header';
  const brandItems = BRAND_MENU_ITEMS.map(it => {
    const active = it.key === pageKey;
    const cls = ['brand-menu-item', it.isSocial ? 'brand-menu-social' : '', active ? 'active' : ''].filter(Boolean).join(' ');
    const aria = active ? ' aria-current="page"' : '';
    const badge = active ? '<span class="brand-menu-badge">当前</span>' : '';
    return `            <a href="${hrefFor(it.key)}" class="${cls}" role="menuitem" data-bmenu="${it.key}"${aria}>\n              <span class="brand-menu-num tabular">${it.num}</span>\n              <span class="brand-menu-copy">\n                <span class="brand-menu-title-row"><span class="brand-menu-title">${it.title}</span>${badge}</span>\n                <span class="brand-menu-desc">${it.desc}</span>\n              </span>\n            </a>`;
  }).join('\n');

  const navLis = NAV_ITEMS.map(item => {
    const cls = [item.isSocial ? 'nav-link-social' : '', pageKey === item.key ? 'active' : ''].filter(Boolean).join(' ');
    const attr = cls ? ` class="${cls}"` : '';
    const aria = pageKey === item.key ? ' aria-current="page"' : '';
    return `          <li><a href="${hrefFor(item.key)}" data-nav="${item.key}"${attr}${aria}>${item.label}</a></li>`;
  }).join('\n');

  const mobileLinks = NAV_ITEMS.map(item => {
    const cls = [item.isSocial ? 'nav-link-social' : '', pageKey === item.key ? 'active' : ''].filter(Boolean).join(' ');
    const attr = cls ? ` class="${cls}"` : '';
    const aria = pageKey === item.key ? ' aria-current="page"' : '';
    return `      <a href="${hrefFor(item.key)}" data-nav="${item.key}"${attr}${aria}>${item.mobileLabel}</a>`;
  }).join('\n');

  return `  <header class="${headerClass}" id="siteHeader">
    <div class="container header-inner">
      <div class="brand-menu-wrap">
        <button type="button" class="brand-wordmark brand-menu-btn" id="brandMenuBtn" aria-expanded="false" aria-haspopup="menu" aria-controls="brandMenuPanel">
          <span class="brand-title-text">罪城全书</span>
          <span class="brand-sub-text">VICE CODEX</span>
          <span class="brand-menu-caret" aria-hidden="true">&#9662;</span>
        </button>
        <div class="brand-menu-panel" id="brandMenuPanel" role="menu" aria-label="快速跳转独立板块" hidden>
          <div class="brand-menu-head">
            <strong id="brandMenuHeadText">快速直达全部独立板块页面</strong>
            <span class="tabular" id="brandMenuHintText">共 8 个独立页面</span>
          </div>
          <div class="brand-menu-grid">
${brandItems}
          </div>
        </div>
      </div>
      <nav aria-label="主导航">
        <ul class="nav-links">
${navLis}
        </ul>
      </nav>
      <div class="header-actions">
        <button type="button" class="lang-toggle" id="langToggleBtn" aria-label="切换中英文">EN</button>
        <button type="button" class="search-trigger" id="openSearchBtn">搜索 Cmd+K</button>
        <button type="button" class="spoiler-toggle" id="spoilerToggle" aria-pressed="false">防剧透：关</button>
        <button type="button" class="account-btn" id="openAccountBtn">登录 / 游客</button>
        <button type="button" class="btn-primary" id="openPublishBtn">发布攻略</button>
        <button type="button" class="menu-toggle" id="menuToggleBtn" aria-expanded="false" aria-controls="mobileNav">菜单</button>
      </div>
    </div>
    <nav class="mobile-nav" id="mobileNav" aria-label="移动端导航">
${mobileLinks}
      <div class="mobile-nav-tools">
        <button type="button" class="btn-secondary" id="mobileAccountBtn">登录 / 游客</button>
        <button type="button" class="btn-secondary" id="mobileLangToggleBtn">EN</button>
        <button type="button" class="btn-secondary" id="mobileSpoilerToggle" aria-pressed="false">防剧透：关</button>
        <button type="button" class="btn-secondary" id="mobileSearchBtn">全站搜索</button>
      </div>
    </nav>
  </header>`;
}

function buildWayfinding(base) {
  return `    <nav class="wayfinding-bar" id="wayfindingBar" aria-label="全站功能快速导览">
      <div class="container wayfinding-grid">
        <a href="${base}/videos/" class="wayfinding-item">
          <span class="wayfinding-num tabular">01</span>
          <span class="wayfinding-title">站内视频流</span>
          <span class="wayfinding-desc">独立页无限下滑原位播</span>
        </a>
        <a href="${base}/sweep/" class="wayfinding-item">
          <span class="wayfinding-num tabular">02</span>
          <span class="wayfinding-title">第二屏扫荡</span>
          <span class="wayfinding-desc">区域清单 + 劫案计算</span>
        </a>
        <a href="${base}/mechanics/" class="wayfinding-item">
          <span class="wayfinding-num tabular">03</span>
          <span class="wayfinding-title">8 组门禁密码</span>
          <span class="wayfinding-desc">一键复制 + 机制速查</span>
        </a>
        <a href="${base}/arsenal/" class="wayfinding-item">
          <span class="wayfinding-num tabular">04</span>
          <span class="wayfinding-title">超跑与传奇枪</span>
          <span class="wayfinding-desc">极速榜 + 127 武器</span>
        </a>
        <a href="${base}/checklist/" class="wayfinding-item">
          <span class="wayfinding-num tabular">05</span>
          <span class="wayfinding-title">100% 战绩卡</span>
          <span class="wayfinding-desc">勾选导出 PNG 海报</span>
        </a>
        <a href="${base}/lounge/" class="wayfinding-item wayfinding-highlight">
          <span class="wayfinding-num tabular">06</span>
          <span class="wayfinding-title">社交聊天大厅</span>
          <span class="wayfinding-desc">发攻略 / 找车队 / 聊天</span>
        </a>
      </div>
    </nav>`;
}

const homeVideosPreview = `    <section class="section" id="homeVideosPreview">
      <div class="container">
        <div class="section-head">
          <div>
            <h2 id="homeVideosTitle">热门实战视频快览</h2>
            <p class="section-lead">精选当前热度最高的 6 条实测攻略，点击卡片原位播放；想无限下滑刷完整信息流请进入独立视频库。</p>
            <div class="cloud-status-line tabular" id="videoCloudStatus"></div>
          </div>
          <a href="./videos/" class="btn-primary" id="homeOpenFeedBtn">进入完整无限滚动视频流 &#8594;</a>
        </div>
        <div class="video-grid" id="videoGrid"></div>
        <div class="home-quick-foot">
          <span style="font-size:var(--text-sm); color:var(--text-muted);">顶部每个菜单均为独立专题页面，切换更轻快、专注不串屏。</span>
          <div style="display:flex; gap:0.75rem; flex-wrap:wrap;">
            <a href="./mechanics/" class="btn-secondary">直达 8 组门禁密码板 &#8594;</a>
            <a href="./videos/" class="btn-primary">打开完整视频信息流 &#8594;</a>
          </div>
        </div>
      </div>
    </section>
`;

function adjustSubpageSection(secHtml) {
  return secHtml
    .replace(/class="section"/, 'class="section subpage-section"')
    .replace(/class="section section-alt"/, 'class="section section-alt subpage-section"')
    .replaceAll('href="./zh/', 'href="../zh/')
    .replaceAll('href="./en/', 'href="../en/')
    .replaceAll('data-next-href="./zh/', 'data-next-href="../zh/')
    .replaceAll('data-next-href="./en/', 'data-next-href="../en/');
}

function buildPage({ key, dir, title, desc, bodyHtml, includeFaq = false }) {
  const base = dir ? '..' : '.';
  const canonical = dir ? `${SITE_ORIGIN}/${dir}/` : `${SITE_ORIGIN}/`;
  const mainClass = dir ? ' class="subpage-main"' : '';
  const extraHead = includeFaq ? faqLdJson : '';
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="${desc}">
  <link rel="canonical" href="${canonical}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${canonical}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${desc}">
  <meta property="og:image" content="${SITE_ORIGIN}/assets/vice-city.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <title>${title}</title>
${fontLinks}  <link rel="stylesheet" href="${base}/styles.css">
${extraHead}</head>
<body data-page="${key}" data-base="${base}">
${buildHeader(key, base)}

  <main id="top"${mainClass}>
${bodyHtml}  </main>

${footerAndOverlays}  <script src="${base}/cloud-config.js"></script>
  <script src="${base}/supabase-sync.js"></script>
  <script src="${base}/i18n-en.js"></script>
  <script src="${base}/app.js"></script>
</body>
</html>
`;
}

const PAGES = [
  {
    key: 'home',
    dir: '',
    title: '罪城全书 VICE CODEX v8.1',
    desc: '罪城全书 VICE CODEX：GTA 6 全玩法实战百科，收录 1,200+ 条实测攻略视频信息流、8 组全图门禁密码速查板、6 大区域扫荡清单、127 传奇武器与 100% 奖杯战绩卡。',
    includeFaq: true,
    bodyHtml: `${heroSection}${buildWayfinding('.')}\n\n${livePulseStrip}    <div class="resume-next-bar" id="resumeNextBar" hidden aria-label="上次保存的下一步"></div>\n\n${homeVideosPreview}\n${sponsorSection}`
  },
  {
    key: 'videos',
    dir: 'videos',
    title: '实战视频信息流 - 罪城全书 VICE CODEX',
    desc: 'GTA 6 实战攻略视频独立信息流：1,200+ 条高流量实测视频，支持原位播放、全屏观看、章节筛选与下滑自动无限加载。',
    bodyHtml: `    <div class="resume-next-bar" id="resumeNextBar" hidden aria-label="上次保存的下一步"></div>\n${adjustSubpageSection(videosSection)}`
  },
  {
    key: 'sweep',
    dir: 'sweep',
    title: '主机第二屏扫荡与劫案计算器 - 罪城全书 VICE CODEX',
    desc: 'GTA 6 主机玩家第二屏实战工作台：莱奥尼达区域扫荡清单、劫案收益与销赃决策器、无剧透三站接力路线生成器。',
    bodyHtml: `    <div class="resume-next-bar" id="resumeNextBar" hidden aria-label="上次保存的下一步"></div>\n${adjustSubpageSection(sweepSection)}`
  },
  {
    key: 'regions',
    dir: 'regions',
    title: '莱奥尼达六大区域与五大章节路线 - 罪城全书 VICE CODEX',
    desc: 'GTA 6 莱奥尼达六大区域定制全景图鉴与五大章节 91 任务赚钱路线、防漏预警速查。',
    bodyHtml: `    <div class="resume-next-bar" id="resumeNextBar" hidden aria-label="上次保存的下一步"></div>\n${adjustSubpageSection(regionsSection)}\n${chaptersSection}`
  },
  {
    key: 'mechanics',
    dir: 'mechanics',
    title: '8 组全图门禁密码与核心玩法机制 - 罪城全书 VICE CODEX',
    desc: 'GTA 6 全图 8 组固定门禁与保险箱密码速查板（789987 / 031462 / CLEAVES / 085355 / 2314）与 16 项核心玩法机制解析。',
    includeFaq: true,
    bodyHtml: `    <div class="resume-next-bar" id="resumeNextBar" hidden aria-label="上次保存的下一步"></div>\n${adjustSubpageSection(mechanicsSection)}`
  },
  {
    key: 'arsenal',
    dir: 'arsenal',
    title: '极速超跑与 127 传奇武器榜 - 罪城全书 VICE CODEX',
    desc: 'GTA 6 全作极速超跑 Top 8 实测排名与 Port Gellhorn 全部 8 把传奇武器精确点位速查表。',
    bodyHtml: `    <div class="resume-next-bar" id="resumeNextBar" hidden aria-label="上次保存的下一步"></div>\n${adjustSubpageSection(arsenalSection)}`
  },
  {
    key: 'checklist',
    dir: 'checklist',
    title: '100% 奖杯追踪与战绩海报生成器 - 罪城全书 VICE CODEX',
    desc: 'GTA 6 100% 白金奖杯权重追踪清单，支持勾选进度与一键导出 1200x630 高清 PNG 战绩海报。',
    bodyHtml: `    <div class="resume-next-bar" id="resumeNextBar" hidden aria-label="上次保存的下一步"></div>\n${adjustSubpageSection(checklistSection)}`
  },
  {
    key: 'lounge',
    dir: 'lounge',
    title: 'Vice Lounge 社交聊天与攻略广场 - 罪城全书 VICE CODEX',
    desc: 'GTA 6 站内玩家实时聊天室、攻略与视频投稿广场、近 7 天真实创作者榜与 PS5/Xbox/PC 车队交友墙。',
    bodyHtml: `    <div class="resume-next-bar" id="resumeNextBar" hidden aria-label="上次保存的下一步"></div>\n${adjustSubpageSection(loungeSection)}`
  }
];

for (const page of PAGES) {
  const outPath = page.dir ? path.join(ROOT, page.dir, 'index.html') : path.join(ROOT, 'index.html');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, buildPage(page), 'utf8');
  console.log('Generated:', path.relative(ROOT, outPath));
}

const today = new Date().toISOString().slice(0, 10);
const sitemapUrls = [
  { loc: `${SITE_ORIGIN}/`, priority: '1.0' },
  { loc: `${SITE_ORIGIN}/videos/`, priority: '0.95' },
  { loc: `${SITE_ORIGIN}/mechanics/`, priority: '0.95' },
  { loc: `${SITE_ORIGIN}/sweep/`, priority: '0.9' },
  { loc: `${SITE_ORIGIN}/regions/`, priority: '0.85' },
  { loc: `${SITE_ORIGIN}/arsenal/`, priority: '0.85' },
  { loc: `${SITE_ORIGIN}/checklist/`, priority: '0.85' },
  { loc: `${SITE_ORIGIN}/lounge/`, priority: '0.85' },
  { loc: `${SITE_ORIGIN}/zh/codes/black-eagle-warehouse/`, priority: '0.9' },
  { loc: `${SITE_ORIGIN}/en/codes/black-eagle-warehouse/`, priority: '0.9' },
  { loc: `${SITE_ORIGIN}/zh/codes/pelican-valley/`, priority: '0.9' },
  { loc: `${SITE_ORIGIN}/en/codes/pelican-valley/`, priority: '0.9' }
];

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="${SITEMAP_NS}">
${sitemapUrls.map(u => `  <url><loc>${u.loc}</loc><lastmod>${today}</lastmod><changefreq>daily</changefreq><priority>${u.priority}</priority></url>`).join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemapXml, 'utf8');
console.log('Updated: sitemap.xml (' + sitemapUrls.length + ' URLs)');
