import { T, esc, ROOT } from "../../site/kit.js?v=10";
import { subnav } from "../../site/planlib.js?v=2";
import { renderMoney } from "../../site/money.js?v=1";
document.getElementById("subnav").innerHTML = subnav("ontrip");
const HK = await fetch(ROOT + "data/hk-things.json").then(r => r.json());
const maps = q => `https://www.google.com/maps/search/${encodeURIComponent(q)}`;
const NEAR = [["Restaurants", "Restaurantes", "restaurants near me"], ["Cheap food", "Comida barata", "cheap eats near me"], ["Pharmacy", "Farmacia", "pharmacy near me"], ["Hospital / A&E", "Hospital / urgencias", "hospital emergency near me"], ["Playground", "Parque infantil", "playground near me"], ["Toilets", "Aseos", "public toilets near me"], ["Cash machine", "Cajero", "ATM near me"], ["Supermarket", "Supermercado", "supermarket near me"]];
const PLACES = [
  ["dud", "Dunedin Airport", "Aeropuerto de Dunedin"], ["akl", "Auckland Airport", "Aeropuerto de Auckland"], ["hkg", "Hong Kong", "Hong Kong"], ["mad", "Madrid Airport (Barajas)", "Aeropuerto de Madrid (Barajas)"],
  ["uam", "Madrid: near the Universidad Autónoma", "Madrid: cerca de la Universidad Autónoma"], ["vit", "Vitoria-Gasteiz", "Vitoria-Gasteiz"]];
