/* Game type 5: WORD BUILDER - build a Spanish word from letter tiles, and hear it. */
import { T, es, txt, esc, shuffle, photos, play, photoSrc, award, stars } from "../site/kit.js?v=6";
import { speakerButton, speak, ttsEnabled, stopSpeaking } from "../engine/accessibility.js?v=1";

const P = await photos(), D = await play();
const stage = document.getElementById("stage");
let round = 0, score = 0, list = [];

function start() { list = [...D.words].sort((a, b) => a.word.length - b.word.length).filter((_, i) => i % 1 === 0).slice(0, 8); round = 0; score = 0; next(); }
function next() {
  stopSpeaking();
  if (round >= list.length) return end();
  const w = list[round], p = P.find(x => x.id === w.photo), letters = [...w.word.toUpperCase()];
  let tiles = shuffle(letters.map((ch, i) => ({ ch, i }))); while (letters.length > 2 && tiles.every((t, k) => t.i === k)) tiles = shuffle(tiles);
  let built = [], used = new Set(), tries = 0;
  stage.innerHTML = `<p class="eyebrow eyebrow--dot">${T("Word", "Palabra")} ${round + 1} / ${list.length} · ${T("Stars", "Estrellas")}: ${score}</p>
    <div class="word-pic"><img src="${photoSrc(p)}" alt="${esc(txt(p, "name"))}"></div>
    <p class="lede">${T("Build the Spanish word for this. It means", "Forma la palabra en español. En inglés significa")} <strong>${esc(w.en)}</strong>. <span id="wspk"></span></p>
    <div class="word-slots" id="slots">${letters.map(() => `<span class="slot"></span>`).join("")}</div>
    <div class="word-tiles" id="tiles">${tiles.map(t => `<button type="button" class="ltile" data-i="${t.i}">${esc(t.ch)}</button>`).join("")}</div>
    <p class="cluster"><button class="btn btn--ghost" id="undo" type="button">${T("Undo", "Deshacer")}</button><button class="btn btn--ghost" id="hear" type="button">${T("Say it", "Decirlo")}</button></p>
    <p class="quiz__fb" id="fb" hidden></p>`;
  document.getElementById("wspk").append(speakerButton(() => T("Build the Spanish word for ", "Forma la palabra en español para ") + w.en));
  const slots = [...document.querySelectorAll(".slot")], fb = document.getElementById("fb");
  const sayWord = () => speak(w.word, "es");
  document.getElementById("hear").onclick = sayWord;
  const redraw = () => { slots.forEach((s, k) => { s.textContent = built[k] ? built[k].ch : ""; s.classList.toggle("is-full", !!built[k]); }); document.querySelectorAll(".ltile").forEach(b => b.disabled = used.has(+b.dataset.i)); };
  document.getElementById("undo").onclick = () => { const t = built.pop(); if (t) used.delete(t.i); redraw(); };
  document.getElementById("tiles").addEventListener("click", ev => {
    const b = ev.target.closest(".ltile"); if (!b || b.disabled) return;
    const t = tiles.find(x => x.i === +b.dataset.i); built.push(t); used.add(t.i); redraw();
    if (built.length === letters.length) {
      if (built.map(x => x.ch).join("") === letters.join("")) {
        if (tries === 0) score++;
        fb.hidden = false; fb.innerHTML = `<strong>${esc(w.word)}!</strong> ${esc(w.en)}.<br><button class="btn" id="nx">${T("Next word", "Siguiente palabra")}</button>`;
        sayWord(); document.querySelectorAll(".ltile").forEach(x => x.disabled = true);
        const nx = document.getElementById("nx"); nx.focus(); nx.onclick = () => { round++; next(); };
      } else { tries++; fb.hidden = false; fb.textContent = T("Nearly! Press Undo and try again.", "¡Casi! Pulsa Deshacer e inténtalo otra vez."); }
    }
  });
}
function end() {
  const s = score >= list.length - 1 ? 3 : score >= Math.ceil(list.length / 2) ? 2 : 1; award("words", s);
  stage.innerHTML = `<h2>${T("Word wizard!", "¡Mago de las palabras!")}</h2><p>${stars(s)}</p><p>${T(`${score} words on the first try.`, `${score} palabras a la primera.`)}</p>
    <p><button class="btn btn--lg" id="again">${T("Play again", "Jugar otra vez")}</button></p>`;
  document.getElementById("again").onclick = start;
}
start();
