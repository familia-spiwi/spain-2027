// Home: a simple wheel with six pieces. Tap a piece, then pick where to go.
// Piece: [English, Spanish, colour, photo, flag, links]; link: [href, English, Spanish]
const PIECES = [
  ["The trip", "El viaje", "#2f6fb3", "hk-plane.jpg", null, [
    ["plan/", "Flights and the journey", "Vuelos y el viaje"],
    ["#tripline", "Who is where, day by day", "Quién está dónde, día a día"],
    ["plan/booking/", "Still to book", "Pendiente de reservar"],
    ["plan/insurance/", "Insurance and safety", "Seguro y seguridad"]]],
  ["Madrid", "Madrid", "#c8323a", "mad-t4s.jpg", "madrid", [
    ["#madridair", "Arrive and leave Barajas", "Llegada y salida de Barajas"],
    ["places/madrid/", "Madrid", "Madrid"],
    ["places/vitoria/", "Vitoria-Gasteiz", "Vitoria-Gasteiz"]]],
  ["Hong Kong", "Hong Kong", "#d9534f", "hk-skyline.jpg", "hk", [
    ["#hkdays", "Our days in Hong Kong", "Nuestros días en Hong Kong"],
    ["places/hong-kong/", "Hong Kong", "Hong Kong"],
    ["plan/things/", "Things to do", "Qué hacer"],
    ["plan/food/", "Where to eat", "Dónde comer"],
    ["places/disneyland/", "Disneyland", "Disneyland"]]],
  ["Places", "Lugares", "#3c9a5f", "vi-virgen.jpg", null, [
    ["places/", "All our places", "Todos los lugares"],
    ["places/dunedin/", "Dunedin", "Dunedin"],
    ["places/auckland/", "Auckland", "Auckland"]]],
  ["Play", "Jugar", "#e08a1e", "hk-tram.jpg", null, [
    ["games/", "Games", "Juegos"],
    ["quizzes/", "Quizzes", "Cuestionarios"]]],
  ["Learn and culture", "Aprender y cultura", "#7a52b3", "hk-temple.jpg", null, [
    ["learn/", "Learn cards", "Tarjetas para aprender"],
    ["customs/", "Culture and manners", "Cultura y modales"]]],
];

export function renderHub(el, root = "./") {
  const es = (localStorage.getItem("dl-lang") || "en") === "es";
  const R = 100, r = 46, N = PIECES.length;
  const pt = (rad, a) => [Math.round((110 + rad * Math.cos(a)) * 10) / 10, Math.round((110 + rad * Math.sin(a)) * 10) / 10];
  const segs = PIECES.map(([en, esn, col], i) => {
    const a0 = (i / N) * 2 * Math.PI - Math.PI / 2 - Math.PI / N, a1 = a0 + 2 * Math.PI / N, am = (a0 + a1) / 2;
    const [x0, y0] = pt(R, a0), [x1, y1] = pt(R, a1), [x2, y2] = pt(r, a1), [x3, y3] = pt(r, a0), [tx, ty] = pt((R + r) / 2, am);
    const words = (es ? esn : en).split(" "); const lines = words.length > 2 ? [words.slice(0, 1).join(" "), words.slice(1).join(" ")] : words.length === 2 && words.join(" ").length > 9 ? words : [words.join(" ")];
    return `<g class="hub__seg" data-i="${i}" tabindex="0" role="button" aria-label="${es ? esn : en}">
      <path d="M${x0} ${y0}A${R} ${R} 0 0 1 ${x1} ${y1}L${x2} ${y2}A${r} ${r} 0 0 0 ${x3} ${y3}Z" fill="${col}"/>
      <text x="${tx}" y="${ty - (lines.length - 1) * 5}">${lines.map((l, k) => `<tspan x="${tx}" dy="${k ? 10 : 0}">${l}</tspan>`).join("")}</text></g>`;
  }).join("");
  el.innerHTML = `<h2>${es ? "¿Adónde quieres ir?" : "Where do you want to go?"}</h2>
  <div class="hub__wrap">
    <svg class="hub__wheel" viewBox="0 0 220 220" aria-label="${es ? "Rueda de secciones" : "Wheel of sections"}">
      <defs><clipPath id="hubclip"><circle cx="110" cy="110" r="${r - 3}"/></clipPath></defs>
      ${segs}
      <image id="hubpic" href="" x="${110 - r}" y="${110 - r}" width="${2 * r}" height="${2 * r}" clip-path="url(#hubclip)" preserveAspectRatio="xMidYMid slice"/>
    </svg>
    <div class="hub__panel" aria-live="polite"></div>
  </div>`;
  const panel = el.querySelector(".hub__panel"), pic = el.querySelector("#hubpic");
  const show = i => {
    const [en, esn, col, img, flag, links] = PIECES[i];
    el.querySelectorAll(".hub__seg").forEach(s => s.classList.toggle("is-on", +s.dataset.i === i));
    pic.setAttribute("href", root + "photos/" + img);
    panel.style.setProperty("--hub", col);
    panel.innerHTML = `<h3>${flag ? `<img src="${root}flags/${flag}.png" alt="">` : ""}${es ? esn : en}</h3>
      <ul>${links.map(([h, a, b]) => `<li><a href="${h[0] === "#" ? h : root + h}">${es ? b : a} <span aria-hidden="true">→</span></a></li>`).join("")}</ul>`;
  };
  el.addEventListener("click", e => {
    const s = e.target.closest(".hub__seg"); if (s) return show(+s.dataset.i);
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const t = document.querySelector(a.getAttribute("href")); if (!t) return;
    e.preventDefault(); t.hidden = false; t.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });
  el.addEventListener("keydown", e => { const s = e.target.closest(".hub__seg"); if (s && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); show(+s.dataset.i); } });
  show(0);
}
