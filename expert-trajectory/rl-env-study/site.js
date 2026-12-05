// 站点外壳：顶栏、章节导航、本页目录、翻页、搜索、亮暗切换。
// 新增一章：在 CHAPTERS 里加一行，再建对应的 html 文件（照任何一章的骨架）。
const CHAPTERS = [
  { f: "index.html", n: "·", t: "导读：这个站怎么用" },
  { f: "a-anatomy.html", n: "A", t: "全景：一个 RL 环境由什么组成" },
  { f: "b-verifier.html", n: "B", t: "verifier 设计" },
  { f: "c-sandbox.html", n: "C", t: "环境与沙箱" },
  { f: "d-harbor-atif.html", n: "D", t: "Harbor 与 ATIF" },
  { f: "e-data-env.html", n: "E", t: "数据和环境的关系" },
  { f: "f-industry.html", n: "F", t: "行业现在怎么做" },
  { f: "g-physical.html", n: "G", t: "从数字环境到物理仿真" },
  { f: "h-pm.html", n: "H", t: "PM 视角：立项到交付" },
  { f: "i-path.html", n: "I", t: "学习路径与术语表" },
];

const here = location.pathname.split("/").pop() || "index.html";
const cur = CHAPTERS.findIndex((c) => c.f === here);

// ---------- 亮暗 ----------
const THEME_KEY = "rlenv-theme";
function getTheme() { try { return localStorage.getItem(THEME_KEY); } catch { return null; } }
function applyTheme(t) { if (t) document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme; }
applyTheme(getTheme());
function effectiveDark() {
  const t = document.documentElement.dataset.theme;
  return t ? t === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
}

function el(tag, attrs = {}, html = "") { const e = document.createElement(tag); for (const k in attrs) e.setAttribute(k, attrs[k]); e.innerHTML = html; return e; }

