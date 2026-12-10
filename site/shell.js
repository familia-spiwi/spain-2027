/* Spain 2027 - shared page shell: skip link, header, footer, then the engine.
   Every page loads this one file with <script type="module">. */
const ROOT = new URL("../", import.meta.url).href;
const V = "?v=1";

const NAV = [
  ["home", "", "Home", "Inicio"],
  ["plan", "plan/", "Trip plan", "El viaje"],
  ["learn", "learn/", "Learn", "Aprende"],
  ["culture", "customs/", "Culture", "Cultura"],
  ["places", "places/", "Places", "Lugares"],
  ["games", "games/", "Games", "Juegos"],
  ["quizzes", "quizzes/", "Quizzes", "Preguntas"],
];

const MARK = `<svg viewBox="0 0 64 64" aria-hidden="true">
  <circle cx="32" cy="32" r="27" fill="none" stroke="currentColor" stroke-width="1.5" opacity=".28"/>
  <circle cx="32" cy="32" r="19" fill="none" stroke="currentColor" stroke-width="1.5" opacity=".18"/>
  <g stroke="currentColor" stroke-width="1.5" opacity=".45"><path d="M32 2v7M32 55v7M2 32h7M55 32h7"/></g>
  <path d="M32 32 A27 27 0 0 1 53 21" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round"/>
  <circle cx="45" cy="22" r="5" fill="var(--signal)"/><circle cx="32" cy="32" r="2.5" fill="currentColor"/></svg>`;

