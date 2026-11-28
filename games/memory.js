/* Game type 1: MEMORY MATCH - flip cards to pair each photo with its name. */
import { T, es, txt, esc, shuffle, photos, play, photoSrc, award, stars } from "../site/kit.js?v=3";
import { speakerButton, speak, ttsEnabled, stopSpeaking } from "../engine/accessibility.js?v=1";

const P = await photos(), D = await play();
const byId = id => P.find(p => p.id === id);
const stage = document.getElementById("stage");
let lvl = 0;

function start() {
  stopSpeaking();
  const ids = D.memory.levels[lvl];
  const cards = shuffle(ids.flatMap(id => [{ id, kind: "photo" }, { id, kind: "name" }]));
  let open = [], moves = 0, matched = 0, lock = false;
  const cols = cards.length <= 6 ? 3 : 4;
  stage.innerHTML = `<p class="eyebrow eyebrow--dot">${T("Level", "Nivel")} ${lvl + 1} / ${D.memory.levels.length}</p>
    <p class="lede">${T("Flip two cards. Match each photo with its name!", "Da la vuelta a dos cartas. ¡Une cada foto con su nombre!")} <span id="mspk"></span></p>
    <p class="game__hud"><span id="moves">${T("Moves", "Movimientos")}: 0</span></p>
    <div class="mem-grid" style="--cols:${cols}" id="grid">${cards.map((c, i) => {
      const p = byId(c.id);
      return `<button class="mem-card" type="button" data-i="${i}" aria-label="${T("Card", "Carta")} ${i + 1}">
        <span class="mem-card__inner"><span class="mem-card__back"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M12 3l2 6 6 3-6 3-2 6-2-6-6-3 6-3z" fill="currentColor"/></svg></span>
        <span class="mem-card__face">${c.kind === "photo" ? `<img src="${photoSrc(p)}" alt="">` : `<span class="mem-card__name">${esc(txt(p, "name"))}</span>`}</span></span></button>`;
    }).join("")}</div><p class="quiz__fb" id="fb" hidden></p>`;
  document.getElementById("mspk").append(speakerButton(() => T("Flip two cards. Match each photo with its name!", "Da la vuelta a dos cartas. Une cada foto con su nombre.")));
  const grid = document.getElementById("grid"), fb = document.getElementById("fb");
  grid.addEventListener("click", ev => {
    const b = ev.target.closest(".mem-card"); if (!b || lock || b.classList.contains("is-open") || b.classList.contains("is-done")) return;
    b.classList.add("is-open"); open.push(b);
    if (open.length === 2) {
      moves++; document.getElementById("moves").textContent = `${T("Moves", "Movimientos")}: ${moves}`;
      const [a, c] = open, ca = cards[+a.dataset.i], cc = cards[+c.dataset.i];
      if (ca.id === cc.id) {
        a.classList.add("is-done"); c.classList.add("is-done"); open = []; matched++;
        const p = byId(ca.id); fb.hidden = false; fb.textContent = `${txt(p, "name")}. ${txt(p, "caption")}`;
        if (ttsEnabled()) speak(txt(p, "name") + ". " + txt(p, "caption"));
        if (matched === ids.length) finish(moves, ids.length);
      } else { lock = true; setTimeout(() => { a.classList.remove("is-open"); c.classList.remove("is-open"); open = []; lock = false; }, 1300); }
    }
  });
}
function finish(moves, pairs) {
  const s = moves <= pairs + 2 ? 3 : moves <= pairs * 2 ? 2 : 1;
  award("memory", s);
  const last = lvl === D.memory.levels.length - 1;
  document.getElementById("fb").innerHTML = `<strong>${T("You matched them all!", "¡Las has unido todas!")}</strong> ${stars(s)} ${T(`in ${moves} moves.`, `en ${moves} movimientos.`)}<br>
    <button class="btn btn--lg" id="nx">${last ? T("Play again from level 1", "Jugar otra vez desde el nivel 1") : T("Next level", "Siguiente nivel")}</button>`;
  document.getElementById("nx").onclick = () => { lvl = last ? 0 : lvl + 1; start(); };
  document.getElementById("nx").focus();
}
start();
