/* Wherever the text talks about dollars or euros, the first mention in each block links to the currency exchange (opens the same window as the header button). */
const SKIP = "a, button, h1, h2, h3, h4, input, select, option, textarea, script, style, canvas, dialog, .a11y-speak, #money, #fxbody, #currencies, .quiz, .arcade, .hud, .gate, [data-nofx], .rank-table, .emo";
const RE = /(?:NZ\$|HK\$|US\$|A\$|€)\s?\d[\d,.]*(?:\s?(?:–|-|to)\s?\d[\d,.]*)?|\b\d[\d,.]*\s?(?:NZ|HK)?\s?(?:dollars?|euros?)\b|\b(?:dollars?|euros?|dólares?)\b|\bEUR\b|\bNZ\$|\bHK\$/i;
const BLOCK = "p, li, td, small, .muted, dd, div, span, article, label";
function scan(root = document.querySelector("main")) {
  if (!root) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.nodeValue.length > 2 && RE.test(n.nodeValue) && !n.parentElement.closest(SKIP) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT });
  const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
  const done = new WeakSet();
  nodes.forEach(n => {
    const blk = n.parentElement.closest(BLOCK) || n.parentElement; if (blk.dataset.fx || done.has(blk) || blk.querySelector(".fxlink")) { return; }
    const m = n.nodeValue.match(RE); if (!m) return; done.add(blk); blk.dataset.fx = "1";
    const a = document.createElement("a"); a.href = "#money"; a.className = "fxlink"; a.dataset.money = ""; a.title = (localStorage.getItem("dl-lang") === "es") ? "Abrir el cambio de moneda" : "Open the currency exchange"; a.textContent = m[0];
    const rest = n.splitText(m.index); rest.nodeValue = rest.nodeValue.slice(m[0].length); n.parentNode.insertBefore(a, rest);
  });
}
scan(); let t = 0; new MutationObserver(() => { clearTimeout(t); t = setTimeout(scan, 700); }).observe(document.body, { childList: true, subtree: true });
setTimeout(scan, 1500); setTimeout(scan, 4000);
