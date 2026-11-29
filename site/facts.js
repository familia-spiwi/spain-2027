/* Curious facts about the places: history, politics, culture, climate. One at a time, with a button for another. First time a fact is read = 1 XP. */
import { T, es, esc, ROOT, mark, shuffle, photos, photoSrc } from "./kit.js?v=11";
import { speakerButton } from "../engine/accessibility.js?v=1";

const TOPIC = { geography: ["Geography", "Geografía"], history: ["History", "Historia"], politics: ["How it is run", "Cómo se gobierna"], culture: ["Culture", "Cultura"], celebration: ["Celebration", "Celebración"], climate: ["Climate", "Clima"] };
const PLACE = { dud: "Dunedin", akl: "Auckland", nz: "New Zealand", hkg: "Hong Kong Airport", hk: "Hong Kong", mad: "Madrid", es: "Spain", vit: "Vitoria-Gasteiz" };
export async function renderFacts(root) {
  const all = shuffle((await fetch(ROOT + "data/facts.json").then(r => r.json())).facts); let i = 0; const P = await photos();
  const draw = () => {
    const f = all[i % all.length], txt = es ? f.es : f.en, tp = TOPIC[f.topic] || ["Fact", "Dato"];
    root.innerHTML = `<h2>${T("Did you know?", "¿Sabías que...?")}</h2><article class="card plan-card"><p class="eyebrow eyebrow--dot">${esc(PLACE[f.place] || "")} · ${esc(T(tp[0], tp[1]))}</p>${f.img && P.find(p => p.id === f.img) ? `<img class="fact-img" src="${photoSrc(P.find(p => p.id === f.img))}" alt="${esc((P.find(p => p.id === f.img) || {}).name || "")}" loading="lazy">` : ""}<p class="lede">${esc(txt)} <span id="fsp"></span></p>
      <p><button class="btn" id="fnext" type="button">${T("Another fact", "Otro dato")}</button></p></article>`;
    root.querySelector("#fsp").append(speakerButton(() => txt)); root.querySelector("#fnext").onclick = () => { i++; draw(); };
    mark("facts", "curious-" + f.id, 1);
  };
  draw();
}
