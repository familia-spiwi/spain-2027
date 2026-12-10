import { ROOT, T, esc } from "../../site/kit.js?v=15";
import { subnav, tick, wireTicks } from "../../site/planlib.js?v=6";

document.getElementById("subnav").innerHTML = subnav("hkstay");
const D = await fetch(ROOT + "data/hk-stay.json").then(r => r.json());
const ES = T("en", "es") === "es";
const L = (o, k) => (ES && o[k + "_es"]) || o[k];
const root = document.getElementById("root");
const S = { hw: Object.fromEntries(D.hoodCriteria.map(c => [c[0], c[3]])), tw: Object.fromEntries(D.hotelCriteria.map(c => [c[0], c[3]])), preset: "overall", caps: { outbound: D.caps.outbound, july: D.caps.july }, pick: new Set(), mapHood: "tstE", mapHotel: "", layer: "hospital" };
const HOOD = Object.fromEntries(D.hoods.map(h => [h.id, h]));
const fmt = n => "NZ$" + Math.round(n).toLocaleString("en-NZ");
const rng = r => r ? `${fmt(r[0])} to ${fmt(r[1])}` : "";
const bar = v => v == null ? `<span class="muted">${T("unverified", "sin verificar")}</span>` : `<span class="meter"><i style="width:${v * 10}%"></i></span><b>${v}</b>`;
const ph = (id, fb) => `<img class="hotel-img" src="${ROOT}photos/${id}.jpg" alt="" loading="lazy" onerror="this.onerror=null;this.src='${ROOT}photos/${fb || "hk-skyline"}.jpg'">`;

