/* Home: "When are we in Hong Kong?" (full days) and "Madrid airport times". Data comes from data/trip.json. */
import { T, esc, es, ROOT } from "./kit.js?v=15";
const loc = es ? "es-ES" : "en-GB";
const D = iso => new Date(iso + "T12:00:00Z");
const fmt = (iso, o) => D(iso).toLocaleDateString(loc, { timeZone: "UTC", ...o });
const long = iso => fmt(iso, { weekday: "long", day: "numeric", month: "long" });
const short = iso => fmt(iso, { weekday: "short", day: "numeric", month: "short" });
const addDays = (iso, n) => { const d = D(iso); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const range = (a, b) => { const out = []; for (let d = a; d <= b; d = addDays(d, 1)) out.push(d); return out; };
const arrDate = l => l.arrDate || l.date;
/* A full day = every day after the arrival day, up to and including the day we leave.
   If the flight leaves between 00:00 and 05:59, the night before is the last night, so the last full day is the day before. */
function fullDays(arr, dep) {
  const first = addDays(arrDate(arr), 1), early = dep.dep < "06:00", last = early ? addDays(dep.date, -1) : dep.date;
  return range(first, last);
}
const WHO = { a: { n: "Aimee and Sergio", n_es: "Aimee y Sergio", w: "green" }, d: { n: "Diego and Leo", n_es: "Diego y Leo", w: "rainbow" } };
export async function renderHK(el, trip) {
  trip = trip || await fetch(ROOT + "data/trip.json").then(r => r.json());
  const stays = [];
  trip.groups.forEach((g, gi) => { const i = g.legs.findIndex(l => l.toCode === "HKG"); if (i >= 0) { const dep = g.legs.find((l, k) => k > i && l.fromCode === "HKG"); if (dep) stays.push({ who: WHO[gi ? "d" : "a"], arr: g.legs[i], dep, kind: "out" }); } });
  const rl = trip.returnTogether.legs, ri = rl.findIndex(l => l.toCode === "HKG");
  if (ri >= 0) { const dep = rl.find((l, k) => k > ri && l.fromCode === "HKG"); if (dep) stays.push({ who: { n: "All four of us", n_es: "Los cuatro", w: "" }, arr: rl[ri], dep, kind: "back" }); }
  const lines = [];
  const cards = stays.map(s => {
    const days = fullDays(s.arr, s.dep), nm = es ? s.who.n_es : s.who.n;
    const chips = days.map(d => `<li class="hk-day${d === "2027-07-14" ? " hk-day--star" : ""}"><b>${esc(short(d))}</b>${d === "2027-07-14" ? `<a href="./places/disneyland/">${T("Disneyland day (maybe)", "Día de Disneyland (quizá)")}</a>` : ""}</li>`).join("");
    lines.push(`${nm}: ${T("full days in Hong Kong", "días completos en Hong Kong")} ${days.map(long).join(", ")}. ${T("We arrive", "Llegamos")} ${long(arrDate(s.arr))} ${s.arr.arr} (${T("not a full day", "no cuenta como día completo")}); ${T("we fly out", "salimos")} ${long(s.dep.date)} ${s.dep.dep}.`);
    return `<article class="card hk-card"${s.who.w ? ` data-who="${s.who.w}"` : ""}><h3>${esc(nm)}${s.kind === "back" ? "" : ` <span class="muted">· ${T("going out", "ida")}</span>`}</h3>
<p class="hk-line">${T("Arrive", "Llegada")}: <strong>${esc(long(arrDate(s.arr)))}, ${esc(s.arr.arr)}</strong> <span class="muted">(${esc(s.arr.flight)}, ${T("not a full day", "no cuenta como día completo")})</span></p>
<p class="hk-line">${T("Full days in Hong Kong", "Días completos en Hong Kong")} (<strong>${days.length}</strong>):</p><ul class="hk-days">${chips}</ul>
<p class="hk-line">${T("Fly out", "Salida")}: <strong>${esc(long(s.dep.date))}, ${esc(s.dep.dep)}</strong> <span class="muted">(${esc(s.dep.flight)})</span></p>${s.dep.dep < "06:00" ? `<p class="muted">${T("The flight is just after midnight, so the last night is the one before. That last day still counts as a full day.", "El vuelo sale pasada la medianoche, así que la última noche es la anterior. Ese último día cuenta como día completo.")}</p>` : `<p class="muted">${T("The last day counts as a full day even though the flight is in the evening.", "El último día cuenta como día completo aunque el vuelo sea por la tarde.")}</p>`}</article>`;
  }).join("");
  el.innerHTML = `<h2>${T("When are we in Hong Kong?", "¿Cuándo estamos en Hong Kong?")}</h2><p class="lede">${T("Full days only. The day we arrive is not counted. The day we leave is counted, even if we fly very early the next morning.", "Solo días completos. El día de llegada no cuenta. El día de salida sí cuenta, aunque volemos muy temprano a la mañana siguiente.")}</p>
<div class="plan-list hk-grid">${cards}</div>
<p><button type="button" class="btn" id="hkcopy">${T("Copy as text for an email", "Copiar como texto para un correo")}</button> <span class="muted" id="hkok" role="status"></span></p>`;
  el.querySelector("#hkcopy").onclick = async () => { const t = lines.join("\n\n"); try { await navigator.clipboard.writeText(t); el.querySelector("#hkok").textContent = T("Copied!", "¡Copiado!"); } catch { el.querySelector("#hkok").textContent = ""; prompt(T("Copy this text:", "Copia este texto:"), t); } };
}
export async function renderMadrid(el, trip) {
  trip = trip || await fetch(ROOT + "data/trip.json").then(r => r.json());
  const rows = [];
  trip.groups.forEach((g, gi) => { const l = g.legs.find(x => x.toCode === "MAD"); if (l) rows.push({ k: "arr", who: WHO[gi ? "d" : "a"], l }); });
  const back = trip.returnTogether.legs.find(l => l.fromCode === "MAD");
  if (back) rows.push({ k: "dep", who: { n: "All four of us", n_es: "Los cuatro", w: "" }, l: back });
  const card = r => `<article class="card hk-card"${r.who.w ? ` data-who="${r.who.w}"` : ""}><h3>${r.k === "arr" ? T("Arriving in Madrid", "Llegada a Madrid") : T("Leaving Madrid", "Salida de Madrid")}</h3>
<p class="hk-big"><strong>${esc(long(r.k === "arr" ? arrDate(r.l) : r.l.date))}</strong> · <strong>${esc(r.k === "arr" ? r.l.arr : r.l.dep)}</strong></p>
<p class="hk-line">${esc(es ? r.who.n_es : r.who.n)} · ${esc(r.l.flight)} ${esc(r.l.airline)}</p>
<p class="muted">${r.k === "arr" ? `${esc(r.l.from)} → Madrid Barajas, ${esc(r.l.termTo || "")}. ${T("Local Madrid time.", "Hora local de Madrid.")}` : `Madrid Barajas, ${esc(r.l.termFrom || "")} → ${esc(r.l.to)}. ${T("Local Madrid time, so the flight leaves late on the night of this day.", "Hora local de Madrid: el vuelo sale a última hora de la noche de ese día.")}`}</p></article>`;
  el.innerHTML = `<h2>${T("Madrid airport: when we arrive and leave", "Aeropuerto de Madrid: cuándo llegamos y salimos")}</h2><p class="lede">${T("For Nene and Tita. Times are Madrid time, from our tickets. We will update this page if an airline changes anything.", "Para Nene y Tita. Las horas son de Madrid, según nuestros billetes. Actualizaremos esta página si una aerolínea cambia algo.")}</p><div class="plan-list hk-grid">${rows.map(card).join("")}</div>`;
}
