/* Spain 2027 - shared page shell: skip link, header, footer, then the engine.
   Every page loads this one file with <script type="module">. */
const ROOT = new URL("../", import.meta.url).href;
const V = "?v=1";

const NAV = [
  ["home", "", "Home", "Inicio"],
  ["plan", "plan/", "Trip plan", "El viaje"],
  ["learn", "learn/", "Learn", "Aprende"],
  ["places", "places/", "Places", "Lugares"],
  ["games", "games/", "Games", "Juegos"],
  ["lab", "lab/", "Lab", "Laboratorio"],
  ["quizzes", "quizzes/", "Quizzes", "Preguntas"],
];

const MARK = `<svg viewBox="0 0 64 64" aria-hidden="true">
  <circle cx="32" cy="32" r="27" fill="none" stroke="currentColor" stroke-width="1.5" opacity=".28"/>
  <circle cx="32" cy="32" r="19" fill="none" stroke="currentColor" stroke-width="1.5" opacity=".18"/>
  <g stroke="currentColor" stroke-width="1.5" opacity=".45"><path d="M32 2v7M32 55v7M2 32h7M55 32h7"/></g>
  <path d="M32 32 A27 27 0 0 1 53 21" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round"/>
  <circle cx="45" cy="22" r="5" fill="var(--signal)"/><circle cx="32" cy="32" r="2.5" fill="currentColor"/></svg>`;

const here = document.body.dataset.nav || "";
const links = NAV.map(([id, path, en, es]) =>
  `<a class="site-nav__link" href="${ROOT}${path}"${id === here ? ' aria-current="page"' : ""}>
     <span data-lang="en">${en}</span><span data-lang="es" hidden>${es}</span></a>`).join("");

document.body.insertAdjacentHTML("afterbegin", `
<a class="skip-link" href="#main" data-lang="en">Skip to content</a>
<a class="skip-link" href="#main" data-lang="es" hidden>Ir al contenido</a>
<header class="site-head">
  <div class="shell site-head__inner">
    <a class="wordmark" href="${ROOT}">${MARK}<span class="wordmark__text">Spain&nbsp;2027</span></a>
    <nav class="site-nav" aria-label="Main">${links}</nav>
  </div>
</header>`);

document.body.insertAdjacentHTML("beforeend", `
<footer class="site-foot">
  <div class="shell site-foot__inner">
    <span data-lang="en">Spain 2027 – a family trip planner. Private: please don't share the link. <a href="${ROOT}credits/">Photo credits</a></span>
    <span data-lang="es" hidden>España 2027 – el planificador del viaje en familia. Privado: por favor, no compartas el enlace. <a href="${ROOT}credits/">Créditos de las fotos</a></span>
    <span data-lang="en">Your settings stay on this device. Read-aloud text never leaves it; the only outside requests are the one-time voice download from Hugging Face the weather lookup from Open-Meteo (only the coordinates of our five places) and the exchange rates from open.er-api.com.</span>
    <span data-lang="en">This website keeps growing: new information, games and quizzes are added as we plan the trip (hotels, insurance and more). <a href="${ROOT}about/">About this project</a></span>
    <span data-lang="es" hidden>Esta web sigue creciendo: añadimos información, juegos y cuestionarios a medida que planificamos el viaje (hoteles, seguro y más). <a href="${ROOT}about/">Sobre este proyecto</a></span>
    <span data-lang="es" hidden>Tus ajustes se quedan en este dispositivo. El texto de la lectura en voz alta nunca sale de él; lo único que se pide fuera es la descarga de la voz, una sola vez, desde Hugging Face, el tiempo, desde Open-Meteo (solo las coordenadas de nuestros cinco sitios) y los tipos de cambio, desde open.er-api.com.</span>
  </div>
</footer>`);

/* a friendly note on the main pages: the site is still growing */
{ const p = location.pathname, isIndex = /\/$|index\.html$/.test(p) && !/\/credits\/|\/about\//.test(p);
  const main = document.querySelector("main .shell");
  if (isIndex && main) main.insertAdjacentHTML("afterbegin", `<aside class="growing" role="note"><span data-lang="en"><strong>Work in progress.</strong> New information, games and quizzes are added as we plan the trip. Hotels are still being compared, and insurance details will come next.</span><span data-lang="es" hidden><strong>En construcción.</strong> Añadimos información, juegos y cuestionarios a medida que planificamos el viaje. Todavía estamos comparando hoteles y después llegarán los detalles del seguro.</span></aside>`); }
/* i18n first (wires the flags + shows the right language), then the comfort panel */
await import(`../engine/i18n.js${V}`);
await import(`../engine/accessibility.js${V}`);
await import(`./kit.js?v=13`);
import(`./motion.js?v=4`).catch(() => {});
document.dispatchEvent(new Event("shell-ready"));
