import { ROOT, esc, T } from "../../site/kit.js?v=12";
import { subnav, btn , loadEs, translateDom, tr } from "../../site/planlib.js?v=3";

document.getElementById("subnav").innerHTML = subnav("maps");
await loadEs();
const B = await fetch(ROOT + "data/booking.json").then(r => r.json());
const TH = await fetch(ROOT + "data/hk-things.json").then(r => r.json());
const F = await fetch(ROOT + "data/hk-food.json").then(r => r.json());
const group = (title, items) => `<article class="card plan-card"><h3>${esc(title)} (${items.length})</h3><ul class="maplist">${items.map(i => `<li><a href="${esc(i.map)}" target="_blank" rel="noopener">${esc(i.name)}</a>${i.tag ? ` <span class="chip ${i.tag === "PAID" ? "chip--signal" : ""}">${i.tag}</span>` : ""}</li>`).join("")}</ul></article>`;
document.getElementById("root").innerHTML = `
<section class="block"><div class="card"><h2>${T("Put every place in your own Google Maps", "Pon todos los sitios en tu propio Google Maps")}</h2>
  <p>${T("The list is a file you import into Google My Maps with your own account. It takes about two minutes and puts every place on a map you can open on your phone.", "La lista es un archivo que se importa en Google My Maps con tu propia cuenta. Lleva unos dos minutos y pone todos los sitios en un mapa que puedes abrir en el móvil.")}</p>
  <ol><li>${T("Download the file:", "Descarga el archivo:")} <a class="btn" href="${ROOT}maps/hong-kong-2027.csv" download>hong-kong-2027.csv</a></li>
  <li>${T("Open", "Abre")} <a href="https://www.google.com/maps/d/" target="_blank" rel="noopener">Google My Maps</a> ${T("while signed in, and open the map called Hong Kong 2027 (or create a new map).", "con tu sesión iniciada y abre el mapa llamado Hong Kong 2027 (o crea uno nuevo).")}</li>
  <li>${T("Click Import and choose the file. For the pins pick the Search column, then use Name as the title.", "Pulsa Importar y elige el archivo. Para los marcadores elige la columna Search y usa Name como título.")}</li>
  <li>${T("Open it in the Google Maps app under Saved, Maps.", "Ábrelo en la app de Google Maps en Guardado, Mapas.")}</li></ol>
  <p class="muted">${T("Attractions are labelled [FREE] or [PAID] in their names. A few pins may land in the wrong place: check them once.", "Las atracciones llevan [FREE] o [PAID] en el nombre. Algún marcador puede caer en un sitio equivocado: conviene revisarlos una vez.")}</p></div></section>
<section class="block"><h2>${T("Or open each place directly", "O abre cada sitio directamente")}</h2><div class="plan-list">
${group("Hong Kong hotels", B.hotels.map(h => ({ name: h.name, map: h.map })))}
${group("Auckland airport hotels", B.auckland.map(h => ({ name: h.name, map: h.map })))}
${group("Free attractions", TH.things.filter(t => t.type === "free").map(t => ({ name: t.name, map: t.map, tag: "FREE" })))}
${group("Paid attractions", TH.things.filter(t => t.type === "paid").map(t => ({ name: t.name, map: t.map, tag: "PAID" })))}
${group("Food", F.food.map(f => ({ name: f.name, map: f.map })))}</div></section>`;

root.insertAdjacentHTML("afterbegin", `<section class="block"><figure class="oldmap"><img src="${ROOT}photos/map-hk-old.jpg" alt="${T("An old map of Hong Kong", "Un mapa antiguo de Hong Kong")}" loading="lazy"><figcaption>${T("An old map of Hong Kong (1874). The island, Kowloon and the harbour looked very different then!", "Un mapa antiguo de Hong Kong (1874). ¡La isla, Kowloon y el puerto eran muy distintos entonces!")}</figcaption></figure></section>`);
translateDom(document.body);
document.title = ((document.querySelector('h1 [data-lang]:not([hidden])') || document.querySelector('h1')).textContent.trim()) + ' – Spain 2027';
