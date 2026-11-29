/* Live currency converter: New Zealand dollar, Hong Kong dollar and euro. Rates from open.er-api.com (free, no key).
   Only the request for the rates leaves the device. Rates are indicative, not what a bank or card will charge. */
import { T, esc } from "./kit.js?v=10";

const CUR = [["NZD", "NZ$", "New Zealand dollar", "Dólar neozelandés"], ["HKD", "HK$", "Hong Kong dollar", "Dólar de Hong Kong"], ["EUR", "€", "Euro", "Euro"]];
async function rates() {
  const c = JSON.parse(localStorage.getItem("spain27-fx") || "null");
  if (c && Date.now() - c.t < 3600000) return c;
  const d = await fetch("https://open.er-api.com/v6/latest/NZD").then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
  if (d.result !== "success") throw new Error("fx");
  const o = { t: Date.now(), nzd: { NZD: 1, HKD: d.rates.HKD, EUR: d.rates.EUR }, upd: d.time_last_update_utc };
  localStorage.setItem("spain27-fx", JSON.stringify(o)); return o;
}
export async function renderMoney(root) {
  root.innerHTML = `<h2>${T("Money: live exchange rates", "Dinero: tipos de cambio en directo")}</h2><div id="fxbody"><p class="muted">${T("Loading the rates...", "Cargando los tipos...")}</p></div>`;
  const body = root.querySelector("#fxbody");
  let R;
  try { R = await rates(); } catch { body.innerHTML = `<p class="muted">${T("The rates could not be loaded (are you offline?).", "No se pudieron cargar los tipos (¿sin conexión?).")}</p>`; return; }
  const rate = (a, b) => R.nzd[b] / R.nzd[a], fmt = n => n >= 100 ? n.toFixed(0) : n.toFixed(2);
  const cards = [["NZD", "HKD"], ["NZD", "EUR"], ["EUR", "HKD"], ["HKD", "EUR"]].map(([a, b]) => `<article class="card plan-card"><p class="muted">1 ${a}</p><p class="wx-temp"><strong>${rate(a, b).toFixed(3)} ${b}</strong></p></article>`).join("");
  const opt = (sel) => CUR.map(c => `<option value="${c[0]}" ${c[0] === sel ? "selected" : ""}>${c[0]} (${c[1]})</option>`).join("");
  body.innerHTML = `<div class="wx-grid">${cards}</div>
    <div class="card fx-conv"><label>${T("Amount", "Cantidad")} <input id="fxa" class="reset-input" type="number" inputmode="decimal" value="100" min="0"></label>
      <label>${T("From", "De")} <select id="fxf" class="reset-input">${opt("NZD")}</select></label><label>${T("To", "A")} <select id="fxt" class="reset-input">${opt("HKD")}</select></label>
      <p class="wx-temp" id="fxr" aria-live="polite"></p></div>
    <p class="muted">${T("Updated", "Actualizado")}: ${esc(R.upd || new Date(R.t).toUTCString())}. ${T("Indicative rates: banks and cards add fees and use their own rates. Check before you pay.", "Tipos orientativos: bancos y tarjetas añaden comisiones y usan los suyos. Compruébalo antes de pagar.")} <a href="https://www.exchangerate-api.com" target="_blank" rel="noopener">Rates By Exchange Rate API</a></p>`;
  const calc = () => { const a = +body.querySelector("#fxa").value || 0, f = body.querySelector("#fxf").value, t = body.querySelector("#fxt").value; body.querySelector("#fxr").textContent = `${fmt(a)} ${f} = ${fmt(a * rate(f, t))} ${t}`; };
  ["#fxa", "#fxf", "#fxt"].forEach(s => body.querySelector(s).addEventListener("input", calc)); calc();
}
