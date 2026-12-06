/* "Walk the park": a 3D, third-person walk round a simplified Hong Kong Disneyland.
   Built on the shared game kit (engine/game: controller, audio, quality, assets). No fail state, no timer, no flashing.
   Walk into a land to learn about it and collect its stamp. Missions ask you to find a land; a wrong land just teaches you something new.
   Usage: const g = await mountWalk(hostEl, { lang, onFinish }) */
import { loadThree, loadModel, cloneModel, disposeTree } from "../../engine/game/assets.js?v=22";
import { sfx, muteButton } from "../../engine/game/audio.js?v=22";
import { createQuality } from "../../engine/game/quality.js?v=22";
import { createController } from "../../engine/game/controller.js?v=22";
import { createTriggers, createDialogue, tint } from "../../engine/game/interact.js?v=22";
import { LANDS } from "./lands.js?v=2";

const M = new URL("../../engine/game/models/kenney-platformer/", import.meta.url).href;
const SX = 0.62, SZ = 0.58; // map percent -> world units
const centre = (l) => [(l.p[0] + l.p[2] / 2 - 50) * SX, (l.p[1] + l.p[3] / 2 - 50) * SZ];

export async function mountWalk(host, opts = {}) {
  const es = String(opts.lang || document.documentElement.lang || "en").startsWith("es");
  const L = (a, b) => (es ? b : a);
  host.innerHTML = "";
  const wrap = document.createElement("div");
  wrap.style.cssText = "position:relative;width:100%;aspect-ratio:16/9;min-height:360px;max-height:78vh;overflow:hidden;border-radius:16px;background:#9fd8ff;font-family:system-ui,sans-serif;color:#fff;";
  host.appendChild(wrap);
  const ui = (css, html = "") => { const d = document.createElement("div"); d.style.cssText = css; d.innerHTML = html; wrap.appendChild(d); return d; };
  const chip = "background:rgba(10,20,40,.74);border-radius:12px;padding:8px 12px;text-shadow:0 1px 3px #000;";
  const hud = ui("position:absolute;left:10px;top:10px;z-index:20;" + chip + "font-weight:800;font-size:15px;");
  const mission = ui("position:absolute;left:50%;top:10px;transform:translateX(-50%);z-index:20;text-align:center;" + chip + "font-weight:700;font-size:15px;max-width:48%;");
  const tools = ui("position:absolute;right:10px;top:10px;z-index:25;display:flex;gap:8px;align-items:center;");
  tools.appendChild(muteButton(es ? "es" : "en"));
  const pauseBtn = document.createElement("button"); pauseBtn.type = "button"; pauseBtn.textContent = L("Pause", "Pausa");
  pauseBtn.style.cssText = "min-height:40px;padding:0 14px;border:2px solid #fff;border-radius:10px;background:rgba(10,20,40,.8);color:#fff;font-weight:800;cursor:pointer"; tools.appendChild(pauseBtn);
  const hint = ui("position:absolute;left:50%;bottom:8px;transform:translateX(-50%);z-index:20;font-size:12px;" + chip + "text-align:center;max-width:94%;", L("Walk: arrows or WASD (or the stick) · Jump: Space · Turn the view: Q / E or drag · Walk into a land to learn about it", "Andar: flechas o WASD (o el joystick) · Saltar: Espacio · Girar la vista: Q / E o arrastrar · Entra en una zona para aprender sobre ella"));
  setTimeout(() => { hint.style.transition = "opacity 1s"; hint.style.opacity = 0; }, 14000);
  const dlg = createDialogue(wrap);
  const stamps = new Set(); let score = 0, done = 0, paused = false, finished = false;
  const order = LANDS.map((l) => l.id).sort(() => Math.random() - 0.5); let mi = 0;
  const cur = () => LANDS.find((l) => l.id === order[mi]);
  const paint = () => {
    hud.textContent = `${L("Stamps", "Sellos")} ${stamps.size}/${LANDS.length}   ${L("Score", "Puntos")} ${score}`;
    mission.innerHTML = finished ? L("All missions done!", "¡Todas las misiones hechas!") : `<b>${L("Mission", "Misión")} ${mi + 1}/${LANDS.length}:</b> ${cur().q[es ? 1 : 0]}`;
  };
  paint();

  let THREE;
  try { THREE = await loadThree(); const t = document.createElement("canvas"); if (!(t.getContext("webgl2") || t.getContext("webgl"))) throw 0; } catch { return noGL(); }
  let renderer; try { renderer = new THREE.WebGLRenderer({ antialias: true }); } catch { return noGL(); }
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;";
  wrap.insertBefore(renderer.domElement, wrap.firstChild);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x9fd8ff); scene.fog = new THREE.Fog(0xcdeaff, 45, 120);
  const camera = new THREE.PerspectiveCamera(58, 16 / 9, 0.1, 220);
  scene.add(new THREE.HemisphereLight(0xdff0ff, 0x6b8a4a, 1.0));
  const sun = new THREE.DirectionalLight(0xfff0d0, 1.4); sun.position.set(20, 40, 15); scene.add(sun, sun.target);
  const quality = createQuality(); quality.apply(renderer, { lights: [sun] });

  const mat = (hex) => new THREE.MeshStandardMaterial({ color: new THREE.Color(hex), roughness: 0.8 });
  const add = (geo, hex, x, y, z) => { const m = new THREE.Mesh(geo, mat(hex)); m.position.set(x, y, z); scene.add(m); return m; };
  const G = { box: (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl: (r1, r2, h, n = 16) => new THREE.CylinderGeometry(r1, r2, h, n), cone: (r, h, n = 16) => new THREE.ConeGeometry(r, h, n), sph: (r) => new THREE.SphereGeometry(r, 16, 12), tor: (r, t) => new THREE.TorusGeometry(r, t, 8, 20) };

  // ground and paths
  add(G.cyl(48, 48, 1, 48), 0x86c26b, 0, -0.5, 0);
  const ground = { cx: 0, cz: 0, hw: 46, hd: 46, top: 0 };
  add(G.cyl(3.2, 3.2, 0.06, 32), 0xe8d9a8, 0, 0.03, 0);
  for (const l of LANDS) { const [x, z] = centre(l); add(G.cyl(5.4, 5.4, 0.1, 40), new THREE.Color(l.c).getHex(), x, 0.05, z); }
  const path = (x1, z1, x2, z2) => { const len = Math.hypot(x2 - x1, z2 - z1); const m = add(G.box(2.2, 0.05, len), 0xeadfbf, (x1 + x2) / 2, 0.04, (z1 + z2) / 2); m.rotation.y = Math.atan2(x2 - x1, z2 - z1); };
  const GATE = [0, 31]; path(GATE[0], GATE[1], 0, 0);
  for (const l of LANDS) { const [x, z] = centre(l); if (l.id !== "main") path(0, 0, x, z); }
  add(G.box(6, 3, 0.6), 0xf5d142, -4, 1.5, GATE[1] + 1.5); add(G.box(6, 3, 0.6), 0xf5d142, 4, 1.5, GATE[1] + 1.5); add(G.box(14, 1, 0.6), 0xd2542b, 0, 3.4, GATE[1] + 1.5);

  // landmarks (simple, stylised shapes)
  const at = (id) => centre(LANDS.find((l) => l.id === id));
  { const [x, z] = at("fantasy"); // castle
    add(G.box(5, 3, 3.4), 0xf6d6e6, x, 1.5, z); [[-2.6, -1.4], [2.6, -1.4], [-2.6, 1.4], [2.6, 1.4]].forEach(([dx, dz]) => { add(G.cyl(0.9, 0.9, 5, 14), 0xffe6f0, x + dx, 2.5, z + dz); add(G.cone(1.15, 2.2, 14), 0x6aa6e8, x + dx, 6.1, z + dz); });
    add(G.cyl(1.2, 1.2, 7.5, 14), 0xffffff, x, 3.75, z); add(G.cone(1.6, 3.5, 14), 0x4f8fe0, x, 9.2, z); }
  { const [x, z] = at("main"); [[-3.5, 0xe86a5f], [-1.2, 0xf2c14e], [1.2, 0x6dc3a1], [3.5, 0x6aa6e8]].forEach(([dx, c]) => { add(G.box(2, 2.2, 2), c, x + dx, 1.1, z - 1.5); add(G.box(2.3, 0.35, 2.3), 0xffffff, x + dx, 2.4, z - 1.5); }); add(G.box(3, 1.6, 1.6), 0xb3472f, x, 0.8, z + 2.2); }
  { const [x, z] = at("tomorrow"); add(G.cyl(0.4, 1.3, 6, 16), 0xd9dee6, x, 3, z); add(G.cone(1.3, 2.2, 16), 0xd2542b, x, 7.1, z); const r = add(G.tor(2.4, 0.18), 0x6aa6e8, x, 3.2, z); r.rotation.x = Math.PI / 2; add(G.sph(1.2), 0xb9d6ff, x + 4, 1.2, z + 2); }
  { const [x, z] = at("toy"); [[-2, 0xe86a5f, 2], [0.5, 0xf2c14e, 2.6], [3, 0x6aa6e8, 2]].forEach(([dx, c, s]) => add(G.box(s, s, s), c, x + dx, s / 2, z - 1)); for (let i = 0; i < 6; i++) add(G.tor(1.1, 0.18), 0x8a8a8a, x - 3.4, 0.4 + i * 0.5, z + 2); add(G.cyl(0.3, 0.3, 5, 10), 0xffffff, x + 3.6, 2.5, z + 2.2); add(G.cone(1.2, 1.6, 12), 0x3d9a4d, x + 3.6, 5.6, z + 2.2); }
  { const [x, z] = at("adventure"); [[-3, -1], [3, 1], [0, 2.5]].forEach(([dx, dz]) => { add(G.cyl(0.25, 0.35, 4, 8), 0x8b5a2b, x + dx, 2, z + dz); [0, 1, 2, 3, 4].forEach((k) => { const a = k * 1.25; add(G.sph(0.9), 0x2f9a4a, x + dx + Math.cos(a) * 0.9, 4.1, z + dz + Math.sin(a) * 0.9); }); }); add(G.box(3, 2, 3), 0xa9753a, x - 0.5, 4.2, z - 2.5); add(G.cone(2.4, 1.4, 4), 0x6b4a22, x - 0.5, 5.9, z - 2.5); }
  { const [x, z] = at("grizzly"); add(G.cone(4.2, 7, 7), 0x8a6a4a, x + 1, 3.5, z - 1); add(G.cone(2.4, 4, 7), 0xa0805c, x - 2.5, 2, z + 1.5); add(G.box(1.6, 1.2, 2.6), 0x5c3b1e, x + 2.2, 0.6, z + 2.6); }
  { const [x, z] = at("mystic"); add(G.box(4.4, 3.4, 3.6), 0x5b3f86, x, 1.7, z); add(G.cone(3.4, 2.4, 4), 0x2c2147, x, 4.6, z); add(G.box(1, 1.8, 0.2), 0xf2c14e, x, 0.9, z + 1.85); [[-1.4, 1.4], [1.4, 1.4]].forEach(([dx, dy]) => add(G.box(0.9, 0.9, 0.2), 0xfff2a8, x + dx, 1.9 + dy * 0.2, z + 1.85)); }
  { const [x, z] = at("frozen"); [[-2.5, 3.5], [0, 5.5], [2.5, 4], [-1, 2.6], [1.6, 2.3]].forEach(([dx, h], k) => add(G.cone(0.9 + (k % 2) * 0.3, h, 6), 0xdff3ff, x + dx, h / 2, z - 0.5 + (k % 3) * 0.8)); add(G.cyl(2.4, 2.4, 0.15, 24), 0xbfe9ff, x, 0.1, z + 2.2); }

  // labels
  const labelOf = (text, color = "#ffd23f") => {
    const c = document.createElement("canvas"); c.width = 640; c.height = 140; const g = c.getContext("2d");
    g.fillStyle = "rgba(10,20,40,.82)"; g.beginPath(); g.roundRect ? g.roundRect(6, 6, 628, 128, 30) : g.rect(6, 6, 628, 128); g.fill(); g.lineWidth = 6; g.strokeStyle = color; g.stroke();
    g.fillStyle = "#fff"; g.font = "800 52px system-ui"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 320, 74);
    const tx = new THREE.CanvasTexture(c); tx.encoding = THREE.sRGBEncoding;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthTest: false })); sp.scale.set(7, 1.53, 1); sp.renderOrder = 10; return sp;
  };
  const labels = LANDS.map((l) => { const [x, z] = centre(l); const sp = labelOf(l.n[es ? 1 : 0]); sp.position.set(x, 11.5, z); scene.add(sp); return sp; });
  { const sp = labelOf(L("Gate and station", "Puerta y estación"), "#f5d142"); sp.position.set(GATE[0], 6, GATE[1]); scene.add(sp); labels.push(sp); }

  const [mChar, mFlag, mCoin] = await Promise.all(["character", "flag", "coin"].map((n) => loadModel(M + n + ".glb")));
  const flags = LANDS.map((l) => { const f = cloneModel(mFlag).root; f.scale.setScalar(1.4); const [x, z] = centre(l); f.position.set(x + 4, 0, z + 4); scene.add(f); return f; });
  const hero = cloneModel(mChar); hero.root.scale.setScalar(1.2); scene.add(hero.root); hero.play("idle");
  const ctl = createController({ THREE, camera, canvas: renderer.domElement, host: wrap, character: hero, colliders: [ground], opts: { killY: -10, camDist: 9.5, camHeight: 6, speed: 7.5 } });
  ctl.respawn(GATE[0], 0.01, GATE[1] - 3); ctl.snapCamera();
  const triggers = createTriggers(); const coins = [];
  const burst = (x, z) => { for (let i = 0; i < 8; i++) { const c = cloneModel(mCoin).root; c.scale.setScalar(0.7); c.position.set(x, 2.2, z); scene.add(c); coins.push({ o: c, vx: (Math.random() - 0.5) * 6, vy: 6 + Math.random() * 4, vz: (Math.random() - 0.5) * 6, life: 1.1 }); } };
  const say = (l, lead, ok) => {
    const things = (es ? l.things_es : l.things).map((t) => `<li>${t}</li>`).join("");
    dlg.show({ name: l.n[es ? 1 : 0], color: ok ? "#9dffb0" : "#ffd23f", text: `${lead ? `<b>${lead}</b>` : ""}<ul style="margin:6px 0 0;padding-left:20px;font-size:14px;font-weight:500">${things}</ul>` });
    clearTimeout(say.t); say.t = setTimeout(() => dlg.hide(), 9000);
  };
  LANDS.forEach((l) => { const [x, z] = centre(l); triggers.add({ x, z, r: 5, onEnter: () => {
    let lead = "", ok = false;
    if (!stamps.has(l.id)) { stamps.add(l.id); sfx.play("pickup"); burst(x, z); score += 10; }
    if (!finished && l.id === order[mi]) { ok = true; lead = L("Yes! You found it.", "¡Sí! Lo has encontrado."); score += 100; done++; sfx.play("correct"); mi++; if (mi >= order.length) { finished = true; sfx.play("win"); setTimeout(() => alive && summary(), 3200); } }
    else if (!finished) lead = L(`This is ${l.n[0]}. Not the one for your mission, but now you know it!`, `Esto es ${l.n[1]}. No es la de tu misión, ¡pero ya la conoces!`);
    paint(); say(l, lead, ok);
  }, onExit: () => dlg.hide() }); });

  function size() { const w = wrap.clientWidth, h = wrap.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w / h < 1.2 ? 72 : 58; camera.updateProjectionMatrix(); }
  size(); const ro = new ResizeObserver(size); ro.observe(wrap);
  ctl.on.fall = () => { ctl.respawn(GATE[0], 0.01, GATE[1] - 3); };
  ctl.on.jump = () => sfx.play("click");
  pauseBtn.onclick = () => { paused = !paused; pauseBtn.textContent = paused ? L("Play", "Seguir") : L("Pause", "Pausa"); };
  document.addEventListener("visibilitychange", onHide); function onHide() { if (document.hidden) { paused = true; pauseBtn.textContent = L("Play", "Seguir"); } }

  let last = performance.now(), raf = 0, alive = true, clock = 0;
  function tick(dtMs) {
    const dt = dtMs / 1000; if (paused) return; clock += dt; quality.frame(dtMs); ctl.update(dt); triggers.update(ctl.pos);
    sun.position.set(ctl.pos.x + 20, 40, ctl.pos.z + 15); sun.target.position.copy(ctl.pos);
    flags.forEach((f, i) => { f.rotation.y = Math.sin(clock * 0.8 + i) * 0.25; });
    labels.forEach((sp) => { const d = camera.position.distanceTo(sp.position), k = Math.max(0.5, Math.min(1.4, d / 28)); sp.scale.set(7 * k, 1.53 * k, 1); });
    for (let i = coins.length - 1; i >= 0; i--) { const c = coins[i]; c.life -= dt; c.vy -= 18 * dt; c.o.position.x += c.vx * dt; c.o.position.y += c.vy * dt; c.o.position.z += c.vz * dt; c.o.rotation.y += dt * 6; if (c.life <= 0) { scene.remove(c.o); coins.splice(i, 1); } }
  }
  function frame(now) { if (!alive) return; const dtMs = Math.min(now - last, 100); last = now; tick(dtMs); renderer.render(scene, camera); raf = requestAnimationFrame(frame); }
  raf = requestAnimationFrame(frame);
  const api = { tick, ctl, scene, stamps, destroy() { alive = false; cancelAnimationFrame(raf); document.removeEventListener("visibilitychange", onHide); ro.disconnect(); ctl.dispose(); disposeTree(scene); renderer.dispose(); host.innerHTML = ""; } };
  return api;

  function summary() {
    const card = ui("position:absolute;inset:0;background:rgba(8,16,36,.88);display:flex;align-items:center;justify-content:center;z-index:50;padding:14px;text-align:center;",
      `<div style="max-width:520px"><h2 style="margin:0 0 8px;font-size:28px">${L("You know the whole park!", "¡Conoces todo el parque!")}</h2><p style="margin:0 0 14px">${L(`Stamps ${stamps.size} of ${LANDS.length}. Score ${score}.`, `Sellos ${stamps.size} de ${LANDS.length}. Puntos ${score}.`)}</p>
      <button type="button" id="again" style="min-height:44px;padding:0 18px;border:0;border-radius:10px;background:#ffd23f;color:#3a2a00;font-weight:800;cursor:pointer">${L("Walk again", "Pasear otra vez")}</button></div>`);
    card.querySelector("#again").onclick = () => { api.destroy(); mountWalk(host, opts); };
    opts.onFinish && opts.onFinish({ stamps: stamps.size, score, missions: done });
  }
  function noGL() {
    wrap.style.aspectRatio = "auto"; wrap.style.background = "#14223f";
    ui("padding:18px;", `<p style="font-size:17px;font-weight:700">${L("The 3D walk needs WebGL, which this device does not have. Try the map missions below instead!", "El paseo en 3D necesita WebGL, que este dispositivo no tiene. ¡Prueba las misiones del mapa de abajo!")}</p>`);
    return { destroy() { host.innerHTML = ""; } };
  }
}
export default mountWalk;
