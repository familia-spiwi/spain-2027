/* Home hero slideshow: about 32 photos (Hong Kong icons, our airlines) in a different random order every visit.
   Slow cross-fade every 7 seconds, one gentle zoom per photo. Nothing flashes. Static with Reduce motion. */
import { photos, photoSrc, txt, esc, shuffle } from "./kit.js?v=12";
const IDS = ["hk-harbour", "hk-skyline", "nz787", "hk-peak", "hk-buddha", "cx350", "hk-ferry", "hk-ferry2", "hk-tram", "hk-peaktram", "hk-lights", "hk-ngong", "hk-temple", "hk-taio", "hk-plane",
  "hk-junk", "hk-neon", "hk-disney", "hk-oceanpark", "hk-lantern", "hk-bruce", "hk-market", "wx-hkg2", "hk-mtr", "t-kowloonpark", "t-nanlian", "t-walled", "hk-taxi", "hkg", "t-hkpark", "hk-dimsum", "t-goldfish"];
const reduced = () => document.documentElement.dataset.reducedMotion === "on" || matchMedia("(prefers-reduced-motion: reduce)").matches;
export async function startSlides(root) {
  if (!root) return; const P = await photos(); const list = shuffle(IDS.map(i => P.find(p => p.id === i)).filter(Boolean)); if (!list.length) return;
  root.innerHTML = `<div class="hero-slides__frame"><img class="hs hs--a" alt=""><img class="hs hs--b" alt=""></div><p class="hero-slides__cap" aria-live="off"></p>`;
  const A = root.querySelector(".hs--a"), B = root.querySelector(".hs--b"), cap = root.querySelector(".hero-slides__cap"); let i = 0, front = A;
  const show = (img, p) => { img.src = photoSrc(p); img.alt = txt(p, "name"); cap.textContent = txt(p, "name"); };
  show(A, list[0]); A.classList.add("on"); setTimeout(() => A.classList.add("zoom"), 50);
  if (reduced()) return;
  new Image().src = photoSrc(list[1 % list.length]);
  setInterval(() => {
    if (document.hidden) return; i = (i + 1) % list.length; const back = front === A ? B : A;
    back.classList.remove("zoom"); let done = false; back.onload = null; const fin = () => { if (done) return; done = true; back.classList.add("on"); setTimeout(() => back.classList.add("zoom"), 50); front.classList.remove("on"); front = back; new Image().src = photoSrc(list[(i + 1) % list.length]); };
    back.onload = fin; show(back, list[i]); if (back.complete && back.naturalWidth) fin();
  }, 7000);
}
