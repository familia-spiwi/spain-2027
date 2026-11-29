/* Game: MARKET RUSH (video-game version of Market maths). Format: time-management (Overcooked style).
   Customers queue at your stall with an order and a price. Build the exact change with coins and pay the front customer.
   Customers never leave angry: if one waits too long they step to the back of the queue. Game prices, no sound, no flashing. */
import { T, txt, esc, shuffle, pick, photos, play, photoSrc, award, stars, gameWin, gameMiss } from "../site/kit.js?v=15";
import { speakerButton, speak, stopSpeaking } from "../engine/accessibility.js?v=2";
import { createArcade, loadImg, photoCard, rr, reduced, controlsHTML, pickAvatar, drawAvatar, getLook, LOOKS } from "../site/arcade.js?v=3";

const P = await photos(), D = await play();
const stage = document.getElementById("stage");
const COINS = [1, 2, 5, 10], SHIFT = 100, GOAL = 10;

function menu() {
  stopSpeaking();
  stage.innerHTML = `<p class="eyebrow eyebrow--dot">${T("Market Rush", "Mercado a tope")}</p><h2>${T("Run the Hong Kong food stall!", "¡Atiende el puesto de comida de Hong Kong!")}</h2>
    <p class="lede">${T(`Customers line up. Each one wants some food and has a price. Add coins to match the price exactly, then press Pay. Serve ${GOAL} customers before the shift ends. Game prices: real ones are different.`, `Los clientes hacen cola. Cada uno quiere comida y tiene un precio. Suma monedas hasta el precio exacto y pulsa Pagar. Atiende a ${GOAL} clientes antes de que acabe el turno. Precios de juego: los reales son distintos.`)}</p><div id="pick"></div>`;
  const pk2 = document.getElementById("pick");
  pickAvatar(pk2, () => { pk2.innerHTML = `<p><button class="btn btn--lg" id="go">${T("Open the stall", "Abrir el puesto")}</button></p>`; document.getElementById("go").onclick = run; });
}