/* "All sections": one clear list of every part of the site, in plain words */
const MAP = [
  [["Plan the trip", "Planificar el viaje"], [["#money", "Currency exchange", "Cambio de moneda", "Live NZ dollar, HK dollar and euro rates, with a calculator", "Tipos de cambio en directo del dólar neozelandés, el de Hong Kong y el euro, con calculadora"], ["plan/", "Trip plan", "El viaje", "Flights, buses, taxis, trains and the timeline", "Vuelos, autobuses, taxis, trenes y la línea del tiempo"], ["plan/booking/", "Pending to book", "Pendiente de reservar", "Hotels (ranked your way), Madrid to Vitoria", "Hoteles (ordenados a tu manera), Madrid a Vitoria"], ["plan/hk-stay/", "Where to stay in Hong Kong", "Dónde dormir en Hong Kong", "Neighbourhoods first, then hotels: adjustable scores, maps, hospitals, transport and a decision dashboard", "Primero los barrios y luego los hoteles: puntuaciones ajustables, mapas, hospitales, transporte y panel de decisión"], ["plan/things/", "Hong Kong things to do", "Qué hacer en Hong Kong", "Free first, rainy-day and hot-day plans", "Primero lo gratis, planes para lluvia y calor"], ["plan/food/", "Where to eat", "Dónde comer", "Cheap, clean food ranked by the AIs", "Comida barata y limpia ordenada por las IA"], ["plan/maps/", "Maps", "Mapas", "Every place on one map, and the old map of Hong Kong", "Todos los sitios en un mapa y el mapa antiguo de Hong Kong"], ["plan/ontrip/", "Whilst on the trip", "Durante el viaje", "Money, help near me, tick off places", "Dinero, ayuda cerca, marcar sitios"], ["plan/safety/", "Safety and hospitals", "Seguridad y hospitales", "Emergency numbers and what to be careful with", "Teléfonos de emergencia y qué cuidar"], ["places/disneyland/", "Hong Kong Disneyland", "Disneyland Hong Kong", "Plan the day, deals, what to take, Leo’s movie list and a map game", "Plan del día, ofertas, qué llevar, lista de películas de Leo y un juego del mapa"], ["plan/insurance/", "Travel insurance", "Seguro de viaje", "What we are insured for, who to call, and a game for kids", "Qué cubre el seguro, a quién llamar y un juego para niños"]]],
  [["Learn", "Aprender"], [["learn/", "Learn cards", "Tarjetas", "Cards about our places, airports, airlines and history", "Tarjetas de nuestros sitios, aeropuertos, aerolíneas e historia"], ["customs/", "Hong Kong customs and manners", "Costumbres y modales en Hong Kong", "What is polite, what is rude, paying and tipping", "Qué es educado, qué no, pagar y propinas"], ["places/", "Places, photos and science simulations", "Lugares, fotos y simulaciones de ciencias", "Each place has photos, a challenge and science simulations with sliders", "Cada lugar tiene fotos, un reto y simulaciones de ciencias con barras"], ["quizzes/", "Quizzes", "Cuestionarios", "Quizzes in levels, with a boss", "Cuestionarios por niveles, con un jefe"]]],
  [["Play", "Jugar"], [["games/", "Video games", "Videojuegos", "Twelve games, including the flight simulator and the Manners Café", "Doce juegos, con el simulador de vuelo y el Café de los buenos modales"]]],
  [["About", "Sobre esta web"], [["about/", "About this project", "Sobre este proyecto", "How it works, your progress and reset", "Cómo funciona, tu progreso y reiniciar"], ["credits/", "Photo credits", "Créditos de fotos", "Who took every photo", "Quién hizo cada foto"]]],
];
const L2 = ((localStorage.getItem("dl-lang") || "en") === "es");
function openAll() {
  let d = document.getElementById("allsec-dlg"); if (d) d.remove(); d = document.createElement("dialog"); d.id = "allsec-dlg"; d.className = "lightbox qdlg allsec";
  d.innerHTML = `<h2>${L2 ? "Todo lo que hay en la web" : "Everything on this website"}</h2><div class="allsec__grid">${MAP.map(([[a, b], items]) => `<section><h3>${L2 ? b : a}</h3><ul>${items.map(([p, en, es, de, dees]) => `<li><a href="${p[0] === "#" ? p : ROOT + p}"${p === "#money" ? " data-money" : ""}><strong>${L2 ? es : en}</strong><span>${L2 ? dees : de}</span></a></li>`).join("")}</ul></section>`).join("")}</div><p><button class="btn" type="button" data-close>${L2 ? "Cerrar" : "Close"}</button></p>`;
  document.body.appendChild(d); d.addEventListener("click", e => { if (e.target === d || e.target.closest("[data-close]")) d.close(); }); d.addEventListener("close", () => d.remove()); d.showModal();
}
function openMoney() {
  let d = document.getElementById("money-dlg"); if (d) d.remove(); d = document.createElement("dialog"); d.id = "money-dlg"; d.className = "lightbox qdlg";
  d.innerHTML = `<div id="mroot" class="block"></div><p><button class="btn btn--ghost" type="button" data-close>${L2 ? "Cerrar" : "Close"}</button></p>`;
  document.body.appendChild(d); d.addEventListener("click", e => { if (e.target === d || e.target.closest("[data-close]")) d.close(); }); d.addEventListener("close", () => d.remove()); d.showModal();
  import("./money.js?v=3").then(m => m.renderMoney(d.querySelector("#mroot")));
}
window.openMoney = openMoney;
document.addEventListener("click", e => { if (e.target.closest("#allsec, [data-allsec]")) openAll(); const m = e.target.closest("#moneybtn, [data-money]"); if (m) { e.preventDefault(); const a = document.getElementById("allsec-dlg"); if (a) a.close(); openMoney(); } });

const here = document.body.dataset.nav || "";
const links = NAV.map(([id, path, en, es]) =>
  `<a class="site-nav__link" href="${ROOT}${path}"${id === here ? ' aria-current="page"' : ""}>
     <span data-lang="en">${en}</span><span data-lang="es" hidden>${es}</span></a>`).join("");

