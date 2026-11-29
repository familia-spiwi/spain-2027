/* Small interactive widgets used on several pages: world clock slider and "what to pack" slider. */
import { T, es, esc } from "./kit.js?v=14";
const PL = { dud: ["Dunedin", 12, -45.9, 11, 4.3, 0], akl: ["Auckland", 12, -36.9, 15.5, 4.5, 0], hk: ["Hong Kong", 8, 22.3, 23.5, 7.5, 1], mad: ["Madrid", 2, 40.4, 15.5, 9.7, 1], vit: ["Vitoria-Gasteiz", 2, 42.8, 12, 6.5, 1] };
const MON = es ? ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"] : ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const SUN = `<svg viewBox="0 0 48 48" width="34" height="34" aria-hidden="true"><circle cx="24" cy="24" r="9" fill="#f5a700"/><g stroke="#f5a700" stroke-width="3" stroke-linecap="round"><path d="M24 5v6M24 37v6M5 24h6M37 24h6M10.5 10.5l4.2 4.2M33.3 33.3l4.2 4.2M10.5 37.5l4.2-4.2M33.3 14.7l4.2-4.2"/></g></svg>`;
const MOON = `<svg viewBox="0 0 48 48" width="34" height="34" aria-hidden="true"><path d="M30 8a16 16 0 1 0 10 28A14 14 0 0 1 30 8z" fill="#f2efe0"/></svg>`;
export function renderClock(root) {
  root.innerHTML = `<h2>${T("Clocks around the world", "Relojes del mundo")}</h2><p class="lede">${T("Slide the time in Dunedin and see what time it is in the other places, and whether it is day or night there.", "Mueve la hora de Dunedin y mira qué hora es en los otros sitios, y si allí es de día o de noche.")}</p>
    <label class="lslider"><span>${T("Time in Dunedin", "Hora en Dunedin")}: <b id="wc-v"></b></span><input id="wc" type="range" min="0" max="1425" step="15" value="${((new Date().getUTCHours() + 12) % 24) * 60}"></label><div class="wx-row" id="wc-out"></div>`;
  const r = root.querySelector("#wc"), out = root.querySelector("#wc-out"), f = m => { m = ((m % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); };
  const upd = () => { const t = +r.value; root.querySelector("#wc-v").textContent = f(t);
    out.innerHTML = Object.values(PL).map(([n, tz]) => { const m = t + (tz - 12) * 60, dd = Math.floor(m / 1440), hr = (((m % 1440) + 1440) % 1440) / 60, day = hr >= 7 && hr < 19; return `<article class="wx-chip" data-dn="${day ? "day" : "night"}"><div class="wx-chip__body"><h3>${esc(n)}</h3><p class="wx-chip__t"><span class="wx-chip__icon">${day ? SUN : MOON}</span><strong>${f(m)}</strong></p><p class="wx-chip__s">${day ? T("Day", "Día") : T("Night", "Noche")}${dd < 0 ? " · " + T("yesterday", "ayer") : dd > 0 ? " · " + T("tomorrow", "mañana") : ""}</p></div></article>`; }).join(""); };
  r.addEventListener("input", upd); upd();
}
export function renderPack(root, id) {
  const p = PL[id]; if (!p) return; const [name, , , mean, amp, north] = p;
  root.innerHTML = `<h2>${T("What to pack: " + name, "Qué llevar: " + name)}</h2><p class="lede">${T("Slide through the months to see how warm it usually is, and what to put in the suitcase.", "Recorre los meses para ver qué temperatura suele hacer y qué meter en la maleta.")}</p>
    <label class="lslider"><span>${T("Month", "Mes")}: <b id="pk-v"></b></span><input id="pk" type="range" min="0" max="11" step="1" value="5"></label><div id="pk-out"></div>`;
  const r = root.querySelector("#pk"), out = root.querySelector("#pk-out");
  const upd = () => { const m = +r.value, temp = mean + amp * Math.cos(2 * Math.PI * (m + 0.5 - (north ? 6.5 : 0.5)) / 12); root.querySelector("#pk-v").textContent = MON[m];
    const rain = id === "hk" && m >= 4 && m <= 8, items = temp < 8 ? [T("a warm coat", "un abrigo"), T("hat and gloves", "gorro y guantes"), T("a jumper", "un jersey")] : temp < 14 ? [T("a jacket", "una chaqueta"), T("a jumper", "un jersey"), T("long trousers", "pantalón largo")] : temp < 20 ? [T("a light jacket", "una chaqueta ligera"), T("long and short sleeves", "mangas largas y cortas")] : temp < 27 ? [T("T-shirts", "camisetas"), T("a sun hat and sun cream", "gorro y crema solar"), T("a light jumper for the evening", "un jersey ligero para la noche")] : [T("light clothes", "ropa ligera"), T("a sun hat and sun cream", "gorro y crema solar"), T("a water bottle", "una botella de agua")];
    if (rain) items.push(T("a rain jacket or umbrella (rainy season)", "chubasquero o paraguas (época de lluvias)")); if (id === "hk") items.push(T("a small towel for the humidity", "una toalla pequeña por la humedad"));
    out.innerHTML = `<div class="lbar"><span>${T("Typical day", "Día típico")}</span><span class="lbar__t"><i style="width:${Math.max(0, Math.min(100, temp / 35 * 100))}%;background:${temp > 24 ? "#e53935" : temp > 14 ? "#fb8c00" : "#1e88e5"}"></i></span><b>${temp.toFixed(0)} °C</b></div><ul class="pack">${items.map(i => `<li>${esc(i)}</li>`).join("")}</ul><p class="muted">${T("Rounded, approximate averages, to give an idea.", "Promedios aproximados y redondeados, para hacerse una idea.")}</p>`; };
  r.addEventListener("input", upd); upd();
}
