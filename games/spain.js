/* Game: SPAIN'S RUSSIAN DOLLS - country, comunidad autónoma, province, city. Real flags, explained for a 7-year-old. */
import { T, esc, shuffle, ROOT, award, stars } from "../site/kit.js?v=4";
import { speakerButton, speak, ttsEnabled, stopSpeaking } from "../engine/accessibility.js?v=1";

const stage = document.getElementById("stage");
const F = n => `<img class="flag flag--md" src="${ROOT}flags/${n}.png" alt="">`;

/* the four dolls, from biggest to smallest, for two examples */
const LEVELS = [
  { id: "country", en: "Country", es: "País" }, { id: "comunidad", en: "Comunidad autónoma", es: "Comunidad autónoma" },
  { id: "province", en: "Province", es: "Provincia" }, { id: "city", en: "City", es: "Ciudad" }];
const EXAMPLES = [
  { name: "Vitoria", dolls: [{ lv: 0, name: "Spain", name_es: "España", flag: "es" }, { lv: 1, name: "País Vasco", name_es: "País Vasco", flag: "basque" }, { lv: 2, name: "Álava", name_es: "Álava" }, { lv: 3, name: "Vitoria-Gasteiz", name_es: "Vitoria-Gasteiz", flag: "vitoria" }] },
  { name: "Madrid", dolls: [{ lv: 0, name: "Spain", name_es: "España", flag: "es" }, { lv: 1, name: "Comunidad de Madrid", name_es: "Comunidad de Madrid", flag: "madrid" }, { lv: 2, name: "Province of Madrid", name_es: "Provincia de Madrid" }, { lv: 3, name: "Madrid city", name_es: "Ciudad de Madrid" }] }];
const SLIDES = [
  { flag: "es", en: "Spain is a country. Think of a set of Russian dolls: Spain is the biggest doll.", es: "España es un país. Piensa en unas muñecas rusas: España es la muñeca más grande." },
  { flag: "basque", flag2: "madrid", en: "Inside Spain there are 17 big regions called comunidades autónomas. Two of them are País Vasco (the Basque Country) and the Comunidad de Madrid. Each one has its own flag!", es: "Dentro de España hay 17 grandes regiones llamadas comunidades autónomas. Dos de ellas son el País Vasco y la Comunidad de Madrid. ¡Cada una tiene su bandera!" },
  { en: "Inside a comunidad there are smaller parts called provinces. País Vasco has three: Álava, Bizkaia and Gipuzkoa. The Comunidad de Madrid has only one: Madrid.", es: "Dentro de una comunidad hay partes más pequeñas llamadas provincias. El País Vasco tiene tres: Álava, Bizkaia y Gipuzkoa. La Comunidad de Madrid tiene solo una: Madrid." },
  { flag: "vitoria", en: "Inside a province there are cities and towns. Vitoria-Gasteiz is a city in the province of Álava. It has its own flag too, a red X!", es: "Dentro de una provincia hay ciudades y pueblos. Vitoria-Gasteiz es una ciudad de la provincia de Álava. ¡También tiene su bandera, una X roja!" }];

let slide = 0;
function intro() {
  stopSpeaking();
  const s = SLIDES[slide];
  stage.innerHTML = `<p class="eyebrow eyebrow--dot">${T("Story", "Historia")} ${slide + 1} / ${SLIDES.length}</p>
    <div class="dolls-row">${(s.flag ? F(s.flag) : "") + (s.flag2 ? F(s.flag2) : "")}</div>
    <p class="lede">${esc(T(s.en, s.es))} <span id="ispk"></span></p>
    <p><button class="btn btn--lg" id="nx">${slide + 1 < SLIDES.length ? T("Next", "Siguiente") : T("Let's play!", "¡A jugar!")}</button></p>`;
  document.getElementById("ispk").append(speakerButton(() => T(s.en, s.es)));
  document.getElementById("nx").onclick = () => { if (slide + 1 < SLIDES.length) { slide++; intro(); } else order(0, 0); };
}

