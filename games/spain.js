/* Game: SPAIN'S RUSSIAN DOLLS - country, comunidad autónoma, province, city. Real flags, explained for a 7-year-old. */
import { T, esc, shuffle, ROOT, award, stars, gameWin, gameMiss } from "../site/kit.js?v=12";
import { createArcade, loadImg, rr, reduced, controlsHTML, pickAvatar, drawAvatar, getLook } from "../site/arcade.js?v=3";
import { speakerButton, speak, ttsEnabled, stopSpeaking } from "../engine/accessibility.js?v=1";

const stage = document.getElementById("stage");
const F = n => `<img class="flag flag--md" src="${ROOT}flags/${n}.png" alt="">`;

/* the four dolls, from biggest to smallest, for two examples */
const LEVELS = [
  { id: "country", en: "Country", es: "País" }, { id: "comunidad", en: "Comunidad autónoma", es: "Comunidad autónoma" },
  { id: "province", en: "Province", es: "Provincia" }, { id: "city", en: "City", es: "Ciudad" }];
const EXAMPLES = [
  { name: "Vitoria", dolls: [{ lv: 0, name: "Spain", name_es: "España", flag: "es" }, { lv: 1, name: "País Vasco", name_es: "País Vasco", flag: "basque" }, { lv: 2, name: "Álava", name_es: "Álava" }, { lv: 3, name: "Vitoria-Gasteiz", name_es: "Vitoria-Gasteiz", flag: "vitoria" }] },
  { name: "Madrid", dolls: [{ lv: 0, name: "Spain", name_es: "España", flag: "es" }, { lv: 1, name: "Comunidad de Madrid", name_es: "Comunidad de Madrid", flag: "madrid" }, { lv: 2, name: "Province of Madrid", name_es: "Provincia de Madrid" }, { lv: 3, name: "Madrid city", name_es: "Ciudad de Madrid" }] }];
const SLIDES = [
  { flag: "es", en: "Spain is a country. Think of a set of Russian dolls: Spain is the biggest doll.", es: "España es un país. Piensa en unas muñecas rusas: España es la muñeca más grande." },
  { flag: "basque", flag2: "madrid", en: "Inside Spain there are 17 big regions called comunidades autónomas. Two of them are País Vasco (the Basque Country) and the Comunidad de Madrid. Each one has its own flag!", es: "Dentro de España hay 17 grandes regiones llamadas comunidades autónomas. Dos de ellas son el País Vasco y la Comunidad de Madrid. ¡Cada una tiene su bandera!" },
  { en: "Inside a comunidad there are smaller parts called provinces. País Vasco has three: Álava, Bizkaia and Gipuzkoa. The Comunidad de Madrid has only one: Madrid.", es: "Dentro de una comunidad hay partes más pequeñas llamadas provincias. El País Vasco tiene tres: Álava, Bizkaia y Gipuzkoa. La Comunidad de Madrid tiene solo una: Madrid." },
  { flag: "vitoria", en: "Inside a province there are cities and towns. Vitoria-Gasteiz is a city in the province of Álava. It has its own flag too, a red X!", es: "Dentro de una provincia hay ciudades y pueblos. Vitoria-Gasteiz es una ciudad de la provincia de Álava. ¡También tiene su bandera, una X roja!" }];

let slide = 0;
function intro() {
  stopSpeaking();
  const s = SLIDES[slide];
  stage.innerHTML = `<p class="eyebrow eyebrow--dot">${T("Story", "Historia")} ${slide + 1} / ${SLIDES.length}</p>
    <div class="spain-intro"><img class="spain-map" src="${ROOT}photos/map-spain.jpg" alt="${T("Map of Spain and its regions", "Mapa de España y sus comunidades")}"><div class="dolls-row dolls-row--small">${(s.flag ? F(s.flag) : "") + (s.flag2 ? F(s.flag2) : "")}</div></div>
    <p class="lede">${esc(T(s.en, s.es))} <span id="ispk"></span></p>
    <p><button class="btn btn--lg" id="nx">${slide + 1 < SLIDES.length ? T("Next", "Siguiente") : T("Let's play!", "¡A jugar!")}</button></p>`;
  document.getElementById("ispk").append(speakerButton(() => T(s.en, s.es)));
  document.getElementById("nx").onclick = () => { if (slide + 1 < SLIDES.length) { slide++; intro(); } else obby(); };
}

/* OBBY COURSE: jump onto the platform that names what the place is. The right platform holds; a wrong one crumbles and you
   are put back at the start ledge with the answer shown. No lives, no points lost. */
