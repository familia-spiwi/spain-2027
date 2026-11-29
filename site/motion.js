/* Motion polish: blocks glide in as you scroll, photos settle with a slow zoom, page titles are typed quickly.
   Safe by design: everything happens once (no loops, no blinking caret, no flashing), uses gentle fades and small moves,
   and is switched off with "Reduce motion" (comfort panel) or the device setting. */
const reduced = () => document.documentElement.dataset.reducedMotion === "on" || matchMedia("(prefers-reduced-motion: reduce)").matches;
if (!reduced()) {
  const REVEAL = ".block > h2, .card, .tile, .plan-card, .route li, .learn-card, .wx-card, .quest, .explorer, .timer, .mem-card, .photo-card, .pick, .trip-hero";
  const seen = new WeakSet();
  const io = new IntersectionObserver(es => {
    es.forEach(e => {
      const el = e.target; if (!e.isIntersecting) { if (e.boundingClientRect.bottom < 0) { io.unobserve(el); el.classList.remove("rv"); } return; } io.unobserve(el);
      setTimeout(() => { el.classList.add("rv-in"); setTimeout(() => el.classList.remove("rv", "rv-in"), 1100); }, 30);
    });
  }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
  const kbIo = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { kbIo.unobserve(e.target); setTimeout(() => e.target.classList.add("kb-in"), 30); } }), { threshold: 0.2 });

  function wrapImg(img) {
    if (img.dataset.kb || img.closest(".sort-card, .gate, dialog, .avatar-btn, .arcade")) return; img.dataset.kb = "1";
    const r = img.getBoundingClientRect(), p = img.parentElement; if (!p || r.width < 90 || r.height < 50) return;
    const cs = getComputedStyle(img), pw = p.getBoundingClientRect().width;
    if (cs.display !== "block" || cs.float !== "none" || Math.abs(r.width - pw) > 40 && Math.abs(r.width - pw) / pw > 0.12) return;
    const w = document.createElement("span"); w.className = "zw"; w.style.borderRadius = cs.borderRadius; w.style.marginBottom = cs.marginBottom; w.style.marginTop = cs.marginTop;
    img.style.marginBottom = "0"; img.style.marginTop = "0"; img.before(w); w.appendChild(img); img.classList.add("kb"); kbIo.observe(img);
  }
  function scan(root = document) {
    root.querySelectorAll(REVEAL).forEach((el, i) => {
      if (seen.has(el) || el.closest("dialog, .gate, .hud, .site-head, .site-foot, .subnav")) return; seen.add(el);
      const r = el.getBoundingClientRect(); if (r.top < innerHeight * 0.9 && r.bottom > 0 && !document.hidden && i < 6) { /* already on screen at load: a quick entrance */ }
      el.classList.add("rv"); el.style.setProperty("--d", Math.min(i % 6, 5) * 70 + "ms"); io.observe(el);
    });
    root.querySelectorAll("main img").forEach(wrapImg);
  }
  /* typed titles: every visible h1, including headings with nested spans (the text nodes are filled in order) */
  const typed = new WeakSet();
  function typeTitles() {
    document.querySelectorAll("main h1").forEach(h => {
      if (typed.has(h) || h.closest("[hidden]") || h.hidden || !h.getClientRects().length) return;
      const root = [...h.children].filter(x => x.hasAttribute("data-lang")).find(x => !x.hidden) || h;
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
      const parts = nodes.map(n => n.nodeValue), total = parts.join("").length; if (!total || total > 140) return;
      typed.add(h); h.setAttribute("aria-label", h.textContent.trim()); nodes.forEach(n => n.nodeValue = "");
      const step = Math.max(10, Math.min(30, 650 / total)); let shown = 0;
      const t = setInterval(() => {
        shown = Math.min(total, shown + (total > 40 ? 2 : 1)); let left = shown;
        nodes.forEach((n, i) => { const k = Math.max(0, Math.min(parts[i].length, left)); n.nodeValue = parts[i].slice(0, k); left -= k; });
        if (shown >= total) { clearInterval(t); nodes.forEach((n, i) => n.nodeValue = parts[i]); }
      }, step);
    });
  }
  const start = () => { document.documentElement.classList.add("motion-on"); typeTitles(); scan(); };
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", () => setTimeout(start, 120)); else setTimeout(start, 120);
  let t = 0; new MutationObserver(() => { clearTimeout(t); t = setTimeout(() => { typeTitles(); scan(); }, 80); }).observe(document.body, { childList: true, subtree: true });
}
