/* Game type 6: MARKET MATHS - pay the exact price in (game) Hong Kong dollars. */
import { T, txt, esc, shuffle, pick, photos, play, photoSrc, award, stars } from "../site/kit.js?v=4";
import { speakerButton, speak, ttsEnabled, stopSpeaking } from "../engine/accessibility.js?v=1";

const P = await photos(), D = await play();
const stage = document.getElementById("stage");
const COINS = [1, 2, 5, 10];
const ROUNDS = 6;
let round = 0, score = 0, orders = [];

function mkOrders() {
  const out = [];
  for (let r = 0; r < ROUNDS; r++) {
    const n = r < 2 ? 1 : 2, items = pick(D.market.items, n);
    out.push(items);
  }
  return out;
}
function start() { orders = mkOrders(); round = 0; score = 0; next(); }
function next() {
  stopSpeaking();
  if (round >= orders.length) return end();
  const items = orders[round], total = items.reduce((s, i) => s + i.price, 0);
  let paid = [], tries = 0;
  const names = items.map(i => txt(P.find(p => p.id === i.photo), "name"));
  const ask = T(`Buy ${names.join(" and ")}. Pay exactly ${total} dollars.`, `Compra ${names.join(" y ")}. Paga exactamente ${total} dólares.`);
  stage.innerHTML = `<p class="eyebrow eyebrow--dot">${T("Customer", "Cliente")} ${round + 1} / ${orders.length} · ${T("Stars", "Estrellas")}: ${score}</p>
    <div class="market-stall">${items.map(i => { const p = P.find(x => x.id === i.photo); return `<figure class="stall-item"><img src="${photoSrc(p)}" alt=""><figcaption>${esc(txt(p, "name"))}<strong class="price">$${i.price}</strong></figcaption></figure>`; }).join("")}</div>
    <p class="lede">${esc(ask)} <span id="mspk"></span></p>
    <p class="muted">${T("Game prices! Real prices in Hong Kong are different.", "¡Precios de juego! Los precios reales en Hong Kong son distintos.")}</p>
    <div class="pay-pile" id="pile" aria-live="polite"></div><p class="pay-total" id="total"></p>
    <div class="coins" id="coins">${COINS.map(c => `<button type="button" class="coin coin--${c}" data-v="${c}" aria-label="${T("Coin", "Moneda")} ${c}">$${c}</button>`).join("")}</div>
    <p class="cluster"><button class="btn btn--ghost" id="undo" type="button">${T("Take one back", "Quitar una")}</button><button class="btn btn--lg" id="pay" type="button">${T("Pay", "Pagar")}</button></p>
    <p class="quiz__fb" id="fb" hidden></p>`;
  document.getElementById("mspk").append(speakerButton(() => ask));
  const pile = document.getElementById("pile"), tot = document.getElementById("total"), fb = document.getElementById("fb");
  const sum = () => paid.reduce((s, v) => s + v, 0);
  const redraw = () => { pile.innerHTML = paid.map(v => `<span class="coin coin--${v} coin--small">$${v}</span>`).join(""); tot.textContent = `${T("You are paying", "Estás pagando")}: $${sum()}`; };
  redraw();
  document.getElementById("coins").addEventListener("click", ev => { const b = ev.target.closest(".coin"); if (b) { paid.push(+b.dataset.v); redraw(); } });
  document.getElementById("undo").onclick = () => { paid.pop(); redraw(); };
  document.getElementById("pay").onclick = () => {
    const s = sum(); fb.hidden = false;
    if (s === total) {
      if (tries === 0) score++;
      fb.innerHTML = `<strong>${T("Exactly right! Thank you!", "¡Exacto! ¡Gracias!")}</strong><br><button class="btn" id="nx">${T("Next customer", "Siguiente cliente")}</button>`;
      document.querySelectorAll(".coin, #pay, #undo").forEach(b => b.disabled = true);
      const nx = document.getElementById("nx"); nx.focus(); nx.onclick = () => { round++; next(); };
    } else { tries++; fb.textContent = s < total ? T(`You need $${total - s} more.`, `Te faltan $${total - s}.`) : T(`That is $${s - total} too much. Take some back.`, `Te pasas $${s - total}. Quita alguna.`); }
  };
}
function end() {
  const s = score >= ROUNDS - 1 ? 3 : score >= 3 ? 2 : 1; award("market", s);
  stage.innerHTML = `<h2>${T("Market master!", "¡Maestro del mercado!")}</h2><p>${stars(s)}</p><p>${T(`${score} of ${ROUNDS} customers paid exactly on the first try.`, `${score} de ${ROUNDS} clientes pagaron exacto a la primera.`)}</p>
    <p><button class="btn btn--lg" id="again">${T("Play again", "Jugar otra vez")}</button></p>`;
  document.getElementById("again").onclick = start;
}
start();