const QUIZ = [{ n: "Spain", ne: "España", a: 0 }, { n: "País Vasco", ne: "País Vasco", a: 1 }, { n: "Álava", ne: "Álava", a: 2 }, { n: "Vitoria-Gasteiz", ne: "Vitoria-Gasteiz", a: 3 },
  { n: "Comunidad de Madrid", ne: "Comunidad de Madrid", a: 1 }, { n: "Bizkaia", ne: "Bizkaia", a: 2 }, { n: "Madrid (the city)", ne: "Madrid (la ciudad)", a: 3 }, { n: "Gipuzkoa", ne: "Gipuzkoa", a: 2 }, { n: "Province of Madrid", ne: "Provincia de Madrid", a: 2 }];
const HOOK = ["a country: the biggest doll", "a comunidad autónoma: a big region", "a province: a smaller part of a comunidad", "a city: the smallest doll"];
const HOOK_ES = ["un país: la muñeca más grande", "una comunidad autónoma: una región grande", "una provincia: una parte más pequeña de una comunidad", "una ciudad: la muñeca más pequeña"];
async function obby() {
  stopSpeaking();
  const qs = shuffle(QUIZ).slice(0, 8), flags = { es: await loadImg(ROOT + "flags/es.png") };
  stage.innerHTML = `<div id="pick"></div>`;
  pickAvatar(document.getElementById("pick"), () => play2());
  function play2() {
    stage.innerHTML = `<div class="arcade" id="host"></div>${controlsHTML(`<button class="btn" id="spk" type="button">${T("Read the question", "Leer la pregunta")}</button>`)}
      <div class="pad"><button class="btn" id="bl" type="button" aria-label="${T("Left", "Izquierda")}">&lt;</button><button class="btn btn--lg" id="bj" type="button">${T("Jump", "Saltar")}</button><button class="btn" id="br" type="button" aria-label="${T("Right", "Derecha")}">&gt;</button></div>
      <p class="quiz__fb" id="fb" aria-live="polite">${T("Walk with the arrow keys or the buttons. Jump with Space, and press it again in the air for a double jump!", "Anda con las flechas o los botones. Salta con la barra espaciadora y púlsala otra vez en el aire para un doble salto.")}</p>`;
    const fb = document.getElementById("fb"), look = getLook();
    const hold = { l: 0, r: 0, j: 0 }; let qi = 0, mistakes = 0, pads, lock = 0, finished = false; let A_keys_clear = () => {};
    const me = { x: 70, y: 380, vx: 0, vy: 0, on: false, face: 1 };
    const mk = () => { const order = shuffle([0, 1, 2, 3]), ys = [410, 370, 410, 370]; pads = order.map((lv, i) => ({ lv, x: 280 + i * 150, y: ys[i], w: 112, fall: 0, state: "idle" })); me.x = 70; me.y = 376; me.vx = me.vy = 0; me.on = true; lock = 0; Object.keys(hold).forEach(k => hold[k] = 0); A_keys_clear(); };
    mk();
    
    const bind = (id, k) => { const b = document.getElementById(id); b.addEventListener("pointerdown", e => { e.preventDefault(); hold[k] = 1; }); ["pointerup", "pointerleave", "pointercancel"].forEach(ev => b.addEventListener(ev, () => hold[k] = 0)); };
    bind("bl", "l"); bind("br", "r"); bind("bj", "j");
    const A = createArcade(document.getElementById("host"), {
      update(dt) {
        if (finished) return;
        const k = A.keys, sp = reduced() ? 220 : 300;
        const dir = ((k.has("ArrowRight") || hold.r) ? 1 : 0) - ((k.has("ArrowLeft") || hold.l) ? 1 : 0);
        me.vx = dir * sp; if (dir) me.face = dir;
        const jp = k.has(" ") || k.has("ArrowUp") || hold.j;
        if (me.on) me.jumps = 2;
        if (jp && !me.jwas && (me.on || me.jumps > 0)) { me.vy = -720; me.jumps = me.on ? 1 : me.jumps - 1; me.on = false; }
        me.jwas = jp;
        me.vy += 1500 * dt; const py = me.y; me.x = Math.max(30, Math.min(930, me.x + me.vx * dt)); me.y += me.vy * dt; me.on = false;
        const solids = [{ x: 0, y: 420, w: 230 }, ...pads.filter(p => p.state !== "gone").map(p => ({ x: p.x, y: p.y + p.fall, w: p.w, p }))];
        for (const s of solids) {
          if (me.vy >= 0 && py + 44 <= s.y + 6 && me.y + 44 >= s.y && me.x > s.x - 14 && me.x < s.x + s.w + 14) { me.y = s.y - 44; me.vy = 0; me.on = true; if (s.p) touch(s.p, dt); }
        }
        if (!me.on) lock = 0;
        pads.forEach(p => { if (p.state === "crumble") { p.fall += 220 * dt; if (p.fall > 260) p.state = "gone"; } });
        if (me.y > 640) { mk(); }
      },
      draw(c) {
        const bg = c.createLinearGradient(0, 0, 0, 540); bg.addColorStop(0, "#7ec8ff"); bg.addColorStop(1, "#d8f1ff"); c.fillStyle = bg; c.fillRect(0, 0, 960, 540);
        c.fillStyle = "#fff"; for (let i = 0; i < 4; i++) { const x = (i * 260 + A.t * 6) % 1100 - 100; c.beginPath(); c.ellipse(x, 130 + i * 22, 70, 22, 0, 0, 7); c.fill(); }
        c.fillStyle = "#7d5a3c"; rr(c, 0, 420, 230, 130, 10); c.fill(); c.fillStyle = "#5fb760"; c.fillRect(0, 420, 230, 14);
        pads.forEach(p => {
          if (p.state === "gone") return; const y = p.y + p.fall; c.save(); c.globalAlpha = p.state === "crumble" ? Math.max(0.15, 1 - p.fall / 260) : 1;
          c.fillStyle = p.state === "ok" ? "#43a047" : "#8d6e63"; rr(c, p.x, y, p.w, 22, 8); c.fill(); c.font = "700 16px system-ui, sans-serif"; c.textAlign = "center";
          const nm = T(LEVELS[p.lv].en, LEVELS[p.lv].es); c.fillStyle = "#14213d"; c.fillText(nm.replace("Comunidad autónoma", "Comunidad"), p.x + p.w / 2, y + 44); c.restore();
        });
        drawAvatar(c, me.x, me.y + 22, 78, look, me.on && me.vx ? A.t : 0, me.face);
        c.fillStyle = "#14213d"; rr(c, 230, 18, 500, 62, 14); c.fill(); c.fillStyle = "#fff"; c.font = "800 30px system-ui, sans-serif"; c.textAlign = "center"; c.fillText(T(qs[Math.min(qi, qs.length - 1)].n, qs[Math.min(qi, qs.length - 1)].ne), 480, 48);
        c.font = "600 16px system-ui, sans-serif"; c.fillText(T("What is it? Jump on the right platform", "¿Qué es? Salta a la plataforma correcta"), 480, 70);
        if (flags.es) c.drawImage(flags.es, 28, 28, 60, 40);
        c.fillStyle = "#14213d"; c.textAlign = "right"; c.font = "800 22px system-ui, sans-serif"; c.fillText(`${Math.min(qi + 1, qs.length)} / ${qs.length}`, 940, 48);
      },
      onPause(v) { document.getElementById("apause").textContent = v ? T("Play", "Seguir") : T("Pause", "Pausa"); }
    });
    A_keys_clear = () => A.keys.clear();
    A.cv.setAttribute("aria-label", T("Platform game: choose the right platform", "Juego de plataformas: elige la plataforma correcta"));
    function touch(p, dt) {
      if (p.state === "crumble" || p.state === "ok") return; lock += dt; if (lock < 0.45) return; lock = 0;
      const q = qs[qi];
      if (p.lv === q.a) {
        p.state = "ok"; A.burst(p.x + p.w / 2, p.y, "#43a047"); gameWin(A.cv); fb.innerHTML = `<strong>${T("Yes!", "¡Sí!")}</strong> ${esc(T(q.n, q.ne))} ${T("is", "es")} ${esc(T(HOOK[q.a], HOOK_ES[q.a]))}.`;
        qi++; if (qi >= qs.length) { finished = true; setTimeout(end, 1000); return; } setTimeout(mk, 900);
      } else {
        p.state = "crumble"; mistakes++; A.shake(); gameMiss(); fb.innerHTML = `${T("Oops, that one crumbles!", "¡Ups, esa se desmorona!")} ${esc(T(q.n, q.ne))} ${T("is", "es")} <strong>${esc(T(LEVELS[q.a].en, LEVELS[q.a].es))}</strong>: ${esc(T(HOOK[q.a], HOOK_ES[q.a]))}.`;
      }
    }
    document.getElementById("apause").onclick = () => A.pause();
    document.getElementById("spk").onclick = () => speak(T(qs[Math.min(qi, qs.length - 1)].n, qs[Math.min(qi, qs.length - 1)].ne));
    function end() {
      A.stop(); const s = mistakes <= 1 ? 3 : mistakes <= 5 ? 2 : 1; award("spain", s);
      stage.innerHTML = `<h2>${T("You know how Spain is organised!", "¡Ya sabes cómo se organiza España!")}</h2><p>${stars(s)}</p>
        <div class="dolls-row">${F("es")}${F("basque")}${F("madrid")}${F("vitoria")}</div>
        <p><button class="btn btn--lg" id="again">${T("Play again", "Jugar otra vez")}</button></p>`;
      document.getElementById("again").onclick = () => { slide = 0; intro(); };
    }
    A.start();
  }
}
intro();
