import { ROOT, esc } from "../../site/kit.js?v=12";
import { chips, img, btn, subnav, tick, wireTicks, mapPrev, mountMaps, loadEs, translateDom, tr } from "../../site/planlib.js?v=4";

document.getElementById("subnav").innerHTML = subnav("food");
await loadEs();
const D = await fetch(ROOT + "data/hk-food.json").then(r => r.json());
const root = document.getElementById("root");
const list = D.food.slice().sort((a, b) => b.ai.length - a.ai.length || b.fit - a.fit);
const cost = c => c[0] === c[1] ? `about NZ$${c[0]}` : `NZ$${c[0]} to ${c[1]}`;
const card = (f, i) => `<article class="card plan-card food-card" data-near="${esc(f.near || "")}">
  <div class="food-imgs"><img class="food-img" src="${ROOT}photos/${f.photo}.jpg" alt="" loading="lazy" onerror="this.remove()">${img(f.dish, f.dish, "food-img food-img--dish")}</div>${mapPrev(f.map)}
  <p class="rank-line"><span class="rank">#${i + 1}</span> <strong>${f.ai.length} of 4 assistants</strong> ${chips(f.ai)}</p>
  <h3>${esc(f.name)}</h3><p class="muted">${esc(f.area)}${f.near ? ` · near ${esc(f.near)}` : ""}</p>
  <p><strong>For four: ${cost(f.cost)}</strong></p><p>${esc(f.what)}</p>
  <ul class="facts"><li><b>Kids:</b> ${esc(f.kids)}</li><li><b>Hygiene:</b> ${esc(f.hygiene)}</li></ul>${f.note ? `<p class="muted">${esc(f.note)}</p>` : ""}
  <p class="cluster">${btn(f.url, "Website or search", false)} ${btn(f.map, "Google Maps")}</p>${tick("food-" + f.id, "We tried it")}
  <p class="photo-credit">The right-hand photo shows the type of dish, not this exact restaurant.</p></article>`;
root.innerHTML = `<section class="block"><div class="card"><p>${esc(D.budget)}</p><p class="muted">${esc(D.note)}</p>
  <ul>${D.tips.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div></section>
  <section class="block"><h2>Ranked by agreement</h2><p class="cluster"><button class="btn" type="button" data-n="">All places</button><button class="btn btn--ghost" type="button" data-n="Nina">Near Nina Hotel</button><button class="btn btn--ghost" type="button" data-n="Novotel Citygate">Near Novotel Citygate</button><button class="btn btn--ghost" type="button" data-n="Royal Plaza">Near Royal Plaza</button></p>
  <div class="plan-list" id="list">${list.map(card).join("")}</div></section>`;
root.addEventListener("click", ev => {
  const b = ev.target.closest("[data-n]"); if (!b) return; const n = b.dataset.n;
  root.querySelectorAll("[data-n]").forEach(x => x.classList.toggle("btn--ghost", x !== b));
  root.querySelectorAll(".food-card").forEach(c => { c.hidden = !!n && !(c.dataset.near === n || c.dataset.near === "Any hotel"); });
});
wireTicks(root, 3);

mountMaps(document);
translateDom(document.body);
document.title = ((document.querySelector('h1 [data-lang]:not([hidden])') || document.querySelector('h1')).textContent.trim()) + ' – Spain 2027';
