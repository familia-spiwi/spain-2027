/* "Walk the park": a 3D, third-person walk round a simplified Hong Kong Disneyland, built on the shared game kit.
   Collect land stamps and coins, follow the arrow to your mission, and answer the park guides' questions to learn.
   No fail state, no timer, nothing flashes (all motion is slow). Pause and mute buttons. Under "Reduce motion" the scenery stands still.
   Usage: const g = await mountWalk(hostEl, { lang, onFinish({stamps, coins, questions, score}) }) */
import { loadThree, loadModel, cloneModel, disposeTree } from "../../engine/game/assets.js?v=22";
import { sfx, muteButton } from "../../engine/game/audio.js?v=22";
import { createQuality } from "../../engine/game/quality.js?v=22";
import { createController } from "../../engine/game/controller.js?v=22";
import { createTriggers, createDialogue, makeBadge, tint } from "../../engine/game/interact.js?v=22";
import { LANDS, QUIZ } from "./lands.js?v=3";

const M = new URL("../../engine/game/models/kenney-platformer/", import.meta.url).href;
const SX = 0.62, SZ = 0.58; // map percent -> world units
const centre = (l) => [(l.p[0] + l.p[2] / 2 - 50) * SX, (l.p[1] + l.p[3] / 2 - 50) * SZ];
const rnd = (a, b) => a + Math.random() * (b - a);

