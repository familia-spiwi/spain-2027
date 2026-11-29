/* Interactive science simulations (in the spirit of PhET): sliders change a live picture. Each one is placed on the page where it fits.
   Mount with <section data-sim="name"></section> and call mountSims(). Nothing flashes; animation is gentle and off with Reduce motion. */
import { T, es, esc, photos, photoSrc, mark } from "./kit.js?v=13";
const RAD = Math.PI / 180, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const reduced = () => document.documentElement.dataset.reducedMotion === "on" || matchMedia("(prefers-reduced-motion: reduce)").matches;
const MON = es ? ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"] : ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const dayStr = d => { const x = new Date(2027, 0, 1 + d); return x.getDate() + " " + MON[x.getMonth()]; };
/* generic builder: title, intro, controls, and a draw(ctx, values, t) that may return a text for the readout */
function sim(el, { id, title, intro, controls, draw, anim, w = 640, h = 340, note }) {
  el.classList.add("lab"); el.innerHTML = `<h2>${title}</h2><p class="muted">${intro}</p><div class="lab__grid sim"><div class="sim__ctl">${controls.map(c => c.type === "buttons" ? `<p class="cluster">${c.items.map(([k, l]) => `<button class="btn btn--ghost" type="button" data-set="${k}">${l}</button>`).join("")}</p>` : `<label class="lslider"><span>${c.label}: <b data-v="${c.id}"></b></span><input type="range" id="${id}-${c.id}" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.val}"></label>`).join("")}<div class="sim__out" aria-live="polite"></div>${note ? `<p class="muted">${note}</p>` : ""}</div><div><canvas width="${w}" height="${h}" role="img" aria-label="${esc(title)}"></canvas></div></div>`;
  const cv = el.querySelector("canvas"), ctx = cv.getContext("2d"), out = el.querySelector(".sim__out"), V = {};
  const read = () => { controls.forEach(c => { if (c.type === "buttons") return; const r = el.querySelector(`#${id}-${c.id}`); V[c.id] = +r.value; el.querySelector(`[data-v="${c.id}"]`).textContent = c.fmt ? c.fmt(V[c.id]) : V[c.id]; }); };
  let t = 0; const paint = () => { read(); const o = draw(ctx, V, t); if (o !== undefined) out.innerHTML = o; };
  el.addEventListener("input", paint); el.querySelectorAll("[data-set]").forEach(b => b.addEventListener("click", () => { const [k, v] = b.dataset.set.split(":"); el.querySelector(`#${id}-${k}`).value = v; paint(); mark("found", "sim-" + id, 1); }));
  paint();
  if (anim && !reduced()) { let on = false; new IntersectionObserver(es2 => { on = es2[0].isIntersecting; }).observe(el); let last = performance.now(); const loop = ts => { const dt = Math.min(0.05, (ts - last) / 1000); last = ts; if (on && !document.hidden) { t += dt; paint(); } requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
  return { paint };
}
const bar = (label, val, max, unit, color) => `<div class="lbar"><span>${label}</span><span class="lbar__t"><i style="width:${clamp(val / max * 100, 0, 100)}%;background:${color || "#1e88e5"}"></i></span><b>${val.toFixed(1)} ${unit}</b></div>`;
const arrow = (c, x1, y1, x2, y2, col, lab) => { c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 4; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); const a = Math.atan2(y2 - y1, x2 - x1); c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - 12 * Math.cos(a - 0.4), y2 - 12 * Math.sin(a - 0.4)); c.lineTo(x2 - 12 * Math.cos(a + 0.4), y2 - 12 * Math.sin(a + 0.4)); c.fill(); if (lab) { c.font = "700 13px system-ui"; c.fillText(lab, x2 + 6, y2 + 4); } };

