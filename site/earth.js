/* Explore the Earth: a turnable globe with the real 23.4 degree tilt. Slide through the year to see why Dunedin, Hong Kong, Madrid and Vitoria
   have different seasons, day lengths and sun heights. Pure Canvas 2D (each pixel of the sphere is looked up in a NASA picture of Earth).
   Nothing flashes; spinning is off by default and is slow. */
import { T, esc, es, ROOT, photos, photoSrc } from "./kit.js?v=12";

const PLACES = [
  { n: "Dunedin", ne: "Dunedin", lat: -45.87, lon: 170.5, c: "#ff8a00" }, { n: "Hong Kong", ne: "Hong Kong", lat: 22.32, lon: 114.17, c: "#ff3b30" },
  { n: "Madrid", ne: "Madrid", lat: 40.42, lon: -3.7, c: "#ffd60a" }, { n: "Vitoria", ne: "Vitoria", lat: 42.85, lon: -2.67, c: "#34c759" },
];
const TILT = 23.44 * Math.PI / 180, RAD = Math.PI / 180;
const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], MONTHS_ES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const dayLabel = d => { const dt = new Date(2027, 0, 1 + d); return dt.getDate() + " " + (es ? MONTHS_ES : MONTHS_EN)[dt.getMonth()]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], norm = a => { const l = Math.hypot(...a); return a.map(x => x / l); };