/* ---------- scoring ---------- */
function wavg(weights, scores) { let n = 0, d = 0, tot = 0; for (const k in weights) { tot += weights[k]; const s = scores[k]; if (s == null) continue; n += weights[k] * s; d += weights[k]; } return { score: d ? n / d * 10 : null, conf: tot ? d / tot * 100 : 0 }; }
const hoodRank = () => D.hoods.map(h => ({ h, ...wavg(S.hw, h.scores) })).sort((a, b) => b.score - a.score);
function hotelScores(h) { const k = HOOD[h.hood].scores; return { ...h.own, transport: k.transport, walk: k.walk, food: k.food, culture: (k.history + k.beauty) / 2, health: k.health, airport: k.airport }; }
function hotelRank() {
  const all = D.hotels.filter(h => !h.todo).map(h => { const r = wavg(S.tw, hotelScores(h)); const e = Object.values(h.elig); return { h, ...r, fail: e.includes("fail"), allOk: e.every(x => x === "ok") }; });
  const eligible = all.filter(x => !x.fail);
  return { ranked: eligible.filter(x => x.conf >= 70).sort((a, b) => b.score - a.score), thin: eligible.filter(x => x.conf < 70), out: all.filter(x => x.fail) };
}
const cap = (r, c) => r == null ? "" : r[1] <= c ? "cap-ok" : r[0] <= c ? "cap-maybe" : "cap-over";
const cost = h => { const v = ["may", "june", "july"].map(k => h.costs[k]); return v.every(Boolean) ? [v[0][0] + v[1][0] + v[2][0], v[0][1] + v[1][1] + v[2][1]] : null; };
const mapUrl = q => "https://www.google.com/maps?q=" + encodeURIComponent(q) + "&output=embed";
const link = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`;

/* ---------- 1. intro ---------- */
const intro = `<section class="block"><p class="callout"><strong>${T("Our priorities have changed.", "Nuestras prioridades han cambiado.")}</strong> ${T("We now choose the neighbourhood first, then the hotel inside it. Sleep, healthcare, food and heritage count as much as price and the airport. The earlier ranking (60% fit plus 40% agreement between five AI assistants) is kept as history on", "Ahora elegimos primero el barrio y luego el hotel. El sueño, la atención médica, la comida y el patrimonio pesan tanto como el precio y el aeropuerto. La clasificación anterior (60% de ajuste y 40% de coincidencia entre cinco asistentes de IA) se conserva como historia en")} <a href="../booking/">${T("Pending to book", "Pendiente de reservar")}</a>.</p>
<p class="muted">${T("How to read the numbers: every score is my judgement from general knowledge or from the sources linked on each card. They are not measurements. A mark that I could not check is shown as “unverified” and is left out of the average, never counted as zero. Facts were checked on", "Cómo leer los números: cada puntuación es mi criterio a partir de conocimiento general o de las fuentes enlazadas en cada tarjeta. No son mediciones. Lo que no pude comprobar aparece como “sin verificar” y no entra en la media, nunca cuenta como cero. Los datos se comprobaron el")} ${D.verified}. ${T("Nothing here is a booking decision.", "Nada de esto es una decisión de reserva.")}</p></section>`;

/* ---------- 2. dashboard (filled after the rankings) ---------- */
function dashboard() {
  const hr = hotelRank(), r = hr.ranked, best = (arr, f) => { const m = arr.filter(x => f(x) != null); if (!m.length) return null; const top = Math.max(...m.map(f)); const w = m.filter(x => f(x) === top); return { names: w.map(x => x.h.name), v: top }; };
  const nameList = b => b ? esc(b.names.slice(0, 3).join(", ")) + (b.names.length > 3 ? ` +${b.names.length - 3}` : "") : T("not enough evidence yet", "aún sin evidencia suficiente");
  const hoodFor = id => { const w = D.presets[id][2], wk = Object.fromEntries(D.hoodCriteria.map((c, i) => [c[0], w[i]])); const t = D.hoods.map(h => ({ h, ...wavg(wk, h.scores) })).sort((a, b) => b.score - a.score); return `${esc(L(t[0].h, "name"))} (${Math.round(t[0].score)}/100) · ${esc(L(t[1].h, "name"))}`; };
  const budgetOK = r.filter(x => { const c = cost(x.h); return c && c[1] <= S.caps.outbound * 2 + S.caps.july; });
  const all8 = x => { const c = cost(x.h); return c ? rng(c) : null; };
  const cell = (t, v) => `<div class="card dash"><small class="muted">${t}</small><p><strong>${v}</strong></p></div>`;
  const hd = (r.length ? r : hr.thin);
  return `<section class="block" id="dash"><h2>${T("Decision dashboard", "Panel de decisión")}</h2>
  <p class="muted">${T("Updates when you move the sliders below. “Provisional” = at least one essential condition is still unconfirmed (all of them are, today).", "Se actualiza al mover los controles. “Provisional” = alguna condición esencial sin confirmar (hoy, todas).")}</p>
  <h3>${T("Neighbourhoods", "Barrios")}</h3>
  <div class="plan-list">${cell(T("Best overall", "Mejor en general"), hoodFor("overall"))}${cell(T("Aimee and Sergio", "Aimee y Sergio"), hoodFor("aimee"))}${cell(T("Diego and Leo", "Diego y Leo"), hoodFor("diego"))}${cell(T("The four of us", "Los cuatro"), hoodFor("four"))}</div>
  <h3>${T("Hotels (only those with enough evidence are ranked)", "Hoteles (solo se clasifican los que tienen evidencia suficiente)")}</h3>
  <div class="plan-list">${cell(T("Best overall (provisional)", "Mejor en general (provisional)"), r[0] ? esc(r[0].h.name) + ` (${Math.round(r[0].score)}/100)` : "–")}
  ${cell(T("Best for sleep", "Mejor para dormir"), nameList(best(hd, x => x.h.own.sleep)))}${cell(T("Best hospitality", "Mejor hospitalidad"), nameList(best(hd, x => x.h.own.hospitality)))}
  ${cell(T("Best for swimming", "Mejor para nadar"), nameList(best(hd, x => x.h.own.pool)))}${cell(T("Best healthcare access", "Mejor acceso a urgencias"), nameList(best(hd, x => hotelScores(x.h).health)))}
  ${cell(T("Best culture and history", "Mejor cultura e historia"), nameList(best(hd, x => hotelScores(x.h).culture)))}${cell(T("Best for the airport", "Mejor para el aeropuerto"), nameList(best(hd, x => hotelScores(x.h).airport)))}
  ${cell(T("Best within budget", "Mejor dentro del presupuesto"), budgetOK.length ? esc(budgetOK[0].h.name) : T("No hotel has a checked quote yet: ask Nicola for real prices", "Ningún hotel tiene precio comprobado: pedir precios reales a Nicola"))}
  ${cell(T("Family room set-up", "Configuración familiar"), T("Nina: 2 queens, 33 m2 (earlier research). Holiday Inn Golden Mile: 3 doubles, sleeps 6 (listing). Others: unconfirmed.", "Nina: 2 camas queen, 33 m2 (investigación previa). Holiday Inn Golden Mile: 3 dobles, para 6 (anuncio). Otros: sin confirmar."))}
  ${cell(T("Eight nights, top hotel", "Ocho noches, hotel líder"), r[0] && all8(r[0]) ? all8(r[0]) : T("no quote yet", "sin precio aún"))}</div></section>`;
}

/* ---------- 3. neighbourhoods ---------- */
function hoodCard(x, i) {
  const h = x.h, sc = D.hoodCriteria.map(c => `<li><span>${esc(T(c[1], c[2]))}</span>${bar(h.scores[c[0]])}</li>`).join("");
  const hosp = h.ae.map(a => `<li>${esc(a[0])} <small class="muted">(${a[1] === "public" ? T("public", "público") : T("private", "privado")}, ${a[3] === "verified" ? T("checked", "comprobado") : T("UNVERIFIED", "SIN VERIFICAR")})</small><br><small>${esc(a[2])}</small> ${link("https://www.google.com/maps/dir/?api=1&travelmode=transit&origin=" + encodeURIComponent(h.q) + "&destination=" + encodeURIComponent(a[0]), T("Route", "Ruta"))}</li>`).join("");
  const hotels = D.hotels.filter(k => k.hood === h.id && !k.todo).map(k => k.name);
  return `<article class="card hotel-card ${i === 0 ? "is-top" : ""}" id="n-${h.id}"><div class="hotel-card__media">${ph(h.photo)}<span class="rank">#${i + 1}</span></div><div class="hotel-card__body">
  <h3>${esc(L(h, "name"))} <small class="muted">${Math.round(x.score)}/100</small></h3><p>${esc(L(h, "char"))}</p>
  <p><strong>${T("Aimee alone with Sergio:", "Aimee sola con Sergio:")}</strong> ${esc(L(h, "alone"))}</p>
  <div class="proscons"><ul class="pros">${L(h, "pros").map(p => `<li>${esc(p)}</li>`).join("")}</ul><ul class="cons">${L(h, "cons").map(p => `<li>${esc(p)}</li>`).join("")}</ul></div>
  <details><summary>${T("Marks per criterion (my judgement)", "Notas por criterio (mi criterio)")}</summary><ul class="marks">${sc}</ul></details>
  <details><summary>${T("Food, sights, walking and hospitals", "Comida, lugares, caminar y hospitales")}</summary><p><strong>${T("Food", "Comida")}:</strong> ${esc(L(h, "food"))}</p><p><strong>${T("Sights", "Qué ver")}:</strong> ${esc(L(h, "see"))}</p><p><strong>${T("Walking and pushchair", "Caminar y cochecito")}:</strong> ${esc(L(h, "walk"))}</p>
   <p><strong>${T("Emergency departments", "Urgencias")}:</strong></p><ul>${hosp}</ul><p class="muted">${T("Pharmacies (Watsons, Mannings and independents) are common but not individually verified: use the map layer below. Taxi times to hospitals are not measured: use the Route links.", "Las farmacias (Watsons, Mannings e independientes) son habituales pero no están verificadas una a una: usad la capa del mapa. Los tiempos en taxi no están medidos: usad los enlaces de Ruta.")}</p></details>
  ${hotels.length ? `<p class="muted">${T("Shortlisted hotels here:", "Hoteles preseleccionados aquí:")} ${esc(hotels.join(", "))}</p>` : ""}
  <p class="cluster"><button class="btn btn--ghost" type="button" data-mh="${h.id}">${T("Show on the map", "Ver en el mapa")}</button></p></div></article>`;
}
function hoodSection() {
  const keys = Object.keys(D.presets);
  return `<section class="block" id="hoods"><h2>${T("1. Neighbourhoods: where do we want to spend our time?", "1. Barrios: ¿dónde queremos pasar el tiempo?")}</h2>
  <div class="card prio"><h3>${T("What matters most to you?", "¿Qué es lo más importante?")}</h3><p class="cluster">${keys.map(k => `<button class="btn ${k === S.preset ? "" : "btn--ghost"}" type="button" data-hp="${k}">${esc(T(D.presets[k][0], D.presets[k][1]))}</button>`).join("")}</p>
  <div class="prio__grid">${D.hoodCriteria.map(c => `<label>${esc(T(c[1], c[2]))}<input type="range" min="0" max="40" step="1" value="${S.hw[c[0]]}" data-hw="${c[0]}"><output>${S.hw[c[0]]}</output></label>`).join("")}</div>
  <p class="muted">${T("Weights are shares of 100 (the total does not need to be exactly 100: the score is rescaled). Start values are my suggested weights.", "Los pesos son partes de 100 (no hace falta que sumen 100: la puntuación se reescala). Los valores iniciales son mis pesos sugeridos.")}</p></div>
  <div class="hotel-list" id="hoodList">${hoodRank().map(hoodCard).join("")}</div>
  <p class="photo-credit">${T("Photos are illustrative, from Wikimedia Commons: see the", "Las fotos son ilustrativas, de Wikimedia Commons: ver")} <a href="../../credits/">${T("photo credits", "créditos de fotos")}</a>.</p></section>`;
}

/* ---------- 4. hotels ---------- */
const ELIG = { ok: ["✔", "cap-ok", () => T("confirmed", "confirmado")], unconfirmed: ["?", "cap-maybe", () => T("unconfirmed", "sin confirmar")], fail: ["✖", "cap-over", () => T("fails", "no cumple")] };
function hotelCard(x, i, ranked) {
  const h = x.h, c = cost(h), sc = hotelScores(h);
  const el = Object.entries(h.elig).map(([k, v]) => `<li class="${ELIG[v][1]}"><b>${ELIG[v][0]}</b> ${esc(T(D.eligLabels[k][0], D.eligLabels[k][1]))} <small>(${ELIG[v][2]()})</small></li>`).join("");
  const crit = D.hotelCriteria.map(k => `<li><span>${esc(T(k[1], k[2]))}${k[4] === "hood" ? ` <small class="muted">(${T("from the area", "del barrio")})</small>` : ""}</span>${bar(sc[k[0]] == null ? null : Math.round(sc[k[0]] * 10) / 10)}</li>`).join("");
  const costs = ["may", "june", "july"].map((k, j) => `<div class="${cap(h.costs[k], j < 2 ? S.caps.outbound : S.caps.july)}"><small>${["25-27 May", "8-10 June", "13-17 July"][j]}</small>${h.costs[k] ? rng(h.costs[k]) : T("no quote", "sin precio")}</div>`).join("");
  return `<article class="card hotel-card ${ranked && i === 0 ? "is-top" : ""}" id="h-${h.id}"><div class="hotel-card__media">${ph(h.photo, h.fallback)}${ranked ? `<span class="rank">#${i + 1}</span>` : ""}</div><div class="hotel-card__body">
  <h3>${esc(h.name)} <small class="muted">${h.stars ? h.stars + T("-star, ", " estrellas, ") : ""}${esc(h.area)}</small></h3>
  <p><span class="score"><b>${x.score == null ? "–" : Math.round(x.score)}</b>/100</span> <span class="muted">${T("evidence", "evidencia")} ${Math.round(x.conf)}% · ${x.allOk ? T("confirmed suitable", "idoneidad confirmada") : T("provisional", "provisional")}</span></p>
  ${h.todo ? `<p class="callout">${T("Not researched yet.", "Aún sin investigar.")}</p>` : ""}
  <ul class="marks">${crit}</ul>
  <details><summary>${T("Essential conditions (they cannot be made up for by high scores)", "Condiciones esenciales (no se compensan con notas altas)")}</summary><ul>${el}</ul></details>
  <details><summary>${T("Sleep and service evidence", "Evidencia de sueño y servicio")}</summary><p>${esc(h.ownNote)}</p><p class="muted">${T("To investigate for every shortlisted hotel: ", "Por investigar en cada hotel: ")}${esc((ES ? D.sleepList_es : D.sleepList).join(", "))}.</p></details>
  <details><summary>${T("Swimming pool", "Piscina")}</summary><p>${esc(h.facts.pool)}</p><p class="muted">${T("Photos, size, depth, heating, opening hours, loungers and after-checkout use need written confirmation from the hotel.", "Fotos, tamaño, profundidad, calefacción, horario, tumbonas y uso tras la salida: pedir confirmación escrita al hotel.")}</p>${(h.facts.sources || []).map(s => `<small>${link(s[1], s[0])}</small>`).join(" · ")}</details>
  <div class="costs">${costs}</div><p class="muted">${c ? T("Eight nights, all three stays: ", "Ocho noches, las tres estancias: ") + rng(c) : T("Total for 8 nights: no checked quote.", "Total de 8 noches: sin precio comprobado.")}</p>
  <div class="proscons"><ul class="pros">${h.pros.map(p => `<li>${esc(p)}</li>`).join("")}</ul><ul class="cons">${h.cons.map(p => `<li>${esc(p)}</li>`).join("")}</ul></div>
  ${h.note ? `<p class="muted">${esc(h.note)}</p>` : ""}
  ${Object.keys(h.ai || {}).length ? `<details><summary>${T("What the AI assistants said before (history only, not used in the score)", "Lo que dijeron antes las IA (solo historia, no cuenta en la nota)")}</summary><ul>${Object.entries(h.ai).map(([a, t]) => `<li><b>${esc(a)}</b>: ${esc(t)}</li>`).join("")}</ul></details>` : ""}
  <p class="cluster">${h.url ? link(h.url, T("Hotel website", "Web del hotel")) : ""} ${h.map ? link(h.map, T("Google Maps", "Google Maps")) : ""} <label class="tick"><input type="checkbox" data-pick="${h.id}" ${S.pick.has(h.id) ? "checked" : ""}> <span>${T("Compare", "Comparar")}</span></label> <button class="btn btn--ghost" type="button" data-mhot="${h.id}">${T("Nearby on map", "Cerca, en el mapa")}</button></p></div></article>`;
}
function hotelSection() {
  const hr = hotelRank();
  return `<section class="block" id="hotels"><h2>${T("2. Hotels inside those neighbourhoods", "2. Hoteles dentro de esos barrios")}</h2>
  <div class="card prio"><h3>${T("Budget (adjustable)", "Presupuesto (ajustable)")}</h3><p class="muted">${esc(D.caps.note)}</p>
  <div class="prio__grid"><label>${T("Cap per two-night stay (NZ$)", "Tope por estancia de dos noches (NZ$)")}<input type="number" min="0" step="50" value="${S.caps.outbound}" data-cap="outbound"></label><label>${T("Cap for the four-night stay (NZ$)", "Tope para la estancia de cuatro noches (NZ$)")}<input type="number" min="0" step="50" value="${S.caps.july}" data-cap="july"></label></div>
  <h3>${T("What matters most in a hotel?", "¿Qué importa más en un hotel?")}</h3><div class="prio__grid">${D.hotelCriteria.map(c => `<label>${esc(T(c[1], c[2]))}<input type="range" min="0" max="30" step="1" value="${S.tw[c[0]]}" data-tw="${c[0]}"><output>${S.tw[c[0]]}</output></label>`).join("")}</div>
  <p><button class="btn btn--ghost" type="button" id="twreset">${T("Back to my suggested weights", "Volver a mis pesos sugeridos")}</button></p></div>
  <p class="muted">${T("Hotels are ranked only when at least 70% of the weight is backed by evidence. The rest are listed below as “not enough evidence yet”. The number of AI assistants that recommended a hotel is NOT used.", "Solo se clasifican los hoteles con al menos el 70% del peso respaldado por evidencia. El resto aparece abajo como “aún sin evidencia suficiente”. El número de asistentes de IA que recomendaron un hotel NO se usa.")}</p>
  <div id="cmp"></div>
  <div class="hotel-list">${hr.ranked.map((x, i) => hotelCard(x, i, true)).join("")}</div>
  <h3>${T("Not enough evidence yet", "Aún sin evidencia suficiente")}</h3><div class="hotel-list">${hr.thin.map(x => hotelCard(x, 0, false)).join("")}<article class="card"><h3>${esc(D.hotels.find(h => h.todo).name)}</h3><p>${esc(D.hotels.find(h => h.todo).ownNote)}</p></article></div>
  <h3>${T("Earlier options that do not fit", "Opciones anteriores que no encajan")}</h3><p class="muted">${T("Royal View Hotel (Tsuen Wan): its pool is seasonal from July to October, so it fails the pool condition in May and June. Harbour Plaza Metropolis, Harbour Plaza 8 Degrees and Regal Airport Hotel: kept as history (see Pending to book); not re-scored.", "Royal View Hotel (Tsuen Wan): su piscina es de julio a octubre, así que no cumple en mayo y junio. Harbour Plaza Metropolis, Harbour Plaza 8 Degrees y Regal Airport Hotel: se conservan como historia (ver Pendiente de reservar); no se han vuelto a puntuar.")}</p></section>`;
}
function compare() {
  const ids = [...S.pick].slice(0, 3); if (ids.length < 2) return `<p class="muted">${T("Tick “Compare” on two or three hotels to see them side by side.", "Marca “Comparar” en dos o tres hoteles para verlos juntos.")}</p>`;
  const hs = ids.map(id => D.hotels.find(h => h.id === id)), rows = [
    [T("Score / evidence", "Nota / evidencia"), h => { const r = wavg(S.tw, hotelScores(h)); return `${r.score == null ? "–" : Math.round(r.score)}/100 · ${Math.round(r.conf)}%`; }],
    [T("Sleep", "Sueño"), h => h.own.sleep ?? T("unverified", "sin verificar")], [T("Hospitality", "Hospitalidad"), h => h.own.hospitality ?? T("unverified", "sin verificar")], [T("Pool", "Piscina"), h => esc(h.facts.pool)],
    [T("Nearest emergency departments", "Urgencias más cercanas"), h => esc(HOOD[h.hood].ae.map(a => a[0]).join("; "))], [T("Airport (one way, rough)", "Aeropuerto (ida, aprox.)"), h => HOOD[h.hood].mins.airport + " min"],
    [T("Cost, 8 nights", "Coste, 8 noches"), h => cost(h) ? rng(cost(h)) : T("no quote", "sin precio")], [T("Conditions", "Condiciones"), h => Object.values(h.elig).map(v => ELIG[v][0]).join(" ")], [T("Good", "Bueno"), h => esc(h.pros.slice(0, 2).join("; "))], [T("Watch", "Ojo"), h => esc(h.cons.slice(0, 2).join("; "))]];
  return `<div class="table-wrap"><table class="plain"><thead><tr><th></th>${hs.map(h => `<th>${esc(h.name)}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr><th>${r[0]}</th>${hs.map(h => `<td>${r[1](h)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}

/* ---------- 5. map and healthcare ---------- */
const LAYERS = [["hospital", "Emergency departments", "Urgencias", "hospital accident and emergency"], ["pharmacy", "Pharmacies", "Farmacias", "pharmacy"], ["mtr", "MTR stations", "Estaciones MTR", "MTR station"], ["bus", "Airport bus stops", "Paradas de autobús del aeropuerto", "airport bus stop"], ["cooked", "Cooked food centres", "Centros de comida cocinada", "cooked food centre"], ["cafe", "Cafés", "Cafés", "independent cafe"], ["cha", "Cha chaan teng and noodles", "Cha chaan teng y fideos", "cha chaan teng noodle"], ["super", "Supermarkets", "Supermercados", "supermarket"], ["mall", "Shopping centres", "Centros comerciales", "shopping mall"], ["heritage", "Historical attractions", "Atracciones históricas", "historic site"], ["park", "Parks and playgrounds", "Parques y juegos infantiles", "park playground"], ["family", "Family entertainment", "Ocio familiar", "family attractions"], ["hotel", "Hotels", "Hoteles", "4 star hotel"]];
function mapSection() {
  const centre = S.mapHotel ? D.hotels.find(h => h.id === S.mapHotel).name + " Hong Kong" : HOOD[S.mapHood].q, lay = LAYERS.find(l => l[0] === S.layer);
  return `<section class="block" id="maps"><h2>${T("3. Map layers, hospitals and healthcare", "3. Capas del mapa, hospitales y salud")}</h2>
  <div class="card prio"><p class="cluster"><label>${T("Centre the map on", "Centrar el mapa en")} <select id="mapc"><optgroup label="${T("Neighbourhoods", "Barrios")}">${D.hoods.map(h => `<option value="n:${h.id}" ${!S.mapHotel && S.mapHood === h.id ? "selected" : ""}>${esc(L(h, "name"))}</option>`).join("")}</optgroup><optgroup label="${T("Hotels", "Hoteles")}">${D.hotels.filter(h => !h.todo).map(h => `<option value="h:${h.id}" ${S.mapHotel === h.id ? "selected" : ""}>${esc(h.name)}</option>`).join("")}</optgroup></select></label></p>
  <p class="cluster">${LAYERS.map(l => `<button class="btn ${l[0] === S.layer ? "" : "btn--ghost"}" type="button" data-layer="${l[0]}">${esc(T(l[1], l[2]))}</button>`).join("")}</p>
  <p class="muted">${T("The map shows Google’s live results for the layer near the chosen place. Distances on the map are straight lines: for real walking times use Google Maps directions.", "El mapa muestra los resultados en vivo de Google para la capa cerca del lugar elegido. Las distancias del mapa son en línea recta: para tiempos a pie reales, usad las indicaciones de Google Maps.")} ${link("https://www.google.com/maps/dir/?api=1&travelmode=walking&destination=" + encodeURIComponent(centre), T("Walking directions", "Cómo llegar a pie"))}</p></div>
  <div class="mapprev" style="aspect-ratio:16/9"><iframe title="Map" loading="lazy" referrerpolicy="no-referrer-when-downgrade" style="width:100%;height:100%;border:0" src="${mapUrl(lay[3] + " near " + centre)}"></iframe></div>
  <h3>${T("Healthcare, in plain words", "La atención médica, en claro")}</h3>
  <p class="callout"><strong>${T("Queen Elizabeth Hospital A&E in 2027:", "Urgencias del Queen Elizabeth en 2027:")}</strong> ${esc(D.health.qeh)} ${D.health.qeh_src.map((u, i) => link(u, T("source ", "fuente ") + (i + 1))).join(" ")}</p>
  <p>${esc(D.health.note)} <strong>${T("Ambulance:", "Ambulancia:")}</strong> ${esc(D.health.ambulance)}</p>
  <div class="table-wrap"><table class="plain"><thead><tr><th>${T("Hospital", "Hospital")}</th><th>${T("Area", "Zona")}</th><th>${T("Type", "Tipo")}</th><th>${T("Notes", "Notas")}</th></tr></thead><tbody>${D.health.hospitals.map(h => `<tr><td>${link(h[3], h[0])}</td><td>${esc(h[1])}</td><td>${h[2] === "public" ? T("public", "público") : T("private", "privado")}</td><td>${esc(h[4])}</td></tr>`).join("")}</tbody></table></div>
  <p class="muted">${T("Public-hospital emergency numbers: this site keeps healthcare general on purpose. Nothing about anyone’s medical history or policy numbers is published. Insurance contacts are on", "Esta web mantiene la salud en términos generales a propósito. No se publica nada del historial médico ni números de póliza. Los contactos del seguro están en")} <a href="../insurance/">${T("the insurance page", "la página del seguro")}</a>. ${D.health.sources.map(s => link(s[1], s[0])).join(" · ")}</p></section>`;
}

/* ---------- 6. transport, food, routes, stays, checklist ---------- */
function transportSection() {
  const tot = (h, sample, nights) => { let m = 0; for (const [t, n] of sample) m += n * 2 * h.mins[t]; return m + 4 * h.mins.airport; };
  const rows = D.hoods.map(h => ({ h, a: tot(h, D.transport.sample2), b: tot(h, D.transport.sample4) })).sort((x, y) => x.b - y.b);
  const nm = t => D.targets.find(x => x[0] === t);
  return `<section class="block" id="transport"><h2>${T("4. Airport and daily transport, together", "4. Aeropuerto y transporte diario, juntos")}</h2>
  <div class="plan-list">${D.transport.airport.map(a => `<article class="card plan-card"><h3>${esc(T(a[0], a[2]))}</h3><p>${esc(T(a[1], a[3]))}</p></article>`).join("")}</div>
  <p class="muted">${esc(D.transport.childSeat)}</p>
  <p><strong>${T("Sample 2-night stay:", "Estancia de 2 noches de ejemplo:")}</strong> ${D.transport.sample2.map(([t, n]) => `${n}× ${esc(T(nm(t)[1], nm(t)[2]))}`).join(", ")}. <strong>${T("Sample 4-night stay:", "Estancia de 4 noches de ejemplo:")}</strong> ${D.transport.sample4.map(([t, n]) => `${n}× ${esc(T(nm(t)[1], nm(t)[2]))}`).join(", ")}.</p>
  <p class="muted">${T("Assumptions: ", "Supuestos: ")}${esc(T(D.transport.assumptions, D.transport.assumptions_es))} ${T("Each outing is counted both ways, plus the airport on arrival and departure. A pushchair and a toddler will add time.", "Cada salida cuenta ida y vuelta, más el aeropuerto a la llegada y a la salida. El cochecito y el niño pequeño añaden tiempo.")} ${link("https://www.mtr.com.hk/en/customer/jp/index.php", T("MTR Journey Planner", "Planificador del MTR"))}</p>
  <div class="table-wrap"><table class="plain"><thead><tr><th>${T("Neighbourhood", "Barrio")}</th><th>${T("Airport one way", "Aeropuerto, ida")}</th><th>${T("2 nights, total", "2 noches, total")}</th><th>${T("4 nights, total", "4 noches, total")}</th></tr></thead><tbody>${rows.map(r => `<tr><td>${esc(L(r.h, "name"))}</td><td>${r.h.mins.airport} min</td><td>${Math.round(r.a / 6) / 10} h</td><td>${Math.round(r.b / 6) / 10} h</td></tr>`).join("")}</tbody></table></div></section>`;
}
function foodSection() {
  return `<section class="block" id="food"><h2>${T("5. Food and the NZ$100 a day budget", "5. Comida y el presupuesto de NZ$100 al día")}</h2>
  <p>${T("We like noodle soup, tropical fruit, fresh juice, waffles, Hong Kong French toast, bubble waffles, mango and coconut desserts and local bakeries. The neighbourhood cards say what each area is good for. I did not measure 5, 10 and 15 minute walks: pick a hotel and use the map layers (cooked food centres, cha chaan teng, cafés, supermarkets) for the real distances. More ranked food is on", "Nos gustan la sopa de fideos, la fruta tropical, los zumos, los gofres, la tostada francesa de Hong Kong, los gofres de burbujas, los postres de mango y coco y las panaderías locales. Las tarjetas de barrio dicen para qué sirve cada zona. No he medido paseos de 5, 10 y 15 minutos: elegid un hotel y usad las capas del mapa para las distancias reales. Más comida clasificada en")} <a href="../food/">${T("Where to eat", "Dónde comer")}</a>.</p>
  <div class="card prio"><h3>${T("Daily food budget (assumptions you can change)", "Presupuesto diario de comida (supuestos que puedes cambiar)")}</h3><div class="prio__grid">
  <label>${T("Breakfast per portion (HK$)", "Desayuno por ración (HK$)")}<input type="range" min="10" max="120" value="35" data-fb="b"><output>35</output></label><label>${T("Lunch per portion (HK$)", "Almuerzo por ración (HK$)")}<input type="range" min="20" max="160" value="55" data-fb="l"><output>55</output></label><label>${T("Dinner per portion (HK$)", "Cena por ración (HK$)")}<input type="range" min="20" max="220" value="75" data-fb="d"><output>75</output></label><label>${T("Treats and fruit per portion (HK$)", "Caprichos y fruta por ración (HK$)")}<input type="range" min="0" max="120" value="40" data-fb="t"><output>40</output></label><label>${T("Portions (Sergio counts as one half)", "Raciones (Sergio cuenta media)")}<input type="range" min="2" max="5" step="0.5" value="3.5" data-fb="p"><output>3.5</output></label></div>
  <p id="fbout"></p><p class="muted">${T("These prices are assumptions, not verified menus.", "Estos precios son supuestos, no menús verificados.")}</p></div></section>`;
}
function routeSection() {
  return `<section class="block" id="heritage"><h2>${T("6. Heritage and relaxed walking routes", "6. Patrimonio y rutas tranquilas a pie")}</h2><p class="muted">${T("From general knowledge of the areas: confirm opening days and hours before going.", "Según conocimiento general de las zonas: confirmad días y horarios antes de ir.")}</p>
  <div class="plan-list">${D.routes.map(r => `<article class="card plan-card"><h3>${esc(T(r.t, r.t_es))} <small class="muted">~${r.mins} min</small></h3><ol>${(ES ? r.steps_es : r.steps).map(s => `<li>${esc(s)}</li>`).join("")}</ol><p><strong>${T("Tip", "Consejo")}:</strong> ${esc(T(r.tip, r.tip_es))}</p></article>`).join("")}</div>
  <p>${T("Also see", "Ver también")} <a href="../things/">${T("Hong Kong things to do", "Qué hacer en Hong Kong")}</a>.</p></section>`;
}
function staySection() {
  const hwOf = id => Object.fromEntries(D.hoodCriteria.map((c, i) => [c[0], D.presets[id][2][i]]));
  return `<section class="block" id="stays"><h2>${T("7. Our three stays", "7. Nuestras tres estancias")}</h2><div class="plan-list">${D.stays.map(s => { const t = D.hoods.map(h => ({ h, ...wavg(hwOf(s.preset), h.scores) })).sort((a, b) => b.score - a.score).slice(0, 3); return `<article class="card plan-card" ${s.who_cls ? `data-who="${s.who_cls}"` : ""}><h3>${esc(T(s.who, s.who_es))}: ${esc(T(s.when, s.when_es))}</h3><p>${esc(T(s.detail, s.detail_es))}</p><p><strong>${T("Matters most", "Lo más importante")}:</strong> ${esc((ES ? s.needs_es : s.needs).join(", "))}.</p><p><strong>${T("Top neighbourhoods with this preset", "Mejores barrios con este perfil")}:</strong> ${t.map(x => esc(L(x.h, "name"))).join(", ")}.</p>${s.id !== "s3" ? `<p class="muted">${T("Midnight departure: ask about late checkout, luggage storage and pool or changing-room use after checkout. Nothing is confirmed.", "Salida a medianoche: preguntar por salida tardía, consigna y uso de piscina o vestuarios después de la salida. Nada está confirmado.")}</p>` : ""}</article>`; }).join("")}</div>
  <p class="muted">${T("One hotel for all three stays gives familiarity and may get a better rate; separate hotels may suit each group better (for example a quieter, flatter area for Aimee and Sergio). No decision has been made.", "Un solo hotel para las tres estancias da familiaridad y quizá mejor tarifa; hoteles distintos pueden encajar mejor con cada grupo (por ejemplo una zona más tranquila y plana para Aimee y Sergio). No hay ninguna decisión tomada.")}</p></section>`;
}
function checkSection() {
  return `<section class="block" id="questions"><h2>${T("8. Questions to confirm with Nicola or the hotel before booking", "8. Preguntas para confirmar con Nicola o el hotel antes de reservar")}</h2><div class="plan-list"><article class="card plan-card">${D.checklist.map((q, i) => tick("hkq-" + i, q)).join("")}</article></div></section>`;
}

/* ---------- render and wire ---------- */
function paint() {
  const keep = window.scrollY;
  root.innerHTML = intro + `<div id="dashwrap">${dashboard()}</div>` + hoodSection() + hotelSection() + mapSection() + transportSection() + foodSection() + routeSection() + staySection() + checkSection();
  document.getElementById("cmp").innerHTML = compare(); fb(); window.scrollTo(0, keep);
}
function fb() { const o = document.getElementById("fbout"); if (!o) return; const g = k => +root.querySelector(`[data-fb="${k}"]`).value, hk = (g("b") + g("l") + g("d") + g("t")) * g("p"); o.innerHTML = `<strong>${T("Per day:", "Al día:")}</strong> HK$${Math.round(hk)} ≈ NZ$${Math.round(hk * 0.23)} ${T("(target about NZ$100)", "(objetivo, unos NZ$100)")}`; }
function refresh() { const keep = window.scrollY, r = root.querySelector("#hoodList"); if (r) r.innerHTML = hoodRank().map(hoodCard).join(""); document.getElementById("dashwrap").innerHTML = dashboard(); const hl = root.querySelector("#hotels .hotel-list"); const hr = hotelRank(); if (hl) hl.innerHTML = hr.ranked.map((x, i) => hotelCard(x, i, true)).join(""); window.scrollTo(0, keep); }
root.addEventListener("input", e => {
  const t = e.target; if (t.dataset.hw) { S.hw[t.dataset.hw] = +t.value; t.nextElementSibling.textContent = t.value; refresh(); }
  if (t.dataset.tw) { S.tw[t.dataset.tw] = +t.value; t.nextElementSibling.textContent = t.value; refresh(); }
  if (t.dataset.cap) { S.caps[t.dataset.cap] = +t.value || 0; refresh(); }
  if (t.dataset.fb) { t.nextElementSibling.textContent = t.value; fb(); }
});
root.addEventListener("change", e => {
  const t = e.target;
  if (t.dataset.pick) { t.checked ? S.pick.add(t.dataset.pick) : S.pick.delete(t.dataset.pick); if (S.pick.size > 3) { const f = [...S.pick][0]; S.pick.delete(f); const b = root.querySelector(`[data-pick="${f}"]`); if (b) b.checked = false; } document.getElementById("cmp").innerHTML = compare(); }
  if (t.id === "mapc") { const [k, v] = t.value.split(":"); if (k === "n") { S.mapHood = v; S.mapHotel = ""; } else S.mapHotel = v; repaintMap(); }
});
function repaintMap() { const keep = window.scrollY, m = root.querySelector("#maps"); const tmp = document.createElement("div"); tmp.innerHTML = mapSection(); m.replaceWith(tmp.firstElementChild); window.scrollTo(0, keep); }
root.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.hp) { S.preset = b.dataset.hp; D.hoodCriteria.forEach((c, i) => S.hw[c[0]] = D.presets[b.dataset.hp][2][i]); paint(); document.getElementById("hoods").scrollIntoView(); }
  if (b.id === "twreset") { D.hotelCriteria.forEach(c => S.tw[c[0]] = c[3]); paint(); document.getElementById("hotels").scrollIntoView(); }
  if (b.dataset.layer) { S.layer = b.dataset.layer; repaintMap(); }
  if (b.dataset.mh) { S.mapHood = b.dataset.mh; S.mapHotel = ""; repaintMap(); document.getElementById("maps").scrollIntoView(); }
  if (b.dataset.mhot) { S.mapHotel = b.dataset.mhot; repaintMap(); document.getElementById("maps").scrollIntoView(); }
});
wireTicks(root);
paint();
