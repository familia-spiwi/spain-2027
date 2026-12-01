import { ROOT, esc } from "../../site/kit.js?v=15";
import { chips, img, nz, btn, subnav, tick, wireTicks, AINAME, mapPrev, mountMaps, loadEs, translateDom, tr } from "../../site/planlib.js?v=5";

document.getElementById("subnav").innerHTML = subnav("booking");
await loadEs();
const B = await fetch(ROOT + "data/booking.json").then(r => r.json());
const root = document.getElementById("root");

/* ranking: 60% criteria fit + 40% how many of the five assistants recommended it */
const W = B.criteria.reduce((s, c) => s + c.w, 0);
const ranked = B.hotels.map(h => {
  const crit = B.criteria.reduce((s, c) => s + c.w * (h.scores[c.id] || 0) / 10, 0) / W * 100;
  const n = Object.keys(h.ai).length, agree = n / 5 * 100;
  return { ...h, crit, n, agree, final: 0.6 * crit + 0.4 * agree };
}).sort((a, b) => b.final - a.final);

const decided = ranked.some(h => h.chosen);
const cap = (r, c) => r == null ? "" : r[1] <= c ? "cap-ok" : r[0] <= c ? "cap-maybe" : "cap-over";
const total = h => { const v = ["may", "june", "july"].map(k => h.costs[k]); return v.every(Boolean) ? [v[0][0] + v[1][0] + v[2][0], v[0][1] + v[1][1] + v[2][1]] : null; };

const pending = `<section class="block" id="pending"><h2>Pending to book</h2>
  <div class="plan-list">
   <article class="card plan-card"><h3>Auckland airport hotels</h3><p>Night of 24 May (Aimee and Sergio) and 7 June (Diego and Leo). Land 17:05 at the domestic terminal, fly 10:10 from the international terminal.</p>${tick("book-akl", "Booked")}<p><a href="#auckland">See the options</a></p></article>
   <article class="card plan-card"><h3>Hong Kong hotels</h3><p>25-27 May (2 nights), 8-10 June (2 nights) and 13-17 July (4 nights). The same hotel all three times.</p>${tick("book-hk", "Booked")}<p><a href="#hotels">See the ranking</a></p></article>
   <article class="card plan-card"><h3>Travel insurance</h3><p>Two groups, different start dates, children aged 2 and 7.</p>${tick("book-ins", "Bought")}<p><a href="#insurance">See the checklist</a> · <a href="../insurance/">Insurance is bought: what it covers</a></p></article>
   <article class="card plan-card"><h3>Bus (or train) Madrid to Vitoria</h3><p>Diego and Leo on 11 June; everyone back on 12 July (probably the Alsa bus from Barajas, unless new afternoon Alvia trains are published).</p>${tick("book-train", "Booked")}<p><a href="#train">See the details</a></p></article>
  </div></section>`;

const critTable = `<section class="block" id="method"><h2>How the hotels are ranked</h2>
  <p>I turned your original brief into nine criteria. Each hotel gets a 0 to 10 mark on each one (my judgement from what the assistants said), weighted as below. The final rank is <strong>60% criteria fit and 40% agreement between the AI assistants</strong>: a hotel recommended by more assistants rises to the top.</p>
  <div class="table-wrap"><table class="plain"><thead><tr><th>Criterion from your brief</th><th>Weight</th></tr></thead><tbody>${B.criteria.map(c => `<tr><td>${esc(c.name)}</td><td>${c.w}</td></tr>`).join("")}</tbody></table></div>
  <p class="muted">${esc(B.fx.note)}</p><p class="muted">${esc(B.caps.note)}</p></section>`;