function build() {
  const main = document.querySelector("main.doc");
  if (!main) return;

  // 顶栏
  const bar = el("header", { class: "topbar" }, `
    <button class="tb-btn" id="menuBtn" aria-label="目录">目录</button>
    <a class="brand" href="index.html">RL 环境自学<em>Ambitus Discendi</em></a>
    <span class="sp"></span>
    <button class="tb-btn" id="searchBtn">搜索<span class="kbd">/</span></button>
    <button class="tb-btn" id="themeBtn" aria-label="切换亮暗">◐</button>`);
  document.body.prepend(bar);

  // 三栏
  const layout = el("div", { class: "layout" });
  const side = el("nav", { class: "side", "aria-label": "章节" });
  side.innerHTML = `<p class="lab">章节</p><ol>${CHAPTERS.map((c, i) =>
    `<li><a href="${c.f}" class="${i === cur ? "cur" : ""}"><span class="n">${c.n}</span><span>${c.t}</span></a></li>`).join("")}</ol>
    <p class="lab">同站相关</p><ol class="rel">
      <li><a href="/"><span class="n">⌂</span><span>站点主页</span></a></li>
      <li><a href="/expert-trajectory/sim-data-line-notes/"><span class="n">↗</span><span>仿真数据产线笔记</span></a></li>
      <li><a href="/bench-reading/"><span class="n">↗</span><span>Bench 精读</span></a></li>
    </ol>
    <p class="foot">个人学习笔记，不代表任何机构。外部事实都带出处；标「推断」的是编写者的引申。核对日期 2026-12-05。</p>`;
  const toc = el("aside", { class: "toc", "aria-label": "本页目录" });
  main.parentNode.insertBefore(layout, main);
  layout.append(side, main, toc);

  // 标题锚点 + 本页目录
  const hs = [...main.querySelectorAll("h2, h3")];
  const used = new Set();
  hs.forEach((h, i) => {
    if (!h.id) { let id = "s" + (i + 1); while (used.has(id)) id += "x"; h.id = id; }
    used.add(h.id);
    h.insertAdjacentHTML("beforeend", `<a class="anc" href="#${h.id}">§</a>`);
  });
  toc.innerHTML = `<p class="lab">本页</p>` + hs.map((h) =>
    `<a href="#${h.id}" class="${h.tagName === "H3" ? "h3" : ""}">${h.firstChild.textContent.trim()}</a>`).join("");
  const tocLinks = [...toc.querySelectorAll("a")];
  const io = new IntersectionObserver((ents) => {
    ents.forEach((e) => { if (e.isIntersecting) { tocLinks.forEach((a) => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id)); } });
  }, { rootMargin: "-60px 0px -75% 0px" });
  hs.forEach((h) => io.observe(h));

  // 表格包一层，窄屏可横滑；四列以上的标成宽表
  main.querySelectorAll("table").forEach((t) => {
    let w = t.parentElement;
    if (!w.classList.contains("tw")) { w = el("div", { class: "tw" }); t.parentNode.insertBefore(w, t); w.append(t); }
    const cols = t.rows[0] ? [...t.rows[0].cells].reduce((n, c) => n + (c.colSpan || 1), 0) : 0;
    if (cols >= 4) w.classList.add("wide");
  });

  // 侧栏里当前章下面挂本页的二级标题（窄屏没有右侧目录时用）
  const curLink = side.querySelector("a.cur");
  const h2s = hs.filter((h) => h.tagName === "H2");
  if (curLink && h2s.length) {
    curLink.parentElement.insertAdjacentHTML("beforeend", `<ul class="sub">${h2s.map((h) =>
      `<li><a href="#${h.id}">${h.firstChild.textContent.trim()}</a></li>`).join("")}</ul>`);
  }

  // 图：窄屏横滑 + 全屏查看
  const view = el("div", { class: "figview", role: "dialog", "aria-label": "查看大图" }, `
    <div class="bar"><b></b><span class="vh">可拖动；横屏看更完整</span><span class="zoom"><button class="tb-btn" data-z="-1">－</button><button class="tb-btn" data-z="1">＋</button></span><button class="tb-btn" data-close>关闭</button></div>
    <div class="body"></div>`);
  document.body.append(view);
  let fw = 980;
  const setW = () => view.style.setProperty("--fw", fw + "px");
  const openFig = (fig) => {
    const svg = fig.querySelector("svg"); if (!svg) return;
    view.querySelector(".body").replaceChildren(svg.cloneNode(true));
    const cap = fig.querySelector("figcaption");
    view.querySelector(".bar b").textContent = cap ? cap.textContent.trim().split(/\s{1,}/).slice(0, 2).join(" ") : "图";
    const vw = svg.viewBox.baseVal.width || 860;
    fw = Math.round(Math.max(vw * 1.1, window.innerWidth)); setW();
    view.classList.add("on"); document.body.style.overflow = "hidden";
  };
  const closeFig = () => { view.classList.remove("on"); document.body.style.overflow = ""; };
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && view.classList.contains("on")) closeFig(); });
  view.addEventListener("click", (e) => {
    const z = e.target.closest("[data-z]");
    if (z) { fw = Math.max(320, Math.round(fw * (z.dataset.z === "1" ? 1.25 : 0.8))); setW(); return; }
    if (e.target.closest("[data-close]")) closeFig();
  });
  const narrow = () => window.matchMedia("(max-width: 860px)").matches;
  main.querySelectorAll("figure.fig").forEach((fig) => {
    const canvas = fig.querySelector(".canvas"); if (!canvas || fig.classList.contains("narrow")) return;
    canvas.insertAdjacentHTML("afterend", `<div class="fig-hint"><span>← 左右滑动看全图 →</span><button type="button">全屏查看</button></div>`);
    fig.querySelector(".fig-hint button").onclick = () => openFig(fig);
    let moved = false;
    canvas.addEventListener("touchstart", () => { moved = false; }, { passive: true });
    canvas.addEventListener("touchmove", () => { moved = true; }, { passive: true });
    canvas.addEventListener("click", () => { if (narrow() && !moved) openFig(fig); });
  });

  // 回顶部
  const top = el("button", { class: "totop", "aria-label": "回到顶部" }, "↑");
  document.body.append(top);
  top.onclick = () => window.scrollTo({ top: 0, behavior: "smooth" });
  window.addEventListener("scroll", () => top.classList.toggle("on", window.scrollY > 900), { passive: true });

  // 翻页
  if (cur >= 0) {
    const p = CHAPTERS[cur - 1], n = CHAPTERS[cur + 1];
    main.insertAdjacentHTML("beforeend", `<nav class="pager">${p ? `<a href="${p.f}"><span class="lab">上一章</span>${p.n} ${p.t}</a>` : ""}${n ? `<a class="nx" href="${n.f}"><span class="lab">下一章</span>${n.n} ${n.t}</a>` : ""}</nav>`);
  }
  document.title = (cur > 0 ? CHAPTERS[cur].n + " · " + CHAPTERS[cur].t.split("：")[0] + " · " : "") + "RL 环境自学";

  // 按钮
  document.getElementById("menuBtn").onclick = () => document.body.classList.toggle("nav-open");
  side.addEventListener("click", (e) => { if (e.target.closest("a")) document.body.classList.remove("nav-open"); });
  document.getElementById("themeBtn").onclick = () => {
    const next = effectiveDark() ? "light" : "dark";
    applyTheme(next); try { localStorage.setItem(THEME_KEY, next); } catch {}
  };
  setupSearch();
}

