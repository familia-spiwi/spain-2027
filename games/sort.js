/* Game type 4: SORT THE BASKETS - drag (or tap) each card into the right basket. */
import { T, txt, esc, shuffle, photos, play, photoSrc, award, stars } from "../site/kit.js?v=5";
import { speakerButton, speak, ttsEnabled, stopSpeaking } from "../engine/accessibility.js?v=1";

const P = await photos(), D = await play();
const stage = document.getElementById("stage");
let lvl = 0;

function start() {
  stopSpeaking();
  const L = D.sort[lvl], items = shuffle(L.items);
  let i = 0, right = 0, wrong = 0;
  stage.innerHTML = `<p class="eyebrow eyebrow--dot">${T("Level", "Nivel")} ${lvl + 1} / ${D.sort.length} · ${esc(txt(L, "title"))}</p>
    <p class="lede">${esc(txt(L, "help"))} <span id="kspk"></span></p>
    <div class="sort-card-wrap"><div class="sort-card" id="card" tabindex="0"></div></div>
    <div class="baskets" style="--n:${L.baskets.length}" id="baskets">${L.baskets.map(b => `<button class="basket" type="button" data-id="${b.id}" data-theme="${b.theme}"><strong>${esc(txt(b, "name"))}</strong></button>`).join("")}</div>
    <p class="quiz__fb" id="fb" hidden></p>`;
  document.getElementById("kspk").append(speakerButton(() => txt(L, "help")));
  const card = document.getElementById("card"), fb = document.getElementById("fb"), baskets = document.getElementById("baskets");
  const show = () => {
    const it = items[i], p = P.find(x => x.id === it.photo);
    card.style.transform = ""; card.dataset.cat = it.cat;
    card.innerHTML = `<img src="${photoSrc(p)}" alt=""><span class="sort-card__name">${esc(txt(p, "name"))}</span>`;
    card.setAttribute("aria-label", txt(p, "name"));
    if (ttsEnabled()) speak(txt(p, "name"));
  };
  const place = id => {
    const it = items[i], p = P.find(x => x.id === it.photo); fb.hidden = false;
    if (id === it.cat) {
      right++; fb.textContent = `${T("Yes!", "¡Sí!")} ${txt(p, "name")}. ${txt(p, "caption")}`; i++;
      if (i >= items.length) return finish(right, wrong); show();
    } else { wrong++; fb.textContent = T("Not that basket. Try another!", "Esa cesta no. ¡Prueba otra!"); }
  };
  baskets.addEventListener("click", e => { const b = e.target.closest(".basket"); if (b) place(b.dataset.id); });
  /* drag the card with a finger or mouse; letting go over a basket drops it in */
  let drag = null;
  card.addEventListener("pointerdown", e => { drag = { x: e.clientX, y: e.clientY }; card.setPointerCapture(e.pointerId); card.classList.add("is-drag"); });
  card.addEventListener("pointermove", e => { if (drag) card.style.transform = `translate(${e.clientX - drag.x}px, ${e.clientY - drag.y}px)`; });
  card.addEventListener("pointerup", e => {
    if (!drag) return; drag = null; card.classList.remove("is-drag");
    const el = document.elementsFromPoint(e.clientX, e.clientY).find(n => n.classList && n.classList.contains("basket"));
    card.style.transform = ""; if (el) place(el.dataset.id);
  });
  show();
}
function finish(right, wrong) {
  const s = wrong === 0 ? 3 : wrong <= 3 ? 2 : 1; award("sort", s);
  const last = lvl === D.sort.length - 1;
  stage.innerHTML = `<h2>${T("All sorted!", "¡Todo clasificado!")}</h2><p>${stars(s)}</p>
    <p><button class="btn btn--lg" id="nx">${last ? T("Play level 1 again", "Jugar el nivel 1 otra vez") : T("Next level", "Siguiente nivel")}</button></p>`;
  document.getElementById("nx").onclick = () => { lvl = last ? 0 : lvl + 1; start(); };
}
start();