const scoreRow = (h, custom) => custom && custom.ai ? `<p class="score-row"><span class="score"><b>${esc(h.rankTxt)}</b></span> <span class="muted">${esc(AINAME[custom.ai])} said: ${esc(h.ai[custom.ai])}</span></p>` : custom ? `<p class="score-row"><span class="score"><b>${h.custom.toFixed(0)}</b>/100 for your priorities</span> <span class="muted">(overall rank was #${ranked.findIndex(x => x.id === h.id) + 1})</span></p>` : `<p class="score-row"><span class="score"><b>${h.final.toFixed(0)}</b>/100 overall</span> <span class="muted">(criteria ${h.crit.toFixed(0)}/100, agreement ${h.agree.toFixed(0)}/100)</span></p>`;
const cardFn = (h, i, custom) => `<article class="card hotel-card ${i === 0 ? "is-top" : ""}" id="h-${h.id}">
  <div class="hotel-card__media">${img(h.photo, h.fallback, "hotel-img")}<span class="rank">#${i + 1}</span>${mapPrev(h.map)}</div>
  <div class="hotel-card__body">
    <h3>${esc(h.name)} <small class="muted">${h.stars}-star, ${esc(h.area)}</small></h3>
    <p class="ai-row"><strong>${h.n} of 5 assistants:</strong> ${chips(Object.keys(h.ai))}</p>
    ${scoreRow(h, custom)}
    <div class="costs"><div class="${cap(h.costs.may, B.caps.outbound)}"><small>25-27 May</small>${nz(h.costs.may)}</div><div class="${cap(h.costs.june, B.caps.outbound)}"><small>8-10 June</small>${nz(h.costs.june)}</div><div class="${cap(h.costs.july, B.caps.july)}"><small>13-17 July</small>${nz(h.costs.july)}</div><div><small>All 8 nights</small><strong>${nz(total(h))}</strong></div></div>
    <details><summary>What each assistant said</summary><ul>${Object.entries(h.ai).map(([a, t]) => `<li><span class="ai-chip ai-${a}">${AINAME[a]}</span> ${esc(t)}</li>`).join("")}${Object.entries(h.mixed || {}).map(([a, t]) => `<li><span class="ai-chip ai-${a}">${AINAME[a]}</span> <em>(not a recommendation)</em> ${esc(t)}</li>`).join("")}</ul></details>
    <details><summary>Marks per criterion</summary><ul class="marks">${B.criteria.map(c => `<li><span>${esc(c.name.split("(")[0])}</span><span class="meter"><i style="width:${(h.scores[c.id] || 0) * 10}%"></i></span><b>${h.scores[c.id] || 0}</b></li>`).join("")}</ul></details>
    <div class="proscons"><ul class="pros">${h.pros.map(x => `<li>${esc(x)}</li>`).join("")}</ul><ul class="cons">${h.cons.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
    ${h.note ? `<p class="muted">${esc(h.note)}</p>` : ""}
    <p class="cluster">${btn(h.url, "Hotel website", false)} ${btn(h.map, "Open in Google Maps")}</p>
    <p class="photo-credit">Photo is illustrative, from Wikimedia Commons: see the photo credits page.</p>
  </div></article>`;
const cardsArr = ranked.map((h, i) => cardFn(h, i));
const hotelCards = cardsArr.join("");

const PRESETS = { overall: ["Best overall", {}], cheap: ["Cheapest", { budget: 5, quality: 1, pool: 1, airport: 3 }], toddler: ["Best for a 2-year-old", { pool: 5, quiet: 4, food: 3, super: 3, budget: 2 }], easy: ["Easiest to get around", { airport: 5, transport: 5, super: 3, food: 3, quiet: 1 }] };
const prioPanel = `<div class="card prio" id="prio"><h3>What matters most to you?</h3><p class="muted">Move the sliders (0 = does not matter, 5 = matters a lot) and the hotels re-order for you. "Best overall" is the ranking we made from your whole brief.</p>
  <p class="cluster">${Object.entries(PRESETS).map(([k, v]) => `<button class="btn ${k === "overall" ? "" : "btn--ghost"}" type="button" data-pre="${k}">${v[0]}</button>`).join("")}</p>
  <p class="cluster ai-pick"><strong>${"Or see each AI's own ranking:"}</strong> ${Object.keys(AINAME).map(k => `<button class="btn btn--ghost" type="button" data-ai="${k}"><img class="ai-logo" src="${ROOT}logos/logo-${k}.png" alt="${AINAME[k]}"></button>`).join("")}</p>
  <div class="prio__grid">${B.criteria.map(c => `<label>${esc(c.name.split("(")[0])}<input type="range" min="0" max="5" step="1" value="${Math.round(c.w / 3)}" data-w="${c.id}"><output>${Math.round(c.w / 3)}</output></label>`).join("")}</div><div id="rankTable" class="rank-table"></div></div>`;