// ---------- 搜索：首次打开时抓取全部章节，按 h2/h3 切段 ----------
let INDEX = null;
async function loadIndex() {
  if (INDEX) return INDEX;
  const parser = new DOMParser();
  const all = await Promise.all(CHAPTERS.map(async (c) => {
    try {
      const html = await (await fetch(c.f)).text();
      const doc = parser.parseFromString(html, "text/html");
      const main = doc.querySelector("main.doc"); if (!main) return [];
      const segs = []; let curSeg = { id: "", title: c.t, text: "" };
      let i = 0;
      const walk = (node) => {
        for (const ch of node.children) {
          if (ch.tagName === "H2" || ch.tagName === "H3") {
            i++; segs.push(curSeg);
            curSeg = { id: ch.id || "s" + i, title: ch.textContent.trim(), text: "" };
          } else if (ch.tagName === "SVG" || ch.tagName === "svg") {
            curSeg.text += " " + ch.textContent;
          } else if (ch.querySelector && ch.querySelector("h2, h3")) {
            walk(ch);
          } else {
            curSeg.text += " " + ch.textContent;
          }
        }
      };
      walk(main); segs.push(curSeg);
      return segs.filter((s) => s.text.trim() || s.id).map((s) => ({ ...s, f: c.f, ch: c.n + " " + c.t, text: s.text.replace(/\s+/g, " ").trim() }));
    } catch { return []; }
  }));
  INDEX = all.flat();
  return INDEX;
}
function esc(s) { return s.replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m])); }
function setupSearch() {
  const box = el("div", { class: "sbox" }, `<div class="panel"><input type="search" placeholder="搜全站：verifier、沙箱、ATIF、注入缺陷……" aria-label="搜索"><div class="res"></div></div>`);
  document.body.append(box);
  const input = box.querySelector("input"), res = box.querySelector(".res");
  let sel = 0;
  const open = async () => { box.classList.add("on"); input.focus(); input.select(); await loadIndex(); run(); };
  const close = () => box.classList.remove("on");
  document.getElementById("searchBtn").onclick = open;
  box.addEventListener("click", (e) => { if (e.target === box) close(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && !box.classList.contains("on") && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); open(); }
    else if (e.key === "Escape") close();
  });
  input.addEventListener("keydown", (e) => {
    const items = [...res.querySelectorAll("a")];
    if (e.key === "ArrowDown") { sel = Math.min(sel + 1, items.length - 1); mark(items); e.preventDefault(); }
    else if (e.key === "ArrowUp") { sel = Math.max(sel - 1, 0); mark(items); e.preventDefault(); }
    else if (e.key === "Enter" && items[sel]) { location.href = items[sel].href; close(); }
  });
  const mark = (items) => items.forEach((a, i) => a.classList.toggle("sel", i === sel));
  input.addEventListener("input", run);
  res.addEventListener("click", (e) => { if (e.target.closest("a")) close(); });
  function run() {
    const q = input.value.trim().toLowerCase();
    sel = 0;
    if (!INDEX) { res.innerHTML = `<div class="empty">载入中……</div>`; return; }
    if (!q) { res.innerHTML = `<div class="empty">输入关键词。支持空格分开多个词（同时出现才算命中）。</div>`; return; }
    const terms = q.split(/\s+/).filter(Boolean);
    const hits = [];
    for (const s of INDEX) {
      const hay = (s.title + " " + s.text).toLowerCase();
      if (!terms.every((t) => hay.includes(t))) continue;
      let score = terms.reduce((a, t) => a + (s.title.toLowerCase().includes(t) ? 10 : 0) + hay.split(t).length - 1, 0);
      hits.push({ s, score });
    }
    hits.sort((a, b) => b.score - a.score);
    if (!hits.length) { res.innerHTML = `<div class="empty">没有找到。换个说法，或者看术语表。</div>`; return; }
    res.innerHTML = hits.slice(0, 40).map(({ s }) => {
      const low = s.text.toLowerCase(); const at = Math.max(0, low.indexOf(terms[0]) - 40);
      let snip = esc(s.text.slice(at, at + 140));
      for (const t of terms) snip = snip.replace(new RegExp(t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), (m) => `<mark>${m}</mark>`);
      return `<a href="${s.f}${s.id ? "#" + s.id : ""}"><div class="where">${esc(s.ch)} › ${esc(s.title)}</div><div class="snip">${at > 0 ? "…" : ""}${snip}…</div></a>`;
    }).join("");
    mark([...res.querySelectorAll("a")]);
  }
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