export async function mountWalk(host, opts = {}) {
  const es = String(opts.lang || document.documentElement.lang || "en").startsWith("es");
  const L = (a, b) => (es ? b : a);
  const calm = document.documentElement.dataset.reducedMotion === "on" || matchMedia("(prefers-reduced-motion: reduce)").matches;
  host.innerHTML = "";
  const wrap = document.createElement("div");
  wrap.style.cssText = "position:relative;width:100%;aspect-ratio:16/9;min-height:360px;max-height:78vh;overflow:hidden;border-radius:16px;background:#9fd8ff;font-family:system-ui,sans-serif;color:#fff;";
  host.appendChild(wrap);
  const ui = (css, html = "") => { const d = document.createElement("div"); d.style.cssText = css; d.innerHTML = html; wrap.appendChild(d); return d; };
  const chip = "background:rgba(10,20,40,.74);border-radius:12px;padding:8px 12px;text-shadow:0 1px 3px #000;";
  const hud = ui("position:absolute;left:10px;top:10px;z-index:20;" + chip + "font-weight:800;font-size:14px;line-height:1.35;");
  const mission = ui("position:absolute;left:50%;top:10px;transform:translateX(-50%);z-index:20;text-align:center;" + chip + "font-weight:700;font-size:15px;max-width:44%;");
  const tools = ui("position:absolute;right:10px;top:10px;z-index:25;display:flex;gap:8px;align-items:center;");
  tools.appendChild(muteButton(es ? "es" : "en"));
  const pauseBtn = document.createElement("button"); pauseBtn.type = "button"; pauseBtn.textContent = L("Pause", "Pausa");
  pauseBtn.style.cssText = "min-height:40px;padding:0 14px;border:2px solid #fff;border-radius:10px;background:rgba(10,20,40,.8);color:#fff;font-weight:800;cursor:pointer"; tools.appendChild(pauseBtn);
  const mini = ui("position:absolute;right:10px;top:58px;z-index:19;width:clamp(96px,16vw,150px);aspect-ratio:1/1;border-radius:10px;border:2px solid rgba(255,255,255,.8);background:#cfe9bd;overflow:hidden;", "");
  mini.setAttribute("aria-hidden", "true");
  LANDS.forEach((l) => { const r = document.createElement("div"); r.style.cssText = `position:absolute;left:${l.p[0]}%;top:${l.p[1]}%;width:${l.p[2]}%;height:${l.p[3]}%;background:${l.c};border-radius:4px;opacity:.95`; mini.appendChild(r); });
  const dot = document.createElement("div"); dot.style.cssText = "position:absolute;width:9px;height:9px;margin:-4.5px 0 0 -4.5px;border-radius:50%;background:#e8302b;border:2px solid #fff"; mini.appendChild(dot);
  const tdot = document.createElement("div"); tdot.style.cssText = "position:absolute;width:11px;height:11px;margin:-5.5px 0 0 -5.5px;border-radius:50%;border:3px solid #ffd23f;box-sizing:border-box"; mini.appendChild(tdot);
  const hint = ui("position:absolute;left:50%;bottom:8px;transform:translateX(-50%);z-index:20;font-size:12px;" + chip + "text-align:center;max-width:94%;", L("Walk: arrows or WASD (or the stick) · Jump: Space · Turn the view: Q / E or drag · Follow the yellow arrow · Talk to the guides with a ?", "Andar: flechas o WASD (o el joystick) · Saltar: Espacio · Girar la vista: Q / E o arrastrar · Sigue la flecha amarilla · Habla con los guías con una ?"));
  setTimeout(() => { hint.style.transition = "opacity 1s"; hint.style.opacity = 0; }, 16000);
  const dlg = createDialogue(wrap);
  const stamps = new Set(); let score = 0, done = 0, coinsGot = 0, qRight = 0, qDone = 0, paused = false, finished = false, qOpen = false;
  const order = LANDS.map((l) => l.id).sort(() => Math.random() - 0.5); let mi = 0;
  const cur = () => LANDS.find((l) => l.id === order[mi]);
  const paint = () => {
    hud.innerHTML = `${L("Stamps", "Sellos")} ${stamps.size}/${LANDS.length} · ${L("Coins", "Monedas")} ${coinsGot}<br>${L("Questions", "Preguntas")} ${qRight}/${QUIZ.length} · ${L("Score", "Puntos")} ${score}`;
    mission.innerHTML = finished ? L("All missions done! Keep exploring.", "¡Misiones hechas! Sigue explorando.") : `<b>${L("Mission", "Misión")} ${mi + 1}/${LANDS.length}:</b> ${cur().q[es ? 1 : 0]}`;
    const t = finished ? null : cur(); tdot.style.display = t ? "block" : "none"; if (t) { tdot.style.left = t.p[0] + t.p[2] / 2 + "%"; tdot.style.top = t.p[1] + t.p[3] / 2 + "%"; }
  };
  paint();

  let THREE;
  try { THREE = await loadThree(); const t = document.createElement("canvas"); if (!(t.getContext("webgl2") || t.getContext("webgl"))) throw 0; } catch { return noGL(); }
  let renderer; try { renderer = new THREE.WebGLRenderer({ antialias: true }); } catch { return noGL(); }
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;";
  wrap.insertBefore(renderer.domElement, wrap.firstChild);
  const scene = new THREE.Scene();
  { const c = document.createElement("canvas"); c.width = 2; c.height = 256; const g = c.getContext("2d"); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#4f95ff"); gr.addColorStop(0.55, "#b4e1ff"); gr.addColorStop(1, "#fff1cf"); g.fillStyle = gr; g.fillRect(0, 0, 2, 256); const tx = new THREE.CanvasTexture(c); tx.encoding = THREE.sRGBEncoding; scene.background = tx; }
  scene.fog = new THREE.Fog(0xd8eeff, 50, 130);
  const camera = new THREE.PerspectiveCamera(58, 16 / 9, 0.1, 240);
  scene.add(new THREE.HemisphereLight(0xdff0ff, 0x6b8a4a, 1.0));
  const sun = new THREE.DirectionalLight(0xfff0d0, 1.4); sun.position.set(20, 40, 15); scene.add(sun, sun.target);
  const quality = createQuality(); quality.apply(renderer, { lights: [sun] });

  const mat = (hex) => new THREE.MeshStandardMaterial({ color: new THREE.Color(hex), roughness: 0.8 });
  const add = (geo, hex, x, y, z, parent = scene) => { const m = new THREE.Mesh(geo, mat(hex)); m.position.set(x, y, z); parent.add(m); return m; };
  const G = { box: (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl: (r1, r2, h, n = 16) => new THREE.CylinderGeometry(r1, r2, h, n), cone: (r, h, n = 16) => new THREE.ConeGeometry(r, h, n), sph: (r) => new THREE.SphereGeometry(r, 16, 12), tor: (r, t) => new THREE.TorusGeometry(r, t, 8, 24) };
  const anim = []; // {fn(dt, clock)}
  const step = (fn) => { if (!calm) anim.push(fn); };

  // ground, pads, paths, gate
  add(G.cyl(50, 50, 1, 56), 0x86c26b, 0, -0.5, 0);
  const ground = { cx: 0, cz: 0, hw: 48, hd: 48, top: 0 };
  add(G.cyl(3.4, 3.4, 0.06, 32), 0xe8d9a8, 0, 0.03, 0);
  for (const l of LANDS) { const [x, z] = centre(l); add(G.cyl(5.4, 5.4, 0.1, 40), new THREE.Color(l.c).getHex(), x, 0.05, z); }
  const segs = [];
  const path = (x1, z1, x2, z2) => { segs.push([x1, z1, x2, z2]); const len = Math.hypot(x2 - x1, z2 - z1); const m = add(G.box(2.4, 0.05, len), 0xeadfbf, (x1 + x2) / 2, 0.04, (z1 + z2) / 2); m.rotation.y = Math.atan2(x2 - x1, z2 - z1); };
  const GATE = [0, 33]; path(GATE[0], GATE[1], 0, 0);
  for (const l of LANDS) { const [x, z] = centre(l); if (l.id !== "main") path(0, 0, x, z); }
  add(G.box(2.4, 6, 1), 0xf5d142, -5, 3, GATE[1] + 1.5); add(G.box(2.4, 6, 1), 0xf5d142, 5, 3, GATE[1] + 1.5); add(G.box(12.4, 1.6, 1), 0xd2542b, 0, 6.4, GATE[1] + 1.5);
  const segDist = (x, z) => Math.min(...segs.map(([x1, z1, x2, z2]) => { const dx = x2 - x1, dz = z2 - z1, t = Math.max(0, Math.min(1, ((x - x1) * dx + (z - z1) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - (x1 + t * dx), z - (z1 + t * dz)); }));
  const farFromLands = (x, z, r) => LANDS.every((l) => { const [cx, cz] = centre(l); return Math.hypot(x - cx, z - cz) > r; });

  // landmarks (simple, stylised shapes) with a little slow motion
  const at = (id) => centre(LANDS.find((l) => l.id === id));
  { const [x, z] = at("fantasy");
    add(G.box(5, 3, 3.4), 0xf6d6e6, x, 1.5, z); [[-2.6, -1.4], [2.6, -1.4], [-2.6, 1.4], [2.6, 1.4]].forEach(([dx, dz]) => { add(G.cyl(0.9, 0.9, 5, 14), 0xffe6f0, x + dx, 2.5, z + dz); add(G.cone(1.15, 2.2, 14), 0x6aa6e8, x + dx, 6.1, z + dz); });
    add(G.cyl(1.2, 1.2, 7.5, 14), 0xffffff, x, 3.75, z); add(G.cone(1.6, 3.5, 14), 0x4f8fe0, x, 9.2, z);
    const cups = new THREE.Group(); cups.position.set(x - 3.6, 0, z + 3.6); scene.add(cups);
    [0xe86a5f, 0xf2c14e, 0x6dc3a1].forEach((c, k) => { const cup = add(G.cyl(0.9, 0.6, 0.7, 16), c, Math.cos(k * 2.09) * 1.5, 0.5, Math.sin(k * 2.09) * 1.5, cups); cup.userData.k = k; });
    step((dt) => { cups.rotation.y += dt * 0.5; cups.children.forEach((c) => (c.rotation.y -= dt * 1.2)); });
    const dumbo = new THREE.Group(); dumbo.position.set(x + 3.8, 0, z + 3.6); scene.add(dumbo);
    [0, 2.1, 4.2].forEach((a) => { const e = new THREE.Group(); e.position.set(Math.cos(a) * 1.6, 1.4, Math.sin(a) * 1.6); add(G.sph(0.55), 0xb9c4d6, 0, 0, 0, e); add(G.sph(0.4), 0xdfe6f2, 0.5, 0.15, 0, e); dumbo.add(e); });
    add(G.cyl(0.15, 0.15, 3, 8), 0x888888, x + 3.8, 1.5, z + 3.6);
    step((dt, c) => { dumbo.rotation.y += dt * 0.7; dumbo.position.y = 0.4 + Math.sin(c) * 0.4; }); }
  { const [x, z] = at("main"); [[-3.5, 0xe86a5f], [-1.2, 0xf2c14e], [1.2, 0x6dc3a1], [3.5, 0x6aa6e8]].forEach(([dx, c]) => { add(G.box(2, 2.2, 2), c, x + dx, 1.1, z - 1.5); add(G.box(2.3, 0.35, 2.3), 0xffffff, x + dx, 2.4, z - 1.5); }); add(G.box(3, 1.6, 1.6), 0xb3472f, x, 0.8, z + 2.2); add(G.cone(1.6, 1, 4), 0x7a2d1b, x, 2.1, z + 2.2); }
  { const [x, z] = at("tomorrow"); add(G.cyl(0.4, 1.3, 6, 16), 0xd9dee6, x, 3, z); add(G.cone(1.3, 2.2, 16), 0xd2542b, x, 7.1, z); const r = add(G.tor(2.4, 0.18), 0x6aa6e8, x, 3.2, z); r.rotation.x = Math.PI / 2; step((dt) => { r.rotation.z += dt * 0.8; });
    const orb = new THREE.Group(); orb.position.set(x + 4, 0, z + 2); scene.add(orb); add(G.cyl(0.2, 0.2, 5, 8), 0x9aa4b4, 0, 2.5, 0, orb); [0, 2.09, 4.19].forEach((a) => add(G.sph(0.45), 0xe86a5f, Math.cos(a) * 1.5, 3, Math.sin(a) * 1.5, orb)); step((dt, c) => { orb.rotation.y += dt * 1.1; orb.children.slice(1).forEach((m) => { m.position.y = 3 + Math.sin(c * 1.5) * 1.2; }); }); }
  { const [x, z] = at("toy"); [[-2, 0xe86a5f, 2], [0.5, 0xf2c14e, 2.6], [3, 0x6aa6e8, 2]].forEach(([dx, c, s]) => add(G.box(s, s, s), c, x + dx, s / 2, z - 1));
    const coil = new THREE.Group(); coil.position.set(x - 3.4, 0, z + 2); scene.add(coil); for (let i = 0; i < 6; i++) add(G.tor(1.1, 0.18), 0x9a9a9a, 0, 0.4 + i * 0.5, 0, coil); step((dt, c) => { coil.scale.y = 1 + Math.sin(c * 2) * 0.12; });
    add(G.cyl(0.3, 0.3, 5, 10), 0xffffff, x + 3.6, 2.5, z + 2.2); const para = add(G.cone(1.2, 1.6, 12), 0x3d9a4d, x + 3.6, 5.6, z + 2.2); step((dt, c) => { para.position.y = 5.6 - (Math.sin(c * 0.8) * 0.5 + 0.5) * 2.4; }); }
  { const [x, z] = at("adventure"); [[-3, -1], [3, 1], [0, 2.5]].forEach(([dx, dz]) => { add(G.cyl(0.25, 0.35, 4, 8), 0x8b5a2b, x + dx, 2, z + dz); [0, 1, 2, 3, 4].forEach((k) => { const a = k * 1.25; add(G.sph(0.9), 0x2f9a4a, x + dx + Math.cos(a) * 0.9, 4.1, z + dz + Math.sin(a) * 0.9); }); }); add(G.box(3, 2, 3), 0xa9753a, x - 0.5, 4.2, z - 2.5); add(G.cone(2.4, 1.4, 4), 0x6b4a22, x - 0.5, 5.9, z - 2.5);
    const boat = new THREE.Group(); boat.position.set(x + 1, 0.4, z + 3.2); scene.add(boat); add(G.box(2.2, 0.5, 0.9), 0xf2f2f2, 0, 0, 0, boat); add(G.box(2.4, 0.12, 1.1), 0x2f6fb8, 0, 0.3, 0, boat); step((dt, c) => { boat.position.x = x + Math.sin(c * 0.5) * 2.2; boat.rotation.y = Math.cos(c * 0.5) > 0 ? 0 : Math.PI; }); }
  { const [x, z] = at("grizzly"); add(G.cone(4.2, 7, 7), 0x8a6a4a, x + 1, 3.5, z - 1); add(G.cone(2.4, 4, 7), 0xa0805c, x - 2.5, 2, z + 1.5);
    const cart = add(G.box(1.6, 1.2, 2.6), 0x5c3b1e, x + 2.2, 0.6, z + 2.6); step((dt, c) => { cart.position.z = z + 2.6 + Math.sin(c * 0.8) * 1.4; }); }
  { const [x, z] = at("mystic"); add(G.box(4.4, 3.4, 3.6), 0x5b3f86, x, 1.7, z); add(G.cone(3.4, 2.4, 4), 0x2c2147, x, 4.6, z); add(G.box(1, 1.8, 0.2), 0xf2c14e, x, 0.9, z + 1.85); [[-1.4, 1.4], [1.4, 1.4]].forEach(([dx, dy]) => add(G.box(0.9, 0.9, 0.2), 0xfff2a8, x + dx, 1.9 + dy * 0.2, z + 1.85));
    const note = add(G.sph(0.3), 0xffd23f, x, 6.5, z); step((dt, c) => { note.position.y = 6.5 + Math.sin(c * 2) * 0.4; }); }
  { const [x, z] = at("frozen"); [[-2.5, 3.5], [0, 5.5], [2.5, 4], [-1, 2.6], [1.6, 2.3]].forEach(([dx, h], k) => add(G.cone(0.9 + (k % 2) * 0.3, h, 6), 0xdff3ff, x + dx, h / 2, z - 0.5 + (k % 3) * 0.8)); add(G.cyl(2.4, 2.4, 0.15, 24), 0xbfe9ff, x, 0.1, z + 2.2);
    const snow = []; for (let i = 0; i < 14; i++) { const s = add(G.sph(0.12), 0xffffff, x + rnd(-5, 5), rnd(1, 7), z + rnd(-4, 4)); snow.push([s, rnd(0.3, 0.7), s.position.y]); } step((dt) => snow.forEach((q) => { q[0].position.y -= dt * q[1]; if (q[0].position.y < 0.2) q[0].position.y = 7; })); }
  // hub fountain
  add(G.cyl(2.2, 2.4, 0.5, 24), 0xb7c4d4, 0, 0.25, 0); add(G.cyl(1.5, 1.6, 0.5, 24), 0xc9d5e3, 0, 0.75, 0); add(G.cyl(0.25, 0.25, 2.2, 10), 0xd6e1ee, 0, 1.6, 0);
  { const drops = []; for (let i = 0; i < 8; i++) { const d = add(G.sph(0.14), 0x8fd0ff, 0, 2, 0); drops.push([d, (i / 8) * 6.28]); } step((dt, c) => drops.forEach(([d, a]) => { const t = (c * 0.7 + a) % 6.28 / 6.28; d.position.set(Math.cos(a) * 1.3 * t, 2.7 * (1 - (2 * t - 1) ** 2) + 1.3, Math.sin(a) * 1.3 * t); })); }
  // lamp posts, trees, flower beds, balloons
  for (let k = 0; k < 6; k++) [-2.6, 2.6].forEach((sx) => { const zz = GATE[1] - 3 - k * 4.5; add(G.cyl(0.08, 0.08, 2.6, 6), 0x333333, sx, 1.3, zz); add(G.sph(0.28), 0xfff2a8, sx, 2.7, zz); });
  { let n = 0, tries = 0; while (n < 44 && tries++ < 400) { const a = rnd(0, 6.28), r = n < 18 ? rnd(41, 47) : rnd(8, 40), x = Math.cos(a) * r, z = Math.sin(a) * r; if (n >= 18 && (!farFromLands(x, z, 8) || segDist(x, z) < 3.5 || Math.hypot(x - GATE[0], z - GATE[1]) < 5)) continue; const h = rnd(2.2, 3.6); add(G.cyl(0.22, 0.3, h * 0.45, 8), 0x7a5230, x, h * 0.22, z); add(G.cone(rnd(1.1, 1.6), h, 9), [0x2f8a47, 0x3d9a4d, 0x2a7a3d][n % 3], x, h * 0.45 + h * 0.5, z); n++; } }
  { let n = 0, tries = 0; while (n < 22 && tries++ < 300) { const a = rnd(0, 6.28), r = rnd(6, 38), x = Math.cos(a) * r, z = Math.sin(a) * r; if (!farFromLands(x, z, 6.5) || segDist(x, z) < 2.6) continue; add(G.cyl(0.7, 0.8, 0.25, 10), 0x7a5230, x, 0.12, z); [0xe86a5f, 0xf2c14e, 0xff8fc0, 0xffffff].forEach((c, k) => add(G.sph(0.2), c, x + Math.cos(k * 1.6) * 0.35, 0.4, z + Math.sin(k * 1.6) * 0.35)); n++; } }
  { const cols = [0xe86a5f, 0xf2c14e, 0x6aa6e8, 0x6dc3a1, 0xff8fc0]; for (let i = 0; i < 12; i++) { const l = LANDS[i % LANDS.length], [cx, cz] = centre(l), g = new THREE.Group(), x = cx + rnd(-6, 6), z = cz + rnd(-6, 6); g.position.set(x, rnd(7, 11), z); add(G.sph(0.6), cols[i % 5], 0, 0, 0, g); add(G.cyl(0.02, 0.02, 2.2, 4), 0x555555, 0, -1.4, 0, g); scene.add(g); const y0 = g.position.y, ph = rnd(0, 6); step((dt, c) => { g.position.y = y0 + Math.sin(c * 0.6 + ph) * 0.5; g.position.x = x + Math.sin(c * 0.3 + ph) * 0.6; }); } }
  // railway round the park
  { const track = add(G.tor(41, 0.1), 0x777777, 0, 0.15, 0); track.rotation.x = Math.PI / 2; const train = new THREE.Group(); scene.add(train);
    const cars = [0xd2542b, 0x2f6fb8, 0x2f6fb8, 0x2f6fb8].map((c, k) => { const m = add(G.box(1.6, 1.1, 2.4), c, 0, 0.7, 0, train); const g = new THREE.Group(); g.add(m); scene.add(g); return g; });
    step((dt, c) => cars.forEach((g, k) => { const a = c * 0.1 - k * 0.075; g.position.set(Math.cos(a) * 41, 0, Math.sin(a) * 41); g.rotation.y = -a; })); }

  // labels
  const labelOf = (text, color = "#ffd23f") => {
    const c = document.createElement("canvas"); c.width = 640; c.height = 140; const g = c.getContext("2d");
    g.fillStyle = "rgba(10,20,40,.82)"; g.beginPath(); g.roundRect ? g.roundRect(6, 6, 628, 128, 30) : g.rect(6, 6, 628, 128); g.fill(); g.lineWidth = 6; g.strokeStyle = color; g.stroke();
    g.fillStyle = "#fff"; g.font = "800 52px system-ui"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 320, 74);
    const tx = new THREE.CanvasTexture(c); tx.encoding = THREE.sRGBEncoding;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthTest: false })); sp.scale.set(7, 1.53, 1); sp.renderOrder = 10; return sp;
  };
  const labels = LANDS.map((l) => { const [x, z] = centre(l); const sp = labelOf(l.n[es ? 1 : 0]); sp.position.set(x, 12, z); scene.add(sp); return sp; });
  { const sp = labelOf(L("Gate and station", "Puerta y estación"), "#f5d142"); sp.position.set(GATE[0], 9, GATE[1]); scene.add(sp); labels.push(sp); }

  const [mChar, mFlag, mCoin, mCloud] = await Promise.all(["character", "flag", "coin", "cloud"].map((n) => loadModel(M + n + ".glb")));
  const flags = LANDS.map((l) => { const f = cloneModel(mFlag).root; f.scale.setScalar(1.4); const [x, z] = centre(l); f.position.set(x + 4, 0, z + 4); scene.add(f); return f; });
  for (let i = 0; i < 14; i++) { const c = cloneModel(mCloud).root; c.scale.setScalar(rnd(2, 4)); const x0 = rnd(-70, 70); c.position.set(x0, rnd(18, 30), rnd(-70, 20)); scene.add(c); const sp = rnd(0.2, 0.5); step((dt) => { c.position.x += dt * sp; if (c.position.x > 80) c.position.x = -80; }); }
  const hero = cloneModel(mChar); hero.root.scale.setScalar(1.2); scene.add(hero.root); hero.play("idle");
  const ctl = createController({ THREE, camera, canvas: renderer.domElement, host: wrap, character: hero, colliders: [ground], opts: { killY: -10, camDist: 9.5, camHeight: 6, speed: 7.5 } });
  ctl.respawn(GATE[0], 0.01, GATE[1] - 3); ctl.snapCamera();
  const triggers = createTriggers(); const fly = [];
  const burst = (x, z, n = 8) => { for (let i = 0; i < n; i++) { const c = cloneModel(mCoin).root; c.scale.setScalar(0.7); c.position.set(x, 2.2, z); scene.add(c); fly.push({ o: c, vx: rnd(-3, 3), vy: rnd(6, 10), vz: rnd(-3, 3), life: 1.1 }); } };

  // park friends wandering between lands
  const TINTS = [0xff9db5, 0x9fd1ff, 0xb6f0a0, 0xffd98a, 0xcdb4ff, 0xffb48a];
  const friends = TINTS.map((t, i) => { const ch = cloneModel(mChar); tint(ch.root, t); ch.root.scale.setScalar(1.15); const [x, z] = centre(LANDS[(i * 3) % LANDS.length]); ch.root.position.set(x + rnd(-3, 3), 0, z + rnd(-3, 3)); scene.add(ch.root); ch.play("idle"); return { ch, to: null, wait: rnd(0, 3) }; });
  const moveFriends = (dt) => { if (calm) return; friends.forEach((f) => { const p = f.ch.root.position; if (!f.to) { f.wait -= dt; f.ch.play("idle"); if (f.wait <= 0) { const [x, z] = centre(LANDS[Math.floor(rnd(0, LANDS.length))]); f.to = [x + rnd(-3, 3), z + rnd(-3, 3)]; } } else { const dx = f.to[0] - p.x, dz = f.to[1] - p.z, d = Math.hypot(dx, dz); if (d < 0.5) { f.to = null; f.wait = rnd(2, 6); } else { p.x += (dx / d) * 2.6 * dt; p.z += (dz / d) * 2.6 * dt; f.ch.root.rotation.y = Math.atan2(dx, dz); f.ch.play("walk"); } } f.ch.update(dt); }); };

  // coins to collect along the paths
  const coins = [];
  { const spots = []; for (const [x1, z1, x2, z2] of segs) for (const t of [0.25, 0.5, 0.75]) spots.push([x1 + (x2 - x1) * t + rnd(-0.6, 0.6), z1 + (z2 - z1) * t + rnd(-0.6, 0.6)]); spots.forEach(([x, z]) => { const c = cloneModel(mCoin).root; c.scale.setScalar(1.1); c.position.set(x, 1.1, z); scene.add(c); coins.push({ o: c, x, z, got: false }); }); }

  // quiz guides
  const guides = [];
  const ask = (gd) => {
    const q = gd.q; qOpen = true; sfx.play("click");
    const idx = [0, 1, 2].slice(0, q.o.length).sort(() => Math.random() - 0.5);
    const box = ui("position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:45;width:min(92%,520px);" + chip + "padding:16px;", "");
    box.setAttribute("role", "dialog"); box.setAttribute("aria-label", L("Question", "Pregunta"));
    box.innerHTML = `<div style="font-size:12px;opacity:.8;font-weight:700">${gd.land.n[es ? 1 : 0]} · ${L("Guide question", "Pregunta del guía")}</div><div style="font-size:18px;font-weight:800;margin:6px 0 10px">${q.q[es ? 1 : 0]}</div>` +
      idx.map((k, n) => `<button type="button" data-k="${k}" style="display:block;width:100%;min-height:46px;margin:6px 0;border:2px solid #ffd23f;border-radius:10px;background:#0b1530;color:#fff;font-weight:700;font-size:16px;text-align:left;padding:0 12px;cursor:pointer">${n + 1}. ${q.o[k][es ? 1 : 0]}</button>`).join("") + `<div id="qmsg" style="min-height:22px;font-weight:700;margin-top:6px"></div>`;
    let tries = 0; const keyFn = (e) => { const n = +e.key; if (n >= 1 && n <= idx.length) { e.preventDefault(); box.querySelector(`[data-k="${idx[n - 1]}"]`).click(); } };
    addEventListener("keydown", keyFn, true);
    const close = () => { removeEventListener("keydown", keyFn, true); box.remove(); qOpen = false; };
    box.querySelectorAll("button").forEach((b) => (b.onclick = () => {
      if (+b.dataset.k === q.a) {
        sfx.play("correct"); const first = tries === 0; score += first ? 50 : 20; if (first) qRight++; gd.done = true; qDone++; gd.badge.visible = false; burst(gd.x, gd.z); gd.ch.play("jump"); paint();
        box.querySelector("#qmsg").style.color = "#9dffb0"; box.querySelector("#qmsg").textContent = L("Yes! ", "¡Sí! ") + q.hook[es ? 1 : 0]; box.querySelectorAll("button").forEach((x) => (x.disabled = true)); setTimeout(close, 2600);
      } else { tries++; sfx.play("click"); b.style.opacity = 0.4; b.disabled = true; box.querySelector("#qmsg").style.color = "#ffd9a8"; box.querySelector("#qmsg").textContent = L("Not quite. Try another one!", "Casi. ¡Prueba con otra!"); }
    }));
    const esc = (e) => { if (e.key === "Escape") { close(); removeEventListener("keydown", esc); } }; addEventListener("keydown", esc);
    setTimeout(() => box.querySelector("button") && box.querySelector("button").focus(), 50);
  };
  LANDS.forEach((l) => { const qs = QUIZ.filter((q) => q.land === l.id); const [cx, cz] = centre(l);
    qs.forEach((q, k) => { const ch = cloneModel(mChar); tint(ch.root, TINTS[(k + LANDS.indexOf(l)) % TINTS.length]); ch.root.scale.setScalar(1.25); const gx = cx - 2.2 + k * 4.4, gz = cz - 3.2; ch.root.position.set(gx, 0, gz); scene.add(ch.root); ch.play("idle");
      const badge = makeBadge(THREE, "?"); badge.position.set(gx, 3.3, gz); scene.add(badge);
      const gd = { q, land: l, ch, badge, x: gx, z: gz, done: false }; guides.push(gd);
      triggers.add({ x: gx, z: gz, r: 2.3, onEnter: () => { if (!gd.done && !qOpen) ask(gd); } }); }); });

  // mission arrow
  const arrow = new THREE.Group(); const cone = add(G.cone(0.5, 1.6, 12), 0xffd23f, 0, 0, 0, arrow); cone.rotation.x = Math.PI / 2; scene.add(arrow);

  // land triggers
  const say = (l, lead, ok) => {
    const things = (es ? l.things_es : l.things).map((t) => `<li>${t}</li>`).join("");
    dlg.show({ name: l.n[es ? 1 : 0], color: ok ? "#9dffb0" : "#ffd23f", text: `${lead ? `<b>${lead}</b>` : ""}<ul style="margin:6px 0 0;padding-left:20px;font-size:14px;font-weight:500">${things}</ul>` });
    clearTimeout(say.t); say.t = setTimeout(() => dlg.hide(), 9000);
  };
  LANDS.forEach((l) => { const [x, z] = centre(l); triggers.add({ x, z, r: 5, onEnter: () => {
    let lead = "", ok = false;
    if (!stamps.has(l.id)) { stamps.add(l.id); sfx.play("pickup"); burst(x, z); score += 10; }
    if (!finished && l.id === order[mi]) { ok = true; lead = L("Yes! You found it.", "¡Sí! Lo has encontrado."); score += 100; done++; sfx.play("correct"); mi++; if (mi >= order.length) { finished = true; sfx.play("win"); setTimeout(() => alive && summary(), 3500); } }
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
    const dt = dtMs / 1000; if (paused) return; clock += dt; quality.frame(dtMs);
    if (!qOpen) { ctl.update(dt); triggers.update(ctl.pos); }
    sun.position.set(ctl.pos.x + 20, 40, ctl.pos.z + 15); sun.target.position.copy(ctl.pos);
    anim.forEach((f) => f(dt, clock)); moveFriends(dt);
    flags.forEach((f, i) => { f.rotation.y = Math.sin(clock * 0.8 + i) * 0.25; });
    guides.forEach((g, i) => { g.ch.update(dt); g.badge.position.y = 3.3 + Math.sin(clock * 3 + i) * 0.15; const dx = ctl.pos.x - g.x, dz = ctl.pos.z - g.z; if (Math.hypot(dx, dz) < 9) g.ch.root.rotation.y = Math.atan2(dx, dz); });
    labels.forEach((sp) => { const d = camera.position.distanceTo(sp.position), k = Math.max(0.5, Math.min(1.4, d / 28)); sp.scale.set(7 * k, 1.53 * k, 1); });
    coins.forEach((c) => { if (c.got) return; c.o.rotation.y += dt * 2.2; c.o.position.y = 1.1 + Math.sin(clock * 2 + c.x) * 0.15; if (Math.hypot(ctl.pos.x - c.x, ctl.pos.z - c.z) < 1.3 && ctl.pos.y < 2.2) { c.got = true; scene.remove(c.o); coinsGot++; score += 5; sfx.play("pickup"); paint(); } });
    for (let i = fly.length - 1; i >= 0; i--) { const c = fly[i]; c.life -= dt; c.vy -= 18 * dt; c.o.position.x += c.vx * dt; c.o.position.y += c.vy * dt; c.o.position.z += c.vz * dt; c.o.rotation.y += dt * 6; if (c.life <= 0) { scene.remove(c.o); fly.splice(i, 1); } }
    const t = finished ? null : cur(); arrow.visible = !!t;
    if (t) { const [tx, tz] = centre(t), dx = tx - ctl.pos.x, dz = tz - ctl.pos.z; arrow.position.set(ctl.pos.x, ctl.pos.y + 3.9 + Math.sin(clock * 3) * 0.2, ctl.pos.z); arrow.rotation.y = Math.atan2(dx, dz); arrow.visible = Math.hypot(dx, dz) > 5; }
    dot.style.left = (ctl.pos.x / SX + 50) + "%"; dot.style.top = (ctl.pos.z / SZ + 50) + "%";
  }
  function frame(now) { if (!alive) return; const dtMs = Math.min(now - last, 100); last = now; tick(dtMs); renderer.render(scene, camera); raf = requestAnimationFrame(frame); }
  raf = requestAnimationFrame(frame);
  const api = { tick, ctl, scene, stamps, guides, get state() { return { score, coinsGot, qRight, qDone, mi }; }, destroy() { alive = false; cancelAnimationFrame(raf); document.removeEventListener("visibilitychange", onHide); ro.disconnect(); ctl.dispose(); disposeTree(scene); renderer.dispose(); host.innerHTML = ""; } };
  paint(); return api;

  function summary() {
    const card = ui("position:absolute;inset:0;background:rgba(8,16,36,.88);display:flex;align-items:center;justify-content:center;z-index:50;padding:14px;text-align:center;",
      `<div style="max-width:520px"><h2 style="margin:0 0 8px;font-size:28px">${L("You know the whole park!", "¡Conoces todo el parque!")}</h2><p style="margin:0 0 6px">${L(`Stamps ${stamps.size} of ${LANDS.length} · Coins ${coinsGot} · Questions right first time ${qRight} of ${QUIZ.length}`, `Sellos ${stamps.size} de ${LANDS.length} · Monedas ${coinsGot} · Preguntas bien a la primera ${qRight} de ${QUIZ.length}`)}</p><p style="margin:0 0 14px;font-weight:800">${L("Score", "Puntos")} ${score}</p>
      <button type="button" id="again" style="min-height:44px;padding:0 18px;border:0;border-radius:10px;background:#ffd23f;color:#3a2a00;font-weight:800;cursor:pointer">${L("Walk again", "Pasear otra vez")}</button> <button type="button" id="keep" style="min-height:44px;padding:0 18px;border:2px solid #fff;border-radius:10px;background:transparent;color:#fff;font-weight:800;cursor:pointer">${L("Keep exploring", "Seguir explorando")}</button></div>`);
    card.querySelector("#again").onclick = () => { api.destroy(); mountWalk(host, opts); };
    card.querySelector("#keep").onclick = () => card.remove();
    opts.onFinish && opts.onFinish({ stamps: stamps.size, coins: coinsGot, questions: qRight, score, missions: done });
  }
  function noGL() {
    wrap.style.aspectRatio = "auto"; wrap.style.background = "#14223f";
    ui("padding:18px;", `<p style="font-size:17px;font-weight:700">${L("The 3D walk needs WebGL, which this device does not have. Try the map missions below instead!", "El paseo en 3D necesita WebGL, que este dispositivo no tiene. ¡Prueba las misiones del mapa de abajo!")}</p>`);
    return { destroy() { host.innerHTML = ""; } };
  }
}
export default mountWalk;
