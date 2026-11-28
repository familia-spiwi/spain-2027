import { ROOT, esc } from "../../site/kit.js?v=2";
import { subnav, btn, englishNote } from "../../site/planlib.js?v=1";

document.getElementById("subnav").innerHTML = subnav("maps");
document.getElementById("english").innerHTML = englishNote;
const B = await fetch(ROOT + "data/booking.json").then(r => r.json());
const T = await fetch(ROOT + "data/hk-things.json").then(r => r.json());
const F = await fetch(ROOT + "data/hk-food.json").then(r => r.json());
const group = (title, items) => `<article class="card plan-card"><h3>${esc(title)} (${items.length})</h3><ul class="maplist">${items.map(i => `<li><a href="${esc(i.map)}" target="_blank" rel="noopener">${esc(i.name)}</a>${i.tag ? ` <span class="chip ${i.tag === "PAID" ? "chip--signal" : ""}">${i.tag}</span>` : ""}</li>`).join("")}</ul></article>`;
document.getElementById("root").innerHTML = `
<section class="block"><div class="card"><h2>Put every place in your own Google Maps</h2>
  <p>I cannot sign in to your Google account, so I made the list as a file. Importing it takes about two minutes and puts every place on a map you can open on your phone, in your own account.</p>
  <ol><li>Download the file: <a class="btn" href="${ROOT}maps/hong-kong-2027.csv" download>hong-kong-2027.csv</a></li>
  <li>Open <a href="https://www.google.com/maps/d/" target="_blank" rel="noopener">Google My Maps</a> while signed in, and choose <strong>Create a new map</strong>.</li>
  <li>Click <strong>Import</strong> and choose the file. For the pins pick the <strong>Search</strong> column, then use <strong>Name</strong> as the title.</li>
  <li>Name the map <strong>Hong Kong 2027</strong>. Open it in the Google Maps app under <em>Saved, Maps</em>.</li></ol>
  <p class="muted">Attractions are labelled [FREE] or [PAID] in their names. A few pins may land in the wrong place: check them once.</p></div></section>
<section class="block"><h2>Or open each place directly</h2><div class="plan-list">
${group("Hong Kong hotels", B.hotels.map(h => ({ name: h.name, map: h.map })))}
${group("Auckland airport hotels", B.auckland.map(h => ({ name: h.name, map: h.map })))}
${group("Free attractions", T.things.filter(t => t.type === "free").map(t => ({ name: t.name, map: t.map, tag: "FREE" })))}
${group("Paid attractions", T.things.filter(t => t.type === "paid").map(t => ({ name: t.name, map: t.map, tag: "PAID" })))}
${group("Food", F.food.map(f => ({ name: f.name, map: f.map })))}</div></section>`;