const hotels = `<section class="block" id="hotels"><h2>Hong Kong hotels, ranked</h2>
  <p class="muted">Cost colours: green = inside your budget cap, amber = might fit, red = over. All amounts are NZ$ for the whole stay.</p>
  ${B.status ? `<p class="callout">${esc(B.status)}</p>` : ""}
  ${decided ? "" : prioPanel}
  <div class="hotel-list" id="hotelList">${decided ? ranked.map((h, i) => h.chosen ? cardsArr[i] : "").join("") : hotelCards}</div>
  ${decided ? `<h3>Other hotels we had in mind (for future trips)</h3><div class="hotel-list">${ranked.map((h, i) => h.chosen ? "" : cardsArr[i]).join("")}</div>` : ""}
  <h3>Also mentioned, but not scored</h3>
  <ul>${B.otherHotels.map(o => `<li><strong>${esc(o.name)}</strong> ${chips(o.ai)}: ${esc(o.why)}</li>`).join("")}</ul>
  <h3>Email to send to the top hotels (from ChatGPT)</h3>
  <pre class="email" id="email">${esc(B.email)}</pre><p><button class="btn btn--ghost" id="copy" type="button">Copy the email</button> <span id="copied" class="muted"></span></p>
  <p class="muted">Before paying anything, get in writing: pool access for the 2-year-old, luggage storage after check-out, four-person occupancy for July and the all-in price with the 13% tax and service charge.</p></section>`;

