/* SCIENCE LAB: dashboards with sliders. Move a bar and watch the numbers and pictures change. */
import { pk, T, es, esc, mark } from "../site/kit.js?v=13";
const root = document.getElementById("root");
const RAD = Math.PI / 180, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const PLACES = [["Dunedin", -45.87, "#ff8a00"], ["Auckland", -36.85, "#00acc1"], ["Hong Kong", 22.32, "#e53935"], ["Madrid", 40.42, "#fdd835"], ["Vitoria", 42.85, "#43a047"]];
const MON = es ? ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"] : ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const dayStr = d => { const x = new Date(2027, 0, 1 + d); return x.getDate() + " " + MON[x.getMonth()]; };
const panel = (id, title, intro, body) => `<section class="block lab" id="${id}"><h2>${title}</h2><p class="muted">${intro}</p><div class="lab__grid">${body}</div></section>`;
const bar = (label, val, max, unit, color) => `<div class="lbar"><span>${label}</span><span class="lbar__t"><i style="width:${clamp(val / max * 100, 0, 100)}%;background:${color || "#1e88e5"}"></i></span><b>${val.toFixed(1)} ${unit}</b></div>`;
const slider = (id, label, min, max, step, val) => `<label class="lslider"><span>${label}: <b id="${id}-v"></b></span><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${val}"></label>`;

root.innerHTML =
  panel("daylight", T("1. Sunshine lab: how long is the day?", "1. Laboratorio del Sol: ¿cuánto dura el día?"), T("Change the day of the year and how far north or south you are (latitude). Watch the daylight and the height of the Sun at noon.", "Cambia el día del año y lo lejos que estás al norte o al sur (latitud). Mira las horas de luz y la altura del Sol al mediodía."),
    `<div>${slider("d-day", T("Day of the year", "Día del año"), 0, 364, 1, 172)}${slider("d-lat", T("Latitude (negative = south)", "Latitud (negativo = sur)"), -66, 66, 1, 42)}<p class="cluster">${PLACES.map(p => `<button class="btn btn--ghost" type="button" data-lat="${p[1]}">${p[0]}</button>`).join("")}</p></div><div><div id="d-out"></div><canvas id="d-cv" width="420" height="160" role="img" aria-label="${T("The path of the Sun across the sky", "El camino del Sol por el cielo")}"></canvas></div>`) +
  panel("moon", T("2. Moon lab: what shape is the Moon?", "2. Laboratorio de la Luna: ¿qué forma tiene la Luna?"), T("Slide through the days of our trip (May to July 2027). The Moon goes through the same phases every 29.5 days, and everywhere on Earth sees the same phase.", "Recorre los días de nuestro viaje (mayo a julio de 2027). La Luna repite sus fases cada 29,5 días y desde toda la Tierra se ve la misma fase."),
    `<div>${slider("m-day", T("Date", "Fecha"), 120, 211, 1, 150)}<p class="cluster"><button class="btn btn--ghost" id="m-next" type="button">${T("Jump to the next full moon", "Ir a la próxima luna llena")}</button></p></div><div><canvas id="m-cv" width="200" height="200" role="img" aria-label="${T("The Moon", "La Luna")}"></canvas><div id="m-out"></div></div><div class="m-views" id="m-views" style="grid-column:1/-1"><h3>${T("How we see the Moon from three places", "Cómo vemos la Luna desde tres lugares")}</h3><div class="m-views__row">${[["Dunedin", -45.9], ["Hong Kong", 22.3], ["Madrid", 40.4]].map(([n, l]) => `<figure><canvas width="150" height="150" data-lat="${l}" role="img" aria-label="${n}"></canvas><figcaption>${n}</figcaption></figure>`).join("")}</div><p class="muted" id="m-why"></p></div>`) +
  panel("flight", T("3. Flight lab: speed, distance and time", "3. Laboratorio de vuelo: velocidad, distancia y tiempo"), T("Pick a flight, change the speed of the plane and the wind, and see how long it takes. Then see what time it is when you land, because the clocks are different!", "Elige un vuelo, cambia la velocidad del avión y el viento, y mira cuánto tarda. Luego mira qué hora es al aterrizar, ¡porque los relojes son distintos!"),
    `<div><label class="lslider"><span>${T("Flight", "Vuelo")}</span><select id="f-leg" class="reset-input"><option value="0">Dunedin → Auckland (760 mi)</option><option value="1" selected>Auckland → Hong Kong (5,470 mi)</option><option value="2">Hong Kong → Madrid (6,650 mi)</option></select></label>${slider("f-spd", T("Plane speed (mph)", "Velocidad del avión (mph)"), 300, 650, 10, 550)}${slider("f-wind", T("Wind (mph): + helps, − slows", "Viento (mph): + ayuda, − frena"), -120, 120, 5, 0)}</div><div id="f-out"></div>`) +
  panel("climate", T("4. Weather lab: how warm is each place?", "4. Laboratorio del tiempo: ¿qué temperatura hace en cada sitio?"), T("Slide through the months. The bars show roughly how warm an average day is in each place (rounded, to give the idea). Dunedin and Auckland are in the south, so their winter is in July!", "Recorre los meses. Las barras muestran más o menos la temperatura de un día normal en cada sitio (redondeada, para hacerse una idea). Dunedin y Auckland están en el sur, ¡así que su invierno es en julio!"),
    `<div>${slider("c-mon", T("Month", "Mes"), 0, 11, 1, 5)}</div><div id="c-out"></div>`) +
  panel("sound", T("5. Energy lab: how much does a flight use?", "5. Laboratorio de energía: ¿cuánto gasta un vuelo?"), T("A fun estimate. Change the number of people and the length of the flight to see rough amounts (round numbers, only to compare).", "Una estimación divertida. Cambia el número de personas y la duración del vuelo para ver cantidades aproximadas (números redondos, solo para comparar)."),
    `<div>${slider("e-ppl", T("People", "Personas"), 1, 6, 1, 4)}${slider("e-hrs", T("Flight hours", "Horas de vuelo"), 1, 15, 1, 12)}</div><div id="e-out"></div>`);

