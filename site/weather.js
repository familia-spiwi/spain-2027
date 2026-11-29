/* Weather, local time, season and day/night for the five places on the trip.
   Data: Open-Meteo (free, no key). The only thing sent is the coordinates of the five places: nothing about the visitor. */
import { T, esc, photos, photoSrc, txt } from "./kit.js?v=11";
import { getLang } from "../engine/i18n.js?v=1";
import { speakerButton } from "../engine/accessibility.js?v=1";

const ES = getLang() === "es", LOC = ES ? "es-ES" : "en-GB";
const PLACES = [
  { id: "dud", theme: "nz", name: "Dunedin Airport", name_es: "Aeropuerto de Dunedin", lat: -45.9281, lon: 170.1983 },
  { id: "akl", theme: "nz", name: "Auckland Airport", name_es: "Aeropuerto de Auckland", lat: -37.0082, lon: 174.785 },
  { id: "hkg", theme: "hk", name: "Hong Kong", name_es: "Hong Kong", lat: 22.3193, lon: 114.1694, hk: true },
  { id: "mad", theme: "madrid", name: "Madrid", name_es: "Madrid", lat: 40.4168, lon: -3.7038 },
  { id: "vit", theme: "vitoria", name: "Vitoria-Gasteiz", name_es: "Vitoria-Gasteiz", lat: 42.8467, lon: -2.6716 },
];
const PICS = { dud: ["wx-dud1", "wx-dud2", "wx-dud3"], akl: ["wx-akl1", "wx-akl2"], hkg: ["wx-hkg2", "hk-harbour", "hk-neon"], mad: ["wx-mad2", "mad-plaza", "mad-palace"], vit: ["wx-vit2", "vi-virgen", "vi-newcathedral"] };
const CODES = [
  [[0], "Clear sky", "Cielo despejado"], [[1, 2], "Partly cloudy", "Parcialmente nublado"], [[3], "Cloudy", "Nublado"],
  [[45, 48], "Fog", "Niebla"], [[51, 53, 55, 56, 57], "Drizzle", "Llovizna"], [[61, 63, 65, 66, 67], "Rain", "Lluvia"],
  [[71, 73, 75, 77, 85, 86], "Snow", "Nieve"], [[80, 81, 82], "Showers", "Chubascos"], [[95, 96, 99], "Thunderstorm", "Tormenta"],
];
const desc = c => { const r = CODES.find(x => x[0].includes(c)); return r ? (ES ? r[2] : r[1]) : "—"; };
const MONTHS_N = ["winter", "winter", "spring", "spring", "spring", "summer", "summer", "summer", "autumn", "autumn", "autumn", "winter"];
const SEASON_ES = { winter: "invierno", spring: "primavera", summer: "verano", autumn: "otoño" };
const flip = { winter: "summer", summer: "winter", spring: "autumn", autumn: "spring" };
function season(lat, month) { const n = MONTHS_N[month]; return lat < 0 ? flip[n] : n; }
const seasonName = s => ES ? SEASON_ES[s] : s;
const sun = `<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true"><circle cx="24" cy="24" r="9" fill="#f5a700"/><g stroke="#f5a700" stroke-width="3" stroke-linecap="round"><path d="M24 5v6M24 37v6M5 24h6M37 24h6M10.5 10.5l4.2 4.2M33.3 33.3l4.2 4.2M10.5 37.5l4.2-4.2M33.3 14.7l4.2-4.2"/></g></svg>`;
const moon = `<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true"><path d="M30 8a16 16 0 1 0 10 28A14 14 0 0 1 30 8z" fill="#f2efe0"/><circle cx="38" cy="12" r="1.6" fill="#f2efe0"/><circle cx="42" cy="22" r="1.2" fill="#f2efe0"/><circle cx="34" cy="4" r="1.2" fill="#f2efe0"/></svg>`;

async function load() {
  const key = "spain27-weather", c = JSON.parse(sessionStorage.getItem(key) || "null");
  if (c && Date.now() - c.t < 15 * 60000) return c.d;
  const q = `latitude=${PLACES.map(p => p.lat).join(",")}&longitude=${PLACES.map(p => p.lon).join(",")}`;
  const url = `https://api.open-meteo.com/v1/forecast?${q}&current=temperature_2m,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=4`;
  const d = await fetch(url).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
  const arr = Array.isArray(d) ? d : [d];
  sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), d: arr }));
  return arr;
}

const clock = (tz, o) => new Intl.DateTimeFormat(LOC, { timeZone: tz, ...o }).format(new Date());
const dayName = (iso) => new Intl.DateTimeFormat(LOC, { weekday: "short", timeZone: "UTC" }).format(new Date(iso + "T12:00:00Z"));

