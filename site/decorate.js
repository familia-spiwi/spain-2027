/* Every box gets a picture or an emoji: if a card has no thumbnail, no drawing and no emoji, an emoji that fits its title is added in front of the title. */
const ES = (localStorage.getItem("dl-lang") || "en") === "es";
const MAP = [
  [/hello|saying|greet|saludar|hola|nei hou/i, "👋"], [/name|nombre/i, "🏷️"], [/thank|gracias|m-goi/i, "🙏"], [/point|touch|señal|tocar/i, "👆"], [/chopstick|palillo/i, "🥢"], [/gift|number|regalo|número/i, "🎁"], [/fine|rule|norma|multa/i, "🚫"],
  [/restaurant|eating|tea|dim sum|comer|restaurante|food|dónde comer|where to eat/i, "🍜"], [/bill|cuenta/i, "🧾"], [/shoe|queue|zapato|cola/i, "👟"], [/traffic|tráfico|cross|road/i, "🚦"], [/pay|paying|pagar|octopus/i, "💳"], [/tip|propina/i, "💵"], [/bargain|regate|market/i, "🛍️"],
  [/hotel|stay|room|alojamiento/i, "🏨"], [/insurance|seguro/i, "🛡️"], [/bus|alsa/i, "🚌"], [/train|tren|alvia|mtr/i, "🚆"], [/flight|plane|airport|vuelo|avión|aeropuerto|fly/i, "✈️"], [/taxi|shuttle|lanzadera/i, "🚕"], [/map|mapa|google/i, "🗺️"],
  [/weather|climate|tiempo|clima|temperature/i, "🌦️"], [/money|currency|dinero|euro|dollar|dólar/i, "💰"], [/safety|emergency|hospital|doctor|seguridad|emergencia|careful|cuidar|ambulance/i, "🚑"], [/fact|curious|did you know|sabías|dato/i, "💡"],
  [/countdown|take-off|despegue/i, "🛫"], [/amount|convert|from|to|cantidad/i, "💱"], [/quiz|question|pregunta|cuestionario/i, "❓"], [/game|play|juego|jugar/i, "🎮"], [/learn|card|tarjeta|aprende/i, "📚"], [/moon|luna/i, "🌙"], [/sun|sol|day|night|día|noche/i, "☀️"], [/earth|tierra|season|estación/i, "🌍"],
  [/history|tiempo|historia|trip through time/i, "🏛️"], [/flag|bandera/i, "🚩"], [/photo|foto|picture/i, "📷"], [/mission|misión|ready|readiness/i, "🎯"], [/priorit|rank|order|prioridad/i, "⚖️"], [/free|gratis/i, "🆓"], [/penguin|pingüino/i, "🐧"], [/castle|castillo/i, "🏰"],
  [/boat|ferry|barco/i, "⛴️"], [/tram|tranvía|peak/i, "🚋"], [/language|spanish|english|idioma|español|inglés|word|palabra/i, "🗣️"], [/computer|digital|password|informática/i, "💻"], [/maths|number|sum|matemática/i, "🔢"], [/timeline|trip|route|viaje|recorrido/i, "🧭"],
];
const FALL = ["🌟", "🧭", "🎒", "✨", "📌", "🎈", "🔎"];
const hash = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const pic = c => [...c.querySelectorAll("img, canvas, svg, video")].some(e => !e.closest(".a11y-speak, button, .ra-fab, .emo, .flag, .lockic, a.pill"));
const hasEmoji = c => /\p{Extended_Pictographic}/u.test(c.innerText.slice(0, 14));
const emojiFor = t => { const m = MAP.find(([re]) => re.test(t)); return m ? m[1] : FALL[hash(t) % FALL.length]; };
function scan() {
  document.querySelectorAll("main .card, main .plan-card, main .tile, main .callout, main .tl__card").forEach(c => {
    if (c.dataset.emo || c.closest("dialog, .hud, .lab, .gate, .ra-fab, [hidden]") || c.classList.contains("mystery") || c.classList.contains("wx-note")) return;
    if (!c.getClientRects().length) return; const text = (c.innerText || "").trim(); if (text.length < 20) return; c.dataset.emo = "1";
    if (pic(c) || hasEmoji(c)) return;
    const h = c.querySelector("h2, h3, h4, strong, .tile__title") , base = h ? h.textContent : text.slice(0, 60);
    const e = document.createElement("span"); e.className = "emo"; e.setAttribute("aria-hidden", "true"); e.textContent = emojiFor(base) + " ";
    if (h) h.prepend(e); else c.prepend(e);
  });
}
scan(); let tm = 0; new MutationObserver(() => { clearTimeout(tm); tm = setTimeout(scan, 500); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
setTimeout(scan, 1500); setTimeout(scan, 4000);
