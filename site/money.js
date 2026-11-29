/* Live currency converter: New Zealand dollar, Hong Kong dollar and euro. Rates from open.er-api.com (free, no key).
   Only the request for the rates leaves the device. Rates are indicative, not what a bank or card will charge. */
import { T, esc, photos, photoSrc, txt } from "./kit.js?v=13";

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

/* money cards: unveil the notes, the coins and a bit of history of each currency */
const MONEY = [
  { id: "NZD", flag: "nz", en: "New Zealand dollar (NZ$)", es: "Dólar neozelandés (NZ$)", site: "https://www.rbnz.govt.nz/notes-and-coins", sitename: "Reserve Bank of New Zealand",
    notes: ["Notes: $5, $10, $20, $50 and $100. They are made of polymer (a kind of plastic), not paper, and have a clear window. Sir Edmund Hillary, who climbed Everest, is on the $5 note.", "Billetes: 5, 10, 20, 50 y 100 dólares. Son de polímero (un tipo de plástico), no de papel, y tienen una ventana transparente. Sir Edmund Hillary, que subió al Everest, sale en el billete de 5."], notesimg: null,
    coins: ["Coins: 10c, 20c, 50c, $1 and $2. The $1 coin shows a kiwi bird and the $2 coin a white heron called a kōtuku.", "Monedas: 10c, 20c, 50c, 1 y 2 dólares. La de 1 dólar lleva un kiwi y la de 2 dólares una garza blanca llamada kōtuku."], coinsimg: "cur-nzd-coins",
    history: ["Until 10 July 1967 New Zealand used pounds, shillings and pence (the old coin in the picture is from that time). Then it changed to dollars and cents, which are easier to count. Plastic notes started in 1999. People call the dollar the \"Kiwi\".", "Hasta el 10 de julio de 1967 Nueva Zelanda usaba libras, chelines y peniques (la moneda antigua de la foto es de esa época). Luego cambió a dólares y centavos, que son más fáciles de contar. Los billetes de plástico llegaron en 1999. A su dólar lo llaman «Kiwi»."] },
  { id: "HKD", flag: "hk", en: "Hong Kong dollar (HK$)", es: "Dólar de Hong Kong (HK$)", site: "https://www.hkma.gov.hk/eng/key-functions/banknotes-and-coins/", sitename: "Hong Kong Monetary Authority",
    notes: ["Notes: $10, $20, $50, $100, $500 and $1,000. Three banks print them, HSBC, Standard Chartered and Bank of China (Hong Kong), each with its own designs. The old note detail in the picture is from the 1890s.", "Billetes: 10, 20, 50, 100, 500 y 1.000 dólares. Los emiten tres bancos, HSBC, Standard Chartered y Bank of China (Hong Kong), cada uno con sus diseños. El detalle de billete antiguo de la foto es de la década de 1890."], notesimg: "cur-hkd-notes",
    coins: ["Coins: 10c, 20c, 50c, $1, $2, $5 and $10. Many show the bauhinia flower, the symbol of Hong Kong.", "Monedas: 10c, 20c, 50c, 1, 2, 5 y 10 dólares. Muchas llevan la flor bauhinia, el símbolo de Hong Kong."], coinsimg: "cur-hkd-coins",
    history: ["Since 1983 the Hong Kong dollar has been linked to the US dollar, about HK$7.8 for US$1, which keeps its value steady. Before 1997 the coins showed the British Queen; later they showed the bauhinia.", "Desde 1983 el dólar de Hong Kong está ligado al dólar estadounidense, unos 7,8 HK$ por 1 US$, lo que mantiene estable su valor. Antes de 1997 las monedas llevaban a la reina británica; después, la bauhinia."] },
  { id: "EUR", flag: "es", en: "Euro (€)", es: "Euro (€)", site: "https://www.ecb.europa.eu/euro/banknotes/html/index.en.html", sitename: "European Central Bank",
    notes: ["Notes: €5, €10, €20, €50, €100 and €200 (the €500 is no longer printed but still works). The pictures show windows, gates and bridges in European styles, not real buildings.", "Billetes: 5, 10, 20, 50, 100 y 200 euros (el de 500 ya no se imprime pero sigue valiendo). Las imágenes muestran ventanas, puertas y puentes de estilos europeos, no edificios reales."], notesimg: "cur-eur-notes",
    coins: ["Coins: 1c, 2c, 5c, 10c, 20c, 50c, €1 and €2. One side is the same everywhere; the other is national. Spanish coins show Cervantes, the cathedral of Santiago de Compostela and the King.", "Monedas: 1c, 2c, 5c, 10c, 20c, 50c, 1 y 2 euros. Una cara es igual en todas partes; la otra es nacional. Las monedas españolas llevan a Cervantes, la catedral de Santiago de Compostela y al Rey."], coinsimg: null,
    history: ["The euro started as money on paper in 1999, and notes and coins arrived on 1 January 2002. Many countries share it, so the same money works in Spain and in many of its neighbours.", "El euro empezó como dinero en papel en 1999, y los billetes y las monedas llegaron el 1 de enero de 2002. Lo comparten muchos países, así que el mismo dinero sirve en España y en muchos vecinos."] },
];
export async function renderCurrencies(root) {
  const P = await photos().catch(() => []); const pic = id => P.find(p => p.id === id);
  root.innerHTML = `<h2>${T("Know your money", "Conoce tu dinero")}</h2><div class="cur-grid">${MONEY.map(c => `<article class="card cur-card" data-theme="${c.flag === "es" ? "spain" : c.flag}"><h3>${esc(T(c.en, c.es))}</h3>
    <p class="cluster"><button class="btn" data-k="notes" type="button" aria-expanded="false">${T("Unveil the notes", "Descubre los billetes")}</button><button class="btn" data-k="coins" type="button" aria-expanded="false">${T("Unveil the coins", "Descubre las monedas")}</button><button class="btn btn--ghost" data-k="history" type="button" aria-expanded="false">${T("A bit of history", "Un poco de historia")}</button></p>
    ${["notes", "coins", "history"].map(k => { const im = c[k + "img"] && pic(c[k + "img"]); return `<div class="cur-panel" data-p="${k}" hidden>${im ? `<img src="${photoSrc(im)}" alt="${esc(txt(im, "name"))}" loading="lazy"><p class="muted">${esc(txt(im, "name"))}. ${T("Photo:", "Foto:")} ${esc(im.author)}, ${esc(im.license)}</p>` : ""}<p>${esc(T(c[k][0], c[k][1]))}</p></div>`; }).join("")}
    <p class="muted">${T("We could not find free-to-use photos of the current notes and coins, because central banks keep the copyright. ", "No encontramos fotos libres de los billetes y monedas actuales, porque los bancos centrales conservan los derechos. ")}<a href="${c.site}" target="_blank" rel="noopener">${T("See the real notes and coins on the official page:", "Mira los billetes y monedas reales en la página oficial:")} ${esc(c.sitename)}</a></p></article>`).join("")}</div>`;
  root.querySelectorAll(".cur-card").forEach(card => card.querySelectorAll("[data-k]").forEach(b => b.addEventListener("click", () => { const panel = card.querySelector(`[data-p="${b.dataset.k}"]`), open = panel.hidden; panel.hidden = !open; b.setAttribute("aria-expanded", String(open)); })));
}