async function run() {
  const look = getLook(), items = D.market.items;
  await Promise.all(items.map(async i => { i.img = await loadImg(photoSrc(P.find(p => p.id === i.photo))); }));
  stage.innerHTML = `<div class="arcade" id="host"></div>${controlsHTML(`<button class="btn" id="spk" type="button">${T("Read the order", "Leer el pedido")}</button>`)}
    <div class="coins" id="coins">${COINS.map(c => `<button type="button" class="coin coin--${c}" data-v="${c}" aria-label="${T("Coin", "Moneda")} ${c}">$${c}</button>`).join("")}</div>
    <p class="cluster"><button class="btn btn--ghost" id="undo" type="button">${T("Take one back", "Quitar una")}</button><button class="btn btn--lg" id="pay" type="button">${T("Pay", "Pagar")}</button></p>
    <p class="quiz__fb" id="fb" aria-live="polite">${T("Add coins to match the front customer's price.", "Suma monedas para igualar el precio del primer cliente.")}</p>`;
  const fb = document.getElementById("fb");
  let nid = 0, served = 0, tray = [], left = SHIFT, over = false, mistakes = 0;
  const mkC = () => { const n = served < 3 ? 1 : 2, its = pick(items, n); return { id: nid++, its, total: its.reduce((s, i) => s + i.price, 0), look: LOOKS[(nid + 1) % LOOKS.length], wait: 40, x: 1100, leaving: 0 }; };
  const Q = [mkC(), mkC(), mkC()];
  const slotX = i => 230 + i * 250, sum = () => tray.reduce((s, v) => s + v, 0);
  const A = createArcade(document.getElementById("host"), {
    update(dt) {
      if (over) return; left -= dt;
      Q.forEach((c, i) => { c.x += (slotX(i) - c.x) * Math.min(1, dt * 4); if (c.leaving) { c.x += 400 * dt; } });
      const f = Q[0]; if (f && !f.leaving) { f.wait -= dt * (reduced() ? 0.6 : 1); if (f.wait <= 0) { Q.push(Q.shift()); Q[Q.length - 1].wait = 40; fb.textContent = T("That customer will come back later. Next!", "Ese cliente vuelve luego. ¡Siguiente!"); tray = []; } }
      if (left <= 0 || served >= GOAL) { over = true; setTimeout(end, 700); }
    },
    draw(c) {
      const bg = c.createLinearGradient(0, 0, 0, 540); bg.addColorStop(0, "#ffcc80"); bg.addColorStop(1, "#ffe0b2"); c.fillStyle = bg; c.fillRect(0, 0, 960, 540);
      c.fillStyle = "#d32f2f"; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(i * 80, 0); c.lineTo(i * 80 + 80, 0); c.lineTo(i * 80 + 40, 60); c.closePath(); c.fill(); c.fillStyle = i % 2 ? "#d32f2f" : "#fff3e0"; }
      Q.forEach((q, i) => {
        if (i > 2) return; drawAvatar(c, q.x, 300, 100, q.look, 0, -1);
        const bx = q.x - 100, by = 70; c.fillStyle = "#fff"; rr(c, bx, by, 200, 118, 14); c.fill(); c.strokeStyle = i === 0 ? "#fb8c00" : "#bbb"; c.lineWidth = i === 0 ? 5 : 2; c.stroke();
        q.its.forEach((it, k) => photoCard(c, it.img, bx + 10 + k * 92, by + 10, 86, 60)); c.fillStyle = "#14213d"; c.font = "800 30px system-ui, sans-serif"; c.textAlign = "center"; c.fillText("$" + q.total, q.x, by + 105);
        if (i === 0) { c.fillStyle = "#e0e0e0"; c.fillRect(bx, by + 124, 200, 10); c.fillStyle = q.wait > 12 ? "#43a047" : "#fb8c00"; c.fillRect(bx, by + 124, 200 * q.wait / 40, 10); }
      });
      c.fillStyle = "#8d5a2b"; rr(c, 0, 360, 960, 60, 0); c.fill(); c.fillStyle = "#a16a35"; c.fillRect(0, 360, 960, 12);
      drawAvatar(c, 480, 440, 110, look, A.t * 0.4, 1);
      c.fillStyle = "#fff8e1"; rr(c, 20, 440, 280, 80, 12); c.fill(); c.fillStyle = "#14213d"; c.font = "800 22px system-ui, sans-serif"; c.textAlign = "left"; c.fillText(T("Till", "Caja") + ": $" + sum(), 34, 470);
      tray.forEach((v, i) => { c.fillStyle = v === 10 ? "#ffb300" : v === 5 ? "#b0bec5" : v === 2 ? "#cfd8dc" : "#d7ccc8"; c.beginPath(); c.arc(40 + i * 24, 498, 11, 0, 7); c.fill(); c.strokeStyle = "#555"; c.stroke(); });
      c.fillStyle = "#14213d"; c.textAlign = "right"; c.fillText(`${T("Served", "Atendidos")}: ${served}/${GOAL}`, 940, 400); c.fillText(`${T("Time", "Tiempo")}: ${Math.max(0, Math.ceil(left))}`, 940, 440);
    },
    onPause(v) { document.getElementById("apause").textContent = v ? T("Play", "Seguir") : T("Pause", "Pausa"); }
  });
  A.cv.setAttribute("aria-label", T("Market stall game", "Juego del puesto de mercado"));
  const say = () => { const q = Q[0]; speak(T(`Buy ${q.its.map(i => txt(P.find(p => p.id === i.photo), "name")).join(" and ")}. Pay ${q.total} dollars.`, `Compra ${q.its.map(i => txt(P.find(p => p.id === i.photo), "name")).join(" y ")}. Paga ${q.total} dólares.`)); };
  document.getElementById("spk").onclick = say;
  document.getElementById("coins").addEventListener("click", e => { const b = e.target.closest(".coin"); if (b && !over) { tray.push(+b.dataset.v); } });
  document.getElementById("undo").onclick = () => tray.pop();
  document.getElementById("pay").onclick = () => {
    if (over || A.paused) return; const q = Q[0], s = sum();
    if (s === q.total) {
      served++; tray = []; A.burst(q.x, 200, "#fdd835"); A.float(q.x, 260, "+" + (10 + Math.ceil(q.wait / 8)), "#fdd835"); gameWin(A.cv); fb.textContent = T("Exactly right! Thank you!", "¡Exacto! ¡Gracias!");
      Q.shift(); Q.push(mkC());
    } else { mistakes++; gameMiss(); fb.textContent = s < q.total ? T(`You need $${q.total - s} more.`, `Te faltan $${q.total - s}.`) : T(`That is $${s - q.total} too much. Take some back.`, `Te pasas $${s - q.total}. Quita alguna.`); }
  };
  document.getElementById("apause").onclick = () => A.pause();
  function end() {
    A.stop(); const s = served >= GOAL ? 3 : served >= 6 ? 2 : 1; award("market", s);
    stage.innerHTML = `<h2>${served >= GOAL ? T("Market master!", "¡Maestro del mercado!") : T("Shift over. Well done!", "Turno terminado. ¡Bien hecho!")}</h2><p>${stars(s)}</p><p>${T(`You served ${served} customers.`, `Atendiste a ${served} clientes.`)}</p>
      <p><button class="btn btn--lg" id="again">${T("Play again", "Jugar otra vez")}</button></p>`;
    document.getElementById("again").onclick = run;
  }
  A.start();
}
menu();