/* round 1 and 2: tap the dolls from the biggest to the smallest */
let mistakes = 0;
function order(ex, next) {
  stopSpeaking();
  const E = EXAMPLES[ex], cards = shuffle(E.dolls);
  stage.innerHTML = `<p class="eyebrow eyebrow--dot">${T("Put the dolls in order", "Ordena las muñecas")}: ${esc(E.name)}</p>
    <p class="lede">${T("Tap the BIGGEST doll first, then the next one, down to the smallest.", "Toca primero la muñeca MÁS GRANDE, luego la siguiente, hasta la más pequeña.")} <span id="ospk"></span></p>
    <div class="steps" id="steps">${cards.map(d => `<button class="step doll" type="button" data-lv="${d.lv}">${d.flag ? F(d.flag) : `<span class="doll__noflag"></span>`}<span>${esc(T(d.name, d.name_es))}</span></button>`).join("")}</div>
    <p class="quiz__fb" id="fb" hidden></p>`;
  document.getElementById("ospk").append(speakerButton(() => T("Tap the biggest doll first.", "Toca primero la muñeca más grande.")));
  const fb = document.getElementById("fb");
  stage.querySelectorAll(".doll").forEach(b => b.addEventListener("click", () => {
    const lv = +b.dataset.lv; fb.hidden = false;
    if (lv === next) {
      b.classList.add("is-done"); b.disabled = true; b.insertAdjacentHTML("afterbegin", `<span class="step__n">${next + 1}</span>`);
      fb.innerHTML = `<strong>${esc(T(LEVELS[lv].en, LEVELS[lv].es))}</strong>`; next++;
      if (next === 4) { fb.innerHTML = `<strong>${T("Perfect! ", "¡Perfecto! ")}</strong>${T("Spain, comunidad, province, city.", "España, comunidad, provincia, ciudad.")}<br><button class="btn btn--lg" id="go">${ex === 0 ? T("Now try Madrid", "Ahora prueba con Madrid") : T("Last round", "Última ronda")}</button>`; document.getElementById("go").onclick = () => ex === 0 ? order(1, 0) : which(0); }
    } else { mistakes++; b.classList.add("is-wrong"); setTimeout(() => b.classList.remove("is-wrong"), 700); fb.textContent = T("Nearly! Which doll is bigger? Try another.", "¡Casi! ¿Qué muñeca es más grande? Prueba otra."); }
  }));
}

/* round 3: which doll level is it? */
const QUIZ = [{ n: "Spain", ne: "España", a: 0 }, { n: "País Vasco", ne: "País Vasco", a: 1 }, { n: "Álava", ne: "Álava", a: 2 }, { n: "Vitoria-Gasteiz", ne: "Vitoria-Gasteiz", a: 3 }, { n: "Comunidad de Madrid", ne: "Comunidad de Madrid", a: 1 }, { n: "Bizkaia", ne: "Bizkaia", a: 2 }];
let qs = [];
function which(i) {
  stopSpeaking();
  if (i === 0) qs = shuffle(QUIZ);
  if (i >= qs.length) return end();
  const q = qs[i];
  stage.innerHTML = `<p class="eyebrow eyebrow--dot">${T("Which doll is it?", "¿Qué muñeca es?")} ${i + 1} / ${qs.length}</p>
    <p class="quiz__q"><span>${esc(T(q.n, q.ne))}</span></p>
    <div class="quiz__opts">${LEVELS.map((l, k) => `<button class="opt" type="button" data-k="${k}">${esc(T(l.en, l.es))}</button>`).join("")}</div><p class="quiz__fb" id="fb" hidden></p>`;
  const fb = document.getElementById("fb");
  stage.querySelectorAll(".opt").forEach(b => b.addEventListener("click", () => {
    fb.hidden = false;
    if (+b.dataset.k === q.a) { b.classList.add("is-right"); stage.querySelectorAll(".opt").forEach(x => x.disabled = true); fb.innerHTML = `<strong>${T("Yes!", "¡Sí!")}</strong> <button class="btn" id="nx">${T("Next", "Siguiente")}</button>`; document.getElementById("nx").onclick = () => which(i + 1); document.getElementById("nx").focus(); }
    else { mistakes++; b.classList.add("is-wrong"); b.disabled = true; fb.textContent = T("Not that one. Think: country, comunidad, province, city.", "Esa no. Piensa: país, comunidad, provincia, ciudad."); }
  }));
}
function end() {
  const s = mistakes <= 1 ? 3 : mistakes <= 5 ? 2 : 1; award("spain", s);
  stage.innerHTML = `<h2>${T("You know how Spain is organised!", "¡Ya sabes cómo se organiza España!")}</h2><p>${stars(s)}</p>
    <div class="dolls-row">${F("es")}${F("basque")}${F("madrid")}${F("vitoria")}</div>
    <p><button class="btn btn--lg" id="again">${T("Play again", "Jugar otra vez")}</button></p>`;
  document.getElementById("again").onclick = () => { slide = 0; mistakes = 0; intro(); };
}
intro();