export async function renderEarth(root) {
  root.innerHTML = `<h2>${T("Why is it different? Explore the Earth", "¿Por qué es diferente? Explora la Tierra")}</h2>
    <p class="lede">${T("The Earth is tilted. Slide through the year and turn the globe: see when each place leans towards the Sun (summer) or away from it (winter). The red line is the equator.", "La Tierra está inclinada. Recorre el año y gira el globo: mira cuándo cada lugar se inclina hacia el Sol (verano) o se aleja de él (invierno). La línea roja es el ecuador.")}</p>
    <div class="earth"><div class="earth__stage"><canvas id="ecv" width="460" height="460" role="img" aria-label="${T("Turnable globe of the Earth showing the tilt and the Sun on the right", "Globo giratorio de la Tierra con la inclinación y el Sol a la derecha")}"></canvas><p class="muted earth__hint">${T("Drag to the right to turn the globe the way the Earth really spins (west to east).", "Arrastra a la derecha para girar el globo como gira la Tierra de verdad (de oeste a este).")}</p></div>
      <div class="earth__side"><label class="earth__lab">${T("Day of the year", "Día del año")}: <strong id="edate"></strong><input id="eday" type="range" min="0" max="364" value="172" step="1"></label>
        <p class="cluster"><button class="btn btn--ghost" data-d="79" type="button">${T("Spring equinox", "Equinoccio de primavera")}</button><button class="btn btn--ghost" data-d="171" type="button">${T("June solstice", "Solsticio de junio")}</button><button class="btn btn--ghost" data-d="265" type="button">${T("Autumn equinox", "Equinoccio de otoño")}</button><button class="btn btn--ghost" data-d="354" type="button">${T("December solstice", "Solsticio de diciembre")}</button></p>
        <label class="earth__spin"><input id="espin" type="checkbox"> ${T("Spin the Earth slowly (day and night)", "Girar la Tierra despacio (día y noche)")}</label>
        <div id="etable" class="earth__table"></div><p class="muted" id="enote"></p></div></div>`;
  const cv = root.querySelector("#ecv"), g = cv.getContext("2d"), W = cv.width, H = cv.height, CX = W / 2, CY = H / 2, R = 170;
  const P = await photos(), tp = P.find(p => p.id === "earth-tex"); const img = await new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = photoSrc(tp); });
  if (!img) { root.querySelector(".earth").innerHTML = `<p class="muted">${T("The Earth picture could not be loaded.", "No se pudo cargar la imagen de la Tierra.")}</p>`; return; }
  const oc = document.createElement("canvas"); oc.width = img.width; oc.height = img.height; const octx = oc.getContext("2d"); octx.drawImage(img, 0, 0); const tex = octx.getImageData(0, 0, oc.width, oc.height).data, TW = oc.width, TH = oc.height;
  const out = g.createImageData(W, H), od = out.data;
  let day = 172, spin = 0, spinning = false, drag = null;
  const axisFor = d => { const beta = (d - 172) / 365 * 2 * Math.PI; return norm([Math.sin(TILT) * Math.cos(beta), Math.cos(TILT), Math.sin(TILT) * Math.sin(beta)]); };
  const L = norm([1, 0.12, 0.28]);
  function draw() {
    const A = axisFor(day), B1 = norm(cross(A, [0, 0, 1])), B2 = cross(A, B1);
    od.fill(0);
    for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
      const x = (px - CX) / R, y = -(py - CY) / R, r2 = x * x + y * y; if (r2 > 1) continue; const z = Math.sqrt(1 - r2), n = [x, y, z];
      const lat = Math.asin(Math.max(-1, Math.min(1, dot(n, A)))), lon = Math.atan2(dot(n, B2), dot(n, B1)) - spin;
      let u = lon / (2 * Math.PI) + 0.5; u -= Math.floor(u); const v = 0.5 - lat / Math.PI, tx = Math.min(TW - 1, (u * TW) | 0), ty = Math.min(TH - 1, Math.max(0, (v * TH) | 0)), ti = (ty * TW + tx) * 4;
      const lit = dot(n, L), k = lit > 0.08 ? 1 : lit < -0.08 ? 0.16 : 0.16 + 0.84 * ((lit + 0.08) / 0.16), shade = k * (0.55 + 0.45 * Math.max(0, lit)), i = (py * W + px) * 4;
      let rr = tex[ti] * shade, gg = tex[ti + 1] * shade, bb = tex[ti + 2] * shade; if (k < 0.5) { bb += 14 * (1 - k); }
      if (Math.abs(lat) < 0.012) { rr = 235; gg = 40; bb = 40; } else if (Math.abs(Math.abs(lat) - TILT) < 0.006) { rr = rr * 0.6 + 255 * 0.4; gg = gg * 0.6 + 200 * 0.4; bb *= 0.6; }
      od[i] = rr; od[i + 1] = gg; od[i + 2] = bb; od[i + 3] = 255;
    }
    g.fillStyle = "#050b1f"; g.fillRect(0, 0, W, H); g.putImageData(out, 0, 0);
    /* the Sun, on the right */
    g.fillStyle = "#ffd34d"; g.beginPath(); g.arc(W - 30, CY - 40, 20, 0, 7); g.fill(); g.fillStyle = "#fff"; g.font = "700 14px system-ui, sans-serif"; g.textAlign = "right"; g.fillText(T("Sun", "Sol"), W - 10, CY - 8); g.strokeStyle = "rgba(255,211,77,.5)"; g.setLineDash([4, 6]); g.beginPath(); g.moveTo(W - 60, CY - 36); g.lineTo(CX + R + 24, CY - 10); g.stroke(); g.setLineDash([]);
    /* the axis */
    const ax = (t) => [CX + A[0] * R * t, CY - A[1] * R * t]; g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = 2; g.beginPath(); const p1 = ax(1.3), p2 = ax(-1.3); g.moveTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.stroke(); g.fillStyle = "#fff"; g.textAlign = "center"; g.fillText(T("North", "Norte"), p1[0], p1[1] - 6);
    /* places */
    PLACES.forEach(pl => { const la = pl.lat * RAD, lo = pl.lon * RAD + spin, c1 = Math.cos(la) * Math.cos(lo), c2 = Math.cos(la) * Math.sin(lo), s = Math.sin(la);
      const v = [B1[0] * c1 + B2[0] * c2 + A[0] * s, B1[1] * c1 + B2[1] * c2 + A[1] * s, B1[2] * c1 + B2[2] * c2 + A[2] * s]; if (v[2] < 0.05) return;
      const px = CX + v[0] * R, py = CY - v[1] * R; g.fillStyle = pl.c; g.strokeStyle = "#fff"; g.lineWidth = 2; g.beginPath(); g.arc(px, py, 7, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#fff"; g.textAlign = "left"; g.font = "700 14px system-ui, sans-serif"; g.strokeStyle = "#000"; g.lineWidth = 3; g.strokeText(es ? pl.ne : pl.n, px + 10, py + 4); g.fillText(es ? pl.ne : pl.n, px + 10, py + 4); });
    table();
  }
  function table() {
    const dcl = 23.44 * RAD * Math.sin(2 * Math.PI * (day - 80) / 365);
    root.querySelector("#edate").textContent = dayLabel(day);
    root.querySelector("#etable").innerHTML = `<table><thead><tr><th>${T("Place", "Lugar")}</th><th>${T("Sun at noon", "Sol al mediodía")}</th><th>${T("Daylight", "Luz del día")}</th><th>${T("Season", "Estación")}</th></tr></thead><tbody>` + PLACES.map(pl => {
      const la = pl.lat * RAD, elev = Math.max(0, 90 - Math.abs(pl.lat - dcl / RAD)), cosH = -Math.tan(la) * Math.tan(dcl), hrs = cosH >= 1 ? 0 : cosH <= -1 ? 24 : 2 * Math.acos(cosH) / RAD / 15;
      const nh = pl.lat > 0, q = day >= 80 && day < 172 ? 0 : day >= 172 && day < 265 ? 1 : day >= 265 && day < 355 ? 2 : 3;
      const names = [T("spring", "primavera"), T("summer", "verano"), T("autumn", "otoño"), T("winter", "invierno")], s = names[nh ? q : (q + 2) % 4];
      return `<tr><td><strong>${esc(es ? pl.ne : pl.n)}</strong></td><td>${Math.round(elev)}°</td><td>${hrs.toFixed(1)} h</td><td>${esc(s)}</td></tr>`;
    }).join("") + `</tbody></table>`;
    const tn = dcl > 0 ? T("The north (Spain, Hong Kong) leans towards the Sun: long days, high Sun, summer. The south (Dunedin) leans away: winter.", "El norte (España, Hong Kong) se inclina hacia el Sol: días largos, Sol alto y verano. El sur (Dunedin) se aleja: invierno.") : T("The south (Dunedin) leans towards the Sun: summer. The north (Spain, Hong Kong) leans away: shorter days, lower Sun, winter.", "El sur (Dunedin) se inclina hacia el Sol: verano. El norte (España, Hong Kong) se aleja: días más cortos, Sol más bajo e invierno.");
    root.querySelector("#enote").textContent = tn + " " + T("Hong Kong is close to the equator, so its seasons are mild.", "Hong Kong está cerca del ecuador, por eso sus estaciones son suaves.");
  }
  const sl = root.querySelector("#eday"); sl.addEventListener("input", () => { day = +sl.value; draw(); });
  root.querySelectorAll("[data-d]").forEach(b => b.addEventListener("click", () => { day = +b.dataset.d; sl.value = day; draw(); }));
  cv.style.touchAction = "none"; cv.addEventListener("pointerdown", e => { drag = e.clientX; cv.setPointerCapture(e.pointerId); }); cv.addEventListener("pointermove", e => { if (drag === null) return; const dx = e.clientX - drag; drag = e.clientX; if (dx > 0) { spin += dx / 90; draw(); } }); /* the Earth only turns one way, west to east, so only a drag to the right moves it */ cv.addEventListener("pointerup", () => drag = null);
  const reduced = document.documentElement.dataset.reducedMotion === "on" || matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sp = root.querySelector("#espin"); if (reduced) sp.disabled = true;
  let tm = 0; sp.addEventListener("change", () => { spinning = sp.checked; clearInterval(tm); if (spinning) tm = setInterval(() => { if (document.hidden) return; spin += 0.04; draw(); }, 60); });
  draw();
}