const akl = `<section class="block" id="auckland"><h2>Auckland airport hotels</h2>
  <p>We land at the domestic terminal at 17:05 and fly at 10:10 the next morning from the international terminal. None of the five assistants covered Auckland, so these come from my own web search on 29 November 2026. Prices are nightly NZ$ and may be out of date.</p>
  <div class="plan-list">${B.auckland.map(h => `<article class="card plan-card hotel-small">${img(h.photo, h.fallback, "plan-card__img")}${mapPrev(h.map)}<h3>${esc(h.name)}</h3><p class="muted">${esc(h.area)}</p>
    <p><strong>${h.price ? `NZ$${h.price[0]} to ${h.price[1]} a night` : "No price found"}</strong></p><ul class="pros">${h.pros.map(x => `<li>${esc(x)}</li>`).join("")}</ul><ul class="cons">${h.cons.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
    <p class="cluster">${btn(h.url, "Website or listing", false)} ${btn(h.map, "Google Maps")}</p></article>`).join("")}</div>
  <p class="muted">Check before booking: free shuttle to both terminals, an early shuttle (we want to be at the airport about 07:15), a room for one adult and a child, and whether you can leave bags.</p></section>`;

const T = B.train;
const train = `<section class="block" id="train"><h2>Madrid to Vitoria-Gasteiz: probably the Alsa bus</h2><article class="card plan-card">${img("mad-alsa", "mad-alvia", "plan-card__img")}${img("mad-alvia", "mad-alvia", "plan-card__img")}<h3>${esc(T.title)}</h3>
  <ul>${T.dates.map(d => `<li><strong>${esc(d[0])}, ${esc(d[1])}:</strong> ${esc(d[2])}</li>`).join("")}</ul><ul>${T.facts.map(f => `<li>${esc(f)}</li>`).join("")}</ul><p><strong>${esc(T.estimate)}</strong></p>
  <p class="cluster">${btn(T.url, "Renfe", false)} ${btn(T.map, "Chamartin station on the map")}</p></article></section>`;
const I = B.insurance;
const ins = `<section class="block" id="insurance"><h2>${esc(I.title)}</h2><article class="card plan-card"><p>${esc(I.dates)}</p><ul>${I.checklist.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
  <p>${esc(I.note)}</p><p class="cluster">${I.providers.map(p => btn(p[1], p[0])).join(" ")}</p></article></section>`;

root.innerHTML = pending + critTable + hotels + akl + train + ins;
wireTicks(root, 6);
document.getElementById("copy").onclick = async () => { try { await navigator.clipboard.writeText(B.email); document.getElementById("copied").textContent = tr("Copied."); } catch { document.getElementById("copied").textContent = tr("Select the text and copy it."); } };

(function () {
  const panel = document.getElementById("prio"); if (!panel) return;
  const list = document.getElementById("hotelList"), sl = [...panel.querySelectorAll("[data-w]")], tbl = document.getElementById("rankTable") || panel.appendChild(Object.assign(document.createElement("div"), { id: "rankTable", className: "rank-table" }));
  const overall = ranked.map(h => h.id);
  const rankOf = (h, ai) => { const m = String(h.ai[ai] || "").match(/#\s*(\d+)/); return m ? +m[1] : null; };
  const table = (rows, label) => { tbl.innerHTML = `<h4>${label}</h4><ol>${rows.map((r, i) => `<li><span class="rt-name">${esc(r.h.name)}</span><span class="meter"><i style="width:${Math.max(4, r.pct)}%"></i></span><b>${r.txt}</b>${r.move ? `<span class="rt-move ${r.move > 0 ? "up" : r.move < 0 ? "down" : ""}">${r.move > 0 ? "▲ " + r.move : r.move < 0 ? "▼ " + (-r.move) : "="}</span>` : ""}</li>`).join("")}</ol>`; };
  const show = (arr, custom) => { list.innerHTML = arr.map((h, i) => cardFn(h, i, custom)).join(""); mountMaps(list); };
  const byPriorities = () => {
    const w = Object.fromEntries(sl.map(s => [s.dataset.w, +s.value])); sl.forEach(s => s.nextElementSibling.textContent = s.value); const sum = Object.values(w).reduce((a, v) => a + v, 0) || 1;
    const custom = ranked.map(h => ({ ...h, custom: B.criteria.reduce((a, c) => a + w[c.id] * (h.scores[c.id] || 0) / 10, 0) / sum * 100 })).sort((a, b) => b.custom - a.custom);
    show(custom, true); table(custom.map((h, i) => ({ h, pct: h.custom, txt: h.custom.toFixed(0) + "/100", move: overall.indexOf(h.id) - i })), "Ranking for your priorities (▲ ▼ = places moved compared with the overall ranking)");
  };
  const byAI = ai => {
    const rows = ranked.filter(h => h.ai[ai]).map(h => ({ ...h, rk: rankOf(h, ai) })).sort((a, b) => (a.rk ?? 99) - (b.rk ?? 99) || b.final - a.final).map(h => ({ ...h, rankTxt: h.rk ? `${AINAME[ai]}: #${h.rk}` : `${AINAME[ai]} recommended it (no rank given)` }));
    show(rows, { ai }); table(rows.map(h => ({ h, pct: h.rk ? 100 - (h.rk - 1) * 12 : 30, txt: h.rk ? "#" + h.rk : "recommended" })), `${AINAME[ai]}'s list: ${rows.length} of ${ranked.length} hotels were recommended by it`);
  };
  const setOn = k => panel.querySelectorAll("[data-pre],[data-ai]").forEach(x => x.classList.toggle("btn--ghost", (x.dataset.pre || x.dataset.ai) !== k));
  sl.forEach(s => s.addEventListener("input", () => { setOn(""); byPriorities(); }));
  panel.querySelectorAll("[data-pre]").forEach(btn => btn.addEventListener("click", () => {
    const k = btn.dataset.pre; setOn(k);
    if (k === "overall") { sl.forEach(s => { s.value = Math.round(B.criteria.find(c => c.id === s.dataset.w).w / 3); s.nextElementSibling.textContent = s.value; }); list.innerHTML = hotelCards; mountMaps(list);
      table(ranked.map(h => ({ h, pct: h.final, txt: h.final.toFixed(0) + "/100" })), "Best overall ranking (60% your criteria, 40% what the AIs said)"); return; }
    sl.forEach(s => { s.value = PRESETS[k][1][s.dataset.w] ?? 2; }); byPriorities();
  }));
  panel.querySelectorAll("[data-ai]").forEach(btn => btn.addEventListener("click", () => { setOn(btn.dataset.ai); byAI(btn.dataset.ai); }));
  table(ranked.map(h => ({ h, pct: h.final, txt: h.final.toFixed(0) + "/100" })), "Best overall ranking (60% your criteria, 40% what the AIs said)");
})();
mountMaps(document);
translateDom(document.body);
document.title = ((document.querySelector('h1 [data-lang]:not([hidden])') || document.querySelector('h1')).textContent.trim()) + ' – Spain 2027';
