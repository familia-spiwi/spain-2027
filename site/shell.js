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
    <span data-lang="en">Your settings stay on this device. Read-aloud text never leaves it; the only outside request is the one-time voice download from Hugging Face.</span>
    <span data-lang="es" hidden>Tus ajustes se quedan en este dispositivo. El texto de la lectura en voz alta nunca sale de él; lo único que se pide fuera es la descarga de la voz, una sola vez, desde Hugging Face.</span>
  </div>
</footer>`);

/* i18n first (wires the flags + shows the right language), then the comfort panel */
await import(`../engine/i18n.js${V}`);
await import(`../engine/accessibility.js${V}`);
await import(`./kit.js?v=1`);
document.dispatchEvent(new Event("shell-ready"));