const $ = id => document.getElementById(id), val = id => +$(id).value, setv = (id, t) => $(id + "-v").textContent = t;
/* 1. daylight */
function daylight() {
  const day = val("d-day"), lat = val("d-lat"), dcl = 23.44 * RAD * Math.sin(2 * Math.PI * (day - 80) / 365), la = lat * RAD, cosH = -Math.tan(la) * Math.tan(dcl);
  const hrs = cosH >= 1 ? 0 : cosH <= -1 ? 24 : 2 * Math.acos(cosH) / RAD / 15, elev = clamp(90 - Math.abs(lat - dcl / RAD), 0, 90);
  setv("d-day", dayStr(day)); setv("d-lat", lat + "°");
  $("d-out").innerHTML = bar(T("Daylight", "Luz del día"), hrs, 24, "h", "#fdd835") + bar(T("Sun height at noon", "Altura del Sol a mediodía"), elev, 90, "°", "#ff8a00") + bar(T("Night", "Noche"), 24 - hrs, 24, "h", "#3949ab");
  const c = $("d-cv").getContext("2d"); c.clearRect(0, 0, 420, 160); const g = c.createLinearGradient(0, 0, 0, 160); g.addColorStop(0, "#9ad2ff"); g.addColorStop(1, "#e6f4ff"); c.fillStyle = g; c.fillRect(0, 0, 420, 160); c.fillStyle = "#5fb760"; c.fillRect(0, 130, 420, 30);
  c.strokeStyle = "#ff8a00"; c.lineWidth = 3; c.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40, x = 20 + t * 380, y = 130 - Math.sin(t * Math.PI) * (elev / 90) * 110; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
  c.fillStyle = "#ffd34d"; const sx = 20 + 0.5 * 380, sy = 130 - (elev / 90) * 110; c.beginPath(); c.arc(sx, sy, 12, 0, 7); c.fill(); c.fillStyle = "#14213d"; c.font = "700 13px system-ui"; c.fillText(T("The Sun at noon", "El Sol a mediodía"), sx + 18, sy + 4);
}
["d-day", "d-lat"].forEach(i => $(i).addEventListener("input", daylight)); root.querySelectorAll("[data-lat]").forEach(b => b.addEventListener("click", () => { $("d-lat").value = Math.round(+b.dataset.lat); daylight(); mark("found", "lab-day-" + b.textContent, 1); })); daylight();
/* 2. moon */
const NEW0 = Date.UTC(2000, 0, 6, 18, 14), SYN = 29.530588853;
const age = d => ((((Date.UTC(2027, 0, 1 + d, 12) - NEW0) / 86400000) % SYN) + SYN) % SYN;
function moon() {
  const d = val("m-day"), a = age(d), ill = (1 - Math.cos(2 * Math.PI * a / SYN)) / 2; setv("m-day", dayStr(d));
  const c = $("m-cv").getContext("2d"); c.clearRect(0, 0, 200, 200); c.fillStyle = "#0b1030"; c.fillRect(0, 0, 200, 200); const R = 80; c.fillStyle = "#2a2f4a"; c.beginPath(); c.arc(100, 100, R, 0, 7); c.fill();
  const waxing = a < SYN / 2, k = 1 - 2 * ill; /* k = 1 new moon, 0 half, -1 full */
  c.save(); c.beginPath(); c.arc(100, 100, R, 0, 7); c.clip(); c.fillStyle = "#f4f1df"; c.beginPath(); if (waxing) c.arc(100, 100, R, -Math.PI / 2, Math.PI / 2, false); else c.arc(100, 100, R, Math.PI / 2, Math.PI * 1.5, false); c.closePath(); c.fill();
  c.fillStyle = k > 0 ? "#2a2f4a" : "#f4f1df"; c.beginPath(); c.ellipse(100, 100, Math.abs(k) * R, R, 0, 0, 7); c.fill(); c.restore();
  const name = a < 1 || a > SYN - 1 ? T("New moon", "Luna nueva") : Math.abs(a - SYN / 2) < 1 ? T("Full moon", "Luna llena") : a < SYN / 2 ? T("Waxing (growing)", "Creciente") : T("Waning (shrinking)", "Menguante");
  $("m-out").innerHTML = `<p><strong>${name}</strong></p>` + bar(T("Lit part", "Parte iluminada"), ill * 100, 100, "%", "#fdd835") + bar(T("Age of the Moon", "Edad de la Luna"), a, 29.5, T("days", "días"), "#7986cb");
}
function moonViews() {
  const d = val("m-day"), a = age(d), ill = (1 - Math.cos(2 * Math.PI * a / SYN)) / 2, waxing = a < SYN / 2, k = 1 - 2 * ill;
  document.querySelectorAll("#m-views canvas").forEach(cv => { const lat = +cv.dataset.lat, c = cv.getContext("2d"), R = 58; c.clearRect(0, 0, 150, 150); c.fillStyle = "#0b1030"; c.fillRect(0, 0, 150, 150);
    const f = Math.max(0, 1 - Math.abs(lat) / 50), rot = (waxing ? 1 : -1) * 90 * f * Math.PI / 180 + (lat < 0 ? Math.PI : 0); c.save(); c.translate(75, 75); c.rotate(rot); c.translate(-75, -75);
    c.fillStyle = "#2a2f4a"; c.beginPath(); c.arc(75, 75, R, 0, 7); c.fill(); c.save(); c.beginPath(); c.arc(75, 75, R, 0, 7); c.clip(); c.fillStyle = "#f4f1df"; c.beginPath(); if (waxing) c.arc(75, 75, R, -Math.PI / 2, Math.PI / 2, false); else c.arc(75, 75, R, Math.PI / 2, Math.PI * 1.5, false); c.closePath(); c.fill(); c.fillStyle = k > 0 ? "#2a2f4a" : "#f4f1df"; c.beginPath(); c.ellipse(75, 75, Math.abs(k) * R, R, 0, 0, 7); c.fill(); c.restore(); c.restore(); });
  document.getElementById("m-why").textContent = T("The Moon is the same for everyone, but it looks turned round. In Dunedin (south) it is upside down compared with Madrid (north). Near the equator, like Hong Kong, a thin Moon often looks like a bowl or a smile lying on its back.", "La Luna es la misma para todos, pero se ve girada. En Dunedin (sur) está boca abajo respecto a Madrid (norte). Cerca del ecuador, como Hong Kong, una Luna delgada suele parecer un cuenco o una sonrisa tumbada.");
}
$("m-day").addEventListener("input", () => { moon(); moonViews(); }); $("m-next").addEventListener("click", () => {  let d = val("m-day") + 1; for (let i = 0; i < 35 && d < 211; i++, d++) if (Math.abs(age(d) - SYN / 2) < 0.5) { $("m-day").value = d; break; } moon(); moonViews(); }); moon(); moonViews();
/* 3. flight */
const LEG = [{ mi: 760, tz: 0, dep: 15.25 }, { mi: 5470, tz: -4, dep: 10.17 }, { mi: 6650, tz: -6, dep: 0.75 }];
const hm = h => { h = ((h % 24) + 24) % 24; return String(Math.floor(h)).padStart(2, "0") + ":" + String(Math.floor((h % 1) * 60)).padStart(2, "0"); };
function flight() {
  const L = LEG[val("f-leg")], spd = val("f-spd"), w = val("f-wind"), t = L.mi / Math.max(50, spd + w); setv("f-spd", spd + " mph"); setv("f-wind", (w > 0 ? "+" : "") + w + " mph");
  const arr = L.dep + t + L.tz; $("f-out").innerHTML = bar(T("Flight time", "Tiempo de vuelo"), t, 16, "h", "#1e88e5") + bar(T("Distance", "Distancia"), L.mi, 7000, "mi", "#8e24aa") + `<p>${T("Time = distance ÷ speed. Take-off", "Tiempo = distancia ÷ velocidad. Despegue")} <strong>${hm(L.dep)}</strong>, ${T("landing", "aterrizaje")} <strong>${hm(arr)}</strong> ${T("on the clocks at the new place.", "en los relojes del nuevo lugar.")}</p><p class="muted">${T("The clocks change by", "Los relojes cambian")} ${L.tz} ${T("hours on this flight.", "horas en este vuelo.")}</p>`;
}
["f-leg", "f-spd", "f-wind"].forEach(i => $(i).addEventListener("input", flight)); flight();
/* 4. climate: simple seasonal curves, rounded */
const CL = [["Dunedin", 11, 4.3, 0, "#ff8a00"], ["Auckland", 15.5, 4.5, 0, "#00acc1"], ["Hong Kong", 23.5, 7.5, 1, "#e53935"], ["Madrid", 15.5, 9.7, 1, "#fdd835"], ["Vitoria", 12, 6.5, 1, "#43a047"]];
function climate() {
  const m = val("c-mon"); setv("c-mon", MON[m]);
  $("c-out").innerHTML = CL.map(([n, mean, amp, north, col]) => { const peak = north ? 6.5 : 0.5, temp = mean + amp * Math.cos(2 * Math.PI * (m + 0.5 - peak) / 12 + (north ? 0 : 0)); return bar(n, temp, 35, "°C", col); }).join("") + `<p class="muted">${T("Rounded, approximate average day temperatures: for the idea, not for packing exactly.", "Temperaturas medias aproximadas y redondeadas: para hacerse una idea, no para hacer la maleta exacta.")}</p>`;
}
$("c-mon").addEventListener("input", climate); climate();
/* 5. energy: very rough, for comparing */
function energy() {
  const p = val("e-ppl"), h = val("e-hrs"); setv("e-ppl", p); setv("e-hrs", h + " h"); const fuel = 5500 * h / 1; /* litres of fuel for a big jet per hour, rounded */
  $("e-out").innerHTML = bar(T("Fuel the plane burns (litres, rough)", "Combustible que gasta el avión (litros, aproximado)"), 5500 * h / 1000, 90, T("thousand L", "mil L"), "#fb8c00") + bar(T("Meals served for the group", "Comidas para el grupo"), p * Math.max(1, Math.round(h / 5)), 30, "", "#43a047") + bar(T("Films you could watch", "Películas que podrías ver"), h / 2, 8, "", "#8e24aa") + `<p class="muted">${T("These are round numbers only to compare flights, not real figures for our planes.", "Son números redondos solo para comparar vuelos, no cifras reales de nuestros aviones.")}</p>`;
}
["e-ppl", "e-hrs"].forEach(i => $(i).addEventListener("input", energy)); energy();

try { const sn = JSON.parse(localStorage.getItem(pk("spain27-seen")) || "{}"); sn["lab"] = 1; localStorage.setItem(pk("spain27-seen"), JSON.stringify(sn)); } catch {}

import("../site/widgets.js?v=1").then(m => { const s = document.createElement("section"); s.className = "block lab"; s.id = "clock"; root.appendChild(s); m.renderClock(s); });

import("../site/sims.js?v=1").then(m => { for (const k of Object.keys(m.SIMS)) { const s = document.createElement("section"); s.className = "block"; s.dataset.sim = k; root.appendChild(s); } m.mountSims(root); });
