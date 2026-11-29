/* BRAIN BOOST: every few right moves in a game, the game pauses for one quick question from a school subject
   (maths, science, languages, computing, geography). Skippable, no penalty, a little bonus when right. Subjects rotate. */
import { T, esc, es, shuffle, mark, gameBonus } from "./kit.js?v=14";

const B = [
 { s: "maths", q: "What is 9 + 6?", qe: "¿Cuánto es 9 + 6?", ans: ["15"], hook: "9 + 6 = 15", hooke: "9 + 6 = 15" },
 { s: "maths", q: "What is 5 × 3?", qe: "¿Cuánto es 5 × 3?", ans: ["15"], hook: "Five groups of three make 15.", hooke: "Cinco grupos de tres son 15." },
 { s: "maths", q: "What is 30 − 12?", qe: "¿Cuánto es 30 − 12?", ans: ["18"], hook: "30 − 12 = 18", hooke: "30 − 12 = 18" },
 { s: "maths", q: "What is half of 16?", qe: "¿Cuál es la mitad de 16?", ans: ["8", "eight", "ocho"], hook: "Half of 16 is 8.", hooke: "La mitad de 16 es 8." },
 { s: "maths", q: "How many minutes are in one hour?", qe: "¿Cuántos minutos hay en una hora?", ans: ["60", "sixty", "sesenta"], hook: "60 minutes make an hour.", hooke: "60 minutos hacen una hora." },
 { s: "maths", q: "Two flights of 3 hours each. How many hours in the air?", qe: "Dos vuelos de 3 horas cada uno. ¿Cuántas horas en el aire?", ans: ["6", "six", "seis"], hook: "3 + 3 = 6", hooke: "3 + 3 = 6" },
 { s: "science", q: "What do plants need to grow?", qe: "¿Qué necesitan las plantas para crecer?", o: ["Water, sunlight and air", "Only sweets", "Only noise"], oe: ["Agua, luz del sol y aire", "Solo dulces", "Solo ruido"], a: 0, hook: "Plants make their food using light, water and air.", hooke: "Las plantas fabrican su comida con luz, agua y aire." },
 { s: "science", q: "What makes day and night?", qe: "¿Qué produce el día y la noche?", o: ["The Earth spinning", "The Moon switching off the Sun", "Clouds"], oe: ["La Tierra girando", "La Luna apagando el Sol", "Las nubes"], a: 0, hook: "The Earth turns once a day, so the Sun lights one side at a time.", hooke: "La Tierra gira una vez al día, así que el Sol alumbra un lado cada vez." },
 { s: "science", q: "Water that freezes becomes...", qe: "El agua que se congela se convierte en...", o: ["Ice", "Steam", "Sand"], oe: ["Hielo", "Vapor", "Arena"], a: 0, hook: "Cold turns water into ice.", hooke: "El frío convierte el agua en hielo." },
 { s: "science", q: "The Moon goes around the...", qe: "La Luna da vueltas alrededor de la...", o: ["Earth", "Airport", "Ocean"], oe: ["Tierra", "Aeropuerto", "Océano"], a: 0, hook: "The Moon orbits the Earth.", hooke: "La Luna orbita alrededor de la Tierra." },
 { s: "language", q: "How do you say bus in Spanish?", qe: "¿Cómo se dice bus en español?", o: ["autobús", "tren", "avión"], oe: ["autobús", "tren", "avión"], a: 0, hook: "Autobús: Alsa runs buses to Vitoria.", hooke: "Autobús: Alsa tiene autobuses a Vitoria." },
 { s: "language", q: "In English, what is a maleta?", qe: "En inglés, ¿qué es una maleta?", o: ["A suitcase", "A hat", "A bridge"], oe: ["Una maleta (suitcase)", "Un sombrero", "Un puente"], a: 0, hook: "Maleta means suitcase.", hooke: "Maleta se dice suitcase." },
 { s: "language", q: "Hello in Basque is...", qe: "Hola en euskera es...", ans: ["kaixo"], hook: "Kaixo!", hooke: "¡Kaixo!" },
 { s: "language", q: "A polite thank you to a waiter in Cantonese is...", qe: "Un gracias educado a un camarero en cantonés es...", o: ["m-goi", "kia ora", "bonjour"], oe: ["m-goi", "kia ora", "bonjour"], a: 0, hook: "M-goi!", hooke: "¡M-goi!" },
 { s: "computing", q: "Which keys copy something?", qe: "¿Qué teclas copian algo?", o: ["Ctrl + C", "Ctrl + V", "Ctrl + Z"], oe: ["Ctrl + C", "Ctrl + V", "Ctrl + Z"], a: 0, hook: "C for copy, V pastes it somewhere else.", hooke: "C copia y V lo pega en otro sitio." },
 { s: "computing", q: "A strong password is...", qe: "Una contraseña fuerte es...", o: ["Long, with letters, numbers and symbols", "Your name", "1234"], oe: ["Larga, con letras, números y símbolos", "Tu nombre", "1234"], a: 0, hook: "Long and mixed is hard to guess. Never share it.", hooke: "Larga y mezclada es difícil de adivinar. No la compartas." },
 { s: "computing", q: "Which web address is safer: http or https?", qe: "¿Qué dirección web es más segura: http o https?", ans: ["https"], hook: "The s means secure.", hooke: "La s significa segura." },
 { s: "geography", q: "On which continent is Hong Kong?", qe: "¿En qué continente está Hong Kong?", o: ["Asia", "Europe", "Africa"], oe: ["Asia", "Europa", "África"], a: 0, hook: "Hong Kong is on the south coast of China, in Asia.", hooke: "Hong Kong está en la costa sur de China, en Asia." },
 { s: "geography", q: "Which ocean is next to New Zealand?", qe: "¿Qué océano está junto a Nueva Zelanda?", o: ["Pacific", "Arctic", "Atlantic"], oe: ["Pacífico", "Ártico", "Atlántico"], a: 0, hook: "New Zealand sits in the South Pacific.", hooke: "Nueva Zelanda está en el Pacífico Sur." },
 { s: "geography", q: "On which continent is Spain?", qe: "¿En qué continente está España?", o: ["Europe", "Asia", "Oceania"], oe: ["Europa", "Asia", "Oceanía"], a: 0, hook: "Spain is in south-west Europe.", hooke: "España está en el suroeste de Europa." },
];
const ORDER = ["maths", "science", "language", "computing", "geography"]; let n = 0, open = false;
const norm = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
export function openBoost() {
  if (open) return; open = true;
  const subj = ORDER[n++ % ORDER.length], q = shuffle(B.filter(x => x.s === subj))[0];
  const label = { maths: ["Maths", "Matemáticas"], science: ["Science", "Ciencias"], language: ["Languages", "Idiomas"], computing: ["Computing", "Informática"], geography: ["Geography", "Geografía"] }[subj];
  document.dispatchEvent(new CustomEvent("boost-open"));
  const d = document.createElement("dialog"); d.className = "lightbox qdlg"; d.id = "boost";
  const opts = q.o ? (es ? q.oe : q.o).map((t, i) => ({ t, ok: i === q.a })) : null;
  d.innerHTML = `<div class="dlg__body"><p class="eyebrow eyebrow--dot">${T("Brain boost", "Impulso mental")} · ${T(label[0], label[1])}</p><h2>${esc(es ? q.qe : q.q)}</h2>
    ${opts ? `<div class="quiz__opts">${shuffle(opts).map(o => `<button class="opt" type="button" data-ok="${o.ok ? 1 : 0}">${esc(o.t)}</button>`).join("")}</div>` : `<p class="cluster"><input id="bans" class="reset-input" autocomplete="off" style="width:10rem"> <button class="btn" id="bchk" type="button">${T("Check", "Comprobar")}</button></p>`}
    <p class="quiz__fb" id="bfb" hidden></p><p class="cluster"><button class="btn btn--ghost" id="bskip" type="button">${T("Skip", "Saltar")}</button></p></div>`;
  document.body.appendChild(d); d.showModal(); d.addEventListener("cancel", e => e.preventDefault());
  const end = ok => { const fb = d.querySelector("#bfb"); fb.hidden = false; fb.textContent = (ok ? T("Yes! +15 points. ", "¡Sí! +15 puntos. ") : T("Nearly! ", "¡Casi! ")) + (es ? q.hooke : q.hook); if (ok) { gameBonus(15); mark("facts", "boost-" + subj + "-" + (es ? q.qe : q.q).slice(0, 12), 1); }
    d.querySelectorAll(".opt, #bchk, #bans").forEach(x => x.disabled = true); setTimeout(close, ok ? 1400 : 2600); };
  const close = () => { if (!d.isConnected) return; d.close(); d.remove(); open = false; document.dispatchEvent(new CustomEvent("boost-close")); };
  d.querySelectorAll(".opt").forEach(b => b.addEventListener("click", () => { const ok = b.dataset.ok === "1"; b.classList.add(ok ? "is-right" : "is-wrong"); end(ok); }));
  const chk = d.querySelector("#bchk"); if (chk) { const go = () => { const v = norm(d.querySelector("#bans").value); if (!v) return; const ok = q.ans.map(norm).includes(v); if (ok) d.querySelector("#bans").classList.add("is-right"); end(ok); }; chk.onclick = go; d.querySelector("#bans").addEventListener("keydown", e => { if (e.key === "Enter") go(); }); d.querySelector("#bans").focus(); }
  d.querySelector("#bskip").onclick = close;
}
