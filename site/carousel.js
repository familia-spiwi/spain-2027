/* 3D roulette for the game tiles: a ring that turns when you press the arrows, drag, press the arrow keys or just wait.
   Tiles stay real links. With Reduce motion (or a tiny screen) the normal grid is kept. */
const reduced = () => document.documentElement.dataset.reducedMotion === "on" || matchMedia("(prefers-reduced-motion: reduce)").matches;
export function makeCarousel(grids) {
  const list = [...(grids.length === undefined ? [grids] : grids)].filter(Boolean); if (!list.length || reduced() || innerWidth < 640) return; const grid = list[0];
  const tiles = list.flatMap(g => [...g.querySelectorAll(":scope > .tile")]); const n = tiles.length; if (n < 3) return;
  const TW = 280, step = 360 / n, radius = Math.round((TW / 2 + 14) / Math.tan(Math.PI / n));
  const wrap = document.createElement("div"); wrap.className = "roulette"; wrap.setAttribute("role", "region"); wrap.setAttribute("aria-label", "Games carousel");
  const ring = document.createElement("div"); ring.className = "roulette__ring"; wrap.appendChild(ring);
  tiles.forEach((t, i) => { t.classList.add("roulette__tile"); t.style.transform = `rotateY(${i * step}deg) translateZ(${radius}px)`; ring.appendChild(t); });
  const bar = document.createElement("div"); bar.className = "roulette__bar"; bar.innerHTML = `<button class="btn" type="button" data-d="-1" aria-label="Previous game">&lt;</button><span class="roulette__name" aria-live="polite"></span><button class="btn" type="button" data-d="1" aria-label="Next game">&gt;</button>`;
  grid.replaceWith(wrap); list.slice(1).forEach(g => g.remove()); wrap.after(bar); wrap.style.setProperty("--r", radius + "px");
  let angle = 0, target = 0, drag = null, auto = true, last = performance.now();
  const front = () => ((Math.round(-target / step) % n) + n) % n;
  const label = () => { const t = tiles[front()]; bar.querySelector(".roulette__name").textContent = (t.querySelector(".tile__title [data-lang]:not([hidden])") || t.querySelector(".tile__title") || t).textContent.trim(); tiles.forEach((x, i) => x.classList.toggle("is-front", i === front())); };
  const go = d => { target = Math.round(target / step) * step - d * step; auto = false; };
  bar.addEventListener("click", e => { const b = e.target.closest("[data-d]"); if (b) go(+b.dataset.d); });
  wrap.setAttribute("tabindex", "0"); wrap.addEventListener("keydown", e => { if (e.key === "ArrowRight") { go(1); e.preventDefault(); } if (e.key === "ArrowLeft") { go(-1); e.preventDefault(); } });
  wrap.addEventListener("pointerdown", e => { drag = { x: e.clientX, a: target, moved: false }; auto = false; });
  addEventListener("pointermove", e => { if (!drag) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 6) drag.moved = true; target = drag.a + dx * 0.25; });
  addEventListener("pointerup", () => { if (!drag) return; if (drag.moved) { target = Math.round(target / step) * step; } drag = null; });
  wrap.addEventListener("click", e => { if (drag && drag.moved) e.preventDefault(); }, true);
  wrap.addEventListener("pointerenter", () => auto = false);
  const tick = ts => { const dt = (ts - last) / 1000; last = ts; if (auto && !document.hidden) target -= dt * 4; angle += (target - angle) * Math.min(1, dt * 6); ring.style.transform = `translateZ(${-radius}px) rotateY(${angle}deg)`; label(); requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