document.body.insertAdjacentHTML("afterbegin", `
<a class="skip-link" href="#main" data-lang="en">Skip to content</a>
<a class="skip-link" href="#main" data-lang="es" hidden>Ir al contenido</a>
<header class="site-head">
  <div class="shell site-head__inner">
    <a class="wordmark" href="${ROOT}">${MARK}<span class="wordmark__text">Spain&nbsp;and&nbsp;HK&nbsp;2027</span></a>
    <nav class="site-nav" aria-label="Main">${links}<button class="site-nav__link site-nav__money" type="button" id="moneybtn" aria-haspopup="dialog"><span aria-hidden="true">💱</span> <span data-lang="en">Currency</span><span data-lang="es" hidden>Cambio</span></button><button class="site-nav__link site-nav__all" type="button" id="allsec" aria-haspopup="dialog"><span data-lang="en">All sections</span><span data-lang="es" hidden>Todo</span></button></nav>
  </div>
</header>`);

document.body.insertAdjacentHTML("beforeend", `
<footer class="site-foot">
  <div class="shell site-foot__inner">
    <span data-lang="en">Spain 2027 – a family trip planner. Private: please don't share the link. <a href="${ROOT}credits/">Photo credits</a></span>
    <span data-lang="es" hidden>España 2027 – el planificador del viaje en familia. Privado: por favor, no compartas el enlace. <a href="${ROOT}credits/">Créditos de las fotos</a></span>
    <span data-lang="en">Your settings stay on this device. Read-aloud text never leaves it; the only outside requests are the one-time voice download from Hugging Face the weather lookup from Open-Meteo (only the coordinates of our five places) and the exchange rates from open.er-api.com.</span>
    <span data-lang="en">This website keeps growing: new information, games and quizzes are added as we plan the trip (hotels and more). <a href="${ROOT}about/">About this project</a></span>
    <span data-lang="es" hidden>Esta web sigue creciendo: añadimos información, juegos y cuestionarios a medida que planificamos el viaje (hoteles y más). <a href="${ROOT}about/">Sobre este proyecto</a></span>
    <span data-lang="es" hidden>Tus ajustes se quedan en este dispositivo. El texto de la lectura en voz alta nunca sale de él; lo único que se pide fuera es la descarga de la voz, una sola vez, desde Hugging Face, el tiempo, desde Open-Meteo (solo las coordenadas de nuestros cinco sitios) y los tipos de cambio, desde open.er-api.com.</span>
  </div>
</footer>`);

/* on phones and small tablets the top bar slides away while scrolling down (more room to read) and returns when scrolling up or at the top */
{ const head = document.querySelector(".site-head"), small = matchMedia("(max-width: 900px)"); let last = scrollY, tick = false;
  const upd = () => { tick = false; const y = scrollY, d = y - last;
    if (!small.matches || y < 80 || head.contains(document.activeElement) || document.querySelector("dialog[open]")) head.classList.remove("is-away");
    else if (d > 6) head.classList.add("is-away"); else if (d < -6) head.classList.remove("is-away");
    if (Math.abs(d) > 6) last = y; };
  addEventListener("scroll", () => { if (!tick) { tick = true; setTimeout(upd, 60); } }, { passive: true });
  small.addEventListener?.("change", upd); }
/* a friendly note on the main pages: the site is still growing */
{ const p = location.pathname, isIndex = /\/$|index\.html$/.test(p) && !/\/credits\/|\/about\//.test(p);
  const main = document.querySelector("main .shell");
  if (isIndex && main) main.insertAdjacentHTML("afterbegin", `<aside class="growing" role="note"><span data-lang="en"><strong>Work in progress.</strong> New information, games and quizzes are added as we plan the trip. Hotels are still being compared. Travel insurance is bought.</span><span data-lang="es" hidden><strong>En construcción.</strong> Añadimos información, juegos y cuestionarios a medida que planificamos el viaje. Todavía estamos comparando hoteles. El seguro de viaje ya está contratado.</span></aside>`); }
/* i18n first (wires the flags + shows the right language), then the comfort panel */
await import(`../engine/i18n.js${V}`);
await import(`../engine/accessibility.js?v=3`);
await import(`./kit.js?v=15`);
import(`./motion.js?v=4`).catch(() => {});
import(`./readaloud.js?v=2`).catch(() => {});
import(`./decorate.js?v=2`).catch(() => {});
import(`./links.js?v=1`).catch(() => {});
document.dispatchEvent(new Event("shell-ready"));