export async function renderWeather(root) {
  root.innerHTML = `<h2>${T("Right now at our five places", "Ahora mismo en nuestros cinco sitios")}</h2>
    <p class="lede">${T("Look: it can be day in one place and night in another, and summer in one and winter in another!", "Mira: ¡puede ser de día en un sitio y de noche en otro, y verano en uno e invierno en otro!")}</p>
    <div class="wx-grid" id="wxgrid"><p class="muted">${T("Loading the weather...", "Cargando el tiempo...")}</p></div>
    <div class="card wx-note"><h3>${T("Why is it different?", "¿Por qué es diferente?")}</h3>
      <p>${T("The Earth is round and tilted, so the Sun shines on one side at a time. When it is day in New Zealand it is night in Spain. New Zealand is in the southern hemisphere and Spain is in the northern hemisphere, so their seasons are opposite: when it is summer in Spain it is winter in Dunedin.", "La Tierra es redonda e inclinada, así que el Sol alumbra un lado cada vez. Cuando es de día en Nueva Zelanda es de noche en España. Nueva Zelanda está en el hemisferio sur y España en el hemisferio norte, así que sus estaciones son contrarias: cuando es verano en España es invierno en Dunedin.")}</p>
      <p>${T("Hong Kong is in the northern hemisphere, close to the tropics. It does have seasons, but they are softer: a hot, wet summer, a short cool winter, and a pleasant autumn in between.", "Hong Kong está en el hemisferio norte, cerca de los trópicos. Sí tiene estaciones, pero más suaves: un verano caluroso y húmedo, un invierno corto y fresco, y un otoño agradable entre medias.")}</p><span id="wxspk"></span></div>`;
  root.querySelector("#wxspk").append(speakerButton(() => root.querySelector(".wx-note").innerText));
  const grid = root.querySelector("#wxgrid");
  let data;
  try { data = await load(); } catch {
    grid.innerHTML = `<p class="muted">${T("The weather could not be loaded (are you offline?). Try again later.", "No se pudo cargar el tiempo (¿sin conexión?). Inténtalo más tarde.")}</p>`; return;
  }
  const PH = await photos().catch(() => []);
  const pic = id => { const l = (PICS[id] || []).map(i => PH.find(p => p.id === i)).filter(Boolean); return l.length ? l[Math.floor(Math.random() * l.length)] : null; };
  const chosen = {}; PLACES.forEach(p => chosen[p.id] = pic(p.id));
  const cards = PLACES.map((p, i) => ({ p, w: data[i] })).filter(x => x.w && x.w.current);
  const draw = () => {
    grid.innerHTML = cards.map(({ p, w }) => {
      const tz = w.timezone, now = new Date(), month = +clock(tz, { month: "numeric" }) - 1;
      const isDay = w.current.is_day === 1, s = season(p.lat, month);
      const next = [1, 2, 3].map(k => `<li><strong>${esc(dayName(w.daily.time[k]))}</strong> ${esc(desc(w.daily.weather_code[k]))}, ${Math.round(w.daily.temperature_2m_min[k])}° to ${Math.round(w.daily.temperature_2m_max[k])}°</li>`).join("");
      const time = clock(tz, { hour: "2-digit", minute: "2-digit" }), date = clock(tz, { weekday: "long", day: "numeric", month: "long" });
      return `<article class="card wx-card" data-theme="${p.theme}" data-dn="${isDay ? "day" : "night"}">
        ${chosen[p.id] ? `<img class="wx-photo" src="${photoSrc(chosen[p.id])}" alt="${esc(txt(chosen[p.id], "name"))}" loading="lazy">` : ""}<div class="wx-card__top"><div><h3>${esc(ES ? p.name_es : p.name)}</h3><p class="wx-time">${esc(time)}</p><p class="muted wx-date">${esc(date)}</p></div><div class="wx-icon">${isDay ? sun : moon}</div></div>
        <p class="wx-dn"><strong>${isDay ? T("It is day time", "Es de día") : T("It is night time", "Es de noche")}</strong></p>
        <p class="wx-temp"><strong>${Math.round(w.current.temperature_2m)}°C</strong> ${esc(desc(w.current.weather_code))}</p>
        <p class="wx-season">${T("Season", "Estación")}: <strong>${esc(seasonName(s))}</strong>${p.hk ? ` <span class="muted">${T("(Hong Kong has mild seasons)", "(Hong Kong tiene estaciones suaves)")}</span>` : ""}</p>
        <h4>${T("Next three days", "Próximos tres días")}</h4><ul class="wx-next">${next}</ul></article>`;
    }).join("");
  };
  draw(); setInterval(draw, 30000);
}
