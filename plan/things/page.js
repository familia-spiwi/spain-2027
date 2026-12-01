import { ROOT, esc, T } from "../../site/kit.js?v=15";
import { chips, img, btn, subnav, tick, wireTicks, mapPrev, mountMaps, loadEs, translateDom, tr } from "../../site/planlib.js?v=5";

document.getElementById("subnav").innerHTML = subnav("things");
await loadEs();
const { things } = await fetch(ROOT + "data/hk-things.json").then(r => r.json());
const root = document.getElementById("root");
const WORD = { good: "good", ok: "OK", poor: "poor", avoid: "avoid" };
const wx = (hot, rain) => `<span class="wx wx-${hot}" title="In hot weather">Hot day: ${WORD[hot]}</span><span class="wx wx-${rain}" title="In wet weather">Wet day: ${WORD[rain]}</span>`;
const card = t => `<article class="card plan-card thing" data-hot="${t.hot}" data-rain="${t.rain}" data-theme="hk">
  ${img(t.photo, t.fallback, "plan-card__img")}${mapPrev(t.map)}
  <p><span class="chip ${t.type === "free" ? "" : "chip--signal"}">${t.type === "free" ? "FREE" : "PAID"}</span> <span class="muted">${esc(t.area)}</span>${t.wed ? ` <span class="chip chip--signal">Free on Wednesdays</span>` : ""}</p>
  <h3>${esc(t.name)}</h3><p>${esc(t.why)}</p>
  <p class="thing__cost"><strong>${esc(t.cost)}</strong><br><small class="muted">${esc(t.costNote)}</small></p>
  <p class="wx-row">${wx(t.hot, t.rain)}</p><p class="muted">${esc(t.tips)}</p>
  <p class="ai-row"><strong>${t.ai.length} of 5:</strong> ${chips(t.ai)}</p>
  <p class="cluster">${btn(t.url, "Website", false)} ${btn(t.map, "Google Maps")}</p>${tick("thing-" + t.id, "Done")}</article>`;
const free = things.filter(t => t.type === "free").sort((a, b) => a.prio - b.prio), paid = things.filter(t => t.type === "paid").sort((a, b) => a.prio - b.prio);

root.innerHTML = `
<section class="block" id="weather"><h2>What is the weather like today?</h2>
  <p class="cluster"><button class="btn" type="button" data-f="all">Show everything</button><button class="btn btn--ghost" type="button" data-f="hot">It is too hot</button><button class="btn btn--ghost" type="button" data-f="rain">It is wet or miserable</button></p>
  <figure class="wx-banner"><img id="wximg" src="${ROOT}photos/wx-nice.jpg" alt=""><figcaption id="wxcap"></figcaption></figure>
  <p id="wxhelp" class="muted"></p></section>
<section class="block"><h2>Free (priority)</h2><div class="plan-list" id="free">${free.map(card).join("")}</div></section>
<section class="block"><h2>Paid, only the essential ones</h2><div class="plan-list" id="paid">${paid.map(card).join("")}</div></section>
<section class="block"><h2>Plan B quick lists</h2><div class="plan-list">
  <article class="card plan-card"><h3>Too hot (go early or indoors)</h3><ul><li>Science Museum and Space Museum (free Wednesdays)</li><li>Museum of History</li><li>Hong Kong Park aviary in the morning</li><li>Nina Mall and Citygate playgrounds, food courts and supermarkets</li><li>Star Ferry lower deck and the tram's open windows</li><li>Symphony of Lights at dusk</li></ul></article>
  <article class="card plan-card"><h3>Wet or miserable</h3><ul><li>Science Museum, Space Museum and Museum of History</li><li>Man Mo Temple and Chi Lin Nunnery's covered halls</li><li>Goldfish Market under awnings</li><li>Malls linked to the MTR (Nina Mall, MOKO, Citygate)</li><li>A tram ride, then a cha chaan teng breakfast</li><li>At Disneyland: indoor shows and rides</li></ul></article></div></section><section class="block" id="rules"><h2>Do you know the rules we use to choose places?</h2><p class="cluster"><button class="btn btn--ghost" type="button" id="rulesbtn" aria-expanded="false">Show me the rules</button></p><div class="card" id="rulesbody" hidden><h2>The rules we are following</h2><ol><li>Free amazing things first, always.</li><li>Paid only when really essential, and only after the free options are used up.</li><li>Disneyland is the one guaranteed paid day (the July family day).</li><li>Everything works for a 7-year-old and a 2-year-old; under-3s are usually free.</li><li>Every day has a plan B for heat and for rain.</li></ol>
<p class="muted">Prices are NZ$ estimates from 2026 information (HK$ converted at about 23 cents) and may rise by 2027. Check before you go. Each of your three stays includes a Wednesday (26 May, 9 June, 14 July), when the Science and Space museums are free.</p></div></section>
`;

const help = { all: "", hot: "Showing the things that work well in the heat. Go early and carry water.", rain: "Showing the things that still work in wet weather." };
root.querySelector("#weather").addEventListener("click", ev => {
  { const bt = ev.target.closest("[data-f]"); if (bt) root.querySelector("#weather").dataset.on = bt.dataset.f === "all" ? "" : "1"; }
  const b = ev.target.closest("[data-f]"); if (!b) return; const f = b.dataset.f;
  root.querySelectorAll("[data-f]").forEach(x => x.classList.toggle("btn--ghost", x !== b));
  root.querySelectorAll(".thing").forEach(c => { const v = f === "all" ? "good" : c.dataset[f]; c.hidden = !(v === "good" || v === "ok"); });
  document.getElementById("wxhelp").textContent = tr(help[f]);
  const PIC = { all: ["photos/wx-nice.jpg", "A lovely day: anything goes", "Un día bonito: vale todo"], hot: ["photos/wx-hot.svg", "A hot day: shade, water and early starts", "Un día de calor: sombra, agua y madrugar"], rain: ["photos/wx-rain.jpg", "A rainy day: umbrellas and indoor plans", "Un día de lluvia: paraguas y planes bajo techo"] }[f];
  document.getElementById("wximg").src = ROOT + PIC[0]; document.getElementById("wxcap").textContent = T(PIC[1], PIC[2]);
});
wireTicks(root, 4);

mountMaps(document);
translateDom(document.body);
document.title = ((document.querySelector('h1 [data-lang]:not([hidden])') || document.querySelector('h1')).textContent.trim()) + ' – Spain 2027';

{ const b = document.getElementById("rulesbtn"), c = document.getElementById("rulesbody"), SH = tr("Show me the rules"), HI = tr("Hide the rules"); b.addEventListener("click", () => { c.hidden = !c.hidden; b.setAttribute("aria-expanded", String(!c.hidden)); b.textContent = c.hidden ? SH : HI; }); }