/* 1. moon: Sun, Earth and Moon seen from above, and the phase we see */
const NEW0 = Date.UTC(2000, 0, 6, 18, 14), SYN = 29.530588853;
function moonOrbit(el) {
  sim(el, { id: "mo", title: T("Moon orbit: why the Moon changes shape", "Órbita de la Luna: por qué cambia de forma"), intro: T("Slide the Moon around the Earth. The Sun always lights half of the Moon. What we see from Earth depends on where the Moon is.", "Mueve la Luna alrededor de la Tierra. El Sol siempre ilumina media Luna. Lo que vemos desde la Tierra depende de dónde esté."),
    controls: [{ id: "age", label: T("Days since new moon", "Días desde la luna nueva"), min: 0, max: 29.5, step: 0.5, val: 7, fmt: v => v + " d" }, { type: "buttons", items: [["age:0", T("New moon", "Luna nueva")], ["age:7.4", T("First quarter", "Cuarto creciente")], ["age:14.8", T("Full moon", "Luna llena")], ["age:22", T("Last quarter", "Cuarto menguante")]] }],
    draw(c, v) {
      const a = v.age, th = 2 * Math.PI * a / SYN; c.fillStyle = "#0b1030"; c.fillRect(0, 0, 640, 340);
      c.fillStyle = "#ffd34d"; c.beginPath(); c.arc(40, 170, 34, 0, 7); c.fill(); c.strokeStyle = "rgba(255,211,77,.45)"; c.lineWidth = 3; for (let y = 60; y <= 280; y += 40) { c.beginPath(); c.moveTo(80, y); c.lineTo(250, y); c.stroke(); }
      const ex = 330, ey = 170; c.strokeStyle = "rgba(255,255,255,.3)"; c.setLineDash([5, 6]); c.beginPath(); c.arc(ex, ey, 100, 0, 7); c.stroke(); c.setLineDash([]);
      c.fillStyle = "#2e7bd6"; c.beginPath(); c.arc(ex, ey, 26, 0, 7); c.fill(); c.fillStyle = "#3fa34d"; c.beginPath(); c.arc(ex - 6, ey - 4, 10, 0, 7); c.fill();
      const mx = ex - 100 * Math.cos(th), my = ey - 100 * Math.sin(th); c.fillStyle = "#555"; c.beginPath(); c.arc(mx, my, 14, 0, 7); c.fill(); c.fillStyle = "#f4f1df"; c.beginPath(); c.arc(mx, my, 14, Math.PI / 2, Math.PI * 1.5); c.fill();
      c.fillStyle = "#fff"; c.font = "700 13px system-ui"; c.fillText(T("Sun", "Sol"), 20, 218); c.fillText(T("Earth", "Tierra"), ex - 18, ey + 46); c.fillText(T("Moon", "Luna"), mx + 18, my);
      const ill = (1 - Math.cos(th)) / 2, k = 1 - 2 * ill, waxing = a < SYN / 2, cx = 520, cy = 170, R = 70; c.fillStyle = "#fff"; c.fillText(T("What we see from Earth", "Lo que vemos desde la Tierra"), 440, 70);
      c.fillStyle = "#2a2f4a"; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill(); c.save(); c.beginPath(); c.arc(cx, cy, R, 0, 7); c.clip(); c.fillStyle = "#f4f1df"; c.beginPath(); if (waxing) c.arc(cx, cy, R, -Math.PI / 2, Math.PI / 2, false); else c.arc(cx, cy, R, Math.PI / 2, Math.PI * 1.5, false); c.closePath(); c.fill(); c.fillStyle = k > 0 ? "#2a2f4a" : "#f4f1df"; c.beginPath(); c.ellipse(cx, cy, Math.abs(k) * R, R, 0, 0, 7); c.fill(); c.restore();
      const nm = a < 1 || a > SYN - 1 ? T("New moon", "Luna nueva") : Math.abs(a - SYN / 2) < 1 ? T("Full moon", "Luna llena") : Math.abs(a - 7.4) < 1 ? T("First quarter", "Cuarto creciente") : Math.abs(a - 22.1) < 1 ? T("Last quarter", "Cuarto menguante") : waxing ? T("Waxing: growing", "Creciente") : T("Waning: shrinking", "Menguante");
      return `<p><strong>${nm}</strong></p>` + bar(T("Lit part we can see", "Parte iluminada que vemos"), ill * 100, 100, "%", "#fdd835");
    }, h: 340 });
}
/* 2. how planes fly */
function flySim(el) {
  const pts = Array.from({ length: 90 }, (_, i) => ({ x: Math.random() * 640, y: 20 + (i / 90) * 300 + Math.random() * 6, o: Math.random() }));
  sim(el, { id: "fl", anim: true, title: T("How does a plane fly?", "¿Cómo vuela un avión?"), intro: T("Air flows over the wing. Change the speed and the tilt of the wing (angle) and watch lift, weight and drag. Lift must be bigger than weight to climb!", "El aire pasa sobre el ala. Cambia la velocidad y la inclinación del ala (ángulo) y mira la sustentación, el peso y el rozamiento. ¡La sustentación debe superar al peso para subir!"),
    controls: [{ id: "spd", label: T("Speed", "Velocidad"), min: 100, max: 800, step: 10, val: 400, fmt: v => v + " km/h" }, { id: "ang", label: T("Wing angle", "Ángulo del ala"), min: -5, max: 22, step: 1, val: 5, fmt: v => v + "°" }],
    draw(c, v, t) {
      const g = c.createLinearGradient(0, 0, 0, 340); g.addColorStop(0, "#7cc4ff"); g.addColorStop(1, "#dff2ff"); c.fillStyle = g; c.fillRect(0, 0, 640, 340);
      const ang = v.ang * RAD, sp = v.spd / 400; c.fillStyle = "rgba(255,255,255,.9)";
      pts.forEach(p => { p.x = (p.x + sp * 160 * 0.016) % 640; const dx = p.x - 320, dy = p.y - 170, near = Math.exp(-(dx * dx) / 9000) * Math.exp(-(dy * dy) / 2500); const yy = p.y + (dy < 0 ? -1 : 1) * near * (12 + v.ang * 1.5) * (dy < 0 ? 1 : 0.6); c.fillRect(p.x, yy, 14 * sp + 6, 2); });
      c.save(); c.translate(320, 170); c.rotate(-ang); c.fillStyle = "#37474f"; c.beginPath(); c.moveTo(-120, 4); c.quadraticCurveTo(-60, -26, 40, -10); c.quadraticCurveTo(100, -2, 130, 4); c.quadraticCurveTo(0, 14, -120, 4); c.fill(); c.restore();
      const CL = v.ang <= 14 ? 0.12 * (v.ang + 2) : Math.max(0.2, 0.12 * 16 - (v.ang - 14) * 0.25), lift = CL * (v.spd / 100) ** 2 * 6, drag = (0.02 + 0.004 * v.ang * v.ang / 4) * (v.spd / 100) ** 2 * 3, weight = 100;
      arrow(c, 320, 170, 320, 170 - clamp(lift, 0, 150), "#2e7d32", T("Lift", "Sustentación")); arrow(c, 320, 170, 320, 170 + weight * 0.8, "#c62828", T("Weight", "Peso")); arrow(c, 320, 170, 320 - clamp(drag, 0, 140), 170, "#6a1b9a", T("Drag", "Rozamiento"));
      return bar(T("Lift", "Sustentación"), lift, 200, "", "#43a047") + bar(T("Weight", "Peso"), weight, 200, "", "#e53935") + bar(T("Drag", "Rozamiento"), drag, 200, "", "#8e24aa") + `<p><strong>${lift > weight ? T("The plane climbs.", "El avión sube.") : lift > weight * 0.9 ? T("It flies level.", "Vuela nivelado.") : T("Not enough lift: it sinks.", "Poca sustentación: baja.")}</strong>${v.ang > 14 ? " " + T("Too tilted: the air stops flowing smoothly (a stall)!", "Demasiado inclinada: el aire deja de fluir bien (¡entrada en pérdida!)") : ""}</p>`;
    } });
}
/* 3. day and night on the whole world */
let EARTH = null;
function dayNight(el) {
  sim(el, { id: "dn", title: T("Day and night around the world", "Día y noche en todo el mundo"), intro: T("Slide the time (UTC, the world's clock) and the date. The dark part of the map is night. Where are Dunedin, Hong Kong, Madrid and Vitoria?", "Mueve la hora (UTC, el reloj del mundo) y la fecha. La parte oscura del mapa es la noche. ¿Dónde están Dunedin, Hong Kong, Madrid y Vitoria?"),
    controls: [{ id: "utc", label: T("Time in UTC", "Hora UTC"), min: 0, max: 23.75, step: 0.25, val: 12, fmt: v => String(Math.floor(v)).padStart(2, "0") + ":" + String(Math.round((v % 1) * 60)).padStart(2, "0") }, { id: "day", label: T("Day of the year", "Día del año"), min: 0, max: 364, step: 1, val: 160, fmt: dayStr }],
    draw(c, v) {
      const W = 640, H = 320; c.fillStyle = "#050b1f"; c.fillRect(0, 0, 640, 340);
      if (!EARTH) { photos().then(P => { const p = P.find(x => x.id === "earth-tex"); const i = new Image(); i.onload = () => { EARTH = i; el._p && el._p(); }; i.src = photoSrc(p); }); return T("Loading the map...", "Cargando el mapa..."); }
      c.drawImage(EARTH, 0, 0, W, H); const dcl = 23.44 * RAD * Math.sin(2 * Math.PI * (284 + v.day) / 365), cell = 8; c.fillStyle = "rgba(5,10,35,.62)";
      for (let y = 0; y < H; y += cell) for (let x = 0; x < W; x += cell) { const lat = (0.5 - (y + cell / 2) / H) * Math.PI, lon = ((x + cell / 2) / W - 0.5) * 2 * Math.PI, Hh = lon + (v.utc - 12) * 15 * RAD, se = Math.sin(lat) * Math.sin(dcl) + Math.cos(lat) * Math.cos(dcl) * Math.cos(Hh); if (se < 0) { c.globalAlpha = clamp(-se * 6, 0.15, 0.62) ; c.fillRect(x, y, cell, cell); } }
      c.globalAlpha = 1; const PL = [["Dunedin", -45.9, 170.5, 12], ["Hong Kong", 22.3, 114.2, 8], ["Madrid", 40.4, -3.7, 2], ["Vitoria", 42.8, -2.7, 2]]; let txt = "";
      PL.forEach(([n, la, lo, tz]) => { const x = (lo / 360 + 0.5) * W, y = (0.5 - la / 180) * H, Hh = lo * RAD + (v.utc - 12) * 15 * RAD, se = Math.sin(la * RAD) * Math.sin(dcl) + Math.cos(la * RAD) * Math.cos(dcl) * Math.cos(Hh), day = se > 0; c.fillStyle = day ? "#ffd34d" : "#9fb4ff"; c.strokeStyle = "#fff"; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); c.stroke(); c.fillStyle = "#fff"; c.font = "700 12px system-ui"; c.fillText(n, x + 9, y + 4);
        const lt = (v.utc + tz) % 24; txt += `<p>${esc(n)}: <strong>${String(Math.floor(lt)).padStart(2, "0")}:${String(Math.round((lt % 1) * 60)).padStart(2, "0")}</strong> · ${day ? T("day", "día") : T("night", "noche")}</p>`; });
      return txt;
    } });
  el._p = () => el.dispatchEvent(new Event("input", { bubbles: true }));
}
/* 4. why ships float (Star Ferry) */
function boat(el) {
  sim(el, { id: "bt", anim: true, title: T("Why does a ferry float?", "¿Por qué flota un ferry?"), intro: T("A boat floats when the water it pushes away weighs as much as the boat. Load the Star Ferry with passengers and see how deep it sinks. Salty sea water holds a boat up better than fresh water!", "Un barco flota cuando el agua que desplaza pesa lo mismo que el barco. Carga el Star Ferry con pasajeros y mira cuánto se hunde. ¡El agua salada sostiene mejor que la dulce!"),
    controls: [{ id: "pas", label: T("Passengers", "Pasajeros"), min: 0, max: 900, step: 10, val: 200 }, { id: "den", label: T("Water", "Agua"), min: 1000, max: 1030, step: 5, val: 1025, fmt: v => v >= 1020 ? T("salty sea", "mar salado") : T("fresh water", "agua dulce") }],
    draw(c, v, t) {
      const mass = 120000 + v.pas * 75, area = 95, draft = mass / (v.den * area), over = draft > 1.7; c.fillStyle = "#9bd3ff"; c.fillRect(0, 0, 640, 340); const wl = 190 + (over ? Math.min(60, (draft - 1.7) * 80) * Math.min(1, t * 0.3 % 4) : 0);
      const bobY = Math.sin(t * 2) * 3, hullTop = wl - 60 + draft * 30 - 30 + bobY; c.fillStyle = "#fff"; rr(c, 210, hullTop - 40, 220, 40, 6); c.fill(); c.fillStyle = "#1e88e5"; rr(c, 230, hullTop - 70, 140, 30, 6); c.fill(); c.fillStyle = "#e53935"; c.fillRect(300, hullTop - 90, 20, 20); c.fillStyle = "#37474f"; c.beginPath(); c.moveTo(190, hullTop - 6); c.lineTo(450, hullTop - 6); c.lineTo(420, hullTop + 40); c.lineTo(220, hullTop + 40); c.fill();
      c.fillStyle = "rgba(20,110,200,.78)"; c.beginPath(); c.moveTo(0, wl); for (let x = 0; x <= 640; x += 16) c.lineTo(x, wl + Math.sin(x / 30 + t * 2) * 4); c.lineTo(640, 340); c.lineTo(0, 340); c.fill();
      arrow(c, 540, 120, 540, 60, "#2e7d32", T("Water pushes up", "El agua empuja")); arrow(c, 540, 120, 540, 190, "#c62828", T("Weight", "Peso"));
      return bar(T("Boat and people weigh", "Pesan barco y gente"), mass / 1000, 260, T("tonnes", "toneladas"), "#fb8c00") + bar(T("How deep it sits", "Cuánto se hunde"), draft, 2.5, "m", "#1e88e5") + `<p><strong>${over ? T("Overloaded! The ferry would sink: that is why there is a passenger limit.", "¡Sobrecargado! El ferry se hundiría: por eso hay un límite de pasajeros.") : T("It floats safely.", "Flota con seguridad.")}</strong></p>`;
    } });
}
/* 5. the Peak Tram on a slope */
function tram(el) {
  sim(el, { id: "tr", title: T("The Peak Tram: forces on a slope", "El Peak Tram: fuerzas en una cuesta"), intro: T("The Peak Tram climbs a very steep hill (up to about 27 degrees). Change the slope and the weight, and see how hard the cable must pull.", "El Peak Tram sube una colina muy empinada (hasta unos 27 grados). Cambia la pendiente y el peso y mira cuánto tiene que tirar el cable."),
    controls: [{ id: "ang", label: T("Slope", "Pendiente"), min: 0, max: 45, step: 1, val: 27, fmt: v => v + "°" }, { id: "m", label: T("Weight of the tram", "Peso del tranvía"), min: 2000, max: 12000, step: 500, val: 8000, fmt: v => v + " kg" }],
    draw(c, v) {
      c.fillStyle = "#cde8ff"; c.fillRect(0, 0, 640, 340); const a = v.ang * RAD, bx = 60, by = 300, L = 520, ex = bx + L * Math.cos(a), ey = by - L * Math.sin(a); c.fillStyle = "#6b8e4e"; c.beginPath(); c.moveTo(bx, by); c.lineTo(ex, ey); c.lineTo(ex, 340); c.lineTo(bx, 340); c.fill(); c.strokeStyle = "#444"; c.lineWidth = 5; c.beginPath(); c.moveTo(bx, by); c.lineTo(ex, ey); c.stroke();
      const px = bx + 0.55 * L * Math.cos(a), py = by - 0.55 * L * Math.sin(a); c.save(); c.translate(px, py); c.rotate(-a); c.fillStyle = "#c62828"; rr(c, -45, -48, 90, 44, 6); c.fill(); c.fillStyle = "#fff"; c.fillRect(-35, -40, 20, 16); c.fillRect(-8, -40, 20, 16); c.fillRect(19, -40, 20, 16); c.restore();
      const g = 9.8, W = v.m * g, along = W * Math.sin(a), normal = W * Math.cos(a), s = 0.0009; const cx = px, cy = py - 30; arrow(c, cx, cy, cx, cy + W * s, "#c62828", T("Weight", "Peso")); arrow(c, cx, cy, cx - along * s * Math.cos(a) * -1, cy + along * s * Math.sin(a) * 1, "#fb8c00", T("Down the slope", "Cuesta abajo")); arrow(c, cx, cy, cx - normal * s * Math.sin(a) * 1, cy - normal * s * Math.cos(a) * 1, "#1e88e5", T("Track pushes", "La vía empuja"));
      return bar(T("Weight", "Peso"), W / 1000, 120, "kN", "#e53935") + bar(T("Pull needed on the cable (down-slope part)", "Tirón necesario del cable (parte cuesta abajo)"), along / 1000, 120, "kN", "#fb8c00") + `<p class="muted">${T("Along the slope = weight × sin(angle). The steeper, the harder the cable pulls.", "A lo largo de la cuesta = peso × sen(ángulo). Cuanto más empinada, más tira el cable.")}</p>`;
    } });
}
const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); };
/* 6. climate lines for the five places */
const CL = [["Dunedin", 11, 4.3, 0, "#ff8a00"], ["Auckland", 15.5, 4.5, 0, "#00acc1"], ["Hong Kong", 23.5, 7.5, 1, "#e53935"], ["Madrid", 15.5, 9.7, 1, "#fdd835"], ["Vitoria", 12, 6.5, 1, "#43a047"]];
function climate(el) {
  sim(el, { id: "cl", title: T("Climate chart: the seasons of our five places", "Gráfico del clima: las estaciones de nuestros cinco sitios"), intro: T("Each line is an average day through the year (rounded, approximate). Slide the month. Dunedin and Auckland are warm when Spain is cold!", "Cada línea es un día medio a lo largo del año (redondeado, aproximado). Mueve el mes. ¡Dunedin y Auckland están cálidos cuando España está fría!"),
    controls: [{ id: "m", label: T("Month", "Mes"), min: 0, max: 11, step: 0.1, val: 5.5, fmt: v => MON[Math.round(v) % 12] }],
    draw(c, v) {
      c.fillStyle = "#fff"; c.fillRect(0, 0, 640, 340); const x0 = 50, x1 = 610, y0 = 300, y1 = 30, X = m => x0 + m / 11 * (x1 - x0), Y = t => y0 - (t + 5) / 40 * (y0 - y1); c.strokeStyle = "#dde3ea"; c.fillStyle = "#667"; c.font = "11px system-ui"; c.textAlign = "right";
      for (let t = 0; t <= 35; t += 5) { c.beginPath(); c.moveTo(x0, Y(t)); c.lineTo(x1, Y(t)); c.stroke(); c.fillText(t + "°", x0 - 6, Y(t) + 4); } c.textAlign = "center"; MON.forEach((m, i) => c.fillText(m, X(i), y0 + 16));
      const f = (p, m) => p[1] + p[2] * Math.cos(2 * Math.PI * (m + 0.5 - (p[3] ? 6.5 : 0.5)) / 12); let txt = "";
      CL.forEach(p => { c.strokeStyle = p[4]; c.lineWidth = 3; c.beginPath(); for (let i = 0; i <= 44; i++) { const m = i / 4; i ? c.lineTo(X(m), Y(f(p, m))) : c.moveTo(X(m), Y(f(p, m))); } c.stroke(); const T0 = f(p, v.m); c.fillStyle = p[4]; c.beginPath(); c.arc(X(v.m), Y(T0), 6, 0, 7); c.fill(); txt += `<p><span class="dot" style="background:${p[4]}"></span>${p[0]}: <strong>${T0.toFixed(0)} °C</strong></p>`; });
      c.strokeStyle = "rgba(0,0,0,.35)"; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(X(v.m), y1); c.lineTo(X(v.m), y0); c.stroke(); c.setLineDash([]); return txt;
    } });
}
/* 7. why the poles are cold: the same sunlight spread over more ground */
function sunAngle(el) {
  sim(el, { id: "sa", title: T("Why is it colder far from the equator?", "¿Por qué hace más frío lejos del ecuador?"), intro: T("The same beam of sunshine lands on the ground. Near the equator the Sun is high, so the beam is small and strong. Far away it hits at a low angle, so it spreads out and warms less.", "El mismo haz de sol cae sobre el suelo. Cerca del ecuador el Sol está alto: el haz es pequeño y fuerte. Lejos llega bajo, se reparte y calienta menos."),
    controls: [{ id: "lat", label: T("Latitude (distance from the equator)", "Latitud (distancia al ecuador)"), min: 0, max: 80, step: 1, val: 42, fmt: v => v + "°" }, { type: "buttons", items: [["lat:22", "Hong Kong"], ["lat:41", "Madrid"], ["lat:46", "Dunedin"]] }],
    draw(c, v) {
      c.fillStyle = "#0b1030"; c.fillRect(0, 0, 640, 340); const el2 = Math.max(6, 90 - v.lat) * RAD, bw = 70; c.fillStyle = "#ffd34d"; c.beginPath(); c.arc(80, 60, 28, 0, 7); c.fill();
      const gx = 330, gy = 280, gl = bw / Math.sin(el2); c.fillStyle = "rgba(255,211,77,.35)"; c.beginPath(); c.moveTo(80, 60 - bw / 2 + 20); c.lineTo(80, 60 + bw / 2 + 20); c.lineTo(gx + gl / 2, gy); c.lineTo(gx - gl / 2, gy); c.fill(); c.strokeStyle = "#ffd34d"; c.lineWidth = 2; for (let i = 0; i <= 4; i++) { const t = i / 4; c.beginPath(); c.moveTo(80, 60 - bw / 2 + 20 + t * bw); c.lineTo(gx - gl / 2 + t * gl, gy); c.stroke(); }
      c.fillStyle = "#4b9a52"; c.fillRect(100, gy, 500, 40); c.fillStyle = "#ff8a00"; c.fillRect(gx - gl / 2, gy - 4, gl, 8); c.fillStyle = "#fff"; c.font = "700 13px system-ui"; c.textAlign = "center"; c.fillText(T("Sunlight spread over this much ground", "Luz del sol repartida en este suelo"), gx, gy + 30);
      const spread = 1 / Math.sin(el2); return bar(T("Sun height in the sky", "Altura del Sol"), el2 / RAD, 90, "°", "#ff8a00") + bar(T("Spread of the same sunshine", "Reparto de la misma luz"), spread, 10, "×", "#e53935") + `<p class="muted">${T("A lower Sun spreads the same energy over more ground, so each patch gets less heat.", "Un Sol más bajo reparte la misma energía en más suelo, así que cada trozo recibe menos calor.")}</p>`;
    } });
}
const SIMS = { moon: moonOrbit, fly: flySim, daynight: dayNight, boat, tram, climate, sun: sunAngle };
export function mountSims(root = document) { root.querySelectorAll("[data-sim]").forEach(el => { if (el.dataset.mounted) return; el.dataset.mounted = "1"; const f = SIMS[el.dataset.sim]; if (!f) return; const io = new IntersectionObserver(e => { if (e[0].isIntersecting) { io.disconnect(); f(el); } }, { rootMargin: "300px" }); io.observe(el); }); }
export { SIMS };