const SPECIAL = {
  uam: [T("Easy with a 2-year-old and grandparents: places close to home, little walking, no Metro needed.", "Fácil con un niño de 2 años y abuelos: sitios cerca de casa, poco andar y sin Metro."),
    [[T("Alcobendas \"Pequeparques\": free Sunday activities in municipal parks in the school year; we did not find a summer timetable, so ask the Ayuntamiento de Alcobendas.", "«Pequeparques» de Alcobendas: actividades gratuitas los domingos en parques municipales durante el curso; no encontramos horario de verano, pregunta al Ayuntamiento de Alcobendas."), "https://www.alcobendas.org"],
     [T("Patrulla Peque Parques (Alcobendas): free outdoor activities with a space for ages 0 to 3. Check if it runs in June and July.", "Patrulla Peque Parques (Alcobendas): actividades gratuitas al aire libre con espacio para 0 a 3 años. Comprueba si funciona en junio y julio."), maps("Alcobendas parques infantiles")],
     [T("Espacio Abierto Quinta de los Molinos (Madrid): free entry for ages 0 to 3, a big calm park.", "Espacio Abierto Quinta de los Molinos (Madrid): entrada gratuita de 0 a 3 años, un parque grande y tranquilo."), maps("Quinta de los Molinos Madrid")],
     [T("Municipal ludotecas (play libraries) near home: ask at the Ayuntamiento which ones take babies.", "Ludotecas municipales cerca de casa: pregunta en el Ayuntamiento cuáles admiten bebés."), maps("ludoteca infantil near me")],
     [T("Cheap, nice food: look for a \"menú del día\" at a local bar (usually two courses, a drink and dessert at a fixed price).", "Comida buena y barata: busca un «menú del día» en un bar local (suele incluir dos platos, bebida y postre a precio fijo)."), maps("menú del día near me")]]],
  vit: [T("Cultural and child-friendly in June and July. We found general options, not a dated programme: check each website for June and July.", "Cultura y plan con niños en junio y julio. Encontramos opciones generales, no un programa con fechas: mira cada web para junio y julio."),
    [["Artium (contemporary art): children under 14 free, good on a rainy day, has family workshops.", "https://artium.eus/en/activities/itemlist/tag/Families%20and%20young%20people"],
     ["Ataria, the Salburua wetlands centre: birds and nature with a viewpoint.", maps("Ataria Salburua Vitoria-Gasteiz")],
     ["Bibat: the Fournier playing-card museum and the archaeology museum, near the cathedral.", maps("Bibat Museo Fournier de Naipes Vitoria")],
     ["Anillo Verde, Olarizu and Armentia: parks and green belt for outdoor time or bikes.", maps("Anillo Verde Vitoria-Gasteiz")],
     ["Gasteiztxo tourist train: an easy way to see the old town.", maps("Gasteiztxo tren turístico Vitoria")],
     ["San Juan, 23 June: bonfire night in much of Spain. Ask locally what is on in Vitoria. The Vitoria jazz festival is usually in July. The big Virgen Blanca fiestas are in August, after we leave.", maps("fiestas Vitoria-Gasteiz junio julio")]]],
};
const ticks = () => JSON.parse(localStorage.getItem("spain27-ontrip") || "{}");
let hotFilter = "all", wx = null;
try { const j = await fetch("https://api.open-meteo.com/v1/forecast?latitude=22.3193&longitude=114.1694&current=temperature_2m,weather_code&timezone=auto").then(r => r.json()); wx = j.current; } catch {}
const rainy = wx && [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99].includes(wx.weather_code), hot = wx && wx.temperature_2m >= 29;
const R = document.getElementById("root");
R.innerHTML = `<section class="block" id="money"></section>
<section class="block"><h2>${T("Help near me", "Ayuda cerca de mí")}</h2><p class="muted">${T("These buttons open Google Maps. On a phone, allow location to see what is close to you right now.", "Estos botones abren Google Maps. En el móvil, permite la ubicación para ver lo que tienes cerca ahora.")}</p>
<div class="plan-list">${PLACES.map(([id, en, es]) => `<article class="card plan-card"><h3>${esc(T(en, es))}</h3>${SPECIAL[id] ? `<p>${SPECIAL[id][0]}</p><ul>${SPECIAL[id][1].map(([t, u]) => `<li>${esc(t)} <a href="${esc(u)}" target="_blank" rel="noopener">${T("open", "abrir")}</a></li>`).join("")}</ul>` : ""}<p class="cluster">${NEAR.map(([a, b, q]) => `<a class="btn btn--ghost" href="${maps(q)}" target="_blank" rel="noopener">${esc(T(a, b))}</a>`).join(" ")}</p></article>`).join("")}</div></section>
<section class="block" id="hk"><h2>${T("Hong Kong: what can we do now?", "Hong Kong: ¿qué podemos hacer ahora?")}</h2>
<p>${wx ? T(`Right now in Hong Kong: ${Math.round(wx.temperature_2m)}°C${rainy ? ", rainy" : ""}.`, `Ahora en Hong Kong: ${Math.round(wx.temperature_2m)}°C${rainy ? ", lluvia" : ""}.`) : T("The weather could not be loaded.", "No se pudo cargar el tiempo.")}</p>
<p class="cluster"><button class="btn btn--ghost" data-f="all" type="button">${T("Show all", "Ver todo")}</button><button class="btn btn--ghost" data-f="rain" type="button">${T("It is rainy", "Está lloviendo")}</button><button class="btn btn--ghost" data-f="hot" type="button">${T("It is very hot", "Hace mucho calor")}</button><button class="btn" data-f="auto" type="button">${T("Choose for me (uses the weather)", "Elige por mí (usa el tiempo)")}</button></p>
<div class="plan-list" id="hklist"></div></section>`;
renderMoney(document.getElementById("money"));
const GOOD = ["good", "OK"];
function drawHK() {
  const f = hotFilter === "auto" ? (rainy ? "rain" : hot ? "hot" : "all") : hotFilter, T0 = ticks();
  const list = HK.things.filter(t => f === "all" || (f === "rain" ? GOOD.includes(t.rain) : GOOD.includes(t.hot)));
  document.getElementById("hklist").innerHTML = list.map(t => `<article class="card plan-card"><h3>${esc(t.name)}</h3><p class="muted">${esc(t.area || "")} · ${esc(t.cost || "")}</p><p>${esc(t.why || "")}</p>
    <label><input type="checkbox" data-id="${esc(t.id)}" ${T0[t.id] ? "checked" : ""}> ${T("We went here", "Hemos ido")}</label> <a class="btn btn--ghost" href="${esc(t.map || "#")}" target="_blank" rel="noopener">${T("Map", "Mapa")}</a></article>`).join("") || `<p class="muted">${T("Nothing matches.", "Nada coincide.")}</p>`;
  document.querySelectorAll("#hklist input").forEach(c => c.addEventListener("change", () => { const x = ticks(); x[c.dataset.id] = c.checked; localStorage.setItem("spain27-ontrip", JSON.stringify(x)); }));
}
document.querySelectorAll("[data-f]").forEach(b => b.addEventListener("click", () => { hotFilter = b.dataset.f; drawHK(); })); hotFilter = "auto"; drawHK();
