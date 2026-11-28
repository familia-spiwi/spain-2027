/* Game type 2: PHOTO PUZZLE - tap two pieces to swap them until the real photo appears. */
import { T, txt, esc, shuffle, photos, play, photoSrc, award, stars } from "../site/kit.js?v=6";
import { speakerButton, stopSpeaking } from "../engine/accessibility.js?v=1";

const P = await photos(), D = await play();
const stage = document.getElementById("stage");
const LEVELS = [{ c: 2, r: 2 }, { c: 3, r: 2 }, { c: 3, r: 3 }, { c: 4, r: 3 }];
let lvl = 0, round = 0;

/* crop any photo to 3:2 so the pieces always line up */
function crop(src) {
  return new Promise(res => { const im = new Image(); im.onload = () => {
    const W = 900, H = 600, c = document.createElement("canvas"); c.width = W; c.height = H;
    const k = Math.max(W / im.width, H / im.height), w = im.width * k, h = im.height * k;
    c.getContext("2d").drawImage(im, (W - w) / 2, (H - h) / 2, w, h); res(c.toDataURL("image/jpeg", 0.85)); }; im.src = src; });
}
async function start() {
  stopSpeaking();
  const { c, r } = LEVELS[lvl], id = D.jigsaw[(round + lvl) % D.jigsaw.length], p = P.find(x => x.id === id);
  const url = await crop(photoSrc(p));
  let order = shuffle([...Array(c * r).keys()]);
  while (order.every((v, i) => v === i)) order = shuffle(order);
  let sel = -1, moves = 0;
  stage.innerHTML = `<p class="eyebrow eyebrow--dot">${T("Level", "Nivel")} ${lvl + 1} / ${LEVELS.length} · ${esc(txt(p, "name"))}</p>
    <p class="lede">${T("Tap one piece, then another, to swap them. Build the photo!", "Toca una pieza y luego otra para cambiarlas. ¡Construye la foto!")} <span id="jspk"></span></p>
    <div class="jig-wrap"><div class="jig" id="jig" style="--c:${c};--r:${r}" role="group" aria-label="${T("Puzzle", "Puzle")}"></div>
    <div class="jig-ref"><img src="${url}" alt="${esc(txt(p, "name"))}"><small>${T("Look at me!", "¡Mírame!")}</small></div></div>
    <p class="quiz__fb" id="fb" hidden></p>`;
  document.getElementById("jspk").append(speakerButton(() => T("Tap one piece, then another, to swap them.", "Toca una pieza y luego otra para cambiarlas.")));
  const jig = document.getElementById("jig");
  const draw = () => { jig.innerHTML = order.map((v, i) => `<button type="button" class="jig-piece ${i === sel ? "is-sel" : ""} ${v === i ? "is-ok" : ""}" data-i="${i}" data-v="${v}" aria-label="${T("Piece", "Pieza")} ${i + 1}"
      style="background-image:url(${url});background-size:${c * 100}% ${r * 100}%;background-position:${c > 1 ? (v % c) / (c - 1) * 100 : 0}% ${r > 1 ? Math.floor(v / c) / (r - 1) * 100 : 0}%"></button>`).join(""); };
  draw();
  jig.addEventListener("click", ev => {
    const b = ev.target.closest(".jig-piece"); if (!b) return; const i = +b.dataset.i;
    if (sel < 0) { sel = i; } else if (sel === i) { sel = -1; } else { [order[sel], order[i]] = [order[i], order[sel]]; sel = -1; moves++; }
    draw();
    if (order.every((v, k) => v === k)) done(p, moves, c * r);
  });
}
function done(p, moves, n) {
  const s = moves <= n * 1.5 ? 3 : moves <= n * 3 ? 2 : 1;
  award("jigsaw", s);
  const last = lvl === LEVELS.length - 1, fb = document.getElementById("fb"); fb.hidden = false;
  fb.innerHTML = `<strong>${T("You built it!", "¡Lo has construido!")}</strong> ${stars(s)}<br>${esc(txt(p, "name"))}: ${esc(txt(p, "caption"))} <span id="jfs"></span><br>
    <button class="btn btn--lg" id="nx">${last ? T("New photo from level 1", "Foto nueva desde el nivel 1") : T("Next level", "Siguiente nivel")}</button>`;
  document.getElementById("jfs").append(speakerButton(() => txt(p, "name") + ". " + txt(p, "caption")));
  document.getElementById("nx").onclick = () => { if (last) { lvl = 0; round++; } else lvl++; start(); };
  document.getElementById("nx").focus();
}
start();
