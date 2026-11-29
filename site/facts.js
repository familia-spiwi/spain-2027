/* Curious facts: a mystery card. Click to unveil the picture and the secret, then answer one quick question for a bonus.
   First time a fact is unveiled = 1 XP, a right answer = 1 more XP. */
import { T, es, esc, ROOT, mark, shuffle, photos, photoSrc } from "./kit.js?v=13";
import { speakerButton } from "../engine/accessibility.js?v=2";

const TOPIC = { geography: ["Geography", "Geografía"], history: ["History", "Historia"], politics: ["How it is run", "Cómo se gobierna"], culture: ["Culture", "Cultura"], celebration: ["Celebration", "Celebración"], climate: ["Climate", "Clima"] };
const PLACE = { dud: ["Dunedin", "Dunedin"], akl: ["Auckland", "Auckland"], nz: ["New Zealand", "Nueva Zelanda"], hkg: ["Hong Kong Airport", "Aeropuerto de Hong Kong"], hk: ["Hong Kong", "Hong Kong"], mad: ["Madrid", "Madrid"], es: ["Spain", "España"], vit: ["Vitoria-Gasteiz", "Vitoria-Gasteiz"] };
const PIC = { f1: "wx-dud1", f2: "wx-akl1", f3: "akl", f5: "wx-dud2", f6: "wx-hkg2", f7: "hk-plane", f9: "hk-harbour", f10: "hk-lantern", f11: "hk-skyline", f12: "mad-t4s", f13: "mad-plaza", f14: "mad-bear", f16: "mad-palace", f17: "sp-churros", f18: "vi-anillo", f20: "vi-artium" };
/* custom questions for some facts (the rest get a "which place?" question) */
const Q = {
  f12: { q: "What is the Terminal 4 ceiling made of?", qe: "¿De qué es el techo de la Terminal 4?", o: ["Bamboo", "Glass bottles", "Paper"], oe: ["Bambú", "Botellas de cristal", "Papel"] },
  f7: { q: "What did pilots look for before landing at Kai Tak?", qe: "¿Qué buscaban los pilotos antes de aterrizar en Kai Tak?", o: ["A checkerboard hill", "A red balloon", "A big clock"], oe: ["Una colina con cuadros", "Un globo rojo", "Un gran reloj"] },
  f6: { q: "Hong Kong airport is built on an island that was made...", qe: "El aeropuerto de Hong Kong está en una isla que se hizo más...", o: ["Bigger with land from the sea", "Smaller by the rain", "Of ice"], oe: ["Grande con tierra del mar", "Pequeña por la lluvia", "De hielo"] },
  f5: { q: "Matariki is the Māori...", qe: "Matariki es el... maorí", o: ["New year", "Football team", "Mountain"], oe: ["Año nuevo", "Equipo de fútbol", "Montaña"] },
  f16: { q: "Which night is San Juan, with bonfires?", qe: "¿Qué noche es San Juan, con hogueras?", o: ["23 June", "1 January", "25 December"], oe: ["23 de junio", "1 de enero", "25 de diciembre"] },
  f14: { q: "Which animal is on Madrid's coat of arms?", qe: "¿Qué animal está en el escudo de Madrid?", o: ["A bear", "A penguin", "A kangaroo"], oe: ["Un oso", "Un pingüino", "Un canguro"] },
  f3: { q: "At New Zealand's border you must declare...", qe: "En la frontera de Nueva Zelanda hay que declarar...", o: ["Food, plants and muddy shoes", "Your favourite song", "Your height"], oe: ["Comida, plantas y zapatos con barro", "Tu canción favorita", "Tu altura"] },
  f18: { q: "Vitoria-Gasteiz was European Green Capital in...", qe: "Vitoria-Gasteiz fue Capital Verde Europea en...", o: ["2012", "1950", "2030"], oe: ["2012", "1950", "2030"] },
};
export async function renderFacts(root) {
  const all = shuffle((await fetch(ROOT + "data/facts.json").then(r => r.json())).facts); let i = 0; const P = await photos();
  const draw = () => {
    const f = all[i % all.length], txt = es ? f.es : f.en, tp = TOPIC[f.topic] || ["Fact", "Dato"], pl = PLACE[f.place] || ["", ""];
    const ph = P.find(p => p.id === (f.img || PIC[f.id])) || P.find(p => p.id === "mad-t4s");
    root.innerHTML = `<h2>${T("Mystery cards: did you know?", "Cartas misteriosas: ¿sabías que...?")}</h2>
      <article class="card mystery is-covered"><div class="mystery__media"><img src="${photoSrc(ph)}" alt="${esc(es ? ph.name_es : ph.name)}" loading="lazy">
        <button class="mystery__cover" type="button" id="unveil"><b>?</b><span>${esc(es ? pl[1] : pl[0])} · ${esc(T(tp[0], tp[1]))}</span><small>${T("Click here to unveil the secret!", "¡Pulsa aquí para descubrir el secreto!")}</small></button></div>
        <div class="mystery__body"><p class="eyebrow eyebrow--dot">${esc(es ? pl[1] : pl[0])} · ${esc(T(tp[0], tp[1]))}</p>
          <p class="lede mystery__text">${esc(txt)} <span id="fsp"></span></p><div id="fq" class="mystery__q" hidden></div>
          <p class="cluster"><button class="btn" id="fnext" type="button">${T("Another mystery card", "Otra carta misteriosa")}</button></p></div></article>`;
    const card = root.querySelector(".mystery"); root.querySelector("#fsp").append(speakerButton(() => txt)); root.querySelector("#fnext").onclick = () => { i++; draw(); };
    root.querySelector("#unveil").addEventListener("click", () => {
      card.classList.add("is-uncovering"); mark("facts", "curious-" + f.id, 1);
      setTimeout(() => { card.classList.remove("is-covered", "is-uncovering"); showQ(); }, 800);
    });
    function showQ() {
      const c = Q[f.id], others = shuffle(Object.keys(PLACE).filter(k => k !== f.place && PLACE[k][0] !== pl[0])).slice(0, 2);
      const q = c ? { q: es ? c.qe : c.q, o: (es ? c.oe : c.o).map((t, k) => ({ t, ok: k === 0 })) } : { q: T("Which place is this fact about?", "¿De qué lugar trata este dato?"), o: [{ t: es ? pl[1] : pl[0], ok: true }, ...others.map(k => ({ t: es ? PLACE[k][1] : PLACE[k][0], ok: false }))] };
      const box = root.querySelector("#fq"); box.hidden = false;
      box.innerHTML = `<h3>${T("Quick question: +1 XP", "Pregunta rápida: +1 XP")}</h3><p>${esc(q.q)}</p><div class="quiz__opts">${shuffle(q.o).map(o => `<button class="opt" type="button" data-ok="${o.ok ? 1 : 0}">${esc(o.t)}</button>`).join("")}</div><p class="quiz__fb" id="ffb" hidden></p>`;
      box.querySelectorAll(".opt").forEach(b => b.addEventListener("click", () => {
        const ok = b.dataset.ok === "1"; box.querySelectorAll(".opt").forEach(x => x.disabled = true); b.classList.add(ok ? "is-right" : "is-wrong"); if (!ok) box.querySelector('[data-ok="1"]').classList.add("is-right");
        const fb = box.querySelector("#ffb"); fb.hidden = false; fb.textContent = ok ? T("Yes! +1 XP", "¡Sí! +1 XP") : T("Nearly! The right answer is marked in green.", "¡Casi! La respuesta correcta está en verde."); if (ok) mark("facts", "fq-" + f.id, 1);
      }));
    }
  };
  draw();
}
