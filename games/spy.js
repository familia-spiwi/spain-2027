/* Game type 3: I SPY - read the riddle, then find the matching photo in the grid. */
import { T, txt, esc, shuffle, pick, photos, play, photoSrc, award, stars } from "../site/kit.js?v=7";
import { speakerButton, speak, ttsEnabled, stopSpeaking } from "../engine/accessibility.js?v=1";

const P = await photos(), D = await play();
const stage = document.getElementById("stage");
const ROUNDS = 6;
let round = 0, score = 0, set = [];

function start() { set = pick(D.spy, ROUNDS); round = 0; score = 0; next(); }
function next() {
  stopSpeaking();
  if (round >= set.length) return end();
  const t = set[round], target = P.find(p => p.id === t.photo);
  const pool = shuffle(P.filter(p => D.spyPool.includes(p.id) && p.id !== t.photo)).slice(0, 5);
  const grid = shuffle([target, ...pool]);
  const clue = txt(t, "clue");
  stage.innerHTML = `<p class="eyebrow eyebrow--dot">${T("Riddle", "Adivinanza")} ${round + 1} / ${set.length} · ${T("Stars", "Estrellas")}: ${score}</p>
    <p class="spy-clue"><span>${T("I spy with my little eye…", "Veo, veo… ")} ${esc(clue)}</span><span id="sspk"></span></p>
    <div class="spy-grid" id="grid">${grid.map(p => `<button class="spy-pic" type="button" data-id="${p.id}"><img src="${photoSrc(p)}" alt="${esc(txt(p, "name"))}"></button>`).join("")}</div>
    <p class="quiz__fb" id="fb" hidden></p><p><button class="btn btn--ghost" id="hint" type="button">${T("Give me a hint", "Dame una pista")}</button></p>`;
  document.getElementById("sspk").append(speakerButton(() => T("I spy with my little eye… ", "Veo, veo… ") + clue));
  const fb = document.getElementById("fb"); let tries = 0, hinted = false;
  document.getElementById("hint").onclick = () => { hinted = true; const wrong = [...document.querySelectorAll(".spy-pic")].filter(b => b.dataset.id !== t.photo && !b.disabled); wrong.slice(0, 3).forEach(b => { b.disabled = true; b.classList.add("is-gone"); }); };
  document.getElementById("grid").addEventListener("click", ev => {
    const b = ev.target.closest(".spy-pic"); if (!b || b.disabled) return;
    if (b.dataset.id === t.photo) {
      b.classList.add("is-right"); if (tries === 0 && !hinted) score++;
      document.querySelectorAll(".spy-pic").forEach(x => x.disabled = true);
      fb.hidden = false; fb.innerHTML = `<strong>${T("Found it!", "¡Lo encontraste!")}</strong> ${esc(txt(target, "name"))}. ${esc(txt(target, "caption"))}<br><button class="btn" id="nx">${T("Next riddle", "Siguiente adivinanza")}</button>`;
      if (ttsEnabled()) speak(txt(target, "name") + ". " + txt(target, "caption"));
      const nx = document.getElementById("nx"); nx.focus(); nx.onclick = () => { round++; next(); };
    } else { tries++; b.disabled = true; b.classList.add("is-wrong"); fb.hidden = false; fb.textContent = T("Not that one. Look again!", "Ese no. ¡Mira otra vez!"); }
  });
}
function end() {
  const s = score >= ROUNDS - 1 ? 3 : score >= Math.ceil(ROUNDS / 2) ? 2 : 1; award("spy", s);
  stage.innerHTML = `<h2>${T("Super spotter!", "¡Supervigía!")}</h2><p>${stars(s)}</p><p>${T(`You found ${score} of ${ROUNDS} on the first try.`, `Encontraste ${score} de ${ROUNDS} a la primera.`)}</p>
    <p><button class="btn btn--lg" id="again">${T("Play again", "Jugar otra vez")}</button></p>`;
  document.getElementById("again").onclick = start;
}
start();
